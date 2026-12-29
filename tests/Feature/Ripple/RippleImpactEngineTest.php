<?php

namespace Tests\Feature\Ripple;

use App\Models\Household;
use App\Models\HouseholdMembership;
use App\Models\Responsibility;
use App\Models\ResponsibilityDependency;
use App\Models\User;
use App\Services\Ripple\RippleImpactService;
use Tests\TestCase;

class RippleImpactEngineTest extends TestCase
{
    private User $user;

    private Household $household;

    private HouseholdMembership $membership;

    private RippleImpactService $service;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
        $this->household = Household::factory()->for($this->user, 'creator')->create();
        $this->membership = HouseholdMembership::factory()
            ->for($this->household)
            ->for($this->user, 'user')
            ->owner()
            ->create();

        $this->service = new RippleImpactService;
    }

    public function test_empty_graph_returns_no_nodes(): void
    {
        $result = $this->service->analyzeImpact($this->household, ['directNodes' => []]);

        expect($result['nodes'])->toHaveLength(0);
        expect($result['edges'])->toHaveLength(0);
        expect($result['stats']['totalNodes'])->toBe(0);
        expect($result['stats']['truncated'])->toBeFalse();
    }

    public function test_direct_impact_single_node(): void
    {
        $resp = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Task 1']);

        $result = $this->service->analyzeImpact($this->household, ['directNodes' => [$resp->id]]);

        expect($result['nodes'])->toHaveLength(1);
        expect($result['nodes'][0]['id'])->toBe($resp->id);
        expect($result['nodes'][0]['impactClass'])->toBe('direct');
        expect($result['nodes'][0]['depth'])->toBe(0);
        expect($result['stats']['directCount'])->toBe(1);
        expect($result['stats']['downstreamCount'])->toBe(0);
    }

    public function test_direct_impact_multiple_nodes(): void
    {
        $resp1 = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Task 1']);

        $resp2 = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Task 2']);

        $result = $this->service->analyzeImpact($this->household, [
            'directNodes' => [$resp1->id, $resp2->id],
        ]);

        expect($result['nodes'])->toHaveLength(2);
        expect($result['stats']['directCount'])->toBe(2);
        expect($result['stats']['downstreamCount'])->toBe(0);
    }

    public function test_single_level_downstream_propagation(): void
    {
        $source = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Source']);

        $dependent = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Dependent']);

        // Confirmed dependency: source -> dependent
        ResponsibilityDependency::create([
            'household_id' => $this->household->id,
            'source_responsibility_id' => $source->id,
            'dependent_responsibility_id' => $dependent->id,
            'relation_type' => 'must_complete_first',
            'confirmed_by' => $this->user->id,
            'confirmed_at' => now(),
            'created_by' => $this->user->id,
        ]);

        $result = $this->service->analyzeImpact($this->household, ['directNodes' => [$source->id]]);

        expect($result['nodes'])->toHaveLength(2);
        expect($result['stats']['directCount'])->toBe(1);
        expect($result['stats']['downstreamCount'])->toBe(1);

        $sourceNode = collect($result['nodes'])->firstWhere('id', $source->id);
        $dependentNode = collect($result['nodes'])->firstWhere('id', $dependent->id);

        expect($sourceNode['impactClass'])->toBe('direct');
        expect($dependentNode['impactClass'])->toBe('downstream');
        expect($dependentNode['predecessor'])->toBe($source->id);
        expect($dependentNode['depth'])->toBe(1);
    }

    public function test_multi_level_transitive_propagation(): void
    {
        $resp1 = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Task 1']);

        $resp2 = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Task 2']);

        $resp3 = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Task 3']);

        // Chain: 1 -> 2 -> 3
        ResponsibilityDependency::create([
            'household_id' => $this->household->id,
            'source_responsibility_id' => $resp1->id,
            'dependent_responsibility_id' => $resp2->id,
            'confirmed_by' => $this->user->id,
            'confirmed_at' => now(),
            'created_by' => $this->user->id,
        ]);

        ResponsibilityDependency::create([
            'household_id' => $this->household->id,
            'source_responsibility_id' => $resp2->id,
            'dependent_responsibility_id' => $resp3->id,
            'confirmed_by' => $this->user->id,
            'confirmed_at' => now(),
            'created_by' => $this->user->id,
        ]);

        $result = $this->service->analyzeImpact($this->household, ['directNodes' => [$resp1->id]]);

        expect($result['nodes'])->toHaveLength(3);
        expect($result['stats']['directCount'])->toBe(1);
        expect($result['stats']['downstreamCount'])->toBe(2);
        expect($result['stats']['maxDepth'])->toBe(2);

        $resp2Node = collect($result['nodes'])->firstWhere('id', $resp2->id);
        $resp3Node = collect($result['nodes'])->firstWhere('id', $resp3->id);

        expect($resp2Node['depth'])->toBe(1);
        expect($resp3Node['depth'])->toBe(2);
    }

    public function test_branching_graph_propagation(): void
    {
        $source = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Source']);

        $branch1 = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Branch 1']);

        $branch2 = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Branch 2']);

        // source -> branch1
        ResponsibilityDependency::create([
            'household_id' => $this->household->id,
            'source_responsibility_id' => $source->id,
            'dependent_responsibility_id' => $branch1->id,
            'confirmed_by' => $this->user->id,
            'confirmed_at' => now(),
            'created_by' => $this->user->id,
        ]);

        // source -> branch2
        ResponsibilityDependency::create([
            'household_id' => $this->household->id,
            'source_responsibility_id' => $source->id,
            'dependent_responsibility_id' => $branch2->id,
            'confirmed_by' => $this->user->id,
            'confirmed_at' => now(),
            'created_by' => $this->user->id,
        ]);

        $result = $this->service->analyzeImpact($this->household, ['directNodes' => [$source->id]]);

        expect($result['nodes'])->toHaveLength(3);
        expect($result['stats']['directCount'])->toBe(1);
        expect($result['stats']['downstreamCount'])->toBe(2);
        expect($result['edges'])->toHaveLength(2);
    }

    public function test_diamond_graph_no_duplicate_nodes(): void
    {
        $source = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Source']);

        $left = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Left']);

        $right = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Right']);

        $converge = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Converge']);

        // Diamond: source -> left -> converge, source -> right -> converge
        ResponsibilityDependency::create([
            'household_id' => $this->household->id,
            'source_responsibility_id' => $source->id,
            'dependent_responsibility_id' => $left->id,
            'confirmed_by' => $this->user->id,
            'confirmed_at' => now(),
            'created_by' => $this->user->id,
        ]);

        ResponsibilityDependency::create([
            'household_id' => $this->household->id,
            'source_responsibility_id' => $source->id,
            'dependent_responsibility_id' => $right->id,
            'confirmed_by' => $this->user->id,
            'confirmed_at' => now(),
            'created_by' => $this->user->id,
        ]);

        ResponsibilityDependency::create([
            'household_id' => $this->household->id,
            'source_responsibility_id' => $left->id,
            'dependent_responsibility_id' => $converge->id,
            'confirmed_by' => $this->user->id,
            'confirmed_at' => now(),
            'created_by' => $this->user->id,
        ]);

        ResponsibilityDependency::create([
            'household_id' => $this->household->id,
            'source_responsibility_id' => $right->id,
            'dependent_responsibility_id' => $converge->id,
            'confirmed_by' => $this->user->id,
            'confirmed_at' => now(),
            'created_by' => $this->user->id,
        ]);

        $result = $this->service->analyzeImpact($this->household, ['directNodes' => [$source->id]]);

        expect($result['nodes'])->toHaveLength(4);
        expect(collect($result['nodes'])->pluck('id')->unique())->toHaveLength(4);
        expect($result['stats']['downstreamCount'])->toBe(3);
    }

    public function test_unconfirmed_dependency_is_excluded(): void
    {
        $source = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Source']);

        $dependent = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Dependent']);

        // Unconfirmed dependency
        ResponsibilityDependency::create([
            'household_id' => $this->household->id,
            'source_responsibility_id' => $source->id,
            'dependent_responsibility_id' => $dependent->id,
            'created_by' => $this->user->id,
        ]);

        $result = $this->service->analyzeImpact($this->household, ['directNodes' => [$source->id]]);

        expect($result['nodes'])->toHaveLength(1);
        expect($result['stats']['downstreamCount'])->toBe(0);
    }

    public function test_all_relation_types_propagate(): void
    {
        $source = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Source']);

        $relationTypes = ['must_complete_first', 'blocks', 'enables', 'requires'];
        $dependents = [];

        foreach ($relationTypes as $type) {
            $dep = Responsibility::factory()
                ->for($this->household)
                ->for($this->membership, 'owner')
                ->for($this->user, 'createdBy')
                ->create(['title' => "Dependent ($type)"]);

            ResponsibilityDependency::create([
                'household_id' => $this->household->id,
                'source_responsibility_id' => $source->id,
                'dependent_responsibility_id' => $dep->id,
                'relation_type' => $type,
                'confirmed_by' => $this->user->id,
                'confirmed_at' => now(),
                'created_by' => $this->user->id,
            ]);

            $dependents[] = $dep->id;
        }

        $result = $this->service->analyzeImpact($this->household, ['directNodes' => [$source->id]]);

        expect($result['nodes'])->toHaveLength(1 + count($relationTypes));
        expect($result['stats']['downstreamCount'])->toBe(count($relationTypes));
    }

    public function test_missing_responsibility_is_skipped(): void
    {
        $source = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Source']);

        $dependent = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Dependent']);

        ResponsibilityDependency::create([
            'household_id' => $this->household->id,
            'source_responsibility_id' => $source->id,
            'dependent_responsibility_id' => $dependent->id,
            'confirmed_by' => $this->user->id,
            'confirmed_at' => now(),
            'created_by' => $this->user->id,
        ]);

        // Delete the dependent responsibility
        $dependent->delete();

        $result = $this->service->analyzeImpact($this->household, ['directNodes' => [$source->id]]);

        expect($result['nodes'])->toHaveLength(1);
        expect($result['nodes'][0]['id'])->toBe($source->id);
    }

    public function test_max_depth_truncation(): void
    {
        $responsibilities = [];
        for ($i = 0; $i < 10; $i++) {
            $responsibilities[] = Responsibility::factory()
                ->for($this->household)
                ->for($this->membership, 'owner')
                ->for($this->user, 'createdBy')
                ->create(['title' => "Task $i"]);
        }

        // Chain: 0 -> 1 -> 2 -> ... -> 9
        for ($i = 0; $i < 9; $i++) {
            ResponsibilityDependency::create([
                'household_id' => $this->household->id,
                'source_responsibility_id' => $responsibilities[$i]->id,
                'dependent_responsibility_id' => $responsibilities[$i + 1]->id,
                'confirmed_by' => $this->user->id,
                'confirmed_at' => now(),
                'created_by' => $this->user->id,
            ]);
        }

        $result = $this->service->analyzeImpact($this->household, [
            'directNodes' => [$responsibilities[0]->id],
            'maxDepth' => 3,
        ]);

        expect($result['stats']['truncated'])->toBeTrue();
        expect($result['stats']['maxDepth'])->toBeLessThanOrEqual(3);
    }

    public function test_max_nodes_truncation(): void
    {
        $responsibilities = [];
        $source = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Source']);

        // Create many branches from source
        for ($i = 0; $i < 100; $i++) {
            $resp = Responsibility::factory()
                ->for($this->household)
                ->for($this->membership, 'owner')
                ->for($this->user, 'createdBy')
                ->create(['title' => "Task $i"]);

            ResponsibilityDependency::create([
                'household_id' => $this->household->id,
                'source_responsibility_id' => $source->id,
                'dependent_responsibility_id' => $resp->id,
                'confirmed_by' => $this->user->id,
                'confirmed_at' => now(),
                'created_by' => $this->user->id,
            ]);

            $responsibilities[] = $resp;
        }

        $result = $this->service->analyzeImpact($this->household, [
            'directNodes' => [$source->id],
            'maxNodes' => 50,
        ]);

        expect($result['stats']['truncated'])->toBeTrue();
        expect(count($result['nodes']))->toBeLessThanOrEqual(50);
    }

    public function test_deterministic_ordering(): void
    {
        $resp1 = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Task 1']);

        $resp2 = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Task 2']);

        ResponsibilityDependency::create([
            'household_id' => $this->household->id,
            'source_responsibility_id' => $resp1->id,
            'dependent_responsibility_id' => $resp2->id,
            'confirmed_by' => $this->user->id,
            'confirmed_at' => now(),
            'created_by' => $this->user->id,
        ]);

        $result1 = $this->service->analyzeImpact($this->household, ['directNodes' => [$resp1->id]]);
        $result2 = $this->service->analyzeImpact($this->household, ['directNodes' => [$resp1->id]]);

        expect($result1['nodes'])->toBe($result2['nodes']);
        expect($result1['edges'])->toBe($result2['edges']);
    }

    public function test_household_isolation(): void
    {
        $otherUser = User::factory()->create();
        $otherHousehold = Household::factory()->for($otherUser, 'creator')->create();
        $otherMembership = HouseholdMembership::factory()
            ->for($otherHousehold)
            ->for($otherUser, 'user')
            ->owner()
            ->create();

        $otherResp = Responsibility::factory()
            ->for($otherHousehold)
            ->for($otherMembership, 'owner')
            ->for($otherUser, 'createdBy')
            ->create();

        $result = $this->service->analyzeImpact($this->household, ['directNodes' => [$otherResp->id]]);

        expect($result['nodes'])->toHaveLength(0);
    }
}

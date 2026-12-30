<?php

namespace Tests\Feature\Ripple;

use App\Models\Household;
use App\Models\HouseholdMembership;
use App\Models\Responsibility;
use App\Models\ResponsibilityDependency;
use App\Models\User;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class RippleMapControllerTest extends TestCase
{
    private User $user;

    private User $otherUser;

    private Household $household;

    private HouseholdMembership $membership;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
        $this->otherUser = User::factory()->create();

        $this->household = Household::factory()->for($this->user, 'creator')->create();
        $this->membership = HouseholdMembership::factory()
            ->for($this->household)
            ->for($this->user, 'user')
            ->owner()
            ->create();
    }

    public function test_guest_cannot_access_ripple_map(): void
    {
        $this->get(route('households.ripple-map', $this->household))
            ->assertRedirect(route('login'));
    }

    public function test_non_member_cannot_access_ripple_map(): void
    {
        $this->actingAs($this->otherUser);

        $this->get(route('households.ripple-map', $this->household))
            ->assertForbidden();
    }

    public function test_member_can_view_empty_ripple_map(): void
    {
        $this->actingAs($this->user);

        $this->get(route('households.ripple-map', $this->household))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('household.id', $this->household->id)
                ->where('household.name', $this->household->name)
                ->where('household.timezone', $this->household->timezone)
                ->where('graph.stats.totalNodes', 0)
                ->where('graph.stats.truncated', false)
            );
    }

    public function test_ripple_map_returns_single_node_with_focus(): void
    {
        $resp = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Task']);

        $this->actingAs($this->user);

        $this->get(route('households.ripple-map', $this->household)."?focus={$resp->id}")
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('focus.responsibilityId', $resp->id)
                ->where('focus.included', true)
                ->where('graph.stats.totalNodes', 1)
                ->has('graph.nodes', 1)
                ->where('graph.nodes.0.id', $resp->id)
                ->where('graph.nodes.0.title', 'Task')
                ->where('graph.nodes.0.impactClass', 'direct')
            );
    }

    public function test_ripple_map_with_invalid_focus_returns_error(): void
    {
        $this->actingAs($this->user);

        $response = $this->get(route('households.ripple-map', $this->household).'?focus=99999');
        $response->assertSessionHasErrors('focus');
    }

    public function test_ripple_map_cross_household_focus_returns_error(): void
    {
        $otherHousehold = Household::factory()->for($this->otherUser, 'creator')->create();
        $otherMembership = HouseholdMembership::factory()
            ->for($otherHousehold)
            ->for($this->otherUser, 'user')
            ->owner()
            ->create();

        $otherResp = Responsibility::factory()
            ->for($otherHousehold)
            ->for($otherMembership, 'owner')
            ->for($this->otherUser, 'createdBy')
            ->create();

        $this->actingAs($this->user);

        $response = $this->get(route('households.ripple-map', $this->household)."?focus={$otherResp->id}");
        $response->assertSessionHasErrors('focus');
    }

    public function test_ripple_map_includes_downstream_dependencies(): void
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
            'relation_type' => 'must_complete_first',
            'confirmed_by' => $this->user->id,
            'confirmed_at' => now(),
            'created_by' => $this->user->id,
        ]);

        $this->actingAs($this->user);

        $this->get(route('households.ripple-map', $this->household)."?focus={$source->id}")
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('graph.nodes', 2)
                ->where('graph.stats.directCount', 1)
                ->where('graph.stats.downstreamCount', 1)
                ->has('graph.edges', 1)
            );
    }

    public function test_ripple_map_excludes_unconfirmed_dependencies(): void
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

        $this->actingAs($this->user);

        $this->get(route('households.ripple-map', $this->household)."?focus={$source->id}")
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('graph.nodes', 1)
                ->has('graph.edges', 0)
            );
    }

    public function test_ripple_map_response_structure(): void
    {
        $resp = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Task']);

        $this->actingAs($this->user);

        $this->get(route('households.ripple-map', $this->household)."?focus={$resp->id}")
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->hasAll(['household', 'graph', 'focus'])
                ->where('household.id', $this->household->id)
                ->where('household.name', $this->household->name)
                ->where('household.timezone', $this->household->timezone)
                ->where('focus.responsibilityId', $resp->id)
                ->where('graph.stats.truncated', false)
            );
    }

    public function test_ripple_map_includes_responsibility_metadata(): void
    {
        $resp = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Task', 'status' => 'active']);

        $this->actingAs($this->user);

        $this->get(route('households.ripple-map', $this->household)."?focus={$resp->id}")
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('graph.nodes.0.id', $resp->id)
                ->where('graph.nodes.0.title', 'Task')
                ->where('graph.nodes.0.status', 'active')
                ->where('graph.nodes.0.owner.name', $this->user->name)
            );
    }

    public function test_ripple_map_includes_edge_relation_types(): void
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

        $dep = ResponsibilityDependency::create([
            'household_id' => $this->household->id,
            'source_responsibility_id' => $source->id,
            'dependent_responsibility_id' => $dependent->id,
            'relation_type' => 'enables',
            'confirmed_by' => $this->user->id,
            'confirmed_at' => now(),
            'created_by' => $this->user->id,
        ]);

        // Verify the edge was created with the correct type
        expect($dep->relation_type)->toBe('enables');

        $this->actingAs($this->user);

        $this->get(route('households.ripple-map', $this->household)."?focus={$source->id}")
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('graph.edges.0.source', $source->id)
                ->where('graph.edges.0.target', $dependent->id)
                ->where('graph.edges.0.type', 'enables')
            );
    }

    public function test_ripple_map_with_no_focus_returns_no_direct_nodes(): void
    {
        $resp = Responsibility::factory()
            ->for($this->household)
            ->for($this->membership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Task']);

        $this->actingAs($this->user);

        $this->get(route('households.ripple-map', $this->household))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('focus.responsibilityId', null)
                ->where('graph.stats.directCount', 0)
            );
    }
}

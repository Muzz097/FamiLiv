<?php

namespace Tests\Feature\Dependency;

use App\Models\Household;
use App\Models\HouseholdMembership;
use App\Models\Responsibility;
use App\Models\ResponsibilityDependency;
use App\Models\User;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Tests\TestCase;

class DependencyTest extends TestCase
{
    private User $user;

    private User $otherUser;

    private Household $household;

    private HouseholdMembership $ownerMembership;

    private HouseholdMembership $memberMembership;

    private Responsibility $responsibility1;

    private Responsibility $responsibility2;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
        $this->otherUser = User::factory()->create();

        $this->household = Household::factory()
            ->for($this->user, 'creator')
            ->create();

        $this->ownerMembership = HouseholdMembership::factory()
            ->for($this->household)
            ->for($this->user, 'user')
            ->owner()
            ->create();

        $this->memberMembership = HouseholdMembership::factory()
            ->for($this->household)
            ->for($this->otherUser, 'user')
            ->adultMember()
            ->create();

        $this->responsibility1 = Responsibility::factory()
            ->for($this->household)
            ->for($this->ownerMembership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Prepare materials']);

        $this->responsibility2 = Responsibility::factory()
            ->for($this->household)
            ->for($this->memberMembership, 'owner')
            ->for($this->user, 'createdBy')
            ->create(['title' => 'Conduct session']);
    }

    public function test_member_can_create_dependency(): void
    {
        $this->actingAs($this->otherUser);

        $response = $this->post(
            route('households.dependencies.store', $this->household),
            [
                'source_responsibility_id' => $this->responsibility1->id,
                'dependent_responsibility_id' => $this->responsibility2->id,
                'relation_type' => 'must_complete_first',
                'explanation' => 'Materials must be ready before session',
            ]
        );

        $this->assertDatabaseHas('responsibility_dependencies', [
            'household_id' => $this->household->id,
            'source_responsibility_id' => $this->responsibility1->id,
            'dependent_responsibility_id' => $this->responsibility2->id,
        ]);
    }

    public function test_dependency_requires_both_responsibilities(): void
    {
        $this->actingAs($this->user);

        $response = $this->post(
            route('households.dependencies.store', $this->household),
            [
                'source_responsibility_id' => $this->responsibility1->id,
                'dependent_responsibility_id' => 99999,
                'relation_type' => 'must_complete_first',
            ]
        );

        $response->assertSessionHasErrors('dependent_responsibility_id');
    }

    public function test_dependency_endpoints_must_differ(): void
    {
        $this->actingAs($this->user);

        $response = $this->post(
            route('households.dependencies.store', $this->household),
            [
                'source_responsibility_id' => $this->responsibility1->id,
                'dependent_responsibility_id' => $this->responsibility1->id,
                'relation_type' => 'must_complete_first',
            ]
        );

        $response->assertSessionHasErrors('dependent_responsibility_id');
    }

    public function test_cycle_prevention(): void
    {
        $this->actingAs($this->user);

        // Create initial dependency
        ResponsibilityDependency::create([
            'household_id' => $this->household->id,
            'source_responsibility_id' => $this->responsibility1->id,
            'dependent_responsibility_id' => $this->responsibility2->id,
            'created_by' => $this->user->id,
        ]);

        // Attempt to create reverse dependency (would create cycle)
        $this->expectException(\InvalidArgumentException::class);

        $this->post(
            route('households.dependencies.store', $this->household),
            [
                'source_responsibility_id' => $this->responsibility2->id,
                'dependent_responsibility_id' => $this->responsibility1->id,
                'relation_type' => 'must_complete_first',
            ]
        );
    }

    public function test_dependency_isolation_across_households(): void
    {
        $otherHousehold = Household::factory()
            ->for($this->otherUser, 'creator')
            ->create();

        $otherOwner = HouseholdMembership::factory()
            ->for($otherHousehold)
            ->for($this->otherUser, 'user')
            ->owner()
            ->create();

        $otherResponsibility = Responsibility::factory()
            ->for($otherHousehold)
            ->for($otherOwner, 'owner')
            ->for($this->otherUser, 'createdBy')
            ->create();

        $this->actingAs($this->user);

        // Try to create dependency between different households
        $this->expectException(ModelNotFoundException::class);

        $this->post(
            route('households.dependencies.store', $this->household),
            [
                'source_responsibility_id' => $this->responsibility1->id,
                'dependent_responsibility_id' => $otherResponsibility->id,
                'relation_type' => 'must_complete_first',
            ]
        );
    }

    public function test_dependency_confirmation_by_creator(): void
    {
        $dependency = ResponsibilityDependency::create([
            'household_id' => $this->household->id,
            'source_responsibility_id' => $this->responsibility1->id,
            'dependent_responsibility_id' => $this->responsibility2->id,
            'created_by' => $this->user->id,
        ]);

        $this->actingAs($this->user);

        $response = $this->post(
            route('households.dependencies.confirm', [$this->household, $dependency])
        );

        $this->assertNotNull($dependency->fresh()->confirmed_at);
        $this->assertEquals($this->user->id, $dependency->fresh()->confirmed_by);
    }

    public function test_dependency_confirmation_by_household_owner(): void
    {
        $dependency = ResponsibilityDependency::create([
            'household_id' => $this->household->id,
            'source_responsibility_id' => $this->responsibility1->id,
            'dependent_responsibility_id' => $this->responsibility2->id,
            'created_by' => $this->otherUser->id,
        ]);

        $this->actingAs($this->user);

        $this->post(route('households.dependencies.confirm', [$this->household, $dependency]));

        $this->assertNotNull($dependency->fresh()->confirmed_at);
        $this->assertEquals($this->user->id, $dependency->fresh()->confirmed_by);
    }

    public function test_unconfirmed_dependency_query(): void
    {
        $confirmed = ResponsibilityDependency::create([
            'household_id' => $this->household->id,
            'source_responsibility_id' => $this->responsibility1->id,
            'dependent_responsibility_id' => $this->responsibility2->id,
            'created_by' => $this->user->id,
            'confirmed_by' => $this->user->id,
            'confirmed_at' => now(),
        ]);

        $unconfirmed = ResponsibilityDependency::create([
            'household_id' => $this->household->id,
            'source_responsibility_id' => $this->responsibility2->id,
            'dependent_responsibility_id' => $this->responsibility1->id,
            'created_by' => $this->user->id,
        ]);

        $unconfirmedList = ResponsibilityDependency::unconfirmed()->get();

        $this->assertCount(1, $unconfirmedList);
        $this->assertEquals($unconfirmed->id, $unconfirmedList->first()->id);
    }

    public function test_dependency_deletion(): void
    {
        $dependency = ResponsibilityDependency::create([
            'household_id' => $this->household->id,
            'source_responsibility_id' => $this->responsibility1->id,
            'dependent_responsibility_id' => $this->responsibility2->id,
            'created_by' => $this->user->id,
        ]);

        $this->actingAs($this->user);

        $response = $this->delete(
            route('households.dependencies.destroy', [$this->household, $dependency])
        );

        $this->assertDatabaseMissing('responsibility_dependencies', [
            'id' => $dependency->id,
        ]);
    }
}

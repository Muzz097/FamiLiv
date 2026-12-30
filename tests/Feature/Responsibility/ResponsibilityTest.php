<?php

namespace Tests\Feature\Responsibility;

use App\Models\Household;
use App\Models\HouseholdMembership;
use App\Models\Responsibility;
use App\Models\User;
use Tests\TestCase;

class ResponsibilityTest extends TestCase
{
    private User $user;

    private User $otherUser;

    private Household $household;

    private HouseholdMembership $ownerMembership;

    private HouseholdMembership $memberMembership;

    private HouseholdMembership $otherHouseholdMembership;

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

        // Other household for isolation testing
        $otherHousehold = Household::factory()
            ->for($this->otherUser, 'creator')
            ->create();

        $this->otherHouseholdMembership = HouseholdMembership::factory()
            ->for($otherHousehold)
            ->for($this->otherUser, 'user')
            ->owner()
            ->create();
    }

    public function test_owner_can_create_responsibility(): void
    {
        $this->actingAs($this->user);

        $responsibility = Responsibility::factory()
            ->for($this->household)
            ->for($this->ownerMembership, 'owner')
            ->for($this->user, 'createdBy')
            ->create();

        $this->assertDatabaseHas('responsibilities', [
            'id' => $responsibility->id,
            'household_id' => $this->household->id,
            'title' => $responsibility->title,
        ]);
    }

    public function test_member_can_create_responsibility(): void
    {
        $this->actingAs($this->otherUser);

        $response = $this->post(
            route('households.responsibilities.store', $this->household),
            [
                'title' => 'Take out trash',
                'owner_membership_id' => $this->memberMembership->id,
                'priority' => 'medium',
                'status' => 'planned',
            ]
        );

        $this->assertDatabaseHas('responsibilities', [
            'household_id' => $this->household->id,
            'title' => 'Take out trash',
        ]);
    }

    public function test_responsibility_requires_valid_owner(): void
    {
        $this->actingAs($this->user);

        $response = $this->post(
            route('households.responsibilities.store', $this->household),
            [
                'title' => 'Invalid task',
                'owner_membership_id' => 99999,
                'priority' => 'medium',
                'status' => 'planned',
            ]
        );

        $response->assertSessionHasErrors('owner_membership_id');
    }

    public function test_responsibility_owner_must_be_from_same_household(): void
    {
        $this->actingAs($this->user);

        $response = $this->post(
            route('households.responsibilities.store', $this->household),
            [
                'title' => 'Invalid task',
                'owner_membership_id' => $this->otherHouseholdMembership->id,
                'priority' => 'medium',
                'status' => 'planned',
            ]
        );

        $response->assertNotFound();
        $this->assertDatabaseMissing('responsibilities', [
            'household_id' => $this->household->id,
            'title' => 'Invalid task',
        ]);
    }

    public function test_backup_member_must_differ_from_owner(): void
    {
        $this->actingAs($this->user);

        $response = $this->post(
            route('households.responsibilities.store', $this->household),
            [
                'title' => 'Task with backup',
                'owner_membership_id' => $this->ownerMembership->id,
                'backup_membership_id' => $this->ownerMembership->id,
                'priority' => 'medium',
                'status' => 'planned',
            ]
        );

        $response->assertSessionHasErrors('backup_membership_id');
    }

    public function test_non_member_cannot_view_responsibility(): void
    {
        $nonMember = User::factory()->create();
        $this->actingAs($nonMember);

        $responsibility = Responsibility::factory()
            ->for($this->household)
            ->for($this->ownerMembership, 'owner')
            ->for($this->user, 'createdBy')
            ->create();

        $this->get(route('households.responsibilities.show', [$this->household, $responsibility]))
            ->assertForbidden();
    }

    public function test_responsibility_isolation_across_households(): void
    {
        $responsibility = Responsibility::factory()
            ->for($this->household)
            ->for($this->ownerMembership, 'owner')
            ->for($this->user, 'createdBy')
            ->create();

        $otherHousehold = Household::factory()
            ->for($this->otherUser, 'creator')
            ->create();

        $this->actingAs($this->otherUser);

        $this->get(route('households.responsibilities.show', [$otherHousehold, $responsibility]))
            ->assertNotFound();
    }

    public function test_responsibility_status_transitions(): void
    {
        $responsibility = Responsibility::factory()
            ->for($this->household)
            ->for($this->ownerMembership, 'owner')
            ->for($this->user, 'createdBy')
            ->status('planned')
            ->create();

        $this->actingAs($this->user);

        $this->put(
            route('households.responsibilities.update', [$this->household, $responsibility]),
            [
                'title' => $responsibility->title,
                'owner_membership_id' => $this->ownerMembership->id,
                'status' => 'active',
                'priority' => 'medium',
            ]
        );

        $this->assertEquals('active', $responsibility->fresh()->status);
    }

    public function test_responsibility_with_schedule_dates(): void
    {
        $this->actingAs($this->user);

        $response = $this->post(
            route('households.responsibilities.store', $this->household),
            [
                'title' => 'Scheduled task',
                'owner_membership_id' => $this->ownerMembership->id,
                'scheduled_start_at' => now()->addDay()->toDateTimeString(),
                'due_at' => now()->addDays(2)->toDateTimeString(),
                'estimated_duration_minutes' => 60,
                'priority' => 'high',
                'status' => 'planned',
            ]
        );

        $this->assertDatabaseHas('responsibilities', [
            'household_id' => $this->household->id,
            'title' => 'Scheduled task',
            'estimated_duration_minutes' => 60,
        ]);
    }
}

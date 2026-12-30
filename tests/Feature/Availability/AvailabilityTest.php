<?php

namespace Tests\Feature\Availability;

use App\Models\Availability;
use App\Models\Household;
use App\Models\HouseholdMembership;
use App\Models\User;
use Tests\TestCase;

class AvailabilityTest extends TestCase
{
    private User $user;

    private User $otherUser;

    private Household $household;

    private HouseholdMembership $ownerMembership;

    private HouseholdMembership $memberMembership;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create();
        $this->otherUser = User::factory()->create();

        $this->household = Household::factory()
            ->for($this->user, 'creator')
            ->create(['timezone' => 'UTC']);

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
    }

    public function test_member_can_record_availability(): void
    {
        $this->actingAs($this->otherUser);

        $response = $this->post(
            route('households.availability.store', $this->household),
            [
                'membership_id' => $this->memberMembership->id,
                'starts_at' => now()->toDateTimeString(),
                'ends_at' => now()->addHours(2)->toDateTimeString(),
                'status' => 'available',
            ]
        );

        $this->assertDatabaseHas('availabilities', [
            'household_id' => $this->household->id,
            'membership_id' => $this->memberMembership->id,
            'status' => 'available',
        ]);
    }

    public function test_availability_requires_valid_membership(): void
    {
        $this->actingAs($this->user);

        $response = $this->post(
            route('households.availability.store', $this->household),
            [
                'membership_id' => 99999,
                'starts_at' => now()->toDateTimeString(),
                'ends_at' => now()->addHours(2)->toDateTimeString(),
                'status' => 'available',
            ]
        );

        $response->assertSessionHasErrors('membership_id');
    }

    public function test_availability_end_time_must_be_after_start_time(): void
    {
        $this->actingAs($this->user);

        $response = $this->post(
            route('households.availability.store', $this->household),
            [
                'membership_id' => $this->ownerMembership->id,
                'starts_at' => now()->addHours(2)->toDateTimeString(),
                'ends_at' => now()->toDateTimeString(),
                'status' => 'available',
            ]
        );

        $response->assertSessionHasErrors('ends_at');
    }

    public function test_unavailable_status_records_disruption(): void
    {
        $this->actingAs($this->otherUser);

        $response = $this->post(
            route('households.availability.store', $this->household),
            [
                'membership_id' => $this->memberMembership->id,
                'starts_at' => now()->addDay()->toDateTimeString(),
                'ends_at' => now()->addDays(3)->toDateTimeString(),
                'status' => 'unavailable',
                'reason_category' => 'travel',
                'note' => 'Business trip to Jakarta',
            ]
        );

        $this->assertDatabaseHas('availabilities', [
            'household_id' => $this->household->id,
            'status' => 'unavailable',
            'reason_category' => 'travel',
        ]);
    }

    public function test_limited_availability_with_capacity(): void
    {
        $this->actingAs($this->otherUser);

        $response = $this->post(
            route('households.availability.store', $this->household),
            [
                'membership_id' => $this->memberMembership->id,
                'starts_at' => now()->toDateTimeString(),
                'ends_at' => now()->addDays(7)->toDateTimeString(),
                'status' => 'limited',
                'capacity_percentage' => 50,
                'reason_category' => 'work_conflict',
            ]
        );

        $this->assertDatabaseHas('availabilities', [
            'status' => 'limited',
            'capacity_percentage' => 50,
        ]);
    }

    public function test_availability_overlap_detection(): void
    {
        $start = now();
        $end = now()->addHours(4);

        $existing = Availability::factory()
            ->for($this->household)
            ->for($this->memberMembership)
            ->for($this->otherUser, 'createdBy')
            ->create([
                'starts_at' => $start,
                'ends_at' => $end,
                'status' => 'unavailable',
            ]);

        // Create overlapping availability
        $overlapping = Availability::factory()
            ->for($this->household)
            ->for($this->memberMembership)
            ->for($this->otherUser, 'createdBy')
            ->create([
                'starts_at' => $start->addHours(2),
                'ends_at' => $end->addHours(2),
                'status' => 'available',
            ]);

        $this->assertTrue($existing->overlaps($overlapping));
    }

    public function test_non_member_cannot_view_availability(): void
    {
        $otherUser = User::factory()->create();
        $this->actingAs($otherUser);

        $this->get(route('households.availability.index', $this->household))
            ->assertForbidden();
    }

    public function test_availability_query_by_membership(): void
    {
        Availability::factory()
            ->count(3)
            ->for($this->household)
            ->for($this->memberMembership)
            ->for($this->otherUser, 'createdBy')
            ->create();

        Availability::factory()
            ->count(2)
            ->for($this->household)
            ->for($this->ownerMembership)
            ->for($this->user, 'createdBy')
            ->create();

        $memberAvailabilities = Availability::forMembership($this->memberMembership->id)->get();
        $ownerAvailabilities = Availability::forMembership($this->ownerMembership->id)->get();

        $this->assertCount(3, $memberAvailabilities);
        $this->assertCount(2, $ownerAvailabilities);
    }

    public function test_availability_window_query(): void
    {
        $windowStart = now()->addDay();
        $windowEnd = now()->addDays(3);

        // Within window
        Availability::factory()
            ->for($this->household)
            ->for($this->memberMembership)
            ->for($this->otherUser, 'createdBy')
            ->create([
                'starts_at' => $windowStart->addHours(1),
                'ends_at' => $windowEnd->subHours(1),
            ]);

        // Outside window
        Availability::factory()
            ->for($this->household)
            ->for($this->memberMembership)
            ->for($this->otherUser, 'createdBy')
            ->create([
                'starts_at' => now()->subDays(5),
                'ends_at' => now()->subDays(4),
            ]);

        $withinWindow = Availability::inWindow($windowStart, $windowEnd)->get();

        $this->assertCount(1, $withinWindow);
    }
}

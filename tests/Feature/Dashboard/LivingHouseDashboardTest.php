<?php

use App\Actions\Household\CreateHouseholdAction;
use App\Models\Availability;
use App\Models\Household;
use App\Models\HouseholdMembership;
use App\Models\Responsibility;
use App\Models\ResponsibilityDependency;
use App\Models\User;
use Carbon\CarbonImmutable;
use Inertia\Testing\AssertableInertia;

describe('Living House Dashboard (Phase 2)', function () {
    test('window status distinguishes not_set from unavailable and resolves overlap precedence', function () {
        $owner = User::factory()->create(['name' => 'Rina Pratama']);
        $limitedUser = User::factory()->create(['name' => 'Budi Santoso']);
        $unavailableUser = User::factory()->create(['name' => 'Sari Wijaya']);
        $notSetUser = User::factory()->create(['name' => 'Dina Putri']);

        $household = (new CreateHouseholdAction)->execute($owner, 'Keluarga Pratama', 'Asia/Jakarta');
        $ownerMembership = $household->activeMemberships()->where('user_id', $owner->id)->firstOrFail();

        $limitedMembership = HouseholdMembership::create([
            'household_id' => $household->id,
            'user_id' => $limitedUser->id,
            'role' => 'adult_member',
            'status' => 'active',
            'joined_at' => now(),
        ]);

        $unavailableMembership = HouseholdMembership::create([
            'household_id' => $household->id,
            'user_id' => $unavailableUser->id,
            'role' => 'adult_member',
            'status' => 'active',
            'joined_at' => now(),
        ]);

        $notSetMembership = HouseholdMembership::create([
            'household_id' => $household->id,
            'user_id' => $notSetUser->id,
            'role' => 'young_member',
            'status' => 'active',
            'joined_at' => now(),
        ]);

        Availability::create([
            'household_id' => $household->id,
            'membership_id' => $ownerMembership->id,
            'starts_at' => now()->subHour(),
            'ends_at' => now()->addHours(2),
            'status' => 'available',
            'created_by' => $owner->id,
        ]);

        Availability::create([
            'household_id' => $household->id,
            'membership_id' => $limitedMembership->id,
            'starts_at' => now()->subHour(),
            'ends_at' => now()->addHours(2),
            'status' => 'limited',
            'capacity_percentage' => 50,
            'note' => 'Private narrative should not leak to dashboard',
            'created_by' => $limitedUser->id,
        ]);

        // Overlapping available + unavailable: unavailable must win deterministically.
        Availability::create([
            'household_id' => $household->id,
            'membership_id' => $unavailableMembership->id,
            'starts_at' => now()->subHour(),
            'ends_at' => now()->addHours(2),
            'status' => 'available',
            'created_by' => $unavailableUser->id,
        ]);
        Availability::create([
            'household_id' => $household->id,
            'membership_id' => $unavailableMembership->id,
            'starts_at' => now()->subMinutes(30),
            'ends_at' => now()->addHour(),
            'status' => 'unavailable',
            'reason_category' => 'work_conflict',
            'created_by' => $unavailableUser->id,
        ]);

        // Dina intentionally has NO availability record -> must be 'not_set'.
        $this->actingAs($owner)
            ->get(route('households.dashboard', $household))
            ->assertOk()
            ->assertInertia(function (AssertableInertia $page) use ($limitedMembership, $notSetMembership, $ownerMembership, $unavailableMembership) {
                $page->component('Dashboard')
                    ->where('household.timezone', 'Asia/Jakarta')
                    ->where('household.timezone_fallback', false)
                    ->where('snapshot.capacity.available', 1)
                    ->where('snapshot.capacity.limited', 1)
                    ->where('snapshot.capacity.unavailable', 1)
                    ->where('snapshot.capacity.not_set', 1)
                    ->where('setup.invite_members', true)
                    ->where('setup.set_availability', true)
                    ->where('setup.add_responsibility', false)
                    ->where('setup.establish_backup', false);

                $members = collect($page->toArray()['props']['members'])->keyBy('id');
                expect($members[$ownerMembership->id]['current_availability']['status'])->toBe('available');
                expect($members[$limitedMembership->id]['current_availability']['status'])->toBe('limited');
                expect($members[$limitedMembership->id]['current_availability']['capacity_percentage'])->toBe(50);
                expect($members[$limitedMembership->id]['current_availability'])->not->toHaveKey('note');
                expect($members[$unavailableMembership->id]['current_availability']['status'])->toBe('unavailable');
                expect($members[$notSetMembership->id]['current_availability']['status'])->toBe('not_set');
            });
    });

    test('invalid household timezone falls back explicitly to UTC', function () {
        $owner = User::factory()->create();
        $household = Household::create([
            'name' => 'Fallback Home',
            'timezone' => 'Invalid/Timezone_Name',
            'created_by' => $owner->id,
        ]);
        HouseholdMembership::create([
            'household_id' => $household->id,
            'user_id' => $owner->id,
            'role' => 'owner',
            'status' => 'active',
            'joined_at' => now(),
        ]);

        $this->actingAs($owner)
            ->get(route('households.dashboard', $household))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Dashboard')
                ->where('household.timezone', 'UTC')
                ->where('household.timezone_fallback', true)
            );
    });

    test('todays flow and needs attention reflect real coverage and dependencies', function () {
        $owner = User::factory()->create(['name' => 'Owner']);
        $partner = User::factory()->create(['name' => 'Partner']);
        $household = (new CreateHouseholdAction)->execute($owner, 'Resilient Home', 'UTC');
        $ownerMembership = $household->activeMemberships()->where('user_id', $owner->id)->firstOrFail();
        $partnerMembership = HouseholdMembership::create([
            'household_id' => $household->id,
            'user_id' => $partner->id,
            'role' => 'adult_member',
            'status' => 'active',
            'joined_at' => now(),
        ]);

        $now = CarbonImmutable::now('UTC');

        Availability::create([
            'household_id' => $household->id,
            'membership_id' => $ownerMembership->id,
            'starts_at' => $now->subHour(),
            'ends_at' => $now->addHours(2),
            'status' => 'unavailable',
            'created_by' => $owner->id,
        ]);

        $atRisk = Responsibility::factory()
            ->for($household)
            ->for($ownerMembership, 'owner')
            ->for($owner, 'createdBy')
            ->create([
                'title' => 'School pickup',
                'status' => 'active',
                'priority' => 'high',
                'scheduled_start_at' => $now->addMinutes(15),
                'due_at' => $now->addHour(),
                'backup_membership_id' => null,
            ]);

        $covered = Responsibility::factory()
            ->for($household)
            ->for($partnerMembership, 'owner')
            ->for($owner, 'createdBy')
            ->create([
                'title' => 'Dinner prep',
                'status' => 'planned',
                'priority' => 'medium',
                'scheduled_start_at' => $now->addHours(2),
                'due_at' => $now->addHours(3),
                'backup_membership_id' => $ownerMembership->id,
            ]);

        ResponsibilityDependency::create([
            'household_id' => $household->id,
            'source_responsibility_id' => $atRisk->id,
            'dependent_responsibility_id' => $covered->id,
            'relation_type' => 'must_complete_first',
            'created_by' => $owner->id,
            'confirmed_at' => null,
        ]);

        $this->actingAs($owner)
            ->get(route('households.dashboard', $household))
            ->assertOk()
            ->assertInertia(function (AssertableInertia $page) use ($atRisk, $covered) {
                $page->component('Dashboard')
                    ->where('snapshot.active_planned_total', 2)
                    ->where('snapshot.active_planned_with_backup', 1)
                    ->where('setup.invite_members', true)
                    ->where('setup.add_responsibility', true)
                    ->where('setup.set_availability', true)
                    ->where('setup.establish_backup', true);

                $today = collect($page->toArray()['props']['todayResponsibilities'])->keyBy('id');
                expect($today[$atRisk->id]['coverage_status'])->toBe('at_risk');
                expect($today[$atRisk->id]['unconfirmed_dependencies_count'])->toBe(1);
                expect($today[$covered->id]['coverage_status'])->toBe('covered');

                $attentionKinds = collect($page->toArray()['props']['attentionItems'])->pluck('kind')->all();
                expect($attentionKinds)->toContain('owner_unavailable');
                expect($attentionKinds)->toContain('unconfirmed_dependency');
            });
    });

    test('non-member cannot access another household dashboard', function () {
        $owner = User::factory()->create();
        $stranger = User::factory()->create();
        $household = (new CreateHouseholdAction)->execute($owner, 'Private Home', 'Asia/Jakarta');

        $this->actingAs($stranger)
            ->get(route('households.dashboard', $household))
            ->assertForbidden();
    });
});

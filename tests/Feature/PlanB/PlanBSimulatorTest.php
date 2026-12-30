<?php

use App\Actions\Household\CreateHouseholdAction;
use App\Models\Availability;
use App\Models\HouseholdMembership;
use App\Models\Responsibility;
use App\Models\ResponsibilityDependency;
use App\Models\User;
use App\Services\PlanB\PlanBSimulatorService;
use Carbon\CarbonImmutable;
use Inertia\Testing\AssertableInertia;

function makePlanBHousehold(): array
{
    $owner = User::factory()->create(['name' => 'Alya Owner']);
    $adultA = User::factory()->create(['name' => 'Bima Adult']);
    $adultB = User::factory()->create(['name' => 'Citra Adult']);
    $helper = User::factory()->create(['name' => 'Dina Helper']);

    $household = (new CreateHouseholdAction)->execute($owner, 'Keluarga Harmoni', 'Asia/Jakarta');
    $ownerMembership = $household->activeMemberships()->where('user_id', $owner->id)->firstOrFail();

    $adultAMembership = HouseholdMembership::create([
        'household_id' => $household->id,
        'user_id' => $adultA->id,
        'role' => 'adult_member',
        'status' => 'active',
        'joined_at' => now(),
    ]);

    $adultBMembership = HouseholdMembership::create([
        'household_id' => $household->id,
        'user_id' => $adultB->id,
        'role' => 'adult_member',
        'status' => 'active',
        'joined_at' => now(),
    ]);

    $helperMembership = HouseholdMembership::create([
        'household_id' => $household->id,
        'user_id' => $helper->id,
        'role' => 'trusted_helper',
        'status' => 'active',
        'joined_at' => now(),
    ]);

    return compact(
        'owner', 'adultA', 'adultB', 'helper',
        'household', 'ownerMembership', 'adultAMembership', 'adultBMembership', 'helperMembership',
    );
}

test('plan b excludes current owner and unavailable members while ranking feasible backup first', function () {
    $ctx = makePlanBHousehold();
    $start = CarbonImmutable::now('UTC')->addHours(2)->startOfHour();
    $end = $start->addHours(2);

    $responsibility = Responsibility::factory()->create([
        'household_id' => $ctx['household']->id,
        'owner_membership_id' => $ctx['ownerMembership']->id,
        'backup_membership_id' => $ctx['adultAMembership']->id,
        'created_by' => $ctx['owner']->id,
        'title' => 'School pickup',
        'priority' => 'high',
        'status' => 'active',
        'scheduled_start_at' => $start,
        'due_at' => $end,
        'estimated_duration_minutes' => 45,
    ]);

    // Adult A (backup): fully available
    Availability::create([
        'household_id' => $ctx['household']->id,
        'membership_id' => $ctx['adultAMembership']->id,
        'starts_at' => $start->subMinutes(30),
        'ends_at' => $end->addMinutes(30),
        'status' => 'available',
        'created_by' => $ctx['adultA']->id,
    ]);

    // Adult B: unavailable during the window
    Availability::create([
        'household_id' => $ctx['household']->id,
        'membership_id' => $ctx['adultBMembership']->id,
        'starts_at' => $start->addMinutes(15),
        'ends_at' => $end,
        'status' => 'unavailable',
        'created_by' => $ctx['adultB']->id,
    ]);

    // Helper: unknown availability (no window recorded)
    $result = (new PlanBSimulatorService)->simulate($ctx['household'], $responsibility);

    expect($result['feasible'])->toHaveCount(1);
    expect($result['feasible'][0]['membership_id'])->toBe($ctx['adultAMembership']->id);
    expect($result['feasible'][0]['is_backup'])->toBeTrue();
    expect($result['feasible'][0]['rank'])->toBe(1);
    expect($result['feasible'][0]['requires_consent'])->toBeTrue();

    // Helper must be conditional (unknown availability, NEVER assumed feasible)
    expect($result['conditional'])->toHaveCount(1);
    expect($result['conditional'][0]['membership_id'])->toBe($ctx['helperMembership']->id);
    expect($result['conditional'][0]['availability_state'])->toBe('unknown');

    // Current owner + unavailable Adult B must be infeasible
    $infeasibleIds = collect($result['infeasible'])->pluck('membership_id')->all();
    expect($infeasibleIds)->toContain($ctx['ownerMembership']->id);
    expect($infeasibleIds)->toContain($ctx['adultBMembership']->id);

    // Simulation NEVER changes ownership automatically
    expect($responsibility->fresh()->owner_membership_id)->toBe($ctx['ownerMembership']->id);
});

test('plan b marks member with overlapping commitment as conditional', function () {
    $ctx = makePlanBHousehold();
    $start = CarbonImmutable::now('UTC')->addHours(4)->startOfHour();
    $end = $start->addHours(2);

    $target = Responsibility::factory()->create([
        'household_id' => $ctx['household']->id,
        'owner_membership_id' => $ctx['ownerMembership']->id,
        'created_by' => $ctx['owner']->id,
        'status' => 'planned',
        'scheduled_start_at' => $start,
        'due_at' => $end,
        'estimated_duration_minutes' => 60,
    ]);

    // Adult A is marked available BUT already owns an overlapping responsibility
    Availability::create([
        'household_id' => $ctx['household']->id,
        'membership_id' => $ctx['adultAMembership']->id,
        'starts_at' => $start,
        'ends_at' => $end,
        'status' => 'available',
        'created_by' => $ctx['adultA']->id,
    ]);

    Responsibility::factory()->create([
        'household_id' => $ctx['household']->id,
        'owner_membership_id' => $ctx['adultAMembership']->id,
        'created_by' => $ctx['adultA']->id,
        'title' => 'Overlapping errand',
        'status' => 'active',
        'scheduled_start_at' => $start->addMinutes(30),
        'due_at' => $start->addMinutes(90),
        'estimated_duration_minutes' => 60,
    ]);

    $result = (new PlanBSimulatorService)->simulate($ctx['household'], $target);

    $adultAEntry = collect($result['conditional'])
        ->firstWhere('membership_id', $ctx['adultAMembership']->id);

    expect($adultAEntry)->not->toBeNull();
    expect($adultAEntry['conflicting_tasks'])->toHaveCount(1);
    expect($adultAEntry['conflicting_tasks'][0]['title'])->toBe('Overlapping errand');
});

test('plan b excludes trusted helper for critical responsibility', function () {
    $ctx = makePlanBHousehold();
    $start = CarbonImmutable::now('UTC')->addHours(2);
    $end = $start->addHours(1);

    $critical = Responsibility::factory()->create([
        'household_id' => $ctx['household']->id,
        'owner_membership_id' => $ctx['ownerMembership']->id,
        'created_by' => $ctx['owner']->id,
        'priority' => 'critical',
        'status' => 'active',
        'scheduled_start_at' => $start,
        'due_at' => $end,
    ]);

    Availability::create([
        'household_id' => $ctx['household']->id,
        'membership_id' => $ctx['helperMembership']->id,
        'starts_at' => $start,
        'ends_at' => $end,
        'status' => 'available',
        'created_by' => $ctx['helper']->id,
    ]);

    $result = (new PlanBSimulatorService)->simulate($ctx['household'], $critical);

    $helperEntry = collect($result['infeasible'])
        ->firstWhere('membership_id', $ctx['helperMembership']->id);

    expect($helperEntry)->not->toBeNull();
    expect($helperEntry['excluded_reasons'][0])->toContain('Critical responsibilities require');
});

test('plan b reports honest no ready plan state and downstream ripple impact', function () {
    $ctx = makePlanBHousehold();
    $start = CarbonImmutable::now('UTC')->addHours(3);
    $end = $start->addHours(1);

    $source = Responsibility::factory()->create([
        'household_id' => $ctx['household']->id,
        'owner_membership_id' => $ctx['ownerMembership']->id,
        'created_by' => $ctx['owner']->id,
        'title' => 'Buy groceries',
        'status' => 'planned',
        'scheduled_start_at' => $start,
        'due_at' => $end,
    ]);

    $downstream = Responsibility::factory()->create([
        'household_id' => $ctx['household']->id,
        'owner_membership_id' => $ctx['adultAMembership']->id,
        'created_by' => $ctx['owner']->id,
        'title' => 'Cook dinner',
        'status' => 'planned',
    ]);

    ResponsibilityDependency::create([
        'household_id' => $ctx['household']->id,
        'source_responsibility_id' => $source->id,
        'dependent_responsibility_id' => $downstream->id,
        'relation_type' => 'must_complete_first',
        'confirmed_by' => $ctx['owner']->id,
        'confirmed_at' => now(),
        'created_by' => $ctx['owner']->id,
    ]);

    $result = (new PlanBSimulatorService)->simulate($ctx['household'], $source);

    expect($result['summary']['has_ready_plan'])->toBeFalse();
    expect($result['summary']['feasible_count'])->toBe(0);
    expect($result['impact']['downstream_count'])->toBe(1);
    expect($result['impact']['downstream_nodes'][0]['title'])->toBe('Cook dinner');
    expect($result['methodology']['weights'])->toHaveKeys([
        'availability_fit',
        'capacity_fit',
        'workload_balance',
        'continuity_fit',
        'role_fit',
    ]);
});

test('plan b controller enforces household isolation and returns deterministic results', function () {
    $ctx = makePlanBHousehold();
    $stranger = User::factory()->create();
    $otherHousehold = (new CreateHouseholdAction)->execute($stranger, 'Other Home', 'UTC');
    $otherMember = $otherHousehold->activeMemberships()->firstOrFail();
    $otherResp = Responsibility::factory()->create([
        'household_id' => $otherHousehold->id,
        'owner_membership_id' => $otherMember->id,
        'created_by' => $stranger->id,
    ]);

    $resp = Responsibility::factory()->create([
        'household_id' => $ctx['household']->id,
        'owner_membership_id' => $ctx['ownerMembership']->id,
        'created_by' => $ctx['owner']->id,
        'status' => 'active',
    ]);

    $this->actingAs($stranger)
        ->get(route('households.plan-b', $ctx['household']))
        ->assertForbidden();

    $this->actingAs($ctx['owner'])
        ->get(route('households.plan-b', $ctx['household'])."?responsibility={$otherResp->id}")
        ->assertSessionHasErrors('responsibility');

    $this->actingAs($ctx['owner'])
        ->get(route('households.plan-b', $ctx['household'])."?responsibility={$resp->id}")
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('PlanB/Show')
            ->where('simulation.responsibility.id', $resp->id)
            ->has('simulation.methodology.weights')
        );
});

<?php

use App\Actions\Household\CreateHouseholdAction;
use App\Models\Availability;
use App\Models\HouseholdMembership;
use App\Models\Responsibility;
use App\Models\User;
use App\Services\Rata\RataEngineService;
use Carbon\CarbonImmutable;
use Inertia\Testing\AssertableInertia;

test('rata calculates distinct dimensions and discloses missing estimates honestly', function () {
    $owner = User::factory()->create(['name' => 'Nadia']);
    $member = User::factory()->create(['name' => 'Farhan']);
    $household = (new CreateHouseholdAction)->execute($owner, 'Rumah Kita', 'Asia/Jakarta');
    $ownerMembership = $household->activeMemberships()->where('user_id', $owner->id)->firstOrFail();
    $memberMembership = HouseholdMembership::create([
        'household_id' => $household->id,
        'user_id' => $member->id,
        'role' => 'adult_member',
        'status' => 'active',
        'joined_at' => now(),
    ]);

    // Nadia owns 2 tasks: 1 fully estimated, 1 missing duration/planning/coordination
    Responsibility::factory()->create([
        'household_id' => $household->id,
        'owner_membership_id' => $ownerMembership->id,
        'created_by' => $owner->id,
        'status' => 'active',
        'estimated_duration_minutes' => 90,
        'effort_level' => 'high',
        'planning_load' => 8,
        'coordination_load' => 7,
    ]);
    Responsibility::factory()->create([
        'household_id' => $household->id,
        'owner_membership_id' => $ownerMembership->id,
        'created_by' => $owner->id,
        'status' => 'planned',
        'estimated_duration_minutes' => null,
        'effort_level' => null,
        'planning_load' => null,
        'coordination_load' => null,
    ]);

    // Private availability note MUST never appear in RATA output
    Availability::create([
        'household_id' => $household->id,
        'membership_id' => $ownerMembership->id,
        'starts_at' => CarbonImmutable::now('UTC')->addHours(1),
        'ends_at' => CarbonImmutable::now('UTC')->addHours(5),
        'status' => 'unavailable',
        'reason_category' => 'illness',
        'note' => 'CONFIDENTIAL_PRIVATE_MEDICAL_DETAIL',
        'created_by' => $owner->id,
    ]);

    $result = (new RataEngineService)->analyze($household, $ownerMembership);

    // Ensure private notes never leak
    expect(json_encode($result))->not->toContain('CONFIDENTIAL_PRIVATE_MEDICAL_DETAIL');

    $nadia = collect($result['profiles'])->firstWhere('membership_id', $ownerMembership->id);
    $farhan = collect($result['profiles'])->firstWhere('membership_id', $memberMembership->id);

    expect($nadia['dimensions']['time']['total_minutes'])->toBe(90);
    expect($nadia['dimensions']['time']['missing_count'])->toBe(1);
    expect($nadia['dimensions']['effort']['high_count'])->toBe(1);
    expect($nadia['dimensions']['planning']['average_score'])->toBe(8.0);
    expect($nadia['dimensions']['coordination']['average_score'])->toBe(7.0);
    expect($nadia['dimensions']['availability']['has_records'])->toBeTrue();
    expect($nadia['workload_indicator'])->not->toBeNull();

    // Farhan has 0 tasks and no availability -> insufficient data, NOT zero fairness verdict
    expect($farhan['workload_indicator'])->toBeNull();
    expect($farhan['dimensions']['availability']['has_records'])->toBeFalse();

    // Discussion indicators flag missing estimates & high mental load
    $indicatorIds = collect($result['indicators'])->pluck('id')->all();
    expect($indicatorIds)->toContain('incomplete-estimates');
    expect($indicatorIds)->toContain('mental-load');
    expect($indicatorIds)->toContain('backup-gap');
});

test('rata endpoint enforces household authorization and privacy', function () {
    $owner = User::factory()->create();
    $stranger = User::factory()->create();
    $household = (new CreateHouseholdAction)->execute($owner, 'Alpha Home', 'UTC');

    $this->actingAs($stranger)
        ->get(route('households.rata', $household))
        ->assertForbidden();

    $this->actingAs($owner)
        ->get(route('households.rata', $household))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Rata/Show')
            ->where('household.id', $household->id)
            ->has('rata.methodology.disclaimers')
        );
});

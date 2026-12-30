<?php

use App\Actions\Household\CreateHouseholdAction;
use App\Models\Availability;
use App\Models\HouseholdMembership;
use App\Models\Responsibility;
use App\Models\ResponsibilityDependency;
use App\Models\User;
use App\Services\Ripple\RippleImpactService;
use Carbon\CarbonImmutable;
use Inertia\Testing\AssertableInertia;

test('half open interval overlap treats touching boundaries as non overlapping', function () {
    $aStart = CarbonImmutable::parse('2026-12-30T10:00:00Z');
    $aEnd = CarbonImmutable::parse('2026-12-30T12:00:00Z');
    $bStart = CarbonImmutable::parse('2026-12-30T12:00:00Z');
    $bEnd = CarbonImmutable::parse('2026-12-30T14:00:00Z');

    expect(RippleImpactService::intervalsOverlap($aStart, $aEnd, $bStart, $bEnd))->toBeFalse();
    expect(RippleImpactService::intervalsOverlap($aStart, $aEnd, $bStart->subMinute(), $bEnd))->toBeTrue();
});

test('ripple map member simulation propagates confirmed links and separates unconfirmed edges as display only', function () {
    $owner = User::factory()->create(['name' => 'Maya']);
    $partner = User::factory()->create(['name' => 'Leo']);
    $household = (new CreateHouseholdAction)->execute($owner, 'Home', 'UTC');
    $ownerM = $household->activeMemberships()->where('user_id', $owner->id)->firstOrFail();
    $partnerM = HouseholdMembership::create([
        'household_id' => $household->id,
        'user_id' => $partner->id,
        'role' => 'adult_member',
        'status' => 'active',
        'joined_at' => now(),
    ]);

    $now = CarbonImmutable::now('UTC');
    Availability::create([
        'household_id' => $household->id,
        'membership_id' => $ownerM->id,
        'starts_at' => $now->subHour(),
        'ends_at' => $now->addHours(3),
        'status' => 'unavailable',
        'created_by' => $owner->id,
    ]);

    $overlappingTask = Responsibility::factory()->create([
        'household_id' => $household->id,
        'owner_membership_id' => $ownerM->id,
        'created_by' => $owner->id,
        'title' => 'School drop-off',
        'status' => 'active',
        'scheduled_start_at' => $now,
        'due_at' => $now->addHour(),
    ]);

    $unscheduledTask = Responsibility::factory()->create([
        'household_id' => $household->id,
        'owner_membership_id' => $ownerM->id,
        'created_by' => $owner->id,
        'title' => 'Pay utility bill',
        'status' => 'planned',
        'scheduled_start_at' => null,
        'due_at' => null,
    ]);

    $confirmedDependent = Responsibility::factory()->create([
        'household_id' => $household->id,
        'owner_membership_id' => $partnerM->id,
        'created_by' => $owner->id,
        'title' => 'Start morning work',
        'status' => 'active',
    ]);

    $unconfirmedDependent = Responsibility::factory()->create([
        'household_id' => $household->id,
        'owner_membership_id' => $partnerM->id,
        'created_by' => $owner->id,
        'title' => 'Tentative errand',
        'status' => 'planned',
    ]);

    ResponsibilityDependency::create([
        'household_id' => $household->id,
        'source_responsibility_id' => $overlappingTask->id,
        'dependent_responsibility_id' => $confirmedDependent->id,
        'relation_type' => 'enables',
        'confirmed_by' => $owner->id,
        'confirmed_at' => now(),
        'created_by' => $owner->id,
    ]);

    ResponsibilityDependency::create([
        'household_id' => $household->id,
        'source_responsibility_id' => $overlappingTask->id,
        'dependent_responsibility_id' => $unconfirmedDependent->id,
        'relation_type' => 'blocks',
        'confirmed_by' => null,
        'confirmed_at' => null,
        'created_by' => $owner->id,
    ]);

    $this->actingAs($owner)
        ->get(route('households.ripple-map', $household)."?member={$ownerM->id}")
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->component('RippleMap')
            ->where('focus.mode', 'member')
            ->where('focus.memberId', $ownerM->id)
            ->where('focus.reviewCount', 1)
            // Authoritative `graph` ONLY contains confirmed propagation
            ->where('graph.stats.directCount', 1)
            ->where('graph.stats.downstreamCount', 1)
            ->has('graph.edges', 1)
            // Display graph separates confirmed and unconfirmed edges clearly
            ->where('displayGraph.confirmedEdgeCount', 1)
            ->where('displayGraph.unconfirmedEdgeCount', 1)
            ->has('displayGraph.edges', 2)
        );
});

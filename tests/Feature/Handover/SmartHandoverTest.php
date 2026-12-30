<?php

use App\Actions\Handover\AcceptHandoverAction;
use App\Actions\Handover\ProposeHandoverAction;
use App\Actions\Household\CreateHouseholdAction;
use App\Exceptions\HandoverConflictException;
use App\Models\ContinuityEvent;
use App\Models\Handover;
use App\Models\HouseholdMembership;
use App\Models\Responsibility;
use App\Models\User;
use Inertia\Testing\AssertableInertia;

function makeHandoverSetup(): array
{
    $owner = User::factory()->create(['name' => 'Raka Owner']);
    $memberA = User::factory()->create(['name' => 'Sari Member']);
    $memberB = User::factory()->create(['name' => 'Tono Member']);
    $stranger = User::factory()->create(['name' => 'Outsider']);

    $household = (new CreateHouseholdAction)->execute($owner, 'Rumah Senja', 'Asia/Jakarta');
    $ownerMembership = $household->activeMemberships()->where('user_id', $owner->id)->firstOrFail();

    $memberAMembership = HouseholdMembership::create([
        'household_id' => $household->id,
        'user_id' => $memberA->id,
        'role' => 'adult_member',
        'status' => 'active',
        'joined_at' => now(),
    ]);

    $memberBMembership = HouseholdMembership::create([
        'household_id' => $household->id,
        'user_id' => $memberB->id,
        'role' => 'adult_member',
        'status' => 'active',
        'joined_at' => now(),
    ]);

    $responsibility = Responsibility::factory()->create([
        'household_id' => $household->id,
        'owner_membership_id' => $ownerMembership->id,
        'backup_membership_id' => $memberAMembership->id,
        'created_by' => $owner->id,
        'title' => 'Evening meal prep',
        'status' => 'active',
        'priority' => 'medium',
    ]);

    return compact(
        'owner', 'memberA', 'memberB', 'stranger',
        'household', 'ownerMembership', 'memberAMembership', 'memberBMembership', 'responsibility',
    );
}

test('proposing a handover does not change ownership and logs an audit event', function () {
    $ctx = makeHandoverSetup();

    $this->actingAs($ctx['owner'])
        ->post(route('households.handovers.store', $ctx['household']), [
            'responsibility_id' => $ctx['responsibility']->id,
            'to_membership_id' => $ctx['memberAMembership']->id,
            'reason' => 'Late meeting tonight.',
        ])
        ->assertRedirect();

    $handover = Handover::firstOrFail();
    expect($handover->status)->toBe(Handover::STATUS_PENDING);
    expect($handover->from_membership_id)->toBe($ctx['ownerMembership']->id);
    expect($handover->to_membership_id)->toBe($ctx['memberAMembership']->id);

    // Ownership MUST NOT change before explicit recipient acceptance
    expect($ctx['responsibility']->fresh()->owner_membership_id)->toBe($ctx['ownerMembership']->id);

    $event = ContinuityEvent::where('handover_id', $handover->id)->first();
    expect($event)->not->toBeNull();
    expect($event->event_type)->toBe(ContinuityEvent::EVENT_HANDOVER_PROPOSED);
});

test('recipient acceptance atomically transfers ownership, clears backup, cancels competing requests, and writes audit log', function () {
    $ctx = makeHandoverSetup();
    $proposer = new ProposeHandoverAction;

    $handoverA = $proposer->execute(
        $ctx['household'],
        $ctx['responsibility'],
        $ctx['owner'],
        $ctx['memberAMembership']->id,
        'Can you cover dinner?',
    );
    $handoverB = $proposer->execute(
        $ctx['household'],
        $ctx['responsibility'],
        $ctx['owner'],
        $ctx['memberBMembership']->id,
        'Also checking if you can help.',
    );

    $this->actingAs($ctx['memberA'])
        ->post(route('households.handovers.accept', [$ctx['household'], $handoverA]), [
            'decision_note' => 'Happy to handle dinner tonight.',
        ])
        ->assertRedirect(route('households.handovers.show', [$ctx['household'], $handoverA]));

    $freshResp = $ctx['responsibility']->fresh();
    expect($freshResp->owner_membership_id)->toBe($ctx['memberAMembership']->id);
    expect($freshResp->backup_membership_id)->toBeNull();

    expect($handoverA->fresh()->status)->toBe(Handover::STATUS_ACCEPTED);
    expect($handoverA->fresh()->decided_by_user_id)->toBe($ctx['memberA']->id);

    // Competing pending proposal is automatically cancelled
    expect($handoverB->fresh()->status)->toBe(Handover::STATUS_CANCELLED);

    $eventTypes = ContinuityEvent::where('responsibility_id', $ctx['responsibility']->id)
        ->pluck('event_type')
        ->all();
    expect($eventTypes)->toContain(ContinuityEvent::EVENT_HANDOVER_ACCEPTED);
    expect($eventTypes)->toContain(ContinuityEvent::EVENT_OWNER_CHANGED);
    expect($eventTypes)->toContain(ContinuityEvent::EVENT_HANDOVER_CANCELLED);
});

test('recipient rejection leaves ownership unchanged and cannot be accepted afterwards', function () {
    $ctx = makeHandoverSetup();
    $handover = (new ProposeHandoverAction)->execute(
        $ctx['household'],
        $ctx['responsibility'],
        $ctx['owner'],
        $ctx['memberAMembership']->id,
    );

    $this->actingAs($ctx['memberA'])
        ->post(route('households.handovers.reject', [$ctx['household'], $handover]), [
            'decision_note' => 'Working late too.',
        ])
        ->assertRedirect();

    expect($handover->fresh()->status)->toBe(Handover::STATUS_REJECTED);
    expect($ctx['responsibility']->fresh()->owner_membership_id)->toBe($ctx['ownerMembership']->id);

    // Cannot accept after rejection
    expect(fn () => (new AcceptHandoverAction)->execute($handover->fresh(), $ctx['memberA']))
        ->toThrow(HandoverConflictException::class);
});

test('only the intended recipient can accept or reject a handover', function () {
    $ctx = makeHandoverSetup();
    $handover = (new ProposeHandoverAction)->execute(
        $ctx['household'],
        $ctx['responsibility'],
        $ctx['owner'],
        $ctx['memberAMembership']->id,
    );

    // Owner (proposer) cannot self-accept
    $this->actingAs($ctx['owner'])
        ->post(route('households.handovers.accept', [$ctx['household'], $handover]))
        ->assertForbidden();

    // Another member cannot accept someone else's handover
    $this->actingAs($ctx['memberB'])
        ->post(route('households.handovers.accept', [$ctx['household'], $handover]))
        ->assertForbidden();

    // Stranger from outside household cannot view or decide
    $this->actingAs($ctx['stranger'])
        ->get(route('households.handovers.show', [$ctx['household'], $handover]))
        ->assertForbidden();

    expect($handover->fresh()->status)->toBe(Handover::STATUS_PENDING);
    expect($ctx['responsibility']->fresh()->owner_membership_id)->toBe($ctx['ownerMembership']->id);
});

test('duplicate pending proposal for same recipient is rejected', function () {
    $ctx = makeHandoverSetup();
    $action = new ProposeHandoverAction;

    $action->execute(
        $ctx['household'],
        $ctx['responsibility'],
        $ctx['owner'],
        $ctx['memberAMembership']->id,
    );

    expect(fn () => $action->execute(
        $ctx['household'],
        $ctx['responsibility'],
        $ctx['owner'],
        $ctx['memberAMembership']->id,
    ))->toThrow(HandoverConflictException::class);
});

test('stale proposal cannot be accepted after responsibility is modified', function () {
    $ctx = makeHandoverSetup();
    $handover = (new ProposeHandoverAction)->execute(
        $ctx['household'],
        $ctx['responsibility'],
        $ctx['owner'],
        $ctx['memberAMembership']->id,
    );

    // Advance clock and mutate responsibility after proposal snapshot
    $this->travel(5)->minutes();
    $ctx['responsibility']->update(['title' => 'Evening meal prep (updated menu)']);

    $this->actingAs($ctx['memberA'])
        ->post(route('households.handovers.accept', [$ctx['household'], $handover]))
        ->assertSessionHasErrors('handover');

    expect($handover->fresh()->status)->toBe(Handover::STATUS_PENDING);
    expect($ctx['responsibility']->fresh()->owner_membership_id)->toBe($ctx['ownerMembership']->id);

    // Handover show view warns the user honestly that proposal is stale
    $this->actingAs($ctx['memberA'])
        ->get(route('households.handovers.show', [$ctx['household'], $handover]))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('handover.is_stale', true)
        );
});

test('expired proposal is marked expired on accept attempt and leaves ownership unchanged', function () {
    $ctx = makeHandoverSetup();
    $handover = (new ProposeHandoverAction)->execute(
        $ctx['household'],
        $ctx['responsibility'],
        $ctx['owner'],
        $ctx['memberAMembership']->id,
        expiresInHours: 1,
    );

    $this->travel(2)->hours();

    expect(fn () => (new AcceptHandoverAction)->execute($handover->fresh(), $ctx['memberA']))
        ->toThrow(HandoverConflictException::class);

    expect($handover->fresh()->status)->toBe(Handover::STATUS_EXPIRED);
    expect($ctx['responsibility']->fresh()->owner_membership_id)->toBe($ctx['ownerMembership']->id);
});

test('cross-household transfer and access are blocked', function () {
    $ctx = makeHandoverSetup();
    $otherHousehold = (new CreateHouseholdAction)->execute($ctx['stranger'], 'Other House', 'UTC');
    $otherMembership = $otherHousehold->activeMemberships()->firstOrFail();

    $this->actingAs($ctx['owner'])
        ->post(route('households.handovers.store', $ctx['household']), [
            'responsibility_id' => $ctx['responsibility']->id,
            'to_membership_id' => $otherMembership->id,
        ])
        ->assertSessionHasErrors('handover');

    expect(Handover::count())->toBe(0);

    $handover = (new ProposeHandoverAction)->execute(
        $ctx['household'],
        $ctx['responsibility'],
        $ctx['owner'],
        $ctx['memberAMembership']->id,
    );

    // Accessing handover under wrong household returns 404
    $this->actingAs($ctx['stranger'])
        ->get(route('households.handovers.show', [$otherHousehold, $handover]))
        ->assertNotFound();
});

test('proposer can cancel a pending handover', function () {
    $ctx = makeHandoverSetup();
    $handover = (new ProposeHandoverAction)->execute(
        $ctx['household'],
        $ctx['responsibility'],
        $ctx['owner'],
        $ctx['memberAMembership']->id,
    );

    $this->actingAs($ctx['owner'])
        ->post(route('households.handovers.cancel', [$ctx['household'], $handover]), [
            'decision_note' => 'Meeting was cancelled.',
        ])
        ->assertRedirect();

    expect($handover->fresh()->status)->toBe(Handover::STATUS_CANCELLED);
    expect($ctx['responsibility']->fresh()->owner_membership_id)->toBe($ctx['ownerMembership']->id);
});

test('dashboard surfaces pending handover awaiting current user consent', function () {
    $ctx = makeHandoverSetup();
    (new ProposeHandoverAction)->execute(
        $ctx['household'],
        $ctx['responsibility'],
        $ctx['owner'],
        $ctx['memberAMembership']->id,
    );

    $this->actingAs($ctx['memberA'])
        ->get(route('households.dashboard', $ctx['household']))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('summary.pending_handovers_for_me', 1)
            ->where('attentionItems.0.kind', 'pending_handover')
            ->has('pendingHandovers', 1)
        );

    // Other member does not see Member A's pending inbox item in their header notifications
    $this->actingAs($ctx['memberB'])
        ->get(route('households.dashboard', $ctx['household']))
        ->assertOk()
        ->assertInertia(fn (AssertableInertia $page) => $page
            ->where('summary.pending_handovers_for_me', 0)
            ->has('pendingHandovers', 0)
        );
});

<?php

namespace App\Actions\Handover;

use App\Exceptions\HandoverConflictException;
use App\Models\ContinuityEvent;
use App\Models\Handover;
use App\Models\HouseholdMembership;
use App\Models\Responsibility;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class AcceptHandoverAction
{
    public function execute(
        Handover $handover,
        User $actor,
        ?string $decisionNote = null,
    ): Handover {
        $expiredMessage = null;

        $result = DB::transaction(function () use ($handover, $actor, $decisionNote, &$expiredMessage) {
            // Lock handover row first, then responsibility row (consistent lock order avoids deadlocks).
            $lockedHandover = Handover::whereKey($handover->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (! $lockedHandover->isPending()) {
                throw new HandoverConflictException(
                    "This handover is already {$lockedHandover->status} and can no longer be accepted."
                );
            }

            // Verify actor is strictly the intended active recipient.
            $recipientMembership = HouseholdMembership::whereKey($lockedHandover->to_membership_id)
                ->where('household_id', $lockedHandover->household_id)
                ->where('user_id', $actor->id)
                ->where('status', 'active')
                ->with('user:id,name')
                ->first();

            if (! $recipientMembership) {
                throw new HandoverConflictException('Only the intended active recipient can accept this handover.');
            }

            $now = now();

            // Check expiry: persist expired state and event, commit, then throw outside transaction.
            if ($lockedHandover->expires_at !== null && $lockedHandover->expires_at->isPast()) {
                $lockedHandover->update([
                    'status' => Handover::STATUS_EXPIRED,
                    'decided_at' => $now,
                ]);

                ContinuityEvent::create([
                    'household_id' => $lockedHandover->household_id,
                    'responsibility_id' => $lockedHandover->responsibility_id,
                    'handover_id' => $lockedHandover->id,
                    'event_type' => ContinuityEvent::EVENT_HANDOVER_EXPIRED,
                    'actor_user_id' => $actor->id,
                    'actor_membership_id' => $recipientMembership->id,
                    'metadata' => ['reason' => 'Proposal expired before decision.'],
                    'occurred_at' => $now,
                ]);

                $expiredMessage = 'This handover proposal has expired. Ask the owner to create a fresh proposal.';

                return $lockedHandover;
            }

            // Lock responsibility row for atomic ownership transfer and staleness check.
            $responsibility = Responsibility::whereKey($lockedHandover->responsibility_id)
                ->where('household_id', $lockedHandover->household_id)
                ->lockForUpdate()
                ->firstOrFail();

            $snapshot = $lockedHandover->context_snapshot ?? [];

            // Staleness detection: reject if owner changed, status became non-transferable,
            // or responsibility was updated materially after proposal snapshot.
            if (! in_array($responsibility->status, ['planned', 'active'], true)) {
                throw new HandoverConflictException(
                    "This proposal is stale because the responsibility is now {$responsibility->status}. Please review it before making a new proposal."
                );
            }

            if ($responsibility->owner_membership_id !== $lockedHandover->from_membership_id) {
                throw new HandoverConflictException(
                    'This proposal is stale because ownership changed after it was created. Please review the current owner.'
                );
            }

            $snapshotUpdatedAt = $snapshot['responsibility_updated_at'] ?? null;
            if (
                $snapshotUpdatedAt !== null
                && $responsibility->updated_at !== null
                && $responsibility->updated_at->toIso8601String() !== $snapshotUpdatedAt
            ) {
                throw new HandoverConflictException(
                    'This proposal is stale because the responsibility details changed after it was proposed. Please ask for a fresh proposal.'
                );
            }

            $previousOwner = HouseholdMembership::whereKey($responsibility->owner_membership_id)
                ->with('user:id,name')
                ->first();

            // 1. Accept the handover.
            $lockedHandover->update([
                'status' => Handover::STATUS_ACCEPTED,
                'decided_by_user_id' => $actor->id,
                'decision_note' => $decisionNote,
                'decided_at' => $now,
            ]);

            // 2. Atomically transfer ownership (and clear backup if recipient was backup).
            $responsibilityUpdates = [
                'owner_membership_id' => $recipientMembership->id,
            ];
            if ($responsibility->backup_membership_id === $recipientMembership->id) {
                $responsibilityUpdates['backup_membership_id'] = null;
            }
            $responsibility->update($responsibilityUpdates);

            // 3. Record handover acceptance and ownership change events.
            ContinuityEvent::create([
                'household_id' => $lockedHandover->household_id,
                'responsibility_id' => $responsibility->id,
                'handover_id' => $lockedHandover->id,
                'event_type' => ContinuityEvent::EVENT_HANDOVER_ACCEPTED,
                'actor_user_id' => $actor->id,
                'actor_membership_id' => $recipientMembership->id,
                'metadata' => [
                    'from_membership_id' => $lockedHandover->from_membership_id,
                    'from_name' => $previousOwner?->user?->name,
                    'to_membership_id' => $recipientMembership->id,
                    'to_name' => $recipientMembership->user?->name,
                    'decision_note' => $decisionNote,
                ],
                'occurred_at' => $now,
            ]);

            ContinuityEvent::create([
                'household_id' => $lockedHandover->household_id,
                'responsibility_id' => $responsibility->id,
                'handover_id' => $lockedHandover->id,
                'event_type' => ContinuityEvent::EVENT_OWNER_CHANGED,
                'actor_user_id' => $actor->id,
                'actor_membership_id' => $recipientMembership->id,
                'metadata' => [
                    'from_membership_id' => $lockedHandover->from_membership_id,
                    'from_name' => $previousOwner?->user?->name,
                    'to_membership_id' => $recipientMembership->id,
                    'to_name' => $recipientMembership->user?->name,
                    'source' => 'smart_handover',
                ],
                'occurred_at' => $now,
            ]);

            // 4. Cancel any other competing pending handovers for this responsibility.
            $competing = Handover::where('responsibility_id', $responsibility->id)
                ->where('id', '!=', $lockedHandover->id)
                ->where('status', Handover::STATUS_PENDING)
                ->lockForUpdate()
                ->get();

            foreach ($competing as $other) {
                $other->update([
                    'status' => Handover::STATUS_CANCELLED,
                    'decision_note' => 'Superseded because another handover proposal for this responsibility was accepted.',
                    'decided_at' => $now,
                ]);

                ContinuityEvent::create([
                    'household_id' => $other->household_id,
                    'responsibility_id' => $other->responsibility_id,
                    'handover_id' => $other->id,
                    'event_type' => ContinuityEvent::EVENT_HANDOVER_CANCELLED,
                    'actor_user_id' => $actor->id,
                    'actor_membership_id' => $recipientMembership->id,
                    'metadata' => [
                        'reason' => 'Superseded by accepted handover #'.$lockedHandover->id,
                    ],
                    'occurred_at' => $now,
                ]);
            }

            return $lockedHandover->fresh();
        });

        if ($expiredMessage !== null) {
            throw new HandoverConflictException($expiredMessage);
        }

        return $result;
    }
}

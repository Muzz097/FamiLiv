<?php

namespace App\Actions\Handover;

use App\Exceptions\HandoverConflictException;
use App\Models\ContinuityEvent;
use App\Models\Handover;
use App\Models\HouseholdMembership;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class RejectHandoverAction
{
    public function execute(
        Handover $handover,
        User $actor,
        ?string $decisionNote = null,
    ): Handover {
        return DB::transaction(function () use ($handover, $actor, $decisionNote) {
            $lockedHandover = Handover::whereKey($handover->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (! $lockedHandover->isPending()) {
                throw new HandoverConflictException(
                    "This handover is already {$lockedHandover->status} and can no longer be declined."
                );
            }

            $recipientMembership = HouseholdMembership::whereKey($lockedHandover->to_membership_id)
                ->where('household_id', $lockedHandover->household_id)
                ->where('user_id', $actor->id)
                ->where('status', 'active')
                ->with('user:id,name')
                ->first();

            if (! $recipientMembership) {
                throw new HandoverConflictException('Only the intended active recipient can decline this handover.');
            }

            $now = now();

            $lockedHandover->update([
                'status' => Handover::STATUS_REJECTED,
                'decided_by_user_id' => $actor->id,
                'decision_note' => $decisionNote,
                'decided_at' => $now,
            ]);

            ContinuityEvent::create([
                'household_id' => $lockedHandover->household_id,
                'responsibility_id' => $lockedHandover->responsibility_id,
                'handover_id' => $lockedHandover->id,
                'event_type' => ContinuityEvent::EVENT_HANDOVER_REJECTED,
                'actor_user_id' => $actor->id,
                'actor_membership_id' => $recipientMembership->id,
                'metadata' => [
                    'to_membership_id' => $recipientMembership->id,
                    'to_name' => $recipientMembership->user?->name,
                    'decision_note' => $decisionNote,
                ],
                'occurred_at' => $now,
            ]);

            return $lockedHandover->fresh();
        });
    }
}

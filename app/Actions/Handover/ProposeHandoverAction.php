<?php

namespace App\Actions\Handover;

use App\Exceptions\HandoverConflictException;
use App\Models\ContinuityEvent;
use App\Models\Handover;
use App\Models\Household;
use App\Models\HouseholdMembership;
use App\Models\Responsibility;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class ProposeHandoverAction
{
    public function execute(
        Household $household,
        Responsibility $responsibility,
        User $proposer,
        int $toMembershipId,
        ?string $reason = null,
        ?array $planBContext = null,
        ?int $expiresInHours = 168,
    ): Handover {
        return DB::transaction(function () use (
            $household,
            $responsibility,
            $proposer,
            $toMembershipId,
            $reason,
            $planBContext,
            $expiresInHours,
        ) {
            // Lock responsibility row to prevent concurrent ownership/proposal races.
            $lockedResponsibility = Responsibility::whereKey($responsibility->id)
                ->where('household_id', $household->id)
                ->lockForUpdate()
                ->firstOrFail();

            if (! in_array($lockedResponsibility->status, ['planned', 'active'], true)) {
                throw new HandoverConflictException(
                    'Only planned or active responsibilities can be handed over. Reopen this responsibility first if needed.'
                );
            }

            // Verify recipient belongs to the same household and is active.
            $toMembership = HouseholdMembership::whereKey($toMembershipId)
                ->where('household_id', $household->id)
                ->where('status', 'active')
                ->with('user:id,name')
                ->first();

            if (! $toMembership) {
                throw new HandoverConflictException('The selected recipient is not an active member of this household.');
            }

            if ($toMembership->id === $lockedResponsibility->owner_membership_id) {
                throw new HandoverConflictException('This member already owns the responsibility.');
            }

            // Reject duplicate pending proposal for the same responsibility and recipient.
            $duplicateExists = Handover::where('household_id', $household->id)
                ->where('responsibility_id', $lockedResponsibility->id)
                ->where('to_membership_id', $toMembership->id)
                ->where('status', Handover::STATUS_PENDING)
                ->where(function ($q) {
                    $q->whereNull('expires_at')->orWhere('expires_at', '>', now());
                })
                ->exists();

            if ($duplicateExists) {
                throw new HandoverConflictException('A pending handover proposal already exists for this member.');
            }

            $fromMembership = HouseholdMembership::whereKey($lockedResponsibility->owner_membership_id)
                ->with('user:id,name')
                ->first();

            $proposerMembership = $household->activeMemberships()
                ->where('user_id', $proposer->id)
                ->first();

            $now = now();
            $snapshot = [
                'title' => $lockedResponsibility->title,
                'status' => $lockedResponsibility->status,
                'priority' => $lockedResponsibility->priority,
                'owner_membership_id' => $lockedResponsibility->owner_membership_id,
                'owner_name' => $fromMembership?->user?->name,
                'backup_membership_id' => $lockedResponsibility->backup_membership_id,
                'scheduled_start_at' => $lockedResponsibility->scheduled_start_at?->toIso8601String(),
                'due_at' => $lockedResponsibility->due_at?->toIso8601String(),
                'estimated_duration_minutes' => $lockedResponsibility->estimated_duration_minutes,
                'effort_level' => $lockedResponsibility->effort_level,
                'planning_load' => $lockedResponsibility->planning_load,
                'coordination_load' => $lockedResponsibility->coordination_load,
                'responsibility_updated_at' => $lockedResponsibility->updated_at?->toIso8601String(),
                'plan_b_context' => $planBContext,
            ];

            $handover = Handover::create([
                'household_id' => $household->id,
                'responsibility_id' => $lockedResponsibility->id,
                'from_membership_id' => $lockedResponsibility->owner_membership_id,
                'to_membership_id' => $toMembership->id,
                'proposed_by_user_id' => $proposer->id,
                'status' => Handover::STATUS_PENDING,
                'reason' => $reason,
                'context_snapshot' => $snapshot,
                'proposed_at' => $now,
                'expires_at' => $expiresInHours !== null ? $now->copy()->addHours(max(1, $expiresInHours)) : null,
            ]);

            ContinuityEvent::create([
                'household_id' => $household->id,
                'responsibility_id' => $lockedResponsibility->id,
                'handover_id' => $handover->id,
                'event_type' => ContinuityEvent::EVENT_HANDOVER_PROPOSED,
                'actor_user_id' => $proposer->id,
                'actor_membership_id' => $proposerMembership?->id,
                'metadata' => [
                    'from_membership_id' => $lockedResponsibility->owner_membership_id,
                    'from_name' => $fromMembership?->user?->name,
                    'to_membership_id' => $toMembership->id,
                    'to_name' => $toMembership->user?->name,
                    'reason' => $reason,
                ],
                'occurred_at' => $now,
            ]);

            return $handover;
        });
    }
}

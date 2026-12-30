<?php

namespace App\Policies;

use App\Models\Handover;
use App\Models\Household;
use App\Models\Responsibility;
use App\Models\User;

class HandoverPolicy
{
    public function viewAny(User $user, Household $household): bool
    {
        return $household->activeMemberships()
            ->where('user_id', $user->id)
            ->exists();
    }

    public function view(User $user, Handover $handover): bool
    {
        return $handover->household->activeMemberships()
            ->where('user_id', $user->id)
            ->exists();
    }

    public function create(User $user, Household $household, Responsibility $responsibility): bool
    {
        if ($responsibility->household_id !== $household->id) {
            return false;
        }

        $membership = $household->activeMemberships()
            ->where('user_id', $user->id)
            ->first();

        if (! $membership) {
            return false;
        }

        return $membership->role === 'owner'
            || $membership->role === 'adult_member'
            || $responsibility->owner_membership_id === $membership->id;
    }

    /**
     * ONLY the intended active recipient can accept or reject a handover.
     */
    public function decide(User $user, Handover $handover): bool
    {
        $membership = $handover->household->activeMemberships()
            ->where('user_id', $user->id)
            ->first();

        if (! $membership) {
            return false;
        }

        return $membership->id === $handover->to_membership_id
            && $handover->isPending();
    }

    /**
     * Proposer, current source owner, or household owner can cancel a pending handover.
     */
    public function cancel(User $user, Handover $handover): bool
    {
        if (! $handover->isPending()) {
            return false;
        }

        $membership = $handover->household->activeMemberships()
            ->where('user_id', $user->id)
            ->first();

        if (! $membership) {
            return false;
        }

        return $membership->role === 'owner'
            || $handover->proposed_by_user_id === $user->id
            || $membership->id === $handover->from_membership_id;
    }
}

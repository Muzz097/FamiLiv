<?php

namespace App\Policies;

use App\Models\Household;
use App\Models\Responsibility;
use App\Models\User;

class ResponsibilityPolicy
{
    public function viewAny(User $user, Household $household): bool
    {
        return $household->activeMemberships()
            ->where('user_id', $user->id)
            ->exists();
    }

    public function view(User $user, Responsibility $responsibility): bool
    {
        // User must be a member of the responsibility's household
        return $responsibility->household->activeMemberships()
            ->where('user_id', $user->id)
            ->exists();
    }

    public function create(User $user, Household $household): bool
    {
        // Only adult members and owners can create responsibilities
        $membership = $household->activeMemberships()
            ->where('user_id', $user->id)
            ->first();

        if (! $membership) {
            return false;
        }

        return in_array($membership->role, ['owner', 'adult_member'], true);
    }

    public function update(User $user, Responsibility $responsibility): bool
    {
        // Only owner, creator, or household owner can edit
        $membership = $responsibility->household->activeMemberships()
            ->where('user_id', $user->id)
            ->first();

        if (! $membership) {
            return false;
        }

        $isHouseholdOwner = $membership->role === 'owner';
        $isResponsibilityOwner = $responsibility->owner_membership_id === $membership->id;
        $isCreator = $responsibility->created_by === $user->id;

        return $isHouseholdOwner || $isResponsibilityOwner || $isCreator;
    }

    public function delete(User $user, Responsibility $responsibility): bool
    {
        return $this->update($user, $responsibility);
    }

    public function assignBackup(User $user, Responsibility $responsibility): bool
    {
        // Only household owner or responsibility owner can assign backup
        $membership = $responsibility->household->activeMemberships()
            ->where('user_id', $user->id)
            ->first();

        if (! $membership) {
            return false;
        }

        $isHouseholdOwner = $membership->role === 'owner';
        $isResponsibilityOwner = $responsibility->owner_membership_id === $membership->id;

        return $isHouseholdOwner || $isResponsibilityOwner;
    }
}

<?php

namespace App\Policies;

use App\Models\Household;
use App\Models\ResponsibilityDependency;
use App\Models\User;

class ResponsibilityDependencyPolicy
{
    public function viewAny(User $user, Household $household): bool
    {
        return $household->activeMemberships()
            ->where('user_id', $user->id)
            ->exists();
    }

    public function view(User $user, ResponsibilityDependency $dependency): bool
    {
        return $dependency->household->activeMemberships()
            ->where('user_id', $user->id)
            ->exists();
    }

    public function create(User $user, Household $household): bool
    {
        // Only adult members and owners can create dependencies
        $membership = $household->activeMemberships()
            ->where('user_id', $user->id)
            ->first();

        if (! $membership) {
            return false;
        }

        return in_array($membership->role, ['owner', 'adult_member'], true);
    }

    public function delete(User $user, ResponsibilityDependency $dependency): bool
    {
        // Only creator or household owner can delete
        $membership = $dependency->household->activeMemberships()
            ->where('user_id', $user->id)
            ->first();

        if (! $membership) {
            return false;
        }

        $isHouseholdOwner = $membership->role === 'owner';
        $isCreator = $dependency->created_by === $user->id;

        return $isHouseholdOwner || $isCreator;
    }

    public function confirm(User $user, ResponsibilityDependency $dependency): bool
    {
        // Only household owner or dependency creator can confirm
        $membership = $dependency->household->activeMemberships()
            ->where('user_id', $user->id)
            ->first();

        if (! $membership) {
            return false;
        }

        $isHouseholdOwner = $membership->role === 'owner';
        $isCreator = $dependency->created_by === $user->id;

        return $isHouseholdOwner || $isCreator;
    }
}

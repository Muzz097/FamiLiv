<?php

namespace App\Policies;

use App\Models\Household;
use App\Models\User;

class HouseholdPolicy
{
    /**
     * Determine whether the user can view any models.
     * User can list households they are members of.
     */
    public function viewAny(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can view the model.
     * User can view household if they are an active member.
     */
    public function view(User $user, Household $household): bool
    {
        return $household->activeMemberships()
            ->where('user_id', $user->id)
            ->exists();
    }

    /**
     * Determine whether the user can create models.
     * Any authenticated user can create a household.
     */
    public function create(User $user): bool
    {
        return true;
    }

    /**
     * Determine whether the user can update the model.
     * Only household owners can update household details.
     */
    public function update(User $user, Household $household): bool
    {
        return $household->activeMemberships()
            ->where('user_id', $user->id)
            ->where('role', 'owner')
            ->exists();
    }

    /**
     * Determine whether the user can delete the model.
     * Only household owners can delete household.
     */
    public function delete(User $user, Household $household): bool
    {
        return $this->update($user, $household);
    }

    /**
     * Only households with active owner can exist.
     * Owners cannot leave without transferring ownership first.
     */
    public function leaveHousehold(User $user, Household $household): bool
    {
        $membership = $household->activeMemberships()
            ->where('user_id', $user->id)
            ->first();

        if (! $membership) {
            return false;
        }

        // Owner cannot leave
        if ($membership->isOwner()) {
            return false;
        }

        return true;
    }

    /**
     * Determine whether the user can invite members.
     * Only household owners can invite.
     */
    public function inviteMembers(User $user, Household $household): bool
    {
        return $this->update($user, $household);
    }

    /**
     * Determine whether the user can manage member roles.
     * Only household owners can manage roles.
     */
    public function manageMembers(User $user, Household $household): bool
    {
        return $this->update($user, $household);
    }

    /**
     * Restore and force delete not applicable for households.
     */
    public function restore(User $user, Household $household): bool
    {
        return false;
    }

    public function forceDelete(User $user, Household $household): bool
    {
        return false;
    }
}

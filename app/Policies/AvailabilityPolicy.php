<?php

namespace App\Policies;

use App\Models\Availability;
use App\Models\Household;
use App\Models\User;

class AvailabilityPolicy
{
    public function viewAny(User $user, Household $household): bool
    {
        return $household->activeMemberships()
            ->where('user_id', $user->id)
            ->exists();
    }

    public function view(User $user, Availability $availability): bool
    {
        // User must be a member of the availability's household
        return $availability->household->activeMemberships()
            ->where('user_id', $user->id)
            ->exists();
    }

    public function create(User $user, Household $household): bool
    {
        // Any active member can create availability
        return $household->activeMemberships()
            ->where('user_id', $user->id)
            ->exists();
    }

    public function update(User $user, Availability $availability): bool
    {
        // Only creator or household owner can edit
        $membership = $availability->household->activeMemberships()
            ->where('user_id', $user->id)
            ->first();

        if (! $membership) {
            return false;
        }

        $isHouseholdOwner = $membership->role === 'owner';
        $isCreator = $availability->created_by === $user->id;

        return $isHouseholdOwner || $isCreator;
    }

    public function delete(User $user, Availability $availability): bool
    {
        return $this->update($user, $availability);
    }
}

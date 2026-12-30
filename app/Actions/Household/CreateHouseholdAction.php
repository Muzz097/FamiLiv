<?php

namespace App\Actions\Household;

use App\Models\Household;
use App\Models\HouseholdMembership;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class CreateHouseholdAction
{
    /**
     * Create a new household with the authenticated user as owner.
     *
     * This is atomic: both the household and owner membership are created together
     * or the entire transaction is rolled back.
     */
    public function execute(User $creator, string $name, string $timezone = 'UTC'): Household
    {
        return DB::transaction(function () use ($creator, $name, $timezone) {
            // Create household
            $household = Household::create([
                'name' => $name,
                'timezone' => $timezone,
                'created_by' => $creator->id,
            ]);

            // Automatically create owner membership for creator
            HouseholdMembership::create([
                'household_id' => $household->id,
                'user_id' => $creator->id,
                'role' => 'owner',
                'status' => 'active',
                'joined_at' => now(),
            ]);

            return $household;
        });
    }
}

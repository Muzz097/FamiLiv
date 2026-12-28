<?php

namespace App\Actions\Availability;

use App\Models\Availability;
use App\Models\Household;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class CreateAvailabilityAction
{
    public function execute(
        Household $household,
        User $user,
        int $membershipId,
        string $startsAt,
        string $endsAt,
        string $status = 'available',
        ?string $reasonCategory = null,
        ?string $note = null,
        ?int $capacityPercentage = null,
    ): Availability {
        return DB::transaction(function () use (
            $household,
            $user,
            $membershipId,
            $startsAt,
            $endsAt,
            $status,
            $reasonCategory,
            $note,
            $capacityPercentage,
        ) {
            // Verify membership belongs to household and is active
            $membership = $household->activeMemberships()
                ->where('id', $membershipId)
                ->firstOrFail();

            return Availability::create([
                'household_id' => $household->id,
                'membership_id' => $membershipId,
                'starts_at' => $startsAt,
                'ends_at' => $endsAt,
                'status' => $status,
                'reason_category' => $reasonCategory,
                'note' => $note,
                'capacity_percentage' => $capacityPercentage,
                'created_by' => $user->id,
            ]);
        });
    }
}

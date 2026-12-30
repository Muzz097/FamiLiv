<?php

namespace App\Actions\Responsibility;

use App\Models\Responsibility;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class UpdateResponsibilityAction
{
    public function execute(
        Responsibility $responsibility,
        User $user,
        array $data,
    ): Responsibility {
        return DB::transaction(function () use ($responsibility, $data) {
            $responsibility = Responsibility::whereKey($responsibility->id)
                ->lockForUpdate()
                ->firstOrFail();

            $household = $responsibility->household;

            // Verify owner belongs to the same household and is active.
            $household->activeMemberships()
                ->where('id', $data['owner_membership_id'])
                ->firstOrFail();

            // Verify backup (when provided) belongs to the same household and is active.
            if (! empty($data['backup_membership_id'])) {
                $household->activeMemberships()
                    ->where('id', $data['backup_membership_id'])
                    ->firstOrFail();
            }

            $allowed = [
                'title',
                'description',
                'owner_membership_id',
                'backup_membership_id',
                'category',
                'status',
                'scheduled_start_at',
                'due_at',
                'estimated_duration_minutes',
                'effort_level',
                'planning_load',
                'coordination_load',
                'priority',
            ];

            $payload = array_intersect_key($data, array_flip($allowed));

            if (array_key_exists('backup_membership_id', $payload) && $payload['backup_membership_id'] === '') {
                $payload['backup_membership_id'] = null;
            }

            $responsibility->update($payload);

            return $responsibility->refresh();
        });
    }
}

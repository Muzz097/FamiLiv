<?php

namespace App\Actions\Responsibility;

use App\Models\Household;
use App\Models\Responsibility;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class CreateResponsibilityAction
{
    public function execute(
        Household $household,
        User $user,
        string $title,
        int $ownerMembershipId,
        ?int $backupMembershipId = null,
        ?string $description = null,
        ?string $category = null,
        string $status = 'planned',
        ?string $scheduledStartAt = null,
        ?string $dueAt = null,
        ?int $estimatedDurationMinutes = null,
        ?string $effortLevel = null,
        ?int $planningLoad = null,
        ?int $coordinationLoad = null,
        string $priority = 'medium',
    ): Responsibility {
        return DB::transaction(function () use (
            $household,
            $user,
            $title,
            $ownerMembershipId,
            $backupMembershipId,
            $description,
            $category,
            $status,
            $scheduledStartAt,
            $dueAt,
            $estimatedDurationMinutes,
            $effortLevel,
            $planningLoad,
            $coordinationLoad,
            $priority,
        ) {
            // Verify owner membership belongs to household and is active
            $ownerMembership = $household->activeMemberships()
                ->where('id', $ownerMembershipId)
                ->firstOrFail();

            // Verify backup membership if provided
            if ($backupMembershipId) {
                $household->activeMemberships()
                    ->where('id', $backupMembershipId)
                    ->firstOrFail();
            }

            return Responsibility::create([
                'household_id' => $household->id,
                'title' => $title,
                'description' => $description,
                'owner_membership_id' => $ownerMembershipId,
                'backup_membership_id' => $backupMembershipId,
                'category' => $category,
                'status' => $status,
                'scheduled_start_at' => $scheduledStartAt,
                'due_at' => $dueAt,
                'estimated_duration_minutes' => $estimatedDurationMinutes,
                'effort_level' => $effortLevel,
                'planning_load' => $planningLoad,
                'coordination_load' => $coordinationLoad,
                'priority' => $priority,
                'created_by' => $user->id,
            ]);
        });
    }
}

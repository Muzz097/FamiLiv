<?php

namespace Database\Factories;

use App\Models\Handover;
use App\Models\Household;
use App\Models\HouseholdMembership;
use App\Models\Responsibility;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Handover>
 */
class HandoverFactory extends Factory
{
    public function definition(): array
    {
        return [
            'household_id' => Household::factory(),
            'responsibility_id' => Responsibility::factory(),
            'from_membership_id' => HouseholdMembership::factory(),
            'to_membership_id' => HouseholdMembership::factory(),
            'proposed_by_user_id' => User::factory(),
            'decided_by_user_id' => null,
            'status' => Handover::STATUS_PENDING,
            'reason' => fake()->sentence(),
            'decision_note' => null,
            'context_snapshot' => [
                'title' => 'Sample responsibility',
                'status' => 'active',
                'priority' => 'medium',
                'owner_membership_id' => null,
                'backup_membership_id' => null,
                'scheduled_start_at' => null,
                'due_at' => null,
                'estimated_duration_minutes' => 30,
                'responsibility_updated_at' => now()->toIso8601String(),
            ],
            'proposed_at' => now(),
            'expires_at' => now()->addDays(7),
            'decided_at' => null,
        ];
    }

    public function accepted(): static
    {
        return $this->state(fn () => [
            'status' => Handover::STATUS_ACCEPTED,
            'decided_at' => now(),
        ]);
    }

    public function rejected(): static
    {
        return $this->state(fn () => [
            'status' => Handover::STATUS_REJECTED,
            'decided_at' => now(),
        ]);
    }

    public function cancelled(): static
    {
        return $this->state(fn () => [
            'status' => Handover::STATUS_CANCELLED,
            'decided_at' => now(),
        ]);
    }

    public function expired(): static
    {
        return $this->state(fn () => [
            'status' => Handover::STATUS_EXPIRED,
            'expires_at' => now()->subHour(),
            'decided_at' => now(),
        ]);
    }
}

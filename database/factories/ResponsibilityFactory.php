<?php

namespace Database\Factories;

use App\Models\Household;
use App\Models\HouseholdMembership;
use App\Models\Responsibility;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class ResponsibilityFactory extends Factory
{
    protected $model = Responsibility::class;

    public function definition(): array
    {
        return [
            'household_id' => Household::factory(),
            'title' => $this->faker->sentence(3),
            'description' => $this->faker->paragraph(),
            'owner_membership_id' => HouseholdMembership::factory(),
            'backup_membership_id' => null,
            'category' => $this->faker->word(),
            'status' => $this->faker->randomElement(['planned', 'active', 'completed', 'cancelled']),
            'scheduled_start_at' => $this->faker->dateTime(),
            'due_at' => $this->faker->dateTime(),
            'estimated_duration_minutes' => $this->faker->numberBetween(15, 480),
            'effort_level' => $this->faker->randomElement(['low', 'medium', 'high']),
            'planning_load' => $this->faker->numberBetween(1, 10),
            'coordination_load' => $this->faker->numberBetween(1, 10),
            'priority' => $this->faker->randomElement(['low', 'medium', 'high', 'critical']),
            'created_by' => User::factory(),
        ];
    }

    public function status($status): self
    {
        return $this->state(fn (array $attributes) => [
            'status' => $status,
        ]);
    }

    public function planned(): self
    {
        return $this->status('planned');
    }

    public function active(): self
    {
        return $this->status('active');
    }

    public function completed(): self
    {
        return $this->status('completed');
    }
}

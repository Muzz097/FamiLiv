<?php

namespace Database\Factories;

use App\Models\Availability;
use App\Models\Household;
use App\Models\HouseholdMembership;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class AvailabilityFactory extends Factory
{
    protected $model = Availability::class;

    public function definition(): array
    {
        $startDate = $this->faker->dateTime();
        $endDate = (clone $startDate)->modify('+'.$this->faker->numberBetween(1, 7).' days');

        return [
            'household_id' => Household::factory(),
            'membership_id' => HouseholdMembership::factory(),
            'starts_at' => $startDate,
            'ends_at' => $endDate,
            'status' => $this->faker->randomElement(['available', 'limited', 'unavailable']),
            'reason_category' => $this->faker->optional()->randomElement(['travel', 'illness', 'work_conflict', 'family_event']),
            'note' => $this->faker->optional()->sentence(),
            'capacity_percentage' => $this->faker->optional()->numberBetween(10, 100),
            'created_by' => User::factory(),
        ];
    }

    public function available(): self
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'available',
            'reason_category' => null,
        ]);
    }

    public function limited(): self
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'limited',
            'capacity_percentage' => $this->faker->numberBetween(10, 75),
        ]);
    }

    public function unavailable(): self
    {
        return $this->state(fn (array $attributes) => [
            'status' => 'unavailable',
            'reason_category' => $this->faker->randomElement(['travel', 'illness', 'work_conflict']),
        ]);
    }
}

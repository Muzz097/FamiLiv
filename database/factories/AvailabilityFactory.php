<?php

namespace Database\Factories;

use App\Models\Availability;
use App\Models\Household;
use App\Models\HouseholdMembership;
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
            'membership_id' => function (array $attributes) {
                return HouseholdMembership::factory()
                    ->create(['household_id' => $attributes['household_id']])
                    ->id;
            },
            'starts_at' => $startDate,
            'ends_at' => $endDate,
            'status' => $this->faker->randomElement(['available', 'limited', 'unavailable']),
            'reason_category' => $this->faker->optional()->randomElement(['travel', 'illness', 'work_conflict', 'family_event']),
            'note' => $this->faker->optional()->sentence(),
            'capacity_percentage' => $this->faker->optional()->numberBetween(10, 100),
            'created_by' => function (array $attributes) {
                return HouseholdMembership::findOrFail($attributes['membership_id'])->user_id;
            },
        ];
    }

    public function status(string $status): self
    {
        return $this->state(function (array $attributes) use ($status) {
            $state = ['status' => $status];

            if ($status === 'available') {
                $state['reason_category'] = null;
                $state['capacity_percentage'] = null;
            } elseif ($status === 'limited') {
                $state['capacity_percentage'] = $this->faker->numberBetween(10, 75);
            } elseif ($status === 'unavailable') {
                $state['capacity_percentage'] = null;
            }

            return $state;
        });
    }

    public function available(): self
    {
        return $this->status('available');
    }

    public function limited(): self
    {
        return $this->status('limited');
    }

    public function unavailable(): self
    {
        return $this->status('unavailable');
    }
}

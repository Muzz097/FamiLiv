<?php

namespace Database\Factories;

use App\Models\Household;
use App\Models\Responsibility;
use App\Models\ResponsibilityDependency;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class ResponsibilityDependencyFactory extends Factory
{
    protected $model = ResponsibilityDependency::class;

    public function definition(): array
    {
        return [
            'household_id' => Household::factory(),
            'source_responsibility_id' => Responsibility::factory(),
            'dependent_responsibility_id' => Responsibility::factory(),
            'relation_type' => $this->faker->randomElement(['must_complete_first', 'blocks', 'enables', 'requires']),
            'explanation' => $this->faker->optional()->paragraph(),
            'confirmed_by' => null,
            'confirmed_at' => null,
            'created_by' => User::factory(),
        ];
    }

    public function confirmed(): self
    {
        return $this->state(fn (array $attributes) => [
            'confirmed_by' => User::factory(),
            'confirmed_at' => now(),
        ]);
    }
}

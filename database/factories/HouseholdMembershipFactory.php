<?php

namespace Database\Factories;

use App\Models\Household;
use App\Models\HouseholdMembership;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class HouseholdMembershipFactory extends Factory
{
    protected $model = HouseholdMembership::class;

    public function definition(): array
    {
        return [
            'household_id' => Household::factory(),
            'user_id' => User::factory(),
            'role' => 'adult_member',
            'status' => 'active',
            'joined_at' => now(),
        ];
    }

    public function owner(): self
    {
        return $this->state(fn (array $attributes) => [
            'role' => 'owner',
        ]);
    }

    public function adultMember(): self
    {
        return $this->state(fn (array $attributes) => [
            'role' => 'adult_member',
        ]);
    }

    public function status(string $status): self
    {
        return $this->state(fn (array $attributes) => [
            'status' => $status,
        ]);
    }
}

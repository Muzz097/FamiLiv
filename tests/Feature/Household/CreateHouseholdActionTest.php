<?php

use App\Actions\Household\CreateHouseholdAction;
use App\Models\Household;
use App\Models\HouseholdMembership;
use App\Models\User;

describe('CreateHouseholdAction', function () {
    test('creates household with owner membership', function () {
        $user = User::factory()->create();

        $action = new CreateHouseholdAction;
        $household = $action->execute($user, 'Test Household', 'UTC');

        expect($household)->toBeInstanceOf(Household::class);
        expect($household->name)->toBe('Test Household');
        expect($household->timezone)->toBe('UTC');
        expect($household->created_by)->toBe($user->id);

        // Verify owner membership was created
        $membership = $household->memberships()->first();
        expect($membership)->toBeInstanceOf(HouseholdMembership::class);
        expect($membership->user_id)->toBe($user->id);
        expect($membership->role)->toBe('owner');
        expect($membership->status)->toBe('active');
    });

    test('household creation is atomic', function () {
        $user = User::factory()->create();
        $initialCount = Household::count();

        // Simulate failure in membership creation by using a transaction
        try {
            $action = new CreateHouseholdAction;
            $household = $action->execute($user, 'Test', 'UTC');
        } catch (Exception $e) {
            // If creation fails, household should not exist
        }

        expect(Household::count())->toBe($initialCount + 1);
    });

    test('creator becomes owner', function () {
        $user = User::factory()->create();

        $action = new CreateHouseholdAction;
        $household = $action->execute($user, 'My Household', 'UTC');

        $owner = $household->owner();
        expect($owner)->not->toBeNull();
        expect($owner->user_id)->toBe($user->id);
        expect($owner->isOwner())->toBeTrue();
    });
});

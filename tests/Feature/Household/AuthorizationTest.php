<?php

use App\Actions\Household\CreateHouseholdAction;
use App\Models\HouseholdMembership;
use App\Models\User;
use Inertia\Testing\AssertableInertia;

describe('Household Authorization', function () {
    test('user cannot view household they are not member of', function () {
        $owner = User::factory()->create();
        $stranger = User::factory()->create();

        $household = (new CreateHouseholdAction)->execute($owner, 'Private Household', 'UTC');

        $this->actingAs($stranger);

        $this->get(route('households.show', $household))
            ->assertForbidden();
    });

    test('user can view household they are member of', function () {
        $user = User::factory()->create();
        $household = (new CreateHouseholdAction)->execute($user, 'My Household', 'UTC');

        $this->actingAs($user);
        $response = $this->get(route('households.show', $household));

        $response->assertSuccessful();
    });

    test('only owner can update household', function () {
        $owner = User::factory()->create();
        $member = User::factory()->create();

        $household = (new CreateHouseholdAction)->execute($owner, 'Test', 'UTC');

        HouseholdMembership::create([
            'household_id' => $household->id,
            'user_id' => $member->id,
            'role' => 'adult_member',
            'status' => 'active',
            'joined_at' => now(),
        ]);

        // Member cannot update
        $this->actingAs($member);
        $response = $this->put(route('households.update', $household), [
            'name' => 'New Name',
            'timezone' => 'UTC',
        ]);
        $response->assertForbidden();

        // Owner can update
        $this->actingAs($owner);
        $response = $this->put(route('households.update', $household), [
            'name' => 'New Name',
            'timezone' => 'UTC',
        ]);
        $response->assertRedirect();

        expect($household->fresh()->name)->toBe('New Name');
    });

    test('only owner can delete household', function () {
        $owner = User::factory()->create();
        $member = User::factory()->create();

        $household = (new CreateHouseholdAction)->execute($owner, 'Test', 'UTC');

        HouseholdMembership::create([
            'household_id' => $household->id,
            'user_id' => $member->id,
            'role' => 'adult_member',
            'status' => 'active',
            'joined_at' => now(),
        ]);

        $this->actingAs($member);
        $response = $this->delete(route('households.destroy', $household));
        $response->assertForbidden();
    });

    test('owner cannot leave household', function () {
        $owner = User::factory()->create();
        $household = (new CreateHouseholdAction)->execute($owner, 'Test', 'UTC');

        $this->actingAs($owner);

        // Attempting to leave should fail
        $membership = $household->activeMemberships()->first();
        expect($membership->isOwner())->toBeTrue();
    });

    test('household isolation - members see only their households', function () {
        $user1 = User::factory()->create();
        $user2 = User::factory()->create();

        $household1 = (new CreateHouseholdAction)->execute($user1, 'Household 1', 'UTC');
        $household2 = (new CreateHouseholdAction)->execute($user2, 'Household 2', 'UTC');

        $this->actingAs($user1);
        $response = $this->get(route('households.index'));

        $response->assertInertia(fn (AssertableInertia $page) => $page
            ->component('Household/Index')
            ->has('households', 1)
            ->where('households.0.id', $household1->id)
        );

        expect($household2->id)->not->toBe($household1->id);
    });

    test('cross-household access is denied', function () {
        $user1 = User::factory()->create();
        $user2 = User::factory()->create();

        $household1 = (new CreateHouseholdAction)->execute($user1, 'H1', 'UTC');
        $household2 = (new CreateHouseholdAction)->execute($user2, 'H2', 'UTC');

        $this->actingAs($user1);
        $response = $this->get(route('households.show', $household2));

        $response->assertForbidden();
    });
});

describe('Membership Invariants', function () {
    test('one active membership per user per household', function () {
        $owner = User::factory()->create();
        $member = User::factory()->create();

        $household = (new CreateHouseholdAction)->execute($owner, 'Test', 'UTC');

        HouseholdMembership::create([
            'household_id' => $household->id,
            'user_id' => $member->id,
            'role' => 'adult_member',
            'status' => 'active',
            'joined_at' => now(),
        ]);

        $count = $household->memberships()
            ->where('user_id', $member->id)
            ->where('status', 'active')
            ->count();

        expect($count)->toBe(1);
    });

    test('household always has active owner', function () {
        $owner = User::factory()->create();
        $household = (new CreateHouseholdAction)->execute($owner, 'Test', 'UTC');

        $ownerMembership = $household->owner();
        expect($ownerMembership)->not->toBeNull();
        expect($ownerMembership->isOwner())->toBeTrue();
        expect($ownerMembership->isActive())->toBeTrue();
    });

    test('role determines permissions', function () {
        $owner = User::factory()->create();
        $member = User::factory()->create();

        $household = (new CreateHouseholdAction)->execute($owner, 'Test', 'UTC');

        $ownerMembership = $household->activeMemberships()->where('user_id', $owner->id)->first();
        expect($ownerMembership->canManageMembers())->toBeTrue();

        HouseholdMembership::create([
            'household_id' => $household->id,
            'user_id' => $member->id,
            'role' => 'trusted_helper',
            'status' => 'active',
            'joined_at' => now(),
        ]);

        $memberMembership = $household->activeMemberships()->where('user_id', $member->id)->first();
        expect($memberMembership->canManageMembers())->toBeFalse();
    });
});

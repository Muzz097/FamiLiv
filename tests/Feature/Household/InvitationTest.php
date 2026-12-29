<?php

use App\Actions\Household\AcceptInvitationAction;
use App\Actions\Household\CreateHouseholdAction;
use App\Actions\Household\InviteMemberAction;
use App\Models\HouseholdInvitation;
use App\Models\HouseholdMembership;
use App\Models\User;
use Symfony\Component\HttpKernel\Exception\UnauthorizedHttpException;

describe('InviteMemberAction', function () {
    test('owner can invite member', function () {
        $owner = User::factory()->create();
        $household = (new CreateHouseholdAction)->execute($owner, 'Test Household', 'UTC');

        $action = new InviteMemberAction;
        $invitation = $action->execute(
            $household,
            $owner,
            'member@example.com',
            'adult_member'
        );

        expect($invitation)->toBeInstanceOf(HouseholdInvitation::class);
        expect($invitation->email)->toBe('member@example.com');
        expect($invitation->role)->toBe('adult_member');
        expect($invitation->status)->toBe('pending');
        expect($invitation->plain_token)->not->toBeNull();
    });

    test('non-owner cannot invite', function () {
        $owner = User::factory()->create();
        $member = User::factory()->create();

        $household = (new CreateHouseholdAction)->execute($owner, 'Test', 'UTC');

        // Add member (non-owner)
        HouseholdMembership::create([
            'household_id' => $household->id,
            'user_id' => $member->id,
            'role' => 'adult_member',
            'status' => 'active',
            'joined_at' => now(),
        ]);

        $action = new InviteMemberAction;

        expect(function () use ($action, $household, $member) {
            $action->execute($household, $member, 'other@example.com', 'adult_member');
        })->toThrow(UnauthorizedHttpException::class);
    });

    test('cannot invite already-active member', function () {
        $owner = User::factory()->create();
        $existing = User::factory()->create();

        $household = (new CreateHouseholdAction)->execute($owner, 'Test', 'UTC');

        HouseholdMembership::create([
            'household_id' => $household->id,
            'user_id' => $existing->id,
            'role' => 'adult_member',
            'status' => 'active',
            'joined_at' => now(),
        ]);

        $action = new InviteMemberAction;

        expect(function () use ($action, $household, $owner, $existing) {
            $action->execute($household, $owner, $existing->email, 'adult_member');
        })->toThrow(InvalidArgumentException::class);
    });

    test('invitation token is hashed', function () {
        $owner = User::factory()->create();
        $household = (new CreateHouseholdAction)->execute($owner, 'Test', 'UTC');

        $action = new InviteMemberAction;
        $invitation = $action->execute($household, $owner, 'member@example.com', 'adult_member');

        $plainToken = $invitation->plain_token;
        $hashedToken = HouseholdInvitation::hashToken($plainToken);

        expect($invitation->token)->toBe($hashedToken);
        expect($invitation->token)->not->toBe($plainToken);
    });
});

describe('AcceptInvitationAction', function () {
    test('valid invitation can be accepted', function () {
        $owner = User::factory()->create();
        $newMember = User::factory()->create(['email' => 'member@example.com']);

        $household = (new CreateHouseholdAction)->execute($owner, 'Test', 'UTC');

        $inviteAction = new InviteMemberAction;
        $invitation = $inviteAction->execute($household, $owner, 'member@example.com', 'adult_member');

        $acceptAction = new AcceptInvitationAction;
        $membership = $acceptAction->execute($newMember, $invitation->plain_token);

        expect($membership)->toBeInstanceOf(HouseholdMembership::class);
        expect($membership->user_id)->toBe($newMember->id);
        expect($membership->household_id)->toBe($household->id);
        expect($membership->role)->toBe('adult_member');
        expect($membership->status)->toBe('active');

        // Verify invitation is marked accepted
        $invitation->refresh();
        expect($invitation->status)->toBe('accepted');
        expect($invitation->accepted_by)->toBe($newMember->id);
    });

    test('invalid token is rejected', function () {
        $user = User::factory()->create();

        $acceptAction = new AcceptInvitationAction;

        expect(function () use ($acceptAction, $user) {
            $acceptAction->execute($user, 'invalid-token');
        })->toThrow(InvalidArgumentException::class, 'Invalid invitation token');
    });

    test('expired invitation cannot be accepted', function () {
        $owner = User::factory()->create();
        $newMember = User::factory()->create(['email' => 'member@example.com']);

        $household = (new CreateHouseholdAction)->execute($owner, 'Test', 'UTC');

        // Create expired invitation
        $invitation = HouseholdInvitation::create([
            'household_id' => $household->id,
            'email' => 'member@example.com',
            'token' => HouseholdInvitation::hashToken('test-token'),
            'role' => 'adult_member',
            'status' => 'pending',
            'expires_at' => now()->subHours(1),
            'created_by' => $owner->id,
        ]);

        $acceptAction = new AcceptInvitationAction;

        expect(function () use ($acceptAction, $newMember) {
            $acceptAction->execute($newMember, 'test-token');
        })->toThrow(InvalidArgumentException::class, 'expired');
    });

    test('invitation cannot be reused', function () {
        $owner = User::factory()->create();
        $member1 = User::factory()->create(['email' => 'member1@example.com']);
        $member2 = User::factory()->create(['email' => 'member2@example.com']);

        $household = (new CreateHouseholdAction)->execute($owner, 'Test', 'UTC');

        $inviteAction = new InviteMemberAction;
        $invitation = $inviteAction->execute($household, $owner, 'member1@example.com', 'adult_member');

        // First acceptance succeeds
        $acceptAction = new AcceptInvitationAction;
        $acceptAction->execute($member1, $invitation->plain_token);

        // Second attempt fails
        expect(function () use ($acceptAction, $member2) {
            $acceptAction->execute($member2, 'some-token');
        })->toThrow(InvalidArgumentException::class);
    });

    test('invitation email must match user email', function () {
        $owner = User::factory()->create();
        $user = User::factory()->create(['email' => 'user@example.com']);

        $household = (new CreateHouseholdAction)->execute($owner, 'Test', 'UTC');

        $inviteAction = new InviteMemberAction;
        $invitation = $inviteAction->execute($household, $owner, 'other@example.com', 'adult_member');

        $acceptAction = new AcceptInvitationAction;

        expect(function () use ($acceptAction, $user, $invitation) {
            $acceptAction->execute($user, $invitation->plain_token);
        })->toThrow(UnauthorizedHttpException::class);
    });
});

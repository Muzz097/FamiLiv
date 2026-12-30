<?php

use App\Actions\Household\CreateHouseholdAction;
use App\Actions\Household\InviteMemberAction;
use App\Models\HouseholdInvitation;
use App\Models\User;
use Inertia\Testing\AssertableInertia;

describe('Onboarding & Pending Invitations', function () {
    test('onboarding discovers pending invitations for authenticated user without exposing tokens', function () {
        $owner = User::factory()->create(['name' => 'Ayu Owner']);
        $invitee = User::factory()->create(['email' => 'invitee@example.com']);
        $other = User::factory()->create(['email' => 'other@example.com']);

        $household = (new CreateHouseholdAction)->execute($owner, 'Rumah Pratama', 'Asia/Jakarta');

        (new InviteMemberAction)->execute($household, $owner, 'invitee@example.com', 'adult_member');
        (new InviteMemberAction)->execute($household, $owner, 'other@example.com', 'adult_member');

        $this->actingAs($invitee)
            ->get(route('onboarding.show'))
            ->assertSuccessful()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Onboarding')
                ->has('pendingInvitations', 1)
                ->where('pendingInvitations.0.household_name', 'Rumah Pratama')
                ->where('pendingInvitations.0.inviter_name', 'Ayu Owner')
                ->where('pendingInvitations.0.email', 'invitee@example.com')
                ->missing('pendingInvitations.0.token')
            );
    });

    test('authenticated user can accept their own pending invitation by id', function () {
        $owner = User::factory()->create();
        $invitee = User::factory()->create(['email' => 'joiner@example.com']);
        $household = (new CreateHouseholdAction)->execute($owner, 'Keluarga Santoso', 'Asia/Jakarta');

        $invitation = (new InviteMemberAction)->execute($household, $owner, 'joiner@example.com', 'adult_member');

        $this->actingAs($invitee)
            ->post(route('invitations.accept-pending', $invitation->id))
            ->assertRedirect(route('households.dashboard', $household->id));

        expect($invitation->fresh()->status)->toBe('accepted');
        expect($household->activeMemberships()->where('user_id', $invitee->id)->exists())->toBeTrue();
    });

    test('unrelated user cannot accept another users pending invitation', function () {
        $owner = User::factory()->create();
        $stranger = User::factory()->create(['email' => 'stranger@example.com']);
        $household = (new CreateHouseholdAction)->execute($owner, 'Private Home', 'UTC');

        $invitation = (new InviteMemberAction)->execute($household, $owner, 'intended@example.com', 'adult_member');

        $this->actingAs($stranger)
            ->post(route('invitations.accept-pending', $invitation->id))
            ->assertSessionHasErrors('invitation');

        expect($invitation->fresh()->status)->toBe('pending');
        expect($household->activeMemberships()->where('user_id', $stranger->id)->exists())->toBeFalse();
    });

    test('expired pending invitation cannot be accepted by id', function () {
        $owner = User::factory()->create();
        $invitee = User::factory()->create(['email' => 'late@example.com']);
        $household = (new CreateHouseholdAction)->execute($owner, 'Home', 'UTC');

        $invitation = HouseholdInvitation::create([
            'household_id' => $household->id,
            'email' => 'late@example.com',
            'token' => HouseholdInvitation::hashToken('expired-pending-token'),
            'role' => 'adult_member',
            'status' => 'pending',
            'expires_at' => now()->subMinute(),
            'created_by' => $owner->id,
        ]);

        $this->actingAs($invitee)
            ->post(route('invitations.accept-pending', $invitation->id))
            ->assertSessionHasErrors('invitation');

        expect($household->activeMemberships()->where('user_id', $invitee->id)->exists())->toBeFalse();
    });

    test('authenticated user can decline their own pending invitation by id', function () {
        $owner = User::factory()->create();
        $invitee = User::factory()->create(['email' => 'decline@example.com']);
        $household = (new CreateHouseholdAction)->execute($owner, 'Home', 'UTC');

        $invitation = (new InviteMemberAction)->execute($household, $owner, 'decline@example.com', 'adult_member');

        $this->actingAs($invitee)
            ->post(route('invitations.reject-pending', $invitation->id))
            ->assertSessionHas('success');

        expect($invitation->fresh()->status)->toBe('rejected');
    });

    test('household creation validates input and redirects to dashboard on success', function () {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->post(route('households.store'), [
                'name' => '',
                'timezone' => 'Invalid/Timezone',
            ])
            ->assertSessionHasErrors(['name', 'timezone']);

        $this->actingAs($user)
            ->post(route('households.store'), [
                'name' => 'Rumah Harapan',
                'timezone' => 'Asia/Jakarta',
            ])
            ->assertRedirect();

        $household = $user->activeHouseholds()->first();
        expect($household)->not->toBeNull();
        expect($household->name)->toBe('Rumah Harapan');
    });
});

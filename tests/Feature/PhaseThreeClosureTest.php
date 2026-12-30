<?php

use App\Actions\Household\CreateHouseholdAction;
use App\Actions\Household\InviteMemberAction;
use App\Mail\HouseholdInvitationMail;
use App\Models\Availability;
use App\Models\Household;
use App\Models\HouseholdInvitation;
use App\Models\HouseholdMembership;
use App\Models\Responsibility;
use App\Models\ResponsibilityDependency;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia;

describe('Public landing and authentication', function () {
    test('guest sees the FamiLiv landing page', function () {
        $this->get(route('home'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Welcome')
                ->where('auth.user', null)
            );
    });

    test('guest is redirected from the dashboard to login', function () {
        $this->get(route('dashboard'))
            ->assertRedirect(route('login'));
    });

    test('user can sign in and sign out', function () {
        $user = User::factory()->create([
            'password' => Hash::make('password123'),
        ]);

        $this->post(route('login'), [
            'email' => $user->email,
            'password' => 'password123',
        ])->assertRedirect(route('dashboard'));

        $this->assertAuthenticatedAs($user);

        $this->post(route('logout'))
            ->assertRedirect('/');

        $this->assertGuest();
    });

    test('registration logs the user in and routes through onboarding', function () {
        $this->post(route('register'), [
            'name' => 'Ayu Pratama',
            'email' => 'ayu@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertRedirect(route('dashboard'));

        $this->assertAuthenticated();

        $user = User::where('email', 'ayu@example.com')->firstOrFail();
        expect($user->name)->toBe('Ayu Pratama');

        $this->get(route('dashboard'))
            ->assertRedirect(route('onboarding.show'));

        $this->get(route('onboarding.show'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Onboarding')
                ->has('pendingInvitations', 0)
            );
    });

    test('guests return to an invitation after registering', function () {
        Mail::fake();

        $owner = User::factory()->create();
        $household = (new CreateHouseholdAction)->execute($owner, 'Keluarga Pratama', 'Asia/Jakarta');
        $invitation = (new InviteMemberAction)->execute(
            $household,
            $owner,
            'newmember@example.com',
            'adult_member',
        );
        $token = $invitation->plain_token;

        $this->get(route('invitations.show', $token))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Invitation/Accept')
                ->where('auth.user', null)
                ->where('household.name', 'Keluarga Pratama')
                ->where('email', 'newmember@example.com')
            );

        $this->post(route('register'), [
            'name' => 'New Member',
            'email' => 'newmember@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertRedirect(route('invitations.show', $token));

        $this->get(route('invitations.show', $token))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Invitation/Accept')
                ->where('auth.user.email', 'newmember@example.com')
            );
    });
});

describe('Household onboarding and dashboard', function () {
    test('onboarding redirects users who already have a household', function () {
        $owner = User::factory()->create();
        (new CreateHouseholdAction)->execute($owner, 'Existing Home', 'UTC');

        $this->actingAs($owner)
            ->get(route('onboarding.show'))
            ->assertRedirect(route('dashboard'));
    });

    test('new user can create a household and see a factual dashboard', function () {
        $owner = User::factory()->create();

        $this->actingAs($owner);

        $response = $this->post(route('households.store'), [
            'name' => 'Rumah Tangga Kami',
            'timezone' => 'Asia/Jakarta',
        ]);

        $household = Household::where('name', 'Rumah Tangga Kami')->firstOrFail();

        $response->assertRedirect(route('households.dashboard', $household));

        $membership = $household->activeMemberships()->where('user_id', $owner->id)->first();
        expect($membership)->not->toBeNull();
        expect($membership->isOwner())->toBeTrue();
        expect($household->timezone)->toBe('Asia/Jakarta');

        $this->get(route('households.dashboard', $household))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Dashboard')
                ->where('household.id', $household->id)
                ->where('household.name', 'Rumah Tangga Kami')
                ->where('membership.role', 'owner')
                ->where('summary.members', 1)
                ->where('summary.responsibilities_total', 0)
                ->where('summary.pending_invitations', 0)
                ->where('can.update', true)
                ->where('can.inviteMembers', true)
                ->where('can.createResponsibilities', true)
            );
    });

    test('dashboard is isolated to the member households and hides owner-only data', function () {
        Mail::fake();

        $owner = User::factory()->create();
        $member = User::factory()->create();
        $otherOwner = User::factory()->create();

        $household = (new CreateHouseholdAction)->execute($owner, 'Alpha Home', 'UTC');
        $otherHousehold = (new CreateHouseholdAction)->execute($otherOwner, 'Beta Home', 'UTC');

        HouseholdMembership::create([
            'household_id' => $household->id,
            'user_id' => $member->id,
            'role' => 'adult_member',
            'status' => 'active',
            'joined_at' => now(),
        ]);

        (new InviteMemberAction)->execute($household, $owner, 'pending@example.com', 'adult_member');

        $this->actingAs($member);

        $this->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Dashboard')
                ->where('household.id', $household->id)
                ->has('households', 1)
                ->where('households.0.id', $household->id)
                ->has('pendingInvitations', 0)
                ->where('summary.pending_invitations', null)
                ->where('can.update', false)
                ->where('can.inviteMembers', false)
            );

        $this->get(route('households.dashboard', $otherHousehold))
            ->assertForbidden();
    });

    test('owner sees pending invitation metadata without tokens', function () {
        Mail::fake();

        $owner = User::factory()->create();
        $household = (new CreateHouseholdAction)->execute($owner, 'Owner Home', 'UTC');
        $invitation = (new InviteMemberAction)->execute($household, $owner, 'invitee@example.com', 'trusted_helper');

        $this->actingAs($owner);

        $this->get(route('households.show', $household))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Household/Show')
                ->has('invitations', 1)
                ->where('invitations.0.email', 'invitee@example.com')
                ->where('invitations.0.role', 'trusted_helper')
                ->missing('invitations.0.token')
                ->where('can.inviteMembers', true)
            );

        expect($invitation->token)->not->toBe($invitation->plain_token);
    });
});

describe('Membership invitations', function () {
    test('owner invitation emails a plain token while storing only its hash', function () {
        Mail::fake();

        $owner = User::factory()->create();
        $household = (new CreateHouseholdAction)->execute($owner, 'Test Home', 'UTC');

        $this->actingAs($owner);

        $this->post(route('invitations.store', $household), [
            'email' => 'newmember@example.com',
            'role' => 'adult_member',
        ])->assertRedirect();

        $invitation = HouseholdInvitation::where('email', 'newmember@example.com')->firstOrFail();

        expect($invitation->status)->toBe('pending');
        expect(strlen($invitation->token))->toBe(64);

        Mail::assertSent(HouseholdInvitationMail::class, function (HouseholdInvitationMail $mail) use ($invitation) {
            return $mail->hasTo('newmember@example.com')
                && $mail->invitation->is($invitation)
                && $mail->plainToken !== ''
                && HouseholdInvitation::hashToken($mail->plainToken) === $invitation->token
                && str_contains($mail->render(), $mail->plainToken);
        });
    });

    test('non-owner cannot invite members and does not see pending invitations', function () {
        Mail::fake();

        $owner = User::factory()->create();
        $member = User::factory()->create();
        $household = (new CreateHouseholdAction)->execute($owner, 'Test Home', 'UTC');

        HouseholdMembership::create([
            'household_id' => $household->id,
            'user_id' => $member->id,
            'role' => 'adult_member',
            'status' => 'active',
            'joined_at' => now(),
        ]);

        (new InviteMemberAction)->execute($household, $owner, 'pending@example.com', 'adult_member');

        $this->actingAs($member);

        $this->post(route('invitations.store', $household), [
            'email' => 'another@example.com',
            'role' => 'adult_member',
        ])->assertForbidden();

        $this->get(route('households.show', $household))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Household/Show')
                ->has('invitations', 0)
                ->where('can.inviteMembers', false)
            );
    });

    test('duplicate pending invitation is rejected', function () {
        Mail::fake();

        $owner = User::factory()->create();
        $household = (new CreateHouseholdAction)->execute($owner, 'Test Home', 'UTC');
        $this->actingAs($owner);

        $this->post(route('invitations.store', $household), [
            'email' => 'newmember@example.com',
            'role' => 'adult_member',
        ])->assertRedirect();

        $this->from(route('households.show', $household))
            ->post(route('invitations.store', $household), [
                'email' => 'newmember@example.com',
                'role' => 'adult_member',
            ])
            ->assertSessionHasErrors('email');

        expect(HouseholdInvitation::where('email', 'newmember@example.com')->count())->toBe(1);
    });

    test('invited recipient can accept an invitation and join the household', function () {
        Mail::fake();

        $owner = User::factory()->create();
        $recipient = User::factory()->create(['email' => 'recipient@example.com']);
        $household = (new CreateHouseholdAction)->execute($owner, 'Test Home', 'UTC');
        $invitation = (new InviteMemberAction)->execute($household, $owner, 'recipient@example.com', 'adult_member');

        $this->actingAs($recipient);

        $this->post(route('invitations.accept', $invitation->plain_token))
            ->assertRedirect(route('households.dashboard', $household));

        expect($household->activeMemberships()->where('user_id', $recipient->id)->first()?->role)
            ->toBe('adult_member');

        $invitation->refresh();
        expect($invitation->status)->toBe('accepted');
        expect($invitation->accepted_by)->toBe($recipient->id);
    });

    test('invitation cannot be accepted by a different email address', function () {
        Mail::fake();

        $owner = User::factory()->create();
        $wrongUser = User::factory()->create(['email' => 'wrong@example.com']);
        $household = (new CreateHouseholdAction)->execute($owner, 'Test Home', 'UTC');
        $invitation = (new InviteMemberAction)->execute($household, $owner, 'recipient@example.com', 'adult_member');

        $this->actingAs($wrongUser);

        $this->post(route('invitations.accept', $invitation->plain_token))
            ->assertSessionHasErrors('token');

        expect($household->activeMemberships()->where('user_id', $wrongUser->id)->exists())->toBeFalse();
        expect($invitation->fresh()->status)->toBe('pending');
    });

    test('recipient can decline an invitation', function () {
        Mail::fake();

        $owner = User::factory()->create();
        $recipient = User::factory()->create(['email' => 'recipient@example.com']);
        $household = (new CreateHouseholdAction)->execute($owner, 'Test Home', 'UTC');
        $invitation = (new InviteMemberAction)->execute($household, $owner, 'recipient@example.com', 'trusted_helper');

        $this->actingAs($recipient);

        $this->post(route('invitations.reject', $invitation->plain_token))
            ->assertRedirect(route('dashboard'));

        expect($invitation->fresh()->status)->toBe('rejected');
        expect($household->activeMemberships()->where('user_id', $recipient->id)->exists())->toBeFalse();
    });

    test('invalid or revoked invitation tokens render the unavailable page', function () {
        Mail::fake();

        $owner = User::factory()->create();
        $household = (new CreateHouseholdAction)->execute($owner, 'Test Home', 'UTC');
        $invitation = (new InviteMemberAction)->execute($household, $owner, 'recipient@example.com', 'adult_member');
        $invitation->update(['status' => 'revoked']);

        $this->get(route('invitations.show', 'not-a-real-token'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Invitation/Invalid')
            );

        $this->get(route('invitations.show', $invitation->plain_token))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Invitation/Invalid')
            );
    });
});

describe('Role restrictions and household isolation', function () {
    test('young member can view household records and record availability but cannot create responsibilities or dependencies', function () {
        $owner = User::factory()->create();
        $youngMember = User::factory()->create();
        $household = (new CreateHouseholdAction)->execute($owner, 'Family Home', 'UTC');
        $ownerMembership = $household->activeMemberships()->where('user_id', $owner->id)->firstOrFail();

        $youngMembership = HouseholdMembership::create([
            'household_id' => $household->id,
            'user_id' => $youngMember->id,
            'role' => 'young_member',
            'status' => 'active',
            'joined_at' => now(),
        ]);

        $responsibility = Responsibility::factory()
            ->for($household)
            ->for($ownerMembership, 'owner')
            ->for($owner, 'createdBy')
            ->create();
        $secondResponsibility = Responsibility::factory()
            ->for($household)
            ->for($ownerMembership, 'owner')
            ->for($owner, 'createdBy')
            ->create();

        $this->actingAs($youngMember);

        $this->get(route('households.responsibilities.index', $household))->assertOk();
        $this->get(route('households.responsibilities.create', $household))->assertForbidden();
        $this->post(route('households.responsibilities.store', $household), [
            'title' => 'Not allowed',
            'owner_membership_id' => $ownerMembership->id,
            'priority' => 'medium',
            'status' => 'planned',
        ])->assertForbidden();

        $this->get(route('households.dependencies.create', $household))->assertForbidden();
        $this->post(route('households.dependencies.store', $household), [
            'source_responsibility_id' => $responsibility->id,
            'dependent_responsibility_id' => $secondResponsibility->id,
            'relation_type' => 'blocks',
        ])->assertForbidden();

        $this->get(route('households.availability.create', $household))->assertOk();
        $this->post(route('households.availability.store', $household), [
            'membership_id' => $youngMembership->id,
            'starts_at' => now()->toDateTimeString(),
            'ends_at' => now()->addHours(2)->toDateTimeString(),
            'status' => 'available',
        ])->assertRedirect(route('households.availability.index', $household));

        expect(Availability::where('membership_id', $youngMembership->id)->exists())->toBeTrue();
    });

    test('cross-household responsibility edit and update return 404', function () {
        $owner = User::factory()->create();
        $first = (new CreateHouseholdAction)->execute($owner, 'First Home', 'UTC');
        $second = (new CreateHouseholdAction)->execute($owner, 'Second Home', 'UTC');
        $membership = $first->activeMemberships()->where('user_id', $owner->id)->firstOrFail();

        $responsibility = Responsibility::factory()
            ->for($first)
            ->for($membership, 'owner')
            ->for($owner, 'createdBy')
            ->create(['title' => 'Original title']);

        $this->actingAs($owner);

        $this->get(route('households.responsibilities.edit', [$second, $responsibility]))
            ->assertNotFound();

        $this->put(route('households.responsibilities.update', [$second, $responsibility]), [
            'title' => 'Hijacked title',
            'owner_membership_id' => $second->activeMemberships()->where('user_id', $owner->id)->firstOrFail()->id,
            'priority' => 'medium',
            'status' => 'planned',
        ])->assertNotFound();

        expect($responsibility->fresh()->title)->toBe('Original title');
    });

    test('responsibility update rejects owner or backup from another household', function () {
        $owner = User::factory()->create();
        $stranger = User::factory()->create();
        $first = (new CreateHouseholdAction)->execute($owner, 'First Home', 'UTC');
        $second = (new CreateHouseholdAction)->execute($stranger, 'Second Home', 'UTC');
        $ownerMembership = $first->activeMemberships()->where('user_id', $owner->id)->firstOrFail();
        $strangerMembership = $second->activeMemberships()->where('user_id', $stranger->id)->firstOrFail();

        $responsibility = Responsibility::factory()
            ->for($first)
            ->for($ownerMembership, 'owner')
            ->for($owner, 'createdBy')
            ->create(['title' => 'Stay safe']);

        $this->actingAs($owner);

        $this->put(route('households.responsibilities.update', [$first, $responsibility]), [
            'title' => 'Changed owner',
            'owner_membership_id' => $strangerMembership->id,
            'priority' => 'medium',
            'status' => 'planned',
        ])->assertNotFound();

        $this->put(route('households.responsibilities.update', [$first, $responsibility]), [
            'title' => 'Changed backup',
            'owner_membership_id' => $ownerMembership->id,
            'backup_membership_id' => $strangerMembership->id,
            'priority' => 'medium',
            'status' => 'planned',
        ])->assertNotFound();

        $responsibility->refresh();
        expect($responsibility->title)->toBe('Stay safe');
        expect($responsibility->owner_membership_id)->toBe($ownerMembership->id);
        expect($responsibility->backup_membership_id)->toBeNull();
    });

    test('availability edit, update and delete are scoped to the route household', function () {
        $owner = User::factory()->create();
        $first = (new CreateHouseholdAction)->execute($owner, 'First Home', 'UTC');
        $second = (new CreateHouseholdAction)->execute($owner, 'Second Home', 'UTC');
        $membership = $first->activeMemberships()->where('user_id', $owner->id)->firstOrFail();

        $availability = Availability::factory()
            ->for($first)
            ->for($membership)
            ->for($owner, 'createdBy')
            ->create([
                'starts_at' => now()->addHour(),
                'ends_at' => now()->addHours(3),
            ]);

        $this->actingAs($owner);

        $this->get(route('households.availability.edit', [$second, $availability]))
            ->assertNotFound();

        $this->put(route('households.availability.update', [$second, $availability]), [
            'membership_id' => $second->activeMemberships()->where('user_id', $owner->id)->firstOrFail()->id,
            'starts_at' => now()->addHour()->toDateTimeString(),
            'ends_at' => now()->addHours(2)->toDateTimeString(),
            'status' => 'available',
        ])->assertNotFound();

        $this->delete(route('households.availability.destroy', [$second, $availability]))
            ->assertNotFound();

        expect(Availability::whereKey($availability->id)->exists())->toBeTrue();
    });

    test('inertia dependency cycle returns a validation error instead of a raw response', function () {
        $owner = User::factory()->create();
        $household = (new CreateHouseholdAction)->execute($owner, 'Family Home', 'UTC');
        $membership = $household->activeMemberships()->where('user_id', $owner->id)->firstOrFail();

        $first = Responsibility::factory()->for($household)->for($membership, 'owner')->for($owner, 'createdBy')->create();
        $second = Responsibility::factory()->for($household)->for($membership, 'owner')->for($owner, 'createdBy')->create();

        ResponsibilityDependency::create([
            'household_id' => $household->id,
            'source_responsibility_id' => $first->id,
            'dependent_responsibility_id' => $second->id,
            'relation_type' => 'must_complete_first',
            'created_by' => $owner->id,
        ]);

        $this->actingAs($owner);

        $this->from(route('households.dependencies.create', $household))
            ->withHeader('X-Inertia', 'true')
            ->post(route('households.dependencies.store', $household), [
                'source_responsibility_id' => $second->id,
                'dependent_responsibility_id' => $first->id,
                'relation_type' => 'must_complete_first',
            ])
            ->assertRedirect(route('households.dependencies.create', $household))
            ->assertSessionHasErrors('dependency');

        expect(ResponsibilityDependency::count())->toBe(1);
    });

    test('household deletion is blocked while another active member exists', function () {
        $owner = User::factory()->create();
        $member = User::factory()->create();
        $household = (new CreateHouseholdAction)->execute($owner, 'Shared Home', 'UTC');

        $membership = HouseholdMembership::create([
            'household_id' => $household->id,
            'user_id' => $member->id,
            'role' => 'adult_member',
            'status' => 'active',
            'joined_at' => now(),
        ]);

        $this->actingAs($owner);

        $this->delete(route('households.destroy', $household))
            ->assertSessionHasErrors('household');

        expect(Household::whereKey($household->id)->exists())->toBeTrue();

        $membership->delete();

        $this->delete(route('households.destroy', $household))
            ->assertRedirect(route('households.index'));

        expect(Household::whereKey($household->id)->exists())->toBeFalse();
    });

    test('profile updates and password changes validate the current password', function () {
        $user = User::factory()->create([
            'password' => Hash::make('old-password-123'),
        ]);

        $this->actingAs($user);

        $this->get(route('profile.edit'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Profile/Edit')
            );

        $this->patch(route('profile.update'), [
            'name' => 'Updated Name',
            'email' => $user->email,
        ])->assertRedirect(route('profile.edit'));

        expect($user->fresh()->name)->toBe('Updated Name');

        $this->put(route('password.update'), [
            'current_password' => 'wrong-password',
            'password' => 'new-password-123',
            'password_confirmation' => 'new-password-123',
        ])->assertSessionHasErrors('current_password');

        expect(Hash::check('old-password-123', $user->fresh()->password))->toBeTrue();

        $this->put(route('password.update'), [
            'current_password' => 'old-password-123',
            'password' => 'new-password-123',
            'password_confirmation' => 'new-password-123',
        ])->assertSessionHasNoErrors();

        expect(Hash::check('new-password-123', $user->fresh()->password))->toBeTrue();
    });
});

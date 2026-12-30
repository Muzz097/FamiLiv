<?php

namespace App\Http\Controllers;

use App\Actions\Household\AcceptInvitationAction;
use App\Actions\Household\InviteMemberAction;
use App\Http\Requests\InviteMemberRequest;
use App\Models\Household;
use App\Models\HouseholdInvitation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class InvitationController extends Controller
{
    /**
     * Store a new invitation.
     */
    public function store(InviteMemberRequest $request, Household $household)
    {
        $this->authorize('inviteMembers', $household);

        try {
            $invitation = (new InviteMemberAction)->execute(
                $household,
                $request->user(),
                $request->validated('email'),
                $request->validated('role', 'adult_member'),
                48 // 48 hours expiry
            );

            return back()->with('success', "Invitation sent to {$invitation->email}.");
        } catch (\Exception $e) {
            return back()->withErrors(['email' => $e->getMessage()]);
        }
    }

    /**
     * Show invitation landing/acceptance page (public).
     */
    public function show(Request $request, string $token)
    {
        $hashedToken = HouseholdInvitation::hashToken($token);

        $invitation = HouseholdInvitation::where('token', $hashedToken)
            ->pending()
            ->with('household:id,name')
            ->first();

        if (! $invitation) {
            return Inertia::render('Invitation/Invalid');
        }

        // Guests return to this invitation after authenticating.
        if (! $request->user()) {
            $request->session()->put('url.intended', route('invitations.show', $token));
        }

        return Inertia::render('Invitation/Accept', [
            'household' => [
                'id' => $invitation->household?->id,
                'name' => $invitation->household?->name,
            ],
            'role' => $invitation->role,
            'email' => $invitation->email,
            'expires_at' => $invitation->expires_at?->toIso8601String(),
            'token' => $token,
        ]);
    }

    /**
     * Accept an invitation as the authenticated recipient.
     */
    public function accept(Request $request, string $token)
    {
        try {
            $membership = (new AcceptInvitationAction)->execute($request->user(), $token);

            return redirect()->route('households.dashboard', $membership->household_id)
                ->with('success', 'You have successfully joined the household.');
        } catch (\Exception $e) {
            return back()->withErrors(['token' => $e->getMessage()]);
        }
    }

    /**
     * Accept a pending invitation associated with the authenticated user's email
     * without exposing the invitation token.
     */
    public function acceptPending(Request $request, int $invitation)
    {
        try {
            $membership = (new AcceptInvitationAction)->executeForUserInvitation($request->user(), $invitation);

            return redirect()->route('households.dashboard', $membership->household_id)
                ->with('success', 'You have successfully joined the household.');
        } catch (\Exception $e) {
            return back()->withErrors(['invitation' => $e->getMessage()]);
        }
    }

    /**
     * Decline a pending invitation associated with the authenticated user's email.
     */
    public function rejectPending(Request $request, int $invitation)
    {
        $user = $request->user();

        $result = DB::transaction(function () use ($invitation, $user) {
            $record = HouseholdInvitation::whereKey($invitation)
                ->lockForUpdate()
                ->first();

            if (! $record || ! $record->isPending()) {
                return 'Invalid or expired invitation.';
            }

            if ($record->email !== $user->email) {
                return 'This invitation is for a different email address.';
            }

            $record->update([
                'status' => 'rejected',
                'accepted_by' => $user->id,
                'accepted_at' => now(),
            ]);

            return null;
        });

        if ($result !== null) {
            return back()->withErrors(['invitation' => $result]);
        }

        return back()->with('success', 'Invitation declined.');
    }

    /**
     * Revoke an invitation (owner only).
     */
    public function revoke(Household $household, HouseholdInvitation $invitation)
    {
        $this->authorize('inviteMembers', $household);

        if ($invitation->household_id !== $household->id) {
            abort(404);
        }

        if (! $invitation->isPending()) {
            return back()->withErrors(['invitation' => 'Cannot revoke this invitation.']);
        }

        $invitation->update(['status' => 'revoked']);

        return back()->with('success', 'Invitation revoked.');
    }

    /**
     * Reject an invitation (authenticated recipient).
     */
    public function reject(Request $request, string $token)
    {
        $hashedToken = HouseholdInvitation::hashToken($token);
        $user = $request->user();

        $result = DB::transaction(function () use ($hashedToken, $user) {
            $invitation = HouseholdInvitation::where('token', $hashedToken)
                ->lockForUpdate()
                ->first();

            if (! $invitation || ! $invitation->isPending()) {
                return 'Invalid or expired invitation.';
            }

            if ($invitation->email !== $user->email) {
                return 'This invitation is for a different email address.';
            }

            $invitation->update([
                'status' => 'rejected',
                'accepted_by' => $user->id,
                'accepted_at' => now(),
            ]);

            return null;
        });

        if ($result !== null) {
            return back()->withErrors(['token' => $result]);
        }

        return redirect()->route('dashboard')
            ->with('success', 'Invitation declined.');
    }
}

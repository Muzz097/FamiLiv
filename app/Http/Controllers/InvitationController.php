<?php

namespace App\Http\Controllers;

use App\Actions\Household\AcceptInvitationAction;
use App\Actions\Household\InviteMemberAction;
use App\Http\Requests\InviteMemberRequest;
use App\Models\Household;
use App\Models\HouseholdInvitation;
use Illuminate\Http\Request;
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
                auth()->user(),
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
     * Show invitation acceptance page (public).
     */
    public function show($token)
    {
        $hashedToken = HouseholdInvitation::hashToken($token);

        $invitation = HouseholdInvitation::where('token', $hashedToken)
            ->pending()
            ->with('household')
            ->first();

        if (! $invitation) {
            return Inertia::render('Invitation/Invalid');
        }

        return Inertia::render('Invitation/Accept', [
            'household' => $invitation->household,
            'role' => $invitation->role,
            'email' => $invitation->email,
            'token' => $token, // Send plain token to frontend for submission
        ]);
    }

    /**
     * Accept an invitation.
     */
    public function accept(Request $request)
    {
        $token = $request->validate(['token' => 'required|string'])['token'];

        try {
            (new AcceptInvitationAction)->execute(auth()->user(), $token);

            return redirect()->route('households.index')
                ->with('success', 'You have successfully joined the household!');
        } catch (\Exception $e) {
            return back()->withErrors(['token' => $e->getMessage()]);
        }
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
     * Reject an invitation (recipient).
     */
    public function reject(Request $request)
    {
        $token = $request->validate(['token' => 'required|string'])['token'];
        $hashedToken = HouseholdInvitation::hashToken($token);

        $invitation = HouseholdInvitation::where('token', $hashedToken)->first();

        if (! $invitation || ! $invitation->isPending()) {
            return back()->withErrors(['token' => 'Invalid or expired invitation.']);
        }

        if ($invitation->email !== auth()->user()->email) {
            return back()->withErrors(['token' => 'This invitation is for a different email address.']);
        }

        $invitation->update([
            'status' => 'rejected',
            'accepted_by' => auth()->user()->id,
            'accepted_at' => now(),
        ]);

        return redirect()->route('households.index')
            ->with('success', 'Invitation rejected.');
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\HouseholdInvitation;
use Illuminate\Http\Request;
use Inertia\Inertia;

class OnboardingController extends Controller
{
    /**
     * Post-registration onboarding: create a household or accept an invitation.
     */
    public function show(Request $request)
    {
        $user = $request->user();

        if ($user->activeHouseholds()->exists()) {
            return redirect()->route('dashboard');
        }

        $pendingInvitations = HouseholdInvitation::query()
            ->where('email', $user->email)
            ->pending()
            ->with(['household:id,name', 'creator:id,name'])
            ->orderBy('expires_at')
            ->get()
            ->map(fn (HouseholdInvitation $invitation) => [
                'id' => $invitation->id,
                'household_name' => $invitation->household?->name,
                'inviter_name' => $invitation->creator?->name,
                'email' => $invitation->email,
                'role' => $invitation->role,
                'expires_at' => $invitation->expires_at?->toIso8601String(),
            ])
            ->values();

        return Inertia::render('Onboarding', [
            'pendingInvitations' => $pendingInvitations,
        ]);
    }
}

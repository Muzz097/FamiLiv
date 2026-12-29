<?php

namespace App\Actions\Household;

use App\Mail\HouseholdInvitationMail;
use App\Models\Household;
use App\Models\HouseholdInvitation;
use App\Models\User;
use Illuminate\Support\Facades\Mail;
use Symfony\Component\HttpKernel\Exception\UnauthorizedHttpException;

class InviteMemberAction
{
    /**
     * Create an invitation for a member to join the household.
     *
     * Only household owners can invite members.
     * Token is hashed before storage for security.
     */
    public function execute(
        Household $household,
        User $inviter,
        string $email,
        string $role = 'adult_member',
        int $expiryHours = 48
    ): HouseholdInvitation {
        // Verify inviter is owner
        $membership = $household->memberships()
            ->where('user_id', $inviter->id)
            ->where('status', 'active')
            ->first();

        if (! $membership || ! $membership->isOwner()) {
            throw new UnauthorizedHttpException('', 'Only household owners can invite members.');
        }

        // Check if email already has active membership in this household
        $existingMember = $household->memberships()
            ->whereHas('user', function ($q) use ($email) {
                $q->where('email', $email);
            })
            ->where('status', 'active')
            ->first();

        if ($existingMember) {
            throw new \InvalidArgumentException('User is already a member of this household.');
        }

        // Prevent duplicate pending invitations for the same email.
        $existingInvitation = $household->invitations()
            ->where('email', $email)
            ->pending()
            ->first();

        if ($existingInvitation) {
            throw new \InvalidArgumentException('A pending invitation already exists for this email.');
        }

        // Generate and hash token
        $plainToken = HouseholdInvitation::generateToken();
        $hashedToken = HouseholdInvitation::hashToken($plainToken);

        // Create invitation
        $invitation = HouseholdInvitation::create([
            'household_id' => $household->id,
            'email' => $email,
            'token' => $hashedToken,
            'role' => $role,
            'status' => 'pending',
            'expires_at' => now()->addHours($expiryHours),
            'created_by' => $inviter->id,
        ]);

        $invitation->loadMissing('household', 'creator');

        // Send invite email with the plain token only in the link.
        Mail::to($email)->send(new HouseholdInvitationMail($invitation, $plainToken));

        // Return invitation with plain token (only time it's exposed in memory)
        $invitation->plain_token = $plainToken;

        return $invitation;
    }
}

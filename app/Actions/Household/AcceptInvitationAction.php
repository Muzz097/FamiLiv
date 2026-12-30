<?php

namespace App\Actions\Household;

use App\Models\Household;
use App\Models\HouseholdInvitation;
use App\Models\HouseholdMembership;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpKernel\Exception\UnauthorizedHttpException;

class AcceptInvitationAction
{
    /**
     * Accept a household invitation and create active membership.
     *
     * This is atomic and safe against:
     * - Reuse of same token
     * - Race conditions
     * - Expired invitations
     * - Stale invitations
     */
    public function execute(User $user, string $plainToken): HouseholdMembership
    {
        return DB::transaction(function () use ($user, $plainToken) {
            $hashedToken = HouseholdInvitation::hashToken($plainToken);

            // Find invitation with locking to prevent race conditions
            $invitation = HouseholdInvitation::where('token', $hashedToken)
                ->lockForUpdate()
                ->first();

            if (! $invitation) {
                throw new \InvalidArgumentException('Invalid invitation token.');
            }

            return $this->acceptLockedInvitation($user, $invitation);
        });
    }

    /**
     * Accept a pending invitation discovered for the authenticated user's email
     * without ever exposing the invitation token.
     */
    public function executeForUserInvitation(User $user, int $invitationId): HouseholdMembership
    {
        return DB::transaction(function () use ($user, $invitationId) {
            $invitation = HouseholdInvitation::whereKey($invitationId)
                ->lockForUpdate()
                ->first();

            if (! $invitation) {
                throw new \InvalidArgumentException('Invitation not found.');
            }

            return $this->acceptLockedInvitation($user, $invitation);
        });
    }

    private function acceptLockedInvitation(User $user, HouseholdInvitation $invitation): HouseholdMembership
    {
        // Validate invitation state
        if (! $invitation->isPending()) {
            if ($invitation->isExpired()) {
                throw new \InvalidArgumentException('This invitation has expired.');
            }
            if ($invitation->isAccepted()) {
                throw new \InvalidArgumentException('This invitation has already been accepted.');
            }
            if ($invitation->isRejected()) {
                throw new \InvalidArgumentException('This invitation has been rejected.');
            }
            if ($invitation->isRevoked()) {
                throw new \InvalidArgumentException('This invitation has been revoked.');
            }
            throw new \InvalidArgumentException('This invitation cannot be accepted.');
        }

        // Verify email matches
        if ($invitation->email !== $user->email) {
            throw new UnauthorizedHttpException('', 'This invitation is for a different email address.');
        }

        // Check if user already has active membership
        $existing = $invitation->household->memberships()
            ->where('user_id', $user->id)
            ->where('status', 'active')
            ->first();

        if ($existing) {
            throw new \InvalidArgumentException('You are already a member of this household.');
        }

        // Create membership
        $membership = HouseholdMembership::create([
            'household_id' => $invitation->household_id,
            'user_id' => $user->id,
            'role' => $invitation->role,
            'status' => 'active',
            'joined_at' => now(),
        ]);

        // Mark invitation as accepted
        $invitation->update([
            'status' => 'accepted',
            'accepted_at' => now(),
            'accepted_by' => $user->id,
        ]);

        return $membership;
    }
}

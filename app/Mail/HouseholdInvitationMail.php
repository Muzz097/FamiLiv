<?php

namespace App\Mail;

use App\Models\HouseholdInvitation;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class HouseholdInvitationMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public HouseholdInvitation $invitation,
        public string $plainToken,
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'You are invited to join '.($this->invitation->household?->name ?? 'a FamiLiv household'),
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.household-invitation',
            with: [
                'invitation' => $this->invitation,
                'householdName' => $this->invitation->household?->name ?? 'a household',
                'inviteUrl' => route('invitations.show', $this->plainToken),
                'roleLabel' => match ($this->invitation->role) {
                    'adult_member' => 'Adult member',
                    'young_member' => 'Young member',
                    'trusted_helper' => 'Trusted helper',
                    default => $this->invitation->role,
                },
                'expiresAt' => $this->invitation->expires_at?->toDayDateTimeString(),
            ],
        );
    }
}

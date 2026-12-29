<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Str;

class HouseholdInvitation extends Model
{
    protected $fillable = [
        'household_id',
        'email',
        'token',
        'role',
        'status',
        'expires_at',
        'created_by',
        'accepted_at',
        'accepted_by',
    ];

    protected $casts = [
        'expires_at' => 'datetime',
        'accepted_at' => 'datetime',
    ];

    protected $hidden = [
        'token', // Never expose token in API responses
    ];

    /**
     * Plain invitation token is only kept in memory on the freshly created
     * invitation so the Mailable can include it. It is never persisted.
     */
    protected ?string $plainTokenValue = null;

    public function setPlainTokenAttribute(?string $value): void
    {
        $this->plainTokenValue = $value;
    }

    public function getPlainTokenAttribute(): ?string
    {
        return $this->plainTokenValue;
    }

    // Relationships
    public function household(): BelongsTo
    {
        return $this->belongsTo(Household::class);
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function acceptedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'accepted_by');
    }

    // Status helpers
    public function isPending(): bool
    {
        return $this->status === 'pending' && ! $this->isExpired();
    }

    public function isExpired(): bool
    {
        return $this->expires_at && $this->expires_at->isPast();
    }

    public function isAccepted(): bool
    {
        return $this->status === 'accepted';
    }

    public function isRejected(): bool
    {
        return $this->status === 'rejected';
    }

    public function isRevoked(): bool
    {
        return $this->status === 'revoked';
    }

    // Static methods
    public static function generateToken(): string
    {
        return Str::random(60);
    }

    public static function hashToken(string $token): string
    {
        return hash('sha256', $token);
    }

    // Scopes
    public function scopePending($query)
    {
        return $query->where('status', 'pending')
            ->where('expires_at', '>', now());
    }

    public function scopeForHousehold($query, Household $household)
    {
        return $query->where('household_id', $household->id);
    }
}

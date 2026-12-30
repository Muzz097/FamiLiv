<?php

namespace App\Models;

use Database\Factories\HandoverFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Handover extends Model
{
    /** @use HasFactory<HandoverFactory> */
    use HasFactory;

    public const STATUS_PENDING = 'pending';

    public const STATUS_ACCEPTED = 'accepted';

    public const STATUS_REJECTED = 'rejected';

    public const STATUS_CANCELLED = 'cancelled';

    public const STATUS_EXPIRED = 'expired';

    protected $fillable = [
        'household_id',
        'responsibility_id',
        'from_membership_id',
        'to_membership_id',
        'proposed_by_user_id',
        'decided_by_user_id',
        'status',
        'reason',
        'decision_note',
        'context_snapshot',
        'proposed_at',
        'expires_at',
        'decided_at',
    ];

    protected $casts = [
        'context_snapshot' => 'array',
        'proposed_at' => 'datetime',
        'expires_at' => 'datetime',
        'decided_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function household(): BelongsTo
    {
        return $this->belongsTo(Household::class);
    }

    public function responsibility(): BelongsTo
    {
        return $this->belongsTo(Responsibility::class);
    }

    public function fromMembership(): BelongsTo
    {
        return $this->belongsTo(HouseholdMembership::class, 'from_membership_id');
    }

    public function toMembership(): BelongsTo
    {
        return $this->belongsTo(HouseholdMembership::class, 'to_membership_id');
    }

    public function proposedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'proposed_by_user_id');
    }

    public function decidedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'decided_by_user_id');
    }

    public function events(): HasMany
    {
        return $this->hasMany(ContinuityEvent::class)->orderByDesc('occurred_at')->orderByDesc('id');
    }

    public function scopeForHousehold($query, int $householdId)
    {
        return $query->where('household_id', $householdId);
    }

    public function scopePending($query)
    {
        return $query->where('status', self::STATUS_PENDING);
    }

    public function scopeForRecipient($query, int $membershipId)
    {
        return $query->where('to_membership_id', $membershipId);
    }

    public function isPending(): bool
    {
        return $this->status === self::STATUS_PENDING;
    }

    public function isExpired(): bool
    {
        if ($this->status === self::STATUS_EXPIRED) {
            return true;
        }

        return $this->isPending()
            && $this->expires_at !== null
            && $this->expires_at->isPast();
    }

    public function canTransitionTo(string $targetStatus): bool
    {
        if ($this->status !== self::STATUS_PENDING) {
            return false;
        }

        return in_array($targetStatus, [
            self::STATUS_ACCEPTED,
            self::STATUS_REJECTED,
            self::STATUS_CANCELLED,
            self::STATUS_EXPIRED,
        ], true);
    }
}

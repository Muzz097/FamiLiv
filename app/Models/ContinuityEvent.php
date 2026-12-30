<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ContinuityEvent extends Model
{
    public const EVENT_HANDOVER_PROPOSED = 'handover_proposed';

    public const EVENT_HANDOVER_ACCEPTED = 'handover_accepted';

    public const EVENT_HANDOVER_REJECTED = 'handover_rejected';

    public const EVENT_HANDOVER_CANCELLED = 'handover_cancelled';

    public const EVENT_HANDOVER_EXPIRED = 'handover_expired';

    public const EVENT_OWNER_CHANGED = 'responsibility_owner_changed';

    protected $fillable = [
        'household_id',
        'responsibility_id',
        'handover_id',
        'event_type',
        'actor_user_id',
        'actor_membership_id',
        'metadata',
        'occurred_at',
    ];

    protected $casts = [
        'metadata' => 'array',
        'occurred_at' => 'datetime',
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

    public function handover(): BelongsTo
    {
        return $this->belongsTo(Handover::class);
    }

    public function actor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'actor_user_id');
    }

    public function actorMembership(): BelongsTo
    {
        return $this->belongsTo(HouseholdMembership::class, 'actor_membership_id');
    }

    public function scopeForHousehold($query, int $householdId)
    {
        return $query->where('household_id', $householdId);
    }
}

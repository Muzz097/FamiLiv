<?php

namespace App\Models;

use Database\Factories\AvailabilityFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Availability extends Model
{
    /** @use HasFactory<AvailabilityFactory> */
    use HasFactory;

    protected $fillable = [
        'household_id',
        'membership_id',
        'starts_at',
        'ends_at',
        'status',
        'reason_category',
        'note',
        'capacity_percentage',
        'created_by',
    ];

    protected $casts = [
        'starts_at' => 'datetime',
        'ends_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function household(): BelongsTo
    {
        return $this->belongsTo(Household::class);
    }

    public function membership(): BelongsTo
    {
        return $this->belongsTo(HouseholdMembership::class);
    }

    public function householdMembership(): BelongsTo
    {
        return $this->membership();
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function scopeForHousehold($query, $householdId)
    {
        return $query->where('household_id', $householdId);
    }

    public function scopeForMembership($query, $membershipId)
    {
        return $query->where('membership_id', $membershipId);
    }

    public function scopeInWindow($query, $startTime, $endTime)
    {
        return $query->where(function ($q) use ($startTime, $endTime) {
            $q->where('starts_at', '<=', $endTime)
                ->where('ends_at', '>=', $startTime);
        });
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'available');
    }

    public function scopeUnavailable($query)
    {
        return $query->where('status', 'unavailable');
    }

    public function isAvailable(): bool
    {
        return $this->status === 'available';
    }

    public function isLimited(): bool
    {
        return $this->status === 'limited';
    }

    public function isUnavailable(): bool
    {
        return $this->status === 'unavailable';
    }

    public function overlaps(Availability $other): bool
    {
        return $this->starts_at < $other->ends_at && $this->ends_at > $other->starts_at;
    }

    public function durationMinutes(): int
    {
        return (int) $this->starts_at->diffInMinutes($this->ends_at);
    }
}

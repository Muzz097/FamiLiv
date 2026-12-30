<?php

namespace App\Models;

use Database\Factories\HouseholdFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Household extends Model
{
    /** @use HasFactory<HouseholdFactory> */
    use HasFactory;

    protected $fillable = [
        'name',
        'timezone',
        'created_by',
    ];

    // Relationships
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function memberships(): HasMany
    {
        return $this->hasMany(HouseholdMembership::class);
    }

    public function activeMemberships(): HasMany
    {
        return $this->memberships()->where('status', 'active');
    }

    public function invitations(): HasMany
    {
        return $this->hasMany(HouseholdInvitation::class);
    }

    public function responsibilities(): HasMany
    {
        return $this->hasMany(Responsibility::class);
    }

    public function availabilities(): HasMany
    {
        return $this->hasMany(Availability::class);
    }

    public function dependencies(): HasMany
    {
        return $this->hasMany(ResponsibilityDependency::class);
    }

    public function handovers(): HasMany
    {
        return $this->hasMany(Handover::class);
    }

    public function continuityEvents(): HasMany
    {
        return $this->hasMany(ContinuityEvent::class);
    }

    public function owner(): ?HouseholdMembership
    {
        return $this->activeMemberships()->where('role', 'owner')->first();
    }

    // Scopes
    public function scopeOfUser($query, User $user)
    {
        return $query->whereHas('memberships', function ($q) use ($user) {
            $q->where('user_id', $user->id)->where('status', 'active');
        });
    }
}

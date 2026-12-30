<?php

namespace App\Models;

use Database\Factories\ResponsibilityFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Responsibility extends Model
{
    /** @use HasFactory<ResponsibilityFactory> */
    use HasFactory;

    protected $fillable = [
        'household_id',
        'title',
        'description',
        'owner_membership_id',
        'backup_membership_id',
        'category',
        'status',
        'scheduled_start_at',
        'due_at',
        'estimated_duration_minutes',
        'effort_level',
        'planning_load',
        'coordination_load',
        'priority',
        'created_by',
    ];

    protected $casts = [
        'scheduled_start_at' => 'datetime',
        'due_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function household(): BelongsTo
    {
        return $this->belongsTo(Household::class);
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(HouseholdMembership::class, 'owner_membership_id');
    }

    public function backup(): BelongsTo
    {
        return $this->belongsTo(HouseholdMembership::class, 'backup_membership_id');
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function outgoingDependencies(): HasMany
    {
        return $this->hasMany(ResponsibilityDependency::class, 'source_responsibility_id');
    }

    public function incomingDependencies(): HasMany
    {
        return $this->hasMany(ResponsibilityDependency::class, 'dependent_responsibility_id');
    }

    public function handovers(): HasMany
    {
        return $this->hasMany(Handover::class);
    }

    public function continuityEvents(): HasMany
    {
        return $this->hasMany(ContinuityEvent::class)->orderByDesc('occurred_at')->orderByDesc('id');
    }

    public function dependentResponsibilities()
    {
        return $this->hasManyThrough(
            Responsibility::class,
            ResponsibilityDependency::class,
            'source_responsibility_id',
            'id',
            'id',
            'dependent_responsibility_id'
        );
    }

    public function sourceResponsibilities()
    {
        return $this->hasManyThrough(
            Responsibility::class,
            ResponsibilityDependency::class,
            'dependent_responsibility_id',
            'id',
            'id',
            'source_responsibility_id'
        );
    }

    public function scopeForHousehold($query, $householdId)
    {
        return $query->where('household_id', $householdId);
    }

    public function scopeActive($query)
    {
        return $query->where('status', 'active');
    }

    public function scopePlanned($query)
    {
        return $query->where('status', 'planned');
    }

    public function scopeByOwner($query, $ownerMembershipId)
    {
        return $query->where('owner_membership_id', $ownerMembershipId);
    }

    public function isOwnedBy(HouseholdMembership $membership): bool
    {
        return $this->owner_membership_id === $membership->id;
    }

    public function hasBackup(): bool
    {
        return $this->backup_membership_id !== null;
    }

    public function getOwnerUser(): ?User
    {
        return $this->owner?->user;
    }

    public function getBackupUser(): ?User
    {
        return $this->backup?->user;
    }
}

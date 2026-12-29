<?php

namespace App\Models;

use Database\Factories\HouseholdMembershipFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class HouseholdMembership extends Model
{
    /** @use HasFactory<HouseholdMembershipFactory> */
    use HasFactory;

    protected $fillable = [
        'household_id',
        'user_id',
        'role',
        'status',
        'joined_at',
    ];

    protected $casts = [
        'joined_at' => 'datetime',
    ];

    // Relationships
    public function household(): BelongsTo
    {
        return $this->belongsTo(Household::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    // Helpers
    public function isOwner(): bool
    {
        return $this->role === 'owner';
    }

    public function isActive(): bool
    {
        return $this->status === 'active';
    }

    public function canManageMembers(): bool
    {
        return in_array($this->role, ['owner']);
    }

    public function canCreateResponsibilities(): bool
    {
        return in_array($this->role, ['owner', 'adult_member']);
    }

    public function canManageResponsibilities(): bool
    {
        return in_array($this->role, ['owner', 'adult_member']);
    }
}

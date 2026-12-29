<?php

namespace App\Models;

use Database\Factories\ResponsibilityDependencyFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ResponsibilityDependency extends Model
{
    /** @use HasFactory<ResponsibilityDependencyFactory> */
    use HasFactory;

    protected $fillable = [
        'household_id',
        'source_responsibility_id',
        'dependent_responsibility_id',
        'relation_type',
        'explanation',
        'confirmed_by',
        'confirmed_at',
        'created_by',
    ];

    protected $casts = [
        'confirmed_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function household(): BelongsTo
    {
        return $this->belongsTo(Household::class);
    }

    public function sourceResponsibility(): BelongsTo
    {
        return $this->belongsTo(Responsibility::class, 'source_responsibility_id');
    }

    public function dependentResponsibility(): BelongsTo
    {
        return $this->belongsTo(Responsibility::class, 'dependent_responsibility_id');
    }

    public function confirmedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'confirmed_by');
    }

    public function createdBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function scopeForHousehold($query, $householdId)
    {
        return $query->where('household_id', $householdId);
    }

    public function scopeConfirmed($query)
    {
        return $query->whereNotNull('confirmed_at');
    }

    public function scopeUnconfirmed($query)
    {
        return $query->whereNull('confirmed_at');
    }

    public function isConfirmed(): bool
    {
        return $this->confirmed_at !== null;
    }

    public function confirm(User $user): void
    {
        $this->update([
            'confirmed_by' => $user->id,
            'confirmed_at' => now(),
        ]);
    }
}

<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\Hidden;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

#[Fillable(['name', 'email', 'password'])]
#[Hidden(['password', 'remember_token'])]
class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable;

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    // Relationships
    public function householdMemberships()
    {
        return $this->hasMany(HouseholdMembership::class);
    }

    public function households()
    {
        return $this->hasManyThrough(
            Household::class,
            HouseholdMembership::class,
            'user_id',
            'id',
            'id',
            'household_id'
        )->where('household_memberships.status', 'active');
    }

    public function activeHouseholds()
    {
        return $this->households();
    }

    public function householdInvitations()
    {
        return $this->hasMany(HouseholdInvitation::class, 'created_by');
    }
}

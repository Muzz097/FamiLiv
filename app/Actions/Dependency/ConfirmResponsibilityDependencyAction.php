<?php

namespace App\Actions\Dependency;

use App\Models\ResponsibilityDependency;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class ConfirmResponsibilityDependencyAction
{
    /**
     * Confirm a dependency relationship with idempotent, transaction-safe semantics.
     *
     * If already confirmed, re-confirmation is idempotent: the same user can confirm
     * again without side effects. If a different user attempts to confirm an already-confirmed
     * dependency, the action is still accepted (last-write wins under transaction isolation).
     *
     * This matches the product principle: confirmation is an agreement that a dependency
     * is real, not an exclusive right. Multiple people can affirm it.
     */
    public function execute(
        ResponsibilityDependency $dependency,
        User $user,
    ): ResponsibilityDependency {
        return DB::transaction(function () use ($dependency, $user) {
            // Lock the row to prevent concurrent modifications
            $dependency = ResponsibilityDependency::whereKey($dependency->id)
                ->lockForUpdate()
                ->firstOrFail();

            // Idempotent: always set confirmed_by and confirmed_at to current user and time
            $dependency->update([
                'confirmed_by' => $user->id,
                'confirmed_at' => now(),
            ]);

            return $dependency->fresh();
        });
    }
}

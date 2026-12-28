<?php

namespace App\Actions\Dependency;

use App\Models\Household;
use App\Models\ResponsibilityDependency;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class CreateResponsibilityDependencyAction
{
    public function execute(
        Household $household,
        User $user,
        int $sourceResponsibilityId,
        int $dependentResponsibilityId,
        string $relationType = 'must_complete_first',
        ?string $explanation = null,
    ): ResponsibilityDependency {
        return DB::transaction(function () use (
            $household,
            $user,
            $sourceResponsibilityId,
            $dependentResponsibilityId,
            $relationType,
            $explanation,
        ) {
            // Verify both responsibilities belong to household
            $household->responsibilities()
                ->where('id', $sourceResponsibilityId)
                ->firstOrFail();

            $household->responsibilities()
                ->where('id', $dependentResponsibilityId)
                ->firstOrFail();

            // Check for existing dependency in opposite direction (cycle prevention)
            $reverseDependency = ResponsibilityDependency::where('household_id', $household->id)
                ->where('source_responsibility_id', $dependentResponsibilityId)
                ->where('dependent_responsibility_id', $sourceResponsibilityId)
                ->exists();

            if ($reverseDependency) {
                throw new \InvalidArgumentException('Creating this dependency would create a cycle.');
            }

            return ResponsibilityDependency::create([
                'household_id' => $household->id,
                'source_responsibility_id' => $sourceResponsibilityId,
                'dependent_responsibility_id' => $dependentResponsibilityId,
                'relation_type' => $relationType,
                'explanation' => $explanation,
                'created_by' => $user->id,
            ]);
        });
    }
}

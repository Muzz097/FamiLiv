<?php

namespace App\Actions\Dependency;

use App\Exceptions\DependencyCycleException;
use App\Models\Household;
use App\Models\ResponsibilityDependency;
use App\Models\User;
use Illuminate\Database\UniqueConstraintViolationException;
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
            // Serialize dependency creation per household to avoid concurrent cycle races.
            Household::whereKey($household->id)->lockForUpdate()->firstOrFail();

            // Verify both responsibilities belong to household
            $household->responsibilities()
                ->where('id', $sourceResponsibilityId)
                ->firstOrFail();

            $household->responsibilities()
                ->where('id', $dependentResponsibilityId)
                ->firstOrFail();

            if ($this->wouldCreateCycle(
                $household,
                $sourceResponsibilityId,
                $dependentResponsibilityId,
            )) {
                throw new DependencyCycleException('Creating this dependency would create a cycle.');
            }

            try {
                return ResponsibilityDependency::create([
                    'household_id' => $household->id,
                    'source_responsibility_id' => $sourceResponsibilityId,
                    'dependent_responsibility_id' => $dependentResponsibilityId,
                    'relation_type' => $relationType,
                    'explanation' => $explanation,
                    'created_by' => $user->id,
                ]);
            } catch (UniqueConstraintViolationException $e) {
                // Duplicate dependency already exists; treat as conflict
                throw new DependencyCycleException('This dependency already exists.');
            }
        });
    }

    /**
     * Detect direct and indirect cycles in the household dependency graph.
     *
     * Adding an edge source -> dependent creates a cycle when a path from
     * dependent back to source already exists.
     */
    private function wouldCreateCycle(
        Household $household,
        int $sourceResponsibilityId,
        int $dependentResponsibilityId,
    ): bool {
        $dependencies = ResponsibilityDependency::where('household_id', $household->id)
            ->get(['source_responsibility_id', 'dependent_responsibility_id']);

        $adjacency = [];
        foreach ($dependencies as $dependency) {
            $adjacency[(int) $dependency->source_responsibility_id][] = (int) $dependency->dependent_responsibility_id;
        }

        $queue = [$dependentResponsibilityId];
        $visited = [];

        while ($queue !== []) {
            $current = array_shift($queue);

            if ($current === $sourceResponsibilityId) {
                return true;
            }

            if (isset($visited[$current])) {
                continue;
            }

            $visited[$current] = true;

            foreach ($adjacency[$current] ?? [] as $next) {
                if (! isset($visited[$next])) {
                    $queue[] = $next;
                }
            }
        }

        return false;
    }
}

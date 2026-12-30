<?php

namespace App\Http\Controllers;

use App\Actions\Dependency\ConfirmResponsibilityDependencyAction;
use App\Actions\Dependency\CreateResponsibilityDependencyAction;
use App\Http\Requests\StoreResponsibilityDependencyRequest;
use App\Models\Household;
use App\Models\ResponsibilityDependency;
use Inertia\Inertia;

class ResponsibilityDependencyController extends Controller
{
    public function index(Household $household)
    {
        $this->authorize('viewAny', [ResponsibilityDependency::class, $household]);

        $user = auth()->user();

        $dependencies = $household->dependencies()
            ->with([
                'sourceResponsibility:id,title',
                'dependentResponsibility:id,title',
                'createdBy:id,name',
                'confirmedBy:id,name',
            ])
            ->orderBy('created_at', 'desc')
            ->paginate(20)
            ->through(fn (ResponsibilityDependency $dependency) => [
                'id' => $dependency->id,
                'relation_type' => $dependency->relation_type,
                'explanation' => $dependency->explanation,
                'confirmed_at' => $dependency->confirmed_at?->toIso8601String(),
                'created_at' => $dependency->created_at?->toIso8601String(),
                'sourceResponsibility' => [
                    'id' => $dependency->sourceResponsibility?->id,
                    'title' => $dependency->sourceResponsibility?->title,
                ],
                'dependentResponsibility' => [
                    'id' => $dependency->dependentResponsibility?->id,
                    'title' => $dependency->dependentResponsibility?->title,
                ],
                'created_by' => $dependency->createdBy ? ['name' => $dependency->createdBy->name] : null,
                'confirmed_by' => $dependency->confirmedBy ? ['name' => $dependency->confirmedBy->name] : null,
                'can' => [
                    'confirm' => ! $dependency->isConfirmed() && $user->can('confirm', $dependency),
                    'delete' => $user->can('delete', $dependency),
                ],
            ]);

        return Inertia::render('Dependencies/Index', [
            'household' => $this->householdSummary($household),
            'dependencies' => $dependencies,
            'can' => [
                'create' => $user->can('create', [ResponsibilityDependency::class, $household]),
            ],
        ]);
    }

    public function create(Household $household)
    {
        $this->authorize('create', [ResponsibilityDependency::class, $household]);

        $responsibilities = $household->responsibilities()
            ->with('owner.user:id,name')
            ->orderBy('title')
            ->get()
            ->map(fn ($responsibility) => [
                'id' => $responsibility->id,
                'title' => $responsibility->title,
                'status' => $responsibility->status,
                'owner' => [
                    'user' => ['name' => $responsibility->owner?->user?->name],
                ],
            ])
            ->values();

        return Inertia::render('Dependencies/Create', [
            'household' => $this->householdSummary($household),
            'responsibilities' => $responsibilities,
        ]);
    }

    public function store(Household $household, StoreResponsibilityDependencyRequest $request)
    {
        $this->authorize('create', [ResponsibilityDependency::class, $household]);

        $dependency = (new CreateResponsibilityDependencyAction)->execute(
            household: $household,
            user: $request->user(),
            sourceResponsibilityId: (int) $request->input('source_responsibility_id'),
            dependentResponsibilityId: (int) $request->input('dependent_responsibility_id'),
            relationType: $request->input('relation_type', 'must_complete_first'),
            explanation: $request->input('explanation'),
        );

        return redirect()->route('households.dependencies.show', [$household, $dependency])
            ->with('success', 'Dependency recorded. Confirm it so the family agrees it applies.');
    }

    public function show(Household $household, ResponsibilityDependency $dependency)
    {
        abort_unless($dependency->household_id === $household->id, 404);
        $this->authorize('view', $dependency);

        $dependency->load([
            'sourceResponsibility.owner.user:id,name',
            'dependentResponsibility.owner.user:id,name',
            'createdBy:id,name',
            'confirmedBy:id,name',
        ]);

        $user = auth()->user();

        return Inertia::render('Dependencies/Show', [
            'household' => $this->householdSummary($household),
            'dependency' => [
                'id' => $dependency->id,
                'relation_type' => $dependency->relation_type,
                'explanation' => $dependency->explanation,
                'confirmed_at' => $dependency->confirmed_at?->toIso8601String(),
                'created_at' => $dependency->created_at?->toIso8601String(),
                'sourceResponsibility' => [
                    'id' => $dependency->sourceResponsibility?->id,
                    'title' => $dependency->sourceResponsibility?->title,
                    'owner' => ['name' => $dependency->sourceResponsibility?->owner?->user?->name],
                ],
                'dependentResponsibility' => [
                    'id' => $dependency->dependentResponsibility?->id,
                    'title' => $dependency->dependentResponsibility?->title,
                    'owner' => ['name' => $dependency->dependentResponsibility?->owner?->user?->name],
                ],
                'created_by' => $dependency->createdBy ? ['name' => $dependency->createdBy->name] : null,
                'confirmed_by' => $dependency->confirmedBy ? ['name' => $dependency->confirmedBy->name] : null,
                'can' => [
                    'confirm' => ! $dependency->isConfirmed() && $user->can('confirm', $dependency),
                    'delete' => $user->can('delete', $dependency),
                ],
            ],
        ]);
    }

    public function confirm(Household $household, ResponsibilityDependency $dependency)
    {
        abort_unless($dependency->household_id === $household->id, 404);
        $this->authorize('confirm', $dependency);

        (new ConfirmResponsibilityDependencyAction)->execute($dependency, auth()->user());

        return redirect()->route('households.dependencies.show', [$household, $dependency])
            ->with('success', 'Dependency confirmed.');
    }

    public function destroy(Household $household, ResponsibilityDependency $dependency)
    {
        abort_unless($dependency->household_id === $household->id, 404);
        $this->authorize('delete', $dependency);

        $dependency->delete();

        return redirect()->route('households.dependencies.index', $household)
            ->with('success', 'Dependency removed.');
    }

    private function householdSummary(Household $household): array
    {
        return [
            'id' => $household->id,
            'name' => $household->name,
            'timezone' => $household->timezone,
        ];
    }
}

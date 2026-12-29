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

        $dependencies = $household->dependencies()
            ->with([
                'sourceResponsibility',
                'dependentResponsibility',
                'createdBy',
                'confirmedBy',
            ])
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return Inertia::render('Dependencies/Index', [
            'household' => $household,
            'dependencies' => $dependencies,
        ]);
    }

    public function create(Household $household)
    {
        $this->authorize('create', [ResponsibilityDependency::class, $household]);

        $responsibilities = $household->responsibilities()
            ->with('owner.user')
            ->get();

        return Inertia::render('Dependencies/Create', [
            'household' => $household,
            'responsibilities' => $responsibilities,
        ]);
    }

    public function store(Household $household, StoreResponsibilityDependencyRequest $request)
    {
        $this->authorize('create', [ResponsibilityDependency::class, $household]);

        $action = new CreateResponsibilityDependencyAction;
        $dependency = $action->execute(
            household: $household,
            user: auth()->user(),
            sourceResponsibilityId: $request->input('source_responsibility_id'),
            dependentResponsibilityId: $request->input('dependent_responsibility_id'),
            relationType: $request->input('relation_type', 'must_complete_first'),
            explanation: $request->input('explanation'),
        );

        return redirect()->route('households.dependencies.show', [$household, $dependency])
            ->with('status', 'Dependency created successfully.');
    }

    public function show(Household $household, ResponsibilityDependency $dependency)
    {
        abort_unless($dependency->household_id === $household->id, 404);
        $this->authorize('view', $dependency);

        $dependency->load([
            'sourceResponsibility.owner.user',
            'dependentResponsibility.owner.user',
            'createdBy',
            'confirmedBy',
        ]);

        return Inertia::render('Dependencies/Show', [
            'household' => $household,
            'dependency' => $dependency,
        ]);
    }

    public function confirm(Household $household, ResponsibilityDependency $dependency)
    {
        abort_unless($dependency->household_id === $household->id, 404);
        $this->authorize('confirm', $dependency);

        $action = new ConfirmResponsibilityDependencyAction;
        $action->execute($dependency, auth()->user());

        return redirect()->route('households.dependencies.show', [$household, $dependency])
            ->with('status', 'Dependency confirmed successfully.');
    }

    public function destroy(Household $household, ResponsibilityDependency $dependency)
    {
        abort_unless($dependency->household_id === $household->id, 404);
        $this->authorize('delete', $dependency);

        $dependency->delete();

        return redirect()->route('households.dependencies.index', $household)
            ->with('status', 'Dependency deleted successfully.');
    }
}

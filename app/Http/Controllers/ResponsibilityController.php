<?php

namespace App\Http\Controllers;

use App\Actions\Responsibility\CreateResponsibilityAction;
use App\Actions\Responsibility\UpdateResponsibilityAction;
use App\Http\Requests\StoreResponsibilityRequest;
use App\Http\Requests\UpdateResponsibilityRequest;
use App\Models\Household;
use App\Models\Responsibility;
use Inertia\Inertia;

class ResponsibilityController extends Controller
{
    public function index(Household $household)
    {
        $this->authorize('viewAny', [Responsibility::class, $household]);

        $responsibilities = $household->responsibilities()
            ->with(['owner.user', 'backup.user', 'createdBy'])
            ->orderBy('due_at')
            ->paginate(20);

        return Inertia::render('Responsibilities/Index', [
            'household' => $household,
            'responsibilities' => $responsibilities,
        ]);
    }

    public function create(Household $household)
    {
        $this->authorize('create', [Responsibility::class, $household]);

        $members = $household->activeMemberships()
            ->with('user')
            ->get();

        return Inertia::render('Responsibilities/Create', [
            'household' => $household,
            'members' => $members,
        ]);
    }

    public function store(Household $household, StoreResponsibilityRequest $request)
    {
        $this->authorize('create', [Responsibility::class, $household]);

        $action = new CreateResponsibilityAction;
        $responsibility = $action->execute(
            household: $household,
            user: auth()->user(),
            title: $request->input('title'),
            ownerMembershipId: $request->input('owner_membership_id'),
            backupMembershipId: $request->input('backup_membership_id'),
            description: $request->input('description'),
            category: $request->input('category'),
            status: $request->input('status', 'planned'),
            scheduledStartAt: $request->input('scheduled_start_at'),
            dueAt: $request->input('due_at'),
            estimatedDurationMinutes: $request->input('estimated_duration_minutes'),
            effortLevel: $request->input('effort_level'),
            planningLoad: $request->input('planning_load'),
            coordinationLoad: $request->input('coordination_load'),
            priority: $request->input('priority', 'medium'),
        );

        return redirect()->route('households.responsibilities.show', [$household, $responsibility])
            ->with('status', 'Responsibility created successfully.');
    }

    public function show(Household $household, Responsibility $responsibility)
    {
        abort_unless($responsibility->household_id === $household->id, 404);
        $this->authorize('view', $responsibility);

        $responsibility->load([
            'owner.user',
            'backup.user',
            'createdBy',
            'outgoingDependencies.dependentResponsibility',
            'incomingDependencies.sourceResponsibility',
        ]);

        return Inertia::render('Responsibilities/Show', [
            'household' => $household,
            'responsibility' => $responsibility,
        ]);
    }

    public function edit(Household $household, Responsibility $responsibility)
    {
        abort_unless($responsibility->household_id === $household->id, 404);
        $this->authorize('update', $responsibility);

        $members = $household->activeMemberships()
            ->with('user')
            ->get();

        $responsibility->load('owner.user', 'backup.user');

        return Inertia::render('Responsibilities/Edit', [
            'household' => $household,
            'responsibility' => $responsibility,
            'members' => $members,
        ]);
    }

    public function update(Household $household, Responsibility $responsibility, UpdateResponsibilityRequest $request)
    {
        abort_unless($responsibility->household_id === $household->id, 404);
        $this->authorize('update', $responsibility);

        $action = new UpdateResponsibilityAction;
        $action->execute($responsibility, auth()->user(), $request->validated());

        return redirect()->route('households.responsibilities.show', [$household, $responsibility])
            ->with('status', 'Responsibility updated successfully.');
    }

    public function destroy(Household $household, Responsibility $responsibility)
    {
        abort_unless($responsibility->household_id === $household->id, 404);
        $this->authorize('delete', $responsibility);

        $responsibility->delete();

        return redirect()->route('households.responsibilities.index', $household)
            ->with('status', 'Responsibility deleted successfully.');
    }
}

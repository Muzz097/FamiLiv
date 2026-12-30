<?php

namespace App\Http\Controllers;

use App\Actions\Responsibility\CreateResponsibilityAction;
use App\Actions\Responsibility\UpdateResponsibilityAction;
use App\Http\Requests\StoreResponsibilityRequest;
use App\Http\Requests\UpdateResponsibilityRequest;
use App\Models\ContinuityEvent;
use App\Models\Handover;
use App\Models\Household;
use App\Models\Responsibility;
use Inertia\Inertia;

class ResponsibilityController extends Controller
{
    public function index(Household $household)
    {
        $this->authorize('viewAny', [Responsibility::class, $household]);

        $user = auth()->user();

        $responsibilities = $household->responsibilities()
            ->with(['owner.user:id,name', 'backup.user:id,name'])
            ->orderByRaw('due_at IS NULL')
            ->orderBy('due_at')
            ->paginate(20)
            ->through(fn (Responsibility $responsibility) => [
                'id' => $responsibility->id,
                'title' => $responsibility->title,
                'description' => $responsibility->description,
                'category' => $responsibility->category,
                'status' => $responsibility->status,
                'priority' => $responsibility->priority,
                'scheduled_start_at' => $responsibility->scheduled_start_at?->toIso8601String(),
                'due_at' => $responsibility->due_at?->toIso8601String(),
                'estimated_duration_minutes' => $responsibility->estimated_duration_minutes,
                'effort_level' => $responsibility->effort_level,
                'owner' => $this->memberSummary($responsibility->owner),
                'backup' => $this->memberSummary($responsibility->backup),
                'created_at' => $responsibility->created_at?->toIso8601String(),
                'can' => [
                    'update' => $user->can('update', $responsibility),
                    'delete' => $user->can('delete', $responsibility),
                ],
            ]);

        return Inertia::render('Responsibilities/Index', [
            'household' => $this->householdSummary($household),
            'responsibilities' => $responsibilities,
            'can' => [
                'create' => $user->can('create', [Responsibility::class, $household]),
            ],
        ]);
    }

    public function create(Household $household)
    {
        $this->authorize('create', [Responsibility::class, $household]);

        return Inertia::render('Responsibilities/Create', [
            'household' => $this->householdSummary($household),
            'members' => $this->members($household),
        ]);
    }

    public function store(Household $household, StoreResponsibilityRequest $request)
    {
        $this->authorize('create', [Responsibility::class, $household]);

        $responsibility = (new CreateResponsibilityAction)->execute(
            household: $household,
            user: $request->user(),
            title: $request->input('title'),
            ownerMembershipId: (int) $request->input('owner_membership_id'),
            backupMembershipId: $request->filled('backup_membership_id') ? (int) $request->input('backup_membership_id') : null,
            description: $request->input('description'),
            category: $request->input('category'),
            status: $request->input('status', 'planned'),
            scheduledStartAt: $request->input('scheduled_start_at'),
            dueAt: $request->input('due_at'),
            estimatedDurationMinutes: $request->filled('estimated_duration_minutes') ? (int) $request->input('estimated_duration_minutes') : null,
            effortLevel: $request->input('effort_level'),
            planningLoad: $request->filled('planning_load') ? (int) $request->input('planning_load') : null,
            coordinationLoad: $request->filled('coordination_load') ? (int) $request->input('coordination_load') : null,
            priority: $request->input('priority', 'medium'),
        );

        return redirect()->route('households.responsibilities.show', [$household, $responsibility])
            ->with('success', 'Responsibility created successfully.');
    }

    public function show(Household $household, Responsibility $responsibility)
    {
        abort_unless($responsibility->household_id === $household->id, 404);
        $this->authorize('view', $responsibility);

        $responsibility->load([
            'owner.user:id,name',
            'backup.user:id,name',
            'createdBy:id,name',
            'outgoingDependencies.dependentResponsibility:id,title',
            'incomingDependencies.sourceResponsibility:id,title',
            'handovers' => fn ($q) => $q->with(['fromMembership.user:id,name', 'toMembership.user:id,name'])
                ->orderByDesc('proposed_at')
                ->limit(10),
            'continuityEvents' => fn ($q) => $q->with('actor:id,name')
                ->orderByDesc('occurred_at')
                ->limit(12),
        ]);

        $user = auth()->user();
        $canProposeHandover = in_array($responsibility->status, ['planned', 'active'], true)
            && $user->can('create', [Handover::class, $household, $responsibility]);

        return Inertia::render('Responsibilities/Show', [
            'household' => $this->householdSummary($household),
            'activeMembers' => $this->members($household),
            'responsibility' => [
                'id' => $responsibility->id,
                'title' => $responsibility->title,
                'description' => $responsibility->description,
                'category' => $responsibility->category,
                'status' => $responsibility->status,
                'priority' => $responsibility->priority,
                'scheduled_start_at' => $responsibility->scheduled_start_at?->toIso8601String(),
                'due_at' => $responsibility->due_at?->toIso8601String(),
                'estimated_duration_minutes' => $responsibility->estimated_duration_minutes,
                'effort_level' => $responsibility->effort_level,
                'planning_load' => $responsibility->planning_load,
                'coordination_load' => $responsibility->coordination_load,
                'owner' => $this->memberSummary($responsibility->owner),
                'backup' => $this->memberSummary($responsibility->backup),
                'created_by' => $responsibility->createdBy ? ['id' => $responsibility->createdBy->id, 'name' => $responsibility->createdBy->name] : null,
                'created_at' => $responsibility->created_at?->toIso8601String(),
                'updated_at' => $responsibility->updated_at?->toIso8601String(),
                'outgoingDependencies' => $responsibility->outgoingDependencies->map(fn ($dependency) => [
                    'id' => $dependency->id,
                    'relation_type' => $dependency->relation_type,
                    'confirmed_at' => $dependency->confirmed_at?->toIso8601String(),
                    'dependentResponsibility' => [
                        'id' => $dependency->dependentResponsibility?->id,
                        'title' => $dependency->dependentResponsibility?->title,
                    ],
                ])->values(),
                'incomingDependencies' => $responsibility->incomingDependencies->map(fn ($dependency) => [
                    'id' => $dependency->id,
                    'relation_type' => $dependency->relation_type,
                    'confirmed_at' => $dependency->confirmed_at?->toIso8601String(),
                    'sourceResponsibility' => [
                        'id' => $dependency->sourceResponsibility?->id,
                        'title' => $dependency->sourceResponsibility?->title,
                    ],
                ])->values(),
                'handovers' => $responsibility->handovers->map(fn (Handover $handover) => [
                    'id' => $handover->id,
                    'status' => ($handover->isPending() && $handover->isExpired()) ? Handover::STATUS_EXPIRED : $handover->status,
                    'from_name' => $handover->fromMembership?->user?->name ?? 'Member',
                    'to_name' => $handover->toMembership?->user?->name ?? 'Member',
                    'proposed_at' => $handover->proposed_at?->toIso8601String(),
                    'decided_at' => $handover->decided_at?->toIso8601String(),
                ])->values(),
                'continuityEvents' => $responsibility->continuityEvents->map(fn (ContinuityEvent $event) => [
                    'id' => $event->id,
                    'event_type' => $event->event_type,
                    'actor_name' => $event->actor?->name,
                    'occurred_at' => $event->occurred_at?->toIso8601String(),
                    'metadata' => $event->metadata,
                ])->values(),
                'can' => [
                    'update' => $user->can('update', $responsibility),
                    'delete' => $user->can('delete', $responsibility),
                    'proposeHandover' => $canProposeHandover,
                ],
            ],
        ]);
    }

    public function edit(Household $household, Responsibility $responsibility)
    {
        abort_unless($responsibility->household_id === $household->id, 404);
        $this->authorize('update', $responsibility);

        return Inertia::render('Responsibilities/Edit', [
            'household' => $this->householdSummary($household),
            'responsibility' => [
                'id' => $responsibility->id,
                'title' => $responsibility->title,
                'description' => $responsibility->description,
                'owner_membership_id' => $responsibility->owner_membership_id,
                'backup_membership_id' => $responsibility->backup_membership_id,
                'category' => $responsibility->category,
                'status' => $responsibility->status,
                'scheduled_start_at' => $responsibility->scheduled_start_at?->toIso8601String(),
                'due_at' => $responsibility->due_at?->toIso8601String(),
                'estimated_duration_minutes' => $responsibility->estimated_duration_minutes,
                'effort_level' => $responsibility->effort_level,
                'planning_load' => $responsibility->planning_load,
                'coordination_load' => $responsibility->coordination_load,
                'priority' => $responsibility->priority,
            ],
            'members' => $this->members($household),
        ]);
    }

    public function update(Household $household, Responsibility $responsibility, UpdateResponsibilityRequest $request)
    {
        abort_unless($responsibility->household_id === $household->id, 404);
        $this->authorize('update', $responsibility);

        $data = $request->validated();

        $data['backup_membership_id'] = $request->filled('backup_membership_id')
            ? (int) $request->input('backup_membership_id')
            : null;

        foreach (['estimated_duration_minutes', 'planning_load', 'coordination_load'] as $numericKey) {
            if ($request->filled($numericKey)) {
                $data[$numericKey] = (int) $request->input($numericKey);
            }
        }

        (new UpdateResponsibilityAction)->execute($responsibility, $request->user(), $data);

        return redirect()->route('households.responsibilities.show', [$household, $responsibility])
            ->with('success', 'Responsibility updated successfully.');
    }

    public function destroy(Household $household, Responsibility $responsibility)
    {
        abort_unless($responsibility->household_id === $household->id, 404);
        $this->authorize('delete', $responsibility);

        $responsibility->delete();

        return redirect()->route('households.responsibilities.index', $household)
            ->with('success', 'Responsibility deleted successfully.');
    }

    private function householdSummary(Household $household): array
    {
        return [
            'id' => $household->id,
            'name' => $household->name,
            'timezone' => $household->timezone,
        ];
    }

    private function members(Household $household)
    {
        return $household->activeMemberships()
            ->with('user:id,name')
            ->orderBy('role')
            ->get()
            ->map(fn ($member) => [
                'id' => $member->id,
                'role' => $member->role,
                'user' => [
                    'id' => $member->user?->id,
                    'name' => $member->user?->name,
                ],
            ])
            ->values();
    }

    private function memberSummary($membership): ?array
    {
        if (! $membership) {
            return null;
        }

        return [
            'id' => $membership->id,
            'role' => $membership->role,
            'user' => [
                'id' => $membership->user?->id,
                'name' => $membership->user?->name,
            ],
        ];
    }
}

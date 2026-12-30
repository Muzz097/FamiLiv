<?php

namespace App\Http\Controllers;

use App\Actions\Handover\AcceptHandoverAction;
use App\Actions\Handover\CancelHandoverAction;
use App\Actions\Handover\ProposeHandoverAction;
use App\Actions\Handover\RejectHandoverAction;
use App\Exceptions\HandoverConflictException;
use App\Http\Requests\DecideHandoverRequest;
use App\Http\Requests\StoreHandoverRequest;
use App\Models\ContinuityEvent;
use App\Models\Handover;
use App\Models\Household;
use App\Models\Responsibility;
use App\Services\Ripple\RippleImpactService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class HandoverController extends Controller
{
    public function index(Request $request, Household $household)
    {
        $this->authorize('viewAny', [Handover::class, $household]);

        $user = $request->user();
        $membership = $household->activeMemberships()
            ->where('user_id', $user->id)
            ->firstOrFail();

        $statusFilter = $request->input('status', 'all');
        if (! in_array($statusFilter, ['all', 'pending', 'accepted', 'rejected', 'cancelled', 'expired'], true)) {
            $statusFilter = 'all';
        }

        $query = $household->handovers()
            ->with([
                'responsibility:id,title,status,priority,due_at',
                'fromMembership.user:id,name',
                'toMembership.user:id,name',
                'proposedBy:id,name',
                'decidedBy:id,name',
            ])
            ->orderByRaw("CASE status WHEN 'pending' THEN 0 ELSE 1 END")
            ->orderByDesc('proposed_at')
            ->orderByDesc('id');

        if ($statusFilter !== 'all') {
            $query->where('status', $statusFilter);
        }

        $handovers = $query->paginate(20)->withQueryString()->through(fn (Handover $h) => [
            'id' => $h->id,
            'status' => $h->isExpired() && $h->isPending() ? Handover::STATUS_EXPIRED : $h->status,
            'reason' => $h->reason,
            'decision_note' => $h->decision_note,
            'proposed_at' => $h->proposed_at?->toIso8601String(),
            'expires_at' => $h->expires_at?->toIso8601String(),
            'decided_at' => $h->decided_at?->toIso8601String(),
            'is_for_me' => $h->to_membership_id === $membership->id,
            'is_from_me' => $h->from_membership_id === $membership->id,
            'responsibility' => $h->responsibility ? [
                'id' => $h->responsibility->id,
                'title' => $h->responsibility->title,
                'status' => $h->responsibility->status,
                'priority' => $h->responsibility->priority,
                'due_at' => $h->responsibility->due_at?->toIso8601String(),
            ] : null,
            'from' => [
                'id' => $h->fromMembership?->id,
                'name' => $h->fromMembership?->user?->name ?? 'Member',
            ],
            'to' => [
                'id' => $h->toMembership?->id,
                'name' => $h->toMembership?->user?->name ?? 'Member',
            ],
            'proposed_by' => $h->proposedBy?->name,
            'decided_by' => $h->decidedBy?->name,
            'can' => [
                'decide' => $user->can('decide', $h) && ! $h->isExpired(),
                'cancel' => $user->can('cancel', $h),
            ],
        ]);

        // Status counts in a single grouped query
        $countsRaw = $household->handovers()
            ->selectRaw('status, count(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        $incomingPendingCount = $household->handovers()
            ->pending()
            ->where('to_membership_id', $membership->id)
            ->where(function ($q) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>', now());
            })
            ->count();

        // Recent auditable events
        $recentEvents = $household->continuityEvents()
            ->with(['actor:id,name', 'responsibility:id,title'])
            ->orderByDesc('occurred_at')
            ->orderByDesc('id')
            ->limit(12)
            ->get()
            ->map(fn (ContinuityEvent $event) => [
                'id' => $event->id,
                'event_type' => $event->event_type,
                'occurred_at' => $event->occurred_at?->toIso8601String(),
                'actor_name' => $event->actor?->name,
                'responsibility' => $event->responsibility ? [
                    'id' => $event->responsibility->id,
                    'title' => $event->responsibility->title,
                ] : null,
                'handover_id' => $event->handover_id,
                'metadata' => $event->metadata,
            ])
            ->values();

        // Responsibilities & members for proposing a new handover directly
        $proposableResponsibilities = $household->responsibilities()
            ->whereIn('status', ['planned', 'active'])
            ->with('owner.user:id,name')
            ->orderBy('title')
            ->get(['id', 'title', 'owner_membership_id', 'priority', 'status'])
            ->filter(fn (Responsibility $r) => $user->can('create', [Handover::class, $household, $r]))
            ->map(fn (Responsibility $r) => [
                'id' => $r->id,
                'title' => $r->title,
                'owner_membership_id' => $r->owner_membership_id,
                'owner_name' => $r->owner?->user?->name,
                'priority' => $r->priority,
                'status' => $r->status,
            ])
            ->values();

        $activeMembers = $household->activeMemberships()
            ->with('user:id,name')
            ->orderBy('id')
            ->get()
            ->map(fn ($m) => [
                'id' => $m->id,
                'role' => $m->role,
                'name' => $m->user?->name ?? 'Member',
            ])
            ->values();

        return Inertia::render('Handovers/Index', [
            'household' => $this->householdSummary($household),
            'membership' => [
                'id' => $membership->id,
                'role' => $membership->role,
            ],
            'filter' => $statusFilter,
            'counts' => [
                'all' => (int) $countsRaw->sum(),
                'pending' => (int) ($countsRaw['pending'] ?? 0),
                'accepted' => (int) ($countsRaw['accepted'] ?? 0),
                'rejected' => (int) ($countsRaw['rejected'] ?? 0),
                'cancelled' => (int) ($countsRaw['cancelled'] ?? 0),
                'expired' => (int) ($countsRaw['expired'] ?? 0),
                'incoming_pending' => $incomingPendingCount,
            ],
            'handovers' => $handovers,
            'recentEvents' => $recentEvents,
            'proposableResponsibilities' => $proposableResponsibilities,
            'activeMembers' => $activeMembers,
        ]);
    }

    public function store(StoreHandoverRequest $request, Household $household, ProposeHandoverAction $action)
    {
        $responsibility = Responsibility::whereKey($request->integer('responsibility_id'))
            ->where('household_id', $household->id)
            ->first();

        abort_unless($responsibility !== null, 404);
        $this->authorize('create', [Handover::class, $household, $responsibility]);

        try {
            $handover = $action->execute(
                household: $household,
                responsibility: $responsibility,
                proposer: $request->user(),
                toMembershipId: $request->integer('to_membership_id'),
                reason: $request->input('reason'),
                planBContext: $request->input('plan_b_context'),
                expiresInHours: $request->filled('expires_in_hours') ? $request->integer('expires_in_hours') : 168,
            );
        } catch (HandoverConflictException $e) {
            return back()->withErrors(['handover' => $e->getMessage()]);
        }

        return redirect()->route('households.handovers.show', [$household, $handover])
            ->with('success', 'Handover proposed. Ownership will only change after the recipient explicitly accepts.');
    }

    public function show(Request $request, Household $household, Handover $handover, RippleImpactService $rippleService)
    {
        abort_unless($handover->household_id === $household->id, 404);
        $this->authorize('view', $handover);

        $user = $request->user();
        $membership = $household->activeMemberships()
            ->where('user_id', $user->id)
            ->firstOrFail();

        $handover->load([
            'responsibility.owner.user:id,name',
            'responsibility.backup.user:id,name',
            'fromMembership.user:id,name',
            'toMembership.user:id,name',
            'proposedBy:id,name',
            'decidedBy:id,name',
            'events.actor:id,name',
        ]);

        $responsibility = $handover->responsibility;
        $snapshot = $handover->context_snapshot ?? [];

        // Detect if the pending handover has become stale so we warn honestly before decision
        $staleReason = null;
        if ($handover->isPending() && $responsibility) {
            if (! in_array($responsibility->status, ['planned', 'active'], true)) {
                $staleReason = "The responsibility is now {$responsibility->status}.";
            } elseif ($responsibility->owner_membership_id !== $handover->from_membership_id) {
                $staleReason = 'Ownership changed after this proposal was created.';
            } elseif (
                isset($snapshot['responsibility_updated_at'])
                && $responsibility->updated_at !== null
                && $responsibility->updated_at->toIso8601String() !== $snapshot['responsibility_updated_at']
            ) {
                $staleReason = 'Responsibility details were updated after this proposal was created.';
            }
        }

        $downstreamNodes = [];
        if ($responsibility) {
            $impact = $rippleService->analyzeImpact($household, [
                'directNodes' => [$responsibility->id],
                'maxDepth' => 15,
                'maxNodes' => 50,
            ]);
            $downstreamNodes = collect($impact['nodes'])
                ->filter(fn (array $n) => $n['impactClass'] === 'downstream')
                ->map(fn (array $n) => [
                    'id' => $n['id'],
                    'title' => $n['title'],
                    'depth' => $n['depth'],
                    'owner_name' => $n['owner']['name'] ?? null,
                ])
                ->values()
                ->all();
        }

        $displayStatus = ($handover->isPending() && $handover->isExpired())
            ? Handover::STATUS_EXPIRED
            : $handover->status;

        return Inertia::render('Handovers/Show', [
            'household' => $this->householdSummary($household),
            'membership' => [
                'id' => $membership->id,
                'role' => $membership->role,
            ],
            'handover' => [
                'id' => $handover->id,
                'status' => $displayStatus,
                'reason' => $handover->reason,
                'decision_note' => $handover->decision_note,
                'context_snapshot' => $snapshot,
                'proposed_at' => $handover->proposed_at?->toIso8601String(),
                'expires_at' => $handover->expires_at?->toIso8601String(),
                'decided_at' => $handover->decided_at?->toIso8601String(),
                'is_stale' => $staleReason !== null,
                'stale_reason' => $staleReason,
                'is_expired' => $handover->isExpired(),
                'from' => [
                    'id' => $handover->fromMembership?->id,
                    'name' => $handover->fromMembership?->user?->name ?? 'Member',
                    'role' => $handover->fromMembership?->role,
                ],
                'to' => [
                    'id' => $handover->toMembership?->id,
                    'name' => $handover->toMembership?->user?->name ?? 'Member',
                    'role' => $handover->toMembership?->role,
                ],
                'proposed_by' => $handover->proposedBy?->name,
                'decided_by' => $handover->decidedBy?->name,
                'responsibility' => $responsibility ? [
                    'id' => $responsibility->id,
                    'title' => $responsibility->title,
                    'description' => $responsibility->description,
                    'status' => $responsibility->status,
                    'priority' => $responsibility->priority,
                    'category' => $responsibility->category,
                    'scheduled_start_at' => $responsibility->scheduled_start_at?->toIso8601String(),
                    'due_at' => $responsibility->due_at?->toIso8601String(),
                    'estimated_duration_minutes' => $responsibility->estimated_duration_minutes,
                    'effort_level' => $responsibility->effort_level,
                    'planning_load' => $responsibility->planning_load,
                    'coordination_load' => $responsibility->coordination_load,
                    'current_owner_name' => $responsibility->owner?->user?->name,
                    'backup_name' => $responsibility->backup?->user?->name,
                ] : null,
                'downstream_nodes' => $downstreamNodes,
                'events' => $handover->events->map(fn (ContinuityEvent $event) => [
                    'id' => $event->id,
                    'event_type' => $event->event_type,
                    'actor_name' => $event->actor?->name,
                    'occurred_at' => $event->occurred_at?->toIso8601String(),
                    'metadata' => $event->metadata,
                ])->values(),
                'can' => [
                    'decide' => $user->can('decide', $handover) && ! $handover->isExpired(),
                    'cancel' => $user->can('cancel', $handover),
                ],
            ],
        ]);
    }

    public function accept(
        DecideHandoverRequest $request,
        Household $household,
        Handover $handover,
        AcceptHandoverAction $action,
    ) {
        abort_unless($handover->household_id === $household->id, 404);
        $this->authorize('decide', $handover);

        try {
            $action->execute($handover, $request->user(), $request->input('decision_note'));
        } catch (HandoverConflictException $e) {
            return back()->withErrors(['handover' => $e->getMessage()]);
        }

        return redirect()->route('households.handovers.show', [$household, $handover])
            ->with('success', 'Handover accepted. Responsibility ownership has been updated and recorded.');
    }

    public function reject(
        DecideHandoverRequest $request,
        Household $household,
        Handover $handover,
        RejectHandoverAction $action,
    ) {
        abort_unless($handover->household_id === $household->id, 404);
        $this->authorize('decide', $handover);

        try {
            $action->execute($handover, $request->user(), $request->input('decision_note'));
        } catch (HandoverConflictException $e) {
            return back()->withErrors(['handover' => $e->getMessage()]);
        }

        return redirect()->route('households.handovers.show', [$household, $handover])
            ->with('success', 'Handover declined. Responsibility ownership remains unchanged.');
    }

    public function cancel(
        DecideHandoverRequest $request,
        Household $household,
        Handover $handover,
        CancelHandoverAction $action,
    ) {
        abort_unless($handover->household_id === $household->id, 404);
        $this->authorize('cancel', $handover);

        try {
            $action->execute($handover, $request->user(), $request->input('decision_note'));
        } catch (HandoverConflictException $e) {
            return back()->withErrors(['handover' => $e->getMessage()]);
        }

        return redirect()->route('households.handovers.show', [$household, $handover])
            ->with('success', 'Handover proposal cancelled. Responsibility ownership remains unchanged.');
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

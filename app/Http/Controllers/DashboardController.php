<?php

namespace App\Http\Controllers;

use App\Models\Availability;
use App\Models\Household;
use App\Models\HouseholdInvitation;
use App\Models\Responsibility;
use App\Models\ResponsibilityDependency;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    /**
     * Show the first authorized household dashboard, or onboarding when empty.
     */
    public function index(Request $request)
    {
        $households = $request->user()
            ->activeHouseholds()
            ->orderBy('name')
            ->get(['households.id', 'households.name', 'households.timezone']);

        if ($households->isEmpty()) {
            return redirect()->route('onboarding.show');
        }

        return $this->renderDashboard($households->first(), $households);
    }

    /**
     * Show a specific authorized household dashboard.
     */
    public function show(Request $request, Household $household)
    {
        $this->authorize('view', $household);

        $households = $request->user()
            ->activeHouseholds()
            ->orderBy('name')
            ->get(['households.id', 'households.name', 'households.timezone']);

        return $this->renderDashboard($household, $households);
    }

    private function renderDashboard(Household $household, $households)
    {
        $user = auth()->user();
        $membership = $household->activeMemberships()
            ->where('user_id', $user->id)
            ->firstOrFail();

        $isOwner = $membership->isOwner();

        [$resolvedTimezone, $timezoneFallback] = $this->resolveHouseholdTimezone($household->timezone);
        $nowUtc = CarbonImmutable::now('UTC');
        $localNow = $nowUtc->setTimezone($resolvedTimezone);
        $localDayStartUtc = $localNow->startOfDay()->setTimezone('UTC');
        $localDayEndUtc = $localNow->endOfDay()->setTimezone('UTC');
        $nextWeekEndUtc = $localNow->addDays(7)->endOfDay()->setTimezone('UTC');

        $rawMembers = $household->activeMemberships()
            ->with('user:id,name')
            ->orderByRaw("CASE role WHEN 'owner' THEN 0 WHEN 'adult_member' THEN 1 WHEN 'trusted_helper' THEN 2 ELSE 3 END")
            ->orderBy('joined_at')
            ->get();

        // Single query for all currently active availability windows in this household.
        $currentWindowsByMember = $household->availabilities()
            ->where('starts_at', '<=', $nowUtc)
            ->where('ends_at', '>=', $nowUtc)
            ->get([
                'id',
                'membership_id',
                'status',
                'capacity_percentage',
                'reason_category',
                'starts_at',
                'ends_at',
            ])
            ->groupBy('membership_id');

        $capacityCounts = [
            'available' => 0,
            'limited' => 0,
            'unavailable' => 0,
            'not_set' => 0,
        ];

        $members = $rawMembers
            ->map(function ($member) use ($currentWindowsByMember, &$capacityCounts) {
                $windows = $currentWindowsByMember->get($member->id);
                $currentAvailability = $this->resolveCurrentAvailability($windows);
                $capacityCounts[$currentAvailability['status']]++;

                return [
                    'id' => $member->id,
                    'role' => $member->role,
                    'status' => $member->status,
                    'joined_at' => $member->joined_at?->toIso8601String(),
                    'user' => [
                        'id' => $member->user?->id,
                        'name' => $member->user?->name,
                    ],
                    'current_availability' => $currentAvailability,
                ];
            })
            ->values();

        $unavailableMembershipIds = $members
            ->filter(fn (array $m) => $m['current_availability']['status'] === 'unavailable')
            ->pluck('id')
            ->all();

        $responsibilityCounts = $household->responsibilities()
            ->selectRaw('status, count(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        $dependenciesConfirmedCount = $household->dependencies()->confirmed()->count();
        $dependenciesUnconfirmedCount = $household->dependencies()->unconfirmed()->count();

        $upcomingAvailabilityCount = $household->availabilities()
            ->where('ends_at', '>=', $nowUtc)
            ->count();

        $upcomingChangesCount = $household->availabilities()
            ->whereIn('status', ['limited', 'unavailable'])
            ->where('ends_at', '>=', $nowUtc)
            ->where('starts_at', '<=', $nextWeekEndUtc)
            ->count();

        $activeOrPlannedBase = $household->responsibilities()
            ->whereIn('status', ['planned', 'active']);

        $activePlannedTotal = (clone $activeOrPlannedBase)->count();
        $activePlannedWithBackup = (clone $activeOrPlannedBase)->whereNotNull('backup_membership_id')->count();

        // Today's Flow: responsibilities due or scheduled within the household's local day,
        // plus active/planned responsibilities already overdue so they remain visible.
        $todayResponsibilitiesRaw = $household->responsibilities()
            ->with(['owner.user:id,name', 'backup.user:id,name'])
            ->withCount([
                'outgoingDependencies as confirmed_outgoing_count' => fn ($q) => $q->whereNotNull('confirmed_at'),
                'outgoingDependencies as unconfirmed_outgoing_count' => fn ($q) => $q->whereNull('confirmed_at'),
                'incomingDependencies as confirmed_incoming_count' => fn ($q) => $q->whereNotNull('confirmed_at'),
                'incomingDependencies as unconfirmed_incoming_count' => fn ($q) => $q->whereNull('confirmed_at'),
            ])
            ->where('status', '!=', 'cancelled')
            ->where(function ($query) use ($localDayStartUtc, $localDayEndUtc) {
                $query->whereBetween('due_at', [$localDayStartUtc, $localDayEndUtc])
                    ->orWhereBetween('scheduled_start_at', [$localDayStartUtc, $localDayEndUtc])
                    ->orWhere(function ($overdue) use ($localDayStartUtc) {
                        $overdue->whereIn('status', ['planned', 'active'])
                            ->whereNotNull('due_at')
                            ->where('due_at', '<', $localDayStartUtc);
                    });
            })
            ->orderByRaw('COALESCE(scheduled_start_at, due_at) ASC')
            ->limit(20)
            ->get();

        $todayResponsibilities = $todayResponsibilitiesRaw
            ->map(function (Responsibility $responsibility) use ($unavailableMembershipIds, $nowUtc) {
                $isTerminal = $responsibility->status === 'completed';
                $isOverdue = ! $isTerminal
                    && $responsibility->due_at !== null
                    && $responsibility->due_at->lt($nowUtc);

                $coverageStatus = $this->resolveCoverageStatus($responsibility, $unavailableMembershipIds);

                return [
                    'id' => $responsibility->id,
                    'title' => $responsibility->title,
                    'category' => $responsibility->category,
                    'status' => $responsibility->status,
                    'priority' => $responsibility->priority,
                    'scheduled_start_at' => $responsibility->scheduled_start_at?->toIso8601String(),
                    'due_at' => $responsibility->due_at?->toIso8601String(),
                    'estimated_duration_minutes' => $responsibility->estimated_duration_minutes,
                    'owner' => [
                        'id' => $responsibility->owner?->id,
                        'name' => $responsibility->owner?->user?->name,
                    ],
                    'backup' => $responsibility->backup ? [
                        'id' => $responsibility->backup->id,
                        'name' => $responsibility->backup->user?->name,
                    ] : null,
                    'coverage_status' => $coverageStatus,
                    'is_overdue' => $isOverdue,
                    'confirmed_dependencies_count' => (int) $responsibility->confirmed_outgoing_count + (int) $responsibility->confirmed_incoming_count,
                    'unconfirmed_dependencies_count' => (int) $responsibility->unconfirmed_outgoing_count + (int) $responsibility->unconfirmed_incoming_count,
                ];
            })
            ->values();

        // Preserve existing upcomingResponsibilities prop for compatibility and link context.
        $upcomingResponsibilities = $household->responsibilities()
            ->with(['owner.user:id,name', 'backup.user:id,name'])
            ->whereIn('status', ['planned', 'active'])
            ->orderByRaw('COALESCE(due_at, scheduled_start_at) IS NULL')
            ->orderBy('due_at')
            ->orderBy('scheduled_start_at')
            ->limit(6)
            ->get()
            ->map(fn (Responsibility $responsibility) => [
                'id' => $responsibility->id,
                'title' => $responsibility->title,
                'status' => $responsibility->status,
                'priority' => $responsibility->priority,
                'due_at' => $responsibility->due_at?->toIso8601String(),
                'scheduled_start_at' => $responsibility->scheduled_start_at?->toIso8601String(),
                'owner' => ['name' => $responsibility->owner?->user?->name],
                'backup' => $responsibility->backup ? ['name' => $responsibility->backup->user?->name] : null,
                'coverage_status' => $this->resolveCoverageStatus($responsibility, $unavailableMembershipIds),
            ])
            ->values();

        $upcomingAvailability = $household->availabilities()
            ->with('membership.user:id,name')
            ->where('ends_at', '>=', $nowUtc)
            ->orderBy('starts_at')
            ->limit(5)
            ->get()
            ->map(fn (Availability $availability) => [
                'id' => $availability->id,
                'status' => $availability->status,
                'starts_at' => $availability->starts_at?->toIso8601String(),
                'ends_at' => $availability->ends_at?->toIso8601String(),
                'reason_category' => $availability->reason_category,
                'capacity_percentage' => $availability->capacity_percentage,
                'member' => ['name' => $availability->membership?->user?->name],
            ])
            ->values();

        $unconfirmedDependencies = $household->dependencies()
            ->with(['sourceResponsibility:id,title', 'dependentResponsibility:id,title'])
            ->unconfirmed()
            ->latest()
            ->limit(5)
            ->get()
            ->map(fn (ResponsibilityDependency $dependency) => [
                'id' => $dependency->id,
                'relation_type' => $dependency->relation_type,
                'source' => ['id' => $dependency->sourceResponsibility?->id, 'title' => $dependency->sourceResponsibility?->title],
                'dependent' => ['id' => $dependency->dependentResponsibility?->id, 'title' => $dependency->dependentResponsibility?->title],
            ])
            ->values();

        // Real actionable items for "Needs Attention" — strictly grounded in DB state.
        $atRiskResponsibilities = empty($unavailableMembershipIds)
            ? collect()
            : $household->responsibilities()
                ->with(['owner.user:id,name', 'backup.user:id,name'])
                ->whereIn('status', ['planned', 'active'])
                ->whereIn('owner_membership_id', $unavailableMembershipIds)
                ->orderByRaw("CASE priority WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END")
                ->limit(4)
                ->get();

        $missingBackupResponsibilities = $household->responsibilities()
            ->with('owner.user:id,name')
            ->whereIn('status', ['planned', 'active'])
            ->whereNull('backup_membership_id')
            ->orderByRaw("CASE priority WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END")
            ->orderByRaw('due_at IS NULL')
            ->orderBy('due_at')
            ->limit(4)
            ->get();

        $attentionItems = collect();

        // Pending handovers awaiting THIS member's explicit consent appear first.
        $pendingHandoversForMe = $household->handovers()
            ->pending()
            ->where('to_membership_id', $membership->id)
            ->where(function ($q) use ($nowUtc) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>', $nowUtc);
            })
            ->with(['responsibility:id,title', 'fromMembership.user:id,name'])
            ->orderByDesc('proposed_at')
            ->limit(4)
            ->get();

        $pendingHandoversTotal = $household->handovers()
            ->pending()
            ->where(function ($q) use ($nowUtc) {
                $q->whereNull('expires_at')->orWhere('expires_at', '>', $nowUtc);
            })
            ->count();

        foreach ($pendingHandoversForMe as $handover) {
            $fromName = $handover->fromMembership?->user?->name ?? 'A household member';
            $respTitle = $handover->responsibility?->title ?? 'Responsibility';
            $attentionItems->push([
                'id' => "handover-{$handover->id}",
                'kind' => 'pending_handover',
                'severity' => 'warning',
                'title' => "Handover request: {$respTitle}",
                'reason' => "{$fromName} asked if you can take over this responsibility. Ownership changes only if you accept.",
                'action_label' => 'Review request',
                'action_href' => route('households.handovers.show', [$household->id, $handover->id]),
            ]);
        }

        foreach ($atRiskResponsibilities as $responsibility) {
            $ownerName = $responsibility->owner?->user?->name ?? 'The owner';
            $hasBackup = $responsibility->backup !== null;
            $attentionItems->push([
                'id' => "at-risk-{$responsibility->id}",
                'kind' => 'owner_unavailable',
                'severity' => $hasBackup ? 'warning' : 'danger',
                'title' => $responsibility->title,
                'reason' => $hasBackup
                    ? "{$ownerName} is currently marked unavailable. Backup ({$responsibility->backup?->user?->name}) is assigned."
                    : "{$ownerName} is currently marked unavailable and no backup is assigned.",
                'action_label' => 'Review responsibility',
                'action_href' => route('households.responsibilities.show', [$household->id, $responsibility->id]),
            ]);
        }

        foreach ($unconfirmedDependencies as $dependency) {
            $sourceTitle = $dependency['source']['title'] ?? 'Source';
            $dependentTitle = $dependency['dependent']['title'] ?? 'Dependent';
            $attentionItems->push([
                'id' => "dep-{$dependency['id']}",
                'kind' => 'unconfirmed_dependency',
                'severity' => 'warning',
                'title' => "{$sourceTitle} → {$dependentTitle}",
                'reason' => 'This dependency link is awaiting family confirmation before being treated as established.',
                'action_label' => 'Review link',
                'action_href' => route('households.dependencies.show', [$household->id, $dependency['id']]),
            ]);
        }

        $atRiskIds = $atRiskResponsibilities->pluck('id')->all();
        foreach ($missingBackupResponsibilities as $responsibility) {
            if (in_array($responsibility->id, $atRiskIds, true)) {
                continue;
            }
            $ownerName = $responsibility->owner?->user?->name ?? 'Unassigned';
            $attentionItems->push([
                'id' => "backup-{$responsibility->id}",
                'kind' => 'missing_backup',
                'severity' => in_array($responsibility->priority, ['critical', 'high'], true) ? 'warning' : 'info',
                'title' => $responsibility->title,
                'reason' => "Owned by {$ownerName} with no backup member assigned yet.",
                'action_label' => 'Assign backup',
                'action_href' => route('households.responsibilities.show', [$household->id, $responsibility->id]),
            ]);
        }

        $pendingInvitations = $isOwner
            ? HouseholdInvitation::query()
                ->where('household_id', $household->id)
                ->pending()
                ->orderBy('expires_at')
                ->get(['id', 'email', 'role', 'expires_at'])
                ->map(fn (HouseholdInvitation $invitation) => [
                    'id' => $invitation->id,
                    'email' => $invitation->email,
                    'role' => $invitation->role,
                    'expires_at' => $invitation->expires_at?->toIso8601String(),
                ])
                ->values()
            : collect();

        $hasAnyAvailability = $household->availabilities()->exists();
        $hasAnyBackup = $household->responsibilities()->whereNotNull('backup_membership_id')->exists();

        return Inertia::render('Dashboard', [
            'household' => [
                'id' => $household->id,
                'name' => $household->name,
                'timezone' => $resolvedTimezone,
                'timezone_fallback' => $timezoneFallback,
            ],
            'households' => $households->map(fn (Household $item) => [
                'id' => $item->id,
                'name' => $item->name,
            ])->values(),
            'membership' => [
                'id' => $membership->id,
                'role' => $membership->role,
            ],
            'members' => $members,
            'serverNow' => $nowUtc->toIso8601String(),
            'summary' => [
                'members' => $members->count(),
                'responsibilities_total' => (int) $responsibilityCounts->sum(),
                'responsibilities_planned' => (int) ($responsibilityCounts['planned'] ?? 0),
                'responsibilities_active' => (int) ($responsibilityCounts['active'] ?? 0),
                'responsibilities_completed' => (int) ($responsibilityCounts['completed'] ?? 0),
                'responsibilities_cancelled' => (int) ($responsibilityCounts['cancelled'] ?? 0),
                'dependencies_confirmed' => $dependenciesConfirmedCount,
                'dependencies_unconfirmed' => $dependenciesUnconfirmedCount,
                'availability_upcoming' => $upcomingAvailabilityCount,
                'pending_invitations' => $isOwner ? $pendingInvitations->count() : null,
                'pending_handovers' => $pendingHandoversTotal,
                'pending_handovers_for_me' => $pendingHandoversForMe->count(),
            ],
            'snapshot' => [
                'active_planned_total' => $activePlannedTotal,
                'active_planned_with_backup' => $activePlannedWithBackup,
                'upcoming_changes_7d' => $upcomingChangesCount,
                'capacity' => $capacityCounts,
            ],
            'setup' => [
                'invite_members' => $members->count() > 1,
                'add_responsibility' => (int) $responsibilityCounts->sum() > 0,
                'set_availability' => $hasAnyAvailability,
                'establish_backup' => $hasAnyBackup,
            ],
            'todayResponsibilities' => $todayResponsibilities,
            'upcomingResponsibilities' => $upcomingResponsibilities,
            'upcomingAvailability' => $upcomingAvailability,
            'unconfirmedDependencies' => $unconfirmedDependencies,
            'attentionItems' => $attentionItems->take(6)->values(),
            'pendingInvitations' => $pendingInvitations,
            'can' => [
                'update' => $user->can('update', $household),
                'inviteMembers' => $user->can('inviteMembers', $household),
                'createResponsibilities' => $user->can('create', [Responsibility::class, $household]),
            ],
        ]);
    }

    /**
     * Validate the household timezone; fall back explicitly to UTC if missing or invalid.
     *
     * @return array{0: string, 1: bool}
     */
    private function resolveHouseholdTimezone(?string $timezone): array
    {
        if (is_string($timezone) && $timezone !== '' && in_array($timezone, timezone_identifiers_list(), true)) {
            return [$timezone, false];
        }

        return ['UTC', true];
    }

    /**
     * Resolve a member's current availability status strictly from active records.
     * Precedence when windows overlap: unavailable > limited > available.
     * Missing records always return 'not_set' (never 'unavailable').
     *
     * @return array{status: string, capacity_percentage: int|null, ends_at: string|null, reason_category: string|null}
     */
    private function resolveCurrentAvailability($windows): array
    {
        if (! $windows || $windows->isEmpty()) {
            return [
                'status' => 'not_set',
                'capacity_percentage' => null,
                'ends_at' => null,
                'reason_category' => null,
            ];
        }

        $rank = ['unavailable' => 3, 'limited' => 2, 'available' => 1];
        $chosen = $windows->sortByDesc(fn (Availability $w) => $rank[$w->status] ?? 0)->first();

        return [
            'status' => in_array($chosen->status, ['available', 'limited', 'unavailable'], true)
                ? $chosen->status
                : 'not_set',
            'capacity_percentage' => $chosen->capacity_percentage,
            'ends_at' => $chosen->ends_at?->toIso8601String(),
            'reason_category' => $chosen->reason_category,
        ];
    }

    /**
     * Compute a deterministic coverage status strictly from real responsibility and availability data.
     *
     * @param  array<int, int>  $unavailableMembershipIds
     */
    private function resolveCoverageStatus(Responsibility $responsibility, array $unavailableMembershipIds): string
    {
        if ($responsibility->status === 'completed') {
            return 'completed';
        }

        if ($responsibility->status === 'cancelled') {
            return 'cancelled';
        }

        if (! $responsibility->owner_membership_id) {
            return 'unassigned';
        }

        if (in_array($responsibility->owner_membership_id, $unavailableMembershipIds, true)) {
            return 'at_risk';
        }

        if (! $responsibility->backup_membership_id) {
            return 'needs_backup';
        }

        return 'covered';
    }
}

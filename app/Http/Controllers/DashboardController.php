<?php

namespace App\Http\Controllers;

use App\Models\Availability;
use App\Models\Household;
use App\Models\HouseholdInvitation;
use App\Models\Responsibility;
use App\Models\ResponsibilityDependency;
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

        $members = $household->activeMemberships()
            ->with('user:id,name,email')
            ->orderBy('role')
            ->get()
            ->map(fn ($member) => [
                'id' => $member->id,
                'role' => $member->role,
                'status' => $member->status,
                'joined_at' => $member->joined_at?->toIso8601String(),
                'user' => [
                    'id' => $member->user?->id,
                    'name' => $member->user?->name,
                ],
            ])
            ->values();

        $responsibilityCounts = $household->responsibilities()
            ->selectRaw('status, count(*) as aggregate')
            ->groupBy('status')
            ->pluck('aggregate', 'status');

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
            ])
            ->values();

        $upcomingAvailability = $household->availabilities()
            ->with('membership.user:id,name')
            ->where('ends_at', '>=', now())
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

        return Inertia::render('Dashboard', [
            'household' => [
                'id' => $household->id,
                'name' => $household->name,
                'timezone' => $household->timezone,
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
            'summary' => [
                'members' => $members->count(),
                'responsibilities_total' => (int) $responsibilityCounts->sum(),
                'responsibilities_planned' => (int) ($responsibilityCounts['planned'] ?? 0),
                'responsibilities_active' => (int) ($responsibilityCounts['active'] ?? 0),
                'responsibilities_completed' => (int) ($responsibilityCounts['completed'] ?? 0),
                'responsibilities_cancelled' => (int) ($responsibilityCounts['cancelled'] ?? 0),
                'dependencies_confirmed' => $household->dependencies()->confirmed()->count(),
                'dependencies_unconfirmed' => $household->dependencies()->unconfirmed()->count(),
                'availability_upcoming' => $household->availabilities()->where('ends_at', '>=', now())->count(),
                'pending_invitations' => $isOwner ? $pendingInvitations->count() : null,
            ],
            'upcomingResponsibilities' => $upcomingResponsibilities,
            'upcomingAvailability' => $upcomingAvailability,
            'unconfirmedDependencies' => $unconfirmedDependencies,
            'pendingInvitations' => $pendingInvitations,
            'can' => [
                'update' => $user->can('update', $household),
                'inviteMembers' => $user->can('inviteMembers', $household),
                'createResponsibilities' => $user->can('create', [Responsibility::class, $household]),
            ],
        ]);
    }
}

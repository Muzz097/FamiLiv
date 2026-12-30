<?php

namespace App\Http\Controllers;

use App\Models\Household;
use App\Models\Responsibility;
use App\Models\ResponsibilityDependency;
use App\Services\Ripple\RippleImpactService;
use Carbon\CarbonImmutable;
use Illuminate\Http\Request;
use Inertia\Inertia;

/**
 * RippleMapController — Household dependency graph endpoint.
 *
 * GET /households/{household}/ripple-map
 *
 * Preserves the strict `graph` contract (confirmed BFS impact only) while
 * also providing full household display metadata (including unconfirmed edges
 * clearly marked display-only) and optional member-disruption simulation.
 */
class RippleMapController extends Controller
{
    private RippleImpactService $rippleService;

    public function __construct(RippleImpactService $rippleService)
    {
        $this->rippleService = $rippleService;
    }

    public function show(Request $request, Household $household)
    {
        $this->authorize('viewAny', [Responsibility::class, $household]);

        $user = $request->user();
        $focusResponsibilityId = $request->input('focus');
        $disruptedMemberId = $request->input('member');
        $mode = 'responsibility';
        $directNodes = [];
        $reviewNodes = [];
        $selectedMember = null;

        if ($focusResponsibilityId !== null && $focusResponsibilityId !== '') {
            $focusResponsibility = $household->responsibilities()
                ->where('id', $focusResponsibilityId)
                ->first();

            if (! $focusResponsibility) {
                return back()->withErrors(['focus' => 'Focus responsibility not found.']);
            }

            $directNodes = [(int) $focusResponsibilityId];
        } elseif ($disruptedMemberId !== null && $disruptedMemberId !== '') {
            $selectedMember = $household->activeMemberships()
                ->with('user:id,name')
                ->where('id', (int) $disruptedMemberId)
                ->first();

            if (! $selectedMember) {
                return back()->withErrors(['member' => 'Member not found in this household.']);
            }

            $mode = 'member';
            $nowUtc = CarbonImmutable::now('UTC');

            $activeUnavailable = $household->availabilities()
                ->where('membership_id', $selectedMember->id)
                ->where('status', 'unavailable')
                ->where('starts_at', '<=', $nowUtc)
                ->where('ends_at', '>=', $nowUtc)
                ->orderBy('starts_at')
                ->first();

            $memberImpact = $this->rippleService->resolveDirectImpactForMember(
                household: $household,
                membership: $selectedMember,
                windowStart: $activeUnavailable?->starts_at,
                windowEnd: $activeUnavailable?->ends_at,
            );

            $directNodes = $memberImpact['directIds'];
            $reviewNodes = $memberImpact['reviewIds'];
        }

        // Confirmed-only BFS impact traversal (authoritative server computation)
        $impact = $this->rippleService->analyzeImpact($household, [
            'directNodes' => $directNodes,
            'maxDepth' => 50,
            'maxNodes' => 1000,
        ]);

        // Full household graph for interactive exploration (unconfirmed edges are display-only)
        $displayGraph = $this->rippleService->buildDisplayGraph(
            household: $household,
            impactNodes: $impact['nodes'],
            reviewNodes: $reviewNodes,
            maxNodes: 250,
        );

        // Current member availability summary for "What if someone is away?" switcher
        $nowUtc = CarbonImmutable::now('UTC');
        $currentWindows = $household->availabilities()
            ->where('starts_at', '<=', $nowUtc)
            ->where('ends_at', '>=', $nowUtc)
            ->get(['membership_id', 'status'])
            ->groupBy('membership_id');

        $members = $household->activeMemberships()
            ->with('user:id,name')
            ->orderBy('id')
            ->get()
            ->map(function ($m) use ($currentWindows) {
                $windows = $currentWindows->get($m->id);
                $status = 'not_set';
                if ($windows && $windows->isNotEmpty()) {
                    if ($windows->contains('status', 'unavailable')) {
                        $status = 'unavailable';
                    } elseif ($windows->contains('status', 'limited')) {
                        $status = 'limited';
                    } else {
                        $status = 'available';
                    }
                }

                return [
                    'id' => $m->id,
                    'name' => $m->user?->name ?? 'Member',
                    'role' => $m->role,
                    'current_status' => $status,
                ];
            })
            ->values();

        return Inertia::render('RippleMap', [
            'household' => [
                'id' => $household->id,
                'name' => $household->name,
                'timezone' => $household->timezone,
            ],
            'graph' => [
                'nodes' => $impact['nodes'],
                'edges' => $impact['edges'],
                'stats' => $impact['stats'],
            ],
            'displayGraph' => $displayGraph,
            'focus' => [
                'mode' => $mode,
                'responsibilityId' => $focusResponsibilityId ? (int) $focusResponsibilityId : null,
                'memberId' => $selectedMember?->id,
                'memberName' => $selectedMember?->user?->name,
                'included' => $focusResponsibilityId ? in_array((int) $focusResponsibilityId, array_column($impact['nodes'], 'id')) : false,
                'reviewCount' => count($reviewNodes),
            ],
            'members' => $members,
            'can' => [
                'createDependency' => $user->can('create', [ResponsibilityDependency::class, $household]),
                'createResponsibility' => $user->can('create', [Responsibility::class, $household]),
                'proposeHandover' => $household->activeMemberships()
                    ->where('user_id', $user->id)
                    ->whereIn('role', ['owner', 'adult_member'])
                    ->exists(),
            ],
        ]);
    }
}

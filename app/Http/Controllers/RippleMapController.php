<?php

namespace App\Http\Controllers;

use App\Models\Household;
use App\Models\Responsibility;
use App\Services\Ripple\RippleImpactService;
use Inertia\Inertia;

/**
 * RippleMapController — Household dependency graph endpoint.
 *
 * GET /households/{household}/ripple-map
 *
 * Returns a stable, typed graph contract with nodes, edges, and impact metadata.
 * Supports optional focus on a specific responsibility.
 */
class RippleMapController extends Controller
{
    private RippleImpactService $rippleService;

    public function __construct(RippleImpactService $rippleService)
    {
        $this->rippleService = $rippleService;
    }

    public function show(Household $household)
    {
        // Authorization: user must be an active member of the household
        $this->authorize('viewAny', [Responsibility::class, $household]);

        $user = auth()->user();

        // Extract optional focus responsibility ID from query string
        $focusResponsibilityId = request()->input('focus');

        // Validate focus responsibility belongs to this household if provided
        if ($focusResponsibilityId !== null) {
            $focusResponsibility = $household->responsibilities()
                ->where('id', $focusResponsibilityId)
                ->first();

            if (! $focusResponsibility) {
                // Don't expose whether responsibility exists in another household
                return back()->withErrors(['focus' => 'Focus responsibility not found.']);
            }

            $directNodes = [(int) $focusResponsibilityId];
        } else {
            // No focus: show direct impact on all responsibilities
            // For MVP, direct impact defaults to empty unless we're analyzing
            // a specific disruption. UI will pass disrupted responsibilities.
            $directNodes = [];
        }

        // Analyze impact
        $impact = $this->rippleService->analyzeImpact($household, [
            'directNodes' => $directNodes,
            'maxDepth' => 50,
            'maxNodes' => 1000,
        ]);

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
            'focus' => [
                'responsibilityId' => $focusResponsibilityId ? (int) $focusResponsibilityId : null,
                'included' => $focusResponsibilityId ? in_array((int) $focusResponsibilityId, array_column($impact['nodes'], 'id')) : false,
            ],
        ]);
    }
}

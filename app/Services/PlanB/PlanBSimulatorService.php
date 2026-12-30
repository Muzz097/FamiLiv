<?php

namespace App\Services\PlanB;

use App\Models\Availability;
use App\Models\Household;
use App\Models\HouseholdMembership;
use App\Models\Responsibility;
use App\Models\ResponsibilityDependency;
use App\Services\Ripple\RippleImpactService;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Support\Collection;

/**
 * PlanBSimulatorService — Deterministic, explainable recovery option generator.
 *
 * Strictly separates hard feasibility checks from preference/ranking heuristics.
 * Never mutates ownership or assumes missing availability means "available".
 */
class PlanBSimulatorService
{
    /**
     * Documented heuristic weights for candidate ranking (normalized to sum to 1.0).
     * These are transparent design choices, not a scientifically validated fairness score.
     */
    public const WEIGHTS = [
        'availability_fit' => 0.30,
        'capacity_fit' => 0.25,
        'workload_balance' => 0.20,
        'continuity_fit' => 0.15,
        'role_fit' => 0.10,
    ];

    public const TIE_BREAKING_RULES = [
        'Classification: feasible before conditional before infeasible',
        'Weighted score across known dimensions (descending)',
        'Designated backup for this responsibility first',
        'Fewer active/planned responsibilities currently owned (ascending)',
        'Member name alphabetical (ascending)',
        'Membership ID (ascending)',
    ];

    public const LIMITATIONS = [
        'Weights are deterministic heuristics for discussion support, not an AI or fairness verdict.',
        'Missing availability is always treated as unknown (conditional), never assumed available.',
        'Missing duration estimates reduce data coverage rather than being counted as zero effort.',
        'Only active household memberships are evaluated.',
        'A simulation never changes responsibility ownership; recipient consent via Smart Handover is mandatory.',
    ];

    public function __construct(
        private readonly RippleImpactService $rippleService = new RippleImpactService,
    ) {}

    /**
     * Simulate recovery alternatives for a disrupted responsibility.
     *
     * @param  array{windowStart?: string|null, windowEnd?: string|null}  $options
     * @return array<string, mixed>
     */
    public function simulate(
        Household $household,
        Responsibility $responsibility,
        array $options = [],
    ): array {
        $responsibility->loadMissing(['owner.user:id,name', 'backup.user:id,name']);

        // 1. Determine the relevant time window
        $window = $this->resolveWindow($responsibility, $options['windowStart'] ?? null, $options['windowEnd'] ?? null);

        // 2. Analyze confirmed Ripple downstream impact (reuses RippleImpactService)
        $ripple = $this->rippleService->analyzeImpact($household, [
            'directNodes' => [$responsibility->id],
            'maxDepth' => 25,
            'maxNodes' => 200,
        ]);

        $downstreamNodes = collect($ripple['nodes'])
            ->filter(fn (array $node) => $node['impactClass'] === 'downstream')
            ->values();

        // 3. Gather connected upstream/downstream owner membership IDs for continuity_fit
        $connectedOwnerIds = $this->loadConnectedOwnerMembershipIds($household, $responsibility);

        // 4. Load active household members once
        $memberships = $household->activeMemberships()
            ->with('user:id,name')
            ->orderBy('id')
            ->get();

        // 5. Load all active/planned responsibilities in household once (avoid N+1)
        $allActiveResponsibilities = $household->responsibilities()
            ->whereIn('status', ['planned', 'active'])
            ->where('id', '!=', $responsibility->id)
            ->get([
                'id',
                'title',
                'owner_membership_id',
                'scheduled_start_at',
                'due_at',
                'estimated_duration_minutes',
                'priority',
                'status',
            ]);

        $responsibilitiesByOwner = $allActiveResponsibilities->groupBy('owner_membership_id');

        // 6. Load availability windows overlapping the relevant interval once (avoid N+1)
        $availabilitiesByMember = collect();
        if ($window['start'] !== null && $window['end'] !== null) {
            $availabilitiesByMember = $household->availabilities()
                ->where('starts_at', '<', $window['end'])
                ->where('ends_at', '>', $window['start'])
                ->get([
                    'id',
                    'membership_id',
                    'starts_at',
                    'ends_at',
                    'status',
                    'capacity_percentage',
                    'reason_category',
                    'updated_at',
                ])
                ->groupBy('membership_id');
        }

        // Compute household max active task count & minutes for relative workload normalization
        $memberTaskCounts = $memberships->mapWithKeys(fn (HouseholdMembership $m) => [
            $m->id => ($responsibilitiesByOwner->get($m->id) ?? collect())->count(),
        ]);
        $maxTaskCount = max(1, (int) $memberTaskCounts->max());

        $memberMinutes = $memberships->mapWithKeys(fn (HouseholdMembership $m) => [
            $m->id => (int) ($responsibilitiesByOwner->get($m->id) ?? collect())
                ->sum(fn (Responsibility $r) => (int) ($r->estimated_duration_minutes ?? 0)),
        ]);
        $maxMinutes = max(1, (int) $memberMinutes->max());

        // Check if responsibility status allows handover
        $canHandover = in_array($responsibility->status, ['planned', 'active'], true);

        // 7. Evaluate every active household member
        $candidates = $memberships->map(function (HouseholdMembership $member) use (
            $responsibility,
            $window,
            $availabilitiesByMember,
            $responsibilitiesByOwner,
            $connectedOwnerIds,
            $maxTaskCount,
            $maxMinutes,
            $memberMinutes,
        ) {
            return $this->evaluateCandidate(
                member: $member,
                responsibility: $responsibility,
                window: $window,
                overlappingAvailabilities: $availabilitiesByMember->get($member->id) ?? collect(),
                ownedResponsibilities: $responsibilitiesByOwner->get($member->id) ?? collect(),
                connectedOwnerIds: $connectedOwnerIds,
                maxTaskCount: $maxTaskCount,
                maxMinutes: $maxMinutes,
                memberMinutes: (int) ($memberMinutes->get($member->id) ?? 0),
            );
        })->all();

        // 8. Deterministic sort: feasible → conditional → infeasible, then score desc, backup, active count, name, id
        usort($candidates, function (array $a, array $b) {
            $classRank = ['feasible' => 0, 'conditional' => 1, 'infeasible' => 2];
            $cmp = ($classRank[$a['classification']] ?? 9) <=> ($classRank[$b['classification']] ?? 9);
            if ($cmp !== 0) {
                return $cmp;
            }

            $scoreA = $a['score'] ?? -1.0;
            $scoreB = $b['score'] ?? -1.0;
            if (abs($scoreB - $scoreA) > 0.0001) {
                return $scoreB <=> $scoreA;
            }

            if ($a['is_backup'] !== $b['is_backup']) {
                return $a['is_backup'] ? -1 : 1;
            }

            if ($a['active_responsibilities_count'] !== $b['active_responsibilities_count']) {
                return $a['active_responsibilities_count'] <=> $b['active_responsibilities_count'];
            }

            return strcmp((string) $a['name'], (string) $b['name'])
                ?: ($a['membership_id'] <=> $b['membership_id']);
        });

        $feasible = array_values(array_filter($candidates, fn (array $c) => $c['classification'] === 'feasible'));
        $conditional = array_values(array_filter($candidates, fn (array $c) => $c['classification'] === 'conditional'));
        $infeasible = array_values(array_filter($candidates, fn (array $c) => $c['classification'] === 'infeasible'));

        // Assign rank numbers among feasible and conditional separately
        foreach ($feasible as $index => &$candidate) {
            $candidate['rank'] = $index + 1;
        }
        unset($candidate);

        $snapshotHash = $this->computeSnapshotHash(
            $responsibility,
            $downstreamNodes,
            $memberships,
            $availabilitiesByMember->flatten(1),
            $window,
        );

        return [
            'responsibility' => [
                'id' => $responsibility->id,
                'title' => $responsibility->title,
                'status' => $responsibility->status,
                'priority' => $responsibility->priority,
                'category' => $responsibility->category,
                'estimated_duration_minutes' => $responsibility->estimated_duration_minutes,
                'effort_level' => $responsibility->effort_level,
                'planning_load' => $responsibility->planning_load,
                'coordination_load' => $responsibility->coordination_load,
                'scheduled_start_at' => $responsibility->scheduled_start_at?->toIso8601String(),
                'due_at' => $responsibility->due_at?->toIso8601String(),
                'owner' => $responsibility->owner ? [
                    'id' => $responsibility->owner->id,
                    'name' => $responsibility->owner->user?->name,
                    'role' => $responsibility->owner->role,
                ] : null,
                'backup' => $responsibility->backup ? [
                    'id' => $responsibility->backup->id,
                    'name' => $responsibility->backup->user?->name,
                    'role' => $responsibility->backup->role,
                ] : null,
                'can_handover' => $canHandover,
            ],
            'window' => [
                'start' => $window['start']?->toIso8601String(),
                'end' => $window['end']?->toIso8601String(),
                'duration_minutes' => $window['duration_minutes'],
                'source' => $window['source'],
            ],
            'impact' => [
                'downstream_count' => $downstreamNodes->count(),
                'downstream_nodes' => $downstreamNodes->map(fn (array $n) => [
                    'id' => $n['id'],
                    'title' => $n['title'],
                    'depth' => $n['depth'],
                    'owner_name' => $n['owner']['name'] ?? null,
                    'has_backup' => $n['backup'] !== null,
                ])->all(),
                'truncated' => (bool) ($ripple['stats']['truncated'] ?? false),
            ],
            'summary' => [
                'feasible_count' => count($feasible),
                'conditional_count' => count($conditional),
                'infeasible_count' => count($infeasible),
                'has_ready_plan' => count($feasible) > 0,
                'can_handover' => $canHandover,
            ],
            'feasible' => $feasible,
            'conditional' => $conditional,
            'infeasible' => $infeasible,
            'methodology' => [
                'weights' => self::WEIGHTS,
                'tie_breaking' => self::TIE_BREAKING_RULES,
                'limitations' => self::LIMITATIONS,
            ],
            'snapshot' => [
                'hash' => $snapshotHash,
                'generated_at' => CarbonImmutable::now('UTC')->toIso8601String(),
            ],
        ];
    }

    /**
     * Evaluate a single member's hard feasibility and explainable ranking breakdown.
     *
     * @param  Collection<int, Availability>  $overlappingAvailabilities
     * @param  Collection<int, Responsibility>  $ownedResponsibilities
     * @param  int[]  $connectedOwnerIds
     * @return array<string, mixed>
     */
    private function evaluateCandidate(
        HouseholdMembership $member,
        Responsibility $responsibility,
        array $window,
        Collection $overlappingAvailabilities,
        Collection $ownedResponsibilities,
        array $connectedOwnerIds,
        int $maxTaskCount,
        int $maxMinutes,
        int $memberMinutes,
    ): array {
        $reasons = [];
        $caveats = [];
        $excludedReasons = [];

        $isCurrentOwner = $member->id === $responsibility->owner_membership_id;
        $isBackup = $member->id === $responsibility->backup_membership_id;
        $isConnectedOwner = in_array($member->id, $connectedOwnerIds, true);
        $hasFullRoleEligibility = in_array($member->role, ['owner', 'adult_member'], true);

        $classification = 'feasible';

        // Hard exclusion 1: Current owner
        if ($isCurrentOwner) {
            $classification = 'infeasible';
            $excludedReasons[] = 'Currently owns this responsibility (cannot transfer to self).';
        }

        // Hard exclusion 2: Role eligibility for critical responsibilities
        if (! $hasFullRoleEligibility && $responsibility->priority === 'critical') {
            $classification = 'infeasible';
            $excludedReasons[] = "Critical responsibilities require an owner or adult member (current role: {$this->formatRole($member->role)}).";
        } elseif (! $hasFullRoleEligibility && $classification !== 'infeasible') {
            $classification = 'conditional';
            $caveats[] = "Role is {$this->formatRole($member->role)}; confirm whether full ownership is appropriate for this responsibility.";
        }

        // 3. Availability check (half-open interval [start, end))
        $availabilityState = 'unknown';
        $availabilityScore = null;

        if ($window['start'] === null || $window['end'] === null) {
            $availabilityState = 'unscheduled';
            if ($classification === 'feasible') {
                $classification = 'conditional';
            }
            $caveats[] = 'This responsibility has no scheduled window, so availability overlap cannot be verified automatically.';
        } elseif ($overlappingAvailabilities->isEmpty()) {
            $availabilityState = 'unknown';
            if ($classification === 'feasible') {
                $classification = 'conditional';
            }
            $caveats[] = 'No availability window recorded for this time period (treated as unknown, not available).';
        } else {
            $hasUnavailable = $overlappingAvailabilities->contains(fn (Availability $a) => $a->status === 'unavailable');
            $hasLimited = $overlappingAvailabilities->contains(fn (Availability $a) => $a->status === 'limited');
            $coversFullWindow = $this->coversFullWindow(
                $overlappingAvailabilities->filter(fn (Availability $a) => $a->status === 'available'),
                $window['start'],
                $window['end'],
            );

            if ($hasUnavailable) {
                $availabilityState = 'unavailable';
                $classification = 'infeasible';
                $excludedReasons[] = 'Marked unavailable during the required time window.';
                $availabilityScore = 0.0;
            } elseif ($hasLimited) {
                $availabilityState = 'limited';
                if ($classification === 'feasible') {
                    $classification = 'conditional';
                }
                $minCapacity = $overlappingAvailabilities
                    ->where('status', 'limited')
                    ->pluck('capacity_percentage')
                    ->filter(fn ($v) => $v !== null)
                    ->min();
                $capacityText = $minCapacity !== null ? " ({$minCapacity}% capacity)" : '';
                $caveats[] = "Marked as limited capacity{$capacityText} during this window; explicit confirmation is needed.";
                $availabilityScore = $minCapacity !== null ? max(0.1, min(0.85, ((int) $minCapacity) / 100)) : 0.5;
            } elseif ($coversFullWindow) {
                $availabilityState = 'available';
                $availabilityScore = 1.0;
                $reasons[] = 'Recorded as available across the full required time window.';
            } else {
                $availabilityState = 'partial';
                if ($classification === 'feasible') {
                    $classification = 'conditional';
                }
                $caveats[] = 'Recorded availability only covers part of the required time window; confirm the remaining time.';
                $availabilityScore = 0.6;
            }
        }

        // 4. Existing commitment overlap check
        $conflictingTasks = [];
        $committedMinutesInWindow = 0;

        if ($window['start'] !== null && $window['end'] !== null) {
            foreach ($ownedResponsibilities as $owned) {
                $ownedInterval = RippleImpactService::resolveResponsibilityInterval($owned);
                if ($ownedInterval === null) {
                    continue;
                }

                if (RippleImpactService::intervalsOverlap($ownedInterval[0], $ownedInterval[1], $window['start'], $window['end'])) {
                    $conflictingTasks[] = [
                        'id' => $owned->id,
                        'title' => $owned->title,
                        'estimated_duration_minutes' => $owned->estimated_duration_minutes,
                    ];
                    if ($owned->estimated_duration_minutes !== null) {
                        $committedMinutesInWindow += (int) $owned->estimated_duration_minutes;
                    }
                }
            }
        }

        // 5. Capacity fit (only when window duration & task duration are known)
        $capacityScore = null;
        if (count($conflictingTasks) > 0) {
            $count = count($conflictingTasks);
            $caveats[] = "Has {$count} overlapping ".($count === 1 ? 'responsibility' : 'responsibilities').' in this window.';
            if ($classification === 'feasible') {
                $classification = 'conditional';
            }
        }

        $requiredMinutes = $responsibility->estimated_duration_minutes;
        if ($window['duration_minutes'] !== null && $requiredMinutes !== null) {
            $remaining = $window['duration_minutes'] - $committedMinutesInWindow;
            if ($remaining >= $requiredMinutes) {
                $capacityScore = min(1.0, max(0.2, ($remaining - $requiredMinutes) / max(1, $window['duration_minutes']) + 0.5));
                if (count($conflictingTasks) === 0) {
                    $reasons[] = "Window ({$window['duration_minutes']} min) accommodates this task ({$requiredMinutes} min) with no overlapping commitments.";
                }
            } else {
                $capacityScore = max(0.0, $remaining / max(1, $requiredMinutes));
                if ($classification === 'feasible') {
                    $classification = 'conditional';
                }
                $caveats[] = "Estimated time remaining in window ({$remaining} min) is less than task estimate ({$requiredMinutes} min).";
            }
        } elseif ($requiredMinutes === null) {
            $caveats[] = 'Task duration estimate is missing, so exact remaining capacity cannot be calculated.';
        }

        // 6. Workload balance (active count + known estimated minutes)
        $activeCount = $ownedResponsibilities->count();
        $missingDurationCount = $ownedResponsibilities->whereNull('estimated_duration_minutes')->count();
        $workloadScore = 1.0 - min(1.0, (0.6 * ($activeCount / $maxTaskCount)) + (0.4 * ($memberMinutes / $maxMinutes)));

        if ($activeCount === 0) {
            $reasons[] = 'Currently carries no other active or planned responsibilities.';
        } else {
            $reasons[] = "Currently owns {$activeCount} active/planned ".($activeCount === 1 ? 'responsibility' : 'responsibilities')
                .($memberMinutes > 0 ? " (~{$memberMinutes} min estimated)." : '.');
        }
        if ($missingDurationCount > 0) {
            $caveats[] = "{$missingDurationCount} of this member's assigned ".($missingDurationCount === 1 ? 'task lacks' : 'tasks lack').' a duration estimate.';
        }

        // 7. Continuity fit (backup designation or connected dependency ownership)
        $continuityScore = 0.25;
        if ($isBackup) {
            $continuityScore = 1.0;
            $reasons[] = 'Already designated as the backup member for this responsibility.';
        } elseif ($isConnectedOwner) {
            $continuityScore = 0.75;
            $reasons[] = 'Already owns a connected upstream or downstream responsibility, helping preserve context.';
        }

        // 8. Role fit
        $roleScore = $hasFullRoleEligibility ? 1.0 : 0.45;
        if ($hasFullRoleEligibility && ! $isCurrentOwner) {
            $reasons[] = "Eligible role ({$this->formatRole($member->role)}) for full responsibility ownership.";
        }

        // Compute renormalized heuristic score across KNOWN dimensions only
        $dimensions = [
            'availability_fit' => [
                'label' => 'Availability fit',
                'weight' => self::WEIGHTS['availability_fit'],
                'value' => $availabilityScore,
                'explanation' => $this->explainAvailabilityDimension($availabilityState),
            ],
            'capacity_fit' => [
                'label' => 'Capacity fit',
                'weight' => self::WEIGHTS['capacity_fit'],
                'value' => $capacityScore,
                'explanation' => $capacityScore === null
                    ? 'Unknown — duration or time window is missing.'
                    : 'Estimated from window length minus known overlapping task durations.',
            ],
            'workload_balance' => [
                'label' => 'Current workload balance',
                'weight' => self::WEIGHTS['workload_balance'],
                'value' => round($workloadScore, 3),
                'explanation' => "Based on {$activeCount} active/planned responsibilities and {$memberMinutes} estimated minutes.",
            ],
            'continuity_fit' => [
                'label' => 'Context continuity',
                'weight' => self::WEIGHTS['continuity_fit'],
                'value' => $continuityScore,
                'explanation' => $isBackup
                    ? 'Designated backup for this responsibility.'
                    : ($isConnectedOwner ? 'Owns a directly linked dependency.' : 'No direct backup or dependency link recorded.'),
            ],
            'role_fit' => [
                'label' => 'Role eligibility',
                'weight' => self::WEIGHTS['role_fit'],
                'value' => $roleScore,
                'explanation' => $hasFullRoleEligibility
                    ? "Household role ({$this->formatRole($member->role)}) permits full ownership."
                    : "Household role ({$this->formatRole($member->role)}) requires extra review before transfer.",
            ],
        ];

        $knownWeightSum = 0.0;
        $weightedSum = 0.0;
        foreach ($dimensions as $dim) {
            if ($dim['value'] !== null) {
                $knownWeightSum += $dim['weight'];
                $weightedSum += $dim['weight'] * $dim['value'];
            }
        }

        $score = ($classification !== 'infeasible' && $knownWeightSum > 0)
            ? round(($weightedSum / $knownWeightSum) * 100, 1)
            : null;
        $dataCoveragePercent = (int) round($knownWeightSum * 100);

        return [
            'membership_id' => $member->id,
            'user_id' => $member->user_id,
            'name' => $member->user?->name ?? 'Household member',
            'role' => $member->role,
            'classification' => $classification,
            'availability_state' => $availabilityState,
            'is_backup' => $isBackup,
            'is_connected_owner' => $isConnectedOwner,
            'active_responsibilities_count' => $activeCount,
            'estimated_minutes_committed' => $memberMinutes,
            'conflicting_tasks' => $conflictingTasks,
            'score' => $score,
            'rank' => null,
            'data_coverage_percent' => $dataCoveragePercent,
            'reasons' => $reasons,
            'caveats' => $caveats,
            'excluded_reasons' => $excludedReasons,
            'score_breakdown' => array_values($dimensions),
            'requires_consent' => true,
        ];
    }

    /**
     * Resolve the simulation window in UTC from overrides or the responsibility itself.
     *
     * @return array{start: CarbonInterface|null, end: CarbonInterface|null, duration_minutes: int|null, source: string}
     */
    private function resolveWindow(
        Responsibility $responsibility,
        ?string $overrideStart,
        ?string $overrideEnd,
    ): array {
        if ($overrideStart && $overrideEnd) {
            $start = CarbonImmutable::parse($overrideStart)->utc();
            $end = CarbonImmutable::parse($overrideEnd)->utc();
            if ($end->gt($start)) {
                return [
                    'start' => $start,
                    'end' => $end,
                    'duration_minutes' => (int) $start->diffInMinutes($end),
                    'source' => 'override',
                ];
            }
        }

        $interval = RippleImpactService::resolveResponsibilityInterval($responsibility);
        if ($interval === null) {
            return [
                'start' => null,
                'end' => null,
                'duration_minutes' => null,
                'source' => 'unscheduled',
            ];
        }

        $source = ($responsibility->scheduled_start_at && $responsibility->due_at)
            ? 'scheduled'
            : 'due_derived';

        return [
            'start' => $interval[0],
            'end' => $interval[1],
            'duration_minutes' => (int) $interval[0]->diffInMinutes($interval[1]),
            'source' => $source,
        ];
    }

    /**
     * Check whether merged "available" windows cover the entire [start, end) interval.
     *
     * @param  Collection<int, Availability>  $availableWindows
     */
    private function coversFullWindow(
        Collection $availableWindows,
        CarbonInterface $windowStart,
        CarbonInterface $windowEnd,
    ): bool {
        if ($availableWindows->isEmpty()) {
            return false;
        }

        $sorted = $availableWindows->sortBy(fn (Availability $a) => $a->starts_at->getTimestamp())->values();
        $cursor = $windowStart->copy();

        foreach ($sorted as $interval) {
            if ($interval->starts_at->gt($cursor)) {
                return false;
            }
            if ($interval->ends_at->gt($cursor)) {
                $cursor = $interval->ends_at->copy();
            }
            if ($cursor->gte($windowEnd)) {
                return true;
            }
        }

        return $cursor->gte($windowEnd);
    }

    /**
     * @return int[]
     */
    private function loadConnectedOwnerMembershipIds(Household $household, Responsibility $responsibility): array
    {
        $deps = ResponsibilityDependency::forHousehold($household->id)
            ->confirmed()
            ->where(function ($q) use ($responsibility) {
                $q->where('source_responsibility_id', $responsibility->id)
                    ->orWhere('dependent_responsibility_id', $responsibility->id);
            })
            ->with([
                'sourceResponsibility:id,owner_membership_id',
                'dependentResponsibility:id,owner_membership_id',
            ])
            ->get();

        $ids = [];
        foreach ($deps as $dep) {
            if ($dep->source_responsibility_id !== $responsibility->id && $dep->sourceResponsibility?->owner_membership_id) {
                $ids[] = (int) $dep->sourceResponsibility->owner_membership_id;
            }
            if ($dep->dependent_responsibility_id !== $responsibility->id && $dep->dependentResponsibility?->owner_membership_id) {
                $ids[] = (int) $dep->dependentResponsibility->owner_membership_id;
            }
        }

        return array_values(array_unique($ids));
    }

    private function explainAvailabilityDimension(string $state): string
    {
        return match ($state) {
            'available' => 'Recorded available for the full window.',
            'partial' => 'Recorded available for only part of the window.',
            'limited' => 'Recorded limited capacity during this window.',
            'unavailable' => 'Recorded unavailable during this window.',
            'unscheduled' => 'Unknown — responsibility has no scheduled window.',
            default => 'Unknown — no availability recorded for this window.',
        };
    }

    private function formatRole(string $role): string
    {
        return match ($role) {
            'owner' => 'Owner',
            'adult_member' => 'Adult member',
            'young_member' => 'Young member',
            'trusted_helper' => 'Trusted helper',
            default => $role,
        };
    }

    private function computeSnapshotHash(
        Responsibility $responsibility,
        Collection $downstreamNodes,
        Collection $memberships,
        Collection $availabilities,
        array $window,
    ): string {
        $payload = [
            'r_id' => $responsibility->id,
            'r_owner' => $responsibility->owner_membership_id,
            'r_backup' => $responsibility->backup_membership_id,
            'r_status' => $responsibility->status,
            'r_updated' => $responsibility->updated_at?->toIso8601String(),
            'w_start' => $window['start']?->toIso8601String(),
            'w_end' => $window['end']?->toIso8601String(),
            'downstream' => $downstreamNodes->pluck('id')->sort()->values()->all(),
            'members' => $memberships->pluck('id')->sort()->values()->all(),
            'avail' => $availabilities->map(fn ($a) => [$a->id, $a->status, $a->updated_at?->toIso8601String()])->sort()->values()->all(),
        ];

        return hash('sha256', json_encode($payload));
    }
}

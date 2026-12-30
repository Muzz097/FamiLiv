<?php

namespace App\Services\Ripple;

use App\Models\Household;
use App\Models\HouseholdMembership;
use App\Models\Responsibility;
use App\Models\ResponsibilityDependency;
use Carbon\CarbonInterface;
use Illuminate\Support\Collection;

/**
 * RippleImpactService — Deterministic dependency graph traversal.
 *
 * Analyzes responsibility dependencies within a single household.
 * Uses BFS to propagate impact through confirmed dependencies only.
 * Classifies nodes as direct or downstream impacted.
 */
class RippleImpactService
{
    private const DEFAULT_MAX_DEPTH = 50;

    private const DEFAULT_MAX_NODES = 1000;

    /**
     * Analyze impact propagation through a household's dependency graph.
     *
     * @param  array{directNodes: int[], maxDepth?: int, maxNodes?: int}  $options
     * @return array{nodes: array, edges: array, stats: array}
     */
    public function analyzeImpact(Household $household, array $options = []): array
    {
        $directNodes = $options['directNodes'] ?? [];
        $maxDepth = $options['maxDepth'] ?? self::DEFAULT_MAX_DEPTH;
        $maxNodes = $options['maxNodes'] ?? self::DEFAULT_MAX_NODES;

        // Load all confirmed dependencies for the household once.
        $confirmedDeps = ResponsibilityDependency::forHousehold($household->id)
            ->confirmed()
            ->get(['source_responsibility_id', 'dependent_responsibility_id', 'relation_type']);

        // Build adjacency list: source → [dependents]
        $adjacency = $this->buildAdjacency($confirmedDeps);

        // BFS from direct nodes
        $visited = [];
        $impactClassification = [];
        $predecessors = []; // For explaining why each node is affected
        $queue = [];

        // Initialize with direct impact nodes (only those in this household)
        $householdResponsibilityIds = $household->responsibilities()->pluck('id')->toArray();
        foreach ($directNodes as $nodeId) {
            if (in_array($nodeId, $householdResponsibilityIds) && ! isset($visited[$nodeId])) {
                $visited[$nodeId] = 0; // depth 0
                $impactClassification[$nodeId] = 'direct';
                $predecessors[$nodeId] = null;
                $queue[] = ['id' => $nodeId, 'depth' => 0];
            }
        }

        // BFS traversal
        $truncated = false;
        while (! empty($queue)) {
            $current = array_shift($queue);
            $currentId = $current['id'];
            $currentDepth = $current['depth'];

            // Check depth limit
            if ($currentDepth >= $maxDepth) {
                $truncated = true;

                continue;
            }

            // Process outgoing confirmed edges
            if (isset($adjacency[$currentId])) {
                foreach ($adjacency[$currentId] as $dependentId) {
                    if (! isset($visited[$dependentId])) {
                        // Check node limit before adding
                        if (count($visited) >= $maxNodes) {
                            $truncated = true;
                            break 2;
                        }

                        $visited[$dependentId] = $currentDepth + 1;
                        $impactClassification[$dependentId] = 'downstream';
                        $predecessors[$dependentId] = $currentId;
                        $queue[] = ['id' => $dependentId, 'depth' => $currentDepth + 1];
                    }
                }
            }
        }

        // Build response
        $nodes = [];
        $edges = [];
        $edgeSet = [];

        // Load all responsibilities in graph once
        $responsibilityIds = array_keys($visited);
        $responsibilities = Responsibility::whereIn('id', $responsibilityIds)
            ->with('owner.user:id,name', 'backup.user:id,name')
            ->get()
            ->keyBy('id');

        foreach ($visited as $nodeId => $depth) {
            $responsibility = $responsibilities->get($nodeId);
            if (! $responsibility) {
                continue;
            }

            $nodes[] = [
                'id' => (int) $nodeId,
                'title' => $responsibility->title,
                'status' => $responsibility->status,
                'owner' => $responsibility->owner ? [
                    'name' => $responsibility->owner->user?->name,
                ] : null,
                'backup' => $responsibility->backup ? [
                    'name' => $responsibility->backup->user?->name,
                ] : null,
                'impactClass' => $impactClassification[$nodeId] ?? 'unknown',
                'depth' => $depth,
                'predecessor' => $predecessors[$nodeId] ?? null,
            ];
        }

        // Collect edges from confirmed dependencies where both nodes are visited
        foreach ($confirmedDeps as $dep) {
            $sourceId = (int) $dep->source_responsibility_id;
            $dependentId = (int) $dep->dependent_responsibility_id;

            if (isset($visited[$sourceId]) && isset($visited[$dependentId])) {
                $edgeKey = "$sourceId->$dependentId";
                if (! isset($edgeSet[$edgeKey])) {
                    $edgeSet[$edgeKey] = true;
                    $edges[] = [
                        'source' => $sourceId,
                        'target' => $dependentId,
                        'type' => $dep->relation_type ?? 'must_complete_first',
                    ];
                }
            }
        }

        // Sort for deterministic output
        usort($nodes, fn ($a, $b) => $a['id'] <=> $b['id']);
        usort($edges, fn ($a, $b) => $a['source'] <=> $b['source'] ?: $a['target'] <=> $b['target']);

        return [
            'nodes' => $nodes,
            'edges' => $edges,
            'stats' => [
                'directCount' => count(array_filter($impactClassification, fn ($c) => $c === 'direct')),
                'downstreamCount' => count(array_filter($impactClassification, fn ($c) => $c === 'downstream')),
                'totalNodes' => count($visited),
                'totalEdges' => count($edges),
                'maxDepth' => empty($visited) ? 0 : max($visited),
                'truncated' => $truncated,
            ],
        ];
    }

    /**
     * Build an adjacency list from dependencies.
     *
     * @return array source_id => [dependent_ids]
     */
    private function buildAdjacency(Collection $dependencies): array
    {
        $adjacency = [];

        foreach ($dependencies as $dep) {
            $sourceId = (int) $dep->source_responsibility_id;
            $dependentId = (int) $dep->dependent_responsibility_id;

            if (! isset($adjacency[$sourceId])) {
                $adjacency[$sourceId] = [];
            }

            $adjacency[$sourceId][] = $dependentId;
        }

        // Sort each adjacency list for deterministic traversal
        foreach ($adjacency as &$list) {
            sort($list);
        }

        return $adjacency;
    }

    /**
     * Half-open interval overlap check: [startA, endA) overlaps [startB, endB).
     */
    public static function intervalsOverlap(
        CarbonInterface $startA,
        CarbonInterface $endA,
        CarbonInterface $startB,
        CarbonInterface $endB,
    ): bool {
        return $startA->lt($endB) && $startB->lt($endA);
    }

    /**
     * Identify directly impacted active/planned responsibilities for a member.
     *
     * When an unavailable window is supplied, only responsibilities whose
     * scheduled interval overlaps that window are marked directly affected;
     * unscheduled items are surfaced separately as requiring review.
     *
     * @return array{directIds: int[], reviewIds: int[]}
     */
    public function resolveDirectImpactForMember(
        Household $household,
        HouseholdMembership $membership,
        ?CarbonInterface $windowStart = null,
        ?CarbonInterface $windowEnd = null,
    ): array {
        $responsibilities = $household->responsibilities()
            ->where('owner_membership_id', $membership->id)
            ->whereIn('status', ['planned', 'active'])
            ->orderBy('id')
            ->get(['id', 'scheduled_start_at', 'due_at', 'estimated_duration_minutes']);

        if ($windowStart === null || $windowEnd === null) {
            return [
                'directIds' => $responsibilities->pluck('id')->map(fn ($id) => (int) $id)->all(),
                'reviewIds' => [],
            ];
        }

        $directIds = [];
        $reviewIds = [];

        foreach ($responsibilities as $responsibility) {
            $interval = self::resolveResponsibilityInterval($responsibility);

            if ($interval === null) {
                $reviewIds[] = (int) $responsibility->id;

                continue;
            }

            if (self::intervalsOverlap($interval[0], $interval[1], $windowStart, $windowEnd)) {
                $directIds[] = (int) $responsibility->id;
            }
        }

        return [
            'directIds' => $directIds,
            'reviewIds' => $reviewIds,
        ];
    }

    /**
     * Resolve a responsibility's half-open interval [start, end) or null when unscheduled.
     *
     * @return array{0: CarbonInterface, 1: CarbonInterface}|null
     */
    public static function resolveResponsibilityInterval(Responsibility $responsibility): ?array
    {
        if ($responsibility->scheduled_start_at && $responsibility->due_at) {
            if ($responsibility->due_at->gt($responsibility->scheduled_start_at)) {
                return [$responsibility->scheduled_start_at, $responsibility->due_at];
            }

            $minutes = max(1, (int) ($responsibility->estimated_duration_minutes ?? 30));

            return [$responsibility->scheduled_start_at, $responsibility->scheduled_start_at->copy()->addMinutes($minutes)];
        }

        if ($responsibility->scheduled_start_at) {
            $minutes = max(1, (int) ($responsibility->estimated_duration_minutes ?? 30));

            return [$responsibility->scheduled_start_at, $responsibility->scheduled_start_at->copy()->addMinutes($minutes)];
        }

        if ($responsibility->due_at) {
            $minutes = max(1, (int) ($responsibility->estimated_duration_minutes ?? 30));

            return [$responsibility->due_at->copy()->subMinutes($minutes), $responsibility->due_at];
        }

        return null;
    }

    /**
     * Build the full household dependency map for visualization, separating
     * confirmed propagation paths from unconfirmed display-only metadata.
     *
     * @param  int[]  $directNodes
     * @param  int[]  $reviewNodes
     * @param  array<int, array<string, mixed>>  $impactNodes
     * @return array{nodes: array, edges: array, confirmedEdgeCount: int, unconfirmedEdgeCount: int, truncated: bool}
     */
    public function buildDisplayGraph(
        Household $household,
        array $impactNodes,
        array $reviewNodes = [],
        int $maxNodes = 1000,
    ): array {
        $impactById = collect($impactNodes)->keyBy('id');
        $reviewSet = array_flip($reviewNodes);

        $totalResponsibilities = $household->responsibilities()->count();
        $truncated = $totalResponsibilities > $maxNodes;

        $responsibilities = $household->responsibilities()
            ->with(['owner.user:id,name', 'backup.user:id,name'])
            ->orderBy('id')
            ->limit($maxNodes)
            ->get();

        $responsibilityMap = $responsibilities->keyBy('id');

        $allDeps = ResponsibilityDependency::forHousehold($household->id)
            ->orderBy('source_responsibility_id')
            ->orderBy('dependent_responsibility_id')
            ->get([
                'id',
                'source_responsibility_id',
                'dependent_responsibility_id',
                'relation_type',
                'explanation',
                'confirmed_at',
            ]);

        $confirmedEdgeMap = [];
        $edges = [];
        $confirmedEdgeCount = 0;
        $unconfirmedEdgeCount = 0;

        foreach ($allDeps as $dep) {
            $sourceId = (int) $dep->source_responsibility_id;
            $targetId = (int) $dep->dependent_responsibility_id;

            if (! $responsibilityMap->has($sourceId) || ! $responsibilityMap->has($targetId)) {
                continue;
            }

            $isConfirmed = $dep->confirmed_at !== null;
            $isActivePath = false;

            if ($isConfirmed) {
                $confirmedEdgeCount++;
                $confirmedEdgeMap["{$sourceId}->{$targetId}"] = $dep;
                $isActivePath = $impactById->has($sourceId) && $impactById->has($targetId);
            } else {
                $unconfirmedEdgeCount++;
            }

            $edges[] = [
                'id' => (int) $dep->id,
                'source' => $sourceId,
                'target' => $targetId,
                'type' => $dep->relation_type ?? 'must_complete_first',
                'explanation' => $dep->explanation,
                'confirmed' => $isConfirmed,
                'activePath' => $isActivePath,
            ];
        }

        // Map incoming confirmed dependency explanation for predecessor lookup
        $incomingConfirmedByPair = [];
        foreach ($confirmedEdgeMap as $key => $dep) {
            $incomingConfirmedByPair[$key] = [
                'type' => $dep->relation_type ?? 'must_complete_first',
                'explanation' => $dep->explanation,
            ];
        }

        $nodes = $responsibilities->map(function (Responsibility $resp) use ($impactById, $reviewSet, $responsibilityMap, $incomingConfirmedByPair) {
            $impact = $impactById->get($resp->id);
            $predecessorId = $impact['predecessor'] ?? null;
            $predecessor = $predecessorId ? $responsibilityMap->get($predecessorId) : null;
            $edgeMeta = $predecessorId ? ($incomingConfirmedByPair["{$predecessorId}->{$resp->id}"] ?? null) : null;

            $impactClass = $impact['impactClass']
                ?? (isset($reviewSet[$resp->id]) ? 'needs_review' : 'unaffected');

            $isImpacted = in_array($impactClass, ['direct', 'downstream'], true);
            $hasBackup = $resp->backup_membership_id !== null;

            if ($impactClass === 'direct') {
                $impactReason = 'Directly selected as the disruption source.';
            } elseif ($impactClass === 'downstream' && $predecessor) {
                $relationText = str_replace('_', ' ', $edgeMeta['type'] ?? 'must complete first');
                $impactReason = "Potentially affected because it depends on \"{$predecessor->title}\" ({$relationText}).";
                if (! empty($edgeMeta['explanation'])) {
                    $impactReason .= " {$edgeMeta['explanation']}";
                }
            } elseif ($impactClass === 'needs_review') {
                $impactReason = 'No schedule window is recorded, so overlap with the disruption cannot be confirmed automatically. Please review manually.';
            } else {
                $impactReason = null;
            }

            return [
                'id' => (int) $resp->id,
                'title' => $resp->title,
                'status' => $resp->status,
                'priority' => $resp->priority,
                'category' => $resp->category,
                'scheduled_start_at' => $resp->scheduled_start_at?->toIso8601String(),
                'due_at' => $resp->due_at?->toIso8601String(),
                'estimated_duration_minutes' => $resp->estimated_duration_minutes,
                'owner' => $resp->owner ? [
                    'id' => $resp->owner->id,
                    'name' => $resp->owner->user?->name,
                ] : null,
                'backup' => $resp->backup ? [
                    'id' => $resp->backup->id,
                    'name' => $resp->backup->user?->name,
                ] : null,
                'impactClass' => $impactClass,
                'depth' => $impact['depth'] ?? null,
                'predecessor' => $predecessorId,
                'predecessorTitle' => $predecessor?->title,
                'impactReason' => $impactReason,
                'atRisk' => $isImpacted && ! $hasBackup,
            ];
        })->values()->all();

        return [
            'nodes' => $nodes,
            'edges' => $edges,
            'confirmedEdgeCount' => $confirmedEdgeCount,
            'unconfirmedEdgeCount' => $unconfirmedEdgeCount,
            'truncated' => $truncated,
        ];
    }
}

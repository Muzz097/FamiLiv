<?php

namespace App\Services\Ripple;

use App\Models\Household;
use App\Models\Responsibility;
use App\Models\ResponsibilityDependency;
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
}

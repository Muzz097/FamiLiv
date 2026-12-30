import type { RippleDisplayEdge, RippleDisplayNode } from './types';

export interface PositionedNode {
    node: RippleDisplayNode;
    x: number;
    y: number;
}

const COLUMN_WIDTH = 310;
const ROW_HEIGHT = 148;

/**
 * Deterministic topological left-to-right layout for a DAG.
 * Columns represent longest-path distance from root nodes (source → dependent).
 * Never mutates domain relationships; purely presentational positioning.
 */
export function computeDeterministicLayout(
    nodes: RippleDisplayNode[],
    edges: RippleDisplayEdge[],
): PositionedNode[] {
    if (nodes.length === 0) {
        return [];
    }

    const nodeIds = new Set(nodes.map((n) => n.id));
    const inDegree = new Map<number, number>();
    const outgoing = new Map<number, number[]>();
    const rank = new Map<number, number>();

    for (const n of nodes) {
        inDegree.set(n.id, 0);
        outgoing.set(n.id, []);
        rank.set(n.id, 0);
    }

    for (const edge of edges) {
        if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target)) {
            continue;
        }
        outgoing.get(edge.source)?.push(edge.target);
        inDegree.set(edge.target, (inDegree.get(edge.target) ?? 0) + 1);
    }

    // Kahn's topological pass for stable DAG column assignment
    const queue: number[] = [];
    for (const n of nodes) {
        if ((inDegree.get(n.id) ?? 0) === 0) {
            queue.push(n.id);
        }
    }
    queue.sort((a, b) => a - b);

    const processed = new Set<number>();
    while (queue.length > 0) {
        const current = queue.shift()!;
        if (processed.has(current)) {
            continue;
        }
        processed.add(current);

        const nextRank = (rank.get(current) ?? 0) + 1;
        const targets = (outgoing.get(current) ?? [])
            .slice()
            .sort((a, b) => a - b);

        for (const target of targets) {
            if ((rank.get(target) ?? 0) < nextRank) {
                rank.set(target, nextRank);
            }
            const remaining = (inDegree.get(target) ?? 1) - 1;
            inDegree.set(target, remaining);
            if (remaining === 0) {
                queue.push(target);
            }
        }
    }

    // Group nodes by column rank
    const columns = new Map<number, RippleDisplayNode[]>();
    for (const n of nodes) {
        const col = rank.get(n.id) ?? 0;
        if (!columns.has(col)) {
            columns.set(col, []);
        }
        columns.get(col)!.push(n);
    }

    // Order each column: impacted first, then deterministic by id
    const impactOrder: Record<string, number> = {
        direct: 0,
        downstream: 1,
        needs_review: 2,
        unaffected: 3,
    };

    const sortedCols = Array.from(columns.keys()).sort((a, b) => a - b);
    const maxColSize = Math.max(
        1,
        ...sortedCols.map((col) => columns.get(col)?.length ?? 0),
    );
    const positioned: PositionedNode[] = [];

    for (const col of sortedCols) {
        const colNodes = (columns.get(col) ?? []).slice().sort((a, b) => {
            const diff =
                (impactOrder[a.impactClass] ?? 9) -
                (impactOrder[b.impactClass] ?? 9);
            return diff !== 0 ? diff : a.id - b.id;
        });

        const totalHeight = colNodes.length * ROW_HEIGHT;
        const maxHeight = maxColSize * ROW_HEIGHT;
        const offsetY = Math.round((maxHeight - totalHeight) / 2);

        colNodes.forEach((node, rowIdx) => {
            positioned.push({
                node,
                x: col * COLUMN_WIDTH + 24,
                y: offsetY + rowIdx * ROW_HEIGHT + 24,
            });
        });
    }

    return positioned;
}

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { priorityLabels, relationTypeLabels } from '@/lib/domain';
import { cn } from '@/lib/utils';
import {
    AlertTriangle,
    ArrowRight,
    Clock3,
    GitBranch,
    ShieldCheck,
    Zap,
} from 'lucide-react';
import type { RippleDisplayEdge, RippleDisplayNode } from './types';

export function RippleListView({
    nodes,
    edges,
    selectedNodeId,
    onSelectNode,
}: {
    nodes: RippleDisplayNode[];
    edges: RippleDisplayEdge[];
    selectedNodeId: number | null;
    onSelectNode: (id: number) => void;
}) {
    const outgoingBySource = new Map<number, RippleDisplayEdge[]>();
    const nodeMap = new Map<number, RippleDisplayNode>();

    for (const n of nodes) {
        nodeMap.set(n.id, n);
    }
    for (const e of edges) {
        if (!outgoingBySource.has(e.source)) {
            outgoingBySource.set(e.source, []);
        }
        outgoingBySource.get(e.source)!.push(e);
    }

    const order: Record<string, number> = {
        direct: 0,
        downstream: 1,
        needs_review: 2,
        unaffected: 3,
    };
    const sortedNodes = nodes.slice().sort((a, b) => {
        const c = (order[a.impactClass] ?? 9) - (order[b.impactClass] ?? 9);
        if (c !== 0) return c;
        const d = (a.depth ?? 99) - (b.depth ?? 99);
        return d !== 0 ? d : a.id - b.id;
    });

    return (
        <div
            role="list"
            aria-label="Structured dependency and impact outline"
            className="space-y-3"
        >
            {sortedNodes.map((node) => {
                const outgoing = outgoingBySource.get(node.id) ?? [];
                const isSelected = selectedNodeId === node.id;

                return (
                    <div
                        role="listitem"
                        key={node.id}
                        className={cn(
                            'bg-surface rounded-2xl border p-4 transition-colors',
                            node.impactClass === 'direct' &&
                                'border-danger/50 bg-danger-soft/25',
                            node.impactClass === 'downstream' &&
                                'border-warm/60 bg-warning-soft/25',
                            node.impactClass === 'needs_review' &&
                                'border-primary/45 border-dashed',
                            node.impactClass === 'unaffected' && 'border-line',
                            isSelected && 'ring-primary ring-2',
                        )}
                    >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    {node.impactClass === 'direct' && (
                                        <Badge tone="danger">
                                            <Zap
                                                className="mr-1 size-3"
                                                aria-hidden="true"
                                            />
                                            Direct impact
                                        </Badge>
                                    )}
                                    {node.impactClass === 'downstream' && (
                                        <Badge tone="warning">
                                            <AlertTriangle
                                                className="mr-1 size-3"
                                                aria-hidden="true"
                                            />
                                            Downstream · Level {node.depth ?? 1}
                                        </Badge>
                                    )}
                                    {node.impactClass === 'needs_review' && (
                                        <Badge tone="info">
                                            <Clock3
                                                className="mr-1 size-3"
                                                aria-hidden="true"
                                            />
                                            Needs manual review
                                        </Badge>
                                    )}
                                    <Badge tone="neutral">
                                        {priorityLabels[node.priority] ??
                                            node.priority}
                                    </Badge>
                                </div>

                                <h3 className="text-ink mt-2 text-base font-semibold">
                                    {node.title}
                                </h3>

                                <div className="text-ink-soft mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                                    <span>
                                        Owner:{' '}
                                        <strong className="text-ink font-medium">
                                            {node.owner?.name ?? 'Unassigned'}
                                        </strong>
                                    </span>
                                    {node.backup?.name ? (
                                        <span className="text-success inline-flex items-center gap-1">
                                            <ShieldCheck
                                                className="size-3.5"
                                                aria-hidden="true"
                                            />
                                            Backup: {node.backup.name}
                                        </span>
                                    ) : (
                                        <span className="text-ink-muted">
                                            No backup assigned
                                        </span>
                                    )}
                                </div>

                                {node.impactReason && (
                                    <p className="text-ink-soft border-line bg-canvas/70 mt-2.5 rounded-xl border px-3 py-2 text-xs leading-relaxed">
                                        {node.impactReason}
                                    </p>
                                )}

                                {outgoing.length > 0 && (
                                    <ul className="mt-3 space-y-1.5">
                                        {outgoing.map((edge) => {
                                            const target = nodeMap.get(
                                                edge.target,
                                            );
                                            return (
                                                <li
                                                    key={edge.id}
                                                    className="text-ink-soft flex flex-wrap items-center gap-1.5 text-xs"
                                                >
                                                    <GitBranch
                                                        className={cn(
                                                            'size-3.5 shrink-0',
                                                            edge.confirmed
                                                                ? 'text-success'
                                                                : 'text-ink-muted',
                                                        )}
                                                        aria-hidden="true"
                                                    />
                                                    <span className="font-mono text-[10px] uppercase">
                                                        {relationTypeLabels[
                                                            edge.type
                                                        ] ?? edge.type}
                                                    </span>
                                                    <ArrowRight
                                                        className="size-3 shrink-0"
                                                        aria-hidden="true"
                                                    />
                                                    <span className="text-ink font-medium">
                                                        {target?.title ??
                                                            `#${edge.target}`}
                                                    </span>
                                                    {!edge.confirmed && (
                                                        <span className="text-ink-muted italic">
                                                            (unconfirmed —
                                                            excluded from
                                                            propagation)
                                                        </span>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}
                            </div>

                            <Button
                                type="button"
                                size="sm"
                                variant={isSelected ? 'default' : 'outline'}
                                onClick={() => onSelectNode(node.id)}
                                className="shrink-0"
                            >
                                {isSelected ? 'Inspecting' : 'Inspect'}
                            </Button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

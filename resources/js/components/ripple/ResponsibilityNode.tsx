import { priorityLabels, responsibilityStatusLabels } from '@/lib/domain';
import { cn } from '@/lib/utils';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { AlertTriangle, Clock3, ShieldCheck, Zap } from 'lucide-react';
import type { RippleDisplayNode } from './types';

export interface RippleFlowNodeData extends Record<string, unknown> {
    item: RippleDisplayNode;
    isSelected: boolean;
}

export function ResponsibilityNode({ data }: NodeProps) {
    const nodeData = data as RippleFlowNodeData;
    const item = nodeData.item;
    const isSelected = Boolean(nodeData.isSelected);

    const isDirect = item.impactClass === 'direct';
    const isDownstream = item.impactClass === 'downstream';
    const isReview = item.impactClass === 'needs_review';

    return (
        <div
            className={cn(
                'bg-surface relative w-[244px] rounded-2xl border p-3.5 text-left transition-all duration-200',
                'shadow-[var(--shadow-panel)]',
                isDirect &&
                    'border-danger ring-danger/25 dark:border-danger bg-surface-strong ring-2',
                isDownstream &&
                    'border-warm ring-warning/20 bg-surface-strong ring-2',
                isReview && 'border-primary/60 border-dashed',
                item.impactClass === 'unaffected' &&
                    'border-line hover:border-line-strong',
                isSelected &&
                    'ring-primary ring-2 ring-offset-2 ring-offset-[var(--color-canvas)]',
            )}
        >
            <Handle
                type="target"
                position={Position.Left}
                className="!bg-line-strong !border-surface !h-2.5 !w-2.5 !border-2"
            />

            {/* Impact indicator pill (color + icon + text) */}
            <div className="mb-2 flex items-center justify-between gap-2">
                {isDirect ? (
                    <span className="bg-danger-soft text-danger inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider uppercase">
                        <Zap className="size-3" aria-hidden="true" />
                        Direct impact
                    </span>
                ) : isDownstream ? (
                    <span className="bg-warning-soft text-warning inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider uppercase">
                        <AlertTriangle className="size-3" aria-hidden="true" />
                        Downstream · L{item.depth ?? 1}
                    </span>
                ) : isReview ? (
                    <span className="bg-primary-soft text-primary-strong dark:text-ink inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider uppercase">
                        <Clock3 className="size-3" aria-hidden="true" />
                        Needs review
                    </span>
                ) : (
                    <span className="bg-canvas text-ink-muted inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider uppercase">
                        {responsibilityStatusLabels[item.status] ?? item.status}
                    </span>
                )}

                {item.atRisk && (
                    <span
                        title="Impacted with no backup assigned"
                        className="text-danger font-mono text-[10px] font-semibold"
                    >
                        No backup
                    </span>
                )}
            </div>

            <p className="text-ink line-clamp-2 text-sm leading-snug font-semibold">
                {item.title}
            </p>

            <div className="text-ink-muted mt-2.5 flex items-center justify-between gap-2 text-[11px]">
                <span className="truncate">
                    Owner:{' '}
                    <span className="text-ink-soft font-medium">
                        {item.owner?.name ?? 'Unassigned'}
                    </span>
                </span>
                <span className="shrink-0 font-mono text-[10px] uppercase">
                    {priorityLabels[item.priority] ?? item.priority}
                </span>
            </div>

            {item.backup?.name && (
                <div className="text-success mt-1 flex items-center gap-1 text-[11px]">
                    <ShieldCheck
                        className="size-3 shrink-0"
                        aria-hidden="true"
                    />
                    <span className="truncate">Backup: {item.backup.name}</span>
                </div>
            )}

            <Handle
                type="source"
                position={Position.Right}
                className="!bg-line-strong !border-surface !h-2.5 !w-2.5 !border-2"
            />
        </div>
    );
}

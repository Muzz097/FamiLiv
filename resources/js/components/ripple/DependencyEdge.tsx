import { relationTypeLabels } from '@/lib/domain';
import {
    BaseEdge,
    EdgeLabelRenderer,
    getSmoothStepPath,
    type EdgeProps,
} from '@xyflow/react';

export interface DependencyFlowEdgeData extends Record<string, unknown> {
    relationType: string;
    confirmed: boolean;
    activePath: boolean;
}

export function DependencyEdge({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    data,
    markerEnd,
}: EdgeProps) {
    const edgeData = data as DependencyFlowEdgeData | undefined;
    const confirmed = edgeData?.confirmed ?? true;
    const activePath = edgeData?.activePath ?? false;
    const relationType = edgeData?.relationType ?? 'must_complete_first';

    const [edgePath, labelX, labelY] = getSmoothStepPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition,
        borderRadius: 14,
    });

    const stroke = activePath
        ? 'var(--color-danger)'
        : confirmed
          ? 'var(--color-forest)'
          : 'var(--color-ink-muted)';

    return (
        <>
            <BaseEdge
                id={id}
                path={edgePath}
                markerEnd={markerEnd}
                style={{
                    stroke,
                    strokeWidth: activePath ? 2.6 : confirmed ? 1.9 : 1.4,
                    strokeDasharray: confirmed ? undefined : '5 5',
                    opacity: confirmed ? 0.92 : 0.55,
                }}
            />
            {(activePath || !confirmed) && (
                <EdgeLabelRenderer>
                    <div
                        style={{
                            position: 'absolute',
                            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
                            pointerEvents: 'none',
                        }}
                        className={
                            activePath
                                ? 'bg-danger-soft text-danger border-danger/35 rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold tracking-wider uppercase'
                                : 'bg-canvas text-ink-muted border-line rounded-full border border-dashed px-2 py-0.5 font-mono text-[9px] font-medium'
                        }
                    >
                        {confirmed
                            ? (relationTypeLabels[relationType] ?? relationType)
                            : 'Unconfirmed'}
                    </div>
                </EdgeLabelRenderer>
            )}
        </>
    );
}

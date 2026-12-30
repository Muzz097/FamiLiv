import { PageHeader } from '@/components/page-header';
import { DependencyEdge } from '@/components/ripple/DependencyEdge';
import { computeDeterministicLayout } from '@/components/ripple/layout';
import { ResponsibilityNode } from '@/components/ripple/ResponsibilityNode';
import { RippleListView } from '@/components/ripple/RippleListView';
import type {
    RippleDisplayNode,
    RippleMapPageProps,
} from '@/components/ripple/types';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import {
    priorityLabels,
    relationTypeLabels,
    responsibilityStatusLabels,
} from '@/lib/domain';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Head, Link, router } from '@inertiajs/react';
import {
    Background,
    Controls,
    MarkerType,
    MiniMap,
    ReactFlow,
    type Edge,
    type Node,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import {
    AlertTriangle,
    ArrowRight,
    GitBranch,
    LayoutList,
    Network,
    Plus,
    ShieldCheck,
    Sparkles,
    UserMinus,
    Zap,
} from 'lucide-react';
import { useMemo, useState } from 'react';

const nodeTypes = {
    responsibility: ResponsibilityNode,
};

const edgeTypes = {
    dependency: DependencyEdge,
};

export default function RippleMap({
    household,
    graph,
    displayGraph,
    focus,
    members,
    can,
}: RippleMapPageProps) {
    const [viewMode, setViewMode] = useState<'graph' | 'list'>('graph');
    const [selectedNodeId, setSelectedNodeId] = useState<number | null>(
        focus.responsibilityId ?? displayGraph.nodes[0]?.id ?? null,
    );

    const nodes = displayGraph.nodes;
    const edges = displayGraph.edges;

    const selectedNode: RippleDisplayNode | null = useMemo(
        () => nodes.find((n) => n.id === selectedNodeId) ?? null,
        [nodes, selectedNodeId],
    );

    const nodeMap = useMemo(() => {
        const map = new Map<number, RippleDisplayNode>();
        for (const n of nodes) {
            map.set(n.id, n);
        }
        return map;
    }, [nodes]);

    const positioned = useMemo(
        () => computeDeterministicLayout(nodes, edges),
        [nodes, edges],
    );

    const flowNodes: Node[] = useMemo(
        () =>
            positioned.map(({ node, x, y }) => ({
                id: String(node.id),
                type: 'responsibility',
                position: { x, y },
                data: {
                    item: node,
                    isSelected: node.id === selectedNodeId,
                },
                draggable: false,
            })),
        [positioned, selectedNodeId],
    );

    const flowEdges: Edge[] = useMemo(
        () =>
            edges.map((edge) => ({
                id: `edge-${edge.id}`,
                source: String(edge.source),
                target: String(edge.target),
                type: 'dependency',
                animated: edge.activePath,
                markerEnd: {
                    type: MarkerType.ArrowClosed,
                    width: 18,
                    height: 18,
                    color: edge.activePath
                        ? '#c44a35'
                        : edge.confirmed
                          ? '#16785f'
                          : '#52616d',
                },
                data: {
                    relationType: edge.type,
                    confirmed: edge.confirmed,
                    activePath: edge.activePath,
                },
            })),
        [edges],
    );

    const selectedIncoming = useMemo(
        () =>
            selectedNodeId
                ? edges.filter((e) => e.target === selectedNodeId)
                : [],
        [edges, selectedNodeId],
    );
    const selectedOutgoing = useMemo(
        () =>
            selectedNodeId
                ? edges.filter((e) => e.source === selectedNodeId)
                : [],
        [edges, selectedNodeId],
    );

    const applyResponsibilityFocus = (value: string) => {
        if (value === 'none') {
            router.get(route('households.ripple-map', household.id));
            return;
        }
        setSelectedNodeId(Number(value));
        router.get(
            route('households.ripple-map', household.id),
            { focus: value },
            { preserveScroll: true },
        );
    };

    const applyMemberSimulation = (value: string) => {
        if (value === 'none') {
            router.get(route('households.ripple-map', household.id));
            return;
        }
        router.get(
            route('households.ripple-map', household.id),
            { member: value },
            { preserveScroll: true },
        );
    };

    const hasImpactActive =
        graph.stats.directCount > 0 || focus.reviewCount > 0;

    return (
        <AuthenticatedLayout household={household}>
            <Head title={`Ripple Map — ${household.name}`} />

            <PageHeader
                eyebrow="Household Continuity Engine"
                title="Ripple Map"
                description="See how confirmed household dependencies connect. Choose a responsibility or simulate a member being unavailable to trace direct and cascading effects."
                actions={
                    <div className="flex flex-wrap gap-2">
                        <Button asChild variant="outline">
                            <Link
                                href={route(
                                    'households.dependencies.index',
                                    household.id,
                                )}
                            >
                                <GitBranch aria-hidden="true" />
                                Manage links
                            </Link>
                        </Button>
                        {can.createDependency && (
                            <Button asChild>
                                <Link
                                    href={route(
                                        'households.dependencies.create',
                                        household.id,
                                    )}
                                >
                                    <Plus aria-hidden="true" />
                                    Add dependency
                                </Link>
                            </Button>
                        )}
                    </div>
                }
            />

            {displayGraph.truncated || graph.stats.truncated ? (
                <div className="mt-5">
                    <Alert tone="warning" title="Graph display bounded">
                        To keep the Ripple Map fast and readable, traversal
                        results were capped at the configured safety limit. Some
                        distant nodes may not be shown.
                    </Alert>
                </div>
            ) : null}

            {/* Empty State: no responsibilities yet */}
            {nodes.length === 0 ? (
                <div className="mt-8">
                    <EmptyState
                        icon={Network}
                        title="No responsibilities to map yet"
                        description="Create household responsibilities and link confirmed dependencies between them. The Ripple Map only visualizes relationships your family explicitly records."
                        action={
                            can.createResponsibility ? (
                                <Button asChild>
                                    <Link
                                        href={route(
                                            'households.responsibilities.create',
                                            household.id,
                                        )}
                                    >
                                        <Plus aria-hidden="true" />
                                        Add responsibility
                                    </Link>
                                </Button>
                            ) : undefined
                        }
                    />
                </div>
            ) : (
                <div className="mt-6 space-y-5">
                    {/* Controls Toolbar */}
                    <section
                        aria-label="Ripple Map simulation controls"
                        className="border-line bg-surface rounded-2xl border p-4"
                    >
                        <div className="grid gap-4 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="ripple-focus-select"
                                    className="text-ink-muted block font-mono text-[11px] font-medium tracking-[0.12em] uppercase"
                                >
                                    Inspect responsibility impact
                                </label>
                                <Select
                                    value={
                                        focus.responsibilityId
                                            ? String(focus.responsibilityId)
                                            : 'none'
                                    }
                                    onValueChange={applyResponsibilityFocus}
                                >
                                    <SelectTrigger id="ripple-focus-select">
                                        <SelectValue placeholder="Choose a responsibility..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">
                                            Show full household map
                                        </SelectItem>
                                        {nodes.map((node) => (
                                            <SelectItem
                                                key={node.id}
                                                value={String(node.id)}
                                            >
                                                {node.title}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <label
                                    htmlFor="ripple-member-select"
                                    className="text-ink-muted block font-mono text-[11px] font-medium tracking-[0.12em] uppercase"
                                >
                                    What if a member is unavailable?
                                </label>
                                <Select
                                    value={
                                        focus.memberId
                                            ? String(focus.memberId)
                                            : 'none'
                                    }
                                    onValueChange={applyMemberSimulation}
                                >
                                    <SelectTrigger id="ripple-member-select">
                                        <SelectValue placeholder="Select a member to simulate..." />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">
                                            No member simulation
                                        </SelectItem>
                                        {members.map((member) => (
                                            <SelectItem
                                                key={member.id}
                                                value={String(member.id)}
                                            >
                                                {member.name}
                                                {member.current_status ===
                                                'unavailable'
                                                    ? ' (unavailable now)'
                                                    : member.current_status ===
                                                        'limited'
                                                      ? ' (limited now)'
                                                      : ''}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Accessible Graph / List Toggle (desktop & tablet) */}
                            <div
                                role="group"
                                aria-label="View mode"
                                className="border-line bg-canvas hidden items-center rounded-xl border p-1 md:inline-flex"
                            >
                                <button
                                    type="button"
                                    onClick={() => setViewMode('graph')}
                                    aria-pressed={viewMode === 'graph'}
                                    className={cn(
                                        'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                                        viewMode === 'graph'
                                            ? 'bg-surface text-ink shadow-xs'
                                            : 'text-ink-muted hover:text-ink',
                                    )}
                                >
                                    <Network
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                    Graph
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setViewMode('list')}
                                    aria-pressed={viewMode === 'list'}
                                    className={cn(
                                        'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors',
                                        viewMode === 'list'
                                            ? 'bg-surface text-ink shadow-xs'
                                            : 'text-ink-muted hover:text-ink',
                                    )}
                                >
                                    <LayoutList
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                    List
                                </button>
                            </div>
                        </div>

                        {/* Live Stats & Legend Row */}
                        <div className="border-line mt-4 flex flex-wrap items-center justify-between gap-3 border-t pt-3.5 text-xs">
                            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
                                <span className="text-ink-muted inline-flex items-center gap-1.5">
                                    <span
                                        className="bg-danger size-2.5 rounded-full"
                                        aria-hidden="true"
                                    />
                                    Direct:{' '}
                                    <strong className="text-ink font-mono">
                                        {graph.stats.directCount}
                                    </strong>
                                </span>
                                <span className="text-ink-muted inline-flex items-center gap-1.5">
                                    <span
                                        className="bg-warm size-2.5 rounded-full"
                                        aria-hidden="true"
                                    />
                                    Downstream:{' '}
                                    <strong className="text-ink font-mono">
                                        {graph.stats.downstreamCount}
                                    </strong>
                                </span>
                                <span className="text-ink-muted inline-flex items-center gap-1.5">
                                    <span
                                        className="bg-success size-2.5 rounded-full"
                                        aria-hidden="true"
                                    />
                                    Confirmed links:{' '}
                                    <strong className="text-ink font-mono">
                                        {displayGraph.confirmedEdgeCount}
                                    </strong>
                                </span>
                                {displayGraph.unconfirmedEdgeCount > 0 && (
                                    <span className="text-ink-muted inline-flex items-center gap-1.5">
                                        <span
                                            className="border-ink-muted size-2.5 rounded-full border border-dashed"
                                            aria-hidden="true"
                                        />
                                        Unconfirmed (excluded):{' '}
                                        <strong className="text-ink font-mono">
                                            {displayGraph.unconfirmedEdgeCount}
                                        </strong>
                                    </span>
                                )}
                            </div>

                            <span className="text-ink-muted font-mono text-[11px]">
                                Arrow A → B means B depends on A
                            </span>
                        </div>
                    </section>

                    {focus.mode === 'member' && focus.memberName && (
                        <Alert
                            tone="info"
                            title={`Simulating: ${focus.memberName} unavailable`}
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span>
                                    Showing{' '}
                                    <strong>{graph.stats.directCount}</strong>{' '}
                                    directly affected and{' '}
                                    <strong>
                                        {graph.stats.downstreamCount}
                                    </strong>{' '}
                                    potentially affected downstream{' '}
                                    {graph.stats.downstreamCount === 1
                                        ? 'responsibility'
                                        : 'responsibilities'}
                                    {focus.reviewCount > 0
                                        ? ` · ${focus.reviewCount} unscheduled item(s) marked for manual review.`
                                        : '.'}
                                </span>
                                <button
                                    type="button"
                                    onClick={() =>
                                        applyMemberSimulation('none')
                                    }
                                    className="text-primary hover:text-primary-strong inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-2"
                                >
                                    <UserMinus
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                    Clear simulation
                                </button>
                            </div>
                        </Alert>
                    )}

                    {/* Main Split Workspace: Graph / List + Inspector */}
                    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
                        {/* Desktop/Tablet Graph Canvas */}
                        <div className="min-w-0">
                            {displayGraph.confirmedEdgeCount === 0 &&
                                displayGraph.unconfirmedEdgeCount === 0 && (
                                    <div className="mb-4">
                                        <Alert
                                            tone="info"
                                            title="No dependency links yet"
                                        >
                                            All responsibilities are currently
                                            independent. Add and confirm a
                                            dependency link to see cascading
                                            ripple effects across your home.
                                        </Alert>
                                    </div>
                                )}

                            {viewMode === 'graph' && (
                                <div className="border-line bg-canvas relative hidden h-[580px] overflow-hidden rounded-3xl border md:block">
                                    <ReactFlow
                                        nodes={flowNodes}
                                        edges={flowEdges}
                                        nodeTypes={nodeTypes}
                                        edgeTypes={edgeTypes}
                                        onNodeClick={(_, node) =>
                                            setSelectedNodeId(Number(node.id))
                                        }
                                        fitView
                                        fitViewOptions={{ padding: 0.24 }}
                                        minZoom={0.35}
                                        maxZoom={1.6}
                                        proOptions={{ hideAttribution: true }}
                                    >
                                        <Background
                                            gap={24}
                                            size={1}
                                            color="var(--color-line)"
                                        />
                                        <Controls showInteractive={false} />
                                        <MiniMap
                                            nodeStrokeWidth={2}
                                            nodeColor={(node) => {
                                                const item = (
                                                    node.data as {
                                                        item?: RippleDisplayNode;
                                                    }
                                                )?.item;
                                                if (
                                                    item?.impactClass ===
                                                    'direct'
                                                ) {
                                                    return '#c44a35';
                                                }
                                                if (
                                                    item?.impactClass ===
                                                    'downstream'
                                                ) {
                                                    return '#e8a16c';
                                                }
                                                if (
                                                    item?.impactClass ===
                                                    'needs_review'
                                                ) {
                                                    return '#3478d4';
                                                }
                                                return '#16785f';
                                            }}
                                            maskColor="rgba(16, 43, 70, 0.08)"
                                            className="!bg-surface !border-line !rounded-xl !border"
                                        />
                                    </ReactFlow>
                                </div>
                            )}

                            {/* Accessible List View (desktop toggle OR always on mobile) */}
                            <div
                                className={cn(
                                    viewMode === 'list' ? 'block' : 'md:hidden',
                                )}
                            >
                                <RippleListView
                                    nodes={nodes}
                                    edges={edges}
                                    selectedNodeId={selectedNodeId}
                                    onSelectNode={setSelectedNodeId}
                                />
                            </div>
                        </div>

                        {/* Right Inspector Panel */}
                        <aside
                            aria-label="Selected responsibility details"
                            className="border-line bg-surface rounded-3xl border p-5 lg:sticky lg:top-20"
                        >
                            {selectedNode ? (
                                <div className="space-y-4">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            {selectedNode.impactClass ===
                                                'direct' && (
                                                <Badge tone="danger">
                                                    <Zap
                                                        className="mr-1 size-3"
                                                        aria-hidden="true"
                                                    />
                                                    Direct impact
                                                </Badge>
                                            )}
                                            {selectedNode.impactClass ===
                                                'downstream' && (
                                                <Badge tone="warning">
                                                    <AlertTriangle
                                                        className="mr-1 size-3"
                                                        aria-hidden="true"
                                                    />
                                                    Downstream · L
                                                    {selectedNode.depth ?? 1}
                                                </Badge>
                                            )}
                                            <Badge tone="neutral">
                                                {responsibilityStatusLabels[
                                                    selectedNode.status
                                                ] ?? selectedNode.status}
                                            </Badge>
                                        </div>

                                        <h2 className="font-display text-ink mt-2.5 text-xl leading-snug font-semibold">
                                            {selectedNode.title}
                                        </h2>
                                    </div>

                                    {selectedNode.impactReason && (
                                        <div className="border-line bg-canvas/80 rounded-2xl border p-3.5">
                                            <p className="text-ink-muted font-mono text-[10px] font-semibold tracking-[0.12em] uppercase">
                                                Why affected
                                            </p>
                                            <p className="text-ink-soft mt-1.5 text-xs leading-relaxed">
                                                {selectedNode.impactReason}
                                            </p>
                                        </div>
                                    )}

                                    <dl className="grid grid-cols-2 gap-3 text-xs">
                                        <div>
                                            <dt className="text-ink-muted font-mono text-[10px] uppercase">
                                                Owner
                                            </dt>
                                            <dd className="text-ink mt-0.5 font-semibold">
                                                {selectedNode.owner?.name ??
                                                    'Unassigned'}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-ink-muted font-mono text-[10px] uppercase">
                                                Backup
                                            </dt>
                                            <dd className="text-ink mt-0.5 font-semibold">
                                                {selectedNode.backup?.name ? (
                                                    <span className="text-success inline-flex items-center gap-1">
                                                        <ShieldCheck
                                                            className="size-3.5"
                                                            aria-hidden="true"
                                                        />
                                                        {
                                                            selectedNode.backup
                                                                .name
                                                        }
                                                    </span>
                                                ) : (
                                                    <span className="text-warning">
                                                        None assigned
                                                    </span>
                                                )}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-ink-muted font-mono text-[10px] uppercase">
                                                Priority
                                            </dt>
                                            <dd className="text-ink mt-0.5 font-medium">
                                                {priorityLabels[
                                                    selectedNode.priority
                                                ] ?? selectedNode.priority}
                                            </dd>
                                        </div>
                                        <div>
                                            <dt className="text-ink-muted font-mono text-[10px] uppercase">
                                                Duration
                                            </dt>
                                            <dd className="text-ink mt-0.5 font-mono">
                                                {selectedNode.estimated_duration_minutes
                                                    ? `${selectedNode.estimated_duration_minutes} min`
                                                    : 'Not set'}
                                            </dd>
                                        </div>
                                        {selectedNode.due_at && (
                                            <div className="col-span-2">
                                                <dt className="text-ink-muted font-mono text-[10px] uppercase">
                                                    Due
                                                </dt>
                                                <dd className="text-ink mt-0.5 font-mono">
                                                    {formatDateTime(
                                                        selectedNode.due_at,
                                                        household.timezone,
                                                    )}
                                                </dd>
                                            </div>
                                        )}
                                    </dl>

                                    {/* Incoming & Outgoing relationships */}
                                    <div className="border-line space-y-3 border-t pt-3.5 text-xs">
                                        <div>
                                            <p className="text-ink-muted font-mono text-[10px] font-semibold tracking-[0.12em] uppercase">
                                                Depends on (
                                                {selectedIncoming.length})
                                            </p>
                                            {selectedIncoming.length === 0 ? (
                                                <p className="text-ink-muted mt-1">
                                                    No upstream dependencies.
                                                </p>
                                            ) : (
                                                <ul className="mt-1.5 space-y-1.5">
                                                    {selectedIncoming.map(
                                                        (e) => (
                                                            <li
                                                                key={e.id}
                                                                className="flex items-center justify-between gap-2"
                                                            >
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setSelectedNodeId(
                                                                            e.source,
                                                                        )
                                                                    }
                                                                    className="text-ink hover:text-primary truncate font-medium underline-offset-2 hover:underline"
                                                                >
                                                                    {nodeMap.get(
                                                                        e.source,
                                                                    )?.title ??
                                                                        `#${e.source}`}
                                                                </button>
                                                                <span className="text-ink-muted shrink-0 font-mono text-[10px]">
                                                                    {e.confirmed
                                                                        ? (relationTypeLabels[
                                                                              e
                                                                                  .type
                                                                          ] ??
                                                                          e.type)
                                                                        : 'Unconfirmed'}
                                                                </span>
                                                            </li>
                                                        ),
                                                    )}
                                                </ul>
                                            )}
                                        </div>

                                        <div>
                                            <p className="text-ink-muted font-mono text-[10px] font-semibold tracking-[0.12em] uppercase">
                                                Feeds into (
                                                {selectedOutgoing.length})
                                            </p>
                                            {selectedOutgoing.length === 0 ? (
                                                <p className="text-ink-muted mt-1">
                                                    No downstream dependents.
                                                </p>
                                            ) : (
                                                <ul className="mt-1.5 space-y-1.5">
                                                    {selectedOutgoing.map(
                                                        (e) => (
                                                            <li
                                                                key={e.id}
                                                                className="flex items-center justify-between gap-2"
                                                            >
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        setSelectedNodeId(
                                                                            e.target,
                                                                        )
                                                                    }
                                                                    className="text-ink hover:text-primary truncate font-medium underline-offset-2 hover:underline"
                                                                >
                                                                    {nodeMap.get(
                                                                        e.target,
                                                                    )?.title ??
                                                                        `#${e.target}`}
                                                                </button>
                                                                <span className="text-ink-muted shrink-0 font-mono text-[10px]">
                                                                    {e.confirmed
                                                                        ? (relationTypeLabels[
                                                                              e
                                                                                  .type
                                                                          ] ??
                                                                          e.type)
                                                                        : 'Unconfirmed'}
                                                                </span>
                                                            </li>
                                                        ),
                                                    )}
                                                </ul>
                                            )}
                                        </div>
                                    </div>

                                    {/* Continuity Actions */}
                                    <div className="border-line space-y-2 border-t pt-4">
                                        {focus.responsibilityId !==
                                            selectedNode.id && (
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="w-full justify-between"
                                                onClick={() =>
                                                    applyResponsibilityFocus(
                                                        String(selectedNode.id),
                                                    )
                                                }
                                            >
                                                Trace ripple from here
                                                <Zap
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                            </Button>
                                        )}

                                        {(selectedNode.status === 'planned' ||
                                            selectedNode.status ===
                                                'active') && (
                                            <Button
                                                asChild
                                                size="sm"
                                                className="w-full justify-between"
                                            >
                                                <Link
                                                    href={`${route('households.plan-b', household.id)}?responsibility=${selectedNode.id}`}
                                                >
                                                    Simulate Plan B
                                                    <Sparkles
                                                        className="size-3.5"
                                                        aria-hidden="true"
                                                    />
                                                </Link>
                                            </Button>
                                        )}

                                        <Button
                                            asChild
                                            variant="ghost"
                                            size="sm"
                                            className="w-full justify-between"
                                        >
                                            <Link
                                                href={route(
                                                    'households.responsibilities.show',
                                                    [
                                                        household.id,
                                                        selectedNode.id,
                                                    ],
                                                )}
                                            >
                                                Open responsibility
                                                <ArrowRight
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                            </Link>
                                        </Button>
                                    </div>
                                </div>
                            ) : (
                                <CardContent className="p-0 text-center">
                                    <p className="text-ink-muted text-sm">
                                        Select a responsibility to inspect its
                                        dependencies and continuity options.
                                    </p>
                                </CardContent>
                            )}
                        </aside>
                    </div>

                    {/* Footer note */}
                    {!hasImpactActive &&
                        displayGraph.confirmedEdgeCount > 0 && (
                            <Card className="p-4">
                                <p className="text-ink-soft text-xs leading-relaxed">
                                    Tip: choose any responsibility above or
                                    click{' '}
                                    <strong>Trace ripple from here</strong> in
                                    the inspector to highlight direct and
                                    downstream impacts along confirmed
                                    dependency paths. Unconfirmed links are
                                    shown as dashed lines and never propagate
                                    impact.
                                </p>
                            </Card>
                        )}
                </div>
            )}
        </AuthenticatedLayout>
    );
}

import {
    ProposeHandoverDialog,
    type HandoverProposalTarget,
} from '@/components/handover/ProposeHandoverDialog';
import { PageHeader } from '@/components/page-header';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { priorityLabels, roleLabel } from '@/lib/domain';
import { formatDateTime } from '@/lib/format';
import type { HouseholdSummary } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    Clock3,
    Handshake,
    HelpCircle,
    Info,
    Network,
    ShieldCheck,
    Sparkles,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';

interface CandidateScoreDimension {
    label: string;
    weight: number;
    value: number | null;
    explanation: string;
}

interface PlanBCandidate {
    membership_id: number;
    user_id: number;
    name: string;
    role: string;
    classification: 'feasible' | 'conditional' | 'infeasible';
    availability_state: string;
    is_backup: boolean;
    is_connected_owner: boolean;
    active_responsibilities_count: number;
    estimated_minutes_committed: number;
    conflicting_tasks: Array<{
        id: number;
        title: string;
        estimated_duration_minutes?: number | null;
    }>;
    score: number | null;
    rank: number | null;
    data_coverage_percent: number;
    reasons: string[];
    caveats: string[];
    excluded_reasons: string[];
    score_breakdown: CandidateScoreDimension[];
    requires_consent: boolean;
}

interface SimulationData {
    responsibility: {
        id: number;
        title: string;
        status: string;
        priority: string;
        category?: string | null;
        estimated_duration_minutes?: number | null;
        effort_level?: string | null;
        planning_load?: number | null;
        coordination_load?: number | null;
        scheduled_start_at?: string | null;
        due_at?: string | null;
        owner: { id: number; name: string | null; role: string } | null;
        backup: { id: number; name: string | null; role: string } | null;
        can_handover: boolean;
    };
    window: {
        start: string | null;
        end: string | null;
        duration_minutes: number | null;
        source: string;
    };
    impact: {
        downstream_count: number;
        downstream_nodes: Array<{
            id: number;
            title: string;
            depth: number;
            owner_name: string | null;
            has_backup: boolean;
        }>;
        truncated: boolean;
    };
    summary: {
        feasible_count: number;
        conditional_count: number;
        infeasible_count: number;
        has_ready_plan: boolean;
        can_handover: boolean;
    };
    feasible: PlanBCandidate[];
    conditional: PlanBCandidate[];
    infeasible: PlanBCandidate[];
    methodology: {
        weights: Record<string, number>;
        tie_breaking: string[];
        limitations: string[];
    };
    snapshot: {
        hash: string;
        generated_at: string;
    };
}

function CandidateCard({
    candidate,
    canPropose,
    onPropose,
}: {
    candidate: PlanBCandidate;
    canPropose: boolean;
    onPropose: () => void;
}) {
    const [showBreakdown, setShowBreakdown] = useState(false);

    const isFeasible = candidate.classification === 'feasible';
    const isConditional = candidate.classification === 'conditional';
    const isInfeasible = candidate.classification === 'infeasible';

    return (
        <div
            className={
                isFeasible
                    ? 'border-success/40 bg-surface rounded-2xl border p-5'
                    : isConditional
                      ? 'border-warm/55 bg-surface rounded-2xl border border-dashed p-5'
                      : 'border-line bg-canvas/50 rounded-2xl border p-5 opacity-90'
            }
        >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                        {isFeasible && candidate.rank && (
                            <span className="bg-success-soft text-success rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold">
                                #{candidate.rank}
                            </span>
                        )}
                        <h3 className="text-ink text-lg font-semibold">
                            {candidate.name}
                        </h3>
                        <Badge tone="neutral">
                            {roleLabel(candidate.role)}
                        </Badge>
                        {candidate.is_backup && (
                            <Badge tone="success">
                                <ShieldCheck
                                    className="mr-1 size-3"
                                    aria-hidden="true"
                                />
                                Designated backup
                            </Badge>
                        )}
                        {isFeasible && <Badge tone="success">Feasible</Badge>}
                        {isConditional && (
                            <Badge tone="warning">Needs confirmation</Badge>
                        )}
                        {isInfeasible && (
                            <Badge tone="danger">Not eligible</Badge>
                        )}
                    </div>

                    {candidate.score !== null && (
                        <div className="text-ink-soft mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
                            <span>
                                Heuristic indicator:{' '}
                                <strong className="text-ink font-mono">
                                    {candidate.score} / 100
                                </strong>
                            </span>
                            <span className="font-mono">
                                Data coverage: {candidate.data_coverage_percent}
                                %
                            </span>
                            <span>
                                Requires explicit consent before transfer.
                            </span>
                        </div>
                    )}

                    {/* Excluded reasons (infeasible) */}
                    {candidate.excluded_reasons.length > 0 && (
                        <ul className="mt-3 space-y-1.5">
                            {candidate.excluded_reasons.map((reason, idx) => (
                                <li
                                    key={idx}
                                    className="text-danger flex items-start gap-2 text-xs leading-relaxed"
                                >
                                    <XCircle
                                        className="mt-0.5 size-3.5 shrink-0"
                                        aria-hidden="true"
                                    />
                                    <span>{reason}</span>
                                </li>
                            ))}
                        </ul>
                    )}

                    {/* Positive reasons */}
                    {candidate.reasons.length > 0 && !isInfeasible && (
                        <ul className="mt-3 space-y-1.5">
                            {candidate.reasons.map((reason, idx) => (
                                <li
                                    key={idx}
                                    className="text-ink-soft flex items-start gap-2 text-xs leading-relaxed"
                                >
                                    <CheckCircle2
                                        className="text-success mt-0.5 size-3.5 shrink-0"
                                        aria-hidden="true"
                                    />
                                    <span>{reason}</span>
                                </li>
                            ))}
                        </ul>
                    )}

                    {/* Caveats / Missing info */}
                    {candidate.caveats.length > 0 && !isInfeasible && (
                        <ul className="mt-2.5 space-y-1.5">
                            {candidate.caveats.map((caveat, idx) => (
                                <li
                                    key={idx}
                                    className="text-warning flex items-start gap-2 text-xs leading-relaxed"
                                >
                                    <AlertTriangle
                                        className="mt-0.5 size-3.5 shrink-0"
                                        aria-hidden="true"
                                    />
                                    <span>{caveat}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                {/* Action Button */}
                {!isInfeasible && canPropose && (
                    <div className="shrink-0">
                        <Button
                            type="button"
                            size="sm"
                            variant={isFeasible ? 'default' : 'outline'}
                            onClick={onPropose}
                        >
                            <Handshake aria-hidden="true" />
                            Propose handover
                        </Button>
                    </div>
                )}
            </div>

            {/* Expandable transparent score breakdown */}
            {!isInfeasible && (
                <div className="border-line mt-4 border-t pt-3">
                    <button
                        type="button"
                        onClick={() => setShowBreakdown((v) => !v)}
                        aria-expanded={showBreakdown}
                        className="text-primary hover:text-primary-strong inline-flex items-center gap-1 text-xs font-semibold"
                    >
                        {showBreakdown ? (
                            <ChevronUp
                                className="size-3.5"
                                aria-hidden="true"
                            />
                        ) : (
                            <ChevronDown
                                className="size-3.5"
                                aria-hidden="true"
                            />
                        )}
                        {showBreakdown
                            ? 'Hide ranking breakdown'
                            : 'Why this ranking? View dimension breakdown'}
                    </button>

                    {showBreakdown && (
                        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                            {candidate.score_breakdown.map((dim) => (
                                <div
                                    key={dim.label}
                                    className="border-line bg-canvas/70 rounded-xl border p-3 text-xs"
                                >
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="text-ink font-semibold">
                                            {dim.label}
                                        </span>
                                        <span className="text-ink-muted font-mono text-[11px]">
                                            w={Math.round(dim.weight * 100)}%
                                        </span>
                                    </div>
                                    <p className="text-ink-soft mt-1 font-mono text-[11px]">
                                        {dim.value !== null
                                            ? `Score: ${Math.round(dim.value * 100)} / 100`
                                            : 'Unknown (excluded from denominator)'}
                                    </p>
                                    <p className="text-ink-muted mt-1 leading-relaxed">
                                        {dim.explanation}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default function PlanBShow({
    household,
    responsibilities,
    simulation,
    can,
}: {
    household: HouseholdSummary;
    responsibilities: Array<{
        id: number;
        title: string;
        priority: string;
        status: string;
        owner_name: string | null;
        has_backup: boolean;
        due_at: string | null;
    }>;
    simulation: SimulationData | null;
    can: { proposeHandover: boolean };
}) {
    const [proposalTarget, setProposalTarget] =
        useState<HandoverProposalTarget | null>(null);

    const handleSelectResponsibility = (id: string) => {
        router.get(
            route('households.plan-b', household.id),
            { responsibility: id },
            { preserveScroll: true },
        );
    };

    const openProposal = (candidate: PlanBCandidate) => {
        if (!simulation) return;
        const summary =
            candidate.classification === 'feasible'
                ? candidate.reasons[0]
                : candidate.caveats[0];

        setProposalTarget({
            responsibilityId: simulation.responsibility.id,
            responsibilityTitle: simulation.responsibility.title,
            recipientMembershipId: candidate.membership_id,
            recipientName: candidate.name,
            defaultReason:
                candidate.classification === 'conditional'
                    ? 'Plan B marked this as needing confirmation before transfer. Please review your availability and let me know if you can take this on.'
                    : '',
            planBContext: {
                classification:
                    candidate.classification === 'feasible'
                        ? 'feasible'
                        : 'conditional',
                score: candidate.score,
                snapshot_hash: simulation.snapshot.hash,
                summary,
            },
        });
    };

    return (
        <AuthenticatedLayout household={household}>
            <Head title={`Plan B Simulator — ${household.name}`} />

            <PageHeader
                eyebrow="Household Continuity Engine"
                title="Plan B Simulator"
                description="Compare explainable recovery alternatives when plans shift. Simulation never changes ownership automatically — every transfer requires recipient consent."
                actions={
                    simulation ? (
                        <Button asChild variant="outline">
                            <Link
                                href={`${route('households.ripple-map', household.id)}?focus=${simulation.responsibility.id}`}
                            >
                                <Network aria-hidden="true" />
                                View on Ripple Map
                            </Link>
                        </Button>
                    ) : undefined
                }
            />

            {responsibilities.length === 0 || !simulation ? (
                <div className="mt-8">
                    <EmptyState
                        icon={Sparkles}
                        title="No active responsibilities to simulate"
                        description="Create a planned or active responsibility to compare recovery alternatives and propose consent-based handovers."
                        action={
                            <Button asChild>
                                <Link
                                    href={route(
                                        'households.responsibilities.create',
                                        household.id,
                                    )}
                                >
                                    Add responsibility
                                </Link>
                            </Button>
                        }
                    />
                </div>
            ) : (
                <div className="mt-6 space-y-6">
                    {/* Selector + Context Banner */}
                    <section className="border-line bg-surface rounded-3xl border p-5 sm:p-6">
                        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-center">
                            <div className="space-y-2">
                                <label
                                    htmlFor="planb-responsibility"
                                    className="text-ink-muted block font-mono text-[11px] font-medium tracking-[0.14em] uppercase"
                                >
                                    Disrupted responsibility
                                </label>
                                <Select
                                    value={String(simulation.responsibility.id)}
                                    onValueChange={handleSelectResponsibility}
                                >
                                    <SelectTrigger id="planb-responsibility">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {responsibilities.map((item) => (
                                            <SelectItem
                                                key={item.id}
                                                value={String(item.id)}
                                            >
                                                {item.title} (
                                                {item.owner_name ??
                                                    'Unassigned'}
                                                )
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="border-line bg-canvas/70 grid gap-3 rounded-2xl border p-4 text-xs sm:grid-cols-3">
                                <div>
                                    <p className="text-ink-muted font-mono text-[10px] uppercase">
                                        Current owner
                                    </p>
                                    <p className="text-ink mt-1 font-semibold">
                                        {simulation.responsibility.owner
                                            ?.name ?? 'Unassigned'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-ink-muted font-mono text-[10px] uppercase">
                                        Time window
                                    </p>
                                    <p className="text-ink mt-1 font-mono text-[11px]">
                                        {simulation.window.start
                                            ? formatDateTime(
                                                  simulation.window.start,
                                                  household.timezone,
                                              )
                                            : 'Unscheduled'}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-ink-muted font-mono text-[10px] uppercase">
                                        Ripple impact
                                    </p>
                                    <p className="text-ink mt-1 font-semibold">
                                        {simulation.impact.downstream_count}{' '}
                                        downstream
                                        {simulation.responsibility.priority && (
                                            <span className="text-ink-muted font-normal">
                                                {' '}
                                                ·{' '}
                                                {
                                                    priorityLabels[
                                                        simulation
                                                            .responsibility
                                                            .priority
                                                    ]
                                                }
                                            </span>
                                        )}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {simulation.impact.downstream_count > 0 && (
                            <div className="border-line bg-warning-soft/45 mt-4 rounded-2xl border px-4 py-3 text-xs">
                                <p className="text-ink font-semibold">
                                    Confirmed downstream dependencies that may
                                    be affected:
                                </p>
                                <p className="text-ink-soft mt-1">
                                    {simulation.impact.downstream_nodes
                                        .map((n) => n.title)
                                        .join(' → ')}
                                </p>
                            </div>
                        )}
                    </section>

                    {/* Honest Status Summary */}
                    {!simulation.summary.has_ready_plan && (
                        <Alert
                            tone="warning"
                            title="No fully feasible ready alternative found"
                        >
                            {simulation.summary.conditional_count > 0
                                ? 'No member currently satisfies all hard checks with full recorded availability. Review the conditional options below — explicit confirmation is required before deciding.'
                                : 'No eligible household member is currently available for this responsibility. Consider adjusting the schedule, recording updated availability, or inviting a trusted member.'}
                        </Alert>
                    )}

                    {/* Section 1: Feasible Alternatives */}
                    <section
                        aria-labelledby="feasible-heading"
                        className="space-y-3"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <h2
                                id="feasible-heading"
                                className="font-display text-ink text-2xl font-semibold"
                            >
                                Ready alternatives
                            </h2>
                            <Badge tone="success">
                                {simulation.summary.feasible_count} feasible
                            </Badge>
                        </div>

                        {simulation.feasible.length === 0 ? (
                            <Card className="p-5">
                                <p className="text-ink-soft text-sm">
                                    No candidate currently meets every
                                    feasibility check with confirmed full-window
                                    availability.
                                </p>
                            </Card>
                        ) : (
                            <div className="space-y-3">
                                {simulation.feasible.map((candidate) => (
                                    <CandidateCard
                                        key={candidate.membership_id}
                                        candidate={candidate}
                                        canPropose={
                                            can.proposeHandover &&
                                            simulation.summary.can_handover
                                        }
                                        onPropose={() =>
                                            openProposal(candidate)
                                        }
                                    />
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Section 2: Conditional Alternatives (unknown/limited/conflict) */}
                    {simulation.conditional.length > 0 && (
                        <section
                            aria-labelledby="conditional-heading"
                            className="space-y-3"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <div>
                                    <h2
                                        id="conditional-heading"
                                        className="font-display text-ink text-xl font-semibold"
                                    >
                                        Conditional options — confirmation
                                        needed
                                    </h2>
                                    <p className="text-ink-muted mt-0.5 text-xs">
                                        Key facts are missing or limited (such
                                        as unrecorded availability or an
                                        overlapping task). Never assumed ready.
                                    </p>
                                </div>
                                <Badge tone="warning">
                                    {simulation.summary.conditional_count}
                                </Badge>
                            </div>

                            <div className="space-y-3">
                                {simulation.conditional.map((candidate) => (
                                    <CandidateCard
                                        key={candidate.membership_id}
                                        candidate={candidate}
                                        canPropose={
                                            can.proposeHandover &&
                                            simulation.summary.can_handover
                                        }
                                        onPropose={() =>
                                            openProposal(candidate)
                                        }
                                    />
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Section 3: Infeasible / Excluded */}
                    {simulation.infeasible.length > 0 && (
                        <section
                            aria-labelledby="infeasible-heading"
                            className="space-y-3"
                        >
                            <h2
                                id="infeasible-heading"
                                className="font-display text-ink-soft text-lg font-semibold"
                            >
                                Excluded members ({simulation.infeasible.length}
                                )
                            </h2>
                            <div className="space-y-2.5">
                                {simulation.infeasible.map((candidate) => (
                                    <CandidateCard
                                        key={candidate.membership_id}
                                        candidate={candidate}
                                        canPropose={false}
                                        onPropose={() => undefined}
                                    />
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Methodology & Transparency Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <HelpCircle
                                    className="text-primary size-4"
                                    aria-hidden="true"
                                />
                                How Plan B evaluates alternatives
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-6 text-xs leading-relaxed md:grid-cols-3">
                            <div>
                                <p className="text-ink-muted font-mono text-[10px] font-semibold tracking-[0.12em] uppercase">
                                    Deterministic weights
                                </p>
                                <ul className="text-ink-soft mt-2 space-y-1">
                                    {Object.entries(
                                        simulation.methodology.weights,
                                    ).map(([key, weight]) => (
                                        <li
                                            key={key}
                                            className="flex justify-between gap-2"
                                        >
                                            <span className="capitalize">
                                                {key.replace(/_/g, ' ')}
                                            </span>
                                            <span className="text-ink font-mono font-semibold">
                                                {Math.round(weight * 100)}%
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div>
                                <p className="text-ink-muted font-mono text-[10px] font-semibold tracking-[0.12em] uppercase">
                                    Tie-breaking order
                                </p>
                                <ol className="text-ink-soft mt-2 list-inside list-decimal space-y-1">
                                    {simulation.methodology.tie_breaking.map(
                                        (rule, i) => (
                                            <li key={i}>{rule}</li>
                                        ),
                                    )}
                                </ol>
                            </div>

                            <div>
                                <p className="text-ink-muted font-mono text-[10px] font-semibold tracking-[0.12em] uppercase">
                                    Limitations &amp; guardrails
                                </p>
                                <ul className="text-ink-soft mt-2 space-y-1.5">
                                    {simulation.methodology.limitations.map(
                                        (lim, i) => (
                                            <li
                                                key={i}
                                                className="flex items-start gap-1.5"
                                            >
                                                <Info
                                                    className="text-primary mt-0.5 size-3 shrink-0"
                                                    aria-hidden="true"
                                                />
                                                <span>{lim}</span>
                                            </li>
                                        ),
                                    )}
                                </ul>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                        <span className="text-ink-muted inline-flex items-center gap-1.5 font-mono">
                            <Clock3 className="size-3.5" aria-hidden="true" />
                            Snapshot generated{' '}
                            {formatDateTime(
                                simulation.snapshot.generated_at,
                                household.timezone,
                            )}
                        </span>
                        <Link
                            href={route(
                                'households.handovers.index',
                                household.id,
                            )}
                            className="text-primary hover:text-primary-strong inline-flex items-center gap-1 font-semibold"
                        >
                            View all Smart Handovers
                            <ArrowRight
                                className="size-3.5"
                                aria-hidden="true"
                            />
                        </Link>
                    </div>
                </div>
            )}

            <ProposeHandoverDialog
                householdId={household.id}
                target={proposalTarget}
                onClose={() => setProposalTarget(null)}
            />
        </AuthenticatedLayout>
    );
}

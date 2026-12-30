import { PageHeader } from '@/components/page-header';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Field } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import {
    continuityEventLabels,
    effortLabels,
    handoverStatusLabels,
    handoverStatusTones,
    labelFor,
    priorityLabels,
    roleLabel,
} from '@/lib/domain';
import { formatDateTime } from '@/lib/format';
import type { HouseholdSummary, PageProps } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    History,
    Network,
    XCircle,
} from 'lucide-react';
import { useState } from 'react';

interface HandoverDetailProps {
    household: HouseholdSummary;
    membership: { id: number; role: string };
    handover: {
        id: number;
        status: string;
        reason?: string | null;
        decision_note?: string | null;
        context_snapshot: Record<string, unknown>;
        proposed_at?: string | null;
        expires_at?: string | null;
        decided_at?: string | null;
        is_stale: boolean;
        stale_reason: string | null;
        is_expired: boolean;
        from: { id?: number | null; name: string; role?: string | null };
        to: { id?: number | null; name: string; role?: string | null };
        proposed_by?: string | null;
        decided_by?: string | null;
        responsibility: {
            id: number;
            title: string;
            description?: string | null;
            status: string;
            priority: string;
            category?: string | null;
            scheduled_start_at?: string | null;
            due_at?: string | null;
            estimated_duration_minutes?: number | null;
            effort_level?: string | null;
            planning_load?: number | null;
            coordination_load?: number | null;
            current_owner_name?: string | null;
            backup_name?: string | null;
        } | null;
        downstream_nodes: Array<{
            id: number;
            title: string;
            depth: number;
            owner_name: string | null;
        }>;
        events: Array<{
            id: number;
            event_type: string;
            actor_name?: string | null;
            occurred_at?: string | null;
            metadata?: Record<string, unknown> | null;
        }>;
        can: { decide: boolean; cancel: boolean };
    };
}

export default function HandoverShow({
    household,
    handover,
}: HandoverDetailProps) {
    const page = usePage<PageProps>();
    const errorBag = (page.props.errors ?? {}) as Record<string, string>;

    const [decisionNote, setDecisionNote] = useState('');
    const [pendingAction, setPendingAction] = useState<
        'accept' | 'reject' | 'cancel' | null
    >(null);
    const [processing, setProcessing] = useState(false);

    const runAction = () => {
        if (!pendingAction) return;
        setProcessing(true);

        const routeName =
            pendingAction === 'accept'
                ? 'households.handovers.accept'
                : pendingAction === 'reject'
                  ? 'households.handovers.reject'
                  : 'households.handovers.cancel';

        router.post(
            route(routeName, [household.id, handover.id]),
            { decision_note: decisionNote },
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setPendingAction(null);
                },
            },
        );
    };

    const planBContext = handover.context_snapshot?.plan_b_context as
        | { classification?: string; score?: number; summary?: string }
        | undefined;

    return (
        <AuthenticatedLayout household={household}>
            <Head
                title={`Handover — ${handover.responsibility?.title ?? 'Proposal'}`}
            />

            <PageHeader
                eyebrow="Smart Handover"
                title={handover.responsibility?.title ?? 'Handover proposal'}
                description="Review the full context before deciding. Ownership only updates after explicit recipient acceptance."
                actions={
                    <Button asChild variant="outline">
                        <Link
                            href={route(
                                'households.handovers.index',
                                household.id,
                            )}
                        >
                            <ArrowLeft aria-hidden="true" />
                            All handovers
                        </Link>
                    </Button>
                }
            />

            <div className="mt-5 flex flex-wrap items-center gap-2">
                <Badge tone={handoverStatusTones[handover.status] ?? 'neutral'}>
                    {handoverStatusLabels[handover.status] ?? handover.status}
                </Badge>
                {handover.can.decide && !handover.is_stale && (
                    <Badge tone="info">Awaiting your consent</Badge>
                )}
            </div>

            {errorBag.handover && (
                <div className="mt-5">
                    <Alert tone="danger" title="Could not complete action">
                        {errorBag.handover}
                    </Alert>
                </div>
            )}

            {handover.is_stale && (
                <div className="mt-5">
                    <Alert tone="warning" title="This proposal is stale">
                        {handover.stale_reason} Accepting is blocked until the
                        current details are reviewed and a fresh proposal is
                        created.
                    </Alert>
                </div>
            )}

            {/* Unmistakable Transfer Visual Header */}
            <section className="border-line bg-surface mt-6 rounded-3xl border p-6">
                <div className="grid gap-5 md:grid-cols-[1fr_auto_1fr] md:items-center">
                    <div className="border-line bg-canvas/70 rounded-2xl border p-4">
                        <p className="text-ink-muted font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
                            Current / From
                        </p>
                        <p className="text-ink mt-1 text-lg font-semibold">
                            {handover.from.name}
                        </p>
                        {handover.from.role && (
                            <p className="text-ink-muted text-xs">
                                {roleLabel(handover.from.role)}
                            </p>
                        )}
                    </div>

                    <div className="flex justify-center">
                        <span className="bg-primary-soft text-primary-strong dark:text-ink inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold">
                            <ArrowRight className="size-4" aria-hidden="true" />
                            {handover.status === 'accepted'
                                ? 'Transferred'
                                : 'Proposed'}
                        </span>
                    </div>

                    <div className="border-primary/35 bg-primary-soft/35 rounded-2xl border p-4">
                        <p className="text-primary-strong dark:text-ink font-mono text-[10px] font-semibold tracking-[0.14em] uppercase">
                            Intended recipient
                        </p>
                        <p className="text-ink mt-1 text-lg font-semibold">
                            {handover.to.name}
                        </p>
                        {handover.to.role && (
                            <p className="text-ink-muted text-xs">
                                {roleLabel(handover.to.role)}
                            </p>
                        )}
                    </div>
                </div>

                {handover.reason && (
                    <div className="border-line mt-5 border-t pt-4">
                        <p className="text-ink-muted font-mono text-[10px] font-semibold tracking-[0.12em] uppercase">
                            Why this handover was proposed
                        </p>
                        <p className="text-ink-soft mt-1.5 text-sm leading-relaxed">
                            {handover.reason}
                        </p>
                    </div>
                )}

                {planBContext?.classification && (
                    <div className="border-line bg-canvas/70 mt-4 rounded-xl border p-3.5 text-xs">
                        <p className="text-ink-muted font-mono text-[10px] font-semibold tracking-[0.12em] uppercase">
                            Plan B Simulator context at proposal time
                        </p>
                        <p className="text-ink mt-1 font-medium">
                            Classification:{' '}
                            <span className="capitalize">
                                {planBContext.classification}
                            </span>
                            {planBContext.score !== undefined &&
                            planBContext.score !== null
                                ? ` · Heuristic indicator ${planBContext.score}/100`
                                : ''}
                        </p>
                        {planBContext.summary && (
                            <p className="text-ink-soft mt-1">
                                {planBContext.summary}
                            </p>
                        )}
                    </div>
                )}
            </section>

            {/* Explicit Consent Controls */}
            {(handover.can.decide || handover.can.cancel) && (
                <Card className="mt-6">
                    <CardHeader>
                        <CardTitle className="text-lg">
                            {handover.can.decide
                                ? 'Your decision'
                                : 'Manage pending proposal'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Field
                            label="Optional note"
                            htmlFor="decision_note"
                            hint="Recorded in the household handover history."
                        >
                            <Textarea
                                id="decision_note"
                                rows={2}
                                value={decisionNote}
                                placeholder={
                                    handover.can.decide
                                        ? 'e.g., Happy to take this on — I will leave early.'
                                        : 'e.g., Schedule changed again, no longer needed.'
                                }
                                onChange={(e) =>
                                    setDecisionNote(e.target.value)
                                }
                            />
                        </Field>

                        <div className="flex flex-wrap gap-3">
                            {handover.can.decide && (
                                <>
                                    <Button
                                        type="button"
                                        disabled={handover.is_stale}
                                        onClick={() =>
                                            setPendingAction('accept')
                                        }
                                    >
                                        <CheckCircle2 aria-hidden="true" />
                                        Accept handover
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() =>
                                            setPendingAction('reject')
                                        }
                                    >
                                        <XCircle aria-hidden="true" />
                                        Decline
                                    </Button>
                                </>
                            )}
                            {handover.can.cancel && (
                                <Button
                                    type="button"
                                    variant="ghost"
                                    className="text-danger hover:bg-danger-soft"
                                    onClick={() => setPendingAction('cancel')}
                                >
                                    Cancel proposal
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>
            )}

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
                {/* Responsibility Context Snapshot */}
                <Card>
                    <CardHeader>
                        <CardTitle className="text-lg">
                            Responsibility context
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {handover.responsibility ? (
                            <div className="space-y-4 text-sm">
                                {handover.responsibility.description && (
                                    <p className="text-ink-soft leading-relaxed">
                                        {handover.responsibility.description}
                                    </p>
                                )}
                                <dl className="grid grid-cols-2 gap-3 text-xs">
                                    <div>
                                        <dt className="text-ink-muted font-mono uppercase">
                                            Priority
                                        </dt>
                                        <dd className="text-ink mt-0.5 font-semibold">
                                            {priorityLabels[
                                                handover.responsibility.priority
                                            ] ??
                                                handover.responsibility
                                                    .priority}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-ink-muted font-mono uppercase">
                                            Duration
                                        </dt>
                                        <dd className="text-ink mt-0.5 font-mono">
                                            {handover.responsibility
                                                .estimated_duration_minutes
                                                ? `${handover.responsibility.estimated_duration_minutes} min`
                                                : 'Not set'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-ink-muted font-mono uppercase">
                                            Effort
                                        </dt>
                                        <dd className="text-ink mt-0.5">
                                            {handover.responsibility
                                                .effort_level
                                                ? labelFor(
                                                      effortLabels,
                                                      handover.responsibility
                                                          .effort_level,
                                                  )
                                                : 'Not set'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-ink-muted font-mono uppercase">
                                            Planning / Coord.
                                        </dt>
                                        <dd className="text-ink mt-0.5 font-mono">
                                            {handover.responsibility
                                                .planning_load ?? '—'}{' '}
                                            /{' '}
                                            {handover.responsibility
                                                .coordination_load ?? '—'}
                                        </dd>
                                    </div>
                                    <div className="col-span-2">
                                        <dt className="text-ink-muted font-mono uppercase">
                                            Due
                                        </dt>
                                        <dd className="text-ink mt-0.5 font-mono">
                                            {formatDateTime(
                                                handover.responsibility.due_at,
                                                household.timezone,
                                            )}
                                        </dd>
                                    </div>
                                </dl>

                                {handover.downstream_nodes.length > 0 && (
                                    <div className="border-warm/50 bg-warning-soft/40 rounded-xl border p-3 text-xs">
                                        <p className="text-ink flex items-center gap-1.5 font-semibold">
                                            <AlertTriangle
                                                className="text-warning size-3.5"
                                                aria-hidden="true"
                                            />
                                            Connected downstream
                                            responsibilities
                                        </p>
                                        <ul className="text-ink-soft mt-1.5 space-y-1">
                                            {handover.downstream_nodes.map(
                                                (n) => (
                                                    <li key={n.id}>
                                                        {n.title}{' '}
                                                        <span className="text-ink-muted">
                                                            (Level {n.depth})
                                                        </span>
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    </div>
                                )}

                                <div className="flex flex-wrap gap-2 pt-1">
                                    <Button asChild variant="outline" size="sm">
                                        <Link
                                            href={route(
                                                'households.responsibilities.show',
                                                [
                                                    household.id,
                                                    handover.responsibility.id,
                                                ],
                                            )}
                                        >
                                            Open responsibility
                                        </Link>
                                    </Button>
                                    <Button asChild variant="ghost" size="sm">
                                        <Link
                                            href={`${route('households.ripple-map', household.id)}?focus=${handover.responsibility.id}`}
                                        >
                                            <Network aria-hidden="true" />
                                            Ripple Map
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <p className="text-ink-muted text-sm">
                                Responsibility record is no longer available.
                            </p>
                        )}
                    </CardContent>
                </Card>

                {/* Audit Event Timeline */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <History
                                className="text-primary size-4"
                                aria-hidden="true"
                            />
                            Decision &amp; event history
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {handover.events.length === 0 ? (
                            <p className="text-ink-muted text-xs">
                                No events recorded yet.
                            </p>
                        ) : (
                            <ol className="border-line relative space-y-4 border-l pl-4">
                                {handover.events.map((event) => {
                                    const note =
                                        typeof event.metadata?.decision_note ===
                                        'string'
                                            ? event.metadata.decision_note
                                            : null;
                                    return (
                                        <li key={event.id} className="relative">
                                            <span
                                                aria-hidden="true"
                                                className="bg-primary ring-surface absolute top-1.5 -left-[21px] size-2.5 rounded-full ring-4"
                                            />
                                            <p className="text-ink text-sm font-semibold">
                                                {continuityEventLabels[
                                                    event.event_type
                                                ] ?? event.event_type}
                                            </p>
                                            <p className="text-ink-muted mt-0.5 font-mono text-[11px]">
                                                {event.actor_name ?? 'System'} ·{' '}
                                                {formatDateTime(
                                                    event.occurred_at,
                                                    household.timezone,
                                                )}
                                            </p>
                                            {note && (
                                                <p className="text-ink-soft bg-canvas/70 border-line mt-1.5 rounded-lg border px-2.5 py-1.5 text-xs">
                                                    “{note}”
                                                </p>
                                            )}
                                        </li>
                                    );
                                })}
                            </ol>
                        )}
                    </CardContent>
                </Card>
            </div>

            <ConfirmDialog
                open={pendingAction !== null}
                onOpenChange={(open) => {
                    if (!open) setPendingAction(null);
                }}
                tone={pendingAction === 'accept' ? 'default' : 'danger'}
                title={
                    pendingAction === 'accept'
                        ? 'Accept this handover?'
                        : pendingAction === 'reject'
                          ? 'Decline this handover?'
                          : 'Cancel this handover proposal?'
                }
                description={
                    pendingAction === 'accept'
                        ? `You will become the primary owner of “${handover.responsibility?.title ?? 'this responsibility'}”. This decision is recorded in household history.`
                        : pendingAction === 'reject'
                          ? 'Ownership will remain unchanged with the current owner. You can include an optional note explaining why.'
                          : 'This proposal will be closed and ownership will remain unchanged.'
                }
                confirmLabel={
                    pendingAction === 'accept'
                        ? 'Confirm & accept'
                        : pendingAction === 'reject'
                          ? 'Decline handover'
                          : 'Cancel proposal'
                }
                processing={processing}
                onConfirm={runAction}
            />
        </AuthenticatedLayout>
    );
}

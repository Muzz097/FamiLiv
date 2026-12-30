import { PageHeader } from '@/components/page-header';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Field } from '@/components/ui/field';
import { Pagination } from '@/components/ui/pagination';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import {
    continuityEventLabels,
    handoverStatusLabels,
    handoverStatusTones,
    roleLabel,
} from '@/lib/domain';
import { formatDateTime, formatRelative } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { HouseholdSummary, Paginator } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowRight,
    Clock3,
    Handshake,
    History,
    Plus,
    Sparkles,
} from 'lucide-react';
import type { FormEventHandler } from 'react';
import { useState } from 'react';

interface HandoverRow {
    id: number;
    status: string;
    reason?: string | null;
    proposed_at?: string | null;
    expires_at?: string | null;
    decided_at?: string | null;
    is_for_me: boolean;
    is_from_me: boolean;
    responsibility: {
        id: number;
        title: string;
        status: string;
        priority: string;
        due_at?: string | null;
    } | null;
    from: { id?: number | null; name: string };
    to: { id?: number | null; name: string };
    proposed_by?: string | null;
    can: { decide: boolean; cancel: boolean };
}

interface ContinuityEventRow {
    id: number;
    event_type: string;
    occurred_at?: string | null;
    actor_name?: string | null;
    responsibility: { id: number; title: string } | null;
    handover_id?: number | null;
    metadata?: Record<string, unknown> | null;
}

export default function HandoversIndex({
    household,
    filter,
    counts,
    handovers,
    recentEvents,
    proposableResponsibilities,
    activeMembers,
}: {
    household: HouseholdSummary;
    membership: { id: number; role: string };
    filter: string;
    counts: {
        all: number;
        pending: number;
        accepted: number;
        rejected: number;
        cancelled: number;
        expired: number;
        incoming_pending: number;
    };
    handovers: Paginator<HandoverRow>;
    recentEvents: ContinuityEventRow[];
    proposableResponsibilities: Array<{
        id: number;
        title: string;
        owner_membership_id: number;
        owner_name: string | null;
    }>;
    activeMembers: Array<{ id: number; role: string; name: string }>;
}) {
    const [newOpen, setNewOpen] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        responsibility_id: '',
        to_membership_id: '',
        reason: '',
    });

    const selectedResponsibility = proposableResponsibilities.find(
        (r) => String(r.id) === data.responsibility_id,
    );
    const eligibleRecipients = activeMembers.filter(
        (m) =>
            !selectedResponsibility ||
            m.id !== selectedResponsibility.owner_membership_id,
    );

    const submitProposal: FormEventHandler = (e) => {
        e.preventDefault();
        post(route('households.handovers.store', household.id), {
            onSuccess: () => {
                setNewOpen(false);
                reset();
            },
        });
    };

    const formErrors = errors as Record<string, string | undefined>;

    const tabs = [
        { key: 'all', label: 'All', count: counts.all },
        { key: 'pending', label: 'Pending', count: counts.pending },
        { key: 'accepted', label: 'Accepted', count: counts.accepted },
        { key: 'rejected', label: 'Declined', count: counts.rejected },
        { key: 'cancelled', label: 'Cancelled', count: counts.cancelled },
    ];

    const canCreateNew =
        proposableResponsibilities.length > 0 && activeMembers.length > 1;

    return (
        <AuthenticatedLayout household={household}>
            <Head title={`Smart Handovers — ${household.name}`} />

            <PageHeader
                eyebrow="Consent-based transfers"
                title="Smart Handovers"
                description="Responsibility ownership only moves after the intended recipient explicitly accepts. Every proposal, decision, and cancellation stays auditable."
                actions={
                    <div className="flex flex-wrap gap-2">
                        <Button asChild variant="outline">
                            <Link
                                href={route('households.plan-b', household.id)}
                            >
                                <Sparkles aria-hidden="true" />
                                Plan B Simulator
                            </Link>
                        </Button>
                        {canCreateNew && (
                            <Button
                                type="button"
                                onClick={() => setNewOpen(true)}
                            >
                                <Plus aria-hidden="true" />
                                Propose handover
                            </Button>
                        )}
                    </div>
                }
            />

            {counts.incoming_pending > 0 && (
                <div className="mt-6">
                    <Alert
                        tone="warning"
                        title={`${counts.incoming_pending} handover ${counts.incoming_pending === 1 ? 'request is' : 'requests are'} waiting for your consent`}
                    >
                        Review the full responsibility context before deciding.
                        Declining keeps ownership unchanged with no penalty.
                    </Alert>
                </div>
            )}

            {/* Filter Pills */}
            <div className="mt-6 flex flex-wrap gap-2">
                {tabs.map((tab) => {
                    const active = filter === tab.key;
                    return (
                        <Link
                            key={tab.key}
                            href={
                                tab.key === 'all'
                                    ? route(
                                          'households.handovers.index',
                                          household.id,
                                      )
                                    : `${route('households.handovers.index', household.id)}?status=${tab.key}`
                            }
                            className={cn(
                                'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors',
                                active
                                    ? 'bg-midnight border-midnight text-paper dark:bg-primary dark:border-primary dark:text-white'
                                    : 'border-line bg-surface text-ink-soft hover:border-line-strong hover:text-ink',
                            )}
                        >
                            {tab.label}
                            <span
                                className={cn(
                                    'font-mono text-[11px]',
                                    active ? 'opacity-85' : 'text-ink-muted',
                                )}
                            >
                                {tab.count}
                            </span>
                        </Link>
                    );
                })}
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,0.6fr)] lg:items-start">
                {/* Handover List */}
                <div className="min-w-0 space-y-4">
                    {handovers.data.length === 0 ? (
                        <EmptyState
                            icon={Handshake}
                            title="No handover proposals here"
                            description="When plans change, use Plan B Simulator or propose a handover directly so someone can review the context and choose whether to accept."
                            action={
                                canCreateNew ? (
                                    <Button
                                        type="button"
                                        onClick={() => setNewOpen(true)}
                                    >
                                        <Plus aria-hidden="true" />
                                        Propose handover
                                    </Button>
                                ) : undefined
                            }
                        />
                    ) : (
                        <>
                            {handovers.data.map((handover) => (
                                <Card
                                    key={handover.id}
                                    className={cn(
                                        'hover:shadow-float p-5 transition-shadow',
                                        handover.can.decide &&
                                            'border-warm/60 bg-warning-soft/20',
                                    )}
                                >
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Badge
                                                    tone={
                                                        handoverStatusTones[
                                                            handover.status
                                                        ] ?? 'neutral'
                                                    }
                                                >
                                                    {handoverStatusLabels[
                                                        handover.status
                                                    ] ?? handover.status}
                                                </Badge>
                                                {handover.can.decide && (
                                                    <Badge tone="info">
                                                        Needs your response
                                                    </Badge>
                                                )}
                                            </div>

                                            <Link
                                                href={route(
                                                    'households.handovers.show',
                                                    [household.id, handover.id],
                                                )}
                                                className="text-ink hover:text-primary mt-2 block text-lg font-semibold"
                                            >
                                                {handover.responsibility
                                                    ?.title ?? 'Responsibility'}
                                            </Link>

                                            <div className="text-ink-soft mt-1.5 flex flex-wrap items-center gap-2 text-sm">
                                                <span className="font-medium">
                                                    {handover.from.name}
                                                </span>
                                                <ArrowRight
                                                    className="text-ink-muted size-3.5"
                                                    aria-hidden="true"
                                                />
                                                <span className="text-ink font-semibold">
                                                    {handover.to.name}
                                                </span>
                                            </div>

                                            {handover.reason && (
                                                <p className="text-ink-soft mt-2 line-clamp-2 text-xs leading-relaxed">
                                                    {handover.reason}
                                                </p>
                                            )}

                                            <p className="text-ink-muted mt-2.5 inline-flex items-center gap-1.5 font-mono text-[11px]">
                                                <Clock3
                                                    className="size-3"
                                                    aria-hidden="true"
                                                />
                                                Proposed{' '}
                                                {formatRelative(
                                                    handover.proposed_at,
                                                )}
                                                {handover.status ===
                                                    'pending' &&
                                                handover.expires_at
                                                    ? ` · expires ${formatRelative(handover.expires_at)}`
                                                    : ''}
                                            </p>
                                        </div>

                                        <div className="shrink-0">
                                            <Button
                                                asChild
                                                size="sm"
                                                variant={
                                                    handover.can.decide
                                                        ? 'default'
                                                        : 'outline'
                                                }
                                            >
                                                <Link
                                                    href={route(
                                                        'households.handovers.show',
                                                        [
                                                            household.id,
                                                            handover.id,
                                                        ],
                                                    )}
                                                >
                                                    {handover.can.decide
                                                        ? 'Review & decide'
                                                        : 'View details'}
                                                </Link>
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            ))}

                            <Pagination paginator={handovers} />
                        </>
                    )}
                </div>

                {/* Recent Auditable History */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <History
                                className="text-primary size-4"
                                aria-hidden="true"
                            />
                            Continuity history
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {recentEvents.length === 0 ? (
                            <p className="text-ink-muted text-xs leading-relaxed">
                                Proposals, decisions, and ownership transfers
                                will appear here as an auditable log.
                            </p>
                        ) : (
                            <ol className="border-line relative space-y-4 border-l pl-4">
                                {recentEvents.map((event) => (
                                    <li key={event.id} className="relative">
                                        <span
                                            aria-hidden="true"
                                            className="bg-primary ring-surface absolute top-1.5 -left-[21px] size-2.5 rounded-full ring-4"
                                        />
                                        <p className="text-ink text-xs font-semibold">
                                            {continuityEventLabels[
                                                event.event_type
                                            ] ?? event.event_type}
                                        </p>
                                        {event.responsibility && (
                                            <p className="text-ink-soft text-xs">
                                                {event.responsibility.title}
                                            </p>
                                        )}
                                        <p className="text-ink-muted mt-0.5 font-mono text-[10px]">
                                            {event.actor_name ?? 'System'} ·{' '}
                                            {formatDateTime(
                                                event.occurred_at,
                                                household.timezone,
                                            )}
                                        </p>
                                    </li>
                                ))}
                            </ol>
                        )}
                    </CardContent>
                </Card>
            </div>

            {/* New Handover Proposal Dialog */}
            <Dialog open={newOpen} onOpenChange={setNewOpen}>
                <DialogContent className="max-w-lg">
                    <DialogHeader>
                        <DialogTitle className="font-display text-2xl">
                            Propose a handover
                        </DialogTitle>
                        <DialogDescription>
                            Invite another active household member to take over
                            a responsibility. Ownership only changes if they
                            accept.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitProposal} className="space-y-4">
                        {formErrors.handover && (
                            <Alert tone="danger">{formErrors.handover}</Alert>
                        )}

                        <Field
                            label="Responsibility"
                            htmlFor="new_handover_resp"
                            error={formErrors.responsibility_id}
                            required
                        >
                            <Select
                                value={data.responsibility_id}
                                onValueChange={(value) => {
                                    setData({
                                        ...data,
                                        responsibility_id: value,
                                        to_membership_id: '',
                                    });
                                }}
                            >
                                <SelectTrigger id="new_handover_resp">
                                    <SelectValue placeholder="Choose a responsibility..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {proposableResponsibilities.map((r) => (
                                        <SelectItem
                                            key={r.id}
                                            value={String(r.id)}
                                        >
                                            {r.title} (owner:{' '}
                                            {r.owner_name ?? 'Unassigned'})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field
                            label="Proposed recipient"
                            htmlFor="new_handover_to"
                            error={formErrors.to_membership_id}
                            required
                        >
                            <Select
                                value={data.to_membership_id}
                                onValueChange={(value) =>
                                    setData('to_membership_id', value)
                                }
                                disabled={!data.responsibility_id}
                            >
                                <SelectTrigger id="new_handover_to">
                                    <SelectValue placeholder="Choose a member..." />
                                </SelectTrigger>
                                <SelectContent>
                                    {eligibleRecipients.map((m) => (
                                        <SelectItem
                                            key={m.id}
                                            value={String(m.id)}
                                        >
                                            {m.name} ({roleLabel(m.role)})
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field
                            label="Context for the recipient"
                            htmlFor="new_handover_reason"
                            error={formErrors.reason}
                        >
                            <Textarea
                                id="new_handover_reason"
                                rows={3}
                                value={data.reason}
                                placeholder="Share timing, current status, or helpful notes."
                                onChange={(e) =>
                                    setData('reason', e.target.value)
                                }
                            />
                        </Field>

                        <DialogFooter className="gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setNewOpen(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={
                                    processing ||
                                    !data.responsibility_id ||
                                    !data.to_membership_id
                                }
                            >
                                {processing ? 'Sending…' : 'Send proposal'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AuthenticatedLayout>
    );
}

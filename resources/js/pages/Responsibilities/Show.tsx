import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import {
    continuityEventLabels,
    effortLabels,
    handoverStatusLabels,
    handoverStatusTones,
    labelFor,
    priorityLabels,
    priorityTones,
    relationTypeLabels,
    responsibilityStatusLabels,
    responsibilityStatusTones,
} from '@/lib/domain';
import { formatDateTime } from '@/lib/format';
import type { HouseholdSummary, Member } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    CalendarClock,
    GitBranch,
    Handshake,
    History,
    Network,
    Pencil,
    Sparkles,
    Trash2,
    UserRound,
} from 'lucide-react';
import { useState } from 'react';

interface DependencyLink {
    id: number;
    relation_type: string;
    confirmed_at?: string | null;
    dependentResponsibility?: { id?: number; title?: string | null };
    sourceResponsibility?: { id?: number; title?: string | null };
}

export default function ResponsibilityShow({
    household,
    responsibility,
}: {
    household: HouseholdSummary;
    responsibility: {
        id: number;
        title: string;
        description?: string | null;
        category?: string | null;
        status: string;
        priority: string;
        scheduled_start_at?: string | null;
        due_at?: string | null;
        estimated_duration_minutes?: number | null;
        effort_level?: string | null;
        planning_load?: number | null;
        coordination_load?: number | null;
        owner: Member | null;
        backup: Member | null;
        created_by?: { id?: number; name?: string | null } | null;
        created_at?: string | null;
        updated_at?: string | null;
        outgoingDependencies: DependencyLink[];
        incomingDependencies: DependencyLink[];
        handovers?: Array<{
            id: number;
            status: string;
            from_name: string;
            to_name: string;
            proposed_at?: string | null;
            decided_at?: string | null;
        }>;
        continuityEvents?: Array<{
            id: number;
            event_type: string;
            actor_name?: string | null;
            occurred_at?: string | null;
            metadata?: Record<string, unknown> | null;
        }>;
        can: { update: boolean; delete: boolean; proposeHandover?: boolean };
    };
}) {
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const destroy = () => {
        setDeleting(true);
        router.delete(
            route('households.responsibilities.destroy', [
                household.id,
                responsibility.id,
            ]),
            {
                onFinish: () => setDeleting(false),
                onSuccess: () => setConfirmDelete(false),
            },
        );
    };

    return (
        <AuthenticatedLayout household={household}>
            <Head title={responsibility.title} />

            <PageHeader
                eyebrow="Responsibility"
                title={responsibility.title}
                description={
                    responsibility.description ??
                    'No description has been added for this responsibility.'
                }
                actions={
                    <>
                        <Button asChild variant="outline">
                            <Link
                                href={route(
                                    'households.responsibilities.index',
                                    household.id,
                                )}
                            >
                                <ArrowLeft aria-hidden="true" />
                                All responsibilities
                            </Link>
                        </Button>
                        {responsibility.can.update && (
                            <Button asChild>
                                <Link
                                    href={route(
                                        'households.responsibilities.edit',
                                        [household.id, responsibility.id],
                                    )}
                                >
                                    <Pencil aria-hidden="true" />
                                    Edit
                                </Link>
                            </Button>
                        )}
                        {responsibility.can.delete && (
                            <Button
                                type="button"
                                variant="destructive"
                                onClick={() => setConfirmDelete(true)}
                            >
                                <Trash2 aria-hidden="true" />
                                Delete
                            </Button>
                        )}
                    </>
                }
            />

            <div className="mt-6 flex flex-wrap items-center gap-2">
                <Badge
                    tone={
                        responsibilityStatusTones[responsibility.status] ??
                        'neutral'
                    }
                >
                    {responsibilityStatusLabels[responsibility.status] ??
                        responsibility.status}
                </Badge>
                <Badge
                    tone={priorityTones[responsibility.priority] ?? 'neutral'}
                >
                    {priorityLabels[responsibility.priority] ??
                        responsibility.priority}{' '}
                    priority
                </Badge>
                {responsibility.category && (
                    <Badge tone="neutral">{responsibility.category}</Badge>
                )}
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <UserRound
                                className="text-primary size-4"
                                aria-hidden="true"
                            />
                            Ownership
                        </CardTitle>
                        <CardDescription>
                            Ownership changes are explicit. A backup is a
                            support role, not an automatic handover.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm">
                        <div className="border-line bg-paper/50 flex items-center justify-between gap-3 rounded-xl border p-3">
                            <div>
                                <p className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                                    Primary owner
                                </p>
                                <p className="text-ink mt-0.5 font-semibold">
                                    {responsibility.owner?.user.name ??
                                        'Unknown member'}
                                </p>
                            </div>
                            <Badge tone="success">Owner</Badge>
                        </div>
                        <div className="border-line bg-paper/50 flex items-center justify-between gap-3 rounded-xl border p-3">
                            <div>
                                <p className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                                    Backup
                                </p>
                                <p className="text-ink mt-0.5 font-semibold">
                                    {responsibility.backup?.user.name ??
                                        'No backup assigned'}
                                </p>
                            </div>
                            <Badge tone="neutral">Backup</Badge>
                        </div>
                        {responsibility.created_by && (
                            <p className="text-ink-muted text-xs">
                                Created by{' '}
                                {responsibility.created_by.name ?? 'a member'}{' '}
                                {responsibility.created_at
                                    ? `on ${formatDateTime(
                                          responsibility.created_at,
                                          household.timezone,
                                      )}`
                                    : ''}
                            </p>
                        )}
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <CalendarClock
                                className="text-primary size-4"
                                aria-hidden="true"
                            />
                            Schedule &amp; effort
                        </CardTitle>
                        <CardDescription>
                            Times are shown in {household.timezone}.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <dl className="grid gap-4 sm:grid-cols-2">
                            <div>
                                <dt className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                                    Scheduled start
                                </dt>
                                <dd className="text-ink mt-1 font-mono text-sm">
                                    {formatDateTime(
                                        responsibility.scheduled_start_at,
                                        household.timezone,
                                    )}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                                    Due
                                </dt>
                                <dd className="text-ink mt-1 font-mono text-sm">
                                    {formatDateTime(
                                        responsibility.due_at,
                                        household.timezone,
                                    )}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                                    Estimated duration
                                </dt>
                                <dd className="text-ink mt-1 text-sm">
                                    {responsibility.estimated_duration_minutes
                                        ? `${responsibility.estimated_duration_minutes} minutes`
                                        : 'Not set'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                                    Effort level
                                </dt>
                                <dd className="text-ink mt-1 text-sm">
                                    {responsibility.effort_level
                                        ? labelFor(
                                              effortLabels,
                                              responsibility.effort_level,
                                          )
                                        : 'Not set'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                                    Planning load
                                </dt>
                                <dd className="text-ink mt-1 text-sm">
                                    {responsibility.planning_load
                                        ? `${responsibility.planning_load} / 10`
                                        : 'Not set'}
                                </dd>
                            </div>
                            <div>
                                <dt className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                                    Coordination load
                                </dt>
                                <dd className="text-ink mt-1 text-sm">
                                    {responsibility.coordination_load
                                        ? `${responsibility.coordination_load} / 10`
                                        : 'Not set'}
                                </dd>
                            </div>
                        </dl>
                    </CardContent>
                </Card>

                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <GitBranch
                                className="text-primary size-4"
                                aria-hidden="true"
                            />
                            Dependencies
                        </CardTitle>
                        <CardDescription>
                            Only relationships your family explicitly records
                            and confirms are shown here.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {responsibility.outgoingDependencies.length === 0 &&
                        responsibility.incomingDependencies.length === 0 ? (
                            <p className="text-ink-soft text-sm">
                                No dependencies recorded for this responsibility
                                yet.
                            </p>
                        ) : (
                            <div className="grid gap-6 md:grid-cols-2">
                                <div>
                                    <h3 className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                                        This responsibility comes before
                                    </h3>
                                    {responsibility.outgoingDependencies
                                        .length === 0 ? (
                                        <p className="text-ink-soft mt-2 text-sm">
                                            None recorded.
                                        </p>
                                    ) : (
                                        <ul className="mt-2 space-y-2">
                                            {responsibility.outgoingDependencies.map(
                                                (dependency) => (
                                                    <li
                                                        key={dependency.id}
                                                        className="border-line bg-paper/50 rounded-lg border p-3 text-sm"
                                                    >
                                                        <Link
                                                            href={route(
                                                                'households.dependencies.show',
                                                                [
                                                                    household.id,
                                                                    dependency.id,
                                                                ],
                                                            )}
                                                            className="text-ink hover:text-primary font-semibold"
                                                        >
                                                            {dependency
                                                                .dependentResponsibility
                                                                ?.title ??
                                                                'Responsibility'}
                                                        </Link>
                                                        <div className="mt-1 flex flex-wrap items-center gap-2">
                                                            <Badge tone="info">
                                                                {relationTypeLabels[
                                                                    dependency
                                                                        .relation_type
                                                                ] ??
                                                                    dependency.relation_type}
                                                            </Badge>
                                                            <Badge
                                                                tone={
                                                                    dependency.confirmed_at
                                                                        ? 'success'
                                                                        : 'warning'
                                                                }
                                                            >
                                                                {dependency.confirmed_at
                                                                    ? 'Confirmed'
                                                                    : 'Awaiting confirmation'}
                                                            </Badge>
                                                        </div>
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    )}
                                </div>
                                <div>
                                    <h3 className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                                        This responsibility depends on
                                    </h3>
                                    {responsibility.incomingDependencies
                                        .length === 0 ? (
                                        <p className="text-ink-soft mt-2 text-sm">
                                            None recorded.
                                        </p>
                                    ) : (
                                        <ul className="mt-2 space-y-2">
                                            {responsibility.incomingDependencies.map(
                                                (dependency) => (
                                                    <li
                                                        key={dependency.id}
                                                        className="border-line bg-paper/50 rounded-lg border p-3 text-sm"
                                                    >
                                                        <Link
                                                            href={route(
                                                                'households.dependencies.show',
                                                                [
                                                                    household.id,
                                                                    dependency.id,
                                                                ],
                                                            )}
                                                            className="text-ink hover:text-primary font-semibold"
                                                        >
                                                            {dependency
                                                                .sourceResponsibility
                                                                ?.title ??
                                                                'Responsibility'}
                                                        </Link>
                                                        <div className="mt-1 flex flex-wrap items-center gap-2">
                                                            <Badge tone="info">
                                                                {relationTypeLabels[
                                                                    dependency
                                                                        .relation_type
                                                                ] ??
                                                                    dependency.relation_type}
                                                            </Badge>
                                                            <Badge
                                                                tone={
                                                                    dependency.confirmed_at
                                                                        ? 'success'
                                                                        : 'warning'
                                                                }
                                                            >
                                                                {dependency.confirmed_at
                                                                    ? 'Confirmed'
                                                                    : 'Awaiting confirmation'}
                                                            </Badge>
                                                        </div>
                                                    </li>
                                                ),
                                            )}
                                        </ul>
                                    )}
                                </div>
                            </div>
                        )}
                        <div className="mt-5 flex flex-wrap gap-2">
                            <Button asChild variant="outline" size="sm">
                                <Link
                                    href={route(
                                        'households.dependencies.create',
                                        household.id,
                                    )}
                                >
                                    Add dependency
                                </Link>
                            </Button>
                            <Button asChild variant="outline" size="sm">
                                <Link
                                    href={`${route('households.ripple-map', household.id)}?focus=${responsibility.id}`}
                                >
                                    <Network aria-hidden="true" />
                                    Open in Ripple Map
                                </Link>
                            </Button>
                            {(responsibility.status === 'planned' ||
                                responsibility.status === 'active') && (
                                <Button asChild size="sm">
                                    <Link
                                        href={`${route('households.plan-b', household.id)}?responsibility=${responsibility.id}`}
                                    >
                                        <Sparkles aria-hidden="true" />
                                        Simulate Plan B
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Handovers & Auditable Continuity History */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <History
                                className="text-primary size-4"
                                aria-hidden="true"
                            />
                            Handovers &amp; continuity history
                        </CardTitle>
                        <CardDescription>
                            Transfers only happen after explicit recipient
                            consent. Past proposals and decisions remain
                            auditable here.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="grid gap-6 md:grid-cols-2">
                        <div>
                            <h3 className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                                Handover proposals
                            </h3>
                            {(responsibility.handovers ?? []).length === 0 ? (
                                <p className="text-ink-soft mt-2 text-sm">
                                    No handovers proposed for this
                                    responsibility yet.
                                </p>
                            ) : (
                                <ul className="mt-2 space-y-2">
                                    {(responsibility.handovers ?? []).map(
                                        (h) => (
                                            <li
                                                key={h.id}
                                                className="border-line bg-paper/50 flex items-center justify-between gap-2 rounded-lg border p-3 text-sm"
                                            >
                                                <div className="min-w-0">
                                                    <Link
                                                        href={route(
                                                            'households.handovers.show',
                                                            [
                                                                household.id,
                                                                h.id,
                                                            ],
                                                        )}
                                                        className="text-ink hover:text-primary font-semibold"
                                                    >
                                                        {h.from_name} →{' '}
                                                        {h.to_name}
                                                    </Link>
                                                    <p className="text-ink-muted mt-0.5 font-mono text-[11px]">
                                                        {formatDateTime(
                                                            h.proposed_at,
                                                            household.timezone,
                                                        )}
                                                    </p>
                                                </div>
                                                <Badge
                                                    tone={
                                                        handoverStatusTones[
                                                            h.status
                                                        ] ?? 'neutral'
                                                    }
                                                >
                                                    {handoverStatusLabels[
                                                        h.status
                                                    ] ?? h.status}
                                                </Badge>
                                            </li>
                                        ),
                                    )}
                                </ul>
                            )}
                            {responsibility.can.proposeHandover && (
                                <Button
                                    asChild
                                    variant="outline"
                                    size="sm"
                                    className="mt-3"
                                >
                                    <Link
                                        href={route(
                                            'households.handovers.index',
                                            household.id,
                                        )}
                                    >
                                        <Handshake aria-hidden="true" />
                                        Manage handovers
                                    </Link>
                                </Button>
                            )}
                        </div>

                        <div>
                            <h3 className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                                Continuity timeline
                            </h3>
                            {(responsibility.continuityEvents ?? []).length ===
                            0 ? (
                                <p className="text-ink-soft mt-2 text-sm">
                                    No continuity events recorded yet.
                                </p>
                            ) : (
                                <ol className="border-line relative mt-2 space-y-3 border-l pl-4">
                                    {(
                                        responsibility.continuityEvents ?? []
                                    ).map((event) => (
                                        <li
                                            key={event.id}
                                            className="relative text-xs"
                                        >
                                            <span
                                                aria-hidden="true"
                                                className="bg-primary ring-surface absolute top-1.5 -left-[21px] size-2 rounded-full ring-4"
                                            />
                                            <p className="text-ink font-semibold">
                                                {continuityEventLabels[
                                                    event.event_type
                                                ] ?? event.event_type}
                                            </p>
                                            <p className="text-ink-muted font-mono text-[10px]">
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
                        </div>
                    </CardContent>
                </Card>
            </div>

            <ConfirmDialog
                open={confirmDelete}
                onOpenChange={setConfirmDelete}
                title={`Delete “${responsibility.title}”?`}
                description="Deleting this responsibility also removes dependencies attached to it. This cannot be undone."
                confirmLabel="Delete responsibility"
                processing={deleting}
                onConfirm={destroy}
            />
        </AuthenticatedLayout>
    );
}

import { PageHeader } from '@/components/page-header';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import {
    availabilityStatusLabels,
    availabilityStatusTones,
    priorityLabels,
    priorityTones,
    relationTypeLabels,
    responsibilityStatusLabels,
    responsibilityStatusTones,
    roleLabel,
} from '@/lib/domain';
import { formatDateTime, formatRelative } from '@/lib/format';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarClock,
    CircleAlert,
    GitBranch,
    ListChecks,
    MailPlus,
    UsersRound,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

interface DashboardProps {
    household: { id: number; name: string; timezone: string };
    households: Array<{ id: number; name: string }>;
    membership: { id: number; role: string };
    members: Array<{
        id: number;
        role: string;
        user: { id?: number; name?: string | null };
    }>;
    summary: {
        members: number;
        responsibilities_total: number;
        responsibilities_planned: number;
        responsibilities_active: number;
        responsibilities_completed: number;
        responsibilities_cancelled: number;
        dependencies_confirmed: number;
        dependencies_unconfirmed: number;
        availability_upcoming: number;
        pending_invitations: number | null;
    };
    upcomingResponsibilities: Array<{
        id: number;
        title: string;
        status: string;
        priority: string;
        due_at?: string | null;
        scheduled_start_at?: string | null;
        owner: { name?: string | null };
        backup: { name?: string | null } | null;
    }>;
    upcomingAvailability: Array<{
        id: number;
        status: string;
        starts_at?: string | null;
        ends_at?: string | null;
        reason_category?: string | null;
        capacity_percentage?: number | null;
        member: { name?: string | null };
    }>;
    unconfirmedDependencies: Array<{
        id: number;
        relation_type: string;
        source: { id?: number; title?: string | null };
        dependent: { id?: number; title?: string | null };
    }>;
    pendingInvitations: Array<{
        id: number;
        email: string;
        role: string;
        expires_at?: string | null;
    }>;
    can: {
        update: boolean;
        inviteMembers: boolean;
        createResponsibilities: boolean;
    };
}

export default function Dashboard({
    household,
    households,
    membership,
    members,
    summary,
    upcomingResponsibilities,
    upcomingAvailability,
    unconfirmedDependencies,
    pendingInvitations,
    can,
}: DashboardProps) {
    const prefersReducedMotion = useReducedMotion();
    const reveal = prefersReducedMotion
        ? {}
        : {
              initial: { opacity: 0, y: 10 },
              animate: { opacity: 1, y: 0 },
              transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] as const },
          };

    const withoutBackup = upcomingResponsibilities.filter(
        (responsibility) => !responsibility.backup,
    );

    return (
        <AuthenticatedLayout household={household}>
            <Head title="Dashboard" />

            <PageHeader
                eyebrow={`${roleLabel(membership.role)} view · ${household.timezone}`}
                title={household.name}
                description="A factual snapshot of responsibilities, availability, and confirmed dependencies in this household."
                actions={
                    can.createResponsibilities ? (
                        <Button asChild>
                            <Link
                                href={route(
                                    'households.responsibilities.create',
                                    household.id,
                                )}
                            >
                                <ListChecks aria-hidden="true" />
                                New responsibility
                            </Link>
                        </Button>
                    ) : undefined
                }
            />

            {households.length > 1 && (
                <div className="mt-5 flex flex-wrap items-center gap-2">
                    <span className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                        Switch household
                    </span>
                    {households.map((item) => (
                        <Link
                            key={item.id}
                            href={route('households.dashboard', item.id)}
                            className={
                                item.id === household.id
                                    ? 'border-midnight bg-midnight text-paper rounded-full border px-3 py-1.5 text-xs font-semibold'
                                    : 'border-line bg-surface text-ink-soft hover:bg-paper rounded-full border px-3 py-1.5 text-xs font-semibold'
                            }
                        >
                            {item.name}
                        </Link>
                    ))}
                </div>
            )}

            <motion.div
                {...reveal}
                className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
            >
                <Card className="p-5">
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                            Members
                        </p>
                        <UsersRound
                            className="text-primary size-4"
                            aria-hidden="true"
                        />
                    </div>
                    <p className="font-display text-ink mt-2 text-3xl font-semibold">
                        {summary.members}
                    </p>
                    <p className="text-ink-soft mt-1 text-xs">
                        Active household members
                    </p>
                </Card>

                <Card className="p-5">
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                            Responsibilities
                        </p>
                        <ListChecks
                            className="text-primary size-4"
                            aria-hidden="true"
                        />
                    </div>
                    <p className="font-display text-ink mt-2 text-3xl font-semibold">
                        {summary.responsibilities_total}
                    </p>
                    <p className="text-ink-soft mt-1 text-xs">
                        {summary.responsibilities_active} active ·{' '}
                        {summary.responsibilities_planned} planned ·{' '}
                        {summary.responsibilities_completed} completed
                    </p>
                </Card>

                <Card className="p-5">
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                            Dependencies
                        </p>
                        <GitBranch
                            className="text-primary size-4"
                            aria-hidden="true"
                        />
                    </div>
                    <p className="font-display text-ink mt-2 text-3xl font-semibold">
                        {summary.dependencies_confirmed}
                    </p>
                    <p className="text-ink-soft mt-1 text-xs">
                        Confirmed · {summary.dependencies_unconfirmed} awaiting
                        confirmation
                    </p>
                </Card>

                <Card className="p-5">
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                            Availability
                        </p>
                        <CalendarClock
                            className="text-primary size-4"
                            aria-hidden="true"
                        />
                    </div>
                    <p className="font-display text-ink mt-2 text-3xl font-semibold">
                        {summary.availability_upcoming}
                    </p>
                    <p className="text-ink-soft mt-1 text-xs">
                        Upcoming windows recorded
                    </p>
                </Card>
            </motion.div>

            <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.65fr)]">
                <div className="space-y-6">
                    <Card>
                        <CardHeader className="flex-row items-start justify-between gap-4">
                            <div>
                                <CardTitle>Upcoming responsibilities</CardTitle>
                                <CardDescription>
                                    Planned and active responsibilities, ordered
                                    by due date.
                                </CardDescription>
                            </div>
                            <Button asChild variant="ghost" size="sm">
                                <Link
                                    href={route(
                                        'households.responsibilities.index',
                                        household.id,
                                    )}
                                >
                                    View all
                                    <ArrowRight aria-hidden="true" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {upcomingResponsibilities.length === 0 ? (
                                <EmptyState
                                    icon={ListChecks}
                                    title="No upcoming responsibilities"
                                    description="Add responsibilities with owners and due dates so changes in availability have clear context."
                                    action={
                                        can.createResponsibilities ? (
                                            <Button asChild size="sm">
                                                <Link
                                                    href={route(
                                                        'households.responsibilities.create',
                                                        household.id,
                                                    )}
                                                >
                                                    Add responsibility
                                                </Link>
                                            </Button>
                                        ) : undefined
                                    }
                                />
                            ) : (
                                <ul className="divide-line divide-y">
                                    {upcomingResponsibilities.map(
                                        (responsibility) => (
                                            <li
                                                key={responsibility.id}
                                                className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                                            >
                                                <div className="min-w-0">
                                                    <Link
                                                        href={route(
                                                            'households.responsibilities.show',
                                                            [
                                                                household.id,
                                                                responsibility.id,
                                                            ],
                                                        )}
                                                        className="text-ink hover:text-primary font-semibold"
                                                    >
                                                        {responsibility.title}
                                                    </Link>
                                                    <p className="text-ink-soft mt-0.5 text-xs">
                                                        Owner:{' '}
                                                        {responsibility.owner
                                                            .name ?? 'Unknown'}
                                                        {responsibility.backup
                                                            ? ` · Backup: ${responsibility.backup.name ?? 'Member'}`
                                                            : ' · No backup assigned'}
                                                    </p>
                                                    {(responsibility.due_at ??
                                                        responsibility.scheduled_start_at) && (
                                                        <p className="text-ink-muted mt-0.5 font-mono text-[11px]">
                                                            {responsibility.due_at
                                                                ? `Due ${formatDateTime(
                                                                      responsibility.due_at,
                                                                      household.timezone,
                                                                  )}`
                                                                : `Starts ${formatDateTime(
                                                                      responsibility.scheduled_start_at,
                                                                      household.timezone,
                                                                  )}`}
                                                        </p>
                                                    )}
                                                </div>
                                                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                                                    <Badge
                                                        tone={
                                                            responsibilityStatusTones[
                                                                responsibility
                                                                    .status
                                                            ] ?? 'neutral'
                                                        }
                                                    >
                                                        {responsibilityStatusLabels[
                                                            responsibility
                                                                .status
                                                        ] ??
                                                            responsibility.status}
                                                    </Badge>
                                                    <Badge
                                                        tone={
                                                            priorityTones[
                                                                responsibility
                                                                    .priority
                                                            ] ?? 'neutral'
                                                        }
                                                    >
                                                        {priorityLabels[
                                                            responsibility
                                                                .priority
                                                        ] ??
                                                            responsibility.priority}
                                                    </Badge>
                                                </div>
                                            </li>
                                        ),
                                    )}
                                </ul>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader className="flex-row items-start justify-between gap-4">
                            <div>
                                <CardTitle>Availability windows</CardTitle>
                                <CardDescription>
                                    Upcoming availability recorded by members.
                                    Missing availability is treated as unknown.
                                </CardDescription>
                            </div>
                            <Button asChild variant="ghost" size="sm">
                                <Link
                                    href={route(
                                        'households.availability.index',
                                        household.id,
                                    )}
                                >
                                    View all
                                    <ArrowRight aria-hidden="true" />
                                </Link>
                            </Button>
                        </CardHeader>
                        <CardContent>
                            {upcomingAvailability.length === 0 ? (
                                <EmptyState
                                    icon={CalendarClock}
                                    title="No upcoming availability recorded"
                                    description="Record availability windows so the household knows who is available, limited, or unavailable."
                                    action={
                                        <Button
                                            asChild
                                            size="sm"
                                            variant="outline"
                                        >
                                            <Link
                                                href={route(
                                                    'households.availability.create',
                                                    household.id,
                                                )}
                                            >
                                                Record availability
                                            </Link>
                                        </Button>
                                    }
                                />
                            ) : (
                                <ul className="divide-line divide-y">
                                    {upcomingAvailability.map((window) => (
                                        <li
                                            key={window.id}
                                            className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                                        >
                                            <div>
                                                <p className="text-ink text-sm font-semibold">
                                                    {window.member.name ??
                                                        'Member'}
                                                </p>
                                                <p className="text-ink-muted mt-0.5 font-mono text-[11px]">
                                                    {formatDateTime(
                                                        window.starts_at,
                                                        household.timezone,
                                                    )}{' '}
                                                    –{' '}
                                                    {formatDateTime(
                                                        window.ends_at,
                                                        household.timezone,
                                                    )}
                                                </p>
                                                {window.reason_category && (
                                                    <p className="text-ink-soft mt-0.5 text-xs">
                                                        Context:{' '}
                                                        {window.reason_category.replace(
                                                            /_/g,
                                                            ' ',
                                                        )}
                                                    </p>
                                                )}
                                            </div>
                                            <Badge
                                                tone={
                                                    availabilityStatusTones[
                                                        window.status
                                                    ] ?? 'neutral'
                                                }
                                            >
                                                {availabilityStatusLabels[
                                                    window.status
                                                ] ?? window.status}
                                                {window.status === 'limited' &&
                                                window.capacity_percentage !==
                                                    null
                                                    ? ` (${window.capacity_percentage}%)`
                                                    : ''}
                                            </Badge>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </CardContent>
                    </Card>
                </div>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">
                                Needs attention
                            </CardTitle>
                            <CardDescription>
                                Clear follow-ups, not scores or judgments.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {unconfirmedDependencies.length === 0 &&
                            withoutBackup.length === 0 ? (
                                <p className="text-success flex items-center gap-2 text-sm">
                                    <CircleAlert
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    No pending confirmations or missing backups
                                    in the current list.
                                </p>
                            ) : (
                                <>
                                    {unconfirmedDependencies.length > 0 && (
                                        <div>
                                            <p className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                                                Dependencies awaiting
                                                confirmation
                                            </p>
                                            <ul className="mt-2 space-y-2">
                                                {unconfirmedDependencies.map(
                                                    (dependency) => (
                                                        <li
                                                            key={dependency.id}
                                                            className="border-warning/35 bg-warning-soft/60 rounded-lg border p-3 text-xs"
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
                                                                {
                                                                    dependency
                                                                        .source
                                                                        .title
                                                                }{' '}
                                                                →{' '}
                                                                {
                                                                    dependency
                                                                        .dependent
                                                                        .title
                                                                }
                                                            </Link>
                                                            <p className="text-ink-soft mt-1">
                                                                {relationTypeLabels[
                                                                    dependency
                                                                        .relation_type
                                                                ] ??
                                                                    dependency.relation_type}{' '}
                                                                · Review and
                                                                confirm
                                                            </p>
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        </div>
                                    )}

                                    {withoutBackup.length > 0 && (
                                        <div>
                                            <p className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                                                No confirmed backup
                                            </p>
                                            <ul className="mt-2 space-y-2">
                                                {withoutBackup.map(
                                                    (responsibility) => (
                                                        <li
                                                            key={
                                                                responsibility.id
                                                            }
                                                            className="border-line bg-paper/60 rounded-lg border p-3 text-xs"
                                                        >
                                                            <Link
                                                                href={route(
                                                                    'households.responsibilities.show',
                                                                    [
                                                                        household.id,
                                                                        responsibility.id,
                                                                    ],
                                                                )}
                                                                className="text-ink hover:text-primary font-semibold"
                                                            >
                                                                {
                                                                    responsibility.title
                                                                }
                                                            </Link>
                                                            <p className="text-ink-soft mt-1">
                                                                Owner:{' '}
                                                                {responsibility
                                                                    .owner
                                                                    .name ??
                                                                    'Unknown'}{' '}
                                                                · Add a backup
                                                                when someone is
                                                                able to help.
                                                            </p>
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                        </div>
                                    )}
                                </>
                            )}
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">
                                Household members
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {members.map((member) => (
                                <div
                                    key={member.id}
                                    className="flex items-center justify-between gap-2 text-sm"
                                >
                                    <span className="text-ink truncate font-medium">
                                        {member.user.name ?? 'Member'}
                                    </span>
                                    <Badge tone="neutral">
                                        {roleLabel(member.role)}
                                    </Badge>
                                </div>
                            ))}
                            <Button
                                asChild
                                variant="outline"
                                size="sm"
                                className="w-full"
                            >
                                <Link
                                    href={route(
                                        'households.show',
                                        household.id,
                                    )}
                                >
                                    Manage members
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>

                    {can.inviteMembers && pendingInvitations.length > 0 && (
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">
                                    Pending invitations
                                </CardTitle>
                                <CardDescription>
                                    Only visible to household owners.
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-3">
                                {pendingInvitations.map((invitation) => (
                                    <div
                                        key={invitation.id}
                                        className="border-line bg-paper/50 rounded-lg border p-3 text-xs"
                                    >
                                        <p className="text-ink truncate font-semibold">
                                            {invitation.email}
                                        </p>
                                        <p className="text-ink-soft mt-0.5">
                                            {roleLabel(invitation.role)} ·
                                            expires{' '}
                                            {formatRelative(
                                                invitation.expires_at,
                                            )}
                                        </p>
                                    </div>
                                ))}
                                <p className="text-ink-muted flex items-start gap-2 text-xs">
                                    <MailPlus
                                        className="mt-0.5 size-3.5 shrink-0"
                                        aria-hidden="true"
                                    />
                                    Invitation links are sent by email and
                                    stored hashed.
                                </p>
                            </CardContent>
                        </Card>
                    )}

                    {!can.update && (
                        <Alert tone="info">
                            Household details and invitations can only be
                            changed by the household owner.
                        </Alert>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

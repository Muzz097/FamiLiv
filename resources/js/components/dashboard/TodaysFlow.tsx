import { MOTION_EASE } from '@/components/motion/MotionPresets';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    coverageStatusMeta,
    formatHouseholdTime,
    type CoverageStatus,
} from '@/lib/dashboard';
import { priorityLabels, priorityTones } from '@/lib/domain';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    CircleDashed,
    Clock,
    GitBranch,
    ListChecks,
    Shield,
    ShieldAlert,
} from 'lucide-react';
import { motion } from 'motion/react';
import type { TodayResponsibilityItem } from './types';

function CoverageIcon({ status }: { status: CoverageStatus }) {
    if (status === 'covered') {
        return <Shield className="size-3.5 shrink-0" aria-hidden="true" />;
    }
    if (status === 'needs_backup') {
        return <ShieldAlert className="size-3.5 shrink-0" aria-hidden="true" />;
    }
    if (status === 'at_risk') {
        return (
            <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
        );
    }
    if (status === 'completed') {
        return (
            <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
        );
    }
    return <CircleDashed className="size-3.5 shrink-0" aria-hidden="true" />;
}

export function TodaysFlow({
    householdId,
    timezone,
    items,
    upcomingCount,
    canCreate,
}: {
    householdId: number;
    timezone: string;
    items: TodayResponsibilityItem[];
    upcomingCount: number;
    canCreate: boolean;
}) {
    return (
        <section
            aria-labelledby="todays-flow-heading"
            className="border-line bg-surface rounded-3xl border p-5 sm:p-7"
        >
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase">
                        Today&apos;s flow
                    </p>
                    <h2
                        id="todays-flow-heading"
                        className="font-display text-ink mt-1 text-2xl font-semibold sm:text-[1.75rem]"
                    >
                        What keeps today moving
                    </h2>
                    <p className="text-ink-soft mt-1 text-sm">
                        Scheduled responsibilities in {timezone}, showing who
                        leads and whether backup coverage is in place.
                    </p>
                </div>

                <Button asChild variant="ghost" size="sm">
                    <Link
                        href={route(
                            'households.responsibilities.index',
                            householdId,
                        )}
                    >
                        All responsibilities
                        <ArrowRight aria-hidden="true" />
                    </Link>
                </Button>
            </div>

            {items.length === 0 ? (
                <div className="border-line bg-canvas/55 mt-6 rounded-2xl border border-dashed p-7 text-center sm:p-10">
                    <span
                        className="bg-surface-elevated text-ink-muted ring-line mx-auto flex size-11 items-center justify-center rounded-2xl ring-1"
                        aria-hidden="true"
                    >
                        <ListChecks className="size-5" />
                    </span>
                    <h3 className="font-display text-ink mt-4 text-xl font-semibold">
                        Nothing scheduled for today
                    </h3>
                    <p className="text-ink-soft mx-auto mt-1.5 max-w-md text-sm leading-relaxed">
                        No responsibilities are due or scheduled on today&apos;s
                        household calendar.
                        {upcomingCount > 0
                            ? ` There ${upcomingCount === 1 ? 'is' : 'are'} ${upcomingCount} active or planned ${upcomingCount === 1 ? 'responsibility' : 'responsibilities'} tracked outside today.`
                            : ' Add a responsibility so everyone knows what matters and who can step in.'}
                    </p>
                    <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                        {canCreate && (
                            <Button asChild size="sm">
                                <Link
                                    href={route(
                                        'households.responsibilities.create',
                                        householdId,
                                    )}
                                >
                                    Add responsibility
                                </Link>
                            </Button>
                        )}
                        {upcomingCount > 0 && (
                            <Button asChild variant="outline" size="sm">
                                <Link
                                    href={route(
                                        'households.responsibilities.index',
                                        householdId,
                                    )}
                                >
                                    View upcoming ({upcomingCount})
                                </Link>
                            </Button>
                        )}
                    </div>
                </div>
            ) : (
                <ol className="relative mt-6 space-y-0">
                    {/* Vertical timeline spine */}
                    <span
                        className="bg-line absolute top-4 bottom-4 left-[11px] hidden w-px sm:block"
                        aria-hidden="true"
                    />
                    {items.map((item, index) => {
                        const startTime = formatHouseholdTime(
                            item.scheduled_start_at,
                            timezone,
                        );
                        const dueTime = formatHouseholdTime(
                            item.due_at,
                            timezone,
                        );
                        const timeLabel = item.is_overdue
                            ? 'Overdue'
                            : startTime && dueTime && startTime !== dueTime
                              ? `${startTime} – ${dueTime}`
                              : (dueTime ?? startTime ?? 'Today');

                        const coverage =
                            coverageStatusMeta[item.coverage_status];
                        const totalDeps =
                            item.confirmed_dependencies_count +
                            item.unconfirmed_dependencies_count;

                        return (
                            <motion.li
                                key={item.id}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    duration: 0.28,
                                    delay: Math.min(index * 0.045, 0.28),
                                    ease: MOTION_EASE,
                                }}
                                className="group relative py-3.5 first:pt-1 last:pb-1 sm:pl-9"
                            >
                                {/* Timeline node dot */}
                                <span
                                    aria-hidden="true"
                                    className={cn(
                                        'ring-surface absolute top-5 left-[5px] hidden size-[13px] rounded-full ring-4 sm:block',
                                        item.coverage_status === 'covered' &&
                                            'bg-success',
                                        item.coverage_status ===
                                            'needs_backup' && 'bg-warm',
                                        item.coverage_status === 'at_risk' &&
                                            'bg-danger',
                                        item.coverage_status === 'completed' &&
                                            'bg-line-strong',
                                        item.coverage_status === 'unassigned' &&
                                            'bg-line-strong',
                                    )}
                                />

                                <div className="border-line/80 group-hover:border-line-strong border-b pb-4 group-last:border-b-0 group-last:pb-0">
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center gap-1 font-mono text-[11px] font-medium',
                                                        item.is_overdue
                                                            ? 'text-danger'
                                                            : 'text-ink-muted',
                                                    )}
                                                >
                                                    <Clock
                                                        className="size-3"
                                                        aria-hidden="true"
                                                    />
                                                    {timeLabel}
                                                </span>
                                                {item.category && (
                                                    <span className="text-ink-muted text-[11px]">
                                                        · {item.category}
                                                    </span>
                                                )}
                                                {item.estimated_duration_minutes && (
                                                    <span className="text-ink-muted font-mono text-[11px]">
                                                        ·{' '}
                                                        {
                                                            item.estimated_duration_minutes
                                                        }
                                                        m
                                                    </span>
                                                )}
                                            </div>

                                            <Link
                                                href={route(
                                                    'households.responsibilities.show',
                                                    [householdId, item.id],
                                                )}
                                                className="text-ink hover:text-primary mt-1 block text-base font-semibold transition-colors"
                                            >
                                                {item.title}
                                            </Link>

                                            <div className="text-ink-soft mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                                                <span>
                                                    Lead:{' '}
                                                    <span className="text-ink font-medium">
                                                        {item.owner.name ??
                                                            'Unassigned'}
                                                    </span>
                                                </span>
                                                <span aria-hidden="true">
                                                    ·
                                                </span>
                                                <span>
                                                    {item.backup ? (
                                                        <>
                                                            Backup:{' '}
                                                            <span className="text-ink font-medium">
                                                                {item.backup
                                                                    .name ??
                                                                    'Assigned'}
                                                            </span>
                                                        </>
                                                    ) : (
                                                        <span className="text-warning font-medium">
                                                            No backup assigned
                                                        </span>
                                                    )}
                                                </span>
                                                {totalDeps > 0 && (
                                                    <>
                                                        <span aria-hidden="true">
                                                            ·
                                                        </span>
                                                        <span className="inline-flex items-center gap-1">
                                                            <GitBranch
                                                                className="size-3"
                                                                aria-hidden="true"
                                                            />
                                                            {totalDeps} linked
                                                            {item.unconfirmed_dependencies_count >
                                                                0 &&
                                                                ` (${item.unconfirmed_dependencies_count} unconfirmed)`}
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:pt-0.5">
                                            <Badge tone={coverage.tone}>
                                                <CoverageIcon
                                                    status={
                                                        item.coverage_status
                                                    }
                                                />
                                                {coverage.label}
                                            </Badge>
                                            {(item.priority === 'critical' ||
                                                item.priority === 'high') && (
                                                <Badge
                                                    tone={
                                                        priorityTones[
                                                            item.priority
                                                        ] ?? 'neutral'
                                                    }
                                                >
                                                    {priorityLabels[
                                                        item.priority
                                                    ] ?? item.priority}
                                                </Badge>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </motion.li>
                        );
                    })}
                </ol>
            )}
        </section>
    );
}

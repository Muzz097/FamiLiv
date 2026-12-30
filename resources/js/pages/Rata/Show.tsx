import { PageHeader } from '@/components/page-header';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { roleLabel } from '@/lib/domain';
import { cn } from '@/lib/utils';
import type { HouseholdSummary } from '@/types';
import { Head, Link } from '@inertiajs/react';
import {
    AlertTriangle,
    CalendarClock,
    Info,
    Scale,
    ShieldCheck,
} from 'lucide-react';

interface RataProfile {
    membership_id: number;
    name: string;
    role: string;
    active_count: number;
    without_backup_count: number;
    dimensions: {
        time: {
            total_minutes: number;
            recorded_count: number;
            missing_count: number;
            coverage_percent: number;
        };
        effort: {
            total_points: number;
            average_points: number | null;
            low_count: number;
            medium_count: number;
            high_count: number;
            recorded_count: number;
            missing_count: number;
            coverage_percent: number;
        };
        planning: {
            total_points: number;
            average_score: number | null;
            recorded_count: number;
            missing_count: number;
            coverage_percent: number;
        };
        coordination: {
            total_points: number;
            average_score: number | null;
            recorded_count: number;
            missing_count: number;
            coverage_percent: number;
        };
        availability: {
            has_records: boolean;
            window_count: number;
            available_minutes: number;
            limited_minutes: number;
            unavailable_minutes: number;
            recorded_minutes: number;
            unrecorded_minutes: number;
            coverage_percent: number;
        };
    };
    data_coverage_percent: number;
    workload_indicator: number | null;
}

interface RataPageProps {
    household: HouseholdSummary;
    rata: {
        period: {
            starts_at: string;
            ends_at: string;
            timezone: string;
            label: string;
        };
        profiles: RataProfile[];
        coverage: {
            total_active_responsibilities: number;
            with_time_estimate: number;
            with_effort_level: number;
            with_planning_load: number;
            with_coordination_load: number;
            with_backup: number;
            members_with_availability: number;
            total_members: number;
        };
        indicators: Array<{
            id: string;
            tone: 'warning' | 'info';
            title: string;
            detail: string;
        }>;
        viewer: {
            membership_id: number;
            restricted: boolean;
        };
        methodology: {
            dimensions: Array<{
                key: string;
                label: string;
                unit: string;
                definition: string;
            }>;
            indicator_weights: Record<string, number>;
            minimum_coverage_percent: number;
            disclaimers: string[];
        };
    };
}

function formatHours(minutes: number): string {
    const hours = Math.round((minutes / 60) * 10) / 10;
    return `${hours} h`;
}

export default function RataShow({ household, rata }: RataPageProps) {
    const maxMinutes = Math.max(
        60,
        ...rata.profiles.map((p) => p.dimensions.time.total_minutes),
    );

    return (
        <AuthenticatedLayout household={household}>
            <Head title={`RATA Workload Insights — ${household.name}`} />

            <PageHeader
                eyebrow="Adaptive responsibility balancing · MVP"
                title="RATA Workload Insights"
                description="A calm, transparent view across five distinct dimensions — Time, Effort, Planning, Coordination, and Availability. Designed to support conversation, never to judge members."
                actions={
                    <Button asChild variant="outline">
                        <Link
                            href={route(
                                'households.responsibilities.index',
                                household.id,
                            )}
                        >
                            Update estimates
                        </Link>
                    </Button>
                }
            />

            {/* Respectful framing disclaimer */}
            <div className="mt-6">
                <Alert
                    tone="info"
                    title="Conversation aid — not a fairness score"
                >
                    Equal task counts do not equal equal effort or mental load,
                    and lower estimated load does not automatically mean more
                    free capacity. Missing estimates are disclosed honestly and
                    never treated as zero.
                </Alert>
            </div>

            {/* Household Data Coverage Summary */}
            <section
                aria-label="Data completeness overview"
                className="border-line bg-surface mt-6 rounded-3xl border p-5 sm:p-6"
            >
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase">
                            Data coverage · {rata.period.label}
                        </p>
                        <h2 className="font-display text-ink mt-1 text-xl font-semibold">
                            What our estimates are based on
                        </h2>
                    </div>
                    <Badge tone="neutral">{rata.period.timezone}</Badge>
                </div>

                <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    <div className="border-line bg-canvas/70 rounded-2xl border p-3.5">
                        <dt className="text-ink-muted font-mono text-[10px] uppercase">
                            Time estimates
                        </dt>
                        <dd className="text-ink mt-1 font-mono text-lg font-semibold">
                            {rata.coverage.with_time_estimate} /{' '}
                            {rata.coverage.total_active_responsibilities}
                        </dd>
                    </div>
                    <div className="border-line bg-canvas/70 rounded-2xl border p-3.5">
                        <dt className="text-ink-muted font-mono text-[10px] uppercase">
                            Effort levels
                        </dt>
                        <dd className="text-ink mt-1 font-mono text-lg font-semibold">
                            {rata.coverage.with_effort_level} /{' '}
                            {rata.coverage.total_active_responsibilities}
                        </dd>
                    </div>
                    <div className="border-line bg-canvas/70 rounded-2xl border p-3.5">
                        <dt className="text-ink-muted font-mono text-[10px] uppercase">
                            Planning load
                        </dt>
                        <dd className="text-ink mt-1 font-mono text-lg font-semibold">
                            {rata.coverage.with_planning_load} /{' '}
                            {rata.coverage.total_active_responsibilities}
                        </dd>
                    </div>
                    <div className="border-line bg-canvas/70 rounded-2xl border p-3.5">
                        <dt className="text-ink-muted font-mono text-[10px] uppercase">
                            Coordination load
                        </dt>
                        <dd className="text-ink mt-1 font-mono text-lg font-semibold">
                            {rata.coverage.with_coordination_load} /{' '}
                            {rata.coverage.total_active_responsibilities}
                        </dd>
                    </div>
                    <div className="border-line bg-canvas/70 rounded-2xl border p-3.5">
                        <dt className="text-ink-muted font-mono text-[10px] uppercase">
                            Availability logged
                        </dt>
                        <dd className="text-ink mt-1 font-mono text-lg font-semibold">
                            {rata.coverage.members_with_availability} /{' '}
                            {rata.coverage.total_members}
                        </dd>
                    </div>
                </dl>
            </section>

            {/* Discussion Indicators */}
            {rata.indicators.length > 0 && (
                <section
                    aria-labelledby="indicators-heading"
                    className="mt-6 space-y-3"
                >
                    <h2
                        id="indicators-heading"
                        className="font-display text-ink text-2xl font-semibold"
                    >
                        Signals worth discussing together
                    </h2>
                    <div className="grid gap-3 md:grid-cols-2">
                        {rata.indicators.map((indicator) => (
                            <div
                                key={indicator.id}
                                className={cn(
                                    'rounded-2xl border p-4 text-sm',
                                    indicator.tone === 'warning'
                                        ? 'border-warm/50 bg-warning-soft/45'
                                        : 'border-line bg-surface',
                                )}
                            >
                                <p className="text-ink flex items-center gap-2 font-semibold">
                                    {indicator.tone === 'warning' ? (
                                        <AlertTriangle
                                            className="text-warning size-4 shrink-0"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <Info
                                            className="text-primary size-4 shrink-0"
                                            aria-hidden="true"
                                        />
                                    )}
                                    {indicator.title}
                                </p>
                                <p className="text-ink-soft mt-1.5 text-xs leading-relaxed">
                                    {indicator.detail}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Individual Member Workload Profiles */}
            <section
                aria-labelledby="profiles-heading"
                className="mt-8 space-y-4"
            >
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2
                        id="profiles-heading"
                        className="font-display text-ink text-2xl font-semibold"
                    >
                        Member workload profiles
                    </h2>
                    <span className="text-ink-muted inline-flex items-center gap-1.5 text-xs">
                        <ShieldCheck className="size-3.5" aria-hidden="true" />
                        Private availability notes are never displayed here.
                    </span>
                </div>

                <div className="grid gap-5 lg:grid-cols-2">
                    {rata.profiles.map((profile) => {
                        const isSelf =
                            profile.membership_id === rata.viewer.membership_id;
                        const timeBarPercent = Math.min(
                            100,
                            Math.round(
                                (profile.dimensions.time.total_minutes /
                                    maxMinutes) *
                                    100,
                            ),
                        );

                        return (
                            <Card key={profile.membership_id}>
                                <CardHeader>
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <CardTitle className="flex items-center gap-2 text-xl">
                                                {profile.name}
                                                {isSelf && (
                                                    <Badge tone="info">
                                                        You
                                                    </Badge>
                                                )}
                                            </CardTitle>
                                            <p className="text-ink-muted mt-1 text-xs">
                                                {roleLabel(profile.role)} ·{' '}
                                                {profile.active_count}{' '}
                                                active/planned{' '}
                                                {profile.active_count === 1
                                                    ? 'responsibility'
                                                    : 'responsibilities'}
                                                {profile.without_backup_count >
                                                0
                                                    ? ` · ${profile.without_backup_count} without backup`
                                                    : ''}
                                            </p>
                                        </div>

                                        <div className="text-right">
                                            <p className="text-ink-muted font-mono text-[10px] uppercase">
                                                Est. indicator
                                            </p>
                                            <p className="text-ink font-mono text-base font-semibold">
                                                {profile.workload_indicator !==
                                                null
                                                    ? `${profile.workload_indicator} / 100`
                                                    : 'Insufficient data'}
                                            </p>
                                            <p className="text-ink-muted font-mono text-[10px]">
                                                Coverage:{' '}
                                                {profile.data_coverage_percent}%
                                            </p>
                                        </div>
                                    </div>
                                </CardHeader>

                                <CardContent className="space-y-4 text-xs">
                                    {/* Time Load */}
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-ink font-semibold">
                                                Time Load
                                            </span>
                                            <span className="text-ink font-mono">
                                                {profile.dimensions.time
                                                    .recorded_count > 0
                                                    ? `${profile.dimensions.time.total_minutes} min (${formatHours(profile.dimensions.time.total_minutes)})`
                                                    : 'Not recorded'}
                                            </span>
                                        </div>
                                        <div className="bg-canvas mt-1.5 h-2 overflow-hidden rounded-full">
                                            <div
                                                className="bg-primary h-full rounded-full transition-all"
                                                style={{
                                                    width: `${timeBarPercent}%`,
                                                }}
                                            />
                                        </div>
                                        {profile.dimensions.time.missing_count >
                                            0 && (
                                            <p className="text-ink-muted mt-1 text-[11px]">
                                                {
                                                    profile.dimensions.time
                                                        .missing_count
                                                }{' '}
                                                task(s) missing duration
                                                estimate.
                                            </p>
                                        )}
                                    </div>

                                    {/* Effort, Planning, Coordination */}
                                    <div className="grid grid-cols-3 gap-2.5">
                                        <div className="border-line bg-canvas/70 rounded-xl border p-3">
                                            <p className="text-ink-muted font-mono text-[10px] uppercase">
                                                Effort
                                            </p>
                                            <p className="text-ink mt-1 font-mono text-sm font-semibold">
                                                {profile.dimensions.effort
                                                    .average_points !== null
                                                    ? `${profile.dimensions.effort.average_points} / 3`
                                                    : '—'}
                                            </p>
                                            <p className="text-ink-muted mt-0.5 text-[10px]">
                                                {
                                                    profile.dimensions.effort
                                                        .recorded_count
                                                }{' '}
                                                recorded
                                            </p>
                                        </div>

                                        <div className="border-line bg-canvas/70 rounded-xl border p-3">
                                            <p className="text-ink-muted font-mono text-[10px] uppercase">
                                                Planning
                                            </p>
                                            <p className="text-ink mt-1 font-mono text-sm font-semibold">
                                                {profile.dimensions.planning
                                                    .average_score !== null
                                                    ? `${profile.dimensions.planning.average_score} / 10`
                                                    : '—'}
                                            </p>
                                            <p className="text-ink-muted mt-0.5 text-[10px]">
                                                {
                                                    profile.dimensions.planning
                                                        .recorded_count
                                                }{' '}
                                                recorded
                                            </p>
                                        </div>

                                        <div className="border-line bg-canvas/70 rounded-xl border p-3">
                                            <p className="text-ink-muted font-mono text-[10px] uppercase">
                                                Coordination
                                            </p>
                                            <p className="text-ink mt-1 font-mono text-sm font-semibold">
                                                {profile.dimensions.coordination
                                                    .average_score !== null
                                                    ? `${profile.dimensions.coordination.average_score} / 10`
                                                    : '—'}
                                            </p>
                                            <p className="text-ink-muted mt-0.5 text-[10px]">
                                                {
                                                    profile.dimensions
                                                        .coordination
                                                        .recorded_count
                                                }{' '}
                                                recorded
                                            </p>
                                        </div>
                                    </div>

                                    {/* Availability constraint (kept separate!) */}
                                    <div className="border-line bg-paper/60 dark:bg-canvas/50 rounded-xl border border-dashed p-3">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-ink inline-flex items-center gap-1.5 font-semibold">
                                                <CalendarClock
                                                    className="text-primary size-3.5"
                                                    aria-hidden="true"
                                                />
                                                Availability constraint (7d)
                                            </span>
                                            <span className="text-ink-muted font-mono text-[10px]">
                                                Not a contribution score
                                            </span>
                                        </div>
                                        {profile.dimensions.availability
                                            .has_records ? (
                                            <div className="text-ink-soft mt-2 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[11px]">
                                                <span className="text-success">
                                                    Available:{' '}
                                                    {formatHours(
                                                        profile.dimensions
                                                            .availability
                                                            .available_minutes,
                                                    )}
                                                </span>
                                                <span className="text-warning">
                                                    Limited:{' '}
                                                    {formatHours(
                                                        profile.dimensions
                                                            .availability
                                                            .limited_minutes,
                                                    )}
                                                </span>
                                                <span className="text-danger">
                                                    Away:{' '}
                                                    {formatHours(
                                                        profile.dimensions
                                                            .availability
                                                            .unavailable_minutes,
                                                    )}
                                                </span>
                                                <span className="text-ink-muted">
                                                    Unrecorded:{' '}
                                                    {formatHours(
                                                        profile.dimensions
                                                            .availability
                                                            .unrecorded_minutes,
                                                    )}
                                                </span>
                                            </div>
                                        ) : (
                                            <p className="text-ink-muted mt-1.5 text-[11px]">
                                                No availability windows recorded
                                                for the next 7 days (treated as
                                                unknown, not fully free).
                                            </p>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            </section>

            {/* Methodology & Disclaimers */}
            <Card className="mt-8">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <Scale
                            className="text-primary size-4"
                            aria-hidden="true"
                        />
                        How RATA dimensions are measured
                    </CardTitle>
                </CardHeader>
                <CardContent className="grid gap-6 text-xs leading-relaxed md:grid-cols-2">
                    <dl className="space-y-2.5">
                        {rata.methodology.dimensions.map((dim) => (
                            <div key={dim.key}>
                                <dt className="text-ink font-semibold">
                                    {dim.label}{' '}
                                    <span className="text-ink-muted font-mono font-normal">
                                        ({dim.unit})
                                    </span>
                                </dt>
                                <dd className="text-ink-soft mt-0.5">
                                    {dim.definition}
                                </dd>
                            </div>
                        ))}
                    </dl>

                    <div className="space-y-4">
                        <div>
                            <p className="text-ink-muted font-mono text-[10px] font-semibold tracking-[0.12em] uppercase">
                                Estimated indicator weights (min{' '}
                                {rata.methodology.minimum_coverage_percent}%
                                coverage)
                            </p>
                            <ul className="text-ink-soft mt-2 space-y-1">
                                {Object.entries(
                                    rata.methodology.indicator_weights,
                                ).map(([k, v]) => (
                                    <li
                                        key={k}
                                        className="flex justify-between"
                                    >
                                        <span className="capitalize">
                                            {k.replace(/_/g, ' ')}
                                        </span>
                                        <span className="text-ink font-mono font-semibold">
                                            {Math.round(v * 100)}%
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <ul className="text-ink-soft space-y-1.5 border-t border-[var(--color-line)] pt-3">
                            {rata.methodology.disclaimers.map((d, i) => (
                                <li
                                    key={i}
                                    className="flex items-start gap-1.5"
                                >
                                    <Info
                                        className="text-primary mt-0.5 size-3.5 shrink-0"
                                        aria-hidden="true"
                                    />
                                    <span>{d}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </CardContent>
            </Card>
        </AuthenticatedLayout>
    );
}

import { Link } from '@inertiajs/react';
import { ArrowRight } from 'lucide-react';
import type { DashboardSnapshot, DashboardSummary } from './types';

export function HouseholdSnapshot({
    householdId,
    snapshot,
    summary,
}: {
    householdId: number;
    snapshot: DashboardSnapshot;
    summary: DashboardSummary;
}) {
    const coverageLabel =
        snapshot.active_planned_total > 0
            ? `${snapshot.active_planned_with_backup} of ${snapshot.active_planned_total}`
            : 'None active';

    return (
        <section
            aria-labelledby="household-snapshot-heading"
            className="border-line bg-surface rounded-3xl border p-5 sm:p-6"
        >
            <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase">
                Household snapshot
            </p>
            <h2
                id="household-snapshot-heading"
                className="font-display text-ink mt-1 text-xl font-semibold"
            >
                Right now
            </h2>

            <dl className="divide-line mt-4 divide-y text-sm">
                <div className="flex items-start justify-between gap-3 py-3 first:pt-1">
                    <div>
                        <dt className="text-ink font-medium">
                            Backup coverage
                        </dt>
                        <dd className="text-ink-muted mt-0.5 text-xs">
                            Active &amp; planned with a backup
                        </dd>
                    </div>
                    <dd className="text-ink shrink-0 font-mono text-sm font-semibold">
                        {coverageLabel}
                    </dd>
                </div>

                <div className="py-3">
                    <div className="flex items-center justify-between gap-3">
                        <dt className="text-ink font-medium">
                            Family capacity
                        </dt>
                        <Link
                            href={route(
                                'households.availability.index',
                                householdId,
                            )}
                            className="text-primary hover:text-primary-strong inline-flex items-center gap-0.5 text-xs font-semibold"
                        >
                            Update
                            <ArrowRight className="size-3" aria-hidden="true" />
                        </Link>
                    </div>
                    <dd className="mt-2 grid grid-cols-2 gap-2 text-xs">
                        <div className="bg-canvas/70 flex items-center justify-between rounded-lg px-2.5 py-1.5">
                            <span className="text-ink-soft">Available</span>
                            <span className="text-ink font-mono font-semibold">
                                {snapshot.capacity.available}
                            </span>
                        </div>
                        <div className="bg-canvas/70 flex items-center justify-between rounded-lg px-2.5 py-1.5">
                            <span className="text-ink-soft">Limited</span>
                            <span className="text-ink font-mono font-semibold">
                                {snapshot.capacity.limited}
                            </span>
                        </div>
                        <div className="bg-canvas/70 flex items-center justify-between rounded-lg px-2.5 py-1.5">
                            <span className="text-ink-soft">Unavailable</span>
                            <span className="text-ink font-mono font-semibold">
                                {snapshot.capacity.unavailable}
                            </span>
                        </div>
                        <div className="bg-canvas/70 flex items-center justify-between rounded-lg px-2.5 py-1.5">
                            <span className="text-ink-soft">Not set</span>
                            <span className="text-ink font-mono font-semibold">
                                {snapshot.capacity.not_set}
                            </span>
                        </div>
                    </dd>
                </div>

                <div className="flex items-start justify-between gap-3 py-3">
                    <div>
                        <dt className="text-ink font-medium">
                            Upcoming changes
                        </dt>
                        <dd className="text-ink-muted mt-0.5 text-xs">
                            Limited or unavailable windows (next 7 days)
                        </dd>
                    </div>
                    <dd className="text-ink shrink-0 font-mono text-sm font-semibold">
                        {snapshot.upcoming_changes_7d}
                    </dd>
                </div>

                <div className="flex items-start justify-between gap-3 py-3 last:pb-1">
                    <div>
                        <dt className="text-ink font-medium">
                            Confirmed links
                        </dt>
                        <dd className="text-ink-muted mt-0.5 text-xs">
                            {summary.dependencies_unconfirmed > 0
                                ? `${summary.dependencies_unconfirmed} awaiting confirmation`
                                : 'No unconfirmed links'}
                        </dd>
                    </div>
                    <dd className="shrink-0 text-right">
                        <Link
                            href={route(
                                'households.dependencies.index',
                                householdId,
                            )}
                            className="text-ink hover:text-primary font-mono text-sm font-semibold transition-colors"
                        >
                            {summary.dependencies_confirmed}
                        </Link>
                    </dd>
                </div>
            </dl>
        </section>
    );
}

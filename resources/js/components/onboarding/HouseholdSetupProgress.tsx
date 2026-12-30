import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarClock,
    CheckCircle2,
    ListChecks,
    Shield,
    UserPlus,
    X,
} from 'lucide-react';

export interface SetupStepOverride {
    done: boolean;
    href?: string;
}

const SETUP_STEPS = [
    {
        step: 1,
        key: 'invite_members',
        title: 'Invite family members',
        description: 'Bring everyone into the same shared space.',
        icon: UserPlus,
    },
    {
        step: 2,
        key: 'add_responsibility',
        title: 'Add the first responsibility',
        description: 'Name what keeps daily life running smoothly.',
        icon: ListChecks,
    },
    {
        step: 3,
        key: 'set_availability',
        title: 'Set availability',
        description: 'Share when schedules are tight or open.',
        icon: CalendarClock,
    },
    {
        step: 4,
        key: 'establish_backup',
        title: 'Establish backup',
        description: 'Agree on who can step in when plans shift.',
        icon: Shield,
    },
] as const;

export function HouseholdSetupProgress({
    completedSteps = 0,
    stepStates,
    onDismiss,
    compact = false,
    className,
}: {
    completedSteps?: number;
    stepStates?: Partial<
        Record<(typeof SETUP_STEPS)[number]['key'], SetupStepOverride>
    >;
    onDismiss?: () => void;
    compact?: boolean;
    className?: string;
}) {
    const completedCount = stepStates
        ? SETUP_STEPS.filter((item) => stepStates[item.key]?.done).length
        : completedSteps;

    return (
        <section
            aria-label="What happens next"
            className={cn(
                'border-line bg-surface rounded-2xl border p-5 sm:p-6',
                className,
            )}
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                    <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase">
                        Progressive setup
                    </p>
                    <span className="bg-canvas text-ink-soft rounded-full px-2 py-0.5 font-mono text-[11px]">
                        {completedCount} of {SETUP_STEPS.length}
                    </span>
                </div>
                <div className="flex items-center gap-2">
                    <span className="text-ink-muted text-xs">
                        Optional — complete at your own pace
                    </span>
                    {onDismiss && (
                        <button
                            type="button"
                            onClick={onDismiss}
                            aria-label="Dismiss setup guide"
                            className="text-ink-muted hover:bg-canvas hover:text-ink rounded-lg p-1 transition-colors"
                        >
                            <X className="size-4" aria-hidden="true" />
                        </button>
                    )}
                </div>
            </div>

            <ol
                className={cn(
                    'mt-4 grid gap-3',
                    compact ? 'grid-cols-1' : 'sm:grid-cols-2 lg:grid-cols-4',
                )}
            >
                {SETUP_STEPS.map((item) => {
                    const Icon = item.icon;
                    const override = stepStates?.[item.key];
                    const done = override
                        ? override.done
                        : item.step <= completedSteps;
                    const href = !done ? override?.href : undefined;

                    const body = (
                        <>
                            <span
                                className={cn(
                                    'flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold',
                                    done
                                        ? 'bg-success-soft text-success'
                                        : 'bg-surface-elevated text-ink-muted ring-line ring-1',
                                )}
                                aria-hidden="true"
                            >
                                {done ? (
                                    <CheckCircle2 className="size-4" />
                                ) : (
                                    <Icon className="size-4" />
                                )}
                            </span>
                            <div className="min-w-0 flex-1">
                                <p className="text-ink flex items-center justify-between gap-1 text-sm font-semibold">
                                    <span>
                                        {item.step}. {item.title}
                                    </span>
                                    {href && (
                                        <ArrowRight
                                            className="text-ink-muted size-3.5 shrink-0"
                                            aria-hidden="true"
                                        />
                                    )}
                                </p>
                                <p className="text-ink-muted mt-0.5 text-xs leading-relaxed">
                                    {item.description}
                                </p>
                            </div>
                        </>
                    );

                    return (
                        <li key={item.step}>
                            {href ? (
                                <Link
                                    href={href}
                                    className="border-line/80 bg-canvas/55 hover:border-line-strong flex h-full items-start gap-3 rounded-xl border p-3.5 transition-colors"
                                >
                                    {body}
                                </Link>
                            ) : (
                                <div className="border-line/80 bg-canvas/55 flex h-full items-start gap-3 rounded-xl border p-3.5">
                                    {body}
                                </div>
                            )}
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}

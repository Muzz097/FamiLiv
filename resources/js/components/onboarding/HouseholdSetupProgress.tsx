import { cn } from '@/lib/utils';
import {
    CalendarClock,
    CheckCircle2,
    ListChecks,
    Shield,
    UserPlus,
} from 'lucide-react';

const SETUP_STEPS = [
    {
        step: 1,
        title: 'Invite family members',
        description: 'Bring everyone into the same shared space.',
        icon: UserPlus,
    },
    {
        step: 2,
        title: 'Add the first responsibility',
        description: 'Name what keeps daily life running smoothly.',
        icon: ListChecks,
    },
    {
        step: 3,
        title: 'Set availability',
        description: 'Share when schedules are tight or open.',
        icon: CalendarClock,
    },
    {
        step: 4,
        title: 'Establish backup',
        description: 'Agree on who can step in when plans shift.',
        icon: Shield,
    },
] as const;

export function HouseholdSetupProgress({
    completedSteps = 0,
    compact = false,
    className,
}: {
    completedSteps?: number;
    compact?: boolean;
    className?: string;
}) {
    return (
        <section
            aria-label="What happens next"
            className={cn(
                'border-line bg-surface rounded-2xl border p-5 sm:p-6',
                className,
            )}
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase">
                    Progressive setup
                </p>
                <span className="text-ink-muted text-xs">
                    Optional — complete at your own pace
                </span>
            </div>

            <ol
                className={cn(
                    'mt-4 grid gap-3',
                    compact ? 'grid-cols-1' : 'sm:grid-cols-2',
                )}
            >
                {SETUP_STEPS.map((item) => {
                    const Icon = item.icon;
                    const done = item.step <= completedSteps;
                    return (
                        <li
                            key={item.step}
                            className="border-line/80 bg-canvas/55 flex items-start gap-3 rounded-xl border p-3.5"
                        >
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
                            <div className="min-w-0">
                                <p className="text-ink text-sm font-semibold">
                                    {item.step}. {item.title}
                                </p>
                                <p className="text-ink-muted mt-0.5 text-xs leading-relaxed">
                                    {item.description}
                                </p>
                            </div>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}

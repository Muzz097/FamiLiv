import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Link } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarClock,
    GitBranch,
    ListChecks,
    Sparkles,
} from 'lucide-react';
import { useState } from 'react';

export function SomethingChangedCta({ householdId }: { householdId: number }) {
    const [open, setOpen] = useState(false);

    return (
        <section
            aria-labelledby="something-changed-heading"
            className="bg-midnight text-paper dark:border-line dark:bg-surface-elevated relative overflow-hidden rounded-3xl p-6 sm:p-7 dark:border"
        >
            {/* Subtle living thread decorative accent */}
            <svg
                viewBox="0 0 220 90"
                className="pointer-events-none absolute right-0 bottom-0 h-20 w-44 opacity-25"
                fill="none"
                aria-hidden="true"
            >
                <path
                    d="M0 78 C 60 72, 110 22, 220 18"
                    stroke="#F5C05A"
                    strokeWidth="2"
                />
                <path
                    d="M30 88 C 95 76, 140 44, 220 40"
                    stroke="#BDE8D5"
                    strokeWidth="1.5"
                />
                <circle cx="122" cy="40" r="3.5" fill="#F5C05A" />
            </svg>

            <div className="relative">
                <p className="text-window-gold font-mono text-[11px] font-medium tracking-[0.14em] uppercase">
                    Continuity check
                </p>
                <h2
                    id="something-changed-heading"
                    className="font-display text-paper mt-2 text-2xl font-semibold"
                >
                    Something changed?
                </h2>
                <p className="text-paper/80 mt-2 text-sm leading-relaxed">
                    Plans shift. Let&apos;s find a way to keep things running.
                </p>

                <Dialog open={open} onOpenChange={setOpen}>
                    <DialogTrigger asChild>
                        <button
                            type="button"
                            className="bg-window-gold text-midnight hover:bg-warm focus-visible:outline-window-gold mt-5 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                        >
                            Review continuity options →
                        </button>
                    </DialogTrigger>

                    <DialogContent className="max-w-xl">
                        <DialogHeader>
                            <DialogTitle className="font-display text-2xl">
                                Continuity options
                            </DialogTitle>
                            <DialogDescription>
                                When a schedule changes, here is what you can do
                                right now using your household&apos;s real
                                records — and which automation flows are planned
                                next.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4">
                            <div>
                                <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase">
                                    Available now
                                </p>
                                <div className="mt-2.5 space-y-2">
                                    <Link
                                        href={route(
                                            'households.availability.create',
                                            householdId,
                                        )}
                                        onClick={() => setOpen(false)}
                                        className="border-line bg-canvas/60 hover:border-line-strong flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors"
                                    >
                                        <span className="flex items-start gap-3">
                                            <CalendarClock
                                                className="text-primary mt-0.5 size-4 shrink-0"
                                                aria-hidden="true"
                                            />
                                            <span>
                                                <span className="text-ink block text-sm font-semibold">
                                                    Update availability
                                                </span>
                                                <span className="text-ink-soft mt-0.5 block text-xs">
                                                    Mark limited or unavailable
                                                    time so every window stays
                                                    accurate.
                                                </span>
                                            </span>
                                        </span>
                                        <ArrowRight
                                            className="text-ink-muted size-4 shrink-0"
                                            aria-hidden="true"
                                        />
                                    </Link>

                                    <Link
                                        href={route(
                                            'households.responsibilities.index',
                                            householdId,
                                        )}
                                        onClick={() => setOpen(false)}
                                        className="border-line bg-canvas/60 hover:border-line-strong flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors"
                                    >
                                        <span className="flex items-start gap-3">
                                            <ListChecks
                                                className="text-primary mt-0.5 size-4 shrink-0"
                                                aria-hidden="true"
                                            />
                                            <span>
                                                <span className="text-ink block text-sm font-semibold">
                                                    Review owners &amp; backups
                                                </span>
                                                <span className="text-ink-soft mt-0.5 block text-xs">
                                                    Check active
                                                    responsibilities and assign
                                                    backups where needed.
                                                </span>
                                            </span>
                                        </span>
                                        <ArrowRight
                                            className="text-ink-muted size-4 shrink-0"
                                            aria-hidden="true"
                                        />
                                    </Link>

                                    <Link
                                        href={route(
                                            'households.dependencies.index',
                                            householdId,
                                        )}
                                        onClick={() => setOpen(false)}
                                        className="border-line bg-canvas/60 hover:border-line-strong flex items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors"
                                    >
                                        <span className="flex items-start gap-3">
                                            <GitBranch
                                                className="text-primary mt-0.5 size-4 shrink-0"
                                                aria-hidden="true"
                                            />
                                            <span>
                                                <span className="text-ink block text-sm font-semibold">
                                                    Confirm dependency links
                                                </span>
                                                <span className="text-ink-soft mt-0.5 block text-xs">
                                                    Verify which
                                                    responsibilities depend on
                                                    each other.
                                                </span>
                                            </span>
                                        </span>
                                        <ArrowRight
                                            className="text-ink-muted size-4 shrink-0"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </div>
                            </div>

                            <div className="border-line bg-paper/70 dark:bg-canvas/50 rounded-xl border border-dashed p-3.5">
                                <p className="text-ink-muted flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.14em] uppercase">
                                    <Sparkles
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                    Planned next (not yet active)
                                </p>
                                <p className="text-ink-soft mt-1.5 text-xs leading-relaxed">
                                    Interactive Ripple Map visualization, Plan B
                                    recovery simulation, and consent-based Smart
                                    Handover proposals will appear here in
                                    upcoming phases. No automatic reassignment
                                    occurs.
                                </p>
                            </div>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>
        </section>
    );
}

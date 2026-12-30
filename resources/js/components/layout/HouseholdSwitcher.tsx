import { dropdownVariants } from '@/components/motion/MotionPresets';
import { cn } from '@/lib/utils';
import type { HouseholdSummary, SharedHousehold } from '@/types';
import { Link } from '@inertiajs/react';
import { Check, ChevronsUpDown, Home, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

export function HouseholdSwitcher({
    currentHousehold,
    households,
    collapsed = false,
    className,
}: {
    currentHousehold: HouseholdSummary;
    households: SharedHousehold[];
    collapsed?: boolean;
    className?: string;
}) {
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!open) return;

        const onPointerDown = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setOpen(false);
            }
        };

        document.addEventListener('mousedown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('mousedown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open]);

    const initial =
        currentHousehold.name.trim().slice(0, 1).toUpperCase() || 'H';

    return (
        <div ref={containerRef} className={cn('relative', className)}>
            <button
                type="button"
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
                aria-haspopup="menu"
                aria-label={`Active household: ${currentHousehold.name}. Switch household`}
                title={collapsed ? currentHousehold.name : undefined}
                className={cn(
                    'border-line bg-surface-elevated text-ink hover:border-line-strong focus-visible:outline-primary flex w-full items-center gap-2.5 rounded-xl border text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2',
                    collapsed ? 'justify-center p-2' : 'px-3 py-2.5',
                )}
            >
                <span
                    className="bg-primary-soft text-primary dark:bg-primary/20 dark:text-window-gold flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
                    aria-hidden="true"
                >
                    {initial}
                </span>
                {!collapsed && (
                    <>
                        <span className="min-w-0 flex-1">
                            <span className="text-ink-muted block text-[10px] font-semibold tracking-[0.14em] uppercase">
                                Household
                            </span>
                            <span className="text-ink block truncate text-sm font-semibold">
                                {currentHousehold.name}
                            </span>
                        </span>
                        <ChevronsUpDown
                            className="text-ink-muted size-4 shrink-0"
                            aria-hidden="true"
                        />
                    </>
                )}
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        role="menu"
                        aria-label="Switch household"
                        variants={dropdownVariants}
                        initial="initial"
                        animate="animate"
                        exit="exit"
                        className={cn(
                            'border-line bg-surface-elevated shadow-float absolute z-50 mt-2 w-64 overflow-hidden rounded-xl border p-1.5',
                            collapsed ? 'top-0 left-full mt-0 ml-2' : 'left-0',
                        )}
                    >
                        <p className="text-ink-muted px-2.5 pt-1.5 pb-1 text-[10px] font-semibold tracking-[0.14em] uppercase">
                            Your households
                        </p>
                        <div className="max-h-60 space-y-0.5 overflow-y-auto">
                            {households.map((item) => {
                                const isCurrent =
                                    item.id === currentHousehold.id;
                                return (
                                    <Link
                                        key={item.id}
                                        href={route(
                                            'households.dashboard',
                                            item.id,
                                        )}
                                        role="menuitem"
                                        onClick={() => setOpen(false)}
                                        className={cn(
                                            'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors',
                                            isCurrent
                                                ? 'bg-primary-soft text-primary-strong dark:text-ink font-semibold'
                                                : 'text-ink hover:bg-canvas',
                                        )}
                                    >
                                        <Home
                                            className="text-ink-muted size-4 shrink-0"
                                            aria-hidden="true"
                                        />
                                        <span className="min-w-0 flex-1 truncate">
                                            {item.name}
                                        </span>
                                        {isCurrent && (
                                            <Check
                                                className="text-success size-4 shrink-0"
                                                aria-hidden="true"
                                            />
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                        <div className="border-line mt-1.5 border-t pt-1.5">
                            <Link
                                href={route('households.create')}
                                role="menuitem"
                                onClick={() => setOpen(false)}
                                className="text-primary hover:bg-primary-soft/70 flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-semibold transition-colors"
                            >
                                <Plus
                                    className="size-4 shrink-0"
                                    aria-hidden="true"
                                />
                                New household
                            </Link>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

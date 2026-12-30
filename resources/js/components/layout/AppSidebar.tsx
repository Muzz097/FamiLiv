import ApplicationLogo from '@/components/application-logo';
import { ThemeSwitcher } from '@/components/theme/ThemeSwitcher';
import { cn } from '@/lib/utils';
import type { HouseholdSummary, SharedHousehold } from '@/types';
import { Link } from '@inertiajs/react';
import { PanelLeftClose, PanelLeftOpen, Settings } from 'lucide-react';
import { motion } from 'motion/react';
import { HouseholdSwitcher } from './HouseholdSwitcher';
import { buildContinuityNav, type PrimaryNavItem } from './navigation';

export function AppSidebar({
    navItems,
    currentHousehold,
    households,
    collapsed,
    onToggleCollapse,
}: {
    navItems: PrimaryNavItem[];
    currentHousehold: HouseholdSummary;
    households: SharedHousehold[];
    collapsed: boolean;
    onToggleCollapse: () => void;
}) {
    const settingsActive = route().current('profile.*');
    const continuityItems = buildContinuityNav(currentHousehold);

    return (
        <aside
            aria-label="Application navigation"
            className={cn(
                'border-line bg-surface sticky top-0 hidden h-screen shrink-0 flex-col border-r transition-[width] duration-200 ease-out md:flex',
                // Tablet stays compact icon rail; desktop respects user expand/collapse toggle
                'md:w-[76px]',
                collapsed ? 'lg:w-[76px]' : 'lg:w-64',
            )}
        >
            {/* Brand + collapse control */}
            <div className="border-line/80 flex h-16 shrink-0 items-center justify-between gap-2 border-b px-3.5">
                <Link
                    href={route('households.dashboard', currentHousehold.id)}
                    aria-label="FamiLiv home"
                    className={cn(
                        'focus-visible:outline-primary flex min-w-0 items-center rounded-lg focus-visible:outline-2',
                        collapsed ? 'lg:mx-auto' : 'md:mx-auto lg:mx-0',
                    )}
                >
                    <span
                        className={cn('hidden', !collapsed && 'lg:inline-flex')}
                    >
                        <ApplicationLogo />
                    </span>
                    <span
                        className={cn('inline-flex', !collapsed && 'lg:hidden')}
                    >
                        <span
                            className="bg-midnight text-paper dark:bg-surface-elevated dark:ring-line flex size-9 items-center justify-center rounded-[10px] dark:ring-1"
                            aria-hidden="true"
                        >
                            <svg
                                viewBox="0 0 24 24"
                                className="size-5"
                                fill="none"
                            >
                                <path
                                    d="M5 11.5 12 5l7 6.5"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                                <path
                                    d="M7.5 10.5V18a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1v-7.5"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                                <circle
                                    cx="12"
                                    cy="13.5"
                                    r="1.6"
                                    fill="#BDE8D5"
                                />
                            </svg>
                        </span>
                    </span>
                </Link>

                <button
                    type="button"
                    onClick={onToggleCollapse}
                    aria-label={
                        collapsed ? 'Expand sidebar' : 'Collapse sidebar'
                    }
                    title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                    className="text-ink-muted hover:bg-canvas hover:text-ink focus-visible:outline-primary hidden size-8 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 lg:inline-flex"
                >
                    {collapsed ? (
                        <PanelLeftOpen className="size-4" aria-hidden="true" />
                    ) : (
                        <PanelLeftClose className="size-4" aria-hidden="true" />
                    )}
                </button>
            </div>

            {/* Household Switcher */}
            <div className="shrink-0 px-3 pt-4 pb-2">
                <div className={cn('hidden', !collapsed && 'lg:block')}>
                    <HouseholdSwitcher
                        currentHousehold={currentHousehold}
                        households={households}
                    />
                </div>
                <div className={cn('block', !collapsed && 'lg:hidden')}>
                    <HouseholdSwitcher
                        currentHousehold={currentHousehold}
                        households={households}
                        collapsed
                    />
                </div>
            </div>

            {/* Primary Navigation */}
            <nav
                aria-label="Primary"
                className="flex-1 space-y-1 overflow-y-auto px-3 py-3"
            >
                {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.key}
                            href={item.href}
                            aria-current={item.active ? 'page' : undefined}
                            aria-label={item.label}
                            title={item.label}
                            className={cn(
                                'group focus-visible:outline-primary relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2',
                                'md:justify-center',
                                !collapsed && 'lg:justify-start',
                                item.active
                                    ? 'bg-primary-soft text-primary-strong dark:text-ink'
                                    : 'text-ink-soft hover:bg-canvas hover:text-ink',
                            )}
                        >
                            {item.active && (
                                <motion.span
                                    layoutId="sidebar-active-indicator"
                                    aria-hidden="true"
                                    className="bg-primary absolute top-2 bottom-2 left-0 w-1 rounded-r-full"
                                    transition={{
                                        duration: 0.22,
                                        ease: [0.22, 1, 0.36, 1],
                                    }}
                                />
                            )}
                            <Icon
                                className={cn(
                                    'size-5 shrink-0 transition-colors',
                                    item.active
                                        ? 'text-primary'
                                        : 'text-ink-muted group-hover:text-ink',
                                )}
                                aria-hidden="true"
                            />
                            <span
                                className={cn(
                                    'hidden truncate',
                                    !collapsed && 'lg:inline',
                                )}
                            >
                                {item.label}
                            </span>
                        </Link>
                    );
                })}

                {continuityItems.length > 0 && (
                    <div className="border-line/70 mt-4 border-t pt-4">
                        <p
                            className={cn(
                                'text-ink-muted mb-1.5 hidden px-3 font-mono text-[10px] font-semibold tracking-[0.14em] uppercase',
                                !collapsed && 'lg:block',
                            )}
                        >
                            Continuity
                        </p>
                        <div className="space-y-1">
                            {continuityItems.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <Link
                                        key={item.key}
                                        href={item.href}
                                        aria-current={
                                            item.active ? 'page' : undefined
                                        }
                                        aria-label={item.label}
                                        title={item.label}
                                        className={cn(
                                            'group focus-visible:outline-primary relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2',
                                            'md:justify-center',
                                            !collapsed && 'lg:justify-start',
                                            item.active
                                                ? 'bg-primary-soft text-primary-strong dark:text-ink font-semibold'
                                                : 'text-ink-soft hover:bg-canvas hover:text-ink',
                                        )}
                                    >
                                        <Icon
                                            className={cn(
                                                'size-4 shrink-0 transition-colors',
                                                item.active
                                                    ? 'text-primary'
                                                    : 'text-ink-muted group-hover:text-ink',
                                            )}
                                            aria-hidden="true"
                                        />
                                        <span
                                            className={cn(
                                                'hidden truncate',
                                                !collapsed && 'lg:inline',
                                            )}
                                        >
                                            {item.label}
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                )}
            </nav>

            {/* Bottom Controls: Theme + Settings */}
            <div className="border-line/80 shrink-0 space-y-2 border-t p-3">
                <div className={cn('hidden', !collapsed && 'lg:block')}>
                    <ThemeSwitcher />
                </div>

                <Link
                    href={route('profile.edit')}
                    aria-current={settingsActive ? 'page' : undefined}
                    aria-label="Settings"
                    title="Settings"
                    className={cn(
                        'focus-visible:outline-primary flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition-colors duration-150 focus-visible:outline-2',
                        'md:justify-center',
                        !collapsed && 'lg:justify-start',
                        settingsActive
                            ? 'bg-canvas text-ink'
                            : 'text-ink-soft hover:bg-canvas hover:text-ink',
                    )}
                >
                    <Settings
                        className="text-ink-muted size-4 shrink-0"
                        aria-hidden="true"
                    />
                    <span
                        className={cn(
                            'hidden truncate',
                            !collapsed && 'lg:inline',
                        )}
                    >
                        Settings
                    </span>
                </Link>
            </div>
        </aside>
    );
}

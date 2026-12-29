import ApplicationLogo from '@/components/application-logo';
import { Alert } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import type { HouseholdSummary, PageProps } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    CalendarClock,
    ChevronDown,
    GitBranch,
    LayoutDashboard,
    ListChecks,
    LogOut,
    Menu,
    Settings,
    ShieldCheck,
    UsersRound,
    X,
} from 'lucide-react';
import { type PropsWithChildren, useEffect, useState } from 'react';

type TabKey =
    | 'dashboard'
    | 'members'
    | 'responsibilities'
    | 'availability'
    | 'dependencies';

export default function AuthenticatedLayout({
    children,
    household,
}: PropsWithChildren<{ household?: HouseholdSummary | null }>) {
    const page = usePage<PageProps>();
    const { auth, flash } = page.props;
    const user = auth.user;
    const [mobileOpen, setMobileOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [dismissedFlash, setDismissedFlash] = useState<string | null>(null);

    useEffect(() => {
        setMobileOpen(false);
        setUserMenuOpen(false);
    }, [page.url]);

    const flashKey = `${flash?.success ?? ''}|${flash?.error ?? ''}|${flash?.status ?? ''}`;
    const showFlash = dismissedFlash !== flashKey;

    const householdTabs: Array<{
        key: TabKey;
        label: string;
        icon: typeof LayoutDashboard;
        href: string;
        active: boolean;
    }> = household
        ? [
              {
                  key: 'dashboard',
                  label: 'Overview',
                  icon: LayoutDashboard,
                  href: route('households.dashboard', household.id),
                  active: route().current('households.dashboard'),
              },
              {
                  key: 'members',
                  label: 'Members',
                  icon: UsersRound,
                  href: route('households.show', household.id),
                  active: route().current('households.show'),
              },
              {
                  key: 'responsibilities',
                  label: 'Responsibilities',
                  icon: ListChecks,
                  href: route(
                      'households.responsibilities.index',
                      household.id,
                  ),
                  active: route().current('households.responsibilities.*'),
              },
              {
                  key: 'availability',
                  label: 'Availability',
                  icon: CalendarClock,
                  href: route('households.availability.index', household.id),
                  active: route().current('households.availability.*'),
              },
              {
                  key: 'dependencies',
                  label: 'Dependencies',
                  icon: GitBranch,
                  href: route('households.dependencies.index', household.id),
                  active: route().current('households.dependencies.*'),
              },
          ]
        : [];

    return (
        <div className="bg-canvas flex min-h-screen flex-col">
            <a
                href="#main-content"
                className="sr-only-focusable bg-midnight text-paper absolute top-4 left-4 z-50 rounded-lg px-4 py-2 text-sm font-semibold"
            >
                Skip to main content
            </a>

            <header className="border-line bg-canvas/95 sticky top-0 z-40 border-b backdrop-blur">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                    <div className="flex min-w-0 items-center gap-6">
                        <Link
                            href={route('dashboard')}
                            className="focus-visible:outline-primary rounded-lg focus-visible:outline-2"
                            aria-label="FamiLiv dashboard"
                        >
                            <ApplicationLogo />
                        </Link>
                        <nav
                            aria-label="Primary"
                            className="hidden items-center gap-1 md:flex"
                        >
                            <Link
                                href={route('dashboard')}
                                className={cn(
                                    'rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
                                    route().current('dashboard')
                                        ? 'bg-midnight text-paper'
                                        : 'text-ink-soft hover:bg-paper hover:text-ink',
                                )}
                            >
                                Dashboard
                            </Link>
                            <Link
                                href={route('households.index')}
                                className={cn(
                                    'rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
                                    route().current('households.index') ||
                                        route().current('households.create') ||
                                        route().current('households.edit')
                                        ? 'bg-midnight text-paper'
                                        : 'text-ink-soft hover:bg-paper hover:text-ink',
                                )}
                            >
                                Households
                            </Link>
                        </nav>
                    </div>

                    <div className="hidden items-center gap-2 md:flex">
                        {household && (
                            <span className="border-line bg-surface text-ink-soft hidden max-w-48 truncate rounded-full border px-3 py-1.5 text-xs font-semibold lg:inline-flex">
                                {household.name}
                            </span>
                        )}
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() =>
                                    setUserMenuOpen((current) => !current)
                                }
                                aria-expanded={userMenuOpen}
                                aria-haspopup="menu"
                                className="text-ink hover:bg-paper inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors"
                            >
                                <span className="bg-mint text-midnight flex size-8 items-center justify-center rounded-full text-xs font-bold">
                                    {(user?.name ?? 'U')
                                        .slice(0, 1)
                                        .toUpperCase()}
                                </span>
                                <span className="max-w-36 truncate">
                                    {user?.name}
                                </span>
                                <ChevronDown
                                    className="text-ink-muted size-4"
                                    aria-hidden="true"
                                />
                            </button>
                            {userMenuOpen && (
                                <div
                                    role="menu"
                                    className="border-line bg-surface-strong shadow-float absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border p-1.5"
                                >
                                    <div className="border-line border-b px-3 py-2">
                                        <p className="text-ink truncate text-sm font-semibold">
                                            {user?.name}
                                        </p>
                                        <p className="text-ink-muted truncate text-xs">
                                            {user?.email}
                                        </p>
                                    </div>
                                    <Link
                                        href={route('profile.edit')}
                                        role="menuitem"
                                        className="text-ink hover:bg-paper mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm"
                                    >
                                        <Settings
                                            className="text-ink-muted size-4"
                                            aria-hidden="true"
                                        />
                                        Profile settings
                                    </Link>
                                    <Link
                                        href={route('logout')}
                                        method="post"
                                        as="button"
                                        role="menuitem"
                                        className="text-danger hover:bg-danger-soft flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm"
                                    >
                                        <LogOut
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                        Sign out
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>

                    <button
                        type="button"
                        className="text-ink hover:bg-paper inline-flex size-10 items-center justify-center rounded-lg md:hidden"
                        onClick={() => setMobileOpen((current) => !current)}
                        aria-expanded={mobileOpen}
                        aria-label={
                            mobileOpen ? 'Close navigation' : 'Open navigation'
                        }
                    >
                        {mobileOpen ? (
                            <X className="size-5" aria-hidden="true" />
                        ) : (
                            <Menu className="size-5" aria-hidden="true" />
                        )}
                    </button>
                </div>

                {household && (
                    <div className="border-line/80 border-t">
                        <div className="mx-auto max-w-7xl overflow-x-auto px-4 sm:px-6 lg:px-8">
                            <nav
                                aria-label={`${household.name} navigation`}
                                className="flex min-w-max items-center gap-1 py-2"
                            >
                                {householdTabs.map((tab) => {
                                    const Icon = tab.icon;
                                    return (
                                        <Link
                                            key={tab.key}
                                            href={tab.href}
                                            aria-current={
                                                tab.active ? 'page' : undefined
                                            }
                                            className={cn(
                                                'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
                                                tab.active
                                                    ? 'bg-primary-soft text-primary-strong'
                                                    : 'text-ink-soft hover:bg-paper hover:text-ink',
                                            )}
                                        >
                                            <Icon
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                            {tab.label}
                                        </Link>
                                    );
                                })}
                            </nav>
                        </div>
                    </div>
                )}

                {mobileOpen && (
                    <div className="border-line bg-surface border-t px-4 py-4 md:hidden">
                        <p className="text-ink-muted mb-2 px-2 text-xs font-semibold tracking-wide uppercase">
                            {user?.name}
                        </p>
                        <nav aria-label="Mobile" className="space-y-1">
                            <Link
                                href={route('dashboard')}
                                className="text-ink hover:bg-paper block rounded-lg px-3 py-2 text-sm font-semibold"
                            >
                                Dashboard
                            </Link>
                            <Link
                                href={route('households.index')}
                                className="text-ink hover:bg-paper block rounded-lg px-3 py-2 text-sm font-semibold"
                            >
                                Households
                            </Link>
                            <Link
                                href={route('profile.edit')}
                                className="text-ink hover:bg-paper block rounded-lg px-3 py-2 text-sm font-semibold"
                            >
                                Profile settings
                            </Link>
                            <Link
                                href={route('logout')}
                                method="post"
                                as="button"
                                className="text-danger hover:bg-danger-soft block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold"
                            >
                                Sign out
                            </Link>
                        </nav>
                    </div>
                )}
            </header>

            <main
                id="main-content"
                className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8 lg:py-10"
            >
                {showFlash && (
                    <div className="mb-6 space-y-3">
                        {flash?.success && (
                            <div className="flex items-start justify-between gap-3">
                                <Alert tone="success" className="flex-1">
                                    {flash.success}
                                </Alert>
                                <button
                                    type="button"
                                    onClick={() => setDismissedFlash(flashKey)}
                                    className="text-ink-soft hover:bg-paper rounded-lg px-2 py-1 text-xs font-semibold"
                                >
                                    Dismiss
                                </button>
                            </div>
                        )}
                        {flash?.error && (
                            <Alert tone="danger">{flash.error}</Alert>
                        )}
                        {flash?.status && !flash?.success && (
                            <Alert tone="info">{flash.status}</Alert>
                        )}
                    </div>
                )}
                {children}
            </main>

            <footer className="border-line bg-surface/60 border-t">
                <div className="text-ink-muted mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                    <span>
                        FamiLiv · Saat rencana berubah, rumah tetap berjalan.
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <ShieldCheck className="size-3.5" aria-hidden="true" />
                        Household data is visible only to its members.
                    </span>
                </div>
            </footer>
        </div>
    );
}

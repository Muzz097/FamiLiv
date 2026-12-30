import { AppHeader } from '@/components/layout/AppHeader';
import { AppSidebar } from '@/components/layout/AppSidebar';
import { MobileNavigation } from '@/components/layout/MobileNavigation';
import { buildPrimaryNav } from '@/components/layout/navigation';
import { Alert } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import type { HouseholdSummary, PageProps } from '@/types';
import { usePage } from '@inertiajs/react';
import { ShieldCheck, X } from 'lucide-react';
import { type PropsWithChildren, useEffect, useState } from 'react';

const SIDEBAR_STORAGE_KEY = 'familiv-sidebar-collapsed';

export default function AuthenticatedLayout({
    children,
    household,
}: PropsWithChildren<{ household?: HouseholdSummary | null }>) {
    const page = usePage<PageProps>();
    const {
        auth,
        flash,
        currentHousehold: sharedHousehold,
        households = [],
        pendingInvitations = [],
        pendingHandovers = [],
    } = page.props;
    const user = auth.user;

    const activeHousehold = household ?? sharedHousehold ?? null;
    const navItems = buildPrimaryNav(activeHousehold);
    const hasShellNavigation = Boolean(activeHousehold && navItems.length > 0);

    const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
        if (typeof window === 'undefined') {
            return false;
        }
        try {
            return window.localStorage.getItem(SIDEBAR_STORAGE_KEY) === 'true';
        } catch {
            return false;
        }
    });
    const [dismissedFlash, setDismissedFlash] = useState<string | null>(null);

    useEffect(() => {
        try {
            window.localStorage.setItem(
                SIDEBAR_STORAGE_KEY,
                String(sidebarCollapsed),
            );
        } catch {
            // Ignore storage errors.
        }
    }, [sidebarCollapsed]);

    const flashKey = `${flash?.success ?? ''}|${flash?.error ?? ''}|${flash?.status ?? ''}`;
    const showFlash = dismissedFlash !== flashKey;

    return (
        <div className="bg-canvas text-ink flex min-h-screen w-full overflow-x-clip">
            <a
                href="#main-content"
                className="sr-only-focusable bg-midnight text-paper dark:bg-primary absolute top-4 left-4 z-50 rounded-lg px-4 py-2 text-sm font-semibold dark:text-white"
            >
                Skip to main content
            </a>

            {hasShellNavigation && activeHousehold && (
                <AppSidebar
                    navItems={navItems}
                    currentHousehold={activeHousehold}
                    households={households}
                    collapsed={sidebarCollapsed}
                    onToggleCollapse={() =>
                        setSidebarCollapsed((current) => !current)
                    }
                />
            )}

            <div className="flex min-w-0 flex-1 flex-col">
                <AppHeader
                    user={user}
                    currentHousehold={activeHousehold}
                    households={households}
                    pendingInvitations={pendingInvitations}
                    pendingHandovers={pendingHandovers}
                    minimal={!hasShellNavigation}
                />

                <main
                    id="main-content"
                    className={cn(
                        'mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-9',
                        hasShellNavigation && 'pb-24 md:pb-10',
                    )}
                >
                    {showFlash &&
                        (flash?.success || flash?.error || flash?.status) && (
                            <div className="mb-6 space-y-3">
                                {flash?.success && (
                                    <div className="flex items-start gap-2">
                                        <Alert
                                            tone="success"
                                            className="flex-1"
                                        >
                                            {flash.success}
                                        </Alert>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                setDismissedFlash(flashKey)
                                            }
                                            aria-label="Dismiss notification"
                                            className="text-ink-muted hover:bg-surface hover:text-ink rounded-lg p-2 transition-colors"
                                        >
                                            <X
                                                className="size-4"
                                                aria-hidden="true"
                                            />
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

                <footer
                    className={cn(
                        'border-line bg-surface/50 border-t',
                        hasShellNavigation && 'mb-16 md:mb-0',
                    )}
                >
                    <div className="text-ink-muted mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                        <span>
                            FamiLiv · Saat rencana berubah, rumah tetap
                            berjalan.
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <ShieldCheck
                                className="size-3.5"
                                aria-hidden="true"
                            />
                            Household data is visible only to its members.
                        </span>
                    </div>
                </footer>
            </div>

            {hasShellNavigation && <MobileNavigation navItems={navItems} />}
        </div>
    );
}

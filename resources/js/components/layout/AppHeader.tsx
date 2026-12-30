import ApplicationLogo from '@/components/application-logo';
import { dropdownVariants } from '@/components/motion/MotionPresets';
import { ThemeSwitcher } from '@/components/theme/ThemeSwitcher';
import { Badge } from '@/components/ui/badge';
import { roleLabel } from '@/lib/domain';
import { formatRelative } from '@/lib/format';
import { cn } from '@/lib/utils';
import type {
    HouseholdSummary,
    PendingHandoverSummary,
    PendingInvitationSummary,
    SharedHousehold,
    User,
} from '@/types';
import { Link, router } from '@inertiajs/react';
import {
    Bell,
    Check,
    ChevronDown,
    Handshake,
    LogOut,
    Mail,
    Settings,
    X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { HouseholdSwitcher } from './HouseholdSwitcher';

export function AppHeader({
    user,
    currentHousehold,
    households = [],
    pendingInvitations = [],
    pendingHandovers = [],
    minimal = false,
}: {
    user: User | null;
    currentHousehold?: HouseholdSummary | null;
    households?: SharedHousehold[];
    pendingInvitations?: PendingInvitationSummary[];
    pendingHandovers?: PendingHandoverSummary[];
    minimal?: boolean;
}) {
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [busyInvitationId, setBusyInvitationId] = useState<number | null>(
        null,
    );
    const notifRef = useRef<HTMLDivElement>(null);
    const userRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const onPointerDown = (event: MouseEvent) => {
            if (
                notifRef.current &&
                !notifRef.current.contains(event.target as Node)
            ) {
                setNotificationsOpen(false);
            }
            if (
                userRef.current &&
                !userRef.current.contains(event.target as Node)
            ) {
                setUserMenuOpen(false);
            }
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setNotificationsOpen(false);
                setUserMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('mousedown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, []);

    const handleAcceptPending = (id: number) => {
        setBusyInvitationId(id);
        router.post(
            route('invitations.accept-pending', id),
            {},
            {
                onFinish: () => {
                    setBusyInvitationId(null);
                    setNotificationsOpen(false);
                },
            },
        );
    };

    const handleDeclinePending = (id: number) => {
        setBusyInvitationId(id);
        router.post(
            route('invitations.reject-pending', id),
            {},
            {
                preserveScroll: true,
                onFinish: () => setBusyInvitationId(null),
            },
        );
    };

    const invitationCount = pendingInvitations.length;
    const handoverCount = pendingHandovers.length;
    const totalNotificationCount = invitationCount + handoverCount;
    const initials = (user?.name ?? 'U').trim().slice(0, 1).toUpperCase();

    return (
        <header className="border-line bg-surface/90 sticky top-0 z-30 h-16 shrink-0 border-b backdrop-blur-md">
            <div className="flex h-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
                {/* Left: Logo on mobile / minimal mode, context breadcrumb on desktop */}
                <div className="flex min-w-0 items-center gap-3">
                    <Link
                        href={
                            currentHousehold
                                ? route(
                                      'households.dashboard',
                                      currentHousehold.id,
                                  )
                                : route('dashboard')
                        }
                        aria-label="FamiLiv"
                        className={cn(
                            'focus-visible:outline-primary rounded-lg focus-visible:outline-2',
                            !minimal && 'md:hidden',
                        )}
                    >
                        <ApplicationLogo />
                    </Link>

                    {!minimal && currentHousehold && (
                        <div className="hidden min-w-0 items-center gap-2 md:flex">
                            <span className="text-ink-muted text-xs font-medium">
                                Active space
                            </span>
                            <span
                                className="text-line-strong"
                                aria-hidden="true"
                            >
                                /
                            </span>
                            <span className="text-ink truncate text-sm font-semibold">
                                {currentHousehold.name}
                            </span>
                        </div>
                    )}
                </div>

                {/* Right: Notifications, Appearance (minimal), Account menu */}
                <div className="flex items-center gap-2">
                    {minimal && (
                        <div className="hidden sm:block">
                            <ThemeSwitcher compact />
                        </div>
                    )}

                    {/* Notification Center */}
                    {!minimal && (
                        <div ref={notifRef} className="relative">
                            <button
                                type="button"
                                onClick={() => {
                                    setNotificationsOpen((v) => !v);
                                    setUserMenuOpen(false);
                                }}
                                aria-expanded={notificationsOpen}
                                aria-haspopup="menu"
                                aria-label={
                                    totalNotificationCount > 0
                                        ? `Notifications (${totalNotificationCount} pending)`
                                        : 'Notifications'
                                }
                                className="text-ink-soft hover:bg-canvas hover:text-ink focus-visible:outline-primary relative inline-flex size-9 items-center justify-center rounded-lg transition-colors focus-visible:outline-2"
                            >
                                <Bell className="size-4.5" aria-hidden="true" />
                                {totalNotificationCount > 0 && (
                                    <span
                                        aria-hidden="true"
                                        className="bg-window-gold text-midnight absolute top-1.5 right-1.5 flex size-2 rounded-full ring-2 ring-[var(--color-surface)]"
                                    />
                                )}
                            </button>

                            <AnimatePresence>
                                {notificationsOpen && (
                                    <motion.div
                                        role="dialog"
                                        aria-label="Notifications"
                                        variants={dropdownVariants}
                                        initial="initial"
                                        animate="animate"
                                        exit="exit"
                                        className="border-line bg-surface-elevated shadow-float absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border sm:w-96"
                                    >
                                        <div className="border-line flex items-center justify-between border-b px-4 py-3">
                                            <p className="text-ink text-sm font-semibold">
                                                Notifications
                                            </p>
                                            {totalNotificationCount > 0 && (
                                                <Badge tone="warning">
                                                    {totalNotificationCount}{' '}
                                                    pending
                                                </Badge>
                                            )}
                                        </div>

                                        <div className="max-h-80 overflow-y-auto p-2">
                                            {totalNotificationCount === 0 ? (
                                                <div className="px-3 py-8 text-center">
                                                    <Mail
                                                        className="text-ink-muted mx-auto mb-2 size-5 opacity-70"
                                                        aria-hidden="true"
                                                    />
                                                    <p className="text-ink text-sm font-medium">
                                                        All caught up
                                                    </p>
                                                    <p className="text-ink-muted mt-1 text-xs leading-relaxed">
                                                        Pending invitations and
                                                        handover requests will
                                                        appear here.
                                                    </p>
                                                </div>
                                            ) : (
                                                <ul className="space-y-2">
                                                    {pendingHandovers.map(
                                                        (handover) => (
                                                            <li
                                                                key={`handover-${handover.id}`}
                                                                className="border-warm/45 bg-warning-soft/30 rounded-lg border p-3"
                                                            >
                                                                <p className="text-ink flex items-center gap-1.5 text-sm font-semibold">
                                                                    <Handshake
                                                                        className="text-warning size-3.5 shrink-0"
                                                                        aria-hidden="true"
                                                                    />
                                                                    {
                                                                        handover.responsibility_title
                                                                    }
                                                                </p>
                                                                <p className="text-ink-muted mt-0.5 text-xs">
                                                                    {
                                                                        handover.from_name
                                                                    }{' '}
                                                                    proposed a
                                                                    handover
                                                                    {handover.household_name
                                                                        ? ` · ${handover.household_name}`
                                                                        : ''}
                                                                    {handover.proposed_at &&
                                                                        ` · ${formatRelative(handover.proposed_at)}`}
                                                                </p>
                                                                <div className="mt-2.5">
                                                                    <Link
                                                                        href={route(
                                                                            'households.handovers.show',
                                                                            [
                                                                                handover.household_id,
                                                                                handover.id,
                                                                            ],
                                                                        )}
                                                                        onClick={() =>
                                                                            setNotificationsOpen(
                                                                                false,
                                                                            )
                                                                        }
                                                                        className="bg-primary hover:bg-primary-strong inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold text-white transition-colors"
                                                                    >
                                                                        Review
                                                                        context
                                                                    </Link>
                                                                </div>
                                                            </li>
                                                        ),
                                                    )}
                                                    {pendingInvitations.map(
                                                        (invitation) => {
                                                            const isBusy =
                                                                busyInvitationId ===
                                                                invitation.id;
                                                            return (
                                                                <li
                                                                    key={
                                                                        invitation.id
                                                                    }
                                                                    className="border-line bg-canvas/60 rounded-lg border p-3"
                                                                >
                                                                    <p className="text-ink text-sm font-semibold">
                                                                        Join{' '}
                                                                        {invitation.household_name ??
                                                                            'Household'}
                                                                    </p>
                                                                    <p className="text-ink-muted mt-0.5 text-xs">
                                                                        {invitation.inviter_name
                                                                            ? `Invited by ${invitation.inviter_name}`
                                                                            : 'Household invitation'}{' '}
                                                                        ·{' '}
                                                                        {roleLabel(
                                                                            invitation.role,
                                                                        )}
                                                                        {invitation.expires_at &&
                                                                            ` · expires ${formatRelative(invitation.expires_at)}`}
                                                                    </p>
                                                                    <div className="mt-2.5 flex items-center gap-2">
                                                                        <button
                                                                            type="button"
                                                                            disabled={
                                                                                isBusy
                                                                            }
                                                                            onClick={() =>
                                                                                handleAcceptPending(
                                                                                    invitation.id,
                                                                                )
                                                                            }
                                                                            className="bg-primary hover:bg-primary-strong inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-semibold text-white transition-colors disabled:opacity-60"
                                                                        >
                                                                            <Check
                                                                                className="size-3.5"
                                                                                aria-hidden="true"
                                                                            />
                                                                            {isBusy
                                                                                ? 'Joining...'
                                                                                : 'Accept'}
                                                                        </button>
                                                                        <button
                                                                            type="button"
                                                                            disabled={
                                                                                isBusy
                                                                            }
                                                                            onClick={() =>
                                                                                handleDeclinePending(
                                                                                    invitation.id,
                                                                                )
                                                                            }
                                                                            className="border-line-strong text-ink-soft hover:bg-surface inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:opacity-60"
                                                                        >
                                                                            <X
                                                                                className="size-3.5"
                                                                                aria-hidden="true"
                                                                            />
                                                                            Decline
                                                                        </button>
                                                                    </div>
                                                                </li>
                                                            );
                                                        },
                                                    )}
                                                </ul>
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    )}

                    {/* Account Menu */}
                    <div ref={userRef} className="relative">
                        <button
                            type="button"
                            onClick={() => {
                                setUserMenuOpen((v) => !v);
                                setNotificationsOpen(false);
                            }}
                            aria-expanded={userMenuOpen}
                            aria-haspopup="menu"
                            className="text-ink hover:bg-canvas focus-visible:outline-primary inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-semibold transition-colors focus-visible:outline-2"
                        >
                            <span className="bg-mint text-midnight flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold">
                                {initials}
                            </span>
                            <span className="hidden max-w-32 truncate sm:inline">
                                {user?.name}
                            </span>
                            <ChevronDown
                                className="text-ink-muted hidden size-4 sm:block"
                                aria-hidden="true"
                            />
                        </button>

                        <AnimatePresence>
                            {userMenuOpen && (
                                <motion.div
                                    role="menu"
                                    aria-label="Account menu"
                                    variants={dropdownVariants}
                                    initial="initial"
                                    animate="animate"
                                    exit="exit"
                                    className="border-line bg-surface-elevated shadow-float absolute right-0 mt-2 w-64 overflow-hidden rounded-xl border p-1.5"
                                >
                                    <div className="border-line border-b px-3 py-2.5">
                                        <p className="text-ink truncate text-sm font-semibold">
                                            {user?.name}
                                        </p>
                                        <p className="text-ink-muted truncate text-xs">
                                            {user?.email}
                                        </p>
                                    </div>

                                    {/* Mobile household switcher shortcut */}
                                    {!minimal &&
                                        currentHousehold &&
                                        households.length > 0 && (
                                            <div className="border-line border-b p-2 md:hidden">
                                                <HouseholdSwitcher
                                                    currentHousehold={
                                                        currentHousehold
                                                    }
                                                    households={households}
                                                />
                                            </div>
                                        )}

                                    {/* Theme selector accessible on mobile & tablet */}
                                    <div className="border-line border-b p-2 lg:hidden">
                                        <p className="text-ink-muted mb-1.5 px-1 text-[10px] font-semibold tracking-[0.14em] uppercase">
                                            Appearance
                                        </p>
                                        <ThemeSwitcher />
                                    </div>

                                    <div className="pt-1">
                                        <Link
                                            href={route('profile.edit')}
                                            role="menuitem"
                                            onClick={() =>
                                                setUserMenuOpen(false)
                                            }
                                            className="text-ink hover:bg-canvas flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors"
                                        >
                                            <Settings
                                                className="text-ink-muted size-4"
                                                aria-hidden="true"
                                            />
                                            Settings &amp; preferences
                                        </Link>
                                        <Link
                                            href={route('logout')}
                                            method="post"
                                            as="button"
                                            role="menuitem"
                                            className="text-danger hover:bg-danger-soft flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors"
                                        >
                                            <LogOut
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                            Sign out
                                        </Link>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </header>
    );
}

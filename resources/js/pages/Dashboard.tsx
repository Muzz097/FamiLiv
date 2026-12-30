import { HouseholdSnapshot } from '@/components/dashboard/HouseholdSnapshot';
import { LivingHouseAtmosphere } from '@/components/dashboard/LivingHouseAtmosphere';
import { NeedsAttention } from '@/components/dashboard/NeedsAttention';
import { SomethingChangedCta } from '@/components/dashboard/SomethingChangedCta';
import { TodaysFlow } from '@/components/dashboard/TodaysFlow';
import type { DashboardProps } from '@/components/dashboard/types';
import { MOTION_EASE } from '@/components/motion/MotionPresets';
import { HouseholdSetupProgress } from '@/components/onboarding/HouseholdSetupProgress';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { firstName, resolveHouseholdClock } from '@/lib/dashboard';
import { roleLabel } from '@/lib/domain';
import { formatRelative } from '@/lib/format';
import type { PageProps } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, MailPlus } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';

function setupDismissKey(householdId: number) {
    return `familiv-setup-dismissed-${householdId}`;
}

export default function Dashboard({
    household,
    households,
    membership,
    members,
    serverNow,
    summary,
    snapshot,
    setup,
    todayResponsibilities,
    attentionItems,
    pendingInvitations,
    can,
}: DashboardProps) {
    const page = usePage<PageProps>();
    const userFirstName = firstName(page.props.auth.user?.name);

    const clock = resolveHouseholdClock(
        serverNow,
        household.timezone,
        household.timezone_fallback,
    );

    const allSetupComplete =
        setup.invite_members &&
        setup.add_responsibility &&
        setup.set_availability &&
        setup.establish_backup;

    const [setupDismissed, setSetupDismissed] = useState<boolean>(() => {
        if (typeof window === 'undefined') {
            return false;
        }
        try {
            return (
                window.localStorage.getItem(setupDismissKey(household.id)) ===
                'true'
            );
        } catch {
            return false;
        }
    });

    useEffect(() => {
        try {
            setSetupDismissed(
                window.localStorage.getItem(setupDismissKey(household.id)) ===
                    'true',
            );
        } catch {
            setSetupDismissed(false);
        }
    }, [household.id]);

    const handleDismissSetup = () => {
        setSetupDismissed(true);
        try {
            window.localStorage.setItem(setupDismissKey(household.id), 'true');
        } catch {
            // Ignore storage errors.
        }
    };

    const handleRestoreSetup = () => {
        setSetupDismissed(false);
        try {
            window.localStorage.removeItem(setupDismissKey(household.id));
        } catch {
            // Ignore storage errors.
        }
    };

    const upcomingOutsideToday = Math.max(
        0,
        snapshot.active_planned_total -
            todayResponsibilities.filter(
                (item) => item.status === 'planned' || item.status === 'active',
            ).length,
    );

    return (
        <AuthenticatedLayout household={household}>
            <Head title={`${household.name} — Dashboard`} />

            <div className="space-y-6 lg:space-y-7">
                {/* A & B: Household Atmosphere Header & Member Window Status System */}
                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, ease: MOTION_EASE }}
                >
                    <LivingHouseAtmosphere
                        household={household}
                        households={households}
                        membershipRole={membership.role}
                        userFirstName={userFirstName}
                        members={members}
                        clock={clock}
                        can={can}
                    />
                </motion.div>

                {/* Progressive Household Setup (only when incomplete) */}
                {!allSetupComplete && !setupDismissed && (
                    <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                            duration: 0.28,
                            delay: 0.05,
                            ease: MOTION_EASE,
                        }}
                    >
                        <HouseholdSetupProgress
                            onDismiss={handleDismissSetup}
                            stepStates={{
                                invite_members: {
                                    done: setup.invite_members,
                                    href: can.inviteMembers
                                        ? route('households.show', household.id)
                                        : undefined,
                                },
                                add_responsibility: {
                                    done: setup.add_responsibility,
                                    href: can.createResponsibilities
                                        ? route(
                                              'households.responsibilities.create',
                                              household.id,
                                          )
                                        : undefined,
                                },
                                set_availability: {
                                    done: setup.set_availability,
                                    href: route(
                                        'households.availability.create',
                                        household.id,
                                    ),
                                },
                                establish_backup: {
                                    done: setup.establish_backup,
                                    href: can.createResponsibilities
                                        ? route(
                                              'households.responsibilities.index',
                                              household.id,
                                          )
                                        : undefined,
                                },
                            }}
                        />
                    </motion.div>
                )}

                {!allSetupComplete && setupDismissed && (
                    <div className="flex justify-end">
                        <button
                            type="button"
                            onClick={handleRestoreSetup}
                            className="text-ink-muted hover:text-primary text-xs font-medium underline underline-offset-4 transition-colors"
                        >
                            Show setup guide
                        </button>
                    </div>
                )}

                {/* C, D, E, F: Asymmetric Living Operational Workspace */}
                <div className="grid gap-6 lg:grid-cols-[minmax(0,1.38fr)_minmax(0,0.62fr)] lg:items-start">
                    {/* Primary operational stream: Today's Flow */}
                    <div className="min-w-0 space-y-6">
                        <TodaysFlow
                            householdId={household.id}
                            timezone={clock.timezone}
                            items={todayResponsibilities}
                            upcomingCount={upcomingOutsideToday}
                            canCreate={can.createResponsibilities}
                        />

                        {can.inviteMembers && pendingInvitations.length > 0 && (
                            <section
                                aria-labelledby="pending-invitations-heading"
                                className="border-line bg-surface rounded-3xl border p-5 sm:p-6"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <MailPlus
                                            className="text-primary size-4"
                                            aria-hidden="true"
                                        />
                                        <h2
                                            id="pending-invitations-heading"
                                            className="font-display text-ink text-lg font-semibold"
                                        >
                                            Pending invitations
                                        </h2>
                                    </div>
                                    <Link
                                        href={route(
                                            'households.show',
                                            household.id,
                                        )}
                                        className="text-primary hover:text-primary-strong inline-flex items-center gap-1 text-xs font-semibold"
                                    >
                                        Manage
                                        <ArrowRight
                                            className="size-3.5"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </div>
                                <ul className="divide-line mt-3 divide-y text-xs">
                                    {pendingInvitations.map((invitation) => (
                                        <li
                                            key={invitation.id}
                                            className="flex flex-wrap items-center justify-between gap-2 py-2.5 first:pt-0 last:pb-0"
                                        >
                                            <span className="text-ink font-medium">
                                                {invitation.email}
                                            </span>
                                            <span className="text-ink-muted">
                                                {roleLabel(invitation.role)} ·
                                                expires{' '}
                                                {formatRelative(
                                                    invitation.expires_at,
                                                )}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            </section>
                        )}
                    </div>

                    {/* Right rail: Awareness, Snapshot, and Signature Continuity CTA */}
                    <div className="min-w-0 space-y-6">
                        <NeedsAttention items={attentionItems} />
                        <HouseholdSnapshot
                            householdId={household.id}
                            snapshot={snapshot}
                            summary={summary}
                        />
                        <SomethingChangedCta householdId={household.id} />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

import { pageEnterVariants } from '@/components/motion/MotionPresets';
import { CreateHouseholdForm } from '@/components/onboarding/CreateHouseholdForm';
import {
    HouseholdPathSelector,
    type OnboardingPath,
} from '@/components/onboarding/HouseholdPathSelector';
import { HouseholdSetupProgress } from '@/components/onboarding/HouseholdSetupProgress';
import { InvitationExperience } from '@/components/onboarding/InvitationExperience';
import { LivingHomeEmblem } from '@/components/onboarding/LivingHomeEmblem';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import type { PageProps, PendingInvitationSummary } from '@/types';
import { Head, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';

export default function Onboarding({
    pendingInvitations,
}: {
    pendingInvitations: PendingInvitationSummary[];
}) {
    const { auth } = usePage<PageProps>().props;
    const hasInvitations = pendingInvitations.length > 0;

    // Prioritize automatically discovered invitation when one exists.
    const [selectedPath, setSelectedPath] = useState<OnboardingPath>(
        hasInvitations ? 'join' : 'create',
    );
    const [householdName, setHouseholdName] = useState('');
    const [confirmed, setConfirmed] = useState(false);

    return (
        <AuthenticatedLayout>
            <Head title="Set up your household" />

            <motion.div
                variants={pageEnterVariants}
                initial="initial"
                animate="animate"
                className="mx-auto max-w-5xl space-y-8"
            >
                {/* Editorial Introduction */}
                <header className="max-w-2xl">
                    <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.18em] uppercase">
                        Welcome to FamiLiv
                    </p>
                    <h1 className="text-ink font-display mt-2 text-3xl leading-[1.12] font-semibold text-balance sm:text-4xl lg:text-[2.65rem]">
                        Every resilient home begins with a shared space.
                    </h1>
                    <p className="text-ink-soft mt-3 text-sm leading-relaxed text-pretty sm:text-base">
                        Create a new household for your family, or accept an
                        invitation waiting for your email address.
                    </p>
                </header>

                {/* Two-path selector */}
                <HouseholdPathSelector
                    selectedPath={selectedPath}
                    onSelect={setSelectedPath}
                    pendingInvitationCount={pendingInvitations.length}
                />

                {/* Asymmetric workspace: Active form + Living House visual */}
                <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(280px,0.75fr)]">
                    <div className="border-line bg-surface shadow-panel rounded-2xl border p-6 sm:p-8">
                        <AnimatePresence mode="wait">
                            {selectedPath === 'create' ? (
                                <motion.div
                                    key="create-panel"
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -4 }}
                                    transition={{
                                        duration: 0.22,
                                        ease: [0.22, 1, 0.36, 1],
                                    }}
                                >
                                    <CreateHouseholdForm
                                        onNameChange={setHouseholdName}
                                        onConfirmed={() => setConfirmed(true)}
                                    />
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="join-panel"
                                    initial={{ opacity: 0, y: 6 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -4 }}
                                    transition={{
                                        duration: 0.22,
                                        ease: [0.22, 1, 0.36, 1],
                                    }}
                                >
                                    <InvitationExperience
                                        pendingInvitations={pendingInvitations}
                                        userEmail={auth.user?.email}
                                    />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Living House & Progressive Setup Preview */}
                    <div className="space-y-5 lg:sticky lg:top-24">
                        <LivingHomeEmblem
                            mode={selectedPath}
                            nameFilled={householdName.trim().length > 0}
                            confirmed={confirmed}
                            hasPendingInvitation={hasInvitations}
                        />

                        <HouseholdSetupProgress compact />
                    </div>
                </div>
            </motion.div>
        </AuthenticatedLayout>
    );
}

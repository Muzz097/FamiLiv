import { MOTION_EASE } from '@/components/motion/MotionPresets';
import { cn } from '@/lib/utils';
import { motion } from 'motion/react';

export type OnboardingVisualMode = 'choose' | 'create' | 'join';

export function LivingHomeEmblem({
    mode,
    nameFilled = false,
    confirmed = false,
    hasPendingInvitation = false,
    className,
}: {
    mode: OnboardingVisualMode;
    nameFilled?: boolean;
    confirmed?: boolean;
    hasPendingInvitation?: boolean;
    className?: string;
}) {
    const isSolid =
        confirmed || (mode === 'create' && nameFilled) || mode === 'join';
    const windowLit =
        confirmed ||
        (mode === 'create' && nameFilled) ||
        (mode === 'join' && hasPendingInvitation);

    return (
        <div
            className={cn(
                'border-line bg-surface relative overflow-hidden rounded-2xl border p-6',
                className,
            )}
            aria-hidden="true"
        >
            <svg
                viewBox="0 0 320 210"
                className="mx-auto h-auto w-full max-w-[300px]"
                fill="none"
            >
                {/* Ground line */}
                <path
                    d="M16 178 H304"
                    className="stroke-line-strong"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                />

                {/* The Living Thread: connects space, members, and responsibilities */}
                <motion.path
                    d={
                        mode === 'join'
                            ? 'M26 150 C 76 150, 96 112, 134 112'
                            : 'M36 160 C 78 134, 108 116, 134 112'
                    }
                    stroke="#16785F"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray={confirmed ? 'none' : '5 4'}
                    animate={{
                        opacity:
                            confirmed || mode === 'join' || nameFilled
                                ? 0.95
                                : 0.35,
                        pathLength: 1,
                    }}
                    transition={{ duration: 0.45, ease: MOTION_EASE }}
                />
                <motion.path
                    d="M186 112 C 218 116, 246 134, 286 158"
                    stroke="#3478D4"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray={confirmed ? 'none' : '5 4'}
                    animate={{
                        opacity: confirmed || nameFilled ? 0.85 : 0.25,
                    }}
                    transition={{ duration: 0.45, ease: MOTION_EASE }}
                />

                {/* Thread anchor nodes */}
                <circle
                    cx={mode === 'join' ? 26 : 36}
                    cy={mode === 'join' ? 150 : 160}
                    r="4"
                    className="fill-success"
                    opacity={mode === 'join' && hasPendingInvitation ? 1 : 0.6}
                />
                <circle
                    cx="286"
                    cy="158"
                    r="4"
                    className="fill-primary"
                    opacity={confirmed || nameFilled ? 0.9 : 0.4}
                />

                {/* House Body */}
                <motion.rect
                    x="104"
                    y="92"
                    width="112"
                    height="86"
                    rx="2"
                    strokeWidth="2"
                    className="stroke-ink"
                    animate={{
                        fillOpacity: isSolid ? 1 : 0.12,
                        strokeDasharray: isSolid ? '0 0' : '6 5',
                    }}
                    fill="var(--color-surface-elevated)"
                    transition={{ duration: 0.45, ease: MOTION_EASE }}
                />

                {/* Roof */}
                <motion.path
                    d="M86 98 L160 36 L234 98 L216 98 L160 51 L104 98 Z"
                    fill="#C44A35"
                    className="stroke-ink"
                    strokeWidth="2"
                    strokeLinejoin="round"
                    animate={{
                        fillOpacity: isSolid ? 0.92 : 0.14,
                    }}
                    transition={{ duration: 0.45, ease: MOTION_EASE }}
                />

                {/* Left Window (Member / Presence) */}
                <motion.rect
                    x="122"
                    y="108"
                    width="24"
                    height="22"
                    rx="2"
                    className="stroke-ink"
                    strokeWidth="1.6"
                    animate={{
                        fill: windowLit ? '#F5C05A' : 'var(--color-canvas)',
                    }}
                    transition={{ duration: 0.35, ease: MOTION_EASE }}
                />
                <path
                    d="M134 108 V130 M122 119 H146"
                    className="stroke-ink"
                    strokeWidth="1.1"
                    opacity="0.7"
                />

                {/* Right Window (Shared Responsibility / Continuity) */}
                <motion.rect
                    x="174"
                    y="108"
                    width="24"
                    height="22"
                    rx="2"
                    className="stroke-ink"
                    strokeWidth="1.6"
                    animate={{
                        fill:
                            confirmed ||
                            (mode === 'join' && hasPendingInvitation)
                                ? '#F5C05A'
                                : 'var(--color-canvas)',
                    }}
                    transition={{ duration: 0.42, ease: MOTION_EASE }}
                />
                <path
                    d="M186 108 V130 M174 119 H198"
                    className="stroke-ink"
                    strokeWidth="1.1"
                    opacity="0.7"
                />

                {/* Attic circle window */}
                <motion.circle
                    cx="160"
                    cy="76"
                    r="8"
                    className="stroke-ink"
                    strokeWidth="1.5"
                    animate={{
                        fill: confirmed ? '#F5C05A' : 'var(--color-canvas)',
                    }}
                    transition={{ duration: 0.4, ease: MOTION_EASE }}
                />

                {/* Front Door */}
                <motion.rect
                    x="148"
                    y="142"
                    width="24"
                    height="36"
                    rx="2"
                    className="stroke-ink"
                    strokeWidth="1.6"
                    animate={{
                        fill: isSolid ? '#16785F' : 'var(--color-canvas)',
                        fillOpacity: isSolid ? 0.88 : 0.4,
                    }}
                    transition={{ duration: 0.4, ease: MOTION_EASE }}
                />
                <circle cx="166" cy="161" r="2" fill="#F5C05A" />

                {/* Confirmation glow halo */}
                {confirmed && (
                    <motion.circle
                        cx="160"
                        cy="112"
                        r="86"
                        stroke="#F5C05A"
                        strokeWidth="1.5"
                        initial={{ opacity: 0.65, scale: 0.86 }}
                        animate={{ opacity: 0, scale: 1.12 }}
                        transition={{ duration: 0.8, ease: MOTION_EASE }}
                    />
                )}
            </svg>

            <div className="mt-4 flex items-center justify-between gap-2 text-xs">
                <span className="text-ink-muted font-mono tracking-[0.08em] uppercase">
                    {confirmed
                        ? 'Home ready'
                        : mode === 'create'
                          ? nameFilled
                              ? 'Taking shape'
                              : 'Blueprint'
                          : mode === 'join'
                            ? hasPendingInvitation
                                ? 'Invitation found'
                                : 'Enter link'
                            : 'Living house'}
                </span>
                <span className="text-ink-soft inline-flex items-center gap-1.5">
                    <span
                        className={cn(
                            'size-2 rounded-full',
                            confirmed ||
                                (mode === 'join' && hasPendingInvitation)
                                ? 'bg-window-gold'
                                : nameFilled
                                  ? 'bg-success'
                                  : 'bg-line-strong',
                        )}
                    />
                    {confirmed
                        ? 'Connected'
                        : mode === 'create'
                          ? 'New space'
                          : mode === 'join'
                            ? 'Existing home'
                            : 'Choose path'}
                </span>
            </div>
        </div>
    );
}

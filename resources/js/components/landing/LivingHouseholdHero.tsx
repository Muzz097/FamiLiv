import { cn } from '@/lib/utils';
import {
    motion,
    useReducedMotion,
    useScroll,
    useTransform,
} from 'motion/react';
import { useEffect, useRef, useState } from 'react';

type HeroPhase =
    'stable' | 'unavailable' | 'ripple' | 'planb' | 'approved' | 'restored';

const PHASE_ORDER: HeroPhase[] = [
    'stable',
    'unavailable',
    'ripple',
    'planb',
    'approved',
    'restored',
];

const PHASE_LABELS: Record<
    HeroPhase,
    { step: string; label: string; tone: 'success' | 'warning' | 'info' }
> = {
    stable: { step: '01', label: 'Jaringan stabil', tone: 'success' },
    unavailable: {
        step: '02',
        label: '1 anggota berhalangan',
        tone: 'warning',
    },
    ripple: {
        step: '03',
        label: 'Dampak terpetakan',
        tone: 'warning',
    },
    planb: {
        step: '04',
        label: 'Alternatif Plan B muncul',
        tone: 'info',
    },
    approved: {
        step: '05',
        label: 'Disetujui penerima',
        tone: 'success',
    },
    restored: {
        step: '06',
        label: 'Rumah kembali stabil',
        tone: 'success',
    },
};

export default function LivingHouseholdHero() {
    const containerRef = useRef<HTMLDivElement>(null);
    const prefersReducedMotion = useReducedMotion();
    const [phaseIndex, setPhaseIndex] = useState(0);
    const [isDesktop, setIsDesktop] = useState(false);

    useEffect(() => {
        const media = window.matchMedia('(min-width: 1024px)');
        const update = () => setIsDesktop(media.matches);
        update();
        media.addEventListener('change', update);
        return () => media.removeEventListener('change', update);
    }, []);

    // Calm automated continuity cycle (pauses visually in stable state if reduced motion)
    useEffect(() => {
        if (prefersReducedMotion) {
            return;
        }
        const durations = [2600, 2400, 2600, 2600, 2200, 2400];
        const timeout = window.setTimeout(() => {
            setPhaseIndex((prev) => (prev + 1) % PHASE_ORDER.length);
        }, durations[phaseIndex]);
        return () => window.clearTimeout(timeout);
    }, [phaseIndex, prefersReducedMotion]);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ['start end', 'end start'],
    });

    const enableParallax = isDesktop && !prefersReducedMotion;
    const skyY = useTransform(scrollYProgress, [0, 1], [-10, 18]);
    const hillsY = useTransform(scrollYProgress, [0, 1], [-6, 12]);
    const houseY = useTransform(scrollYProgress, [0, 1], [6, -12]);
    const gardenY = useTransform(scrollYProgress, [0, 1], [14, -22]);
    const networkY = useTransform(scrollYProgress, [0, 1], [10, -18]);

    const phase: HeroPhase = prefersReducedMotion
        ? 'stable'
        : PHASE_ORDER[phaseIndex];
    const phaseMeta = PHASE_LABELS[phase];

    const isUnavailable =
        phase === 'unavailable' || phase === 'ripple' || phase === 'planb';
    const showRipple = phase === 'ripple' || phase === 'planb';
    const showAlternative = phase === 'planb' || phase === 'approved';
    const isApproved = phase === 'approved' || phase === 'restored';

    return (
        <div
            ref={containerRef}
            className="relative w-full"
            aria-label="Ilustrasi Living Household yang menunjukkan jaringan tanggung jawab rumah tangga yang beradaptasi"
        >
            {/* Outer architectural frame */}
            <div className="border-line bg-surface-strong shadow-panel relative overflow-hidden rounded-[22px] border">
                {/* Top hairline status bar */}
                <div className="border-line/80 bg-surface/95 flex items-center justify-between gap-3 border-b px-4 py-2.5 sm:px-5">
                    <div className="flex items-center gap-2">
                        <span
                            className={cn(
                                'size-2 rounded-full transition-colors duration-500',
                                phaseMeta.tone === 'success' && 'bg-forest',
                                phaseMeta.tone === 'warning' && 'bg-terracotta',
                                phaseMeta.tone === 'info' && 'bg-editorial',
                            )}
                            aria-hidden="true"
                        />
                        <span className="text-ink-soft font-mono text-[11px] font-medium tracking-[0.12em] uppercase">
                            Living Household · Ilustrasi
                        </span>
                    </div>
                    <span
                        className="text-ink font-mono text-[11px] font-medium"
                        aria-live="polite"
                    >
                        {phaseMeta.step}/06 · {phaseMeta.label}
                    </span>
                </div>

                {/* Layered architectural diorama canvas */}
                <div className="relative aspect-[5/4] w-full overflow-hidden bg-[#EAEFE9] sm:aspect-[16/13]">
                    {/* LAYER 1: Sky & Sun */}
                    <motion.div
                        style={enableParallax ? { y: skyY } : undefined}
                        className="absolute inset-0 will-change-transform"
                        aria-hidden="true"
                    >
                        <svg
                            viewBox="0 0 640 520"
                            className="h-full w-full"
                            preserveAspectRatio="xMidYMid slice"
                        >
                            <rect width="640" height="520" fill="#EDF1EA" />
                            {/* Soft horizon band */}
                            <rect
                                x="0"
                                y="180"
                                width="640"
                                height="140"
                                fill="#F5F3EC"
                                opacity="0.8"
                            />
                            {/* Warm morning sun */}
                            <circle
                                cx="512"
                                cy="96"
                                r="38"
                                fill="#E8A16C"
                                opacity="0.28"
                            />
                            <circle
                                cx="512"
                                cy="96"
                                r="24"
                                fill="#E8A16C"
                                opacity="0.5"
                            />
                            {/* Subtle architectural sky grid lines */}
                            <g
                                stroke="#102B46"
                                strokeOpacity="0.045"
                                strokeWidth="1"
                            >
                                <line x1="0" y1="78" x2="640" y2="78" />
                                <line x1="0" y1="156" x2="640" y2="156" />
                                <line x1="160" y1="0" x2="160" y2="520" />
                                <line x1="320" y1="0" x2="320" y2="520" />
                                <line x1="480" y1="0" x2="480" y2="520" />
                            </g>
                            {/* Minimal clouds */}
                            <rect
                                x="86"
                                y="74"
                                width="76"
                                height="12"
                                rx="6"
                                fill="#FFFFFF"
                                opacity="0.72"
                            />
                            <rect
                                x="114"
                                y="64"
                                width="40"
                                height="10"
                                rx="5"
                                fill="#FFFFFF"
                                opacity="0.72"
                            />
                            <rect
                                x="372"
                                y="122"
                                width="60"
                                height="10"
                                rx="5"
                                fill="#FFFFFF"
                                opacity="0.65"
                            />
                        </svg>
                    </motion.div>

                    {/* LAYER 2: Distant Hills & Background Landscape */}
                    <motion.div
                        style={enableParallax ? { y: hillsY } : undefined}
                        className="absolute inset-0 will-change-transform"
                        aria-hidden="true"
                    >
                        <svg
                            viewBox="0 0 640 520"
                            className="h-full w-full"
                            preserveAspectRatio="xMidYMid slice"
                        >
                            {/* Far ridge */}
                            <path
                                d="M0 296 Q140 232 290 272 T640 250 L640 520 L0 520 Z"
                                fill="#DCE6DE"
                            />
                            {/* Mid ridge */}
                            <path
                                d="M0 330 Q180 276 355 316 T640 294 L640 520 L0 520 Z"
                                fill="#C8DACF"
                            />
                            {/* Distant tree silhouettes */}
                            <g fill="#A6C1B2">
                                <rect x="64" y="264" width="4" height="34" />
                                <circle cx="66" cy="256" r="18" />
                                <rect x="92" y="272" width="3" height="28" />
                                <circle cx="93.5" cy="264" r="13" />
                                <rect x="546" y="252" width="4" height="42" />
                                <circle cx="548" cy="242" r="21" />
                                <rect x="580" y="264" width="3" height="32" />
                                <circle cx="581.5" cy="256" r="14" />
                            </g>
                            {/* Ground terrace plane */}
                            <path
                                d="M0 398 L640 398 L640 520 L0 520 Z"
                                fill="#E4E1D6"
                            />
                            <line
                                x1="0"
                                y1="398"
                                x2="640"
                                y2="398"
                                stroke="#C5BFB0"
                                strokeWidth="1.5"
                            />
                        </svg>
                    </motion.div>

                    {/* LAYER 3: Open / Cutaway Modern Architectural House */}
                    <motion.div
                        style={enableParallax ? { y: houseY } : undefined}
                        className="absolute inset-0 will-change-transform"
                        aria-hidden="true"
                    >
                        <svg
                            viewBox="0 0 640 520"
                            className="h-full w-full"
                            preserveAspectRatio="xMidYMid slice"
                        >
                            {/* Ground contact shadow */}
                            <ellipse
                                cx="320"
                                cy="408"
                                rx="205"
                                ry="14"
                                fill="#102B46"
                                opacity="0.1"
                            />

                            {/* Side deck / patio */}
                            <rect
                                x="466"
                                y="388"
                                width="68"
                                height="16"
                                rx="2"
                                fill="#D5CCB8"
                                stroke="#102B46"
                                strokeWidth="1.2"
                                strokeOpacity="0.25"
                            />

                            {/* Main foundation plinth */}
                            <rect
                                x="114"
                                y="390"
                                width="366"
                                height="18"
                                rx="3"
                                fill="#22303E"
                            />

                            {/* Back wall shell */}
                            <rect
                                x="128"
                                y="206"
                                width="338"
                                height="184"
                                fill="#FAF8F2"
                                stroke="#102B46"
                                strokeWidth="1.8"
                            />

                            {/* Left cutaway room — Upstairs Study / Schedule */}
                            <rect
                                x="136"
                                y="214"
                                width="154"
                                height="82"
                                fill="#F2EFE6"
                            />
                            {/* Floor slab divider */}
                            <rect
                                x="128"
                                y="296"
                                width="338"
                                height="8"
                                fill="#102B46"
                            />
                            {/* Vertical interior wall */}
                            <rect
                                x="290"
                                y="206"
                                width="7"
                                height="184"
                                fill="#102B46"
                            />

                            {/* Right cutaway room — Upstairs Bedroom */}
                            <rect
                                x="297"
                                y="214"
                                width="161"
                                height="82"
                                fill="#EBF2F7"
                            />
                            {/* Window in upstairs right */}
                            <rect
                                x="330"
                                y="228"
                                width="54"
                                height="36"
                                rx="2"
                                fill="#FFFFFF"
                                stroke="#102B46"
                                strokeWidth="1.2"
                                strokeOpacity="0.4"
                            />
                            <line
                                x1="357"
                                y1="228"
                                x2="357"
                                y2="264"
                                stroke="#102B46"
                                strokeWidth="1"
                                strokeOpacity="0.3"
                            />
                            {/* Minimal bed */}
                            <rect
                                x="394"
                                y="270"
                                width="52"
                                height="22"
                                rx="3"
                                fill="#5F7F70"
                                opacity="0.65"
                            />
                            <rect
                                x="394"
                                y="264"
                                width="16"
                                height="8"
                                rx="2"
                                fill="#F4F2EB"
                                stroke="#102B46"
                                strokeWidth="0.9"
                                strokeOpacity="0.35"
                            />

                            {/* Desk in upstairs left */}
                            <rect
                                x="158"
                                y="268"
                                width="66"
                                height="6"
                                rx="1"
                                fill="#C46D52"
                                opacity="0.85"
                            />
                            <rect
                                x="164"
                                y="274"
                                width="4"
                                height="22"
                                fill="#22303E"
                            />
                            <rect
                                x="214"
                                y="274"
                                width="4"
                                height="22"
                                fill="#22303E"
                            />
                            {/* Warm pendant lamp */}
                            <line
                                x1="212"
                                y1="214"
                                x2="212"
                                y2="232"
                                stroke="#102B46"
                                strokeWidth="1.2"
                            />
                            <path
                                d="M202 236 Q212 228 222 236 Z"
                                fill="#E8A16C"
                            />
                            <circle
                                cx="212"
                                cy="242"
                                r="14"
                                fill="#E8A16C"
                                opacity="0.16"
                            />

                            {/* Downstairs left — Kitchen / Dining */}
                            <rect
                                x="136"
                                y="304"
                                width="154"
                                height="86"
                                fill="#F6F2E9"
                            />
                            {/* Kitchen cabinets */}
                            <rect
                                x="148"
                                y="352"
                                width="84"
                                height="38"
                                fill="#BDE8D5"
                                opacity="0.55"
                                stroke="#16785F"
                                strokeWidth="1.1"
                                strokeOpacity="0.5"
                            />
                            <rect
                                x="146"
                                y="348"
                                width="88"
                                height="5"
                                rx="1"
                                fill="#102B46"
                                opacity="0.75"
                            />
                            {/* Dining table */}
                            <rect
                                x="242"
                                y="362"
                                width="38"
                                height="5"
                                rx="1"
                                fill="#E8A16C"
                            />
                            <rect
                                x="248"
                                y="367"
                                width="3"
                                height="23"
                                fill="#22303E"
                            />
                            <rect
                                x="271"
                                y="367"
                                width="3"
                                height="23"
                                fill="#22303E"
                            />

                            {/* Downstairs right — Living Room */}
                            <rect
                                x="297"
                                y="304"
                                width="161"
                                height="86"
                                fill="#EEF2F5"
                            />
                            {/* Large garden sliding glass opening */}
                            <rect
                                x="380"
                                y="318"
                                width="66"
                                height="72"
                                fill="#DDEBE6"
                                stroke="#102B46"
                                strokeWidth="1.2"
                                strokeOpacity="0.4"
                            />
                            <line
                                x1="413"
                                y1="318"
                                x2="413"
                                y2="390"
                                stroke="#102B46"
                                strokeWidth="1.2"
                                strokeOpacity="0.4"
                            />
                            {/* Minimal sofa */}
                            <rect
                                x="312"
                                y="366"
                                width="56"
                                height="20"
                                rx="4"
                                fill="#3478D4"
                                opacity="0.28"
                                stroke="#3478D4"
                                strokeWidth="1.2"
                                strokeOpacity="0.55"
                            />
                            <rect
                                x="312"
                                y="358"
                                width="56"
                                height="10"
                                rx="3"
                                fill="#3478D4"
                                opacity="0.38"
                            />
                            {/* Potted indoor plant */}
                            <rect
                                x="444"
                                y="376"
                                width="10"
                                height="14"
                                rx="2"
                                fill="#B85D43"
                            />
                            <circle
                                cx="449"
                                cy="368"
                                r="9"
                                fill="#16785F"
                                opacity="0.7"
                            />

                            {/* Modern pitched cantilevered roof */}
                            <path
                                d="M98 210 L297 132 L498 210 Z"
                                fill="#102B46"
                            />
                            {/* Warm wood soffit accent under roof eaves */}
                            <path
                                d="M108 210 L297 140 L488 210 L488 216 L297 148 L108 216 Z"
                                fill="#E8A16C"
                            />
                            {/* Clerestory skylight */}
                            <polygon
                                points="244,176 297,156 350,176"
                                fill="#BDE8D5"
                                opacity="0.72"
                            />

                            {/* Subtle house front tree */}
                            <rect
                                x="506"
                                y="324"
                                width="6"
                                height="66"
                                rx="2"
                                fill="#22303E"
                                opacity="0.8"
                            />
                            <circle cx="509" cy="308" r="24" fill="#5F7F70" />
                            <circle
                                cx="523"
                                cy="320"
                                r="16"
                                fill="#16785F"
                                opacity="0.82"
                            />
                        </svg>
                    </motion.div>

                    {/* LAYER 4: Foreground Garden Elements */}
                    <motion.div
                        style={enableParallax ? { y: gardenY } : undefined}
                        className="pointer-events-none absolute inset-0 will-change-transform"
                        aria-hidden="true"
                    >
                        <svg
                            viewBox="0 0 640 520"
                            className="h-full w-full"
                            preserveAspectRatio="xMidYMid slice"
                        >
                            {/* Left garden beds / shrubs */}
                            <path
                                d="M24 416 Q48 378 86 392 Q112 370 138 416 Z"
                                fill="#5F7F70"
                                opacity="0.9"
                            />
                            <path
                                d="M58 418 Q76 394 102 418 Z"
                                fill="#16785F"
                                opacity="0.85"
                            />
                            {/* Right garden bushes */}
                            <path
                                d="M520 420 Q550 382 586 398 Q610 386 632 420 Z"
                                fill="#5F7F70"
                                opacity="0.9"
                            />
                            {/* Stepping stones */}
                            <rect
                                x="292"
                                y="424"
                                width="52"
                                height="9"
                                rx="4.5"
                                fill="#F4F2EB"
                                stroke="#C5BFB0"
                            />
                            <rect
                                x="282"
                                y="444"
                                width="60"
                                height="10"
                                rx="5"
                                fill="#F4F2EB"
                                stroke="#C5BFB0"
                            />
                        </svg>
                    </motion.div>

                    {/* LAYER 5: Responsibility Network Overlay */}
                    <motion.div
                        style={enableParallax ? { y: networkY } : undefined}
                        className="absolute inset-0 will-change-transform"
                    >
                        <svg
                            viewBox="0 0 640 520"
                            className="h-full w-full"
                            role="img"
                            aria-label="Diagram jaringan anggota dan tanggung jawab rumah tangga"
                        >
                            {/* Base dependency edges */}
                            <g fill="none" strokeLinecap="round">
                                {/* Member A (Raka) -> Antar Sekolah */}
                                <path
                                    d="M196 248 C 216 276, 178 308, 198 338"
                                    stroke={showRipple ? '#B85D43' : '#102B46'}
                                    strokeOpacity={showRipple ? 0.95 : 0.35}
                                    strokeWidth={showRipple ? 2.6 : 1.8}
                                    strokeDasharray={
                                        showRipple ? '6 5' : undefined
                                    }
                                    style={{
                                        transition:
                                            'stroke 400ms ease, stroke-opacity 400ms ease',
                                    }}
                                />
                                {/* Antar Sekolah -> Makan Malam (downstream) */}
                                <path
                                    d="M198 338 C 242 362, 286 364, 336 346"
                                    stroke={showRipple ? '#E8A16C' : '#16785F'}
                                    strokeOpacity={showRipple ? 0.95 : 0.38}
                                    strokeWidth={showRipple ? 2.6 : 1.8}
                                    strokeDasharray={
                                        showRipple ? '6 5' : undefined
                                    }
                                    style={{
                                        transition:
                                            'stroke 400ms ease, stroke-opacity 400ms ease',
                                    }}
                                />
                                {/* Member B (Dina) -> Makan Malam */}
                                <path
                                    d="M404 248 C 392 288, 368 318, 336 346"
                                    stroke={isApproved ? '#16785F' : '#3478D4'}
                                    strokeOpacity={isApproved ? 0.9 : 0.35}
                                    strokeWidth={isApproved ? 2.5 : 1.8}
                                    style={{
                                        transition:
                                            'stroke 400ms ease, stroke-opacity 400ms ease',
                                    }}
                                />
                                {/* Alternative recovery path (Member B -> Antar Sekolah) */}
                                <motion.path
                                    d="M404 248 C 340 278, 260 286, 198 338"
                                    stroke={isApproved ? '#16785F' : '#3478D4'}
                                    strokeWidth={isApproved ? 2.8 : 2.4}
                                    strokeDasharray={isApproved ? '0' : '5 5'}
                                    initial={false}
                                    animate={{
                                        opacity: showAlternative ? 1 : 0,
                                        pathLength: showAlternative ? 1 : 0,
                                    }}
                                    transition={{
                                        duration: 0.7,
                                        ease: [0.22, 1, 0.36, 1],
                                    }}
                                />
                            </g>

                            {/* Soft pulse ring on unavailable member */}
                            {isUnavailable && !prefersReducedMotion && (
                                <motion.circle
                                    cx="196"
                                    cy="248"
                                    r="22"
                                    fill="none"
                                    stroke="#B85D43"
                                    strokeWidth="2"
                                    initial={{ scale: 0.9, opacity: 0.75 }}
                                    animate={{ scale: 1.55, opacity: 0 }}
                                    transition={{
                                        duration: 1.8,
                                        repeat: Infinity,
                                        ease: 'easeOut',
                                    }}
                                    style={{ transformOrigin: '196px 248px' }}
                                />
                            )}

                            {/* Member Node A — Raka */}
                            <g transform="translate(196, 248)">
                                <circle
                                    r="19"
                                    fill={isUnavailable ? '#F7E9E4' : '#FFFFFF'}
                                    stroke={
                                        isUnavailable ? '#B85D43' : '#102B46'
                                    }
                                    strokeWidth="2.2"
                                />
                                <text
                                    y="4"
                                    textAnchor="middle"
                                    fill={isUnavailable ? '#B85D43' : '#102B46'}
                                    fontSize="11"
                                    fontWeight="700"
                                    fontFamily="Manrope, sans-serif"
                                >
                                    RK
                                </text>
                                <rect
                                    x="-42"
                                    y="-42"
                                    width="84"
                                    height="20"
                                    rx="10"
                                    fill="#102B46"
                                />
                                <text
                                    y="-29"
                                    textAnchor="middle"
                                    fill="#F4F2EB"
                                    fontSize="10"
                                    fontWeight="600"
                                    fontFamily="Manrope, sans-serif"
                                >
                                    {isUnavailable
                                        ? 'Berhalangan'
                                        : 'Raka · Pemilik'}
                                </text>
                            </g>

                            {/* Member Node B — Dina */}
                            <g transform="translate(404, 248)">
                                <circle
                                    r="19"
                                    fill={
                                        showAlternative || isApproved
                                            ? '#E6EFFB'
                                            : '#FFFFFF'
                                    }
                                    stroke={isApproved ? '#16785F' : '#3478D4'}
                                    strokeWidth="2.2"
                                />
                                <text
                                    y="4"
                                    textAnchor="middle"
                                    fill={isApproved ? '#16785F' : '#102B46'}
                                    fontSize="11"
                                    fontWeight="700"
                                    fontFamily="Manrope, sans-serif"
                                >
                                    DN
                                </text>
                                <rect
                                    x="-46"
                                    y="-42"
                                    width="92"
                                    height="20"
                                    rx="10"
                                    fill={
                                        isApproved
                                            ? '#16785F'
                                            : showAlternative
                                              ? '#3478D4'
                                              : '#102B46'
                                    }
                                />
                                <text
                                    y="-29"
                                    textAnchor="middle"
                                    fill="#FFFFFF"
                                    fontSize="10"
                                    fontWeight="600"
                                    fontFamily="Manrope, sans-serif"
                                >
                                    {isApproved
                                        ? 'Dina · Disetujui'
                                        : showAlternative
                                          ? 'Dina · Plan B'
                                          : 'Dina · Tersedia'}
                                </text>
                            </g>

                            {/* Responsibility Node 1 — Jemput Sekolah */}
                            <g transform="translate(198, 338)">
                                <rect
                                    x="-58"
                                    y="-15"
                                    width="116"
                                    height="30"
                                    rx="15"
                                    fill={
                                        isApproved
                                            ? '#E2F3EC'
                                            : showRipple
                                              ? '#F7E9E4'
                                              : '#FFFFFF'
                                    }
                                    stroke={
                                        isApproved
                                            ? '#16785F'
                                            : showRipple
                                              ? '#B85D43'
                                              : '#102B46'
                                    }
                                    strokeWidth="1.8"
                                />
                                <text
                                    y="4"
                                    textAnchor="middle"
                                    fill="#102B46"
                                    fontSize="10.5"
                                    fontWeight="600"
                                    fontFamily="Manrope, sans-serif"
                                >
                                    Jemput sekolah
                                </text>
                            </g>

                            {/* Responsibility Node 2 — Makan Malam */}
                            <g transform="translate(336, 346)">
                                <rect
                                    x="-56"
                                    y="-15"
                                    width="112"
                                    height="30"
                                    rx="15"
                                    fill={showRipple ? '#FBEBDC' : '#FFFFFF'}
                                    stroke={showRipple ? '#A65F1F' : '#16785F'}
                                    strokeWidth="1.8"
                                />
                                <text
                                    y="4"
                                    textAnchor="middle"
                                    fill="#102B46"
                                    fontSize="10.5"
                                    fontWeight="600"
                                    fontFamily="Manrope, sans-serif"
                                >
                                    Makan malam
                                </text>
                            </g>
                        </svg>
                    </motion.div>
                </div>

                {/* Compact interactive phase switcher footer */}
                <div className="border-line/80 bg-surface flex flex-wrap items-center justify-between gap-3 border-t px-4 py-3 sm:px-5">
                    <div
                        className="flex flex-wrap items-center gap-1.5"
                        role="group"
                        aria-label="Tahap urutan kontinuitas"
                    >
                        {PHASE_ORDER.map((key, idx) => {
                            const active = idx === phaseIndex;
                            return (
                                <button
                                    key={key}
                                    type="button"
                                    onClick={() => setPhaseIndex(idx)}
                                    className={cn(
                                        'h-2 rounded-full transition-all duration-300',
                                        active
                                            ? 'bg-midnight w-7'
                                            : 'bg-line-strong hover:bg-ink-muted w-2',
                                    )}
                                    aria-label={`Lihat tahap ${PHASE_LABELS[key].step}: ${PHASE_LABELS[key].label}`}
                                    aria-pressed={active}
                                />
                            );
                        })}
                    </div>
                    <p className="text-ink-muted text-[11px] font-medium">
                        {prefersReducedMotion
                            ? 'Animasi dijeda sesuai preferensi reduced motion.'
                            : 'Kepemilikan hanya berubah setelah persetujuan penerima.'}
                    </p>
                </div>
            </div>
        </div>
    );
}

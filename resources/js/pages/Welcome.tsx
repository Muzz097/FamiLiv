import ApplicationLogo from '@/components/application-logo';
import HouseCutawaySection from '@/components/landing/HouseCutawaySection';
import InteractivePreview from '@/components/landing/InteractivePreview';
import LivingHouseholdHero, {
    HeroLandscape,
    STORY_STAGES,
    storyPalette,
    type CandidateId,
    type HandoverDecision,
    type StoryStage,
} from '@/components/landing/LivingHouseholdHero';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowDown, ArrowRight, Menu, X } from 'lucide-react';
import {
    AnimatePresence,
    motion,
    useMotionValue,
    useReducedMotion,
} from 'motion/react';
import { useEffect, useRef, useState } from 'react';

const navLinks = [
    { href: '#fitur-rumah', label: 'Fitur' },
    { href: '#cerita', label: 'Cara Kerja' },
    { href: '#privasi', label: 'Privasi' },
];

const NAV_EASE = [0.16, 1, 0.3, 1] as const;

function reveal(reduced: boolean | null, direction: 'left' | 'right' | 'up') {
    if (reduced) {
        return {};
    }
    const offset =
        direction === 'left'
            ? { x: -24, y: 0 }
            : direction === 'right'
              ? { x: 24, y: 0 }
              : { x: 0, y: 20 };
    return {
        initial: { opacity: 0, ...offset },
        whileInView: { opacity: 1, x: 0, y: 0 },
        viewport: { once: true, amount: 0.2 },
        transition: { duration: 0.55, ease: NAV_EASE },
    };
}

export default function Welcome({ auth }: PageProps) {
    const reduced = useReducedMotion();
    const storyRef = useRef<HTMLDivElement>(null);
    const navRef = useRef<HTMLDivElement>(null);
    const logoButtonRef = useRef<HTMLButtonElement>(null);
    const suppressFocus = useRef(false);
    const stageRef = useRef(0);

    const drawMotion = useMotionValue(0.65);
    const stageMotion = useMotionValue(0);
    const decisionMotion = useMotionValue(0);
    const candidateMotion = useMotionValue(0);

    const [stageIndex, setStageIndex] = useState(0);
    const [decision, setDecision] = useState<HandoverDecision>('pending');
    const [candidate, setCandidate] = useState<CandidateId>('dina');
    const [night, setNight] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [expanded, setExpanded] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const stage: StoryStage = STORY_STAGES[stageIndex] ?? 'hero';
    const currentPalette = storyPalette(stage, night);
    const backdrop = currentPalette.top;
    const isDarkScene = currentPalette.night;
    const headerDark = night || (scrolled && stage === 'closing');
    const compact = scrolled && !expanded && !mobileOpen;
    const recipient = candidate === 'dina' ? 'Dina' : 'Tanti';
    const motionEnabled = reduced !== true;

    useEffect(() => {
        decisionMotion.set(
            decision === 'accepted' ? 1 : decision === 'rejected' ? 2 : 0,
        );
    }, [decision, decisionMotion]);

    useEffect(() => {
        candidateMotion.set(candidate === 'tanti' ? 1 : 0);
    }, [candidate, candidateMotion]);

    useEffect(() => {
        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const apply = () => setNight(media.matches);
        apply();
        media.addEventListener('change', apply);
        return () => media.removeEventListener('change', apply);
    }, []);

    useEffect(() => {
        const root = storyRef.current;
        if (!root) {
            return;
        }
        let frame = 0;
        const update = () => {
            frame = 0;
            const beats = [
                ...root.querySelectorAll<HTMLElement>('[data-story-beat]'),
            ];
            const marker = window.innerHeight * 0.5;
            let index = stageRef.current;
            let draw = 1;
            const firstTop =
                beats.length > 0 ? beats[0].getBoundingClientRect().top : 0;
            const passed =
                beats.length > 0 &&
                beats[beats.length - 1].getBoundingClientRect().bottom <=
                    marker;

            if (firstTop > marker) {
                index = 0;
                draw = 0.65;
            } else if (passed) {
                index = beats.length - 1;
                draw = 1;
            } else {
                for (let i = 0; i < beats.length; i += 1) {
                    const rect = beats[i].getBoundingClientRect();
                    if (rect.top <= marker && rect.bottom > marker) {
                        index = i;
                        draw = (marker - rect.top) / Math.max(rect.height, 1);
                        break;
                    }
                }
            }
            draw = Math.min(1, Math.max(0, draw));
            drawMotion.set(motionEnabled ? draw : 1);
            stageMotion.set(index);
            if (index !== stageRef.current) {
                stageRef.current = index;
                setStageIndex(index);
            }
        };
        const onScroll = () => {
            setScrolled(window.scrollY > 40);
            if (frame) {
                return;
            }
            frame = window.requestAnimationFrame(update);
        };
        update();
        setScrolled(window.scrollY > 40);
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            if (frame) {
                window.cancelAnimationFrame(frame);
            }
        };
    }, [drawMotion, motionEnabled, stageMotion]);

    useEffect(() => {
        if (!mobileOpen && !expanded) {
            return;
        }
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') {
                return;
            }
            suppressFocus.current = true;
            setMobileOpen(false);
            setExpanded(false);
            logoButtonRef.current?.focus();
            window.setTimeout(() => {
                suppressFocus.current = false;
            }, 0);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [expanded, mobileOpen]);

    const closeMobile = () => setMobileOpen(false);
    const homeHref = route('home');
    const primaryHref = auth.user ? route('dashboard') : route('register');
    const primaryLabel = auth.user ? 'Buka Dasbor' : 'Buat Rumah Tangga';
    const sheetDarkClass = isDarkScene ? 'story-sheet-dark' : '';
    const storyInk = isDarkScene ? 'text-[#F4F2EB]' : 'text-[#102B46]';
    const storyMuted = isDarkScene ? 'text-[#BDD0E2]' : 'text-[#40566b]';
    const logoDarkClass = headerDark
        ? 'text-[#F4F2EB] [&>span:first-child]:bg-[#F4F2EB] [&>span:first-child]:text-[#102B46]'
        : 'text-[#102B46]';

    return (
        <>
            <Head title="FamiLiv — Saat rencana berubah, rumah tetap berjalan" />
            <div
                className={cn(
                    'living-story min-h-screen overflow-x-clip',
                    night ? 'text-[#F4F2EB]' : 'text-[#102B46]',
                )}
                style={{ backgroundColor: backdrop }}
            >
                <a
                    href="#main-content"
                    className="sr-only-focusable fixed top-4 left-4 z-[60] rounded-full bg-[#102B46] px-4 py-2 text-sm font-semibold text-[#F4F2EB]"
                >
                    Lompat ke konten utama
                </a>

                {/* Floating Translucent Navbar — shrinks smoothly into centered logo pill on scroll */}
                <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-3 sm:pt-4">
                    <div className="flex w-full max-w-5xl flex-col items-center">
                        <motion.div
                            ref={navRef}
                            layout={motionEnabled}
                            transition={{
                                layout: { duration: 0.38, ease: NAV_EASE },
                            }}
                            className={cn(
                                'pointer-events-auto relative flex h-14 items-center rounded-full border backdrop-blur-md transition-[width,max-width,padding,background-color,border-color,color,box-shadow] duration-300',
                                headerDark
                                    ? 'border-[#F4F2EB]/18 bg-[#0C2036]/75 text-[#F4F2EB] shadow-[0_18px_48px_-26px_rgba(3,10,18,0.92)]'
                                    : 'border-[#102B46]/12 bg-white/75 text-[#102B46] shadow-[0_18px_44px_-28px_rgba(16,43,70,0.55)]',
                                compact
                                    ? 'w-auto justify-center px-3'
                                    : 'w-full justify-between gap-2 px-3 sm:px-4',
                            )}
                            onMouseEnter={() => {
                                if (
                                    window.matchMedia(
                                        '(hover: hover) and (pointer: fine)',
                                    ).matches
                                ) {
                                    setExpanded(true);
                                }
                            }}
                            onMouseLeave={(event) => {
                                if (
                                    navRef.current?.contains(
                                        event.relatedTarget as Node,
                                    )
                                ) {
                                    return;
                                }
                                const active = document.activeElement;
                                if (
                                    active &&
                                    navRef.current?.contains(active)
                                ) {
                                    return;
                                }
                                setExpanded(false);
                            }}
                            onFocusCapture={() => {
                                if (!suppressFocus.current) {
                                    setExpanded(true);
                                }
                            }}
                            onBlurCapture={(event) => {
                                if (
                                    !event.currentTarget.contains(
                                        event.relatedTarget as Node,
                                    )
                                ) {
                                    setExpanded(false);
                                }
                            }}
                        >
                            {/* Left: Logo (interactive pill trigger on mobile / compact) */}
                            <button
                                ref={logoButtonRef}
                                type="button"
                                className="inline-flex cursor-pointer items-center rounded-full md:hidden"
                                aria-expanded={mobileOpen}
                                aria-controls="mobile-nav"
                                aria-label={
                                    mobileOpen
                                        ? 'Tutup navigasi'
                                        : 'Buka navigasi'
                                }
                                onClick={() => setMobileOpen((open) => !open)}
                            >
                                <ApplicationLogo
                                    className={cn('text-lg', logoDarkClass)}
                                />
                            </button>

                            <Link
                                href={homeHref}
                                className="hidden shrink-0 items-center rounded-full md:inline-flex"
                                aria-label={
                                    compact
                                        ? 'Perluas navigasi FamiLiv'
                                        : 'Beranda FamiLiv'
                                }
                                onClick={(event) => {
                                    if (compact) {
                                        event.preventDefault();
                                        setExpanded(true);
                                    }
                                }}
                            >
                                <ApplicationLogo
                                    className={cn('text-lg', logoDarkClass)}
                                />
                            </Link>

                            {/* Center: Navigation links (smoothly fade/collapse into pill) */}
                            <AnimatePresence initial={false}>
                                {!compact && (
                                    <motion.nav
                                        key="desktop-nav"
                                        aria-label="Navigasi utama"
                                        initial={
                                            motionEnabled
                                                ? { opacity: 0, width: 0 }
                                                : false
                                        }
                                        animate={{ opacity: 1, width: 'auto' }}
                                        exit={
                                            motionEnabled
                                                ? { opacity: 0, width: 0 }
                                                : undefined
                                        }
                                        transition={{
                                            duration: 0.28,
                                            ease: NAV_EASE,
                                        }}
                                        className="hidden items-center gap-1 overflow-hidden whitespace-nowrap md:flex"
                                    >
                                        {navLinks.map((link) => (
                                            <a
                                                key={link.href}
                                                href={link.href}
                                                className={cn(
                                                    'cursor-pointer rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors',
                                                    headerDark
                                                        ? 'text-[#E4EDF5] hover:bg-[#F4F2EB]/12 hover:text-white'
                                                        : 'text-[#102B46] hover:bg-[#102B46]/7',
                                                )}
                                            >
                                                {link.label}
                                            </a>
                                        ))}
                                    </motion.nav>
                                )}
                            </AnimatePresence>

                            {/* Right: Masuk & Daftar / CTA */}
                            <AnimatePresence initial={false}>
                                {!compact && (
                                    <motion.div
                                        key="desktop-actions"
                                        initial={
                                            motionEnabled
                                                ? { opacity: 0, width: 0 }
                                                : false
                                        }
                                        animate={{ opacity: 1, width: 'auto' }}
                                        exit={
                                            motionEnabled
                                                ? { opacity: 0, width: 0 }
                                                : undefined
                                        }
                                        transition={{
                                            duration: 0.28,
                                            ease: NAV_EASE,
                                        }}
                                        className="hidden shrink-0 items-center gap-1.5 overflow-hidden whitespace-nowrap md:flex"
                                    >
                                        {auth.user ? (
                                            <Button
                                                asChild
                                                size="sm"
                                                variant="secondary"
                                                className={cn(
                                                    'cursor-pointer rounded-full px-4',
                                                    headerDark &&
                                                        'bg-[#F4F2EB] text-[#102B46] hover:bg-white',
                                                )}
                                            >
                                                <Link href={route('dashboard')}>
                                                    Buka Dasbor
                                                </Link>
                                            </Button>
                                        ) : (
                                            <>
                                                <Button
                                                    asChild
                                                    size="sm"
                                                    variant="ghost"
                                                    className={cn(
                                                        'cursor-pointer rounded-full px-3.5',
                                                        headerDark
                                                            ? 'text-[#F4F2EB] hover:bg-[#F4F2EB]/12 hover:text-white'
                                                            : 'text-[#102B46] hover:bg-[#102B46]/7',
                                                    )}
                                                >
                                                    <Link href={route('login')}>
                                                        Masuk
                                                    </Link>
                                                </Button>
                                                <Button
                                                    asChild
                                                    size="sm"
                                                    variant="secondary"
                                                    className={cn(
                                                        'cursor-pointer rounded-full px-4',
                                                        headerDark &&
                                                            'bg-[#F4F2EB] text-[#102B46] hover:bg-white',
                                                    )}
                                                >
                                                    <Link
                                                        href={route('register')}
                                                    >
                                                        Daftar
                                                    </Link>
                                                </Button>
                                            </>
                                        )}
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Mobile compact controls when expanded */}
                            {!compact && (
                                <div className="flex items-center gap-1.5 md:hidden">
                                    <Button
                                        asChild
                                        size="sm"
                                        variant="secondary"
                                        className={cn(
                                            'cursor-pointer rounded-full px-3.5',
                                            headerDark &&
                                                'bg-[#F4F2EB] text-[#102B46] hover:bg-white',
                                        )}
                                    >
                                        <Link href={primaryHref}>
                                            {auth.user ? 'Dasbor' : 'Daftar'}
                                        </Link>
                                    </Button>
                                    <button
                                        type="button"
                                        aria-label={
                                            mobileOpen
                                                ? 'Tutup menu'
                                                : 'Buka menu'
                                        }
                                        aria-expanded={mobileOpen}
                                        aria-controls="mobile-nav"
                                        onClick={() =>
                                            setMobileOpen((open) => !open)
                                        }
                                        className={cn(
                                            'inline-flex size-9 cursor-pointer items-center justify-center rounded-full transition-colors',
                                            headerDark
                                                ? 'text-[#F4F2EB] hover:bg-[#F4F2EB]/12'
                                                : 'text-[#102B46] hover:bg-[#102B46]/8',
                                        )}
                                    >
                                        {mobileOpen ? (
                                            <X
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        ) : (
                                            <Menu
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                        )}
                                    </button>
                                </div>
                            )}
                        </motion.div>

                        <AnimatePresence>
                            {mobileOpen && (
                                <motion.div
                                    id="mobile-nav"
                                    initial={
                                        motionEnabled
                                            ? { opacity: 0, y: -8, scale: 0.98 }
                                            : false
                                    }
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={
                                        motionEnabled
                                            ? { opacity: 0, y: -8, scale: 0.98 }
                                            : undefined
                                    }
                                    transition={{
                                        duration: 0.22,
                                        ease: NAV_EASE,
                                    }}
                                    className={cn(
                                        'pointer-events-auto mt-2 w-full max-w-sm rounded-2xl border p-3 backdrop-blur-md md:hidden',
                                        headerDark
                                            ? 'border-[#F4F2EB]/18 bg-[#0C2036]/92 text-[#F4F2EB] shadow-[0_24px_60px_-28px_rgba(0,0,0,0.9)]'
                                            : 'border-[#102B46]/12 bg-white/90 text-[#102B46] shadow-[0_24px_60px_-28px_rgba(16,43,70,0.45)]',
                                    )}
                                >
                                    <nav
                                        aria-label="Navigasi seluler"
                                        className="flex flex-col"
                                    >
                                        {navLinks.map((link) => (
                                            <a
                                                key={link.href}
                                                href={link.href}
                                                onClick={closeMobile}
                                                className={cn(
                                                    'cursor-pointer rounded-xl px-3 py-2.5 text-base font-semibold transition-colors',
                                                    headerDark
                                                        ? 'hover:bg-[#F4F2EB]/10'
                                                        : 'hover:bg-[#102B46]/6',
                                                )}
                                            >
                                                {link.label}
                                            </a>
                                        ))}
                                    </nav>
                                    <div
                                        className={cn(
                                            'mt-2 flex flex-col gap-2 border-t pt-3',
                                            headerDark
                                                ? 'border-[#F4F2EB]/12'
                                                : 'border-[#102B46]/10',
                                        )}
                                    >
                                        {auth.user ? (
                                            <Button
                                                asChild
                                                variant="secondary"
                                                className={cn(
                                                    'w-full rounded-full',
                                                    headerDark &&
                                                        'bg-[#F4F2EB] text-[#102B46] hover:bg-white',
                                                )}
                                            >
                                                <Link href={route('dashboard')}>
                                                    Buka Dasbor
                                                </Link>
                                            </Button>
                                        ) : (
                                            <>
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                    className={cn(
                                                        'w-full rounded-full',
                                                        headerDark &&
                                                            'border-[#F4F2EB]/25 bg-transparent text-[#F4F2EB] hover:bg-[#F4F2EB]/10',
                                                    )}
                                                >
                                                    <Link
                                                        href={route('login')}
                                                        onClick={closeMobile}
                                                    >
                                                        Masuk
                                                    </Link>
                                                </Button>
                                                <Button
                                                    asChild
                                                    variant="secondary"
                                                    className={cn(
                                                        'w-full rounded-full',
                                                        headerDark &&
                                                            'bg-[#F4F2EB] text-[#102B46] hover:bg-white',
                                                    )}
                                                >
                                                    <Link
                                                        href={route('register')}
                                                        onClick={closeMobile}
                                                    >
                                                        Buat Rumah Tangga
                                                    </Link>
                                                </Button>
                                            </>
                                        )}
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </header>

                <main id="main-content">
                    {/* 1. WHAT FAMILIV IS — Full-viewport landscape hero */}
                    <section
                        id="beranda"
                        className="relative flex min-h-svh w-full flex-col overflow-hidden"
                    >
                        <HeroLandscape
                            night={night}
                            motionEnabled={motionEnabled}
                        />

                        {/* Subtle atmospheric wash solely for typography clarity, never a box */}
                        <div
                            className="pointer-events-none absolute inset-0"
                            aria-hidden="true"
                            style={{
                                background: night
                                    ? 'linear-gradient(108deg, rgba(7,21,37,0.72) 0%, rgba(7,21,37,0.34) 48%, transparent 74%)'
                                    : 'linear-gradient(108deg, rgba(244,242,235,0.48) 0%, rgba(244,242,235,0.16) 44%, transparent 70%)',
                            }}
                        />

                        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-start px-5 pt-28 pb-56 sm:px-8 sm:pt-32 lg:items-center lg:px-10 lg:py-28">
                            <motion.div
                                initial={
                                    motionEnabled
                                        ? { opacity: 0, y: 18 }
                                        : false
                                }
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.65, ease: NAV_EASE }}
                                className="max-w-xl lg:max-w-[36rem]"
                            >
                                <p
                                    className={cn(
                                        'font-mono text-xs font-semibold tracking-widest uppercase',
                                        night
                                            ? 'text-[#BDE8D5]'
                                            : 'text-[#102B46]',
                                    )}
                                >
                                    Platform Ketahanan Rumah Tangga
                                </p>
                                <h1
                                    className={cn(
                                        'font-display mt-3 text-[2.65rem] leading-[1.03] font-semibold tracking-tight text-balance sm:text-6xl lg:text-[4.1rem]',
                                        night
                                            ? 'text-[#F4F2EB]'
                                            : 'text-[#102B46]',
                                    )}
                                >
                                    Saat rencana berubah,
                                    <br />
                                    rumah tetap berjalan.
                                </h1>
                                <p
                                    className={cn(
                                        'mt-5 max-w-[34rem] text-base leading-relaxed font-medium sm:text-lg',
                                        night
                                            ? 'text-[#E1EBF4]'
                                            : 'text-[#163452]',
                                    )}
                                >
                                    FamiLiv adalah aplikasi web untuk keluarga:
                                    catat siapa mengerjakan apa, siapa tersedia
                                    kapan, dan lihat apa saja yang ikut
                                    terdampak saat jadwal berubah.
                                </p>

                                <div className="mt-8 flex flex-wrap items-center gap-3">
                                    <Button
                                        asChild
                                        size="lg"
                                        variant="secondary"
                                        className={cn(
                                            'cursor-pointer rounded-full px-6 shadow-sm',
                                            night &&
                                                'bg-[#F4F2EB] text-[#102B46] hover:bg-white',
                                        )}
                                    >
                                        <Link href={primaryHref}>
                                            {primaryLabel}
                                            <ArrowRight aria-hidden="true" />
                                        </Link>
                                    </Button>
                                    <Button
                                        asChild
                                        size="lg"
                                        variant="outline"
                                        className={cn(
                                            'cursor-pointer rounded-full px-6 backdrop-blur-sm',
                                            night
                                                ? 'border-[#F4F2EB]/35 bg-[#0C2036]/55 text-[#F4F2EB] hover:bg-[#0C2036]/80'
                                                : 'border-[#102B46]/25 bg-white/70 text-[#102B46] hover:bg-white/95',
                                        )}
                                    >
                                        <a href="#fitur-rumah">
                                            Buka denah fitur
                                            <ArrowDown aria-hidden="true" />
                                        </a>
                                    </Button>
                                </div>

                                <p
                                    className={cn(
                                        'mt-6 max-w-md text-xs leading-relaxed font-semibold sm:text-sm',
                                        night
                                            ? 'text-[#C8DBE9]'
                                            : 'text-[#1C3B58]',
                                    )}
                                >
                                    Sudah tersedia: rumah tangga, anggota,
                                    tanggung jawab, ketersediaan, ketergantungan
                                    yang dikonfirmasi, dan Ripple Map.
                                </p>
                            </motion.div>
                        </div>
                    </section>

                    {/* 2. ITS FEATURES — Architectural cutaway "Rumah Dibuka" */}
                    <HouseCutawaySection
                        dark={night}
                        motionEnabled={motionEnabled}
                    />

                    {/* 3. HOW IT WORKS — Preserved scroll-driven storytelling */}
                    <div ref={storyRef} className="relative">
                        <div className="sticky top-16 z-20 h-[46vh] lg:hidden">
                            <LivingHouseholdHero
                                storyRef={storyRef}
                                stage={stage}
                                decision={decision}
                                candidate={candidate}
                                night={night}
                                storyMotion={{
                                    draw: drawMotion,
                                    stage: stageMotion,
                                    decision: decisionMotion,
                                    candidate: candidateMotion,
                                }}
                                motionEnabled={motionEnabled}
                            />
                        </div>

                        <div className="relative z-10 -mt-[46vh] lg:mt-0 lg:grid lg:grid-cols-[minmax(22rem,36rem)_minmax(0,1fr)]">
                            <div>
                                <article
                                    id="cerita"
                                    data-story-beat="hero"
                                    className="flex min-h-svh scroll-mt-24 items-end px-4 pt-[52vh] pb-14 sm:px-6 lg:items-center lg:px-10 lg:py-28 xl:px-14"
                                >
                                    <motion.div
                                        {...reveal(reduced, 'left')}
                                        className={cn(
                                            'story-sheet w-full max-w-xl px-6 py-8 sm:px-8 sm:py-10',
                                            sheetDarkClass,
                                        )}
                                    >
                                        <p
                                            className={cn(
                                                'font-mono text-xs font-semibold tracking-widest uppercase',
                                                isDarkScene
                                                    ? 'text-[#BDE8D5]'
                                                    : 'text-[#16785F]',
                                            )}
                                        >
                                            Cara Kerja · Satu Sore Keluarga
                                        </p>
                                        <h2
                                            className={cn(
                                                'font-display mt-2 text-[2.2rem] leading-[1.05] font-semibold text-balance sm:text-5xl',
                                                storyInk,
                                            )}
                                        >
                                            Sore yang tenang di rumah.
                                        </h2>
                                        <p
                                            className={cn(
                                                'mt-4 text-base leading-relaxed',
                                                storyMuted,
                                            )}
                                        >
                                            Raka bertanggung jawab menjemput
                                            anak sekolah. Makan malam di rumah
                                            bergantung pada waktu tiba mereka.
                                            Semua benang masih tersambung rapi.
                                        </p>
                                        <p
                                            className={cn(
                                                'mt-4 text-sm leading-relaxed',
                                                storyMuted,
                                            )}
                                        >
                                            Gulir ke bawah untuk melihat apa
                                            yang terjadi saat rencana berubah
                                            mendadak. Data pada cerita ini
                                            bersifat ilustratif.
                                        </p>
                                    </motion.div>
                                </article>

                                <article
                                    id="gangguan"
                                    data-story-beat="disruption"
                                    className="flex min-h-svh scroll-mt-24 items-end px-4 pt-[52vh] pb-14 sm:px-6 lg:items-center lg:px-10 lg:py-28 xl:px-14"
                                >
                                    <motion.div
                                        {...reveal(reduced, 'right')}
                                        className={cn(
                                            'story-sheet w-full max-w-xl px-6 py-8 sm:px-8 sm:py-10',
                                            sheetDarkClass,
                                        )}
                                    >
                                        <p
                                            className={cn(
                                                'font-mono text-sm',
                                                storyInk,
                                            )}
                                        >
                                            15.00
                                        </p>
                                        <h2
                                            className={cn(
                                                'font-display mt-2 text-4xl leading-[1.05] font-semibold text-balance sm:text-5xl',
                                                storyInk,
                                            )}
                                        >
                                            Pukul tiga, Raka harus lembur.
                                        </h2>
                                        <p
                                            className={cn(
                                                'mt-4 text-base leading-relaxed',
                                                storyMuted,
                                            )}
                                        >
                                            Ia menandai tidak tersedia. Tidak
                                            perlu alasan medis atau cerita
                                            pribadi. Benang menuju jemput
                                            sekolah mengendur. Pemiliknya masih
                                            Raka.
                                        </p>
                                    </motion.div>
                                </article>

                                <article
                                    id="cara-kerja"
                                    data-story-beat="impact"
                                    className="flex min-h-svh scroll-mt-24 items-end px-4 pt-[52vh] pb-14 sm:px-6 lg:items-center lg:px-10 lg:py-28 xl:px-14"
                                >
                                    <motion.div
                                        {...reveal(reduced, 'up')}
                                        className={cn(
                                            'story-sheet w-full max-w-xl px-6 py-8 sm:px-8 sm:py-10',
                                            sheetDarkClass,
                                        )}
                                    >
                                        <h2
                                            className={cn(
                                                'font-display text-4xl leading-[1.05] font-semibold text-balance sm:text-5xl',
                                                storyInk,
                                            )}
                                        >
                                            Satu jadwal bergeser, yang lain
                                            ikut.
                                        </h2>
                                        <p
                                            className={cn(
                                                'mt-4 text-base leading-relaxed',
                                                storyMuted,
                                            )}
                                        >
                                            Jemput sekolah
                                            <span className="font-mono text-xs">
                                                {' '}
                                                16.45{' '}
                                            </span>
                                            bergantung pada Raka. Siapkan makan
                                            malam
                                            <span className="font-mono text-xs">
                                                {' '}
                                                18.15{' '}
                                            </span>
                                            bergantung pada waktu tiba di rumah.
                                            Ripple Map mengikuti relasi yang
                                            dikonfirmasi keluarga, bukan tebakan
                                            baru.
                                        </p>
                                        <p
                                            className={cn(
                                                'mt-3 text-sm leading-relaxed',
                                                storyMuted,
                                            )}
                                        >
                                            Lingkaran adalah orang, persegi
                                            adalah tanggung jawab. Biru
                                            informasi, koral terdampak, kuning
                                            usulan, hijau terhubung.
                                        </p>
                                    </motion.div>
                                </article>

                                <article
                                    id="fitur"
                                    data-story-beat="alternatives"
                                    className="flex min-h-svh scroll-mt-24 items-end px-4 pt-[52vh] pb-14 sm:px-6 lg:items-center lg:px-10 lg:py-28 xl:px-14"
                                >
                                    <motion.div
                                        {...reveal(reduced, 'left')}
                                        className={cn(
                                            'story-sheet w-full max-w-xl px-6 py-8 sm:px-8 sm:py-10',
                                            sheetDarkClass,
                                        )}
                                    >
                                        <h2
                                            className={cn(
                                                'font-display text-4xl leading-[1.05] font-semibold text-balance sm:text-5xl',
                                                storyInk,
                                            )}
                                        >
                                            Siapa yang bisa bantu?
                                        </h2>
                                        <p
                                            className={cn(
                                                'mt-4 text-base leading-relaxed',
                                                storyMuted,
                                            )}
                                        >
                                            Contoh ilustratif, bukan data rumah
                                            tangga Anda. Plan B di dalam
                                            aplikasi masih dikembangkan. RATA,
                                            nanti, memisahkan waktu, upaya,
                                            perencanaan, dan koordinasi sebagai
                                            bahan diskusi — bukan peringkat.
                                        </p>
                                        <InteractivePreview
                                            mode="alternatives"
                                            candidate={candidate}
                                            decision={decision}
                                            onCandidate={setCandidate}
                                            onAccept={() =>
                                                setDecision('accepted')
                                            }
                                            onReject={() =>
                                                setDecision('rejected')
                                            }
                                            onReset={() =>
                                                setDecision('pending')
                                            }
                                            dark={isDarkScene}
                                        />
                                    </motion.div>
                                </article>

                                <article
                                    id="simulasi"
                                    data-story-beat="consent"
                                    className="flex min-h-svh scroll-mt-24 items-end px-4 pt-[52vh] pb-14 sm:px-6 lg:items-center lg:px-10 lg:py-28 xl:px-14"
                                >
                                    <motion.div
                                        {...reveal(reduced, 'right')}
                                        className={cn(
                                            'story-sheet w-full max-w-xl px-6 py-8 sm:px-8 sm:py-10',
                                            sheetDarkClass,
                                        )}
                                    >
                                        <h2
                                            className={cn(
                                                'font-display text-4xl leading-[1.05] font-semibold text-balance sm:text-5xl',
                                                storyInk,
                                            )}
                                        >
                                            {recipient} yang memutuskan.
                                        </h2>
                                        <InteractivePreview
                                            mode="consent"
                                            candidate={candidate}
                                            decision={decision}
                                            onCandidate={setCandidate}
                                            onAccept={() =>
                                                setDecision('accepted')
                                            }
                                            onReject={() =>
                                                setDecision('rejected')
                                            }
                                            onReset={() =>
                                                setDecision('pending')
                                            }
                                            dark={isDarkScene}
                                        />
                                    </motion.div>
                                </article>

                                <article
                                    id="privasi"
                                    data-story-beat="privacy"
                                    className="flex min-h-svh scroll-mt-24 items-end px-4 pt-[52vh] pb-14 sm:px-6 lg:items-center lg:px-10 lg:py-28 xl:px-14"
                                >
                                    <motion.div
                                        {...reveal(reduced, 'up')}
                                        className={cn(
                                            'story-sheet w-full max-w-xl px-6 py-8 sm:px-8 sm:py-10',
                                            sheetDarkClass,
                                        )}
                                    >
                                        <h2
                                            className={cn(
                                                'font-display text-4xl leading-[1.05] font-semibold text-balance sm:text-5xl',
                                                storyInk,
                                            )}
                                        >
                                            Urusan rumah tetap di rumah.
                                        </h2>
                                        <p
                                            className={cn(
                                                'mt-4 text-base leading-relaxed',
                                                storyMuted,
                                            )}
                                        >
                                            Pagar menutup halaman. Tanggung
                                            jawab, ketersediaan, dan relasi
                                            hanya ada di rumah tangga yang Anda
                                            ikuti. Undangan anggota dikelola
                                            pemilik. Usulan tidak mengubah
                                            pemilik tanpa penerimaan.
                                        </p>
                                    </motion.div>
                                </article>

                                {/* 4. GET STARTED — Closing night scene */}
                                <article
                                    id="mulai"
                                    data-story-beat="closing"
                                    className="flex min-h-svh scroll-mt-24 items-end px-4 pt-[52vh] pb-14 sm:px-6 lg:items-center lg:px-10 lg:py-28 xl:px-14"
                                >
                                    <motion.div
                                        {...reveal(reduced, 'left')}
                                        className={cn(
                                            'story-sheet w-full max-w-xl px-6 py-8 sm:px-8 sm:py-10',
                                            sheetDarkClass,
                                        )}
                                    >
                                        <h2
                                            className={cn(
                                                'font-display text-4xl leading-[1.05] font-semibold text-balance sm:text-5xl',
                                                storyInk,
                                            )}
                                        >
                                            Mulai dari rumahmu sendiri.
                                        </h2>
                                        <p
                                            className={cn(
                                                'mt-4 text-base leading-relaxed',
                                                storyMuted,
                                            )}
                                        >
                                            {decision === 'accepted'
                                                ? `Dalam simulasi ini, jemput sekolah berpindah ke ${recipient}.`
                                                : decision === 'rejected'
                                                  ? 'Dalam simulasi ini, jemput sekolah tetap milik Raka.'
                                                  : 'Simulasi di atas belum memindahkan apa pun.'}{' '}
                                            Catat tanggung jawab, ketersediaan,
                                            dan ketergantungan yang keluarga
                                            konfirmasi.
                                        </p>
                                        <div className="mt-7 flex flex-wrap gap-3">
                                            <Button
                                                asChild
                                                size="lg"
                                                variant="secondary"
                                                className={cn(
                                                    'cursor-pointer rounded-full',
                                                    isDarkScene &&
                                                        'bg-[#F4F2EB] text-[#102B46] hover:bg-white',
                                                )}
                                            >
                                                <Link href={primaryHref}>
                                                    {primaryLabel}
                                                    <ArrowRight aria-hidden="true" />
                                                </Link>
                                            </Button>
                                            {!auth.user && (
                                                <Button
                                                    asChild
                                                    size="lg"
                                                    variant="outline"
                                                    className={cn(
                                                        'cursor-pointer rounded-full',
                                                        isDarkScene &&
                                                            'border-[#F4F2EB]/30 bg-transparent text-[#F4F2EB] hover:bg-[#F4F2EB]/10',
                                                    )}
                                                >
                                                    <Link href={route('login')}>
                                                        Masuk
                                                    </Link>
                                                </Button>
                                            )}
                                        </div>
                                    </motion.div>
                                </article>
                            </div>

                            <div className="sticky top-0 hidden h-svh lg:block">
                                <LivingHouseholdHero
                                    storyRef={storyRef}
                                    stage={stage}
                                    decision={decision}
                                    candidate={candidate}
                                    night={night}
                                    storyMotion={{
                                        draw: drawMotion,
                                        stage: stageMotion,
                                        decision: decisionMotion,
                                        candidate: candidateMotion,
                                    }}
                                    motionEnabled={motionEnabled}
                                />
                            </div>
                        </div>
                    </div>
                </main>

                <footer
                    className={cn(
                        'relative z-10 border-t transition-colors duration-500',
                        isDarkScene
                            ? 'border-[#F4F2EB]/12 bg-[#071525] text-[#F4F2EB]'
                            : 'border-[#102B46]/10 bg-[#F4F2EB] text-[#102B46]',
                    )}
                >
                    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:items-start lg:justify-between lg:px-8">
                        <div className="max-w-sm">
                            <Link href={homeHref} aria-label="Beranda FamiLiv">
                                <ApplicationLogo
                                    className={cn(
                                        'text-lg',
                                        isDarkScene &&
                                            'text-[#F4F2EB] [&>span:first-child]:bg-[#F4F2EB] [&>span:first-child]:text-[#102B46]',
                                    )}
                                />
                            </Link>
                            <p
                                className={cn(
                                    'mt-3 text-sm leading-relaxed',
                                    isDarkScene
                                        ? 'text-[#BDD0E2]'
                                        : 'text-[#40566b]',
                                )}
                            >
                                Beyond Household Management. Towards Household
                                Resilience.
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-10 text-sm">
                            <div>
                                <p className="font-semibold">Jelajah</p>
                                <ul
                                    className={cn(
                                        'mt-3 space-y-2',
                                        isDarkScene
                                            ? 'text-[#BDD0E2]'
                                            : 'text-[#40566b]',
                                    )}
                                >
                                    {navLinks.map((link) => (
                                        <li key={link.href}>
                                            <a
                                                href={link.href}
                                                className={cn(
                                                    'transition-colors',
                                                    isDarkScene
                                                        ? 'hover:text-white'
                                                        : 'hover:text-[#102B46]',
                                                )}
                                            >
                                                {link.label}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div>
                                <p className="font-semibold">Akun</p>
                                <ul
                                    className={cn(
                                        'mt-3 space-y-2',
                                        isDarkScene
                                            ? 'text-[#BDD0E2]'
                                            : 'text-[#40566b]',
                                    )}
                                >
                                    {auth.user ? (
                                        <li>
                                            <Link
                                                href={route('dashboard')}
                                                className={cn(
                                                    'transition-colors',
                                                    isDarkScene
                                                        ? 'hover:text-white'
                                                        : 'hover:text-[#102B46]',
                                                )}
                                            >
                                                Buka Dasbor
                                            </Link>
                                        </li>
                                    ) : (
                                        <>
                                            <li>
                                                <Link
                                                    href={route('login')}
                                                    className={cn(
                                                        'transition-colors',
                                                        isDarkScene
                                                            ? 'hover:text-white'
                                                            : 'hover:text-[#102B46]',
                                                    )}
                                                >
                                                    Masuk
                                                </Link>
                                            </li>
                                            <li>
                                                <Link
                                                    href={route('register')}
                                                    className={cn(
                                                        'transition-colors',
                                                        isDarkScene
                                                            ? 'hover:text-white'
                                                            : 'hover:text-[#102B46]',
                                                    )}
                                                >
                                                    Buat Rumah Tangga
                                                </Link>
                                            </li>
                                        </>
                                    )}
                                </ul>
                            </div>
                        </div>
                    </div>
                    <div
                        className={cn(
                            'mx-auto max-w-7xl border-t px-4 py-5 text-xs sm:px-6 lg:px-8',
                            isDarkScene
                                ? 'border-[#F4F2EB]/10 text-[#89A5C2]'
                                : 'border-[#102B46]/10 text-[#40566b]',
                        )}
                    >
                        Saat rencana berubah, rumah tetap berjalan.
                    </div>
                </footer>
            </div>
        </>
    );
}

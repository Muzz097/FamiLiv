import ApplicationLogo from '@/components/application-logo';
import InteractivePreview from '@/components/landing/InteractivePreview';
import LivingHouseholdHero, {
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
import { ArrowRight } from 'lucide-react';
import { motion, useMotionValue, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

const navLinks = [
    { href: '#cerita', label: 'Cerita' },
    { href: '#cara-kerja', label: 'Dampak' },
    { href: '#simulasi', label: 'Persetujuan' },
    { href: '#privasi', label: 'Privasi' },
];

function reveal(reduced: boolean | null, direction: 'left' | 'right' | 'up') {
    if (reduced) {
        return {};
    }
    const offset =
        direction === 'left'
            ? { x: -28, y: 0 }
            : direction === 'right'
              ? { x: 32, y: 0 }
              : { x: 0, y: 22 };
    return {
        initial: { opacity: 0, ...offset },
        whileInView: { opacity: 1, x: 0, y: 0 },
        viewport: { once: true, amount: 0.2 },
        transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] as const },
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
    const backdrop = storyPalette(stage, night).top;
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
            const passed =
                beats.length > 0 &&
                beats[beats.length - 1].getBoundingClientRect().bottom <=
                    marker;
            if (passed) {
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
            setScrolled(window.scrollY > 28);
            if (frame) {
                return;
            }
            frame = window.requestAnimationFrame(update);
        };
        update();
        setScrolled(window.scrollY > 28);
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

    return (
        <>
            <Head title="FamiLiv — Saat rencana berubah, rumah tetap berjalan" />
            <div
                ref={storyRef}
                className="living-story min-h-screen overflow-x-clip text-[#102B46]"
                style={{ backgroundColor: backdrop }}
            >
                <a
                    href="#main-content"
                    className="sr-only-focusable fixed top-4 left-4 z-[60] rounded-full bg-[#102B46] px-4 py-2 text-sm font-semibold text-[#F4F2EB]"
                >
                    Lompat ke konten utama
                </a>

                <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-4 pt-3">
                    <div className="flex w-full max-w-5xl flex-col items-center">
                        <div
                            ref={navRef}
                            className={cn(
                                'pointer-events-auto flex h-14 items-center overflow-hidden rounded-full border border-[#102B46]/15 bg-[#F4F2EB] text-[#102B46] shadow-[0_16px_40px_-28px_rgba(16,43,70,0.85)] transition-[max-width,padding] duration-300',
                                compact
                                    ? 'w-14 max-w-14 justify-center px-1.5'
                                    : 'w-full max-w-5xl justify-between gap-2 px-2 sm:px-3',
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
                            <button
                                ref={logoButtonRef}
                                type="button"
                                className="cursor-pointer rounded-full md:hidden"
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
                                    className={cn(
                                        'text-lg',
                                        compact &&
                                            '[&>span:last-child]:sr-only',
                                    )}
                                />
                            </button>
                            <Link
                                href={homeHref}
                                className="hidden rounded-full md:inline-flex"
                                aria-label="Beranda FamiLiv"
                                onClick={(event) => {
                                    if (scrolled && !expanded) {
                                        event.preventDefault();
                                        setExpanded(true);
                                    }
                                }}
                            >
                                <ApplicationLogo
                                    className={cn(
                                        'text-lg',
                                        compact &&
                                            '[&>span:last-child]:sr-only',
                                    )}
                                />
                            </Link>

                            <nav
                                aria-label="Navigasi utama"
                                className={cn(
                                    'items-center gap-1',
                                    compact ? 'hidden' : 'hidden md:flex',
                                )}
                                inert={compact ? true : undefined}
                            >
                                {navLinks.map((link) => (
                                    <a
                                        key={link.href}
                                        href={link.href}
                                        className="cursor-pointer rounded-full px-3 py-1.5 text-sm font-semibold hover:bg-[#102B46]/5"
                                    >
                                        {link.label}
                                    </a>
                                ))}
                            </nav>

                            <div
                                className={cn(
                                    'ml-auto items-center gap-1',
                                    compact ? 'hidden' : 'hidden md:flex',
                                )}
                                inert={compact ? true : undefined}
                            >
                                {auth.user ? (
                                    <Button
                                        asChild
                                        size="sm"
                                        variant="secondary"
                                        className="cursor-pointer rounded-full"
                                    >
                                        <Link href={route('dashboard')}>
                                            Dasbor
                                        </Link>
                                    </Button>
                                ) : (
                                    <>
                                        <Button
                                            asChild
                                            size="sm"
                                            variant="ghost"
                                            className="cursor-pointer rounded-full"
                                        >
                                            <Link href={route('login')}>
                                                Masuk
                                            </Link>
                                        </Button>
                                        <Button
                                            asChild
                                            size="sm"
                                            variant="secondary"
                                            className="cursor-pointer rounded-full"
                                        >
                                            <Link href={route('register')}>
                                                Mulai
                                            </Link>
                                        </Button>
                                    </>
                                )}
                            </div>

                            {!compact && (
                                <div className="md:hidden">
                                    <Button
                                        asChild
                                        size="sm"
                                        variant="secondary"
                                        className="cursor-pointer rounded-full"
                                    >
                                        <Link href={primaryHref}>
                                            {auth.user ? 'Dasbor' : 'Mulai'}
                                        </Link>
                                    </Button>
                                </div>
                            )}
                        </div>

                        {mobileOpen && (
                            <div
                                id="mobile-nav"
                                className="pointer-events-auto mt-2 w-full max-w-sm border border-[#102B46]/15 bg-[#F4F2EB] p-3 text-[#102B46] md:hidden"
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
                                            className="cursor-pointer px-2 py-3 text-base font-semibold"
                                        >
                                            {link.label}
                                        </a>
                                    ))}
                                    <Link
                                        href={homeHref}
                                        onClick={closeMobile}
                                        className="px-2 py-3 text-base font-semibold"
                                    >
                                        Beranda
                                    </Link>
                                </nav>
                                <div className="mt-2 flex flex-col gap-2 border-t border-[#102B46]/10 pt-3">
                                    {auth.user ? (
                                        <Button
                                            asChild
                                            variant="secondary"
                                            className="w-full rounded-full"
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
                                                className="w-full rounded-full"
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
                                                className="w-full rounded-full"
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
                            </div>
                        )}
                    </div>
                </header>

                <div className="relative">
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

                    <main
                        id="main-content"
                        className="relative z-10 -mt-[46vh] lg:mt-0 lg:grid lg:grid-cols-[minmax(22rem,36rem)_minmax(0,1fr)]"
                    >
                        <div>
                            <article
                                id="cerita"
                                data-story-beat="hero"
                                className="flex min-h-svh scroll-mt-24 items-end px-4 pt-[52vh] pb-14 sm:px-6 lg:items-center lg:px-10 lg:py-28 xl:px-14"
                            >
                                <motion.div
                                    {...reveal(reduced, 'left')}
                                    className="story-sheet w-full max-w-xl px-6 py-8 sm:px-8 sm:py-10"
                                >
                                    <h1 className="font-display text-[2.55rem] leading-[1.02] font-semibold text-balance text-[#102B46] sm:text-5xl">
                                        Saat rencana berubah, rumah tetap
                                        berjalan.
                                    </h1>
                                    <p className="mt-4 text-base leading-relaxed text-[#40566b]">
                                        FamiLiv membuat tanggung jawab rumah
                                        tangga terlihat, dampaknya
                                        terantisipasi, dan pengalihannya hanya
                                        terjadi jika penerima setuju.
                                    </p>
                                    <div className="mt-7 flex flex-wrap gap-3">
                                        <Button
                                            asChild
                                            size="lg"
                                            variant="secondary"
                                            className="cursor-pointer rounded-full"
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
                                            className="cursor-pointer rounded-full"
                                        >
                                            <a href="#simulasi">
                                                Lihat satu sore
                                            </a>
                                        </Button>
                                    </div>
                                    <p className="mt-5 text-sm leading-relaxed text-[#40566b]">
                                        Yang sudah dapat dipakai: rumah tangga,
                                        anggota, tanggung jawab, ketersediaan,
                                        ketergantungan yang dikonfirmasi, dan
                                        Ripple Map. Plan B, Smart Handover,
                                        serta RATA masih dikembangkan.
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
                                    className="story-sheet w-full max-w-xl px-6 py-8 sm:px-8 sm:py-10"
                                >
                                    <p className="font-mono text-sm text-[#102B46]">
                                        15.00
                                    </p>
                                    <h2 className="font-display mt-2 text-4xl leading-[1.05] font-semibold text-balance text-[#102B46] sm:text-5xl">
                                        Pukul tiga, Raka harus lembur.
                                    </h2>
                                    <p className="mt-4 text-base leading-relaxed text-[#40566b]">
                                        Ia menandai tidak tersedia. Tidak perlu
                                        alasan medis atau cerita pribadi. Benang
                                        menuju jemput sekolah mengendur.
                                        Pemiliknya masih Raka.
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
                                    className="story-sheet w-full max-w-xl px-6 py-8 sm:px-8 sm:py-10"
                                >
                                    <h2 className="font-display text-4xl leading-[1.05] font-semibold text-balance text-[#102B46] sm:text-5xl">
                                        Satu jadwal bergeser, yang lain ikut.
                                    </h2>
                                    <p className="mt-4 text-base leading-relaxed text-[#40566b]">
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
                                    <p className="mt-3 text-sm leading-relaxed text-[#40566b]">
                                        Lingkaran adalah orang, persegi adalah
                                        tanggung jawab. Biru informasi, koral
                                        terdampak, kuning usulan, hijau
                                        terhubung.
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
                                    className="story-sheet w-full max-w-xl px-6 py-8 sm:px-8 sm:py-10"
                                >
                                    <h2 className="font-display text-4xl leading-[1.05] font-semibold text-balance text-[#102B46] sm:text-5xl">
                                        Siapa yang bisa bantu?
                                    </h2>
                                    <p className="mt-4 text-base leading-relaxed text-[#40566b]">
                                        Contoh ilustratif, bukan data rumah
                                        tangga Anda. Plan B di dalam aplikasi
                                        masih dikembangkan. RATA, nanti,
                                        memisahkan waktu, upaya, perencanaan,
                                        dan koordinasi sebagai bahan diskusi —
                                        bukan peringkat.
                                    </p>
                                    <InteractivePreview
                                        mode="alternatives"
                                        candidate={candidate}
                                        decision={decision}
                                        onCandidate={setCandidate}
                                        onAccept={() => setDecision('accepted')}
                                        onReject={() => setDecision('rejected')}
                                        onReset={() => setDecision('pending')}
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
                                    className="story-sheet w-full max-w-xl px-6 py-8 sm:px-8 sm:py-10"
                                >
                                    <h2 className="font-display text-4xl leading-[1.05] font-semibold text-balance text-[#102B46] sm:text-5xl">
                                        {recipient} yang memutuskan.
                                    </h2>
                                    <InteractivePreview
                                        mode="consent"
                                        candidate={candidate}
                                        decision={decision}
                                        onCandidate={setCandidate}
                                        onAccept={() => setDecision('accepted')}
                                        onReject={() => setDecision('rejected')}
                                        onReset={() => setDecision('pending')}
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
                                    className="story-sheet w-full max-w-xl px-6 py-8 sm:px-8 sm:py-10"
                                >
                                    <h2 className="font-display text-4xl leading-[1.05] font-semibold text-balance text-[#102B46] sm:text-5xl">
                                        Urusan rumah tetap di rumah.
                                    </h2>
                                    <p className="mt-4 text-base leading-relaxed text-[#40566b]">
                                        Pagar menutup halaman. Tanggung jawab,
                                        ketersediaan, dan relasi hanya ada di
                                        rumah tangga yang Anda ikuti. Undangan
                                        anggota dikelola pemilik. Usulan tidak
                                        mengubah pemilik tanpa penerimaan.
                                    </p>
                                </motion.div>
                            </article>

                            <article
                                id="mulai"
                                data-story-beat="closing"
                                className="flex min-h-svh scroll-mt-24 items-end px-4 pt-[52vh] pb-14 sm:px-6 lg:items-center lg:px-10 lg:py-28 xl:px-14"
                            >
                                <motion.div
                                    {...reveal(reduced, 'left')}
                                    className="story-sheet w-full max-w-xl px-6 py-8 sm:px-8 sm:py-10"
                                >
                                    <h2 className="font-display text-4xl leading-[1.05] font-semibold text-balance text-[#102B46] sm:text-5xl">
                                        Mulai dari rumahmu sendiri.
                                    </h2>
                                    <p className="mt-4 text-base leading-relaxed text-[#40566b]">
                                        {decision === 'accepted'
                                            ? `Dalam simulasi ini, jemput sekolah berpindah ke ${recipient}.`
                                            : decision === 'rejected'
                                              ? 'Dalam simulasi ini, jemput sekolah tetap milik Raka.'
                                              : 'Simulasi di atas belum memindahkan apa pun.'}{' '}
                                        Catat tanggung jawab, ketersediaan, dan
                                        ketergantungan yang keluarga konfirmasi.
                                    </p>
                                    <div className="mt-7 flex flex-wrap gap-3">
                                        <Button
                                            asChild
                                            size="lg"
                                            variant="secondary"
                                            className="cursor-pointer rounded-full"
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
                                                className="cursor-pointer rounded-full"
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
                    </main>
                </div>

                <footer className="relative z-10 bg-[#F4F2EB] text-[#102B46]">
                    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 sm:px-6 lg:flex-row lg:items-start lg:justify-between lg:px-8">
                        <div className="max-w-sm">
                            <Link href={homeHref} aria-label="Beranda FamiLiv">
                                <ApplicationLogo className="text-lg" />
                            </Link>
                            <p className="mt-3 text-sm leading-relaxed text-[#40566b]">
                                Beyond Household Management. Towards Household
                                Resilience.
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-10 text-sm">
                            <div>
                                <p className="font-semibold">Cerita</p>
                                <ul className="mt-3 space-y-2 text-[#40566b]">
                                    {navLinks.map((link) => (
                                        <li key={link.href}>
                                            <a
                                                href={link.href}
                                                className="hover:text-[#102B46]"
                                            >
                                                {link.label}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div>
                                <p className="font-semibold">Akun</p>
                                <ul className="mt-3 space-y-2 text-[#40566b]">
                                    {auth.user ? (
                                        <li>
                                            <Link
                                                href={route('dashboard')}
                                                className="hover:text-[#102B46]"
                                            >
                                                Buka Dasbor
                                            </Link>
                                        </li>
                                    ) : (
                                        <>
                                            <li>
                                                <Link
                                                    href={route('login')}
                                                    className="hover:text-[#102B46]"
                                                >
                                                    Masuk
                                                </Link>
                                            </li>
                                            <li>
                                                <Link
                                                    href={route('register')}
                                                    className="hover:text-[#102B46]"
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
                    <div className="mx-auto max-w-7xl border-t border-[#102B46]/10 px-4 py-5 text-xs text-[#40566b] sm:px-6 lg:px-8">
                        Saat rencana berubah, rumah tetap berjalan.
                    </div>
                </footer>
            </div>
        </>
    );
}

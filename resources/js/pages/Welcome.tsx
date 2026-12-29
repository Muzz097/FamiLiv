import ApplicationLogo from '@/components/application-logo';
import InteractivePreview from '@/components/landing/InteractivePreview';
import LivingHouseholdHero from '@/components/landing/LivingHouseholdHero';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    Clock3,
    Eye,
    GitBranch,
    HeartHandshake,
    LockKeyhole,
    Menu,
    Route as RouteIcon,
    Scale,
    ShieldCheck,
    Sparkles,
    UsersRound,
    Waypoints,
    X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

const navLinks = [
    { href: '#fitur', label: 'Fitur' },
    { href: '#cara-kerja', label: 'Cara Kerja' },
    { href: '#privasi', label: 'Privasi' },
];

const challengePoints = [
    {
        index: '01',
        title: 'Tanggung jawab tersembunyi',
        description:
            'Pekerjaan merencanakan, mengingat, dan mengoordinasikan sering kali hanya ada di kepala satu orang.',
    },
    {
        index: '02',
        title: 'Ketergantungan tak terlihat',
        description:
            'Satu jadwal yang mundur bisa mengganggu makan malam, antar-jemput, atau agenda lain karena relasinya tidak tercatat.',
    },
    {
        index: '03',
        title: 'Beban selalu jatuh ke orang yang sama',
        description:
            'Saat keadaan mendadak berubah, tidak ada alternatif yang siap pakai atau mekanisme pengalihan yang saling disepakati.',
    },
];

const workflowSteps = [
    {
        step: '01',
        title: 'Understand',
        subtitle: 'Pahami struktur rumah tangga',
        description:
            'Petakan tanggung jawab, pemilik, cadangan, ketersediaan, serta ketergantungan yang dikonfirmasi keluarga.',
        icon: Eye,
        status: 'Fondasi tersedia',
    },
    {
        step: '02',
        title: 'Anticipate',
        subtitle: 'Antisipasi dampak berantai',
        description:
            'Saat seseorang berhalangan, telusuri tanggung jawab langsung dan lanjutan melalui Ripple Map.',
        icon: Waypoints,
        status: 'Ripple Map tersedia',
    },
    {
        step: '03',
        title: 'Rebalance',
        subtitle: 'Susun alternatif yang adil',
        description:
            'Bandingkan kandidat berdasarkan kapasitas dan batasan nyata, lalu ajukan pengalihan dengan persetujuan.',
        icon: HeartHandshake,
        status: 'Dalam pengembangan',
    },
    {
        step: '04',
        title: 'Continue',
        subtitle: 'Rumah tetap berjalan',
        description:
            'Penerima memutuskan, konteks tetap utuh, dan setiap perubahan tersimpan sebagai riwayat bersama.',
        icon: RouteIcon,
        status: 'Dalam pengembangan',
    },
];

const privacyPillars = [
    {
        icon: LockKeyhole,
        title: 'Minimisasi data',
        description:
            'Status ketersediaan memakai kategori umum seperti tersedia, terbatas, atau tidak tersedia — tanpa meminta diagnosis medis atau cerita pribadi.',
    },
    {
        icon: ShieldCheck,
        title: 'Isolasi rumah tangga',
        description:
            'Seluruh data tanggung jawab, ketersediaan, dan relasi terikat ketat pada ruang rumah tangga yang Anda ikuti dan tervalidasi di server.',
    },
    {
        icon: UsersRound,
        title: 'Akses berbasis peran',
        description:
            'Peran anggota dibedakan dengan jelas. Undangan anggota baru hanya dapat dikelola oleh pemilik rumah tangga.',
    },
    {
        icon: HeartHandshake,
        title: 'Persetujuan manusia',
        description:
            'Rekomendasi bersifat penasihat. Kepemilikan tanggung jawab tidak pernah berubah otomatis tanpa penerimaan eksplisit dari penerima.',
    },
];

function MiniRippleDiagram() {
    return (
        <svg
            viewBox="0 0 280 96"
            className="h-24 w-full"
            fill="none"
            aria-hidden="true"
        >
            <path
                d="M52 48 C 92 48, 102 28, 138 28"
                stroke="#B85D43"
                strokeWidth="2"
                strokeDasharray="4 4"
            />
            <path
                d="M156 28 C 188 28, 198 64, 224 64"
                stroke="#E8A16C"
                strokeWidth="2"
                strokeDasharray="4 4"
            />
            <path
                d="M52 48 C 92 48, 106 70, 140 70"
                stroke="#102B46"
                strokeOpacity="0.22"
                strokeWidth="1.6"
            />
            <circle
                cx="44"
                cy="48"
                r="14"
                fill="#F7E9E4"
                stroke="#B85D43"
                strokeWidth="1.8"
            />
            <circle cx="44" cy="48" r="4.5" fill="#B85D43" />
            <rect
                x="128"
                y="16"
                width="60"
                height="24"
                rx="12"
                fill="#FFFFFF"
                stroke="#B85D43"
                strokeWidth="1.5"
            />
            <rect
                x="128"
                y="58"
                width="54"
                height="24"
                rx="12"
                fill="#F4F2EB"
                stroke="#C5BFB0"
                strokeWidth="1.2"
            />
            <rect
                x="206"
                y="52"
                width="58"
                height="24"
                rx="12"
                fill="#FBEBDC"
                stroke="#A65F1F"
                strokeWidth="1.5"
            />
        </svg>
    );
}

function MiniPlanBDiagram() {
    return (
        <div
            className="flex h-24 flex-col justify-center gap-2"
            aria-hidden="true"
        >
            <div className="border-forest/35 bg-success-soft/75 flex items-center justify-between rounded-xl border px-3 py-1.5">
                <span className="bg-forest size-2 rounded-full" />
                <span className="bg-forest/20 mx-2.5 h-2 flex-1 rounded-full" />
                <span className="text-forest font-mono text-[10px] font-semibold">
                    LAYAK
                </span>
            </div>
            <div className="border-warm/45 bg-warning-soft/70 flex items-center justify-between rounded-xl border px-3 py-1.5">
                <span className="bg-warm size-2 rounded-full" />
                <span className="bg-warm/30 mx-2.5 h-2 w-2/3 rounded-full" />
                <span className="text-warning font-mono text-[10px] font-semibold">
                    SYARAT
                </span>
            </div>
            <div className="border-line bg-paper/70 flex items-center justify-between rounded-xl border border-dashed px-3 py-1.5">
                <span className="bg-line-strong size-2 rounded-full" />
                <span className="bg-line-strong/60 mx-2.5 h-2 w-1/3 rounded-full" />
                <span className="text-ink-muted font-mono text-[10px] font-semibold">
                    TERBATAS
                </span>
            </div>
        </div>
    );
}

function MiniHandoverDiagram() {
    return (
        <div
            className="flex h-24 items-center justify-between gap-2 px-1"
            aria-hidden="true"
        >
            <div className="border-line bg-surface flex flex-col items-center rounded-xl border px-3 py-2">
                <span className="bg-midnight text-paper flex size-7 items-center justify-center rounded-full text-[10px] font-bold">
                    RK
                </span>
                <span className="text-ink-muted mt-1 font-mono text-[9px]">
                    Asal
                </span>
            </div>
            <div className="flex flex-1 flex-col items-center gap-1">
                <span className="border-editorial/35 bg-primary-soft text-primary-strong rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold">
                    SETUJU?
                </span>
                <div className="bg-editorial/40 h-0.5 w-full rounded-full" />
            </div>
            <div className="border-forest/40 bg-success-soft/60 flex flex-col items-center rounded-xl border px-3 py-2">
                <span className="bg-forest flex size-7 items-center justify-center rounded-full text-[10px] font-bold text-white">
                    DN
                </span>
                <span className="text-forest mt-1 font-mono text-[9px] font-semibold">
                    Penerima
                </span>
            </div>
        </div>
    );
}

function MiniRataDiagram() {
    const bars = [
        { label: 'Waktu', pct: '72%', color: 'bg-midnight' },
        { label: 'Upaya', pct: '54%', color: 'bg-editorial' },
        { label: 'Rencana', pct: '84%', color: 'bg-terracotta' },
        { label: 'Koordinasi', pct: '62%', color: 'bg-forest' },
    ];
    return (
        <div
            className="flex h-24 flex-col justify-center gap-1.5"
            aria-hidden="true"
        >
            {bars.map((bar) => (
                <div key={bar.label} className="flex items-center gap-2">
                    <span className="text-ink-muted w-16 text-[10px] font-medium">
                        {bar.label}
                    </span>
                    <div className="bg-paper h-2 flex-1 overflow-hidden rounded-full">
                        <div
                            className={cn('h-full rounded-full', bar.color)}
                            style={{ width: bar.pct }}
                        />
                    </div>
                </div>
            ))}
        </div>
    );
}

export default function Welcome({ auth }: PageProps) {
    const prefersReducedMotion = useReducedMotion();
    const [scrolled, setScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 24);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    useEffect(() => {
        if (!mobileMenuOpen) return;
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setMobileMenuOpen(false);
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [mobileMenuOpen]);

    const reveal = (delay = 0) =>
        prefersReducedMotion
            ? {}
            : {
                  initial: { opacity: 0, y: 18 },
                  whileInView: { opacity: 1, y: 0 },
                  viewport: { once: true, margin: '-60px' },
                  transition: {
                      duration: 0.5,
                      delay,
                      ease: [0.22, 1, 0.36, 1] as const,
                  },
              };

    return (
        <>
            <Head title="FamiLiv — Saat rencana berubah, rumah tetap berjalan" />

            <div className="bg-canvas text-ink min-h-screen overflow-x-clip">
                <a
                    href="#main-content"
                    className="sr-only-focusable bg-midnight text-paper fixed top-4 left-4 z-[60] rounded-full px-4 py-2 text-sm font-semibold"
                >
                    Lompat ke konten utama
                </a>

                {/* 1. Floating Pill Navbar */}
                <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-4 pt-4 sm:px-6">
                    <div
                        className={cn(
                            'pointer-events-auto mx-auto flex h-14 max-w-5xl items-center justify-between gap-3 rounded-full border px-3.5 transition-all duration-300 sm:px-5',
                            scrolled
                                ? 'border-line/90 bg-surface-strong/95 shadow-panel backdrop-blur-md'
                                : 'border-line/60 bg-canvas/75 backdrop-blur-sm',
                        )}
                    >
                        <Link
                            href={route('home')}
                            className="shrink-0 rounded-full py-1"
                            aria-label="Beranda FamiLiv"
                        >
                            <ApplicationLogo className="text-lg" />
                        </Link>

                        <nav
                            aria-label="Navigasi utama"
                            className="hidden items-center gap-1 md:flex"
                        >
                            {navLinks.map((link) => (
                                <a
                                    key={link.href}
                                    href={link.href}
                                    className="text-ink-soft hover:bg-paper hover:text-ink rounded-full px-3.5 py-1.5 text-sm font-semibold transition-colors"
                                >
                                    {link.label}
                                </a>
                            ))}
                        </nav>

                        <div className="hidden items-center gap-2 md:flex">
                            {auth.user ? (
                                <Button
                                    asChild
                                    size="sm"
                                    className="rounded-full px-4"
                                >
                                    <Link href={route('dashboard')}>
                                        Buka Dasbor
                                        <ArrowRight aria-hidden="true" />
                                    </Link>
                                </Button>
                            ) : (
                                <>
                                    <Button
                                        asChild
                                        variant="ghost"
                                        size="sm"
                                        className="rounded-full px-3.5"
                                    >
                                        <Link href={route('login')}>Masuk</Link>
                                    </Button>
                                    <Button
                                        asChild
                                        size="sm"
                                        className="bg-midnight text-paper hover:bg-charcoal rounded-full px-4"
                                    >
                                        <Link href={route('register')}>
                                            Mulai Gratis
                                        </Link>
                                    </Button>
                                </>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={() => setMobileMenuOpen((open) => !open)}
                            className="text-ink hover:bg-paper flex size-9 items-center justify-center rounded-full transition-colors md:hidden"
                            aria-expanded={mobileMenuOpen}
                            aria-controls="mobile-nav"
                            aria-label={
                                mobileMenuOpen ? 'Tutup menu' : 'Buka menu'
                            }
                        >
                            {mobileMenuOpen ? (
                                <X className="size-5" aria-hidden="true" />
                            ) : (
                                <Menu className="size-5" aria-hidden="true" />
                            )}
                        </button>
                    </div>

                    {/* Mobile menu panel */}
                    <AnimatePresence>
                        {mobileMenuOpen && (
                            <motion.div
                                id="mobile-nav"
                                initial={
                                    prefersReducedMotion
                                        ? undefined
                                        : { opacity: 0, y: -8, scale: 0.98 }
                                }
                                animate={
                                    prefersReducedMotion
                                        ? undefined
                                        : { opacity: 1, y: 0, scale: 1 }
                                }
                                exit={
                                    prefersReducedMotion
                                        ? undefined
                                        : { opacity: 0, y: -8, scale: 0.98 }
                                }
                                transition={{ duration: 0.2 }}
                                className="border-line bg-surface-strong shadow-float pointer-events-auto mx-auto mt-2 max-w-5xl rounded-[20px] border p-4 md:hidden"
                            >
                                <nav
                                    aria-label="Navigasi seluler"
                                    className="flex flex-col gap-1"
                                >
                                    {navLinks.map((link) => (
                                        <a
                                            key={link.href}
                                            href={link.href}
                                            onClick={() =>
                                                setMobileMenuOpen(false)
                                            }
                                            className="text-ink hover:bg-paper rounded-xl px-3.5 py-2.5 text-sm font-semibold"
                                        >
                                            {link.label}
                                        </a>
                                    ))}
                                </nav>
                                <div className="border-line mt-3 flex flex-col gap-2 border-t pt-3">
                                    {auth.user ? (
                                        <Button
                                            asChild
                                            className="w-full rounded-full"
                                        >
                                            <Link href={route('dashboard')}>
                                                Buka Dasbor
                                                <ArrowRight aria-hidden="true" />
                                            </Link>
                                        </Button>
                                    ) : (
                                        <>
                                            <Button
                                                asChild
                                                variant="outline"
                                                className="w-full rounded-full"
                                            >
                                                <Link href={route('login')}>
                                                    Masuk
                                                </Link>
                                            </Button>
                                            <Button
                                                asChild
                                                className="bg-midnight text-paper hover:bg-charcoal w-full rounded-full"
                                            >
                                                <Link href={route('register')}>
                                                    Buat Rumah Tangga
                                                </Link>
                                            </Button>
                                        </>
                                    )}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </header>

                <main id="main-content">
                    {/* 2. Hero — Living Household */}
                    <section className="relative pt-28 pb-16 sm:pt-32 sm:pb-20 lg:pt-36 lg:pb-24">
                        <div
                            className="paper-grid pointer-events-none absolute inset-0 opacity-45"
                            aria-hidden="true"
                        />
                        <div className="relative mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-center lg:gap-14 lg:px-8">
                            <motion.div {...reveal(0)}>
                                <Badge
                                    tone="success"
                                    className="border-forest/20 bg-sage-soft text-forest mb-5 px-3 py-1.5"
                                >
                                    <span
                                        className="bg-forest size-1.5 rounded-full"
                                        aria-hidden="true"
                                    />
                                    Living Household · Household Continuity
                                    Engine
                                </Badge>

                                <h1 className="font-display text-ink text-4xl leading-[1.06] font-semibold tracking-tight text-balance sm:text-5xl lg:text-[3.65rem]">
                                    Saat rencana berubah,{' '}
                                    <span className="text-editorial">
                                        rumah tetap berjalan.
                                    </span>
                                </h1>

                                <p className="text-ink-soft mt-5 max-w-xl text-base leading-relaxed text-pretty sm:text-lg">
                                    FamiLiv membantu keluarga memetakan tanggung
                                    jawab, mengantisipasi dampak saat jadwal
                                    berubah, dan mengalihkan peran dengan
                                    persetujuan — agar beban tidak terus jatuh
                                    ke orang yang sama.
                                </p>

                                <div className="mt-8 flex flex-wrap items-center gap-3">
                                    <Button
                                        asChild
                                        size="lg"
                                        className="bg-midnight text-paper hover:bg-charcoal rounded-full px-7"
                                    >
                                        <Link
                                            href={
                                                auth.user
                                                    ? route('dashboard')
                                                    : route('register')
                                            }
                                        >
                                            {auth.user
                                                ? 'Buka Dasbor'
                                                : 'Buat Rumah Tangga'}
                                            <ArrowRight aria-hidden="true" />
                                        </Link>
                                    </Button>
                                    <Button
                                        asChild
                                        variant="outline"
                                        size="lg"
                                        className="rounded-full px-6"
                                    >
                                        <a href="#simulasi">Lihat Simulasi</a>
                                    </Button>
                                </div>

                                <p className="text-ink-muted mt-5 max-w-lg text-xs leading-relaxed">
                                    <strong className="text-ink-soft">
                                        Status produk saat ini:
                                    </strong>{' '}
                                    rumah tangga, tanggung jawab, ketersediaan,
                                    ketergantungan terkonfirmasi, dan Ripple Map
                                    sudah tersedia. Plan B, Smart Handover,
                                    serta RATA Engine masih dalam pengembangan.
                                </p>
                            </motion.div>

                            <motion.div {...reveal(0.1)} className="relative">
                                <LivingHouseholdHero />
                            </motion.div>
                        </div>
                    </section>

                    {/* 3. The Challenge */}
                    <section className="border-line bg-surface/80 border-y py-16 sm:py-20 lg:py-24">
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:items-start lg:gap-16">
                                <motion.div {...reveal(0)}>
                                    <p className="text-terracotta font-mono text-[11px] font-semibold tracking-[0.18em] uppercase">
                                        Tantangan
                                    </p>
                                    <h2 className="font-display text-ink mt-2 text-3xl leading-[1.12] font-semibold text-balance sm:text-4xl">
                                        Masalah rumah tangga bukan sekadar
                                        daftar tugas.
                                    </h2>
                                    <p className="text-ink-soft mt-4 text-sm leading-relaxed sm:text-base">
                                        Daftar tugas hanya mencatat apa yang
                                        perlu selesai. Saat seseorang lembur,
                                        sakit, atau bepergian, keluarga justru
                                        membutuhkan kejelasan tentang siapa
                                        terdampak dan siapa yang bisa membantu.
                                    </p>
                                </motion.div>

                                <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
                                    {challengePoints.map((point, index) => (
                                        <motion.div
                                            key={point.index}
                                            {...reveal(index * 0.06)}
                                            className="border-line bg-surface-strong flex flex-col gap-2 rounded-[18px] border p-5 sm:p-6 lg:flex-row lg:items-start lg:gap-5"
                                        >
                                            <span className="text-terracotta bg-terracotta-soft flex size-9 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold">
                                                {point.index}
                                            </span>
                                            <div>
                                                <h3 className="text-ink font-sans text-base font-semibold">
                                                    {point.title}
                                                </h3>
                                                <p className="text-ink-soft mt-1.5 text-sm leading-relaxed">
                                                    {point.description}
                                                </p>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* 4. How FamiLiv Works */}
                    <section
                        id="cara-kerja"
                        className="scroll-mt-24 py-16 sm:py-20 lg:py-24"
                    >
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <motion.div {...reveal(0)} className="max-w-2xl">
                                <p className="text-forest font-mono text-[11px] font-semibold tracking-[0.18em] uppercase">
                                    Cara Kerja
                                </p>
                                <h2 className="font-display text-ink mt-2 text-3xl font-semibold text-balance sm:text-4xl">
                                    Understand → Anticipate → Rebalance →
                                    Continue
                                </h2>
                                <p className="text-ink-soft mt-3 text-sm leading-relaxed sm:text-base">
                                    Empat langkah terhubung dalam{' '}
                                    <em>Household Continuity Engine</em> agar
                                    perubahan kecil tidak berubah menjadi krisis
                                    harian.
                                </p>
                            </motion.div>

                            <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                                {workflowSteps.map((item, idx) => {
                                    const Icon = item.icon;
                                    const isAvailable = idx < 2;
                                    return (
                                        <motion.div
                                            key={item.title}
                                            {...reveal(idx * 0.06)}
                                            className="border-line bg-surface-strong relative flex flex-col justify-between rounded-[20px] border p-6"
                                        >
                                            <div>
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="bg-sage-soft text-forest flex size-10 items-center justify-center rounded-xl">
                                                        <Icon
                                                            className="size-5"
                                                            aria-hidden="true"
                                                        />
                                                    </span>
                                                    <span className="text-ink-muted font-mono text-xs font-medium">
                                                        {item.step}
                                                    </span>
                                                </div>
                                                <h3 className="font-display text-ink mt-5 text-xl font-semibold">
                                                    {item.title}
                                                </h3>
                                                <p className="text-ink-muted mt-0.5 text-xs font-semibold">
                                                    {item.subtitle}
                                                </p>
                                                <p className="text-ink-soft mt-3 text-sm leading-relaxed">
                                                    {item.description}
                                                </p>
                                            </div>
                                            <div className="border-line/80 mt-5 border-t pt-3">
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wide uppercase',
                                                        isAvailable
                                                            ? 'text-forest'
                                                            : 'text-ink-muted',
                                                    )}
                                                >
                                                    {isAvailable ? (
                                                        <CheckCircle2
                                                            className="size-3"
                                                            aria-hidden="true"
                                                        />
                                                    ) : (
                                                        <Clock3
                                                            className="size-3"
                                                            aria-hidden="true"
                                                        />
                                                    )}
                                                    {item.status}
                                                </span>
                                            </div>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    {/* 5. Signature Features */}
                    <section
                        id="fitur"
                        className="border-line bg-surface/75 scroll-mt-24 border-y py-16 sm:py-20 lg:py-24"
                    >
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <motion.div
                                {...reveal(0)}
                                className="flex flex-wrap items-end justify-between gap-4"
                            >
                                <div className="max-w-2xl">
                                    <p className="text-editorial font-mono text-[11px] font-semibold tracking-[0.18em] uppercase">
                                        Fitur Utama
                                    </p>
                                    <h2 className="font-display text-ink mt-2 text-3xl font-semibold text-balance sm:text-4xl">
                                        Dirancang untuk ketangguhan, bukan
                                        sekadar produktivitas.
                                    </h2>
                                </div>
                                <p className="text-ink-muted max-w-xs text-xs leading-relaxed">
                                    Kami membedakan secara jujur antara
                                    kemampuan yang sudah tersedia dan yang
                                    sedang dikembangkan.
                                </p>
                            </motion.div>

                            <div className="mt-12 grid gap-5 md:grid-cols-2">
                                {/* Ripple Map */}
                                <motion.article
                                    {...reveal(0)}
                                    className="border-line bg-surface-strong shadow-panel flex flex-col justify-between rounded-[22px] border p-6 sm:p-7"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="bg-primary-soft text-editorial flex size-10 items-center justify-center rounded-xl">
                                                <Waypoints
                                                    className="size-5"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <Badge tone="success">
                                                <CheckCircle2
                                                    className="size-3"
                                                    aria-hidden="true"
                                                />
                                                Tersedia
                                            </Badge>
                                        </div>
                                        <h3 className="font-display text-ink mt-4 text-2xl font-semibold">
                                            Ripple Map
                                        </h3>
                                        <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                                            Visualisasi dampak langsung dan
                                            lanjutan berdasarkan ketergantungan
                                            yang dikonfirmasi keluarga — lengkap
                                            dengan alasan mengapa setiap node
                                            terdampak.
                                        </p>
                                    </div>
                                    <div className="border-line bg-paper/55 mt-6 rounded-2xl border p-3">
                                        <MiniRippleDiagram />
                                    </div>
                                </motion.article>

                                {/* Plan B Simulator */}
                                <motion.article
                                    {...reveal(0.06)}
                                    className="border-line bg-surface-strong flex flex-col justify-between rounded-[22px] border p-6 sm:p-7"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="bg-warning-soft text-warning flex size-10 items-center justify-center rounded-xl">
                                                <Sparkles
                                                    className="size-5"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <Badge tone="warning">
                                                <Clock3
                                                    className="size-3"
                                                    aria-hidden="true"
                                                />
                                                Dalam pengembangan
                                            </Badge>
                                        </div>
                                        <h3 className="font-display text-ink mt-4 text-2xl font-semibold">
                                            Plan B Simulator
                                        </h3>
                                        <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                                            Menyusun alternatif pemulihan secara
                                            berdampingan dengan status layak,
                                            bersyarat, atau tidak layak beserta
                                            alasan deterministik yang dapat
                                            diperiksa.
                                        </p>
                                    </div>
                                    <div className="border-line bg-paper/55 mt-6 rounded-2xl border p-3">
                                        <MiniPlanBDiagram />
                                    </div>
                                </motion.article>

                                {/* Smart Handover */}
                                <motion.article
                                    {...reveal(0.1)}
                                    className="border-line bg-surface-strong flex flex-col justify-between rounded-[22px] border p-6 sm:p-7"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="bg-sage-soft text-forest flex size-10 items-center justify-center rounded-xl">
                                                <HeartHandshake
                                                    className="size-5"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <Badge tone="warning">
                                                <Clock3
                                                    className="size-3"
                                                    aria-hidden="true"
                                                />
                                                Dalam pengembangan
                                            </Badge>
                                        </div>
                                        <h3 className="font-display text-ink mt-4 text-2xl font-semibold">
                                            Smart Handover
                                        </h3>
                                        <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                                            Pengalihan tanggung jawab berbasis
                                            persetujuan penerima. Konteks tetap
                                            utuh, penolakan dihormati, dan
                                            setiap keputusan tercatat rapi.
                                        </p>
                                    </div>
                                    <div className="border-line bg-paper/55 mt-6 rounded-2xl border p-3">
                                        <MiniHandoverDiagram />
                                    </div>
                                </motion.article>

                                {/* RATA Engine */}
                                <motion.article
                                    {...reveal(0.14)}
                                    className="border-line bg-surface-strong flex flex-col justify-between rounded-[22px] border p-6 sm:p-7"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-3">
                                            <span className="bg-terracotta-soft text-terracotta flex size-10 items-center justify-center rounded-xl">
                                                <Scale
                                                    className="size-5"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <Badge tone="warning">
                                                <Clock3
                                                    className="size-3"
                                                    aria-hidden="true"
                                                />
                                                Dalam pengembangan
                                            </Badge>
                                        </div>
                                        <h3 className="font-display text-ink mt-4 text-2xl font-semibold">
                                            RATA Engine
                                        </h3>
                                        <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                                            Membaca beban waktu, upaya fisik,
                                            perencanaan, dan koordinasi secara
                                            terpisah — sebagai bahan diskusi
                                            keluarga, bukan skor moral atau
                                            peringkat.
                                        </p>
                                    </div>
                                    <div className="border-line bg-paper/55 mt-6 rounded-2xl border p-3">
                                        <MiniRataDiagram />
                                    </div>
                                </motion.article>
                            </div>

                            <p className="text-ink-muted mt-6 text-center text-xs">
                                Fondasi yang sudah aktif hari ini: pembuatan
                                rumah tangga &amp; zona waktu, undangan peran
                                pemilik, manajemen tanggung jawab, jendela
                                ketersediaan, serta ketergantungan
                                terkonfirmasi.
                            </p>
                        </div>
                    </section>

                    {/* 6. Interactive Product Preview */}
                    <section
                        id="simulasi"
                        className="scroll-mt-24 py-16 sm:py-20 lg:py-24"
                    >
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <motion.div
                                {...reveal(0)}
                                className="mb-10 max-w-2xl"
                            >
                                <p className="text-forest font-mono text-[11px] font-semibold tracking-[0.18em] uppercase">
                                    Pratinjau Interaktif
                                </p>
                                <h2 className="font-display text-ink mt-2 text-3xl font-semibold text-balance sm:text-4xl">
                                    Lihat bagaimana rumah tangga beradaptasi
                                    dalam satu skenario.
                                </h2>
                                <p className="text-ink-soft mt-3 text-sm leading-relaxed sm:text-base">
                                    Ikuti alur dari kondisi stabil hingga
                                    persetujuan pengalihan ketika satu anggota
                                    mendadak tidak tersedia.
                                </p>
                            </motion.div>

                            <InteractivePreview />
                        </div>
                    </section>

                    {/* 7. Privacy & Trust */}
                    <section
                        id="privasi"
                        className="border-line bg-surface/80 scroll-mt-24 border-y py-16 sm:py-20 lg:py-24"
                    >
                        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                            <motion.div {...reveal(0)} className="max-w-2xl">
                                <p className="text-midnight font-mono text-[11px] font-semibold tracking-[0.18em] uppercase">
                                    Privasi &amp; Kepercayaan
                                </p>
                                <h2 className="font-display text-ink mt-2 text-3xl font-semibold text-balance sm:text-4xl">
                                    Data keluarga dijaga sesederhana dan seaman
                                    mungkin.
                                </h2>
                                <p className="text-ink-soft mt-3 text-sm leading-relaxed sm:text-base">
                                    Kami tidak mengklaim sertifikasi keamanan
                                    eksternal yang belum dimiliki. Perlindungan
                                    dibangun langsung melalui prinsip arsitektur
                                    dan aturan otorisasi aplikasi.
                                </p>
                            </motion.div>

                            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                {privacyPillars.map((pillar, idx) => {
                                    const Icon = pillar.icon;
                                    return (
                                        <motion.div
                                            key={pillar.title}
                                            {...reveal(idx * 0.05)}
                                            className="border-line bg-surface-strong rounded-[18px] border p-5 sm:p-6"
                                        >
                                            <span className="bg-paper text-midnight flex size-10 items-center justify-center rounded-xl">
                                                <Icon
                                                    className="size-5"
                                                    aria-hidden="true"
                                                />
                                            </span>
                                            <h3 className="text-ink mt-4 font-sans text-base font-semibold">
                                                {pillar.title}
                                            </h3>
                                            <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                                                {pillar.description}
                                            </p>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    {/* 8. Closing CTA */}
                    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
                        <motion.div
                            {...reveal(0)}
                            className="bg-midnight text-paper shadow-float relative overflow-hidden rounded-[22px] px-6 py-12 sm:px-10 sm:py-16 lg:px-16"
                        >
                            <div
                                className="paper-grid pointer-events-none absolute inset-0 opacity-25"
                                aria-hidden="true"
                            />
                            <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                                <div className="max-w-2xl">
                                    <p className="text-mint font-mono text-[11px] font-medium tracking-[0.18em] uppercase">
                                        Mulai dengan kejelasan
                                    </p>
                                    <h2 className="font-display text-paper mt-2.5 text-3xl leading-[1.1] font-semibold text-balance sm:text-4xl lg:text-[2.6rem]">
                                        Petakan tanggung jawab hari ini, sebelum
                                        perubahan mendadak berikutnya.
                                    </h2>
                                    <p className="text-paper/80 mt-3.5 max-w-xl text-sm leading-relaxed sm:text-base">
                                        Buat ruang rumah tangga Anda, undang
                                        anggota keluarga, dan mulai catat
                                        tanggung jawab serta ketergantungan yang
                                        disepakati bersama.
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-3">
                                    <Button
                                        asChild
                                        size="lg"
                                        className="bg-paper text-midnight rounded-full px-7 hover:bg-white"
                                    >
                                        <Link
                                            href={
                                                auth.user
                                                    ? route('dashboard')
                                                    : route('register')
                                            }
                                        >
                                            {auth.user
                                                ? 'Buka Dasbor'
                                                : 'Buat Rumah Tangga'}
                                            <ArrowRight aria-hidden="true" />
                                        </Link>
                                    </Button>
                                    {!auth.user && (
                                        <Button
                                            asChild
                                            size="lg"
                                            variant="outline"
                                            className="border-paper/30 text-paper hover:bg-paper/10 rounded-full bg-transparent px-6"
                                        >
                                            <Link href={route('login')}>
                                                Masuk
                                            </Link>
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </motion.div>
                    </section>
                </main>

                {/* 9. Professional Footer */}
                <footer className="border-line bg-surface/65 border-t">
                    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                        <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-start">
                            <div className="max-w-sm">
                                <Link
                                    href={route('home')}
                                    aria-label="Beranda FamiLiv"
                                >
                                    <ApplicationLogo className="text-lg" />
                                </Link>
                                <p className="text-ink-soft mt-3 text-sm leading-relaxed">
                                    Beyond Household Management. Towards
                                    Household Resilience.
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-10 text-sm">
                                <div>
                                    <p className="text-ink font-semibold">
                                        Produk
                                    </p>
                                    <ul className="text-ink-soft mt-3 space-y-2">
                                        <li>
                                            <a
                                                href="#cara-kerja"
                                                className="hover:text-ink transition-colors"
                                            >
                                                Cara Kerja
                                            </a>
                                        </li>
                                        <li>
                                            <a
                                                href="#fitur"
                                                className="hover:text-ink transition-colors"
                                            >
                                                Fitur Utama
                                            </a>
                                        </li>
                                        <li>
                                            <a
                                                href="#simulasi"
                                                className="hover:text-ink transition-colors"
                                            >
                                                Simulasi Interaktif
                                            </a>
                                        </li>
                                        <li>
                                            <a
                                                href="#privasi"
                                                className="hover:text-ink transition-colors"
                                            >
                                                Privasi &amp; Kepercayaan
                                            </a>
                                        </li>
                                    </ul>
                                </div>
                                <div>
                                    <p className="text-ink font-semibold">
                                        Akun
                                    </p>
                                    <ul className="text-ink-soft mt-3 space-y-2">
                                        {auth.user ? (
                                            <li>
                                                <Link
                                                    href={route('dashboard')}
                                                    className="hover:text-ink transition-colors"
                                                >
                                                    Buka Dasbor
                                                </Link>
                                            </li>
                                        ) : (
                                            <>
                                                <li>
                                                    <Link
                                                        href={route('login')}
                                                        className="hover:text-ink transition-colors"
                                                    >
                                                        Masuk
                                                    </Link>
                                                </li>
                                                <li>
                                                    <Link
                                                        href={route('register')}
                                                        className="hover:text-ink transition-colors"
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

                        <div className="border-line/80 text-ink-muted mt-10 flex flex-col gap-2 border-t pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
                            <p className="flex items-center gap-1.5">
                                <GitBranch
                                    className="size-3.5"
                                    aria-hidden="true"
                                />
                                Saat rencana berubah, rumah tetap berjalan.
                            </p>
                            <p>
                                FamiLiv · Family Resilience &amp; Shared
                                Responsibility Platform
                            </p>
                        </div>
                    </div>
                </footer>
            </div>
        </>
    );
}

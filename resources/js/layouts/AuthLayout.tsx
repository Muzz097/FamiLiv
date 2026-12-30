import ApplicationLogo from '@/components/application-logo';
import {
    AuthHouseContext,
    INITIAL_LOGIN_HOUSE_STATE,
    INITIAL_REGISTER_HOUSE_STATE,
    type AuthMode,
    type LoginHouseState,
    type RegisterHouseState,
} from '@/components/auth/AuthContext';
import { ReactiveHouseIllustration } from '@/components/auth/ReactiveHouseIllustration';
import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useMemo, useState, type PropsWithChildren } from 'react';

function useIsDesktop(): boolean {
    const [isDesktop, setIsDesktop] = useState<boolean>(() => {
        if (typeof window === 'undefined') {
            return true;
        }
        return window.matchMedia('(min-width: 1024px)').matches;
    });

    useEffect(() => {
        const media = window.matchMedia('(min-width: 1024px)');
        const onChange = (event: MediaQueryListEvent) =>
            setIsDesktop(event.matches);

        setIsDesktop(media.matches);
        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
    }, []);

    return isDesktop;
}

const LIQUID_EASE = [0.65, 0, 0.35, 1] as const;
const PANEL_DURATION = 0.8;

/**
 * Right-facing curve for when the house sits on the LEFT (Register mode).
 * Left-facing curve for when the house sits on the RIGHT (Login mode).
 * During transition, the wave bulges smoothly and settles into a calm curve.
 */
function LiquidEdge({
    side,
    isTransitioning,
    reducedMotion,
}: {
    side: 'left' | 'right';
    isTransitioning: boolean;
    reducedMotion: boolean;
}) {
    const isLeftEdge = side === 'left';

    const restPath = isLeftEdge
        ? 'M80 0 L42 0 C 20 190, 62 380, 36 560 C 18 700, 56 860, 44 1000 L80 1000 Z'
        : 'M0 0 L38 0 C 60 190, 18 380, 44 560 C 62 700, 24 860, 36 1000 L0 1000 Z';

    const surgePath = isLeftEdge
        ? 'M80 0 L28 0 C -14 210, 74 420, 8 610 C -8 760, 64 890, 30 1000 L80 1000 Z'
        : 'M0 0 L52 0 C 94 210, 6 420, 72 610 C 88 760, 16 890, 50 1000 L0 1000 Z';

    const strokeRestPath = isLeftEdge
        ? 'M42 0 C 20 190, 62 380, 36 560 C 18 700, 56 860, 44 1000'
        : 'M38 0 C 60 190, 18 380, 44 560 C 62 700, 24 860, 36 1000';

    const strokeSurgePath = isLeftEdge
        ? 'M28 0 C -14 210, 74 420, 8 610 C -8 760, 64 890, 30 1000'
        : 'M52 0 C 94 210, 6 420, 72 610 C 88 760, 16 890, 50 1000';

    return (
        <svg
            viewBox="0 0 80 1000"
            preserveAspectRatio="none"
            aria-hidden="true"
            className={
                isLeftEdge
                    ? 'pointer-events-none absolute top-0 -left-16 z-10 h-full w-16'
                    : 'pointer-events-none absolute top-0 -right-16 z-10 h-full w-16'
            }
        >
            <defs>
                <linearGradient
                    id={`liquid-edge-${side}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                >
                    <stop offset="0%" stopColor="#071525" />
                    <stop offset="56%" stopColor="#102844" />
                    <stop offset="100%" stopColor="#10261F" />
                </linearGradient>
            </defs>
            <motion.path
                fill={`url(#liquid-edge-${side})`}
                initial={false}
                animate={{
                    d:
                        isTransitioning && !reducedMotion
                            ? [restPath, surgePath, restPath]
                            : restPath,
                }}
                transition={
                    reducedMotion
                        ? { duration: 0 }
                        : {
                              duration: PANEL_DURATION,
                              ease: LIQUID_EASE,
                          }
                }
            />
            <motion.path
                fill="none"
                stroke="#BDE8D5"
                strokeWidth="1.5"
                strokeOpacity={isTransitioning ? 0.55 : 0.2}
                initial={false}
                animate={{
                    d:
                        isTransitioning && !reducedMotion
                            ? [strokeRestPath, strokeSurgePath, strokeRestPath]
                            : strokeRestPath,
                }}
                transition={
                    reducedMotion
                        ? { duration: 0 }
                        : {
                              duration: PANEL_DURATION,
                              ease: LIQUID_EASE,
                          }
                }
            />
        </svg>
    );
}

function resolveAuthMode(component: string, url: string): AuthMode {
    if (component === 'Auth/Register' || url.startsWith('/register')) {
        return 'register';
    }
    return 'login';
}

export default function AuthLayout({ children }: PropsWithChildren) {
    const page = usePage();
    const mode = resolveAuthMode(page.component, page.url);
    const isLogin = mode === 'login';
    const isDesktop = useIsDesktop();
    const prefersReducedMotion = useReducedMotion() ?? false;

    const [loginState, setLoginState] = useState<LoginHouseState>(
        INITIAL_LOGIN_HOUSE_STATE,
    );
    const [registerState, setRegisterState] = useState<RegisterHouseState>(
        INITIAL_REGISTER_HOUSE_STATE,
    );
    const [isTransitioning, setIsTransitioning] = useState(false);

    // Clear the inactive mode's state on route switch so stale state never leaks.
    useEffect(() => {
        if (mode === 'login') {
            setRegisterState(INITIAL_REGISTER_HOUSE_STATE);
        } else {
            setLoginState(INITIAL_LOGIN_HOUSE_STATE);
        }

        if (prefersReducedMotion || !isDesktop) {
            setIsTransitioning(false);
            return;
        }

        setIsTransitioning(true);
        const timer = window.setTimeout(() => {
            setIsTransitioning(false);
        }, PANEL_DURATION * 1000);

        return () => window.clearTimeout(timer);
    }, [mode, prefersReducedMotion, isDesktop]);

    const contextValue = useMemo(
        () => ({
            mode,
            setLoginState,
            setRegisterState,
        }),
        [mode],
    );

    const houseCaption = isLogin
        ? {
              eyebrow: 'Kesinambungan rumah',
              title: 'Saat rencana berubah, rumah tetap berjalan.',
              note: 'Jendela menyala saat Anda kembali. Data rumah tangga tetap hanya milik keluarga Anda.',
          }
        : {
              eyebrow: 'Mulai dari denah bersama',
              title: 'Setiap tanggung jawab punya ruang yang jelas.',
              note: 'Isi akun Anda untuk mulai membangun rumah atau menerima undangan dari keluarga.',
          };

    return (
        <AuthHouseContext.Provider value={contextValue}>
            <div className="bg-canvas relative min-h-screen w-full overflow-x-clip">
                {/* ===================================================== */}
                {/* DESKTOP TWO-PANEL LIQUID STAGE (lg+)                   */}
                {/* ===================================================== */}
                {isDesktop && (
                    <div className="relative flex min-h-screen w-full overflow-hidden">
                        {/* Persistent Midnight Blue Illustrated House Panel */}
                        <motion.aside
                            initial={false}
                            animate={{
                                x: isLogin ? '100%' : '0%',
                            }}
                            transition={
                                prefersReducedMotion
                                    ? { duration: 0 }
                                    : {
                                          duration: PANEL_DURATION,
                                          ease: LIQUID_EASE,
                                      }
                            }
                            className="bg-midnight text-paper fixed top-0 left-0 z-20 flex h-screen w-1/2 flex-col justify-between"
                            aria-label="Ilustrasi rumah FamiLiv"
                        >
                            {/* Liquid SVG Boundary facing the form */}
                            <LiquidEdge
                                side={isLogin ? 'left' : 'right'}
                                isTransitioning={isTransitioning}
                                reducedMotion={prefersReducedMotion}
                            />

                            {/* Background House Scene (stays mounted across route switches) */}
                            <div className="absolute inset-0 overflow-hidden">
                                <ReactiveHouseIllustration
                                    mode={mode}
                                    loginState={loginState}
                                    registerState={registerState}
                                    reducedMotion={prefersReducedMotion}
                                />
                                {/* Top & bottom gentle readability vignettes */}
                                <div
                                    className="pointer-events-none absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#071525]/85 to-transparent"
                                    aria-hidden="true"
                                />
                                <div
                                    className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-[#0A1A26]/92 via-[#0A1A26]/60 to-transparent"
                                    aria-hidden="true"
                                />
                            </div>

                            {/* Top Brand Anchor */}
                            <div className="relative z-10 flex items-center justify-between px-10 pt-8 xl:px-14">
                                <Link
                                    href={route('home')}
                                    className="focus-visible:outline-mint inline-flex rounded-lg focus-visible:outline-2"
                                    aria-label="FamiLiv — kembali ke beranda"
                                >
                                    <ApplicationLogo className="text-paper [&>span:first-child]:bg-paper [&>span:first-child]:text-midnight" />
                                </Link>
                            </div>

                            {/* Quiet Editorial Caption at Bottom */}
                            <div className="relative z-10 max-w-md px-10 pb-8 xl:px-14">
                                <AnimatePresence mode="wait">
                                    <motion.div
                                        key={mode}
                                        initial={
                                            prefersReducedMotion
                                                ? false
                                                : { opacity: 0, y: 8 }
                                        }
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={
                                            prefersReducedMotion
                                                ? { opacity: 0 }
                                                : { opacity: 0, y: -6 }
                                        }
                                        transition={{
                                            duration: prefersReducedMotion
                                                ? 0
                                                : 0.28,
                                        }}
                                    >
                                        <p className="text-mint font-mono text-[11px] font-medium tracking-[0.18em] uppercase">
                                            {houseCaption.eyebrow}
                                        </p>
                                        <p className="font-display text-paper mt-2 text-2xl leading-snug font-semibold text-balance">
                                            {houseCaption.title}
                                        </p>
                                        <p className="text-paper/75 mt-2 text-xs leading-relaxed">
                                            {houseCaption.note}
                                        </p>
                                    </motion.div>
                                </AnimatePresence>
                            </div>
                        </motion.aside>

                        {/* Form Side (sits opposite the house panel) */}
                        <motion.main
                            initial={false}
                            animate={{
                                x: isLogin ? '0%' : '100%',
                            }}
                            transition={
                                prefersReducedMotion
                                    ? { duration: 0 }
                                    : {
                                          duration: PANEL_DURATION,
                                          ease: LIQUID_EASE,
                                      }
                            }
                            className="bg-canvas relative z-10 flex min-h-screen w-1/2 flex-col justify-between"
                        >
                            <header className="flex items-center px-10 pt-8 xl:px-14">
                                <Link
                                    href={route('home')}
                                    className="text-ink-soft hover:bg-surface hover:text-ink inline-flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-semibold transition-colors"
                                >
                                    <ArrowLeft
                                        className="size-4"
                                        aria-hidden="true"
                                    />
                                    Kembali ke beranda
                                </Link>
                            </header>

                            <div className="flex flex-1 items-center justify-center px-10 py-10 xl:px-14">
                                <div className="w-full max-w-[420px]">
                                    <AnimatePresence mode="wait">
                                        <motion.div
                                            key={mode}
                                            initial={
                                                prefersReducedMotion
                                                    ? false
                                                    : { opacity: 0, y: 10 }
                                            }
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={
                                                prefersReducedMotion
                                                    ? { opacity: 0 }
                                                    : { opacity: 0, y: -8 }
                                            }
                                            transition={{
                                                duration: prefersReducedMotion
                                                    ? 0
                                                    : 0.28,
                                                ease: [0.22, 1, 0.36, 1],
                                            }}
                                        >
                                            {children}
                                        </motion.div>
                                    </AnimatePresence>
                                </div>
                            </div>

                            <footer className="text-ink-muted px-10 pb-7 text-center text-xs xl:px-14">
                                Data rumah tangga selalu terisolasi untuk
                                anggota keluarga Anda.
                            </footer>
                        </motion.main>
                    </div>
                )}

                {/* ===================================================== */}
                {/* MOBILE & TABLET SINGLE-COLUMN LAYOUT (< lg)            */}
                {/* ===================================================== */}
                {!isDesktop && (
                    <div className="flex min-h-screen flex-col">
                        <header className="flex items-center justify-between px-5 py-4 sm:px-8">
                            <Link
                                href={route('home')}
                                className="rounded-lg"
                                aria-label="FamiLiv — kembali ke beranda"
                            >
                                <ApplicationLogo />
                            </Link>
                            <Link
                                href={route('home')}
                                className="text-ink-soft hover:bg-surface hover:text-ink inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-sm font-semibold transition-colors"
                            >
                                <ArrowLeft
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                <span>Beranda</span>
                            </Link>
                        </header>

                        <div className="px-5 sm:px-8">
                            <div className="bg-midnight border-midnight/15 mx-auto h-48 w-full max-w-md overflow-hidden rounded-2xl border shadow-sm sm:h-56">
                                <ReactiveHouseIllustration
                                    mode={mode}
                                    loginState={loginState}
                                    registerState={registerState}
                                    reducedMotion={prefersReducedMotion}
                                    compact
                                />
                            </div>
                        </div>

                        <main className="flex flex-1 flex-col items-center px-5 pt-7 pb-10 sm:px-8">
                            <div className="w-full max-w-md">{children}</div>
                        </main>

                        <footer className="text-ink-muted px-5 pb-6 text-center text-xs sm:px-8">
                            Data rumah tangga selalu terisolasi untuk anggota
                            keluarga Anda.
                        </footer>
                    </div>
                )}
            </div>
        </AuthHouseContext.Provider>
    );
}

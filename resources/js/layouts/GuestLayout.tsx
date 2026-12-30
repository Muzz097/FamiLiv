import ApplicationLogo from '@/components/application-logo';
import { Link } from '@inertiajs/react';
import { ArrowLeft, HeartHandshake, ShieldCheck, Sparkles } from 'lucide-react';
import type { PropsWithChildren } from 'react';

export default function GuestLayout({ children }: PropsWithChildren) {
    return (
        <div className="bg-canvas min-h-screen lg:grid lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
            <aside className="bg-midnight text-paper relative hidden overflow-hidden px-10 py-12 lg:flex lg:flex-col lg:justify-between xl:px-16">
                <div
                    className="paper-grid pointer-events-none absolute inset-0 opacity-40"
                    aria-hidden="true"
                />
                <div className="relative">
                    <Link
                        href={route('home')}
                        className="focus-visible:outline-mint inline-flex rounded-lg focus-visible:outline-2"
                    >
                        <ApplicationLogo className="text-paper [&>span:first-child]:bg-paper [&>span:first-child]:text-midnight" />
                    </Link>
                </div>

                <div className="relative max-w-md">
                    <p className="text-mint font-mono text-[11px] font-medium tracking-[0.18em] uppercase">
                        Household continuity
                    </p>
                    <h2 className="font-display mt-4 text-4xl leading-[1.08] font-semibold text-balance xl:text-5xl">
                        Saat rencana berubah, rumah tetap berjalan.
                    </h2>
                    <p className="text-paper/75 mt-5 text-sm leading-relaxed text-pretty">
                        FamiLiv helps families see who owns each responsibility,
                        what changes when someone is unavailable, and how to
                        rebalance with consent.
                    </p>

                    <ul className="text-paper/85 mt-8 space-y-4 text-sm">
                        <li className="flex items-start gap-3">
                            <Sparkles
                                className="text-warm mt-0.5 size-4 shrink-0"
                                aria-hidden="true"
                            />
                            <span>
                                Understand, anticipate, rebalance, and continue
                                — together.
                            </span>
                        </li>
                        <li className="flex items-start gap-3">
                            <ShieldCheck
                                className="text-mint mt-0.5 size-4 shrink-0"
                                aria-hidden="true"
                            />
                            <span>
                                Recommendations stay transparent and ownership
                                changes require consent.
                            </span>
                        </li>
                        <li className="flex items-start gap-3">
                            <HeartHandshake
                                className="text-warm mt-0.5 size-4 shrink-0"
                                aria-hidden="true"
                            />
                            <span>
                                Respectful by design: no blame, no shame, no
                                hidden scoring.
                            </span>
                        </li>
                    </ul>
                </div>

                <p className="text-paper/50 relative text-xs">
                    FamiLiv · Family Resilience &amp; Shared Responsibility
                    Platform
                </p>
            </aside>

            <main className="flex min-h-screen flex-col">
                <header className="flex items-center justify-between px-5 py-5 sm:px-8 lg:px-12">
                    <Link
                        href={route('home')}
                        className="rounded-lg lg:hidden"
                        aria-label="FamiLiv home"
                    >
                        <ApplicationLogo />
                    </Link>
                    <Link
                        href={route('home')}
                        className="text-ink-soft hover:bg-paper hover:text-ink ml-auto inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-semibold transition-colors"
                    >
                        <ArrowLeft className="size-4" aria-hidden="true" />
                        Back to home
                    </Link>
                </header>

                <div className="flex flex-1 items-center justify-center px-5 pt-4 pb-12 sm:px-8 lg:px-12">
                    <div className="w-full max-w-md">{children}</div>
                </div>

                <footer className="text-ink-muted px-5 pb-6 text-center text-xs sm:px-8 lg:px-12">
                    Your household data stays scoped to your household
                    membership.
                </footer>
            </main>
        </div>
    );
}

import ApplicationLogo from '@/components/application-logo';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import type { PageProps } from '@/types';
import { Head, Link } from '@inertiajs/react';
import {
    ArrowRight,
    CalendarClock,
    CheckCircle2,
    Clock3,
    Eye,
    GitBranch,
    HeartHandshake,
    House,
    ListChecks,
    LockKeyhole,
    Map,
    Route,
    ShieldCheck,
    Sparkles,
    UsersRound,
    Waypoints,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';

const workflowSteps = [
    {
        key: 'Understand',
        icon: Eye,
        title: 'Understand',
        description:
            'Make responsibilities, owners, backups, availability, and family-confirmed dependencies visible in one calm place.',
        availability: 'Core household model available now',
    },
    {
        key: 'Anticipate',
        icon: Waypoints,
        title: 'Anticipate',
        description:
            'Record how responsibilities depend on each other, then see what is potentially affected when a member becomes unavailable.',
        availability: 'Dependencies available now · Ripple Map in development',
    },
    {
        key: 'Rebalance',
        icon: HeartHandshake,
        title: 'Rebalance',
        description:
            'Compare explainable alternatives and propose a handover. Nothing changes until the recipient accepts.',
        availability: 'Plan B & Smart Handover in development',
    },
    {
        key: 'Continue',
        icon: Route,
        title: 'Continue',
        description:
            'Keep the household running with shared context, respectful workload insight, and a clear record of decisions.',
        availability: 'Household Pulse & RATA in development',
    },
];

const availableModules = [
    {
        icon: House,
        title: 'Households & membership',
        description:
            'Create a household with a timezone, invite members by email as the owner, and see roles clearly enforced.',
        points: [
            'Owner-only invitations',
            'Role-aware access',
            'Household isolation',
        ],
    },
    {
        icon: ListChecks,
        title: 'Responsibilities',
        description:
            'Define what needs to happen, who owns it, who can back up, when it is due, and the effort it takes.',
        points: [
            'Owner & backup assignment',
            'Schedule and effort context',
            'Priority without blame',
        ],
    },
    {
        icon: CalendarClock,
        title: 'Availability windows',
        description:
            'Record when members are available, have limited capacity, or are unavailable — without storing medical details.',
        points: [
            'Available / limited / unavailable',
            'Broad reason categories',
            'No automatic ownership transfer',
        ],
    },
    {
        icon: GitBranch,
        title: 'Family-confirmed dependencies',
        description:
            'Explicitly define how responsibilities relate to one another, with cycle prevention and clear confirmation status.',
        points: [
            'Explicit family input only',
            'Cycle protection',
            'Confirmation recorded',
        ],
    },
];

const upcomingModules = [
    {
        icon: Map,
        title: 'Ripple Map',
        description:
            'Visual impact propagation across confirmed dependencies with plain-language explanations.',
    },
    {
        icon: Sparkles,
        title: 'Plan B Simulator',
        description:
            'Feasible alternatives side by side, with visible trade-offs and reasons — never a black-box score.',
    },
    {
        icon: HeartHandshake,
        title: 'Smart Handover',
        description:
            'Propose ownership changes with recipient consent, atomic updates, and an auditable history.',
    },
    {
        icon: ShieldCheck,
        title: 'Household Pulse & RATA',
        description:
            'Operational coverage and transparent workload dimensions, shown separately before any aggregate.',
    },
];

const principles = [
    {
        icon: HeartHandshake,
        title: 'Human consent',
        description:
            'A recommendation never silently changes who owns a responsibility. The recipient decides.',
    },
    {
        icon: Eye,
        title: 'Explainability',
        description:
            'Every future recommendation will show the reasons, factors, and limits behind it.',
    },
    {
        icon: GitBranch,
        title: 'Family-confirmed dependencies',
        description:
            'Only relationships your family creates or confirms are used — we never invent cause and effect.',
    },
    {
        icon: LockKeyhole,
        title: 'Privacy by design',
        description:
            'Household data is isolated to its members. Availability uses broad categories, not diagnoses.',
    },
];

export default function Welcome({ auth }: PageProps) {
    const prefersReducedMotion = useReducedMotion();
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
            <Head title="Saat rencana berubah, rumah tetap berjalan" />

            <div className="bg-canvas text-ink min-h-screen">
                <a
                    href="#main-content"
                    className="sr-only-focusable bg-midnight text-paper absolute top-4 left-4 z-50 rounded-lg px-4 py-2 text-sm font-semibold"
                >
                    Skip to main content
                </a>

                <header className="border-line/70 bg-canvas/90 sticky top-0 z-40 border-b backdrop-blur">
                    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
                        <Link
                            href={route('home')}
                            className="rounded-lg"
                            aria-label="FamiLiv home"
                        >
                            <ApplicationLogo />
                        </Link>

                        <nav
                            aria-label="Landing navigation"
                            className="hidden items-center gap-1 md:flex"
                        >
                            <a
                                href="#how-it-works"
                                className="text-ink-soft hover:bg-paper hover:text-ink rounded-lg px-3 py-2 text-sm font-semibold"
                            >
                                How it works
                            </a>
                            <a
                                href="#modules"
                                className="text-ink-soft hover:bg-paper hover:text-ink rounded-lg px-3 py-2 text-sm font-semibold"
                            >
                                Modules
                            </a>
                            <a
                                href="#principles"
                                className="text-ink-soft hover:bg-paper hover:text-ink rounded-lg px-3 py-2 text-sm font-semibold"
                            >
                                Principles
                            </a>
                        </nav>

                        <div className="flex items-center gap-2">
                            {auth.user ? (
                                <Button asChild size="sm">
                                    <Link href={route('dashboard')}>
                                        Open dashboard
                                        <ArrowRight aria-hidden="true" />
                                    </Link>
                                </Button>
                            ) : (
                                <>
                                    <Button
                                        asChild
                                        variant="ghost"
                                        size="sm"
                                        className="hidden sm:inline-flex"
                                    >
                                        <Link href={route('login')}>
                                            Sign in
                                        </Link>
                                    </Button>
                                    <Button asChild size="sm">
                                        <Link href={route('register')}>
                                            Start your household
                                        </Link>
                                    </Button>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <main id="main-content">
                    <section className="border-line relative overflow-hidden border-b">
                        <div
                            className="paper-grid pointer-events-none absolute inset-0 opacity-60"
                            aria-hidden="true"
                        />
                        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:items-center lg:gap-16 lg:px-8 lg:py-24">
                            <motion.div {...reveal(0)}>
                                <Badge tone="success" className="mb-5">
                                    <ShieldCheck
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                    Family Resilience &amp; Shared
                                    Responsibility Platform
                                </Badge>
                                <h1 className="font-display text-ink text-4xl leading-[1.05] font-semibold text-balance sm:text-5xl lg:text-6xl">
                                    Saat rencana berubah,{' '}
                                    <span className="text-editorial">
                                        rumah tetap berjalan.
                                    </span>
                                </h1>
                                <p className="text-ink-soft mt-5 max-w-xl text-base leading-relaxed text-pretty sm:text-lg">
                                    FamiLiv helps families understand who owns
                                    each responsibility, anticipate what is
                                    affected when availability changes, and
                                    rebalance with consent — so the same person
                                    does not carry everything alone.
                                </p>

                                <div className="mt-8 flex flex-wrap items-center gap-3">
                                    <Button asChild size="lg">
                                        <Link
                                            href={
                                                auth.user
                                                    ? route('dashboard')
                                                    : route('register')
                                            }
                                        >
                                            {auth.user
                                                ? 'Open your dashboard'
                                                : 'Create your household'}
                                            <ArrowRight aria-hidden="true" />
                                        </Link>
                                    </Button>
                                    <Button asChild variant="outline" size="lg">
                                        <Link href={route('login')}>
                                            Sign in
                                        </Link>
                                    </Button>
                                </div>

                                <p className="text-ink-muted mt-4 text-xs leading-relaxed">
                                    This build covers the household foundation:
                                    membership, responsibilities, availability,
                                    and family-confirmed dependencies. Impact
                                    visualization, Plan B, and handover come
                                    next.
                                </p>
                            </motion.div>

                            <motion.div {...reveal(0.12)} className="relative">
                                <Card className="bg-surface-strong overflow-hidden">
                                    <div className="border-line bg-midnight text-paper border-b px-6 py-5">
                                        <p className="text-mint font-mono text-[11px] tracking-[0.18em] uppercase">
                                            Household Continuity Engine
                                        </p>
                                        <h2 className="font-display text-paper mt-1.5 text-2xl font-semibold">
                                            From plan to continuity
                                        </h2>
                                    </div>
                                    <ol className="divide-line divide-y">
                                        {workflowSteps.map((step, index) => {
                                            const Icon = step.icon;
                                            return (
                                                <li
                                                    key={step.key}
                                                    className="flex gap-4 px-6 py-4"
                                                >
                                                    <span className="bg-mint/60 text-success flex size-9 shrink-0 items-center justify-center rounded-full">
                                                        <Icon
                                                            className="size-4"
                                                            aria-hidden="true"
                                                        />
                                                    </span>
                                                    <div className="min-w-0">
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className="text-ink-muted font-mono text-[11px]">
                                                                0{index + 1}
                                                            </span>
                                                            <h3 className="text-ink font-sans text-sm font-bold">
                                                                {step.title}
                                                            </h3>
                                                            <ArrowRight
                                                                className="text-line-strong size-3.5"
                                                                aria-hidden="true"
                                                            />
                                                        </div>
                                                        <p className="text-ink-soft mt-1 text-xs leading-relaxed">
                                                            {step.description}
                                                        </p>
                                                        <p className="text-ink-muted mt-1.5 font-mono text-[10px] tracking-wide uppercase">
                                                            {step.availability}
                                                        </p>
                                                    </div>
                                                </li>
                                            );
                                        })}
                                    </ol>
                                </Card>
                            </motion.div>
                        </div>
                    </section>

                    <section
                        id="how-it-works"
                        className="border-line bg-surface/70 border-b"
                    >
                        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
                            <div className="max-w-2xl">
                                <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.18em] uppercase">
                                    The workflow
                                </p>
                                <h2 className="text-ink mt-2 text-3xl font-semibold text-balance sm:text-4xl">
                                    Understand → Anticipate → Rebalance →
                                    Continue
                                </h2>
                                <p className="text-ink-soft mt-3 text-sm leading-relaxed text-pretty sm:text-base">
                                    FamiLiv is built around continuity, not
                                    task-count optimization. Fairness depends on
                                    context: the same number of tasks does not
                                    mean the same load.
                                </p>
                            </div>

                            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                {workflowSteps.map((step, index) => {
                                    const Icon = step.icon;
                                    return (
                                        <motion.div
                                            key={step.key}
                                            {...reveal(index * 0.06)}
                                        >
                                            <Card className="h-full p-5">
                                                <span className="bg-primary-soft text-primary-strong flex size-10 items-center justify-center rounded-xl">
                                                    <Icon
                                                        className="size-5"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                <h3 className="text-ink mt-4 text-lg font-semibold">
                                                    {step.title}
                                                </h3>
                                                <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                                                    {step.description}
                                                </p>
                                            </Card>
                                        </motion.div>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    <section id="modules" className="border-line border-b">
                        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
                            <div className="max-w-2xl">
                                <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.18em] uppercase">
                                    Modules
                                </p>
                                <h2 className="text-ink mt-2 text-3xl font-semibold text-balance sm:text-4xl">
                                    What works in FamiLiv today
                                </h2>
                                <p className="text-ink-soft mt-3 text-sm leading-relaxed text-pretty sm:text-base">
                                    We only show what is real. These modules are
                                    implemented end to end with server-side
                                    authorization and validation.
                                </p>
                            </div>

                            <div className="mt-10 grid gap-5 md:grid-cols-2">
                                {availableModules.map((module, index) => {
                                    const Icon = module.icon;
                                    return (
                                        <motion.div
                                            key={module.title}
                                            {...reveal(index * 0.05)}
                                        >
                                            <Card className="h-full p-6">
                                                <div className="flex items-start justify-between gap-4">
                                                    <span className="bg-mint/55 text-success flex size-11 items-center justify-center rounded-xl">
                                                        <Icon
                                                            className="size-5"
                                                            aria-hidden="true"
                                                        />
                                                    </span>
                                                    <Badge tone="success">
                                                        <CheckCircle2
                                                            className="size-3"
                                                            aria-hidden="true"
                                                        />
                                                        Available now
                                                    </Badge>
                                                </div>
                                                <h3 className="text-ink mt-4 text-xl font-semibold">
                                                    {module.title}
                                                </h3>
                                                <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                                                    {module.description}
                                                </p>
                                                <ul className="mt-4 space-y-1.5">
                                                    {module.points.map(
                                                        (point) => (
                                                            <li
                                                                key={point}
                                                                className="text-ink-soft flex items-center gap-2 text-xs font-medium"
                                                            >
                                                                <CheckCircle2
                                                                    className="text-success size-3.5 shrink-0"
                                                                    aria-hidden="true"
                                                                />
                                                                {point}
                                                            </li>
                                                        ),
                                                    )}
                                                </ul>
                                            </Card>
                                        </motion.div>
                                    );
                                })}
                            </div>

                            <div className="mt-14">
                                <div className="flex flex-wrap items-end justify-between gap-3">
                                    <div className="max-w-2xl">
                                        <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.18em] uppercase">
                                            Coming next
                                        </p>
                                        <h3 className="text-ink mt-1.5 text-2xl font-semibold">
                                            Not available in this build yet
                                        </h3>
                                        <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                                            These modules are part of the
                                            product direction and are not
                                            pretending to work today. The
                                            foundation above is being built to
                                            support them responsibly.
                                        </p>
                                    </div>
                                    <Badge tone="warning">
                                        <Clock3
                                            className="size-3"
                                            aria-hidden="true"
                                        />
                                        In development
                                    </Badge>
                                </div>

                                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                    {upcomingModules.map((module) => {
                                        const Icon = module.icon;
                                        return (
                                            <Card
                                                key={module.title}
                                                className="bg-surface/60 border-dashed p-5"
                                            >
                                                <span className="bg-paper text-ink-soft flex size-9 items-center justify-center rounded-lg">
                                                    <Icon
                                                        className="size-4"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                <h4 className="text-ink mt-3 text-base font-semibold">
                                                    {module.title}
                                                </h4>
                                                <p className="text-ink-soft mt-1.5 text-xs leading-relaxed">
                                                    {module.description}
                                                </p>
                                            </Card>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </section>

                    <section
                        id="principles"
                        className="border-line bg-surface/70 border-b"
                    >
                        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
                            <div className="max-w-2xl">
                                <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.18em] uppercase">
                                    Built with care
                                </p>
                                <h2 className="text-ink mt-2 text-3xl font-semibold text-balance sm:text-4xl">
                                    Principles we will not trade away
                                </h2>
                            </div>
                            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                {principles.map((principle) => {
                                    const Icon = principle.icon;
                                    return (
                                        <Card
                                            key={principle.title}
                                            className="p-5"
                                        >
                                            <Icon
                                                className="text-primary size-5"
                                                aria-hidden="true"
                                            />
                                            <h3 className="text-ink mt-3 text-base font-semibold">
                                                {principle.title}
                                            </h3>
                                            <p className="text-ink-soft mt-1.5 text-sm leading-relaxed">
                                                {principle.description}
                                            </p>
                                        </Card>
                                    );
                                })}
                            </div>
                        </div>
                    </section>

                    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
                        <div className="bg-midnight text-paper relative overflow-hidden rounded-2xl px-6 py-12 sm:px-10 lg:px-14">
                            <div
                                className="paper-grid pointer-events-none absolute inset-0 opacity-30"
                                aria-hidden="true"
                            />
                            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                                <div className="max-w-2xl">
                                    <p className="text-mint font-mono text-[11px] tracking-[0.18em] uppercase">
                                        Start with clarity
                                    </p>
                                    <h2 className="font-display text-paper mt-2 text-3xl font-semibold text-balance sm:text-4xl">
                                        Make responsibilities visible before the
                                        next disruption.
                                    </h2>
                                    <p className="text-paper/75 mt-3 text-sm leading-relaxed">
                                        Create a household, invite your family,
                                        and record responsibilities and
                                        availability in a few minutes.
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-3">
                                    <Button
                                        asChild
                                        size="lg"
                                        className="bg-paper text-midnight hover:bg-white"
                                    >
                                        <Link
                                            href={
                                                auth.user
                                                    ? route('dashboard')
                                                    : route('register')
                                            }
                                        >
                                            {auth.user
                                                ? 'Open dashboard'
                                                : 'Create account'}
                                            <ArrowRight aria-hidden="true" />
                                        </Link>
                                    </Button>
                                    {!auth.user && (
                                        <Button
                                            asChild
                                            size="lg"
                                            variant="outline"
                                            className="border-paper/30 text-paper hover:bg-paper/10 bg-transparent"
                                        >
                                            <Link href={route('login')}>
                                                Sign in
                                            </Link>
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </section>
                </main>

                <footer className="border-line bg-surface/60 border-t">
                    <div className="text-ink-muted mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
                        <Link href={route('home')} aria-label="FamiLiv home">
                            <ApplicationLogo className="text-base" />
                        </Link>
                        <p className="flex items-center gap-1.5">
                            <UsersRound
                                className="size-3.5"
                                aria-hidden="true"
                            />
                            Beyond household management. Towards household
                            resilience.
                        </p>
                    </div>
                </footer>
            </div>
        </>
    );
}

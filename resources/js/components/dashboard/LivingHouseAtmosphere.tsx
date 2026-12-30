import { MOTION_EASE } from '@/components/motion/MotionPresets';
import { Button } from '@/components/ui/button';
import {
    type AvailabilityWindowStatus,
    type HouseholdClock,
    type HouseholdDayPeriod,
    windowStatusMeta,
} from '@/lib/dashboard';
import { reasonCategoryLabels, roleLabel } from '@/lib/domain';
import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import {
    CalendarClock,
    CheckCircle2,
    ChevronDown,
    Clock,
    ListChecks,
    Minus,
    Moon,
    Sun,
    Sunrise,
    Sunset,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import type {
    DashboardCan,
    DashboardHousehold,
    DashboardMember,
} from './types';

interface WindowSlot {
    x: number;
    y: number;
    w: number;
    h: number;
}

/**
 * Compute harmonious window positions inside the house facade
 * regardless of household member count (1..8 shown on facade; all shown in legend).
 */
function computeWindowSlots(count: number): WindowSlot[] {
    const clamped = Math.min(Math.max(count, 0), 8);
    if (clamped === 0) return [];

    if (clamped === 1) {
        return [{ x: 164, y: 112, w: 32, h: 28 }];
    }
    if (clamped === 2) {
        return [
            { x: 132, y: 112, w: 30, h: 26 },
            { x: 198, y: 112, w: 30, h: 26 },
        ];
    }
    if (clamped === 3) {
        return [
            { x: 122, y: 112, w: 28, h: 26 },
            { x: 166, y: 112, w: 28, h: 26 },
            { x: 210, y: 112, w: 28, h: 26 },
        ];
    }
    if (clamped === 4) {
        return [
            { x: 124, y: 100, w: 28, h: 24 },
            { x: 208, y: 100, w: 28, h: 24 },
            { x: 124, y: 136, w: 28, h: 24 },
            { x: 208, y: 136, w: 28, h: 24 },
        ];
    }
    if (clamped <= 6) {
        const topRow = Math.ceil(clamped / 2);
        const bottomRow = clamped - topRow;
        const slots: WindowSlot[] = [];
        const addRow = (n: number, y: number) => {
            const w = 24;
            const h = 22;
            const gap = n === 3 ? 16 : 36;
            const totalW = n * w + (n - 1) * gap;
            const startX = 180 - totalW / 2;
            for (let i = 0; i < n; i++) {
                slots.push({ x: startX + i * (w + gap), y, w, h });
            }
        };
        addRow(topRow, 98);
        addRow(bottomRow, 134);
        return slots;
    }

    // 7–8 members: 2 rows of up to 4 compact windows.
    const topRow = Math.ceil(clamped / 2);
    const bottomRow = clamped - topRow;
    const slots: WindowSlot[] = [];
    const addCompactRow = (n: number, y: number) => {
        const w = 21;
        const h = 20;
        const gap = 11;
        const totalW = n * w + (n - 1) * gap;
        const startX = 180 - totalW / 2;
        for (let i = 0; i < n; i++) {
            slots.push({ x: startX + i * (w + gap), y, w, h });
        }
    };
    addCompactRow(topRow, 99);
    addCompactRow(bottomRow, 133);
    return slots;
}

const SKY_STYLES: Record<
    HouseholdDayPeriod,
    {
        wrapper: string;
        celestial: string;
        label: string;
    }
> = {
    dawn: {
        wrapper:
            'from-[#fbecd8] via-[#f4f2eb] to-[#eef2f6] dark:from-[#1d2c42] dark:via-[#102b46] dark:to-[#0f2338]',
        celestial: '#E8A16C',
        label: 'Dawn sky',
    },
    day: {
        wrapper:
            'from-[#e9f1f9] via-[#f4f2eb] to-[#fffdf8] dark:from-[#14304d] dark:via-[#102b46] dark:to-[#0d2236]',
        celestial: '#F5C05A',
        label: 'Daylight',
    },
    dusk: {
        wrapper:
            'from-[#f6e3d3] via-[#f4f2eb] to-[#e9eef4] dark:from-[#262c44] dark:via-[#102b46] dark:to-[#0c1d2e]',
        celestial: '#E8A16C',
        label: 'Dusk sky',
    },
    night: {
        wrapper:
            'from-[#e7edf3] via-[#efeee8] to-[#f4f2eb] dark:from-[#0a1929] dark:via-[#0f263e] dark:to-[#102b46]',
        celestial: '#F5C05A',
        label: 'Evening sky',
    },
};

function PeriodIcon({ period }: { period: HouseholdDayPeriod }) {
    if (period === 'dawn')
        return <Sunrise className="size-3.5" aria-hidden="true" />;
    if (period === 'day')
        return <Sun className="size-3.5" aria-hidden="true" />;
    if (period === 'dusk')
        return <Sunset className="size-3.5" aria-hidden="true" />;
    return <Moon className="size-3.5" aria-hidden="true" />;
}

function StatusChipIcon({ status }: { status: AvailabilityWindowStatus }) {
    if (status === 'available') {
        return <CheckCircle2 className="size-3 shrink-0" aria-hidden="true" />;
    }
    if (status === 'limited') {
        return <Clock className="size-3 shrink-0" aria-hidden="true" />;
    }
    if (status === 'unavailable') {
        return <Minus className="size-3 shrink-0" aria-hidden="true" />;
    }
    return (
        <span
            className="border-ink-muted inline-flex size-2.5 shrink-0 rounded-[2px] border border-dashed"
            aria-hidden="true"
        />
    );
}

function MemberWindowGlyph({
    slot,
    member,
    highlighted,
    onSelect,
}: {
    slot: WindowSlot;
    member: DashboardMember;
    highlighted: boolean;
    onSelect: (id: number | null) => void;
}) {
    const status = member.current_availability.status;
    const memberName = member.user.name ?? 'Member';
    const meta = windowStatusMeta[status];
    const ariaLabel = `${memberName}: ${meta.label}${
        status === 'limited' &&
        member.current_availability.capacity_percentage !== null
            ? ` (${member.current_availability.capacity_percentage}%)`
            : ''
    }`;

    const midX = slot.x + slot.w / 2;
    const midY = slot.y + slot.h / 2;

    const fillColor =
        status === 'available'
            ? '#F5C05A'
            : status === 'limited'
              ? '#E8B768'
              : status === 'unavailable'
                ? '#22303E'
                : 'var(--color-surface-elevated)';

    return (
        <g
            role="button"
            tabIndex={0}
            aria-label={ariaLabel}
            aria-pressed={highlighted}
            className="cursor-pointer outline-none"
            onMouseEnter={() => onSelect(member.id)}
            onMouseLeave={() => onSelect(null)}
            onFocus={() => onSelect(member.id)}
            onBlur={() => onSelect(null)}
            onClick={() => onSelect(highlighted ? null : member.id)}
            onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelect(highlighted ? null : member.id);
                }
            }}
        >
            <title>{ariaLabel}</title>

            {/* Warm exterior halo for available windows */}
            {status === 'available' && (
                <motion.rect
                    x={slot.x - 3}
                    y={slot.y - 3}
                    width={slot.w + 6}
                    height={slot.h + 6}
                    rx="4"
                    fill="#F5C05A"
                    initial={false}
                    animate={{ opacity: highlighted ? 0.38 : 0.18 }}
                    transition={{ duration: 0.25, ease: MOTION_EASE }}
                />
            )}

            {/* Main window pane */}
            <motion.rect
                x={slot.x}
                y={slot.y}
                width={slot.w}
                height={slot.h}
                rx="2"
                fill={fillColor}
                stroke={highlighted ? '#3478D4' : 'var(--color-ink)'}
                strokeWidth={highlighted ? 2.2 : 1.5}
                initial={false}
                animate={{
                    fillOpacity:
                        status === 'available'
                            ? 0.96
                            : status === 'limited'
                              ? 0.5
                              : status === 'unavailable'
                                ? 0.85
                                : 1,
                }}
                transition={{ duration: 0.35, ease: MOTION_EASE }}
            />

            {/* Limited: subtle diagonal half-shade to communicate dimmed state without relying on color alone */}
            {status === 'limited' && (
                <path
                    d={`M${slot.x + 1} ${slot.y + slot.h - 1} L${slot.x + slot.w - 1} ${slot.y + 1} L${slot.x + slot.w - 1} ${slot.y + slot.h - 1} Z`}
                    fill="#102B46"
                    fillOpacity="0.28"
                />
            )}

            {/* Not set: closed curtains (pleated drapery lines clearly distinct from dark unavailable) */}
            {status === 'not_set' && (
                <g opacity="0.72">
                    <rect
                        x={slot.x + 1.5}
                        y={slot.y + 1.5}
                        width={slot.w / 2 - 2}
                        height={slot.h - 3}
                        fill="var(--color-line)"
                    />
                    <rect
                        x={midX + 0.5}
                        y={slot.y + 1.5}
                        width={slot.w / 2 - 2}
                        height={slot.h - 3}
                        fill="var(--color-line)"
                    />
                    <path
                        d={`M${slot.x + slot.w * 0.25} ${slot.y + 2} V${slot.y + slot.h - 2} M${slot.x + slot.w * 0.75} ${slot.y + 2} V${slot.y + slot.h - 2}`}
                        stroke="var(--color-ink-muted)"
                        strokeWidth="1"
                        strokeLinecap="round"
                    />
                </g>
            )}

            {/* Window mullions */}
            {status !== 'not_set' && (
                <path
                    d={`M${midX} ${slot.y} V${slot.y + slot.h} M${slot.x} ${midY} H${slot.x + slot.w}`}
                    stroke={
                        status === 'unavailable'
                            ? 'rgba(244,242,235,0.22)'
                            : 'var(--color-ink)'
                    }
                    strokeWidth="1"
                    opacity={status === 'unavailable' ? 1 : 0.65}
                />
            )}

            {/* Window sill */}
            <path
                d={`M${slot.x - 2} ${slot.y + slot.h + 1} H${slot.x + slot.w + 2}`}
                className="stroke-ink"
                strokeWidth="1.6"
                strokeLinecap="round"
            />
        </g>
    );
}

export function LivingHouseAtmosphere({
    household,
    households,
    membershipRole,
    userFirstName,
    members,
    clock,
    can,
}: {
    household: DashboardHousehold;
    households: Array<{ id: number; name: string }>;
    membershipRole: string;
    userFirstName: string | null;
    members: DashboardMember[];
    clock: HouseholdClock;
    can: DashboardCan;
}) {
    const [activeMemberId, setActiveMemberId] = useState<number | null>(null);
    const [switchOpen, setSwitchOpen] = useState(false);

    const sky = SKY_STYLES[clock.period];
    const displayedMembers = members.slice(0, 8);
    const overflowCount = Math.max(0, members.length - displayedMembers.length);
    const slots = computeWindowSlots(displayedMembers.length);

    const activeMember =
        activeMemberId !== null
            ? (members.find((m) => m.id === activeMemberId) ?? null)
            : null;

    const counts = {
        available: members.filter(
            (m) => m.current_availability.status === 'available',
        ).length,
        limited: members.filter(
            (m) => m.current_availability.status === 'limited',
        ).length,
        unavailable: members.filter(
            (m) => m.current_availability.status === 'unavailable',
        ).length,
        not_set: members.filter(
            (m) => m.current_availability.status === 'not_set',
        ).length,
    };

    const summaryParts: string[] = [
        `${members.length} ${members.length === 1 ? 'member' : 'members'}`,
    ];
    if (counts.available > 0)
        summaryParts.push(`${counts.available} available`);
    if (counts.limited > 0) summaryParts.push(`${counts.limited} limited`);
    if (counts.unavailable > 0)
        summaryParts.push(`${counts.unavailable} unavailable`);
    if (counts.not_set > 0) summaryParts.push(`${counts.not_set} not set`);

    // Decide where to put the front door so 4+ windows never collide with it.
    const compactFacade = displayedMembers.length >= 4;

    return (
        <section
            aria-label="Household atmosphere"
            className={cn(
                'border-line relative overflow-hidden rounded-3xl border bg-gradient-to-br p-5 sm:p-7 lg:p-9',
                sky.wrapper,
            )}
        >
            {/* Subtle architectural grid texture */}
            <div
                className="paper-grid pointer-events-none absolute inset-0 opacity-45 dark:opacity-15"
                aria-hidden="true"
            />

            <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-center">
                {/* Editorial Left Column */}
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        <span className="border-line bg-surface/80 text-ink inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] font-medium">
                            <PeriodIcon period={clock.period} />
                            {clock.timeLabel} · {clock.periodLabel}
                        </span>
                        <span className="text-ink-muted font-mono text-[11px]">
                            {clock.timezone}
                            {clock.isFallback ? ' (fallback)' : ''}
                        </span>
                        <span className="text-ink-muted text-[11px]">
                            · {roleLabel(membershipRole)}
                        </span>
                    </div>

                    <p className="font-display text-ink-soft mt-5 text-lg sm:text-xl">
                        {clock.greeting}
                        {userFirstName ? `, ${userFirstName}` : ''}
                    </p>

                    <div className="mt-1 flex flex-wrap items-baseline gap-3">
                        <h1 className="font-display text-ink text-3xl leading-[1.08] font-semibold tracking-tight sm:text-4xl lg:text-[2.75rem]">
                            {household.name}
                        </h1>
                        {households.length > 1 && (
                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={() => setSwitchOpen((v) => !v)}
                                    aria-expanded={switchOpen}
                                    aria-haspopup="menu"
                                    className="border-line bg-surface/85 text-ink-soft hover:border-line-strong hover:text-ink inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition-colors"
                                >
                                    Switch
                                    <ChevronDown
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                </button>
                                {switchOpen && (
                                    <div
                                        role="menu"
                                        aria-label="Switch household"
                                        className="border-line bg-surface-elevated shadow-float absolute top-full left-0 z-30 mt-2 w-56 rounded-xl border p-1.5"
                                    >
                                        {households.map((item) => (
                                            <Link
                                                key={item.id}
                                                href={route(
                                                    'households.dashboard',
                                                    item.id,
                                                )}
                                                role="menuitem"
                                                onClick={() =>
                                                    setSwitchOpen(false)
                                                }
                                                className={cn(
                                                    'block truncate rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors',
                                                    item.id === household.id
                                                        ? 'bg-primary-soft text-primary-strong dark:text-ink'
                                                        : 'text-ink hover:bg-canvas',
                                                )}
                                            >
                                                {item.name}
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    <p className="text-ink-soft mt-3 max-w-xl text-sm leading-relaxed sm:text-[15px]">
                        {clock.dateLabel} — {summaryParts.join(' · ')}.
                    </p>

                    <div className="mt-6 flex flex-wrap items-center gap-2.5">
                        {can.createResponsibilities && (
                            <Button asChild size="sm">
                                <Link
                                    href={route(
                                        'households.responsibilities.create',
                                        household.id,
                                    )}
                                >
                                    <ListChecks aria-hidden="true" />
                                    New responsibility
                                </Link>
                            </Button>
                        )}
                        <Button asChild variant="outline" size="sm">
                            <Link
                                href={route(
                                    'households.availability.create',
                                    household.id,
                                )}
                            >
                                <CalendarClock aria-hidden="true" />
                                Record availability
                            </Link>
                        </Button>
                    </div>
                </div>

                {/* Living House Visual + Window Status System */}
                <div className="min-w-0">
                    <div className="border-line/80 bg-surface/75 dark:bg-surface/65 relative overflow-hidden rounded-2xl border px-4 pt-4 pb-3">
                        <svg
                            viewBox="0 0 360 212"
                            className="mx-auto h-auto w-full max-w-[360px]"
                            fill="none"
                            role="img"
                            aria-label={`${household.name} living house showing current member availability windows`}
                        >
                            {/* Contextual celestial cue */}
                            {clock.period === 'night' ? (
                                <g aria-hidden="true">
                                    <path
                                        d="M298 30 A14 14 0 1 0 312 46 A11 11 0 1 1 298 30 Z"
                                        fill={sky.celestial}
                                        opacity="0.82"
                                    />
                                    <circle
                                        cx="64"
                                        cy="36"
                                        r="1.5"
                                        fill="currentColor"
                                        className="text-ink-muted"
                                        opacity="0.55"
                                    />
                                    <circle
                                        cx="88"
                                        cy="24"
                                        r="1.2"
                                        fill="currentColor"
                                        className="text-ink-muted"
                                        opacity="0.45"
                                    />
                                    <circle
                                        cx="266"
                                        cy="22"
                                        r="1.4"
                                        fill="currentColor"
                                        className="text-ink-muted"
                                        opacity="0.5"
                                    />
                                </g>
                            ) : (
                                <g aria-hidden="true">
                                    <motion.circle
                                        cx={
                                            clock.period === 'dawn'
                                                ? 74
                                                : clock.period === 'dusk'
                                                  ? 290
                                                  : 282
                                        }
                                        cy={
                                            clock.period === 'day'
                                                ? 42
                                                : clock.period === 'dawn'
                                                  ? 72
                                                  : 78
                                        }
                                        r={clock.period === 'day' ? 16 : 14}
                                        fill={sky.celestial}
                                        opacity="0.72"
                                        initial={false}
                                        transition={{
                                            duration: 0.5,
                                            ease: MOTION_EASE,
                                        }}
                                    />
                                    <circle
                                        cx={
                                            clock.period === 'dawn'
                                                ? 74
                                                : clock.period === 'dusk'
                                                  ? 290
                                                  : 282
                                        }
                                        cy={
                                            clock.period === 'day'
                                                ? 42
                                                : clock.period === 'dawn'
                                                  ? 72
                                                  : 78
                                        }
                                        r={clock.period === 'day' ? 25 : 22}
                                        fill={sky.celestial}
                                        opacity="0.18"
                                    />
                                </g>
                            )}

                            {/* Ground baseline */}
                            <path
                                d="M18 184 H342"
                                className="stroke-line-strong"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                            />

                            {/* Living Thread connections */}
                            <path
                                d="M36 168 C 72 146, 92 132, 108 128"
                                stroke="#16785F"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                opacity="0.75"
                            />
                            <path
                                d="M252 128 C 272 132, 294 146, 326 166"
                                stroke="#3478D4"
                                strokeWidth="1.8"
                                strokeLinecap="round"
                                opacity="0.7"
                            />
                            <circle
                                cx="36"
                                cy="168"
                                r="3.5"
                                className="fill-success"
                            />
                            <circle
                                cx="326"
                                cy="166"
                                r="3.5"
                                className="fill-primary"
                            />

                            {/* House Facade */}
                            <rect
                                x="108"
                                y="88"
                                width="144"
                                height="96"
                                rx="2"
                                fill="var(--color-surface-elevated)"
                                className="stroke-ink"
                                strokeWidth="2"
                            />

                            {/* Terracotta Roof (signature FamiLiv roof DNA from LivingHomeEmblem) */}
                            <path
                                d="M88 94 L180 30 L272 94 L254 94 L180 43 L106 94 Z"
                                fill="#C44A35"
                                fillOpacity="0.92"
                                className="stroke-ink"
                                strokeWidth="2"
                                strokeLinejoin="round"
                            />

                            {/* Attic window */}
                            <circle
                                cx="180"
                                cy="68"
                                r="8"
                                fill={
                                    counts.available > 0
                                        ? '#F5C05A'
                                        : 'var(--color-canvas)'
                                }
                                className="stroke-ink"
                                strokeWidth="1.5"
                            />

                            {/* Front door (subtle centered when <=3 windows, compact bottom center when >=4) */}
                            <rect
                                x="168"
                                y={compactFacade ? 158 : 150}
                                width="24"
                                height={compactFacade ? 26 : 34}
                                rx="2"
                                fill="#16785F"
                                fillOpacity="0.88"
                                className="stroke-ink"
                                strokeWidth="1.5"
                            />
                            <circle
                                cx="186"
                                cy={compactFacade ? 172 : 168}
                                r="1.8"
                                fill="#F5C05A"
                            />

                            {/* Dynamic member windows */}
                            {displayedMembers.map((member, index) => {
                                const slot = slots[index];
                                if (!slot) return null;
                                return (
                                    <MemberWindowGlyph
                                        key={member.id}
                                        slot={slot}
                                        member={member}
                                        highlighted={
                                            activeMemberId === member.id
                                        }
                                        onSelect={setActiveMemberId}
                                    />
                                );
                            })}
                        </svg>

                        {/* Focused member tooltip bar */}
                        <div className="border-line/70 mt-2 min-h-[2.25rem] border-t pt-2.5 text-xs">
                            {activeMember ? (
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-ink font-semibold">
                                        {activeMember.user.name ?? 'Member'}
                                    </span>
                                    <span className="text-ink-soft inline-flex items-center gap-1.5">
                                        <StatusChipIcon
                                            status={
                                                activeMember
                                                    .current_availability.status
                                            }
                                        />
                                        {
                                            windowStatusMeta[
                                                activeMember
                                                    .current_availability.status
                                            ].label
                                        }
                                        {activeMember.current_availability
                                            .status === 'limited' &&
                                            activeMember.current_availability
                                                .capacity_percentage !== null &&
                                            ` (${activeMember.current_availability.capacity_percentage}%)`}
                                        {activeMember.current_availability
                                            .reason_category &&
                                            ` · ${
                                                reasonCategoryLabels[
                                                    activeMember
                                                        .current_availability
                                                        .reason_category
                                                ] ??
                                                activeMember.current_availability.reason_category.replace(
                                                    /_/g,
                                                    ' ',
                                                )
                                            }`}
                                    </span>
                                </div>
                            ) : (
                                <p className="text-ink-muted">
                                    Every window represents a member. Hover or
                                    select a window or name below to inspect
                                    availability.
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Accessible Member Window Legend (all members, never color-only) */}
                    <ul
                        aria-label="Member availability windows"
                        className="mt-3 flex flex-wrap gap-2"
                    >
                        {members.map((member) => {
                            const status = member.current_availability.status;
                            const isActive = activeMemberId === member.id;
                            return (
                                <li key={member.id}>
                                    <button
                                        type="button"
                                        onMouseEnter={() =>
                                            setActiveMemberId(member.id)
                                        }
                                        onMouseLeave={() =>
                                            setActiveMemberId(null)
                                        }
                                        onFocus={() =>
                                            setActiveMemberId(member.id)
                                        }
                                        onBlur={() => setActiveMemberId(null)}
                                        onClick={() =>
                                            setActiveMemberId(
                                                isActive ? null : member.id,
                                            )
                                        }
                                        aria-pressed={isActive}
                                        className={cn(
                                            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors',
                                            isActive
                                                ? 'border-primary bg-primary-soft/70 text-ink'
                                                : 'border-line bg-surface/80 text-ink-soft hover:border-line-strong hover:text-ink',
                                        )}
                                    >
                                        <span
                                            className={cn(
                                                'size-2 shrink-0 rounded-[2px]',
                                                status === 'available' &&
                                                    'bg-window-gold ring-ink/30 ring-1',
                                                status === 'limited' &&
                                                    'bg-warm/65 ring-ink/30 ring-1',
                                                status === 'unavailable' &&
                                                    'bg-midnight dark:bg-slate-ink ring-line-strong ring-1',
                                                status === 'not_set' &&
                                                    'border-ink-muted border border-dashed bg-transparent',
                                            )}
                                            aria-hidden="true"
                                        />
                                        <span className="max-w-[110px] truncate font-medium">
                                            {member.user.name ?? 'Member'}
                                        </span>
                                        <span className="text-ink-muted text-[11px]">
                                            {
                                                windowStatusMeta[status]
                                                    .shortLabel
                                            }
                                        </span>
                                    </button>
                                </li>
                            );
                        })}
                        {overflowCount > 0 && (
                            <li className="text-ink-muted self-center px-1 text-[11px]">
                                ({overflowCount} additional member
                                {overflowCount === 1 ? '' : 's'} listed here)
                            </li>
                        )}
                    </ul>
                </div>
            </div>
        </section>
    );
}

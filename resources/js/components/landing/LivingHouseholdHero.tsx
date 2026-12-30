import { cn } from '@/lib/utils';
import {
    motion,
    useScroll,
    useTransform,
    type MotionValue,
} from 'motion/react';
import { useId, type RefObject } from 'react';

export const STORY_STAGES = [
    'hero',
    'disruption',
    'impact',
    'alternatives',
    'consent',
    'privacy',
    'closing',
] as const;

export type StoryStage = (typeof STORY_STAGES)[number];
export type HandoverDecision = 'pending' | 'accepted' | 'rejected';
export type CandidateId = 'dina' | 'tanti';

export type StoryMotion = {
    draw: MotionValue<number>;
    stage: MotionValue<number>;
    decision: MotionValue<number>;
    candidate: MotionValue<number>;
};

const INK = '#102B46';
const PAPER = '#F4F2EB';

const STATUS = {
    info: { fill: '#1F5FB5', ink: PAPER, thread: '#3478D4' },
    affected: { fill: '#C4472E', ink: PAPER, thread: '#E06A45' },
    proposal: { fill: '#E3B23C', ink: INK, thread: '#C49214' },
    connected: { fill: '#16785F', ink: PAPER, thread: '#16785F' },
    quiet: { fill: PAPER, ink: INK, thread: INK },
} as const;

type Tone = keyof typeof STATUS;

type Palette = {
    top: string;
    mid: string;
    horizon: string;
    hill: string;
    hillFar: string;
    yard: string;
    yardDeep: string;
    sun: string;
    window: string;
    interior: string;
    night: boolean;
};

const DAY: Record<StoryStage, Palette> = {
    hero: {
        top: '#6CA6DF',
        mid: '#A8D3F3',
        horizon: '#F8D8A8',
        hill: '#237B58',
        hillFar: '#27597E',
        yard: '#7EAA58',
        yardDeep: '#5C8A42',
        sun: '#F6C453',
        window: '#C5E2F8',
        interior: '#F7F4EC',
        night: false,
    },
    disruption: {
        top: '#F08448',
        mid: '#F7B56E',
        horizon: '#FFE0B0',
        hill: '#3F6B52',
        hillFar: '#7A4634',
        yard: '#C4A15A',
        yardDeep: '#A07C3E',
        sun: '#FFE08A',
        window: '#F4D7B0',
        interior: '#F7F4EC',
        night: false,
    },
    impact: {
        top: '#E25A42',
        mid: '#F39A62',
        horizon: '#F8C98A',
        hill: '#6E4038',
        hillFar: '#3E2C38',
        yard: '#C48A52',
        yardDeep: '#A56B3C',
        sun: '#FFD7A4',
        window: '#F6C98A',
        interior: '#F7F4EC',
        night: false,
    },
    alternatives: {
        top: '#5E94C8',
        mid: '#E7A56A',
        horizon: '#F6D7A2',
        hill: '#2A6E5C',
        hillFar: '#2A5270',
        yard: '#8AAA62',
        yardDeep: '#6C8C4A',
        sun: '#F6C453',
        window: '#D5E6F6',
        interior: '#F7F4EC',
        night: false,
    },
    consent: {
        top: '#3E7EBE',
        mid: '#8FB7DC',
        horizon: '#F0C9A0',
        hill: '#246B58',
        hillFar: '#234E70',
        yard: '#7DA35A',
        yardDeep: '#5C8644',
        sun: '#F2C56A',
        window: '#D5E6F6',
        interior: '#F7F4EC',
        night: false,
    },
    privacy: {
        top: '#244E78',
        mid: '#3E719F',
        horizon: '#E7A07A',
        hill: '#1E3C48',
        hillFar: '#163044',
        yard: '#3E6A4E',
        yardDeep: '#2C4E3A',
        sun: '#F2C9A0',
        window: '#F6C15A',
        interior: '#EFE8DC',
        night: false,
    },
    closing: {
        top: '#071525',
        mid: '#12304C',
        horizon: '#1A4A62',
        hill: '#102838',
        hillFar: '#0C1C2C',
        yard: '#163228',
        yardDeep: '#0E241C',
        sun: PAPER,
        window: '#F6C15A',
        interior: '#E4DDD0',
        night: true,
    },
};

function nightPalette(stage: StoryStage): Palette {
    const horizon =
        stage === 'disruption'
            ? '#E07A45'
            : stage === 'impact'
              ? '#C4472E'
              : stage === 'alternatives'
                ? '#C9A15A'
                : stage === 'closing'
                  ? '#123044'
                  : '#1C4460';

    return {
        top: stage === 'closing' ? '#050D18' : '#071525',
        mid: '#102844',
        horizon,
        hill: '#14324A',
        hillFar: '#0E2436',
        yard: '#1A3A30',
        yardDeep: '#10261F',
        sun: PAPER,
        window: '#F6C15A',
        interior: '#E4DDD0',
        night: true,
    };
}

export function storyPalette(stage: StoryStage, night: boolean): Palette {
    if (night && stage !== 'closing') {
        return nightPalette(stage);
    }
    return DAY[stage];
}

type ThreadAmounts = {
    greenMain: number;
    greenDinner: number;
    loose: number;
    ripple: number;
    dina: number;
    tanti: number;
    restored: number;
    enclosure: number;
};

function clamp(value: number): number {
    return Math.min(1, Math.max(0, value));
}

function threadAmounts(
    draw: number,
    stageIndex: number,
    decision: number,
    candidate: number,
): ThreadAmounts {
    const t = clamp(draw);
    const stage = STORY_STAGES[Math.round(stageIndex)] ?? 'hero';
    const accepted = decision === 1;
    const rejected = decision === 2;
    const enclosure = stage === 'closing' ? 1 : stage === 'privacy' ? t : 0;
    const empty: ThreadAmounts = {
        greenMain: 0,
        greenDinner: 0,
        loose: 0,
        ripple: 0,
        dina: 0,
        tanti: 0,
        restored: 0,
        enclosure,
    };

    if (stage === 'hero') {
        const connected = 0.42 + t * 0.58;
        return { ...empty, greenMain: connected, greenDinner: connected };
    }
    if (stage === 'disruption') {
        return {
            ...empty,
            greenMain: 1 - t,
            greenDinner: 1 - t,
            loose: t,
        };
    }
    if (stage === 'impact') {
        return { ...empty, loose: 1, ripple: 0.15 + t * 0.85 };
    }
    if (stage === 'alternatives') {
        return { ...empty, loose: 1, ripple: 1, dina: t, tanti: t };
    }
    if (stage === 'consent' && !accepted && !rejected) {
        return {
            ...empty,
            loose: 1,
            ripple: 1,
            dina: candidate === 0 ? 1 : 0.28,
            tanti: candidate === 1 ? 1 : 0.28,
        };
    }
    if (
        accepted &&
        (stage === 'consent' || stage === 'privacy' || stage === 'closing')
    ) {
        return { ...empty, greenDinner: 1, restored: 1 };
    }
    return { ...empty, loose: 1, ripple: 1 };
}

const MAIN_PATH = 'M410 642 C 300 642, 210 660, 126 676';
const DINNER_PATH = 'M126 676 C 168 600, 240 548, 332 522';
const LOOSE_PATH = 'M410 642 C 330 760, 220 748, 126 676';
const DINA_PATH = 'M508 512 C 430 560, 250 640, 126 676';
const TANTI_PATH = 'M674 608 C 500 690, 280 730, 126 676';

const STARS: Array<[number, number, number]> = [
    [80, 70, 1.4],
    [140, 120, 1.1],
    [220, 54, 1.6],
    [300, 96, 1.2],
    [470, 48, 1.3],
    [560, 88, 1.5],
    [640, 46, 1.2],
    [720, 110, 1.4],
    [390, 70, 1],
    [680, 160, 1.1],
];

function DrawPath({
    d,
    color,
    dashed = false,
    width = 2.6,
    pick,
    motion: storyMotion,
}: {
    d: string;
    color: string;
    dashed?: boolean;
    width?: number;
    pick: (amounts: ThreadAmounts) => number;
    motion: StoryMotion;
}) {
    const amount = useTransform(
        [
            storyMotion.draw,
            storyMotion.stage,
            storyMotion.decision,
            storyMotion.candidate,
        ],
        (values) => {
            const [draw, stage, decision, candidate] = values as number[];
            return pick(threadAmounts(draw, stage, decision, candidate));
        },
    );
    const dashOffset = useTransform(amount, (value) =>
        dashed ? 0 : 1 - clamp(value),
    );
    const opacity = useTransform(amount, (value) =>
        dashed ? clamp(value) : clamp(value) > 0.01 ? 1 : 0,
    );

    return (
        <g>
            <motion.path
                d={d}
                pathLength={1}
                stroke={PAPER}
                strokeWidth={width + 3.2}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={dashed ? '0.055 0.04' : '1'}
                style={{ strokeDashoffset: dashOffset, opacity }}
            />
            <motion.path
                d={d}
                pathLength={1}
                stroke={color}
                strokeWidth={width}
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={dashed ? '0.055 0.04' : '1'}
                style={{ strokeDashoffset: dashOffset, opacity }}
            />
        </g>
    );
}

function Tag({
    x,
    y,
    label,
    mono = false,
}: {
    x: number;
    y: number;
    label: string;
    mono?: boolean;
}) {
    const width = Math.max(36, label.length * (mono ? 7.4 : 7.1) + 16);
    return (
        <g>
            <rect
                x={x - width / 2}
                y={y}
                width={width}
                height={18}
                rx={2}
                fill={PAPER}
                stroke={INK}
                strokeWidth={1.4}
            />
            <text
                x={x}
                y={y + 12.5}
                textAnchor="middle"
                fontSize={mono ? 10 : 11}
                fontFamily={
                    mono
                        ? 'JetBrains Mono, ui-monospace, monospace'
                        : 'Manrope, sans-serif'
                }
                fontWeight={700}
                fill={INK}
            >
                {label}
            </text>
        </g>
    );
}

function NodeGlyph({
    id,
    x,
    y,
    ink,
    fill,
}: {
    id: 'raka' | 'jemput' | 'dinner' | 'dina' | 'tanti';
    x: number;
    y: number;
    ink: string;
    fill: string;
}) {
    if (id === 'raka') {
        return (
            <g transform={`translate(${x}, ${y})`}>
                <circle cx="0" cy="-4.2" r="4.2" fill={ink} />
                <path d="M-4.6 -5.2 C -4 -9.5, 4 -9.5, 4.6 -5.2" fill={ink} />
                <path
                    d="M-8 8.2 C -7.4 2.4, -3.5 1.2, 0 1.2 C 3.5 1.2, 7.4 2.4, 8 8.2 Z"
                    fill={ink}
                />
                <path d="M-2.2 1.6 L 0 4.4 L 2.2 1.6" fill={fill} />
            </g>
        );
    }
    if (id === 'dina') {
        return (
            <g transform={`translate(${x}, ${y})`}>
                <path
                    d="M-5.4 -3.2 C -5.8 -9, 5.8 -9, 5.4 -3.2 L 6.2 1.4 L -6.2 1.4 Z"
                    fill={ink}
                />
                <circle cx="0" cy="-3.4" r="3.9" fill={ink} />
                <path
                    d="M-7.8 8.2 C -7 2.8, -3.4 1.6, 0 1.6 C 3.4 1.6, 7 2.8, 7.8 8.2 Z"
                    fill={ink}
                />
                <circle cx="0" cy="-9.2" r="1.8" fill={ink} />
            </g>
        );
    }
    if (id === 'tanti') {
        return (
            <g transform={`translate(${x}, ${y})`}>
                <circle cx="0" cy="-4" r="4.1" fill={ink} />
                <path
                    d="M-5.6 -3.8 C -5.6 -8.8, 5.6 -8.8, 5.6 -3.8 C 5.6 -0.2, 4.2 1.6, 2.8 2.2 L -2.8 2.2 C -4.2 1.6, -5.6 -0.2, -5.6 -3.8 Z"
                    fill={ink}
                    opacity="0.22"
                />
                <path
                    d="M-7.6 8.2 C -7 2.8, -3.6 1.5, 0 1.5 C 3.6 1.5, 7 2.8, 7.6 8.2 Z"
                    fill={ink}
                />
                <path
                    d="M-4.2 -5.8 C -2 -8.8, 2 -8.8, 4.2 -5.8"
                    stroke={fill}
                    strokeWidth="1.2"
                    fill="none"
                />
            </g>
        );
    }
    if (id === 'jemput') {
        // School backpack symbol — clear, warm, recognizable
        return (
            <g
                transform={`translate(${x}, ${y})`}
                stroke={ink}
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
            >
                <path d="M-3.5 -5.8 V-7.6 C -3.5 -8.8, 3.5 -8.8, 3.5 -7.6 V-5.8" />
                <rect x="-6.5" y="-5.5" width="13" height="12.5" rx="3.2" />
                <path d="M-6.2 -0.5 H6.2" />
                <rect x="-3.4" y="1.6" width="6.8" height="3.6" rx="1" />
                <line x1="-8" y1="-2" x2="-6.5" y2="-2" />
                <line x1="6.5" y1="-2" x2="8" y2="-2" />
            </g>
        );
    }
    // Dinner: warm cloche / steaming pot symbol
    return (
        <g
            transform={`translate(${x}, ${y})`}
            stroke={ink}
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
        >
            <path d="M-3.2 -7.2 C -3.2 -8.6, -1.8 -8.6, -1.8 -9.8" />
            <path d="M1.2 -7.2 C 1.2 -8.6, 2.6 -8.6, 2.6 -9.8" />
            <path d="M-7.8 0.5 C -7.8 -4.4, -4 -6, 0 -6 C 4 -6, 7.8 -4.4, 7.8 0.5 Z" />
            <line x1="-9" y1="2.8" x2="9" y2="2.8" />
            <path d="M-6.5 2.8 C -6 6.2, -3.5 6.8, 0 6.8 C 3.5 6.8, 6 6.2, 6.5 2.8" />
        </g>
    );
}

function Marker({
    id,
    x,
    y,
    tone,
    active,
    shape,
    label,
    mono = false,
}: {
    id: 'raka' | 'jemput' | 'dinner' | 'dina' | 'tanti';
    x: number;
    y: number;
    tone: Tone;
    active: boolean;
    shape: 'person' | 'task';
    label?: string;
    mono?: boolean;
}) {
    const toneStyle = STATUS[tone];
    const clipId = `marker-clip-${id}-${useId().replace(/:/g, '')}`;
    return (
        <g>
            <defs>
                {shape === 'person' ? (
                    <clipPath id={clipId}>
                        <circle cx={x} cy={y} r={14.5} />
                    </clipPath>
                ) : (
                    <clipPath id={clipId}>
                        <rect
                            x={x - 15.5}
                            y={y - 13.5}
                            width={31}
                            height={27}
                            rx={5}
                        />
                    </clipPath>
                )}
            </defs>
            {active && shape === 'person' && (
                <circle
                    cx={x}
                    cy={y}
                    r={22}
                    fill="none"
                    stroke={toneStyle.thread}
                    strokeWidth={2.2}
                    strokeDasharray="4 3"
                    opacity={0.92}
                />
            )}
            {active && shape === 'task' && (
                <rect
                    x={x - 22}
                    y={y - 19}
                    width={44}
                    height={38}
                    rx={8}
                    fill="none"
                    stroke={toneStyle.thread}
                    strokeWidth={2.2}
                    strokeDasharray="4 3"
                    opacity={0.92}
                />
            )}
            {shape === 'person' ? (
                <>
                    <circle cx={x} cy={y} r={16.5} fill={PAPER} opacity={0.9} />
                    <circle
                        cx={x}
                        cy={y}
                        r={15}
                        fill={toneStyle.fill}
                        stroke={INK}
                        strokeWidth={2.1}
                    />
                </>
            ) : (
                <>
                    <rect
                        x={x - 17.5}
                        y={y - 15.5}
                        width={35}
                        height={31}
                        rx={7}
                        fill={PAPER}
                        opacity={0.9}
                    />
                    <rect
                        x={x - 16}
                        y={y - 14}
                        width={32}
                        height={28}
                        rx={5.5}
                        fill={toneStyle.fill}
                        stroke={INK}
                        strokeWidth={2.1}
                    />
                </>
            )}
            <g clipPath={`url(#${clipId})`}>
                <NodeGlyph
                    id={id}
                    x={x}
                    y={y + (shape === 'person' ? 2.5 : 1)}
                    ink={toneStyle.ink}
                    fill={toneStyle.fill}
                />
            </g>
            {/* Visible anchor dot is rendered by the path ends */}
            {label && (
                <Tag
                    x={x}
                    y={y + (shape === 'person' ? 20 : 19)}
                    label={label}
                    mono={mono}
                />
            )}
        </g>
    );
}

function nodeVisual(
    stage: StoryStage,
    decision: HandoverDecision,
    candidate: CandidateId,
) {
    const settled =
        stage === 'consent' || stage === 'privacy' || stage === 'closing';
    let raka: Tone = 'connected';
    let jemput: Tone = 'connected';
    let dinner: Tone = 'connected';
    let dina: Tone = 'info';
    let tanti: Tone = 'info';

    if (stage === 'disruption') {
        raka = 'affected';
        jemput = 'info';
        dinner = 'info';
    }
    if (
        stage === 'impact' ||
        stage === 'alternatives' ||
        (settled && decision !== 'accepted')
    ) {
        raka = 'affected';
        jemput = 'affected';
        dinner = 'affected';
    }
    if (
        stage === 'alternatives' ||
        (stage === 'consent' && decision === 'pending')
    ) {
        dina = 'proposal';
        tanti = 'proposal';
    }
    if (settled && decision === 'accepted') {
        raka = 'info';
        jemput = 'connected';
        dinner = 'connected';
        dina = candidate === 'dina' ? 'connected' : 'info';
        tanti = candidate === 'tanti' ? 'connected' : 'info';
    }

    const active: string[] =
        stage === 'hero'
            ? ['raka', 'jemput', 'dinner']
            : stage === 'disruption'
              ? ['raka']
              : stage === 'impact'
                ? ['jemput', 'dinner']
                : stage === 'alternatives'
                  ? ['dina', 'tanti']
                  : stage === 'consent' && decision === 'accepted'
                    ? [candidate, 'jemput', 'dinner']
                    : stage === 'consent' && decision === 'rejected'
                      ? ['raka', 'jemput']
                      : stage === 'consent'
                        ? [candidate]
                        : stage === 'closing' && decision === 'accepted'
                          ? [candidate]
                          : stage === 'closing' && decision === 'rejected'
                            ? ['raka']
                            : [];

    const labels =
        stage === 'hero'
            ? {
                  raka: 'Raka',
                  jemput: 'Jemput',
                  dinner: 'Makan malam',
              }
            : stage === 'disruption'
              ? { raka: '15.00' }
              : stage === 'impact'
                ? { jemput: '16.45', dinner: '18.15' }
                : stage === 'alternatives' || stage === 'consent'
                  ? { dina: 'Dina', tanti: 'Tanti', raka: 'Raka' }
                  : {};

    return {
        tones: { raka, jemput, dinner, dina, tanti },
        active,
        labels: labels as Partial<
            Record<'raka' | 'jemput' | 'dinner' | 'dina' | 'tanti', string>
        >,
        mono: stage === 'disruption' || stage === 'impact',
    };
}

function SkyLayer({ palette }: { palette: Palette }) {
    const skyId = `story-sky-${useId().replace(/:/g, '')}`;
    return (
        <svg
            viewBox="0 0 800 900"
            className="h-full w-full"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
        >
            <defs>
                <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={palette.top} />
                    <stop offset="58%" stopColor={palette.mid} />
                    <stop offset="100%" stopColor={palette.horizon} />
                </linearGradient>
            </defs>
            <rect width="800" height="900" fill={`url(#${skyId})`} />
            {palette.night ? (
                <g>
                    <circle
                        cx="168"
                        cy="118"
                        r="28"
                        fill={PAPER}
                        stroke={INK}
                        strokeWidth="2"
                    />
                    <circle cx="158" cy="110" r="4" fill="#D9D3C4" />
                    <circle cx="178" cy="126" r="2.5" fill="#D9D3C4" />
                    {STARS.map(([cx, cy, r]) => (
                        <circle
                            key={`${cx}-${cy}`}
                            cx={cx}
                            cy={cy}
                            r={r}
                            fill={PAPER}
                        />
                    ))}
                </g>
            ) : (
                <g>
                    <circle
                        cx={palette.top === DAY.impact.top ? 690 : 620}
                        cy={palette.top === DAY.disruption.top ? 210 : 128}
                        r="34"
                        fill={palette.sun}
                        stroke={INK}
                        strokeWidth="2"
                    />
                    <g fill="#F7FBFF" stroke={INK} strokeWidth="1.5">
                        <ellipse cx="150" cy="150" rx="46" ry="14" />
                        <ellipse cx="188" cy="142" rx="22" ry="12" />
                        <ellipse cx="430" cy="96" rx="36" ry="12" />
                    </g>
                </g>
            )}
            <path
                d="M0 470 C 140 420, 260 450, 400 430 C 560 406, 680 450, 800 420 L 800 560 L 0 560 Z"
                fill={palette.hillFar}
                opacity="0.95"
            />
        </svg>
    );
}

function FarLayer({ palette }: { palette: Palette }) {
    return (
        <svg
            viewBox="0 0 800 900"
            className="h-full w-full"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
        >
            <path
                d="M0 520 L 0 430 L 90 360 L 180 430 L 270 340 L 390 450 L 520 330 L 640 430 L 730 360 L 800 410 L 800 560 L 0 560 Z"
                fill={palette.hill}
                stroke={INK}
                strokeWidth="2.2"
                strokeLinejoin="round"
            />
            <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
                <path d="M70 470 L 98 442 L 126 470 Z" fill="#C44832" />
                <rect x="78" y="470" width="40" height="28" fill={PAPER} />
                <path d="M250 456 L 286 422 L 322 456 Z" fill="#8E3B32" />
                <rect x="262" y="456" width="48" height="30" fill="#E7E0D4" />
            </g>
            <g stroke={INK} strokeWidth="2">
                <ellipse cx="688" cy="392" rx="22" ry="8" fill="#D5E2EA" />
                <rect x="666" y="392" width="44" height="36" fill="#D5E2EA" />
                <ellipse cx="688" cy="428" rx="22" ry="8" fill="#B7C9D4" />
                <line x1="676" y1="428" x2="672" y2="456" />
                <line x1="700" y1="428" x2="704" y2="456" />
            </g>
        </svg>
    );
}

function MidLayer() {
    return (
        <svg
            viewBox="0 0 800 900"
            className="h-full w-full"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
        >
            <g stroke={INK} strokeWidth="2" fill="#2F7A58">
                <rect x="86" y="560" width="10" height="78" fill="#6B4A32" />
                <circle cx="91" cy="548" r="34" />
                <circle cx="64" cy="560" r="20" fill="#246248" />
                <rect x="700" y="548" width="10" height="90" fill="#6B4A32" />
                <circle cx="705" cy="530" r="40" />
                <circle cx="742" cy="560" r="24" fill="#246248" />
            </g>
            {/* Subtle distant utility wires so they never compete with semantic threads */}
            <g stroke={INK} strokeWidth="1" fill="none" opacity="0.28">
                <line x1="48" y1="538" x2="48" y2="740" strokeWidth="2.2" />
                <line x1="36" y1="552" x2="62" y2="552" strokeWidth="1.8" />
                <line x1="762" y1="528" x2="762" y2="740" strokeWidth="2.2" />
                <line x1="748" y1="544" x2="776" y2="544" strokeWidth="1.8" />
                <path d="M48 552 Q 220 510, 400 538 T 762 544" />
            </g>
        </svg>
    );
}

function HouseLayer({
    palette,
    stage,
    decision,
    candidate,
    storyMotion,
}: {
    palette: Palette;
    stage: StoryStage;
    decision: HandoverDecision;
    candidate: CandidateId;
    storyMotion: StoryMotion;
}) {
    const visual = nodeVisual(stage, decision, candidate);
    const restoredPath = candidate === 'tanti' ? TANTI_PATH : DINA_PATH;

    return (
        <svg
            viewBox="0 0 800 900"
            className="h-full w-full"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
        >
            <path
                d="M0 690 C 180 660, 360 720, 560 680 C 680 660, 740 700, 800 690 L 800 900 L 0 900 Z"
                fill={palette.yard}
            />
            <path
                d="M0 760 C 200 730, 420 800, 800 740 L 800 900 L 0 900 Z"
                fill={palette.yardDeep}
            />

            <g stroke={INK} strokeLinejoin="round">
                <path
                    d="M248 418 H552 V688 H248 Z"
                    fill={palette.interior}
                    strokeWidth="2.6"
                />
                {/* Terrace awning slab & warm side wall trim */}
                <rect
                    x="228"
                    y="684"
                    width="344"
                    height="10"
                    rx="1"
                    fill="#D6CFC0"
                    strokeWidth="2"
                />
                <path
                    d="M214 430 L400 236 L586 430 L552 430 L400 286 L248 430 Z"
                    fill="#C44832"
                    strokeWidth="2.6"
                />
                {/* Roof tile ridge lines */}
                <g stroke="#8E3B32" strokeWidth="1.2" opacity="0.55">
                    <line x1="286" y1="362" x2="514" y2="362" />
                    <line x1="316" y1="328" x2="484" y2="328" />
                    <line x1="348" y1="294" x2="452" y2="294" />
                </g>
                <rect
                    x="454"
                    y="268"
                    width="22"
                    height="62"
                    fill="#8E3B32"
                    strokeWidth="2"
                />
                <line x1="248" y1="560" x2="552" y2="560" strokeWidth="2.4" />
                <line x1="400" y1="430" x2="400" y2="560" strokeWidth="2.2" />
                {/* Attic window */}
                <circle
                    cx="400"
                    cy="374"
                    r="20"
                    fill={palette.window}
                    strokeWidth="2"
                />
                <path d="M400 354 V394 M380 374 H420" strokeWidth="1.5" />
                <rect
                    x="248"
                    y="560"
                    width="304"
                    height="10"
                    fill="#CDB892"
                    strokeWidth="2"
                />
                {/* Upstairs left window (kitchen/dining) */}
                <rect
                    x="274"
                    y="456"
                    width="78"
                    height="52"
                    fill={palette.window}
                    strokeWidth="2"
                />
                <path d="M313 456 V508 M274 482 H352" strokeWidth="1.6" />
                {/* Upstairs right window */}
                <rect
                    x="468"
                    y="452"
                    width="62"
                    height="48"
                    fill={palette.window}
                    strokeWidth="2"
                />
                <path d="M499 452 V500 M468 476 H530" strokeWidth="1.6" />
                {/* Dining table & warm lamp silhouette */}
                <rect
                    x="270"
                    y="528"
                    width="110"
                    height="12"
                    fill="#C44832"
                    strokeWidth="2"
                />
                <rect
                    x="430"
                    y="524"
                    width="92"
                    height="10"
                    fill="#6B4A32"
                    strokeWidth="2"
                />
                <path
                    d="M436 500 H514 M436 488 H500 M436 476 H508"
                    strokeWidth="1.5"
                />
                {/* Lower wall window left */}
                <rect
                    x="276"
                    y="594"
                    width="58"
                    height="46"
                    fill={palette.window}
                    strokeWidth="2"
                />
                <path d="M305 594 V640 M276 617 H334" strokeWidth="1.4" />
                {/* Lower wall window right */}
                <rect
                    x="466"
                    y="594"
                    width="58"
                    height="46"
                    fill={palette.window}
                    strokeWidth="2"
                />
                <path d="M495 594 V640 M466 617 H524" strokeWidth="1.4" />
                {/* Front door */}
                <path
                    d="M368 570 H432 V684 H368 Z"
                    fill={palette.night ? '#3B5C4E' : '#9EB698'}
                    strokeWidth="2.2"
                />
                <path d="M368 570 L400 684" strokeWidth="1.6" />
                {/* Porch lamp glow in night/dusk */}
                {palette.night && (
                    <circle
                        cx="354"
                        cy="584"
                        r="22"
                        fill="#F6C15A"
                        opacity="0.28"
                        stroke="none"
                    />
                )}
                <rect
                    x="349"
                    y="578"
                    width="10"
                    height="12"
                    rx="2"
                    fill={palette.night ? '#F6C15A' : PAPER}
                    strokeWidth="1.6"
                />
                {/* Stepping stone path from front door */}
                <ellipse
                    cx="400"
                    cy="706"
                    rx="22"
                    ry="5"
                    fill="#D9D2C4"
                    strokeWidth="1.4"
                />
                <ellipse
                    cx="404"
                    cy="722"
                    rx="20"
                    ry="4.5"
                    fill="#D9D2C4"
                    strokeWidth="1.4"
                />
            </g>

            {/* School drop-off shelter post grounding the Jemput node */}
            <g stroke={INK} strokeWidth="2" strokeLinejoin="round">
                <line x1="86" y1="686" x2="86" y2="730" />
                <line x1="166" y1="686" x2="166" y2="730" />
                <path
                    d="M78 686 Q 126 654 174 686 Z"
                    fill={palette.night ? '#1E465E' : '#E3EEF7'}
                />
                <line x1="78" y1="686" x2="174" y2="686" strokeWidth="2.4" />
                <rect
                    x="92"
                    y="726"
                    width="68"
                    height="7"
                    rx="1"
                    fill="#C4B89E"
                    strokeWidth="1.6"
                />
            </g>

            {/* Side garden sign/trellis grounding Tanti node */}
            <g stroke={INK} strokeWidth="1.8">
                <line x1="652" y1="628" x2="652" y2="704" />
                <line x1="696" y1="628" x2="696" y2="704" />
                <path d="M648 630 H700" strokeWidth="2.4" />
                <circle cx="674" cy="686" r="14" fill="#2F7A58" />
                <circle cx="690" cy="694" r="10" fill="#1F7A56" />
            </g>

            <DrawPath
                d={MAIN_PATH}
                color={STATUS.connected.thread}
                pick={(amounts) => amounts.greenMain}
                motion={storyMotion}
            />
            <DrawPath
                d={DINNER_PATH}
                color={STATUS.connected.thread}
                pick={(amounts) => amounts.greenDinner}
                motion={storyMotion}
            />
            <DrawPath
                d={LOOSE_PATH}
                color={STATUS.affected.thread}
                dashed
                pick={(amounts) => amounts.loose}
                motion={storyMotion}
            />
            <DrawPath
                d={DINNER_PATH}
                color={STATUS.affected.thread}
                pick={(amounts) => amounts.ripple}
                motion={storyMotion}
            />
            <DrawPath
                d={DINA_PATH}
                color={STATUS.proposal.thread}
                pick={(amounts) => amounts.dina}
                motion={storyMotion}
            />
            <DrawPath
                d={TANTI_PATH}
                color={STATUS.proposal.thread}
                dashed
                pick={(amounts) => amounts.tanti}
                motion={storyMotion}
            />
            <DrawPath
                d={restoredPath}
                color={STATUS.connected.thread}
                width={3}
                pick={(amounts) => amounts.restored}
                motion={storyMotion}
            />

            {/* Explicit anchor dots where threads attach visibly to node borders */}
            <circle
                cx={410}
                cy={642}
                r={4.5}
                fill={PAPER}
                stroke={INK}
                strokeWidth={1.6}
            />
            <circle
                cx={126}
                cy={676}
                r={4.5}
                fill={PAPER}
                stroke={INK}
                strokeWidth={1.6}
            />
            <circle
                cx={332}
                cy={522}
                r={4.5}
                fill={PAPER}
                stroke={INK}
                strokeWidth={1.6}
            />
            <circle
                cx={508}
                cy={512}
                r={4.5}
                fill={PAPER}
                stroke={INK}
                strokeWidth={1.6}
            />
            <circle
                cx={674}
                cy={608}
                r={4.5}
                fill={PAPER}
                stroke={INK}
                strokeWidth={1.6}
            />

            <Marker
                id="raka"
                x={410}
                y={642}
                shape="person"
                tone={visual.tones.raka}
                active={visual.active.includes('raka')}
                label={visual.labels.raka}
                mono={visual.mono && visual.labels.raka === '15.00'}
            />
            <Marker
                id="jemput"
                x={126}
                y={676}
                shape="task"
                tone={visual.tones.jemput}
                active={visual.active.includes('jemput')}
                label={visual.labels.jemput}
                mono={visual.mono}
            />
            <Marker
                id="dinner"
                x={332}
                y={522}
                shape="task"
                tone={visual.tones.dinner}
                active={visual.active.includes('dinner')}
                label={visual.labels.dinner}
                mono={visual.mono}
            />
            <Marker
                id="dina"
                x={508}
                y={512}
                shape="person"
                tone={visual.tones.dina}
                active={visual.active.includes('dina')}
                label={visual.labels.dina}
            />
            <Marker
                id="tanti"
                x={674}
                y={608}
                shape="person"
                tone={visual.tones.tanti}
                active={visual.active.includes('tanti')}
                label={visual.labels.tanti}
            />
        </svg>
    );
}

function ForeArt({ night }: { night: boolean }) {
    const fenceFill = night ? '#D4CFC3' : PAPER;
    return (
        <>
            {/* Laundry line on two real wooden poles (left yard) */}
            <g stroke={INK} strokeLinecap="round" strokeLinejoin="round">
                <line x1="88" y1="712" x2="88" y2="796" strokeWidth="3.5" />
                <line x1="226" y1="704" x2="226" y2="792" strokeWidth="3.5" />
                <path
                    d="M88 718 Q 157 738 226 710"
                    fill="none"
                    strokeWidth="1.8"
                />
                {/* Shirt */}
                <path
                    d="M106 725 L114 725 L118 729 L126 729 L130 725 L138 725 L143 735 L137 739 L134 734 L134 759 L110 759 L110 734 L107 739 L101 735 Z"
                    fill={fenceFill}
                    strokeWidth="1.6"
                />
                {/* Mint towel */}
                <rect
                    x="151"
                    y="727"
                    width="22"
                    height="36"
                    rx="1"
                    fill="#BDE8D5"
                    strokeWidth="1.6"
                />
                {/* Warm terracotta trousers */}
                <path
                    d="M185 721 H208 L210 760 H199 L197 738 L195 760 H183 Z"
                    fill="#E8A16C"
                    strokeWidth="1.6"
                />
                {/* Tiny clothespins */}
                <rect
                    x="114"
                    y="721"
                    width="3"
                    height="6"
                    fill="#6B4A32"
                    strokeWidth="0.9"
                />
                <rect
                    x="158"
                    y="723"
                    width="3"
                    height="6"
                    fill="#6B4A32"
                    strokeWidth="0.9"
                />
                <rect
                    x="195"
                    y="717"
                    width="3"
                    height="6"
                    fill="#6B4A32"
                    strokeWidth="0.9"
                />
            </g>

            {/* Parked family scooter / motorcycle on paved side apron (right yard) */}
            <g
                transform="translate(544, 712)"
                stroke={INK}
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                {/* Ground shadow */}
                <ellipse
                    cx="42"
                    cy="70"
                    rx="46"
                    ry="5"
                    fill={INK}
                    opacity="0.16"
                    stroke="none"
                />
                {/* Kickstand */}
                <line x1="38" y1="54" x2="34" y2="69" strokeWidth="2.2" />
                {/* Rear & front wheels */}
                <circle cx="14" cy="56" r="14" fill="#22303E" />
                <circle
                    cx="14"
                    cy="56"
                    r="6"
                    fill="#DCE4EC"
                    strokeWidth="1.4"
                />
                <circle cx="70" cy="56" r="14" fill="#22303E" />
                <circle
                    cx="70"
                    cy="56"
                    r="6"
                    fill="#DCE4EC"
                    strokeWidth="1.4"
                />
                {/* Scooter body shell */}
                <path
                    d="M4 46 C 10 34, 28 32, 40 34 L 46 46 H 60 L 66 26 L 74 28 L 69 44 L 76 47 C 70 42, 60 44, 56 54 H 28 C 25 46, 14 42, 4 46 Z"
                    fill="#3478D4"
                />
                {/* Seat */}
                <path d="M12 33 Q 28 28 42 32 L 40 37 H 14 Z" fill="#2C3E50" />
                {/* Handlebar & mirror */}
                <line x1="66" y1="26" x2="58" y2="18" strokeWidth="2.4" />
                <line x1="68" y1="24" x2="64" y2="12" strokeWidth="1.4" />
                <ellipse
                    cx="62"
                    cy="11"
                    rx="4.5"
                    ry="2.5"
                    fill={PAPER}
                    strokeWidth="1.4"
                />
                {/* Headlight */}
                <circle
                    cx="73"
                    cy="31"
                    r="3"
                    fill={night ? '#F6C15A' : '#FFF7D6'}
                    strokeWidth="1.4"
                />
            </g>

            {/* Front picket fence with horizontal rails & cap posts */}
            <g stroke={INK} strokeLinejoin="round">
                <rect
                    x="24"
                    y="806"
                    width="752"
                    height="7"
                    fill="#D6CFC0"
                    strokeWidth="2"
                />
                <rect
                    x="24"
                    y="836"
                    width="752"
                    height="7"
                    fill="#D6CFC0"
                    strokeWidth="2"
                />
                {Array.from({ length: 16 }).map((_, index) => (
                    <g key={index}>
                        <path
                            d={`M${36 + index * 46} 790 L${44 + index * 46} 780 L${52 + index * 46} 790 V856 H${36 + index * 46} Z`}
                            fill={fenceFill}
                            strokeWidth={1.8}
                        />
                    </g>
                ))}
            </g>

            {/* Potted terracotta plants flanking front steps */}
            <g stroke={INK} strokeWidth="1.6">
                <path d="M312 832 L316 858 H334 L338 832 Z" fill="#C45C3E" />
                <circle cx="325" cy="822" r="12" fill="#2C7A5E" />
                <path d="M462 832 L466 858 H484 L488 832 Z" fill="#C45C3E" />
                <circle cx="475" cy="822" r="11" fill="#1F7A56" />
            </g>

            {/* Foreground garden foliage */}
            <g stroke={INK} strokeWidth="1.6">
                <path
                    d="M18 860 C 48 820, 78 834, 70 868 C 52 892, 24 884, 18 860 Z"
                    fill="#2C7A5E"
                />
                <path
                    d="M48 878 C 78 850, 104 866, 92 896 C 74 910, 46 902, 48 878 Z"
                    fill="#1F7A56"
                />
                <path
                    d="M700 868 C 734 824, 778 846, 760 886 C 736 908, 694 896, 700 868 Z"
                    fill="#C44832"
                />
                <path
                    d="M742 888 C 770 860, 798 874, 786 902 C 764 914, 736 906, 742 888 Z"
                    fill="#2C7A5E"
                />
            </g>
        </>
    );
}

function ForeLayer({
    storyMotion,
    night,
}: {
    storyMotion: StoryMotion;
    night: boolean;
}) {
    const opacity = useTransform(
        [storyMotion.draw, storyMotion.stage],
        (values) => {
            const [draw, stage] = values as number[];
            return threadAmounts(draw, stage, 0, 0).enclosure;
        },
    );

    return (
        <svg
            viewBox="0 0 800 900"
            className="h-full w-full"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
        >
            <ForeArt night={night} />
            <motion.g style={{ opacity }}>
                {Array.from({ length: 6 }).map((_, index) => (
                    <rect
                        key={`left-${index}`}
                        x={28}
                        y={500 + index * 42}
                        width={14}
                        height={34}
                        fill={night ? '#D4CFC3' : PAPER}
                        stroke={INK}
                        strokeWidth={1.6}
                    />
                ))}
                {Array.from({ length: 6 }).map((_, index) => (
                    <rect
                        key={`right-${index}`}
                        x={756}
                        y={500 + index * 42}
                        width={14}
                        height={34}
                        fill={night ? '#D4CFC3' : PAPER}
                        stroke={INK}
                        strokeWidth={1.6}
                    />
                ))}
                <rect
                    x="338"
                    y="736"
                    width="124"
                    height="92"
                    fill={night ? '#D4CFC3' : PAPER}
                    stroke={INK}
                    strokeWidth="2.4"
                />
                <line
                    x1="400"
                    y1="736"
                    x2="400"
                    y2="828"
                    stroke={INK}
                    strokeWidth="2.2"
                />
                <circle cx="392" cy="784" r="2.2" fill={INK} />
                <circle cx="408" cy="784" r="2.2" fill={INK} />
            </motion.g>
        </svg>
    );
}

/**
 * Full-viewport editorial landscape shared seamlessly with the hero copy.
 * Reuses the exact sky, mountain, house, markers, and foreground artwork.
 */
export function HeroLandscape({
    night,
    motionEnabled,
}: {
    night: boolean;
    motionEnabled: boolean;
}) {
    const palette = storyPalette('hero', night);
    const skyId = `hero-landscape-sky-${useId().replace(/:/g, '')}`;

    return (
        <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            aria-hidden="true"
        >
            <svg
                viewBox="0 0 1440 900"
                className="h-full w-full"
                preserveAspectRatio="xMidYMax slice"
            >
                <defs>
                    <linearGradient id={skyId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={palette.top} />
                        <stop offset="56%" stopColor={palette.mid} />
                        <stop offset="100%" stopColor={palette.horizon} />
                    </linearGradient>
                </defs>

                {/* Full-bleed sky */}
                <rect width="1440" height="900" fill={`url(#${skyId})`} />

                {palette.night ? (
                    <g>
                        <circle
                            cx="1180"
                            cy="132"
                            r="34"
                            fill={PAPER}
                            stroke={INK}
                            strokeWidth="2"
                        />
                        <circle cx="1169" cy="122" r="5" fill="#D9D3C4" />
                        <circle cx="1192" cy="142" r="3" fill="#D9D3C4" />
                        {[
                            [140, 96, 1.4],
                            [310, 148, 1.2],
                            [480, 82, 1.6],
                            [650, 128, 1.1],
                            [820, 74, 1.5],
                            [960, 112, 1.3],
                            [1060, 68, 1.1],
                            [1290, 92, 1.4],
                            [1360, 168, 1.2],
                        ].map(([cx, cy, r]) => (
                            <circle
                                key={`${cx}-${cy}`}
                                cx={cx}
                                cy={cy}
                                r={r}
                                fill={PAPER}
                            />
                        ))}
                    </g>
                ) : (
                    <g>
                        <circle
                            cx="1240"
                            cy="148"
                            r="42"
                            fill={palette.sun}
                            stroke={INK}
                            strokeWidth="2"
                        />
                        <g fill="#F7FBFF" stroke={INK} strokeWidth="1.5">
                            <ellipse cx="260" cy="140" rx="52" ry="15" />
                            <ellipse cx="302" cy="130" rx="26" ry="12" />
                            <ellipse cx="760" cy="106" rx="44" ry="13" />
                            <ellipse cx="1060" cy="176" rx="34" ry="10" />
                        </g>
                    </g>
                )}

                {/* Far sweeping mountain range across entire viewport */}
                <path
                    d="M0 540 C 200 470, 420 520, 680 465 C 940 412, 1180 475, 1440 430 L 1440 900 L 0 900 Z"
                    fill={palette.hillFar}
                    opacity="0.92"
                />

                {/* Foreground hills */}
                <path
                    d="M0 615 L 140 530 L 290 595 L 440 500 L 620 580 L 790 480 L 960 555 L 1120 462 L 1280 540 L 1440 490 L 1440 900 L 0 900 Z"
                    fill={palette.hill}
                    stroke={INK}
                    strokeWidth="2.2"
                    strokeLinejoin="round"
                />

                {/* Distant neighborhood silhouette */}
                <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
                    <path d="M168 588 L 198 558 L 228 588 Z" fill="#C44832" />
                    <rect x="176" y="588" width="44" height="32" fill={PAPER} />
                    <path d="M352 574 L 386 540 L 420 574 Z" fill="#8E3B32" />
                    <rect
                        x="362"
                        y="574"
                        width="48"
                        height="30"
                        fill="#E7E0D4"
                    />
                    <ellipse cx="1310" cy="520" rx="22" ry="8" fill="#D5E2EA" />
                    <rect
                        x="1288"
                        y="520"
                        width="44"
                        height="34"
                        fill="#D5E2EA"
                    />
                    <line x1="1298" y1="554" x2="1294" y2="578" />
                    <line x1="1322" y1="554" x2="1326" y2="578" />
                </g>

                {/* Full-width rolling yard */}
                <path
                    d="M0 718 C 320 676, 680 740, 1020 692 C 1220 666, 1340 706, 1440 696 L 1440 900 L 0 900 Z"
                    fill={palette.yard}
                />
                <path
                    d="M0 792 C 360 758, 760 830, 1440 762 L 1440 900 L 0 900 Z"
                    fill={palette.yardDeep}
                />

                {/* Anchor trees framing the hero house */}
                <g stroke={INK} strokeWidth="2" fill="#2F7A58">
                    <rect
                        x="698"
                        y="616"
                        width="10"
                        height="84"
                        fill="#6B4A32"
                    />
                    <circle cx="703" cy="598" r="36" />
                    <circle cx="676" cy="616" r="22" fill="#246248" />
                    <rect
                        x="1326"
                        y="600"
                        width="10"
                        height="96"
                        fill="#6B4A32"
                    />
                    <circle cx="1331" cy="582" r="42" />
                    <circle cx="1366" cy="610" r="25" fill="#246248" />
                </g>

                {/* FamiLiv House artwork nestled harmoniously on the right */}
                <g transform="translate(650, 26)">
                    <g stroke={INK} strokeLinejoin="round">
                        <path
                            d="M248 418 H552 V688 H248 Z"
                            fill={palette.interior}
                            strokeWidth="2.6"
                        />
                        <rect
                            x="228"
                            y="684"
                            width="344"
                            height="10"
                            rx="1"
                            fill="#D6CFC0"
                            strokeWidth="2"
                        />
                        <path
                            d="M214 430 L400 236 L586 430 L552 430 L400 286 L248 430 Z"
                            fill="#C44832"
                            strokeWidth="2.6"
                        />
                        <g stroke="#8E3B32" strokeWidth="1.2" opacity="0.55">
                            <line x1="286" y1="362" x2="514" y2="362" />
                            <line x1="316" y1="328" x2="484" y2="328" />
                            <line x1="348" y1="294" x2="452" y2="294" />
                        </g>
                        <rect
                            x="454"
                            y="268"
                            width="22"
                            height="62"
                            fill="#8E3B32"
                            strokeWidth="2"
                        />
                        <line
                            x1="248"
                            y1="560"
                            x2="552"
                            y2="560"
                            strokeWidth="2.4"
                        />
                        <line
                            x1="400"
                            y1="430"
                            x2="400"
                            y2="560"
                            strokeWidth="2.2"
                        />
                        <circle
                            cx="400"
                            cy="374"
                            r="20"
                            fill={palette.window}
                            strokeWidth="2"
                        />
                        <path
                            d="M400 354 V394 M380 374 H420"
                            strokeWidth="1.5"
                        />
                        <rect
                            x="248"
                            y="560"
                            width="304"
                            height="10"
                            fill="#CDB892"
                            strokeWidth="2"
                        />
                        <rect
                            x="274"
                            y="456"
                            width="78"
                            height="52"
                            fill={palette.window}
                            strokeWidth="2"
                        />
                        <path
                            d="M313 456 V508 M274 482 H352"
                            strokeWidth="1.6"
                        />
                        <rect
                            x="468"
                            y="452"
                            width="62"
                            height="48"
                            fill={palette.window}
                            strokeWidth="2"
                        />
                        <path
                            d="M499 452 V500 M468 476 H530"
                            strokeWidth="1.6"
                        />
                        <rect
                            x="270"
                            y="528"
                            width="110"
                            height="12"
                            fill="#C44832"
                            strokeWidth="2"
                        />
                        <rect
                            x="430"
                            y="524"
                            width="92"
                            height="10"
                            fill="#6B4A32"
                            strokeWidth="2"
                        />
                        <rect
                            x="276"
                            y="594"
                            width="58"
                            height="46"
                            fill={palette.window}
                            strokeWidth="2"
                        />
                        <path
                            d="M305 594 V640 M276 617 H334"
                            strokeWidth="1.4"
                        />
                        <rect
                            x="466"
                            y="594"
                            width="58"
                            height="46"
                            fill={palette.window}
                            strokeWidth="2"
                        />
                        <path
                            d="M495 594 V640 M466 617 H524"
                            strokeWidth="1.4"
                        />
                        <path
                            d="M368 570 H432 V684 H368 Z"
                            fill={palette.night ? '#3B5C4E' : '#9EB698'}
                            strokeWidth="2.2"
                        />
                        <path d="M368 570 L400 684" strokeWidth="1.6" />
                        {palette.night && (
                            <circle
                                cx="354"
                                cy="584"
                                r="22"
                                fill="#F6C15A"
                                opacity="0.28"
                                stroke="none"
                            />
                        )}
                        <rect
                            x="349"
                            y="578"
                            width="10"
                            height="12"
                            rx="2"
                            fill={palette.night ? '#F6C15A' : PAPER}
                            strokeWidth="1.6"
                        />
                    </g>

                    {/* Connected household threads inside the hero house */}
                    <path
                        d={MAIN_PATH}
                        fill="none"
                        stroke={PAPER}
                        strokeWidth="6"
                        strokeLinecap="round"
                    />
                    <path
                        d={MAIN_PATH}
                        fill="none"
                        stroke={STATUS.connected.thread}
                        strokeWidth="2.8"
                        strokeLinecap="round"
                    />
                    <path
                        d={DINNER_PATH}
                        fill="none"
                        stroke={PAPER}
                        strokeWidth="6"
                        strokeLinecap="round"
                    />
                    <path
                        d={DINNER_PATH}
                        fill="none"
                        stroke={STATUS.connected.thread}
                        strokeWidth="2.8"
                        strokeLinecap="round"
                    />

                    {/* Subtle school stop post under Jemput */}
                    <g stroke={INK} strokeWidth="1.8" strokeLinejoin="round">
                        <line x1="88" y1="686" x2="88" y2="722" />
                        <line x1="164" y1="686" x2="164" y2="722" />
                        <path
                            d="M80 686 Q 126 656 172 686 Z"
                            fill={palette.night ? '#1E465E' : '#E3EEF7'}
                        />
                    </g>

                    <Marker
                        id="raka"
                        x={410}
                        y={642}
                        shape="person"
                        tone="connected"
                        active
                        label="Raka"
                    />
                    <Marker
                        id="jemput"
                        x={126}
                        y={676}
                        shape="task"
                        tone="connected"
                        active={false}
                        label="Jemput"
                    />
                    <Marker
                        id="dinner"
                        x={332}
                        y={522}
                        shape="task"
                        tone="connected"
                        active={false}
                        label="Makan malam"
                    />
                </g>

                {/* Narrative connecting thread sweeping below the CTA area straight into Jemput node */}
                <g className="hidden lg:block">
                    <motion.path
                        d="M 118 548 C 215 628, 392 660, 560 676 C 655 684, 712 694, 760 702"
                        fill="none"
                        stroke={palette.night ? '#102844' : PAPER}
                        strokeWidth="6.4"
                        strokeLinecap="round"
                        initial={
                            motionEnabled
                                ? { pathLength: 0, opacity: 0.4 }
                                : false
                        }
                        animate={{ pathLength: 1, opacity: 0.92 }}
                        transition={{
                            duration: 1.25,
                            ease: [0.16, 1, 0.3, 1],
                            delay: 0.15,
                        }}
                    />
                    <motion.path
                        d="M 118 548 C 215 628, 392 660, 560 676 C 655 684, 712 694, 760 702"
                        fill="none"
                        stroke={palette.night ? '#BDE8D5' : '#16785F'}
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        strokeDasharray="6 6"
                        initial={
                            motionEnabled
                                ? { pathLength: 0, opacity: 0 }
                                : false
                        }
                        animate={{ pathLength: 1, opacity: 1 }}
                        transition={{
                            duration: 1.25,
                            ease: [0.16, 1, 0.3, 1],
                            delay: 0.15,
                        }}
                    />
                    <motion.circle
                        cx="118"
                        cy="548"
                        r="5.5"
                        fill={palette.night ? '#BDE8D5' : '#16785F'}
                        stroke={INK}
                        strokeWidth="1.8"
                        initial={motionEnabled ? { scale: 0 } : false}
                        animate={{ scale: 1 }}
                        transition={{ duration: 0.35, delay: 0.1 }}
                    />
                </g>

                {/* Coherent foreground beneath house spanning wide */}
                <g transform="translate(650, 26)">
                    <ForeArt night={palette.night} />
                </g>
                {/* Continue picket fence gracefully to the left across the hero meadow */}
                <g stroke={INK} strokeLinejoin="round">
                    <rect
                        x="0"
                        y="832"
                        width="676"
                        height="7"
                        fill="#D6CFC0"
                        strokeWidth="1.8"
                    />
                    <rect
                        x="0"
                        y="862"
                        width="676"
                        height="7"
                        fill="#D6CFC0"
                        strokeWidth="1.8"
                    />
                    {Array.from({ length: 15 }).map((_, index) => (
                        <path
                            key={`ext-${index}`}
                            d={`M${14 + index * 46} 816 L${22 + index * 46} 806 L${30 + index * 46} 816 V882 H${14 + index * 46} Z`}
                            fill={palette.night ? '#D4CFC3' : PAPER}
                            strokeWidth="1.7"
                        />
                    ))}
                </g>
            </svg>

            <div className="story-grain absolute inset-0" />
        </div>
    );
}

export default function LivingHouseholdHero({
    storyRef,
    stage,
    decision,
    candidate,
    night,
    storyMotion,
    motionEnabled,
    className,
}: {
    storyRef: RefObject<HTMLDivElement | null>;
    stage: StoryStage;
    decision: HandoverDecision;
    candidate: CandidateId;
    night: boolean;
    storyMotion: StoryMotion;
    motionEnabled: boolean;
    className?: string;
}) {
    const palette = storyPalette(stage, night);
    const { scrollYProgress } = useScroll({
        target: storyRef,
        offset: ['start start', 'end end'],
    });
    const skyY = useTransform(scrollYProgress, (value) => value * 28);
    const farY = useTransform(scrollYProgress, (value) => value * 56);
    const midY = useTransform(scrollYProgress, (value) => value * 88);
    const houseY = useTransform(scrollYProgress, (value) => 16 - value * 28);
    const foreY = useTransform(scrollYProgress, (value) => 30 - value * 78);
    const drift = motionEnabled
        ? {
              sky: { y: skyY },
              far: { y: farY },
              mid: { y: midY },
              house: { y: houseY },
              fore: { y: foreY },
          }
        : {
              sky: undefined,
              far: undefined,
              mid: undefined,
              house: undefined,
              fore: undefined,
          };

    return (
        <div
            className={cn('relative h-full w-full overflow-hidden', className)}
            aria-hidden="true"
        >
            <motion.div
                style={drift.sky}
                className="absolute -inset-x-[4%] -top-[8%] h-[120%]"
            >
                <SkyLayer palette={palette} />
            </motion.div>
            <motion.div
                style={drift.far}
                className="absolute -inset-x-[4%] -top-[6%] hidden h-[118%] lg:block"
            >
                <FarLayer palette={palette} />
            </motion.div>
            <motion.div
                style={drift.mid}
                className="absolute -inset-x-[4%] -top-[4%] hidden h-[116%] lg:block"
            >
                <MidLayer />
            </motion.div>
            <motion.div
                style={drift.house}
                className="absolute -inset-x-[2%] -top-[2%] h-[108%]"
            >
                <HouseLayer
                    palette={palette}
                    stage={stage}
                    decision={decision}
                    candidate={candidate}
                    storyMotion={storyMotion}
                />
            </motion.div>
            <motion.div
                style={drift.fore}
                className="absolute -inset-x-[2%] top-[2%] h-[112%]"
            >
                <ForeLayer storyMotion={storyMotion} night={palette.night} />
            </motion.div>
            <div className="story-grain absolute inset-0" />
        </div>
    );
}

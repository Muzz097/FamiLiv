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
        top: '#4F92D4',
        mid: '#8FC4EE',
        horizon: '#F6C98A',
        hill: '#1F7A56',
        hillFar: '#1E4E72',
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

function Marker({
    x,
    y,
    letter,
    tone,
    active,
    shape,
    label,
    mono = false,
}: {
    x: number;
    y: number;
    letter: string;
    tone: Tone;
    active: boolean;
    shape: 'person' | 'task';
    label?: string;
    mono?: boolean;
}) {
    const toneStyle = STATUS[tone];
    return (
        <g>
            {active && shape === 'person' && (
                <circle
                    cx={x}
                    cy={y}
                    r={17}
                    fill="none"
                    stroke={toneStyle.thread}
                    strokeWidth={2}
                />
            )}
            {active && shape === 'task' && (
                <rect
                    x={x - 18}
                    y={y - 13}
                    width={36}
                    height={26}
                    rx={4}
                    fill="none"
                    stroke={toneStyle.thread}
                    strokeWidth={2}
                />
            )}
            {shape === 'person' ? (
                <circle
                    cx={x}
                    cy={y}
                    r={10}
                    fill={toneStyle.fill}
                    stroke={INK}
                    strokeWidth={2}
                />
            ) : (
                <rect
                    x={x - 12}
                    y={y - 9}
                    width={24}
                    height={18}
                    rx={3}
                    fill={toneStyle.fill}
                    stroke={INK}
                    strokeWidth={2}
                />
            )}
            <text
                x={x}
                y={y + 4}
                textAnchor="middle"
                fontSize={11}
                fontFamily="Manrope, sans-serif"
                fontWeight={700}
                fill={toneStyle.ink}
            >
                {letter}
            </text>
            {label && <Tag x={x} y={y + 16} label={label} mono={mono} />}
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
                <rect x="700" y="548" width="10" height="90" fill="#6B4A32" />
                <circle cx="705" cy="530" r="40" />
                <circle cx="742" cy="560" r="24" fill="#246248" />
            </g>
            <g stroke={INK} strokeWidth="2" fill="none">
                <line x1="48" y1="600" x2="48" y2="760" />
                <line x1="36" y1="618" x2="70" y2="618" />
                <line x1="760" y1="590" x2="760" y2="770" />
                <line x1="742" y1="612" x2="778" y2="612" />
                <path d="M48 618 Q 220 560, 400 600 T 760 612" />
                <path d="M48 640 Q 200 690, 400 640 T 760 650" />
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
                <path
                    d="M214 430 L400 236 L586 430 L552 430 L400 286 L248 430 Z"
                    fill="#C44832"
                    strokeWidth="2.6"
                />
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
                <path d="M313 456 V508 M274 482 H352" strokeWidth="1.6" />
                <rect
                    x="468"
                    y="452"
                    width="62"
                    height="48"
                    fill={palette.window}
                    strokeWidth="2"
                />
                <path d="M499 452 V500 M468 476 H530" strokeWidth="1.6" />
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
                <path
                    d="M368 570 H432 V688 H368 Z"
                    fill={palette.yard}
                    strokeWidth="2.2"
                />
                <path d="M368 570 L400 688" strokeWidth="2" />
            </g>

            <path
                d="M96 700 Q126 642 156 700"
                fill="none"
                stroke={INK}
                strokeWidth="2.5"
            />
            <line
                x1="96"
                y1="700"
                x2="156"
                y2="700"
                stroke={INK}
                strokeWidth="2.5"
            />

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

            <Marker
                x={410}
                y={642}
                letter="R"
                shape="person"
                tone={visual.tones.raka}
                active={visual.active.includes('raka')}
                label={visual.labels.raka}
                mono={visual.mono && visual.labels.raka === '15.00'}
            />
            <Marker
                x={126}
                y={676}
                letter="J"
                shape="task"
                tone={visual.tones.jemput}
                active={visual.active.includes('jemput')}
                label={visual.labels.jemput}
                mono={visual.mono}
            />
            <Marker
                x={332}
                y={522}
                letter="M"
                shape="task"
                tone={visual.tones.dinner}
                active={visual.active.includes('dinner')}
                label={visual.labels.dinner}
                mono={visual.mono}
            />
            <Marker
                x={508}
                y={512}
                letter="D"
                shape="person"
                tone={visual.tones.dina}
                active={visual.active.includes('dina')}
                label={visual.labels.dina}
            />
            <Marker
                x={674}
                y={608}
                letter="T"
                shape="person"
                tone={visual.tones.tanti}
                active={visual.active.includes('tanti')}
                label={visual.labels.tanti}
            />
        </svg>
    );
}

function ForeLayer({ storyMotion }: { storyMotion: StoryMotion }) {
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
            <line
                x1="70"
                y1="742"
                x2="236"
                y2="726"
                stroke={INK}
                strokeWidth="2"
            />
            <g stroke={INK} strokeWidth="1.7">
                <rect x="96" y="734" width="26" height="32" fill={PAPER} />
                <rect x="134" y="726" width="24" height="30" fill="#BDE8D5" />
                <rect x="170" y="724" width="22" height="28" fill="#E8A16C" />
            </g>
            {Array.from({ length: 16 }).map((_, index) => (
                <rect
                    key={index}
                    x={36 + index * 46}
                    y={786}
                    width={16}
                    height={70}
                    fill={PAPER}
                    stroke={INK}
                    strokeWidth={1.8}
                />
            ))}
            <line
                x1="24"
                y1="808"
                x2="776"
                y2="808"
                stroke={INK}
                strokeWidth="3"
            />
            <motion.g style={{ opacity }}>
                {Array.from({ length: 6 }).map((_, index) => (
                    <rect
                        key={`left-${index}`}
                        x={28}
                        y={500 + index * 42}
                        width={14}
                        height={34}
                        fill={PAPER}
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
                        fill={PAPER}
                        stroke={INK}
                        strokeWidth={1.6}
                    />
                ))}
                <rect
                    x="338"
                    y="736"
                    width="124"
                    height="92"
                    fill={PAPER}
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
        </svg>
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
                <ForeLayer storyMotion={storyMotion} />
            </motion.div>
            <div className="story-grain absolute inset-0" />
        </div>
    );
}

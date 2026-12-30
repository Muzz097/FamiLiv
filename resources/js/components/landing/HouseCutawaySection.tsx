import { cn } from '@/lib/utils';
import { motion, useScroll, useTransform } from 'motion/react';
import { useRef, useState } from 'react';

type RoomId =
    'living' | 'terrace' | 'corridor' | 'kitchen' | 'door' | 'storage';

type RoomSpec = {
    id: RoomId;
    room: string;
    feature: string;
    summary: string;
    example: string;
    implemented: boolean;
    code: string;
};

const ROOMS: Record<RoomId, RoomSpec> = {
    living: {
        id: 'living',
        room: 'Ruang Tamu',
        feature: 'Tanggung Jawab',
        summary:
            'Papan dinding menunjukkan siapa mengerjakan apa agar tidak lagi hanya tersimpan di kepala satu orang.',
        example:
            'Contoh ilustratif: Jemput sekolah (Raka), Belanja dapur (Dina), Siram tanaman (Tanti).',
        implemented: true,
        code: '01 · RUANG UTAMA',
    },
    terrace: {
        id: 'terrace',
        room: 'Teras',
        feature: 'Ketersediaan',
        summary:
            'Jam teras menandai siapa tersedia kapan — cukup jendela waktu, tanpa perlu alasan medis atau cerita pribadi.',
        example:
            'Contoh ilustratif: Raka tidak tersedia mulai 15.00. Dina tersedia 16.30–18.00.',
        implemented: true,
        code: '02 · TERAS DEPAN',
    },
    corridor: {
        id: 'corridor',
        room: 'Lorong',
        feature: 'Ripple Map',
        summary:
            'Benang penghubung memperlihatkan tanggung jawab mana yang ikut terdampak lewat relasi yang dikonfirmasi keluarga.',
        example:
            'Contoh ilustratif: Raka lembur → Jemput sekolah 16.45 → Makan malam 18.15.',
        implemented: true,
        code: '03 · JALUR HUBUNG',
    },
    kitchen: {
        id: 'kitchen',
        room: 'Dapur',
        feature: 'Plan B Simulator',
        summary:
            'Rute alternatif membandingkan opsi pengganti lengkap dengan alasan kelayakan dan batasannya.',
        example:
            'Contoh ilustratif: Dina layak tanpa irisan jadwal; Tanti bersyarat selisih 5 menit.',
        implemented: false,
        code: '04 · DAPUR',
    },
    door: {
        id: 'door',
        room: 'Pintu Utama',
        feature: 'Smart Handover',
        summary:
            'Kunci rumah hanya berpindah tangan setelah penerima menyetujui pengalihan bersama konteksnya.',
        example:
            'Contoh ilustratif: Jika penerima menolak, tanggung jawab tetap milik pemilik awal.',
        implemented: false,
        code: '05 · AMBANG PINTU',
    },
    storage: {
        id: 'storage',
        room: 'Ruang Simpan',
        feature: 'RATA Engine',
        summary:
            'Timbangan membantu melihat keseimbangan waktu, upaya, perencanaan, dan koordinasi sebagai bahan diskusi.',
        example:
            'Contoh ilustratif: Perkiraan beban bukan peringkat anggota, melainkan alat obrolan keluarga.',
        implemented: false,
        code: '06 · RUANG SIMPAN',
    },
};

const MOBILE_ORDER: RoomId[] = [
    'living',
    'terrace',
    'corridor',
    'kitchen',
    'door',
    'storage',
];

function RoomObject({ id, dark }: { id: RoomId; dark: boolean }) {
    const stroke = dark ? '#E8EFF5' : '#102B46';
    const paper = dark ? '#102840' : '#F4F2EB';
    const mint = '#BDE8D5';
    const forest = '#16785F';
    const warm = '#E8A16C';
    const blue = '#3478D4';
    const coral = '#C4472E';

    switch (id) {
        case 'living':
            // Wall board with pinned responsibility slips
            return (
                <svg
                    viewBox="0 0 120 74"
                    className="h-16 w-auto"
                    aria-hidden="true"
                >
                    <rect
                        x="10"
                        y="10"
                        width="100"
                        height="54"
                        rx="3"
                        fill={paper}
                        stroke={stroke}
                        strokeWidth="2"
                    />
                    <rect
                        x="18"
                        y="20"
                        width="24"
                        height="32"
                        rx="1.5"
                        fill={mint}
                        stroke={stroke}
                        strokeWidth="1.4"
                    />
                    <circle cx="30" cy="24" r="2.2" fill={forest} />
                    <line
                        x1="22"
                        y1="32"
                        x2="38"
                        y2="32"
                        stroke={stroke}
                        strokeWidth="1.4"
                    />
                    <line
                        x1="22"
                        y1="39"
                        x2="34"
                        y2="39"
                        stroke={stroke}
                        strokeWidth="1.4"
                    />

                    <rect
                        x="48"
                        y="22"
                        width="24"
                        height="26"
                        rx="1.5"
                        fill="#FDE7D4"
                        stroke={stroke}
                        strokeWidth="1.4"
                    />
                    <circle cx="60" cy="26" r="2.2" fill={coral} />
                    <line
                        x1="52"
                        y1="34"
                        x2="68"
                        y2="34"
                        stroke={stroke}
                        strokeWidth="1.4"
                    />

                    <rect
                        x="78"
                        y="19"
                        width="24"
                        height="34"
                        rx="1.5"
                        fill="#DFECFC"
                        stroke={stroke}
                        strokeWidth="1.4"
                    />
                    <circle cx="90" cy="23" r="2.2" fill={blue} />
                    <line
                        x1="82"
                        y1="32"
                        x2="98"
                        y2="32"
                        stroke={stroke}
                        strokeWidth="1.4"
                    />
                    <line
                        x1="82"
                        y1="39"
                        x2="94"
                        y2="39"
                        stroke={stroke}
                        strokeWidth="1.4"
                    />
                </svg>
            );
        case 'terrace':
            // Porch clock showing available window arc
            return (
                <svg
                    viewBox="0 0 92 74"
                    className="h-16 w-auto"
                    aria-hidden="true"
                >
                    <circle
                        cx="46"
                        cy="38"
                        r="26"
                        fill={paper}
                        stroke={stroke}
                        strokeWidth="2"
                    />
                    {/* Green available window arc 15:00-18:00 */}
                    <path
                        d="M 46 38 L 69 38 A 23 23 0 0 1 46 61 Z"
                        fill={mint}
                        stroke="none"
                        opacity="0.9"
                    />
                    {/* Unavailable terracotta wedge */}
                    <path
                        d="M 46 38 L 46 15 A 23 23 0 0 1 66 26 Z"
                        fill={warm}
                        stroke="none"
                        opacity="0.7"
                    />
                    <circle
                        cx="46"
                        cy="38"
                        r="26"
                        fill="none"
                        stroke={stroke}
                        strokeWidth="2"
                    />
                    <line
                        x1="46"
                        y1="14"
                        x2="46"
                        y2="18"
                        stroke={stroke}
                        strokeWidth="2"
                    />
                    <line
                        x1="46"
                        y1="58"
                        x2="46"
                        y2="62"
                        stroke={stroke}
                        strokeWidth="2"
                    />
                    <line
                        x1="22"
                        y1="38"
                        x2="26"
                        y2="38"
                        stroke={stroke}
                        strokeWidth="2"
                    />
                    <line
                        x1="66"
                        y1="38"
                        x2="70"
                        y2="38"
                        stroke={stroke}
                        strokeWidth="2"
                    />
                    <line
                        x1="46"
                        y1="38"
                        x2="46"
                        y2="24"
                        stroke={stroke}
                        strokeWidth="2.4"
                        strokeLinecap="round"
                    />
                    <line
                        x1="46"
                        y1="38"
                        x2="58"
                        y2="46"
                        stroke={forest}
                        strokeWidth="2.2"
                        strokeLinecap="round"
                    />
                    <circle cx="46" cy="38" r="2.8" fill={stroke} />
                </svg>
            );
        case 'corridor':
            // Corridor threads linking confirmed dependency nodes
            return (
                <svg
                    viewBox="0 0 220 52"
                    className="h-12 w-full max-w-[230px]"
                    aria-hidden="true"
                >
                    <path
                        d="M 24 26 C 60 8, 86 44, 112 26 C 138 8, 162 44, 196 26"
                        fill="none"
                        stroke={coral}
                        strokeWidth="2.5"
                        strokeLinecap="round"
                    />
                    <path
                        d="M 24 26 L 196 26"
                        fill="none"
                        stroke={stroke}
                        strokeWidth="1.2"
                        strokeDasharray="4 4"
                        opacity="0.4"
                    />
                    <circle
                        cx="24"
                        cy="26"
                        r="8"
                        fill={coral}
                        stroke={stroke}
                        strokeWidth="1.8"
                    />
                    <rect
                        x="102"
                        y="16"
                        width="20"
                        height="20"
                        rx="3"
                        fill={warm}
                        stroke={stroke}
                        strokeWidth="1.8"
                    />
                    <rect
                        x="186"
                        y="16"
                        width="20"
                        height="20"
                        rx="3"
                        fill={mint}
                        stroke={stroke}
                        strokeWidth="1.8"
                    />
                </svg>
            );
        case 'kitchen':
            // Branching alternative routes
            return (
                <svg
                    viewBox="0 0 116 74"
                    className="h-16 w-auto"
                    aria-hidden="true"
                >
                    <path
                        d="M 18 37 H 42 C 58 37, 62 18, 82 18 H 96"
                        fill="none"
                        stroke={forest}
                        strokeWidth="2.4"
                        strokeLinecap="round"
                    />
                    <path
                        d="M 42 37 C 58 37, 62 56, 82 56 H 96"
                        fill="none"
                        stroke="#C49214"
                        strokeWidth="2.2"
                        strokeDasharray="5 4"
                        strokeLinecap="round"
                    />
                    <circle
                        cx="18"
                        cy="37"
                        r="7"
                        fill={paper}
                        stroke={stroke}
                        strokeWidth="2"
                    />
                    <circle
                        cx="96"
                        cy="18"
                        r="7"
                        fill={mint}
                        stroke={stroke}
                        strokeWidth="2"
                    />
                    <circle
                        cx="96"
                        cy="56"
                        r="7"
                        fill="#FCE9B8"
                        stroke={stroke}
                        strokeWidth="2"
                    />
                    <circle cx="42" cy="37" r="3" fill={stroke} />
                </svg>
            );
        case 'door':
            // House key resting beside consent check ring
            return (
                <svg
                    viewBox="0 0 116 70"
                    className="h-14 w-auto"
                    aria-hidden="true"
                >
                    <circle
                        cx="32"
                        cy="35"
                        r="14"
                        fill={warm}
                        stroke={stroke}
                        strokeWidth="2"
                    />
                    <circle
                        cx="32"
                        cy="35"
                        r="5.5"
                        fill={paper}
                        stroke={stroke}
                        strokeWidth="1.8"
                    />
                    <path
                        d="M 46 35 H 92 V 45 H 84 V 39 H 76 V 45 H 68 V 35"
                        fill={warm}
                        stroke={stroke}
                        strokeWidth="2"
                        strokeLinejoin="round"
                    />
                    <circle
                        cx="95"
                        cy="19"
                        r="9"
                        fill={mint}
                        stroke={stroke}
                        strokeWidth="1.6"
                    />
                    <path
                        d="M 91 19 L 94 22 L 99.5 16"
                        fill="none"
                        stroke={forest}
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            );
        case 'storage':
            // Balance scale representing 4 dimensions of RATA
            return (
                <svg
                    viewBox="0 0 120 72"
                    className="h-14 w-auto"
                    aria-hidden="true"
                >
                    <line
                        x1="60"
                        y1="14"
                        x2="60"
                        y2="58"
                        stroke={stroke}
                        strokeWidth="2.4"
                    />
                    <rect
                        x="42"
                        y="58"
                        width="36"
                        height="6"
                        rx="2"
                        fill={stroke}
                    />
                    <line
                        x1="22"
                        y1="26"
                        x2="98"
                        y2="20"
                        stroke={stroke}
                        strokeWidth="2.4"
                        strokeLinecap="round"
                    />
                    <circle
                        cx="60"
                        cy="23"
                        r="4"
                        fill={paper}
                        stroke={stroke}
                        strokeWidth="2"
                    />
                    {/* Left pan */}
                    <path
                        d="M 22 26 L 12 44 M 22 26 L 32 44"
                        stroke={stroke}
                        strokeWidth="1.4"
                    />
                    <path
                        d="M 10 44 H 34 C 32 51, 12 51, 10 44 Z"
                        fill={mint}
                        stroke={stroke}
                        strokeWidth="1.6"
                    />
                    {/* Right pan */}
                    <path
                        d="M 98 20 L 88 38 M 98 20 L 108 38"
                        stroke={stroke}
                        strokeWidth="1.4"
                    />
                    <path
                        d="M 86 38 H 110 C 108 45, 88 45, 86 38 Z"
                        fill="#DFECFC"
                        stroke={stroke}
                        strokeWidth="1.6"
                    />
                </svg>
            );
    }
}

function StatusBadge({
    implemented,
    dark,
}: {
    implemented: boolean;
    dark: boolean;
}) {
    if (implemented) {
        return (
            <span
                className={cn(
                    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide',
                    dark
                        ? 'bg-[#16785F]/25 text-[#BDE8D5]'
                        : 'bg-[#E2F3EC] text-[#115E4A]',
                )}
            >
                <span
                    className={cn(
                        'size-1.5 rounded-full',
                        dark ? 'bg-[#BDE8D5]' : 'bg-[#16785F]',
                    )}
                    aria-hidden="true"
                />
                Sudah tersedia
            </span>
        );
    }
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full border border-dashed px-2.5 py-0.5 text-[11px] font-semibold tracking-wide',
                dark
                    ? 'border-[#E8A16C]/60 bg-[#E8A16C]/10 text-[#F7CBA8]'
                    : 'border-[#A65F1F]/50 bg-[#FBEBDC]/80 text-[#8A4D16]',
            )}
        >
            Sedang dikembangkan
        </span>
    );
}

function RoomCell({
    spec,
    dark,
    selected,
    onSelect,
    horizontal = false,
}: {
    spec: RoomSpec;
    dark: boolean;
    selected: boolean;
    onSelect: (id: RoomId) => void;
    horizontal?: boolean;
}) {
    const ink = dark ? 'text-[#F4F2EB]' : 'text-[#102B46]';
    const muted = dark ? 'text-[#BDD0E2]' : 'text-[#40566b]';
    const faint = dark ? 'text-[#89A5C2]' : 'text-[#5f7285]';

    return (
        <button
            type="button"
            onClick={() => onSelect(spec.id)}
            aria-pressed={selected}
            className={cn(
                'group relative flex h-full w-full cursor-pointer flex-col text-left transition-colors focus-visible:z-10',
                horizontal
                    ? 'justify-between gap-4 p-5 sm:flex-row sm:items-center sm:px-7 sm:py-5'
                    : 'justify-between gap-4 p-5 sm:p-6',
                spec.implemented
                    ? dark
                        ? 'border-2 border-solid border-[#F4F2EB]/30 bg-[#0F2740]/90 hover:bg-[#143252]'
                        : 'border-2 border-solid border-[#102B46]/70 bg-[#FFFDF8] hover:bg-white'
                    : dark
                      ? 'border-2 border-dashed border-[#E8A16C]/55 bg-[#0C2136]/75 hover:bg-[#122D49]/85'
                      : 'border-2 border-dashed border-[#102B46]/45 bg-[#F4F2EB]/85 hover:bg-[#FFFDF8]/90',
                selected &&
                    (dark
                        ? 'ring-2 ring-[#BDE8D5]/70 ring-inset'
                        : 'ring-2 ring-[#3478D4]/60 ring-inset'),
            )}
        >
            <div className={cn(horizontal ? 'max-w-md' : 'w-full')}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                        className={cn(
                            'font-mono text-[10px] font-medium tracking-wider',
                            faint,
                        )}
                    >
                        {spec.code}
                    </span>
                    <StatusBadge implemented={spec.implemented} dark={dark} />
                </div>

                <div className="mt-3">
                    <p
                        className={cn(
                            'text-xs font-semibold tracking-wide uppercase',
                            spec.implemented
                                ? dark
                                    ? 'text-[#BDE8D5]'
                                    : 'text-[#16785F]'
                                : dark
                                  ? 'text-[#F2C39A]'
                                  : 'text-[#A65F1F]',
                        )}
                    >
                        {spec.room}
                    </p>
                    <h3
                        className={cn(
                            'font-display mt-0.5 text-2xl leading-tight font-semibold',
                            ink,
                        )}
                    >
                        {spec.feature}
                    </h3>
                    <p className={cn('mt-2 text-sm leading-relaxed', muted)}>
                        {spec.summary}
                    </p>
                </div>
            </div>

            <div
                className={cn(
                    'flex shrink-0 items-center',
                    horizontal
                        ? 'justify-start sm:justify-end'
                        : 'mt-auto border-t pt-4',
                    !horizontal &&
                        (dark ? 'border-[#F4F2EB]/10' : 'border-[#102B46]/10'),
                )}
            >
                <RoomObject id={spec.id} dark={dark} />
            </div>
        </button>
    );
}

export default function HouseCutawaySection({
    dark,
    motionEnabled,
}: {
    dark: boolean;
    motionEnabled: boolean;
}) {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const [activeRoom, setActiveRoom] = useState<RoomId>('living');

    const { scrollYProgress } = useScroll({
        target: scrollContainerRef,
        offset: ['start end', 'center center'],
    });

    // Architectural roof lifts upward and front walls open smoothly as user scrolls into the floor plan
    const roofY = useTransform(scrollYProgress, [0.1, 0.72], [0, -34]);
    const leftWallX = useTransform(
        scrollYProgress,
        [0.18, 0.78],
        ['0%', '-102%'],
    );
    const rightWallX = useTransform(
        scrollYProgress,
        [0.18, 0.78],
        ['0%', '102%'],
    );
    const facadeOpacity = useTransform(scrollYProgress, [0.55, 0.85], [1, 0]);
    const planScale = useTransform(scrollYProgress, [0.12, 0.76], [0.95, 1]);

    const ink = dark ? 'text-[#F4F2EB]' : 'text-[#102B46]';
    const muted = dark ? 'text-[#BDD0E2]' : 'text-[#40566b]';
    const activeSpec = ROOMS[activeRoom];

    return (
        <section
            id="fitur-rumah"
            className={cn(
                'relative z-20 scroll-mt-20 border-y transition-colors duration-500',
                dark
                    ? 'border-[#F4F2EB]/10 bg-[#0A1D31] text-[#F4F2EB]'
                    : 'border-[#102B46]/12 bg-[#F4F2EB] text-[#102B46]',
            )}
        >
            <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
                {/* Editorial Section Header */}
                <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                    <div className="max-w-2xl">
                        <p
                            className={cn(
                                'font-mono text-xs font-semibold tracking-widest uppercase',
                                dark ? 'text-[#BDE8D5]' : 'text-[#16785F]',
                            )}
                        >
                            Rumah Dibuka · Denah Fitur
                        </p>
                        <h2
                            className={cn(
                                'font-display mt-3 text-3xl leading-[1.08] font-semibold text-balance sm:text-5xl',
                                ink,
                            )}
                        >
                            Buka dinding depan rumah untuk melihat cara FamiLiv
                            bekerja.
                        </h2>
                        <p
                            className={cn(
                                'mt-4 max-w-xl text-base leading-relaxed',
                                muted,
                            )}
                        >
                            Setiap ruang mewakili satu bagian dari ketahanan
                            rumah tangga. Garis tegas sudah dapat digunakan hari
                            ini; garis putus-putus sedang kami kembangkan.
                        </p>
                    </div>

                    {/* Honest legend */}
                    <div
                        className={cn(
                            'flex flex-wrap items-center gap-4 text-xs font-semibold',
                            muted,
                        )}
                    >
                        <span className="inline-flex items-center gap-2">
                            <span
                                className={cn(
                                    'inline-block h-3.5 w-6 border-2 border-solid',
                                    dark
                                        ? 'border-[#F4F2EB]/55 bg-[#0F2740]'
                                        : 'border-[#102B46]/70 bg-[#FFFDF8]',
                                )}
                                aria-hidden="true"
                            />
                            Sudah tersedia (3)
                        </span>
                        <span className="inline-flex items-center gap-2">
                            <span
                                className={cn(
                                    'inline-block h-3.5 w-6 border-2 border-dashed',
                                    dark
                                        ? 'border-[#E8A16C]/70 bg-[#0C2136]'
                                        : 'border-[#102B46]/45 bg-[#F4F2EB]',
                                )}
                                aria-hidden="true"
                            />
                            Sedang dikembangkan (3)
                        </span>
                    </div>
                </div>

                {/* Desktop Architectural Cutaway / Unfolding Floor Plan */}
                <div ref={scrollContainerRef} className="mt-14 hidden lg:block">
                    {/* Roof truss crown lifts slightly as the facade opens */}
                    <motion.div
                        style={motionEnabled ? { y: roofY } : undefined}
                        className="relative mx-auto -mb-1 w-full"
                        aria-hidden="true"
                    >
                        <svg
                            viewBox="0 0 1000 106"
                            className="block h-auto w-full"
                            preserveAspectRatio="none"
                        >
                            <path
                                d="M 10 104 L 500 8 L 990 104 Z"
                                fill={dark ? '#8E3B32' : '#C44832'}
                                stroke={dark ? '#E8EFF5' : '#102B46'}
                                strokeWidth="3"
                                strokeLinejoin="round"
                            />
                            <path
                                d="M 90 104 L 500 24 L 910 104"
                                fill="none"
                                stroke={dark ? '#E8EFF5' : '#102B46'}
                                strokeWidth="1.5"
                                strokeDasharray="8 6"
                                opacity="0.55"
                            />
                            <circle
                                cx="500"
                                cy="64"
                                r="18"
                                fill={dark ? '#102840' : '#F4F2EB'}
                                stroke={dark ? '#E8EFF5' : '#102B46'}
                                strokeWidth="2.4"
                            />
                            <path
                                d="M 500 46 V 82 M 482 64 H 518"
                                stroke={dark ? '#E8EFF5' : '#102B46'}
                                strokeWidth="1.6"
                            />
                        </svg>
                    </motion.div>

                    {/* Architectural frame with sliding facade panels */}
                    <div
                        className={cn(
                            'relative overflow-hidden border-2 p-4',
                            dark
                                ? 'border-[#F4F2EB]/30 bg-[#081728]'
                                : 'border-[#102B46]/70 bg-[#EAE5D8]',
                        )}
                    >
                        <motion.div
                            style={
                                motionEnabled ? { scale: planScale } : undefined
                            }
                            className="relative"
                        >
                            {/* Row 1: Asymmetric 3 rooms (Terrace | Living Room | Kitchen) */}
                            <div className="grid grid-cols-[1fr_1.35fr_1.05fr] gap-3">
                                <RoomCell
                                    spec={ROOMS.terrace}
                                    dark={dark}
                                    selected={activeRoom === 'terrace'}
                                    onSelect={setActiveRoom}
                                />
                                <RoomCell
                                    spec={ROOMS.living}
                                    dark={dark}
                                    selected={activeRoom === 'living'}
                                    onSelect={setActiveRoom}
                                />
                                <RoomCell
                                    spec={ROOMS.kitchen}
                                    dark={dark}
                                    selected={activeRoom === 'kitchen'}
                                    onSelect={setActiveRoom}
                                />
                            </div>

                            {/* Architectural vertical connectors into the central Ripple corridor */}
                            <div
                                className="grid h-4 grid-cols-[1fr_1.35fr_1.05fr] px-8"
                                aria-hidden="true"
                            >
                                <div className="flex justify-center">
                                    <span
                                        className={cn(
                                            'h-full w-0.5',
                                            dark
                                                ? 'bg-[#BDE8D5]/55'
                                                : 'bg-[#16785F]/70',
                                        )}
                                    />
                                </div>
                                <div className="flex justify-center">
                                    <span
                                        className={cn(
                                            'h-full w-0.5',
                                            dark
                                                ? 'bg-[#C4472E]'
                                                : 'bg-[#C4472E]',
                                        )}
                                    />
                                </div>
                                <div className="flex justify-center">
                                    <span
                                        className={cn(
                                            'h-full w-0.5 border-l-2 border-dashed',
                                            dark
                                                ? 'border-[#E8A16C]/70'
                                                : 'border-[#A65F1F]/65',
                                        )}
                                    />
                                </div>
                            </div>

                            {/* Row 2: Wide central horizontal corridor — Ripple Map */}
                            <RoomCell
                                spec={ROOMS.corridor}
                                dark={dark}
                                selected={activeRoom === 'corridor'}
                                onSelect={setActiveRoom}
                                horizontal
                            />

                            {/* Connectors downward from corridor to Entry Door & Storage */}
                            <div
                                className="grid h-4 grid-cols-[1.2fr_1fr] px-16"
                                aria-hidden="true"
                            >
                                <div className="flex justify-center">
                                    <span
                                        className={cn(
                                            'h-full w-0.5 border-l-2 border-dashed',
                                            dark
                                                ? 'border-[#E8A16C]/70'
                                                : 'border-[#A65F1F]/65',
                                        )}
                                    />
                                </div>
                                <div className="flex justify-center">
                                    <span
                                        className={cn(
                                            'h-full w-0.5 border-l-2 border-dashed',
                                            dark
                                                ? 'border-[#E8A16C]/70'
                                                : 'border-[#A65F1F]/65',
                                        )}
                                    />
                                </div>
                            </div>

                            {/* Row 3: Asymmetric 2 rooms (Front Door | Storage Room) */}
                            <div className="grid grid-cols-[1.2fr_1fr] gap-3">
                                <RoomCell
                                    spec={ROOMS.door}
                                    dark={dark}
                                    selected={activeRoom === 'door'}
                                    onSelect={setActiveRoom}
                                />
                                <RoomCell
                                    spec={ROOMS.storage}
                                    dark={dark}
                                    selected={activeRoom === 'storage'}
                                    onSelect={setActiveRoom}
                                />
                            </div>
                        </motion.div>

                        {/* Sliding front wall shutters (open cleanly on scroll; skipped for reduced motion) */}
                        {motionEnabled && (
                            <motion.div
                                style={{ opacity: facadeOpacity }}
                                className="pointer-events-none absolute inset-0 flex overflow-hidden"
                                aria-hidden="true"
                            >
                                <motion.div
                                    style={{ x: leftWallX }}
                                    className={cn(
                                        'flex h-full w-1/2 flex-col items-center justify-center border-r-2',
                                        dark
                                            ? 'border-[#E8EFF5]/30 bg-[#122C46]'
                                            : 'border-[#102B46]/60 bg-[#F7F4EC]',
                                    )}
                                >
                                    <div
                                        className={cn(
                                            'h-28 w-24 border-2',
                                            dark
                                                ? 'border-[#E8EFF5]/40 bg-[#1C3D5E]'
                                                : 'border-[#102B46]/60 bg-[#C5E2F8]',
                                        )}
                                    />
                                </motion.div>
                                <motion.div
                                    style={{ x: rightWallX }}
                                    className={cn(
                                        'flex h-full w-1/2 flex-col items-center justify-center border-l-2',
                                        dark
                                            ? 'border-[#E8EFF5]/30 bg-[#122C46]'
                                            : 'border-[#102B46]/60 bg-[#F7F4EC]',
                                    )}
                                >
                                    <div
                                        className={cn(
                                            'h-28 w-24 border-2',
                                            dark
                                                ? 'border-[#E8EFF5]/40 bg-[#1C3D5E]'
                                                : 'border-[#102B46]/60 bg-[#C5E2F8]',
                                        )}
                                    />
                                </motion.div>
                            </motion.div>
                        )}
                    </div>

                    {/* Architect's Title Block — active room illustrative detail */}
                    <div
                        className={cn(
                            'mt-3 flex flex-wrap items-center justify-between gap-4 border px-5 py-3 text-xs',
                            dark
                                ? 'border-[#F4F2EB]/20 bg-[#0F2740]/80 text-[#BDD0E2]'
                                : 'border-[#102B46]/25 bg-[#FFFDF8] text-[#40566b]',
                        )}
                        aria-live="polite"
                    >
                        <p>
                            <span
                                className={cn(
                                    'font-mono font-semibold uppercase',
                                    ink,
                                )}
                            >
                                {activeSpec.room} · {activeSpec.feature}:
                            </span>{' '}
                            {activeSpec.example}
                        </p>
                        <span className="font-mono text-[11px] opacity-80">
                            Data ilustratif · Bukan data rumah tangga Anda
                        </span>
                    </div>
                </div>

                {/* Mobile Vertical Room Stack (no desktop house-folding forced on small screens) */}
                <div className="mt-10 lg:hidden">
                    {/* Compact gable roof cap */}
                    <svg
                        viewBox="0 0 400 44"
                        className="block h-auto w-full"
                        aria-hidden="true"
                    >
                        <path
                            d="M 4 42 L 200 4 L 396 42 Z"
                            fill={dark ? '#8E3B32' : '#C44832'}
                            stroke={dark ? '#E8EFF5' : '#102B46'}
                            strokeWidth="2.5"
                            strokeLinejoin="round"
                        />
                    </svg>

                    <div
                        className={cn(
                            'relative space-y-3 border-2 p-3',
                            dark
                                ? 'border-[#F4F2EB]/25 bg-[#081728]'
                                : 'border-[#102B46]/65 bg-[#EAE5D8]',
                        )}
                    >
                        {MOBILE_ORDER.map((id) => (
                            <RoomCell
                                key={id}
                                spec={ROOMS[id]}
                                dark={dark}
                                selected={activeRoom === id}
                                onSelect={setActiveRoom}
                            />
                        ))}
                    </div>

                    <p
                        className={cn(
                            'mt-3 font-mono text-[11px] leading-relaxed',
                            muted,
                        )}
                    >
                        {activeSpec.example} — Ilustrasi konseptual, bukan data
                        rumah tangga Anda.
                    </p>
                </div>
            </div>
        </section>
    );
}

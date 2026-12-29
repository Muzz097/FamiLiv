import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
    AlertCircle,
    ArrowDown,
    ArrowRight,
    CheckCircle2,
    Clock,
    GitBranch,
    Hand,
    Pause,
    Play,
    RotateCcw,
    ShieldCheck,
    XCircle,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';

type ScenarioStep = 0 | 1 | 2 | 3 | 4 | 5;
type HandoverDecision = 'pending' | 'accepted' | 'rejected';

const STEPS: {
    index: ScenarioStep;
    code: string;
    title: string;
    summary: string;
}[] = [
    {
        index: 0,
        code: '01',
        title: 'Stabil',
        summary: 'Semua tanggung jawab sore memiliki pemilik yang jelas.',
    },
    {
        index: 1,
        code: '02',
        title: 'Berhalangan',
        summary: 'Raka mencatat status tidak tersedia (16.30–20.00).',
    },
    {
        index: 2,
        code: '03',
        title: 'Dampak',
        summary: 'Jalur ketergantungan menyorot tugas langsung dan lanjutan.',
    },
    {
        index: 3,
        code: '04',
        title: 'Plan B',
        summary:
            'Alternatif dibandingkan secara transparan beserta batasannya.',
    },
    {
        index: 4,
        code: '05',
        title: 'Persetujuan',
        summary: 'Usulan pengalihan menunggu keputusan eksplisit penerima.',
    },
    {
        index: 5,
        code: '06',
        title: 'Berlanjut',
        summary:
            'Hasil keputusan tercatat; rumah tangga kembali terkoordinasi.',
    },
];

export default function InteractivePreview() {
    const prefersReducedMotion = useReducedMotion();
    const [step, setStep] = useState<ScenarioStep>(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [decision, setDecision] = useState<HandoverDecision>('pending');
    const [selectedCandidate, setSelectedCandidate] = useState<
        'dina' | 'tanti'
    >('dina');

    useEffect(() => {
        if (!isPlaying || prefersReducedMotion) {
            return;
        }
        // Pause automatically on approval step so human consent stays deliberate
        if (step === 4) {
            setIsPlaying(false);
            return;
        }
        if (step >= 5) {
            setIsPlaying(false);
            return;
        }
        const timer = window.setTimeout(() => {
            setStep((prev) => (prev < 5 ? ((prev + 1) as ScenarioStep) : 5));
        }, 2300);
        return () => window.clearTimeout(timer);
    }, [isPlaying, step, prefersReducedMotion]);

    const handleReset = () => {
        setIsPlaying(false);
        setStep(0);
        setDecision('pending');
        setSelectedCandidate('dina');
    };

    const handleApprove = () => {
        setDecision('accepted');
        setStep(5);
        setIsPlaying(false);
    };

    const handleReject = () => {
        setDecision('rejected');
        setStep(5);
        setIsPlaying(false);
    };

    const recipientName = selectedCandidate === 'dina' ? 'Dina' : 'Tanti';

    const motionProps = prefersReducedMotion
        ? {}
        : {
              initial: { opacity: 0, y: 10 },
              animate: { opacity: 1, y: 0 },
              exit: { opacity: 0, y: -8 },
              transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const },
          };

    return (
        <div className="border-line bg-surface-strong shadow-panel overflow-hidden rounded-[22px] border">
            {/* Explicit illustrative disclaimer header */}
            <div className="border-line bg-paper/75 flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5 sm:px-7">
                <div className="flex flex-wrap items-center gap-2.5">
                    <Badge tone="info">Simulasi ilustratif</Badge>
                    <p className="text-ink-soft text-xs font-medium">
                        Bukan data backend langsung · Skenario contoh: Selasa
                        sore, 16.30–20.00
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    {!prefersReducedMotion && (
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => {
                                if (step >= 5) {
                                    handleReset();
                                    setIsPlaying(true);
                                } else {
                                    setIsPlaying((prev) => !prev);
                                }
                            }}
                        >
                            {isPlaying ? (
                                <>
                                    <Pause
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                    Jeda
                                </>
                            ) : (
                                <>
                                    <Play
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                    Putar
                                </>
                            )}
                        </Button>
                    )}
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleReset}
                        aria-label="Ulangi simulasi dari awal"
                    >
                        <RotateCcw className="size-3.5" aria-hidden="true" />
                        Ulangi
                    </Button>
                </div>
            </div>

            {/* Stepper navigation */}
            <div className="border-line overflow-x-auto border-b px-5 py-3 sm:px-7">
                <ol
                    className="grid min-w-[600px] grid-cols-6 gap-2 sm:min-w-0"
                    aria-label="Tahapan simulasi kontinuitas"
                >
                    {STEPS.map((item) => {
                        const isActive = step === item.index;
                        const isCompleted = step > item.index;
                        return (
                            <li key={item.code}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsPlaying(false);
                                        setStep(item.index);
                                    }}
                                    aria-current={isActive ? 'step' : undefined}
                                    className={cn(
                                        'flex w-full flex-col items-start rounded-xl border px-3 py-2 text-left transition-colors',
                                        isActive
                                            ? 'border-midnight bg-midnight text-paper'
                                            : isCompleted
                                              ? 'border-forest/30 bg-success-soft/60 text-ink hover:bg-success-soft'
                                              : 'border-line bg-surface text-ink-soft hover:bg-paper',
                                    )}
                                >
                                    <span
                                        className={cn(
                                            'font-mono text-[10px] font-semibold',
                                            isActive
                                                ? 'text-mint'
                                                : isCompleted
                                                  ? 'text-forest'
                                                  : 'text-ink-muted',
                                        )}
                                    >
                                        {item.code}
                                    </span>
                                    <span className="mt-0.5 text-xs font-semibold">
                                        {item.title}
                                    </span>
                                </button>
                            </li>
                        );
                    })}
                </ol>
            </div>

            {/* Main interactive body */}
            <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-8">
                {/* Left column: readable vertical responsibility network */}
                <div
                    className="border-line bg-paper/50 flex flex-col gap-3 rounded-[18px] border p-4 sm:p-5"
                    aria-label="Visualisasi vertikal jaringan tanggung jawab"
                >
                    <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase">
                        Jaringan Ketergantungan Terkonfirmasi
                    </p>

                    {/* Trigger / Member node */}
                    <div
                        className={cn(
                            'rounded-2xl border p-4 transition-colors duration-300',
                            step >= 1 && step <= 4
                                ? 'border-terracotta/50 bg-terracotta-soft'
                                : step === 5 && decision === 'accepted'
                                  ? 'border-line bg-surface'
                                  : 'border-forest/30 bg-surface',
                        )}
                    >
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <span
                                    className={cn(
                                        'flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                                        step >= 1 && step <= 4
                                            ? 'bg-terracotta text-white'
                                            : 'bg-midnight text-paper',
                                    )}
                                >
                                    RK
                                </span>
                                <div>
                                    <p className="text-ink text-sm font-semibold">
                                        Raka
                                    </p>
                                    <p className="text-ink-soft text-xs">
                                        {step === 0
                                            ? 'Tersedia · Pemilik awal'
                                            : 'Tidak tersedia (16.30–20.00)'}
                                    </p>
                                </div>
                            </div>
                            <Badge
                                tone={
                                    step === 0
                                        ? 'success'
                                        : step === 5 && decision === 'accepted'
                                          ? 'neutral'
                                          : 'warning'
                                }
                            >
                                {step === 0 ? 'Tersedia' : 'Berhalangan'}
                            </Badge>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 pl-5 text-xs">
                        <ArrowDown
                            className={cn(
                                'size-4 shrink-0',
                                step >= 2 && step <= 4
                                    ? 'text-terracotta'
                                    : 'text-ink-muted',
                            )}
                            aria-hidden="true"
                        />
                        <span className="text-ink-muted font-mono text-[11px]">
                            {step >= 2 && step <= 4
                                ? 'dampak langsung'
                                : 'ditugaskan kepada'}
                        </span>
                    </div>

                    {/* Direct responsibility node */}
                    <div
                        className={cn(
                            'rounded-2xl border p-4 transition-colors duration-300',
                            step >= 2 && step <= 4
                                ? 'border-terracotta/55 bg-terracotta-soft/75'
                                : step === 5 && decision === 'accepted'
                                  ? 'border-forest/45 bg-success-soft/75'
                                  : step === 5 && decision === 'rejected'
                                    ? 'border-warm/60 bg-warning-soft'
                                    : 'border-line bg-surface',
                        )}
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <p className="text-ink text-sm font-semibold">
                                    Jemput sekolah
                                </p>
                                <p className="text-ink-soft mt-0.5 flex items-center gap-1.5 text-xs">
                                    <Clock
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                    16.45 · Pemilik:{' '}
                                    <strong className="text-ink">
                                        {step === 5 && decision === 'accepted'
                                            ? recipientName
                                            : 'Raka (belum berubah)'}
                                    </strong>
                                </p>
                            </div>
                            <Badge
                                tone={
                                    step === 0
                                        ? 'success'
                                        : step === 5 && decision === 'accepted'
                                          ? 'success'
                                          : 'warning'
                                }
                            >
                                {step === 0
                                    ? 'Terjadwal'
                                    : step === 5 && decision === 'accepted'
                                      ? `Dialihkan ke ${recipientName}`
                                      : step === 5 && decision === 'rejected'
                                        ? 'Perlu opsi lain'
                                        : 'Perlu perhatian'}
                            </Badge>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 pl-5 text-xs">
                        <GitBranch
                            className={cn(
                                'size-4 shrink-0',
                                step >= 2 && step <= 4
                                    ? 'text-warning'
                                    : 'text-ink-muted',
                            )}
                            aria-hidden="true"
                        />
                        <span className="text-ink-muted font-mono text-[11px]">
                            ketergantungan lanjutan (dikonfirmasi keluarga)
                        </span>
                    </div>

                    {/* Downstream responsibility node */}
                    <div
                        className={cn(
                            'rounded-2xl border p-4 transition-colors duration-300',
                            step >= 2 && step <= 4
                                ? 'border-warm/60 bg-warning-soft/80'
                                : 'border-line bg-surface',
                        )}
                    >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <p className="text-ink text-sm font-semibold">
                                    Siapkan makan malam
                                </p>
                                <p className="text-ink-soft mt-0.5 text-xs">
                                    18.15 · Bergantung pada waktu tiba di rumah
                                </p>
                            </div>
                            <Badge
                                tone={
                                    step >= 2 && step <= 4
                                        ? 'warning'
                                        : step === 5 && decision === 'accepted'
                                          ? 'success'
                                          : 'neutral'
                                }
                            >
                                {step >= 2 && step <= 4
                                    ? 'Berpotensi terdampak'
                                    : step === 5 && decision === 'accepted'
                                      ? 'Terjaga'
                                      : 'Normal'}
                            </Badge>
                        </div>
                    </div>
                </div>

                {/* Right column: state narrative & interactive controls */}
                <div className="flex flex-col justify-between gap-6">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={`${step}-${decision}-${selectedCandidate}`}
                            {...motionProps}
                            className="space-y-4"
                            aria-live="polite"
                        >
                            <div>
                                <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase">
                                    Tahap {STEPS[step].code} dari 06
                                </p>
                                <h3 className="font-display text-ink mt-1 text-2xl font-semibold">
                                    {STEPS[step].title}:{' '}
                                    {step === 0 && 'Rencana berjalan normal'}
                                    {step === 1 &&
                                        'Raka tidak tersedia sore ini'}
                                    {step === 2 &&
                                        'Dua tanggung jawab terdeteksi terdampak'}
                                    {step === 3 &&
                                        'Pilih kandidat alternatif Plan B'}
                                    {step === 4 &&
                                        `Menunggu persetujuan ${recipientName}`}
                                    {step === 5 &&
                                        (decision === 'accepted'
                                            ? `Pengalihan diterima ${recipientName}`
                                            : 'Usulan ditolak — kepemilikan tetap di Raka')}
                                </h3>
                                <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                                    {STEPS[step].summary}
                                </p>
                            </div>

                            {step === 0 && (
                                <div className="border-line bg-paper/55 rounded-2xl border p-4 text-sm">
                                    <p className="text-ink font-semibold">
                                        Prinsip dasar: kejelasan sebelum
                                        gangguan
                                    </p>
                                    <p className="text-ink-soft mt-1 leading-relaxed">
                                        FamiLiv menyimpan siapa pemilik, waktu,
                                        dan hubungan ketergantungan yang
                                        dikonfirmasi keluarga — bukan menebak
                                        sebab-akibat.
                                    </p>
                                </div>
                            )}

                            {step === 1 && (
                                <div className="border-terracotta/35 bg-terracotta-soft/60 rounded-2xl border p-4 text-sm">
                                    <p className="text-ink flex items-center gap-2 font-semibold">
                                        <AlertCircle
                                            className="text-terracotta size-4"
                                            aria-hidden="true"
                                        />
                                        Minimisasi data privasi
                                    </p>
                                    <p className="text-ink-soft mt-1 leading-relaxed">
                                        Raka cukup memilih kategori umum{' '}
                                        <strong>“Tidak tersedia”</strong> tanpa
                                        harus mencatat detail medis atau narasi
                                        pribadi. Kepemilikan tugas{' '}
                                        <strong>belum berubah</strong>.
                                    </p>
                                </div>
                            )}

                            {step === 2 && (
                                <div className="border-warm/45 bg-warning-soft/60 rounded-2xl border p-4 text-sm">
                                    <p className="text-ink font-semibold">
                                        Mengapa makan malam ikut disorot?
                                    </p>
                                    <p className="text-ink-soft mt-1 leading-relaxed">
                                        Karena keluarga sebelumnya mengonfirmasi
                                        bahwa <em>Siapkan makan malam</em>{' '}
                                        bergantung pada <em>Jemput sekolah</em>{' '}
                                        selesai tepat waktu.
                                    </p>
                                </div>
                            )}

                            {step === 3 && (
                                <div className="space-y-2.5">
                                    {[
                                        {
                                            id: 'dina' as const,
                                            name: 'Dina',
                                            status: 'Layak',
                                            tone: 'success' as const,
                                            reason: 'Tersedia pukul 16.30–18.00, belum ada jadwal beririsan.',
                                            limit: 'Beban koordinasi sore akan sedikit meningkat.',
                                        },
                                        {
                                            id: 'tanti' as const,
                                            name: 'Tanti',
                                            status: 'Bersyarat',
                                            tone: 'warning' as const,
                                            reason: 'Memiliki waktu kosong mulai 16.50 (selisih 5 menit).',
                                            limit: 'Perlu konfirmasi apakah keterlambatan 5 menit dapat diterima.',
                                        },
                                    ].map((opt) => {
                                        const chosen =
                                            selectedCandidate === opt.id;
                                        return (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() =>
                                                    setSelectedCandidate(opt.id)
                                                }
                                                aria-pressed={chosen}
                                                className={cn(
                                                    'w-full rounded-2xl border p-4 text-left transition-colors',
                                                    chosen
                                                        ? 'border-editorial bg-primary-soft/55'
                                                        : 'border-line bg-surface hover:bg-paper',
                                                )}
                                            >
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="text-ink text-sm font-semibold">
                                                        {opt.name}
                                                    </span>
                                                    <Badge tone={opt.tone}>
                                                        {opt.status}
                                                    </Badge>
                                                </div>
                                                <p className="text-ink-soft mt-1.5 text-xs leading-relaxed">
                                                    <strong>Alasan:</strong>{' '}
                                                    {opt.reason}
                                                </p>
                                                <p className="text-ink-muted mt-1 text-xs leading-relaxed">
                                                    <strong>Batasan:</strong>{' '}
                                                    {opt.limit}
                                                </p>
                                            </button>
                                        );
                                    })}
                                    <div className="border-line bg-paper/60 rounded-2xl border border-dashed p-3.5 text-xs">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-ink-soft font-semibold">
                                                Budi
                                            </span>
                                            <Badge tone="neutral">
                                                Tidak layak
                                            </Badge>
                                        </div>
                                        <p className="text-ink-muted mt-1">
                                            Sedang berada di luar kota sesuai
                                            jadwal ketersediaan.
                                        </p>
                                    </div>
                                </div>
                            )}

                            {step === 4 && (
                                <div className="border-editorial/35 bg-primary-soft/45 rounded-2xl border p-4 sm:p-5">
                                    <p className="text-ink flex items-center gap-2 text-sm font-semibold">
                                        <Hand
                                            className="text-editorial size-4"
                                            aria-hidden="true"
                                        />
                                        Usulan Smart Handover ke {recipientName}
                                    </p>
                                    <p className="text-ink-soft mt-1.5 text-xs leading-relaxed">
                                        Sistem tidak otomatis memindahkan tugas.
                                        Kepemilikan{' '}
                                        <strong>Jemput sekolah (16.45)</strong>{' '}
                                        hanya berubah jika {recipientName}{' '}
                                        menekan{' '}
                                        <strong>Terima pengalihan</strong>.
                                    </p>
                                    <div className="mt-4 flex flex-wrap gap-2.5">
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="success"
                                            onClick={handleApprove}
                                        >
                                            <CheckCircle2
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                            Terima pengalihan
                                        </Button>
                                        <Button
                                            type="button"
                                            size="sm"
                                            variant="outline"
                                            onClick={handleReject}
                                        >
                                            <XCircle
                                                className="size-4"
                                                aria-hidden="true"
                                            />
                                            Tolak
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {step === 5 && (
                                <div
                                    className={cn(
                                        'rounded-2xl border p-4 text-sm',
                                        decision === 'accepted'
                                            ? 'border-forest/35 bg-success-soft/75'
                                            : 'border-warm/50 bg-warning-soft/70',
                                    )}
                                >
                                    <p className="text-ink flex items-center gap-2 font-semibold">
                                        <ShieldCheck
                                            className={cn(
                                                'size-4',
                                                decision === 'accepted'
                                                    ? 'text-forest'
                                                    : 'text-warning',
                                            )}
                                            aria-hidden="true"
                                        />
                                        {decision === 'accepted'
                                            ? 'Keputusan tercatat dalam riwayat'
                                            : 'Penolakan dihormati tanpa menimpa data'}
                                    </p>
                                    <p className="text-ink-soft mt-1 leading-relaxed">
                                        {decision === 'accepted'
                                            ? `Jemput sekolah kini dimiliki ${recipientName} dan rencana makan malam tetap terjaga.`
                                            : 'Kepemilikan tetap berada pada Raka. Keluarga dapat memilih kandidat lain di Plan B.'}
                                    </p>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>

                    {/* Step navigation controls */}
                    <div className="border-line flex items-center justify-between border-t pt-4">
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={step === 0}
                            onClick={() => {
                                setIsPlaying(false);
                                setStep(
                                    (prev) =>
                                        Math.max(0, prev - 1) as ScenarioStep,
                                );
                            }}
                        >
                            Sebelumnya
                        </Button>
                        <Button
                            type="button"
                            variant={step === 4 ? 'outline' : 'default'}
                            size="sm"
                            disabled={step === 5}
                            onClick={() => {
                                setIsPlaying(false);
                                if (step === 4 && decision === 'pending') {
                                    handleApprove();
                                    return;
                                }
                                setStep(
                                    (prev) =>
                                        Math.min(5, prev + 1) as ScenarioStep,
                                );
                            }}
                        >
                            {step === 3
                                ? `Ajukan ke ${recipientName}`
                                : step === 4
                                  ? 'Terima & lanjutkan'
                                  : 'Langkah berikutnya'}
                            <ArrowRight
                                className="size-3.5"
                                aria-hidden="true"
                            />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}

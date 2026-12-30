import type {
    CandidateId,
    HandoverDecision,
} from '@/components/landing/LivingHouseholdHero';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const CANDIDATES: Array<{
    id: CandidateId;
    name: string;
    status: string;
    reason: string;
    limit: string;
}> = [
    {
        id: 'dina',
        name: 'Dina',
        status: 'Layak',
        reason: 'Tersedia 16.30–18.00 dan tidak ada jadwal yang beririsan.',
        limit: 'Koordinasi sore akan bertambah.',
    },
    {
        id: 'tanti',
        name: 'Tanti',
        status: 'Bersyarat',
        reason: 'Waktu kosong mulai 16.50, selisih lima menit dari jemput.',
        limit: 'Keterlambatan itu perlu disepakati keluarga.',
    },
];

export default function InteractivePreview({
    mode,
    candidate,
    decision,
    onCandidate,
    onAccept,
    onReject,
    onReset,
    dark = false,
}: {
    mode: 'alternatives' | 'consent';
    candidate: CandidateId;
    decision: HandoverDecision;
    onCandidate: (id: CandidateId) => void;
    onAccept: () => void;
    onReject: () => void;
    onReset: () => void;
    dark?: boolean;
}) {
    const recipient = candidate === 'dina' ? 'Dina' : 'Tanti';
    const decided = decision !== 'pending';
    const muted = dark ? 'text-[#BDD0E2]' : 'text-[#40566b]';
    const ink = dark ? 'text-[#F4F2EB]' : 'text-[#102B46]';

    if (mode === 'alternatives') {
        return (
            <div className="mt-6">
                <fieldset disabled={decided}>
                    <legend className={cn('text-sm leading-relaxed', muted)}>
                        Bandingkan dua alternatif. Memilih di sini belum
                        memindahkan tanggung jawab.
                    </legend>
                    <div className="mt-4 grid gap-3">
                        {CANDIDATES.map((option) => {
                            const selected = candidate === option.id;
                            return (
                                <button
                                    key={option.id}
                                    type="button"
                                    aria-pressed={selected}
                                    onClick={() => onCandidate(option.id)}
                                    className={cn(
                                        'cursor-pointer border px-4 py-3 text-left transition-colors',
                                        dark
                                            ? 'border-[#F4F2EB]/15 bg-[#122D49]/75'
                                            : 'border-[#102B46]/15 bg-[#F4F2EB]',
                                        selected
                                            ? 'border-l-4 border-l-[#E3B23C]'
                                            : dark
                                              ? 'hover:bg-[#17385A]'
                                              : 'hover:bg-white',
                                    )}
                                >
                                    <span className="flex items-baseline justify-between gap-3">
                                        <span
                                            className={cn(
                                                'font-display text-xl',
                                                ink,
                                            )}
                                        >
                                            {option.name}
                                        </span>
                                        <span
                                            className={cn(
                                                'text-sm font-semibold',
                                                ink,
                                            )}
                                        >
                                            {option.status}
                                        </span>
                                    </span>
                                    <span
                                        className={cn(
                                            'mt-2 block text-sm leading-relaxed',
                                            muted,
                                        )}
                                    >
                                        {option.reason}
                                    </span>
                                    <span
                                        className={cn(
                                            'mt-1 block text-sm leading-relaxed',
                                            muted,
                                        )}
                                    >
                                        Batasan: {option.limit}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </fieldset>
                <p className={cn('mt-3 text-sm leading-relaxed', muted)}>
                    <span className={cn('font-semibold', ink)}>Budi</span>
                    <span className="font-mono text-xs"> · </span>
                    tidak layak. Ia berada di luar kota pada jendela ini.
                </p>
                {decided && (
                    <p className={cn('mt-3 text-sm', muted)}>
                        Keputusan simulasi sudah tercatat. Ubah dari bagian
                        persetujuan bila ingin mencoba jalur lain.
                    </p>
                )}
            </div>
        );
    }

    return (
        <div className="mt-6" aria-live="polite">
            <p className={cn('text-sm leading-relaxed', muted)}>
                Usulan Smart Handover:{' '}
                <strong className={ink}>Jemput sekolah</strong>
                <span className="font-mono text-xs"> 16.45 </span>
                dari Raka kepada {recipient}. Makan malam
                <span className="font-mono text-xs"> 18.15 </span>
                tetap bergantung pada waktu tiba. Kepemilikan belum berubah
                sebelum ada penerimaan.
            </p>

            {decision === 'pending' ? (
                <div className="mt-5 flex flex-wrap gap-3">
                    <Button
                        type="button"
                        variant="success"
                        size="lg"
                        className="cursor-pointer rounded-full"
                        onClick={onAccept}
                    >
                        Terima
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="lg"
                        className={cn(
                            'cursor-pointer rounded-full',
                            dark &&
                                'border-[#F4F2EB]/30 bg-transparent text-[#F4F2EB] hover:bg-[#F4F2EB]/10',
                        )}
                        onClick={onReject}
                    >
                        Tolak
                    </Button>
                </div>
            ) : (
                <div
                    className={cn(
                        'mt-5 border-l-4 pl-4',
                        dark ? 'border-[#BDE8D5]' : 'border-[#102B46]',
                    )}
                >
                    <p className={cn('font-display text-2xl', ink)}>
                        {decision === 'accepted'
                            ? `${recipient} menerima jemput sekolah.`
                            : `${recipient} menolak. Jemput sekolah tetap milik Raka.`}
                    </p>
                    <p className={cn('mt-2 text-sm leading-relaxed', muted)}>
                        {decision === 'accepted'
                            ? 'Jaringan tersambung kembali. Makan malam mengikuti waktu tiba yang baru. Ini hanya simulasi ilustratif.'
                            : 'Tidak ada pengalihan yang tercatat berhasil. Rumah masih menunggu keputusan lain.'}
                    </p>
                    <Button
                        type="button"
                        variant="ghost"
                        className={cn(
                            'mt-3 cursor-pointer px-0',
                            dark &&
                                'text-[#BDE8D5] hover:bg-transparent hover:text-[#F4F2EB]',
                        )}
                        onClick={onReset}
                    >
                        Coba keputusan lain
                    </Button>
                </div>
            )}
        </div>
    );
}

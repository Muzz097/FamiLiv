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
}: {
    mode: 'alternatives' | 'consent';
    candidate: CandidateId;
    decision: HandoverDecision;
    onCandidate: (id: CandidateId) => void;
    onAccept: () => void;
    onReject: () => void;
    onReset: () => void;
}) {
    const recipient = candidate === 'dina' ? 'Dina' : 'Tanti';
    const decided = decision !== 'pending';

    if (mode === 'alternatives') {
        return (
            <div className="mt-6">
                <fieldset disabled={decided}>
                    <legend className="text-sm leading-relaxed text-[#40566b]">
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
                                        'cursor-pointer border border-[#102B46]/15 bg-[#F4F2EB] px-4 py-3 text-left transition-colors',
                                        selected
                                            ? 'border-l-4 border-l-[#C49214]'
                                            : 'hover:bg-white',
                                    )}
                                >
                                    <span className="flex items-baseline justify-between gap-3">
                                        <span className="font-display text-xl text-[#102B46]">
                                            {option.name}
                                        </span>
                                        <span className="text-sm font-semibold text-[#102B46]">
                                            {option.status}
                                        </span>
                                    </span>
                                    <span className="mt-2 block text-sm leading-relaxed text-[#40566b]">
                                        {option.reason}
                                    </span>
                                    <span className="mt-1 block text-sm leading-relaxed text-[#40566b]">
                                        Batasan: {option.limit}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </fieldset>
                <p className="mt-3 text-sm leading-relaxed text-[#40566b]">
                    <span className="font-semibold text-[#102B46]">Budi</span>
                    <span className="font-mono text-xs"> · </span>
                    tidak layak. Ia berada di luar kota pada jendela ini.
                </p>
                {decided && (
                    <p className="mt-3 text-sm text-[#40566b]">
                        Keputusan simulasi sudah tercatat. Ubah dari bagian
                        persetujuan bila ingin mencoba jalur lain.
                    </p>
                )}
            </div>
        );
    }

    return (
        <div className="mt-6" aria-live="polite">
            <p className="text-sm leading-relaxed text-[#40566b]">
                Usulan Smart Handover:{' '}
                <strong className="text-[#102B46]">Jemput sekolah</strong>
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
                        className="cursor-pointer rounded-full"
                        onClick={onReject}
                    >
                        Tolak
                    </Button>
                </div>
            ) : (
                <div className="mt-5 border-l-4 border-[#102B46] pl-4">
                    <p className="font-display text-2xl text-[#102B46]">
                        {decision === 'accepted'
                            ? `${recipient} menerima jemput sekolah.`
                            : `${recipient} menolak. Jemput sekolah tetap milik Raka.`}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-[#40566b]">
                        {decision === 'accepted'
                            ? 'Jaringan tersambung kembali. Makan malam mengikuti waktu tiba yang baru. Ini hanya simulasi ilustratif.'
                            : 'Tidak ada pengalihan yang tercatat berhasil. Rumah masih menunggu keputusan lain.'}
                    </p>
                    <Button
                        type="button"
                        variant="ghost"
                        className="mt-3 cursor-pointer px-0"
                        onClick={onReset}
                    >
                        Coba keputusan lain
                    </Button>
                </div>
            )}
        </div>
    );
}

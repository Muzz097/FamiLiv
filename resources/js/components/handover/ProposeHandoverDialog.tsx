import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Textarea } from '@/components/ui/textarea';
import { useForm } from '@inertiajs/react';
import { Handshake } from 'lucide-react';
import type { FormEventHandler } from 'react';
import { useEffect } from 'react';

export interface HandoverProposalTarget {
    responsibilityId: number;
    responsibilityTitle: string;
    recipientMembershipId: number;
    recipientName: string;
    defaultReason?: string;
    planBContext?: {
        classification: 'feasible' | 'conditional';
        score?: number | null;
        snapshot_hash?: string;
        summary?: string;
    };
}

export function ProposeHandoverDialog({
    householdId,
    target,
    onClose,
}: {
    householdId: number;
    target: HandoverProposalTarget | null;
    onClose: () => void;
}) {
    const { data, setData, post, processing, errors, reset, clearErrors } =
        useForm<{
            responsibility_id: number | string;
            to_membership_id: number | string;
            reason: string;
            plan_b_context: HandoverProposalTarget['planBContext'] | null;
        }>({
            responsibility_id: '',
            to_membership_id: '',
            reason: '',
            plan_b_context: null,
        });

    useEffect(() => {
        if (target) {
            clearErrors();
            setData({
                responsibility_id: target.responsibilityId,
                to_membership_id: target.recipientMembershipId,
                reason: target.defaultReason ?? '',
                plan_b_context: target.planBContext ?? null,
            });
        } else {
            reset();
        }
    }, [target, clearErrors, setData, reset]);

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        if (!target) return;
        post(route('households.handovers.store', householdId), {
            onSuccess: () => onClose(),
        });
    };

    const formErrors = errors as Record<string, string | undefined>;

    return (
        <Dialog
            open={target !== null}
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
        >
            <DialogContent className="max-w-lg">
                <DialogHeader>
                    <DialogTitle className="font-display flex items-center gap-2 text-2xl">
                        <Handshake
                            className="text-primary size-5"
                            aria-hidden="true"
                        />
                        Propose handover
                    </DialogTitle>
                    <DialogDescription>
                        Ask{' '}
                        <strong className="text-ink">
                            {target?.recipientName}
                        </strong>{' '}
                        if they can take over{' '}
                        <strong className="text-ink">
                            {target?.responsibilityTitle}
                        </strong>
                        . Ownership will not change unless they explicitly
                        accept.
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    {formErrors.handover && (
                        <div
                            role="alert"
                            className="border-danger/35 bg-danger-soft text-danger rounded-xl border px-3.5 py-2.5 text-sm"
                        >
                            {formErrors.handover}
                        </div>
                    )}

                    {target?.planBContext && (
                        <div className="border-line bg-canvas/70 rounded-xl border p-3 text-xs">
                            <p className="text-ink-muted font-mono text-[10px] font-semibold tracking-[0.12em] uppercase">
                                Attached Plan B context
                            </p>
                            <p className="text-ink mt-1 font-medium">
                                Classified as{' '}
                                <span className="capitalize">
                                    {target.planBContext.classification}
                                </span>
                                {target.planBContext.score !== null &&
                                target.planBContext.score !== undefined
                                    ? ` · heuristic indicator ${target.planBContext.score}/100`
                                    : ''}
                            </p>
                            {target.planBContext.summary && (
                                <p className="text-ink-soft mt-1 leading-relaxed">
                                    {target.planBContext.summary}
                                </p>
                            )}
                        </div>
                    )}

                    <Field
                        label="Context or note for the recipient"
                        htmlFor="handover_reason"
                        hint="Share anything helpful: timing, status, or why you are asking. Keep sensitive details minimal."
                        error={formErrors.reason}
                    >
                        <Textarea
                            id="handover_reason"
                            rows={3}
                            value={data.reason}
                            placeholder="e.g., I have an overlapping meeting this afternoon. Could you take over pickup and drop-off?"
                            onChange={(event) =>
                                setData('reason', event.target.value)
                            }
                        />
                    </Field>

                    <DialogFooter className="gap-2">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            disabled={processing}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? 'Sending request…' : 'Send proposal'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}

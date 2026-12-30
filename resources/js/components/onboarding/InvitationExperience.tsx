import { LoadingInline } from '@/components/feedback/ActionFeedback';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { roleLabel } from '@/lib/domain';
import { formatDateTime, formatRelative } from '@/lib/format';
import type { PendingInvitationSummary } from '@/types';
import { Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    Check,
    Clock3,
    LogOut,
    MailCheck,
    UsersRound,
    X,
} from 'lucide-react';
import { type FormEventHandler, useState } from 'react';

export function InvitationExperience({
    pendingInvitations,
    userEmail,
}: {
    pendingInvitations: PendingInvitationSummary[];
    userEmail?: string | null;
}) {
    const [token, setToken] = useState('');
    const [tokenError, setTokenError] = useState<string | null>(null);
    const [actionError, setActionError] = useState<string | null>(null);
    const [busyId, setBusyId] = useState<number | null>(null);
    const [confirmDecline, setConfirmDecline] =
        useState<PendingInvitationSummary | null>(null);
    const [declining, setDeclining] = useState(false);

    const acceptInvitation = (invitationId: number) => {
        setBusyId(invitationId);
        setActionError(null);
        router.post(
            route('invitations.accept-pending', invitationId),
            {},
            {
                preserveScroll: true,
                onFinish: () => setBusyId(null),
                onError: (errors) => {
                    setActionError(
                        errors.invitation ??
                            'Unable to accept this invitation right now.',
                    );
                },
            },
        );
    };

    const declineInvitation = () => {
        if (!confirmDecline) return;
        setDeclining(true);
        setActionError(null);
        router.post(
            route('invitations.reject-pending', confirmDecline.id),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setDeclining(false);
                    setConfirmDecline(null);
                },
                onError: (errors) => {
                    setActionError(
                        errors.invitation ??
                            'Unable to decline this invitation right now.',
                    );
                },
            },
        );
    };

    const submitToken: FormEventHandler = (event) => {
        event.preventDefault();
        const trimmed = token.trim();
        if (!trimmed) {
            setTokenError('Paste the invitation link or token first.');
            return;
        }
        setTokenError(null);
        router.visit(route('invitations.show', trimmed));
    };

    return (
        <div className="space-y-6">
            <div>
                <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.16em] uppercase">
                    Join a household
                </p>
                <h2 className="text-ink font-display mt-1.5 text-2xl leading-tight font-semibold sm:text-3xl">
                    {pendingInvitations.length > 0
                        ? 'A space is waiting for you.'
                        : 'Join with an invitation.'}
                </h2>
                <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                    {pendingInvitations.length > 0
                        ? 'We found active invitations sent to your account email. Review the details before accepting.'
                        : 'When a household owner invites your email address, it will appear here automatically. You can also paste an invitation link below.'}
                </p>
            </div>

            {actionError && (
                <Alert tone="danger" title="Invitation could not be processed">
                    {actionError}
                </Alert>
            )}

            {pendingInvitations.length > 0 && (
                <div className="space-y-3">
                    {pendingInvitations.map((invitation) => {
                        const isBusy = busyId === invitation.id;
                        return (
                            <article
                                key={invitation.id}
                                className="border-success/35 bg-surface-elevated rounded-xl border p-5"
                            >
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <div className="text-success flex items-center gap-1.5 text-xs font-semibold">
                                            <MailCheck
                                                className="size-4 shrink-0"
                                                aria-hidden="true"
                                            />
                                            <span>Invitation waiting</span>
                                        </div>
                                        <h3 className="text-ink font-display mt-1 text-xl font-semibold">
                                            {invitation.household_name ??
                                                'Household'}
                                        </h3>
                                    </div>
                                    <Badge tone="info">
                                        {roleLabel(invitation.role)}
                                    </Badge>
                                </div>

                                <dl className="border-line bg-canvas/70 mt-4 grid gap-2.5 rounded-lg border p-3.5 text-xs sm:grid-cols-2">
                                    <div>
                                        <dt className="text-ink-muted">
                                            Invited by
                                        </dt>
                                        <dd className="text-ink mt-0.5 font-semibold">
                                            {invitation.inviter_name ??
                                                'Household owner'}
                                        </dd>
                                    </div>
                                    <div>
                                        <dt className="text-ink-muted">
                                            Intended recipient
                                        </dt>
                                        <dd className="text-ink mt-0.5 truncate font-semibold">
                                            {invitation.email}
                                        </dd>
                                    </div>
                                    {invitation.expires_at && (
                                        <div className="sm:col-span-2">
                                            <dt className="text-ink-muted">
                                                Expires
                                            </dt>
                                            <dd className="text-ink mt-0.5 inline-flex items-center gap-1.5 font-mono">
                                                <Clock3
                                                    className="size-3.5"
                                                    aria-hidden="true"
                                                />
                                                {formatDateTime(
                                                    invitation.expires_at,
                                                )}{' '}
                                                (
                                                {formatRelative(
                                                    invitation.expires_at,
                                                )}
                                                )
                                            </dd>
                                        </div>
                                    )}
                                </dl>

                                <div className="mt-4 flex flex-col gap-2 sm:flex-row">
                                    <Button
                                        type="button"
                                        variant="success"
                                        disabled={isBusy || busyId !== null}
                                        onClick={() =>
                                            acceptInvitation(invitation.id)
                                        }
                                        className="flex-1 sm:min-w-[190px] sm:flex-initial"
                                    >
                                        {isBusy ? (
                                            <LoadingInline label="Joining household..." />
                                        ) : (
                                            <>
                                                <Check aria-hidden="true" />
                                                Accept Invitation
                                            </>
                                        )}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        disabled={isBusy || busyId !== null}
                                        onClick={() =>
                                            setConfirmDecline(invitation)
                                        }
                                    >
                                        <X aria-hidden="true" />
                                        Decline
                                    </Button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}

            {/* Token-based fallback */}
            <div
                className={
                    pendingInvitations.length > 0
                        ? 'border-line border-t pt-5'
                        : ''
                }
            >
                <form onSubmit={submitToken} className="space-y-4" noValidate>
                    <Field
                        label={
                            pendingInvitations.length > 0
                                ? 'Or paste an invitation link / token'
                                : 'Invitation link or token'
                        }
                        htmlFor="onboarding-invitation-token"
                        error={tokenError ?? undefined}
                        hint="You can paste the full link from your invitation email or just the token."
                    >
                        <Input
                            id="onboarding-invitation-token"
                            name="token"
                            value={token}
                            placeholder="https://.../invitations/... or token"
                            onChange={(event) => {
                                const value = event.target.value;
                                const match = value.match(
                                    /\/invitations\/([^/?#\s]+)/,
                                );
                                setToken(match ? match[1] : value);
                                if (tokenError) setTokenError(null);
                            }}
                        />
                    </Field>

                    <Button type="submit" variant="outline">
                        Review invitation
                        <ArrowRight aria-hidden="true" />
                    </Button>
                </form>
            </div>

            <div className="border-line bg-canvas/60 text-ink-soft rounded-xl border p-4 text-xs leading-relaxed">
                <p className="text-ink flex items-center gap-2 font-semibold">
                    <UsersRound className="size-3.5" aria-hidden="true" />
                    Invited with a different email?
                </p>
                <p className="mt-1">
                    {userEmail ? (
                        <>
                            You are signed in as{' '}
                            <span className="text-ink font-semibold">
                                {userEmail}
                            </span>
                            . Invitations can only be accepted by the invited
                            email address.
                        </>
                    ) : (
                        'Invitations are tied to the invited email address.'
                    )}
                </p>
                <Link
                    href={route('logout')}
                    method="post"
                    as="button"
                    className="text-primary hover:text-primary-strong mt-2 inline-flex items-center gap-1.5 font-semibold"
                >
                    <LogOut className="size-3.5" aria-hidden="true" />
                    Sign out and switch account
                </Link>
            </div>

            <ConfirmDialog
                open={Boolean(confirmDecline)}
                onOpenChange={(open) => {
                    if (!open) setConfirmDecline(null);
                }}
                title="Decline this invitation?"
                description={`The invitation to join ${confirmDecline?.household_name ?? 'this household'} will be marked as declined. You will need a new invitation to join later.`}
                confirmLabel="Decline invitation"
                tone="default"
                processing={declining}
                onConfirm={declineInvitation}
            />
        </div>
    );
}

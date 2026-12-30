import ApplicationLogo from '@/components/application-logo';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { roleLabel } from '@/lib/domain';
import { formatDateTime, formatRelative } from '@/lib/format';
import type { PageProps } from '@/types';
import { Head, Link, router, usePage } from '@inertiajs/react';
import {
    AlertCircle,
    ArrowRight,
    Check,
    Clock3,
    LogOut,
    UsersRound,
    X,
} from 'lucide-react';
import { useState } from 'react';

export default function InvitationAccept({
    household,
    role,
    email,
    expires_at,
    token,
}: {
    household: { id?: number | null; name?: string | null };
    role: string;
    email: string;
    expires_at?: string | null;
    token: string;
}) {
    const { auth } = usePage<PageProps>().props;
    const [processing, setProcessing] = useState(false);
    const [confirmReject, setConfirmReject] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const user = auth.user;
    const emailMatches = user?.email === email;

    const accept = () => {
        setProcessing(true);
        setError(null);
        router.post(
            route('invitations.accept', token),
            {},
            {
                onFinish: () => setProcessing(false),
                onError: (errors) => {
                    setError(errors.token ?? 'Unable to accept invitation.');
                },
            },
        );
    };

    const reject = () => {
        setProcessing(true);
        setError(null);
        router.post(
            route('invitations.reject', token),
            {},
            {
                onFinish: () => {
                    setProcessing(false);
                    setConfirmReject(false);
                },
                onError: (errors) => {
                    setError(errors.token ?? 'Unable to decline invitation.');
                },
            },
        );
    };

    return (
        <div className="bg-canvas flex min-h-screen flex-col">
            <header className="border-line bg-canvas/90 border-b">
                <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
                    <Link href={route('home')} aria-label="FamiLiv home">
                        <ApplicationLogo />
                    </Link>
                    {user && (
                        <Link
                            href={route('dashboard')}
                            className="text-ink-soft hover:text-ink text-sm font-semibold"
                        >
                            Dashboard
                        </Link>
                    )}
                </div>
            </header>

            <main className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center px-4 py-10 sm:px-6">
                <Head title="Household invitation" />

                <Card>
                    <CardHeader>
                        <span className="bg-mint/55 text-success mb-2 flex size-11 items-center justify-center rounded-xl">
                            <UsersRound className="size-5" aria-hidden="true" />
                        </span>
                        <Badge tone="info" className="w-fit">
                            Household invitation
                        </Badge>
                        <CardTitle className="mt-1 text-3xl">
                            Join {household.name ?? 'this household'}
                        </CardTitle>
                        <CardDescription>
                            You have been invited as{' '}
                            <strong className="text-ink">
                                {roleLabel(role)}
                            </strong>
                            . Review the details before accepting.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-5">
                        <dl className="border-line bg-paper/60 grid gap-3 rounded-xl border p-4 text-sm">
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-ink-muted">
                                    Invited email
                                </dt>
                                <dd className="text-ink font-semibold">
                                    {email}
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-ink-muted">Role</dt>
                                <dd>
                                    <Badge tone="neutral">
                                        {roleLabel(role)}
                                    </Badge>
                                </dd>
                            </div>
                            <div className="flex items-center justify-between gap-3">
                                <dt className="text-ink-muted">Expires</dt>
                                <dd className="text-ink inline-flex items-center gap-1.5 font-mono text-xs">
                                    <Clock3
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                    {formatDateTime(expires_at)} (
                                    {formatRelative(expires_at)})
                                </dd>
                            </div>
                        </dl>

                        {error && (
                            <Alert tone="danger" title="Invitation error">
                                {error}
                            </Alert>
                        )}

                        {!user && (
                            <div className="space-y-4">
                                <Alert tone="info" title="Sign in to continue">
                                    This invitation is tied to{' '}
                                    <strong>{email}</strong>. Sign in with that
                                    email address or create an account using it.
                                    You will return to this page afterwards.
                                </Alert>
                                <div className="flex flex-col gap-2 sm:flex-row">
                                    <Button asChild className="flex-1">
                                        <Link href={route('login')}>
                                            Sign in
                                            <ArrowRight aria-hidden="true" />
                                        </Link>
                                    </Button>
                                    <Button
                                        asChild
                                        variant="outline"
                                        className="flex-1"
                                    >
                                        <Link href={route('register')}>
                                            Create account
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        )}

                        {user && !emailMatches && (
                            <div className="space-y-4">
                                <Alert
                                    tone="warning"
                                    title="Signed in with a different email"
                                >
                                    You are signed in as{' '}
                                    <strong>{user.email}</strong>, but this
                                    invitation was sent to{' '}
                                    <strong>{email}</strong>. Sign out and use
                                    the invited email address to respond.
                                </Alert>
                                <div className="flex flex-col gap-2 sm:flex-row">
                                    <Button
                                        asChild
                                        variant="outline"
                                        className="flex-1"
                                    >
                                        <Link
                                            href={route('logout')}
                                            method="post"
                                            as="button"
                                        >
                                            <LogOut aria-hidden="true" />
                                            Sign out
                                        </Link>
                                    </Button>
                                    <Button
                                        asChild
                                        variant="ghost"
                                        className="flex-1"
                                    >
                                        <Link href={route('dashboard')}>
                                            Go to dashboard
                                        </Link>
                                    </Button>
                                </div>
                            </div>
                        )}

                        {user && emailMatches && (
                            <div className="space-y-4">
                                <Alert tone="success" title="Ready to respond">
                                    Accepting adds you as an active member of
                                    this household. Declining leaves the
                                    household unchanged.
                                </Alert>
                                <div className="flex flex-col gap-2 sm:flex-row">
                                    <Button
                                        type="button"
                                        onClick={accept}
                                        disabled={processing}
                                        className="flex-1"
                                    >
                                        <Check aria-hidden="true" />
                                        {processing
                                            ? 'Joining household...'
                                            : 'Accept Invitation'}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setConfirmReject(true)}
                                        disabled={processing}
                                        className="flex-1"
                                    >
                                        <X aria-hidden="true" />
                                        Decline
                                    </Button>
                                </div>
                                <p className="text-ink-muted flex items-start gap-2 text-xs leading-relaxed">
                                    <AlertCircle
                                        className="mt-0.5 size-3.5 shrink-0"
                                        aria-hidden="true"
                                    />
                                    Nothing changes until you confirm. You can
                                    only respond to invitations addressed to
                                    your account email.
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </main>

            <footer className="text-ink-muted px-4 py-6 text-center text-xs">
                FamiLiv · Household invitations are personal and expire after 48
                hours.
            </footer>

            <ConfirmDialog
                open={confirmReject}
                onOpenChange={setConfirmReject}
                title="Decline this invitation?"
                description={`The invitation to join ${
                    household.name ?? 'this household'
                } will be marked as declined. You would need a new invitation to join later.`}
                confirmLabel="Decline invitation"
                tone="default"
                processing={processing}
                onConfirm={reject}
            />
        </div>
    );
}

import { TimezoneSelect } from '@/components/timezone-select';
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
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { roleLabel } from '@/lib/domain';
import { formatDateTime, localTimezone } from '@/lib/format';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowRight, House, LogOut, MailPlus, UsersRound } from 'lucide-react';
import type { FormEventHandler } from 'react';
import { useState } from 'react';

interface PendingInvitation {
    id: number;
    household_name?: string | null;
    role: string;
    expires_at?: string | null;
}

export default function Onboarding({
    pendingInvitations,
}: {
    pendingInvitations: PendingInvitation[];
}) {
    const [token, setToken] = useState('');
    const [tokenError, setTokenError] = useState<string | null>(null);

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        timezone: localTimezone(),
    });

    const submitHousehold: FormEventHandler = (event) => {
        event.preventDefault();
        post(route('households.store'));
    };

    const submitToken: FormEventHandler = (event) => {
        event.preventDefault();
        const trimmed = token.trim();
        if (!trimmed) {
            setTokenError('Paste the invitation token from your email first.');
            return;
        }
        setTokenError(null);
        router.visit(route('invitations.show', trimmed));
    };

    return (
        <AuthenticatedLayout>
            <Head title="Set up your household" />

            <div className="mx-auto max-w-5xl">
                <div className="max-w-2xl">
                    <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.18em] uppercase">
                        Welcome to FamiLiv
                    </p>
                    <h1 className="text-ink mt-2 text-3xl leading-tight font-semibold text-balance sm:text-4xl">
                        Let&apos;s set up where your family coordinates
                    </h1>
                    <p className="text-ink-soft mt-3 text-sm leading-relaxed text-pretty sm:text-base">
                        Create a new household as its owner, or open the
                        invitation your family sent to your email address. You
                        can belong to more than one household later.
                    </p>
                </div>

                <div className="mt-8 grid gap-6 lg:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <span className="bg-mint/55 text-success mb-2 flex size-10 items-center justify-center rounded-xl">
                                <House className="size-5" aria-hidden="true" />
                            </span>
                            <CardTitle>Create a household</CardTitle>
                            <CardDescription>
                                You will become the household owner and can
                                invite other members by email.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form
                                onSubmit={submitHousehold}
                                className="space-y-5"
                                noValidate
                            >
                                <Field
                                    label="Household name"
                                    htmlFor="name"
                                    error={errors.name}
                                    hint="For example: Rumah Tangga Kami or The Pratama Family."
                                    required
                                >
                                    <Input
                                        id="name"
                                        name="name"
                                        value={data.name}
                                        autoFocus
                                        placeholder="Our household"
                                        onChange={(event) =>
                                            setData('name', event.target.value)
                                        }
                                    />
                                </Field>

                                <Field
                                    label="Household timezone"
                                    htmlFor="timezone"
                                    error={errors.timezone}
                                    hint="Schedules and timestamps are shown in this timezone."
                                    required
                                >
                                    <TimezoneSelect
                                        id="timezone"
                                        name="timezone"
                                        value={data.timezone}
                                        onChange={(event) =>
                                            setData(
                                                'timezone',
                                                event.target.value,
                                            )
                                        }
                                    />
                                </Field>

                                <Button
                                    type="submit"
                                    size="lg"
                                    className="w-full"
                                    disabled={processing}
                                >
                                    {processing
                                        ? 'Creating household…'
                                        : 'Create household'}
                                    <ArrowRight aria-hidden="true" />
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <span className="bg-primary-soft text-primary-strong mb-2 flex size-10 items-center justify-center rounded-xl">
                                <MailPlus
                                    className="size-5"
                                    aria-hidden="true"
                                />
                            </span>
                            <CardTitle>Join with an invitation</CardTitle>
                            <CardDescription>
                                Open your invitation link, or paste the token
                                from the invitation link if you already have it.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-5">
                            {pendingInvitations.length > 0 && (
                                <Alert
                                    tone="info"
                                    title="Invitations waiting for this email"
                                >
                                    <ul className="mt-1 space-y-1.5">
                                        {pendingInvitations.map(
                                            (invitation) => (
                                                <li
                                                    key={invitation.id}
                                                    className="flex flex-wrap items-center gap-2"
                                                >
                                                    <span className="font-semibold">
                                                        {invitation.household_name ??
                                                            'Household'}
                                                    </span>
                                                    <Badge tone="neutral">
                                                        {roleLabel(
                                                            invitation.role,
                                                        )}
                                                    </Badge>
                                                    {invitation.expires_at && (
                                                        <span className="text-xs">
                                                            expires{' '}
                                                            {formatDateTime(
                                                                invitation.expires_at,
                                                            )}
                                                        </span>
                                                    )}
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                    <p className="mt-2 text-xs">
                                        Open the invitation link in your email
                                        to review and accept it. For security,
                                        tokens are not stored in plain text.
                                    </p>
                                </Alert>
                            )}

                            <form
                                onSubmit={submitToken}
                                className="space-y-4"
                                noValidate
                            >
                                <Field
                                    label="Invitation token"
                                    htmlFor="token"
                                    error={tokenError ?? undefined}
                                    hint="You can paste either the full invitation link or just its token."
                                >
                                    <Input
                                        id="token"
                                        name="token"
                                        value={token}
                                        placeholder="Paste invitation link or token"
                                        onChange={(event) => {
                                            const value = event.target.value;
                                            const match = value.match(
                                                /\/invitations\/([^/?#\s]+)/,
                                            );
                                            setToken(match ? match[1] : value);
                                        }}
                                    />
                                </Field>

                                <Button
                                    type="submit"
                                    variant="outline"
                                    size="lg"
                                    className="w-full"
                                >
                                    Review invitation
                                    <ArrowRight aria-hidden="true" />
                                </Button>
                            </form>

                            <div className="border-line bg-paper/60 text-ink-soft rounded-xl border p-4 text-xs leading-relaxed">
                                <p className="text-ink flex items-center gap-2 font-semibold">
                                    <UsersRound
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                    Invited with a different email?
                                </p>
                                <p className="mt-1">
                                    Invitations are tied to the invited email
                                    address. Sign out and register or sign in
                                    with that address to accept.
                                </p>
                                <Link
                                    href={route('logout')}
                                    method="post"
                                    as="button"
                                    className="text-primary hover:text-primary-strong mt-2 inline-flex items-center gap-1.5 font-semibold"
                                >
                                    <LogOut
                                        className="size-3.5"
                                        aria-hidden="true"
                                    />
                                    Sign out
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

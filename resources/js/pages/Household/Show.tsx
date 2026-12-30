import { PageHeader } from '@/components/page-header';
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
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { roleLabel } from '@/lib/domain';
import { formatDate, formatRelative } from '@/lib/format';
import type { HouseholdSummary, Member } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import {
    Clock3,
    Handshake,
    MailPlus,
    Pencil,
    Scale,
    Send,
    Trash2,
    UserPlus,
    UsersRound,
} from 'lucide-react';
import type { FormEventHandler } from 'react';
import { useState } from 'react';

interface Invitation {
    id: number;
    email: string;
    role: string;
    status: string;
    expires_at?: string | null;
    created_at?: string | null;
}

export default function HouseholdShow({
    household,
    members,
    invitations,
    membership,
    can,
}: {
    household: HouseholdSummary & { created_at?: string | null };
    members: Member[];
    invitations: Invitation[];
    membership: { id: number; role: string };
    can: {
        update: boolean;
        delete: boolean;
        inviteMembers: boolean;
        deleteBlocked: boolean;
    };
}) {
    const [invitationToRevoke, setInvitationToRevoke] =
        useState<Invitation | null>(null);
    const [revoking, setRevoking] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        role: 'adult_member',
    });

    const submitInvite: FormEventHandler = (event) => {
        event.preventDefault();
        post(route('invitations.store', household.id), {
            preserveScroll: true,
            onSuccess: () => reset('email'),
        });
    };

    const revokeInvitation = () => {
        if (!invitationToRevoke) {
            return;
        }
        setRevoking(true);
        router.delete(
            route('invitations.revoke', [household.id, invitationToRevoke.id]),
            {
                preserveScroll: true,
                onFinish: () => {
                    setRevoking(false);
                    setInvitationToRevoke(null);
                },
            },
        );
    };

    return (
        <AuthenticatedLayout household={household}>
            <Head title={household.name} />

            <PageHeader
                eyebrow="Household members & access"
                title={household.name}
                description={`Timezone: ${household.timezone} · Created ${formatDate(
                    household.created_at,
                    household.timezone,
                )} · You are ${roleLabel(membership.role).toLowerCase()}.`}
                actions={
                    <div className="flex flex-wrap gap-2">
                        <Button asChild variant="outline">
                            <Link href={route('households.rata', household.id)}>
                                <Scale aria-hidden="true" />
                                RATA insights
                            </Link>
                        </Button>
                        <Button asChild variant="outline">
                            <Link
                                href={route(
                                    'households.handovers.index',
                                    household.id,
                                )}
                            >
                                <Handshake aria-hidden="true" />
                                Handovers
                            </Link>
                        </Button>
                        {can.update && (
                            <Button asChild variant="outline">
                                <Link
                                    href={route(
                                        'households.edit',
                                        household.id,
                                    )}
                                >
                                    <Pencil aria-hidden="true" />
                                    Edit household
                                </Link>
                            </Button>
                        )}
                    </div>
                }
            />

            <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
                <Card>
                    <CardHeader>
                        <span className="bg-mint/55 text-success mb-2 flex size-10 items-center justify-center rounded-xl">
                            <UsersRound className="size-5" aria-hidden="true" />
                        </span>
                        <CardTitle>Active members</CardTitle>
                        <CardDescription>
                            {members.length}{' '}
                            {members.length === 1 ? 'member' : 'members'} have
                            access to this household.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ul className="divide-line divide-y">
                            {members.map((member) => (
                                <li
                                    key={member.id}
                                    className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <span className="bg-midnight text-paper flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-bold">
                                            {(member.user.name ?? 'M')
                                                .slice(0, 2)
                                                .toUpperCase()}
                                        </span>
                                        <div className="min-w-0">
                                            <p className="text-ink truncate text-sm font-semibold">
                                                {member.user.name ?? 'Member'}
                                                {member.id ===
                                                    membership.id && (
                                                    <span className="text-ink-muted ml-2 text-xs font-medium">
                                                        (you)
                                                    </span>
                                                )}
                                            </p>
                                            <p className="text-ink-muted truncate text-xs">
                                                {member.user.email ?? ''}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 sm:shrink-0">
                                        <Badge
                                            tone={
                                                member.role === 'owner'
                                                    ? 'success'
                                                    : 'neutral'
                                            }
                                        >
                                            {roleLabel(member.role)}
                                        </Badge>
                                        {member.joined_at && (
                                            <span className="text-ink-muted text-xs">
                                                Joined{' '}
                                                {formatDate(
                                                    member.joined_at,
                                                    household.timezone,
                                                )}
                                            </span>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </CardContent>
                </Card>

                <div className="space-y-6">
                    {can.inviteMembers ? (
                        <>
                            <Card>
                                <CardHeader>
                                    <span className="bg-primary-soft text-primary-strong mb-2 flex size-10 items-center justify-center rounded-xl">
                                        <UserPlus
                                            className="size-5"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <CardTitle>Invite a member</CardTitle>
                                    <CardDescription>
                                        We email a secure invitation link to
                                        this address. Only household owners can
                                        invite members.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <form
                                        onSubmit={submitInvite}
                                        className="space-y-4"
                                        noValidate
                                    >
                                        <Field
                                            label="Email address"
                                            htmlFor="invite_email"
                                            error={errors.email}
                                            required
                                        >
                                            <Input
                                                id="invite_email"
                                                type="email"
                                                name="email"
                                                value={data.email}
                                                placeholder="name@example.com"
                                                onChange={(event) =>
                                                    setData(
                                                        'email',
                                                        event.target.value,
                                                    )
                                                }
                                            />
                                        </Field>

                                        <Field
                                            label="Role"
                                            htmlFor="invite_role"
                                            error={errors.role}
                                            required
                                        >
                                            <Select
                                                value={data.role}
                                                onValueChange={(value) =>
                                                    setData('role', value)
                                                }
                                            >
                                                <SelectTrigger id="invite_role">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="adult_member">
                                                        Adult member
                                                    </SelectItem>
                                                    <SelectItem value="young_member">
                                                        Young member
                                                    </SelectItem>
                                                    <SelectItem value="trusted_helper">
                                                        Trusted helper
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </Field>

                                        <Button
                                            type="submit"
                                            disabled={processing}
                                            className="w-full"
                                        >
                                            <Send aria-hidden="true" />
                                            {processing
                                                ? 'Sending invitation…'
                                                : 'Send invitation'}
                                        </Button>
                                    </form>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader>
                                    <CardTitle className="text-lg">
                                        Pending invitations
                                    </CardTitle>
                                    <CardDescription>
                                        Invitations awaiting a response. Secret
                                        tokens are never shown here.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    {invitations.length === 0 ? (
                                        <p className="text-ink-soft flex items-start gap-2 text-sm leading-relaxed">
                                            <MailPlus
                                                className="mt-0.5 size-4 shrink-0"
                                                aria-hidden="true"
                                            />
                                            No pending invitations. Invite
                                            someone above when they are ready to
                                            join.
                                        </p>
                                    ) : (
                                        <ul className="space-y-3">
                                            {invitations.map((invitation) => (
                                                <li
                                                    key={invitation.id}
                                                    className="border-line bg-paper/50 flex flex-col gap-2 rounded-xl border p-3 sm:flex-row sm:items-center sm:justify-between"
                                                >
                                                    <div className="min-w-0">
                                                        <p className="text-ink truncate text-sm font-semibold">
                                                            {invitation.email}
                                                        </p>
                                                        <div className="mt-1 flex flex-wrap items-center gap-2">
                                                            <Badge tone="neutral">
                                                                {roleLabel(
                                                                    invitation.role,
                                                                )}
                                                            </Badge>
                                                            <span className="text-ink-muted inline-flex items-center gap-1 text-xs">
                                                                <Clock3
                                                                    className="size-3"
                                                                    aria-hidden="true"
                                                                />
                                                                Expires{' '}
                                                                {formatRelative(
                                                                    invitation.expires_at,
                                                                )}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        className="text-danger hover:bg-danger-soft"
                                                        onClick={() =>
                                                            setInvitationToRevoke(
                                                                invitation,
                                                            )
                                                        }
                                                    >
                                                        <Trash2 aria-hidden="true" />
                                                        Revoke
                                                    </Button>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </CardContent>
                            </Card>
                        </>
                    ) : (
                        <Alert tone="info" title="Owner-only access">
                            Only the household owner can invite new members or
                            view and revoke pending invitations. You can still
                            view members and household data.
                        </Alert>
                    )}

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-lg">
                                What members can do
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="text-ink-soft space-y-2 text-sm leading-relaxed">
                            <p>
                                <strong className="text-ink">Owners</strong>{' '}
                                manage household details, invitations, and all
                                household records.
                            </p>
                            <p>
                                <strong className="text-ink">
                                    Adult members
                                </strong>{' '}
                                manage responsibilities, availability, and
                                dependencies they are allowed to edit.
                            </p>
                            <p>
                                <strong className="text-ink">
                                    Young members &amp; trusted helpers
                                </strong>{' '}
                                can view household context and record
                                availability; they cannot create
                                responsibilities or dependencies.
                            </p>
                        </CardContent>
                    </Card>
                </div>
            </div>

            <ConfirmDialog
                open={invitationToRevoke !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setInvitationToRevoke(null);
                    }
                }}
                title="Revoke this invitation?"
                description={`The invitation for ${
                    invitationToRevoke?.email ?? 'this email'
                } will stop working immediately. You can send a new invitation later.`}
                confirmLabel="Revoke invitation"
                processing={revoking}
                onConfirm={revokeInvitation}
            />
        </AuthenticatedLayout>
    );
}

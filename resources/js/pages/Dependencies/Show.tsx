import { PageHeader } from '@/components/page-header';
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
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { relationTypeLabels } from '@/lib/domain';
import { formatDateTime } from '@/lib/format';
import type { HouseholdSummary } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    ArrowRight,
    CheckCircle2,
    GitBranch,
    Network,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';

interface DependencyResponsibility {
    id?: number | null;
    title?: string | null;
    owner: { name?: string | null };
}

export default function DependencyShow({
    household,
    dependency,
}: {
    household: HouseholdSummary;
    dependency: {
        id: number;
        relation_type: string;
        explanation?: string | null;
        confirmed_at?: string | null;
        created_at?: string | null;
        sourceResponsibility: DependencyResponsibility;
        dependentResponsibility: DependencyResponsibility;
        created_by?: { name?: string | null } | null;
        confirmed_by?: { name?: string | null } | null;
        can: { confirm: boolean; delete: boolean };
    };
}) {
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [processing, setProcessing] = useState(false);

    const confirmDependency = () => {
        setProcessing(true);
        router.post(
            route('households.dependencies.confirm', [
                household.id,
                dependency.id,
            ]),
            {},
            {
                onFinish: () => {
                    setProcessing(false);
                    setConfirmOpen(false);
                },
            },
        );
    };

    const destroy = () => {
        setProcessing(true);
        router.delete(
            route('households.dependencies.destroy', [
                household.id,
                dependency.id,
            ]),
            {
                onFinish: () => {
                    setProcessing(false);
                    setDeleteOpen(false);
                },
            },
        );
    };

    const source = dependency.sourceResponsibility;
    const dependent = dependency.dependentResponsibility;

    return (
        <AuthenticatedLayout household={household}>
            <Head title="Dependency details" />

            <PageHeader
                eyebrow="Dependency"
                title={`${source.title ?? 'Responsibility'} → ${
                    dependent.title ?? 'Responsibility'
                }`}
                description={
                    dependency.explanation ??
                    'No explanation was added for this dependency.'
                }
                actions={
                    <>
                        <Button asChild variant="outline">
                            <Link
                                href={route(
                                    'households.dependencies.index',
                                    household.id,
                                )}
                            >
                                <ArrowLeft aria-hidden="true" />
                                All dependencies
                            </Link>
                        </Button>
                        {source.id && (
                            <Button asChild variant="outline">
                                <Link
                                    href={`${route('households.ripple-map', household.id)}?focus=${source.id}`}
                                >
                                    <Network aria-hidden="true" />
                                    View in Ripple Map
                                </Link>
                            </Button>
                        )}
                        {dependency.can.confirm && (
                            <Button
                                type="button"
                                onClick={() => setConfirmOpen(true)}
                            >
                                <CheckCircle2 aria-hidden="true" />
                                Confirm
                            </Button>
                        )}
                        {dependency.can.delete && (
                            <Button
                                type="button"
                                variant="destructive"
                                onClick={() => setDeleteOpen(true)}
                            >
                                <Trash2 aria-hidden="true" />
                                Remove
                            </Button>
                        )}
                    </>
                }
            />

            <div className="mt-6 flex flex-wrap items-center gap-2">
                <Badge tone="info">
                    {relationTypeLabels[dependency.relation_type] ??
                        dependency.relation_type}
                </Badge>
                <Badge tone={dependency.confirmed_at ? 'success' : 'warning'}>
                    {dependency.confirmed_at
                        ? 'Confirmed by the family'
                        : 'Awaiting confirmation'}
                </Badge>
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-2">
                <Card>
                    <CardHeader>
                        <span className="bg-primary-soft text-primary-strong mb-2 flex size-10 items-center justify-center rounded-xl">
                            <GitBranch className="size-5" aria-hidden="true" />
                        </span>
                        <CardTitle>Relationship</CardTitle>
                        <CardDescription>
                            A dependency only describes what the family has
                            explicitly recorded and confirmed.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4 text-sm">
                        <div className="border-line bg-paper/50 rounded-xl border p-4">
                            <p className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                                Comes first
                            </p>
                            {source.id ? (
                                <Link
                                    href={route(
                                        'households.responsibilities.show',
                                        [household.id, source.id],
                                    )}
                                    className="text-ink hover:text-primary mt-1 block font-semibold"
                                >
                                    {source.title ?? 'Responsibility'}
                                </Link>
                            ) : (
                                <p className="text-ink mt-1 font-semibold">
                                    {source.title ?? 'Responsibility'}
                                </p>
                            )}
                            <p className="text-ink-soft mt-0.5 text-xs">
                                Owner: {source.owner.name ?? 'Unknown member'}
                            </p>
                        </div>

                        <div className="flex justify-center">
                            <span className="border-primary/25 bg-primary-soft text-primary-strong inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold">
                                {relationTypeLabels[dependency.relation_type] ??
                                    dependency.relation_type}
                                <ArrowRight
                                    className="size-3.5"
                                    aria-hidden="true"
                                />
                            </span>
                        </div>

                        <div className="border-line bg-paper/50 rounded-xl border p-4">
                            <p className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                                Depends on it
                            </p>
                            {dependent.id ? (
                                <Link
                                    href={route(
                                        'households.responsibilities.show',
                                        [household.id, dependent.id],
                                    )}
                                    className="text-ink hover:text-primary mt-1 block font-semibold"
                                >
                                    {dependent.title ?? 'Responsibility'}
                                </Link>
                            ) : (
                                <p className="text-ink mt-1 font-semibold">
                                    {dependent.title ?? 'Responsibility'}
                                </p>
                            )}
                            <p className="text-ink-soft mt-0.5 text-xs">
                                Owner:{' '}
                                {dependent.owner.name ?? 'Unknown member'}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <CardTitle>Agreement &amp; history</CardTitle>
                        <CardDescription>
                            Confirmation is explicit. A pending dependency is
                            shown for review but is not treated as agreed.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <dl className="space-y-4 text-sm">
                            <div>
                                <dt className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                                    Status
                                </dt>
                                <dd className="text-ink mt-1">
                                    {dependency.confirmed_at
                                        ? 'Confirmed'
                                        : 'Waiting for a family member to confirm'}
                                </dd>
                            </div>
                            {dependency.confirmed_at && (
                                <div>
                                    <dt className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                                        Confirmed
                                    </dt>
                                    <dd className="text-ink mt-1 font-mono text-xs">
                                        {formatDateTime(
                                            dependency.confirmed_at,
                                            household.timezone,
                                        )}
                                        {dependency.confirmed_by?.name
                                            ? ` · ${dependency.confirmed_by.name}`
                                            : ''}
                                    </dd>
                                </div>
                            )}
                            <div>
                                <dt className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                                    Recorded
                                </dt>
                                <dd className="text-ink mt-1 font-mono text-xs">
                                    {formatDateTime(
                                        dependency.created_at,
                                        household.timezone,
                                    )}
                                    {dependency.created_by?.name
                                        ? ` · ${dependency.created_by.name}`
                                        : ''}
                                </dd>
                            </div>
                            {dependency.explanation && (
                                <div>
                                    <dt className="text-ink-muted text-xs font-semibold tracking-wide uppercase">
                                        Explanation
                                    </dt>
                                    <dd className="text-ink-soft mt-1 leading-relaxed">
                                        {dependency.explanation}
                                    </dd>
                                </div>
                            )}
                        </dl>
                    </CardContent>
                </Card>
            </div>

            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                tone="default"
                title="Confirm this dependency?"
                description={`Confirm that “${source.title ?? 'the first responsibility'}” ${
                    relationTypeLabels[
                        dependency.relation_type
                    ]?.toLowerCase() ?? 'relates to'
                } “${dependent.title ?? 'the second responsibility'}”.`}
                confirmLabel="Confirm dependency"
                processing={processing}
                onConfirm={confirmDependency}
            />

            <ConfirmDialog
                open={deleteOpen}
                onOpenChange={setDeleteOpen}
                title="Remove this dependency?"
                description="The relationship between these responsibilities will be deleted. This cannot be undone."
                confirmLabel="Remove dependency"
                processing={processing}
                onConfirm={destroy}
            />
        </AuthenticatedLayout>
    );
}

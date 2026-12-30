import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { relationTypeLabels } from '@/lib/domain';
import { formatDateTime } from '@/lib/format';
import type { HouseholdSummary, Paginator } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowRight,
    CheckCircle2,
    GitBranch,
    Network,
    Plus,
    Trash2,
} from 'lucide-react';
import { useState } from 'react';

interface DependencyRow {
    id: number;
    relation_type: string;
    explanation?: string | null;
    confirmed_at?: string | null;
    created_at?: string | null;
    sourceResponsibility: { id?: number | null; title?: string | null };
    dependentResponsibility: { id?: number | null; title?: string | null };
    created_by?: { name?: string | null } | null;
    confirmed_by?: { name?: string | null } | null;
    can: { confirm: boolean; delete: boolean };
}

export default function DependencyIndex({
    household,
    dependencies,
    can,
}: {
    household: HouseholdSummary;
    dependencies: Paginator<DependencyRow>;
    can: { create: boolean };
}) {
    const [pendingDelete, setPendingDelete] = useState<DependencyRow | null>(
        null,
    );
    const [pendingConfirm, setPendingConfirm] = useState<DependencyRow | null>(
        null,
    );
    const [processing, setProcessing] = useState(false);

    const confirmDependency = () => {
        if (!pendingConfirm) {
            return;
        }
        setProcessing(true);
        router.post(
            route('households.dependencies.confirm', [
                household.id,
                pendingConfirm.id,
            ]),
            {},
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setPendingConfirm(null);
                },
            },
        );
    };

    const destroy = () => {
        if (!pendingDelete) {
            return;
        }
        setProcessing(true);
        router.delete(
            route('households.dependencies.destroy', [
                household.id,
                pendingDelete.id,
            ]),
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setPendingDelete(null);
                },
            },
        );
    };

    return (
        <AuthenticatedLayout household={household}>
            <Head title="Dependencies" />

            <PageHeader
                eyebrow="Dependencies"
                title="How responsibilities connect"
                description="Only relationships your family explicitly records and confirms are kept. FamiLiv does not invent dependencies on its own."
                actions={
                    <div className="flex flex-wrap gap-2">
                        <Button asChild variant="outline">
                            <Link
                                href={route(
                                    'households.ripple-map',
                                    household.id,
                                )}
                            >
                                <Network aria-hidden="true" />
                                Open Ripple Map
                            </Link>
                        </Button>
                        {can.create && (
                            <Button asChild>
                                <Link
                                    href={route(
                                        'households.dependencies.create',
                                        household.id,
                                    )}
                                >
                                    <Plus aria-hidden="true" />
                                    Add dependency
                                </Link>
                            </Button>
                        )}
                    </div>
                }
            />

            <div className="mt-8 space-y-5">
                {dependencies.data.length === 0 ? (
                    <EmptyState
                        icon={GitBranch}
                        title="No dependencies recorded"
                        description="Record when one responsibility must happen before another, or blocks or enables it. Confirm each relationship so the family agrees it applies."
                        action={
                            can.create ? (
                                <Button asChild>
                                    <Link
                                        href={route(
                                            'households.dependencies.create',
                                            household.id,
                                        )}
                                    >
                                        <Plus aria-hidden="true" />
                                        Add dependency
                                    </Link>
                                </Button>
                            ) : undefined
                        }
                    />
                ) : (
                    <>
                        <div className="grid gap-4">
                            {dependencies.data.map((dependency) => (
                                <Card
                                    key={dependency.id}
                                    className="hover:shadow-float p-5 transition-shadow"
                                >
                                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Link
                                                    href={route(
                                                        'households.dependencies.show',
                                                        [
                                                            household.id,
                                                            dependency.id,
                                                        ],
                                                    )}
                                                    className="text-ink hover:text-primary text-sm font-semibold"
                                                >
                                                    {dependency
                                                        .sourceResponsibility
                                                        .title ??
                                                        'Responsibility'}
                                                </Link>
                                                <Badge tone="info">
                                                    {relationTypeLabels[
                                                        dependency.relation_type
                                                    ] ??
                                                        dependency.relation_type}
                                                </Badge>
                                                <ArrowRight
                                                    className="text-ink-muted size-4"
                                                    aria-hidden="true"
                                                />
                                                <Link
                                                    href={route(
                                                        'households.dependencies.show',
                                                        [
                                                            household.id,
                                                            dependency.id,
                                                        ],
                                                    )}
                                                    className="text-ink hover:text-primary text-sm font-semibold"
                                                >
                                                    {dependency
                                                        .dependentResponsibility
                                                        .title ??
                                                        'Responsibility'}
                                                </Link>
                                            </div>

                                            {dependency.explanation && (
                                                <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                                                    {dependency.explanation}
                                                </p>
                                            )}

                                            <div className="text-ink-muted mt-3 flex flex-wrap items-center gap-2 text-xs">
                                                <Badge
                                                    tone={
                                                        dependency.confirmed_at
                                                            ? 'success'
                                                            : 'warning'
                                                    }
                                                >
                                                    {dependency.confirmed_at
                                                        ? 'Confirmed'
                                                        : 'Awaiting confirmation'}
                                                </Badge>
                                                {dependency.confirmed_at ? (
                                                    <span>
                                                        Confirmed by{' '}
                                                        {dependency.confirmed_by
                                                            ?.name ??
                                                            'a member'}{' '}
                                                        on{' '}
                                                        {formatDateTime(
                                                            dependency.confirmed_at,
                                                            household.timezone,
                                                        )}
                                                    </span>
                                                ) : (
                                                    <span>
                                                        Created by{' '}
                                                        {dependency.created_by
                                                            ?.name ??
                                                            'a member'}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 flex-wrap gap-2">
                                            {dependency.can.confirm && (
                                                <Button
                                                    type="button"
                                                    size="sm"
                                                    onClick={() =>
                                                        setPendingConfirm(
                                                            dependency,
                                                        )
                                                    }
                                                >
                                                    <CheckCircle2 aria-hidden="true" />
                                                    Confirm
                                                </Button>
                                            )}
                                            <Button
                                                asChild
                                                variant="outline"
                                                size="sm"
                                            >
                                                <Link
                                                    href={route(
                                                        'households.dependencies.show',
                                                        [
                                                            household.id,
                                                            dependency.id,
                                                        ],
                                                    )}
                                                >
                                                    Details
                                                </Link>
                                            </Button>
                                            {dependency.can.delete && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-danger hover:bg-danger-soft"
                                                    onClick={() =>
                                                        setPendingDelete(
                                                            dependency,
                                                        )
                                                    }
                                                >
                                                    <Trash2 aria-hidden="true" />
                                                    Remove
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                </Card>
                            ))}
                        </div>

                        <Pagination paginator={dependencies} />
                    </>
                )}
            </div>

            <ConfirmDialog
                open={pendingConfirm !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingConfirm(null);
                    }
                }}
                tone="default"
                title="Confirm this dependency?"
                description={`Confirm that “${
                    pendingConfirm?.sourceResponsibility.title ?? 'one item'
                }” ${
                    relationTypeLabels[
                        pendingConfirm?.relation_type ?? ''
                    ]?.toLowerCase() ?? 'relates to'
                } “${
                    pendingConfirm?.dependentResponsibility.title ?? 'another'
                }”. Only confirmed dependencies are treated as family agreement.`}
                confirmLabel="Confirm dependency"
                processing={processing}
                onConfirm={confirmDependency}
            />

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDelete(null);
                    }
                }}
                title="Remove this dependency?"
                description="The relationship between these responsibilities will be deleted. This cannot be undone."
                confirmLabel="Remove dependency"
                processing={processing}
                onConfirm={destroy}
            />
        </AuthenticatedLayout>
    );
}

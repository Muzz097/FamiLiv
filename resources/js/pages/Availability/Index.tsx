import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import {
    availabilityStatusLabels,
    availabilityStatusTones,
    labelFor,
    reasonCategoryLabels,
} from '@/lib/domain';
import { formatDateTime, formatRelative } from '@/lib/format';
import type { HouseholdSummary, Paginator } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import { CalendarClock, Network, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';

interface AvailabilityRow {
    id: number;
    membership_id: number;
    starts_at?: string | null;
    ends_at?: string | null;
    status: string;
    reason_category?: string | null;
    note?: string | null;
    capacity_percentage?: number | null;
    created_at?: string | null;
    membership: {
        id?: number | null;
        user: { name?: string | null };
    };
    can: { update: boolean; delete: boolean };
}

export default function AvailabilityIndex({
    household,
    availabilities,
    can,
}: {
    household: HouseholdSummary;
    availabilities: Paginator<AvailabilityRow>;
    can: { create: boolean };
}) {
    const [pendingDelete, setPendingDelete] = useState<AvailabilityRow | null>(
        null,
    );
    const [deleting, setDeleting] = useState(false);

    const destroy = () => {
        if (!pendingDelete) {
            return;
        }
        setDeleting(true);
        router.delete(
            route('households.availability.destroy', [
                household.id,
                pendingDelete.id,
            ]),
            {
                preserveScroll: true,
                onFinish: () => {
                    setDeleting(false);
                    setPendingDelete(null);
                },
            },
        );
    };

    return (
        <AuthenticatedLayout household={household}>
            <Head title="Availability" />

            <PageHeader
                eyebrow="Availability"
                title="Who is available, limited, or away"
                description="Recorded windows help the household plan around real capacity. Missing records are treated as unknown, not as full availability."
                actions={
                    can.create ? (
                        <Button asChild>
                            <Link
                                href={route(
                                    'households.availability.create',
                                    household.id,
                                )}
                            >
                                <Plus aria-hidden="true" />
                                Record availability
                            </Link>
                        </Button>
                    ) : undefined
                }
            />

            <div className="mt-8 space-y-5">
                {availabilities.data.length === 0 ? (
                    <EmptyState
                        icon={CalendarClock}
                        title="No availability recorded yet"
                        description="Add a window when a member is available, limited, or unavailable so future changes can be planned with context."
                        action={
                            can.create ? (
                                <Button asChild>
                                    <Link
                                        href={route(
                                            'households.availability.create',
                                            household.id,
                                        )}
                                    >
                                        <Plus aria-hidden="true" />
                                        Record availability
                                    </Link>
                                </Button>
                            ) : undefined
                        }
                    />
                ) : (
                    <>
                        <div className="grid gap-4">
                            {availabilities.data.map((availability) => (
                                <Card
                                    key={availability.id}
                                    className="hover:shadow-float p-5 transition-shadow"
                                >
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h2 className="text-ink text-lg font-semibold">
                                                    {availability.membership
                                                        .user.name ?? 'Member'}
                                                </h2>
                                                <Badge
                                                    tone={
                                                        availabilityStatusTones[
                                                            availability.status
                                                        ] ?? 'neutral'
                                                    }
                                                >
                                                    {availabilityStatusLabels[
                                                        availability.status
                                                    ] ?? availability.status}
                                                    {availability.status ===
                                                        'limited' &&
                                                    availability.capacity_percentage !==
                                                        null &&
                                                    availability.capacity_percentage !==
                                                        undefined
                                                        ? ` (${availability.capacity_percentage}%)`
                                                        : ''}
                                                </Badge>
                                            </div>

                                            <p className="text-ink-soft mt-2 font-mono text-xs">
                                                {formatDateTime(
                                                    availability.starts_at,
                                                    household.timezone,
                                                )}{' '}
                                                –{' '}
                                                {formatDateTime(
                                                    availability.ends_at,
                                                    household.timezone,
                                                )}
                                            </p>

                                            {availability.note && (
                                                <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                                                    {availability.note}
                                                </p>
                                            )}

                                            <div className="text-ink-muted mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                                                {availability.reason_category && (
                                                    <span>
                                                        Reason:{' '}
                                                        <strong className="text-ink-soft font-semibold">
                                                            {labelFor(
                                                                reasonCategoryLabels,
                                                                availability.reason_category,
                                                            )}
                                                        </strong>
                                                    </span>
                                                )}
                                                {availability.created_at && (
                                                    <span>
                                                        Recorded{' '}
                                                        {formatRelative(
                                                            availability.created_at,
                                                        )}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 flex-wrap gap-2">
                                            {(availability.status ===
                                                'unavailable' ||
                                                availability.status ===
                                                    'limited') &&
                                                availability.membership.id && (
                                                    <Button
                                                        asChild
                                                        variant="outline"
                                                        size="sm"
                                                    >
                                                        <Link
                                                            href={`${route('households.ripple-map', household.id)}?member=${availability.membership.id}`}
                                                        >
                                                            <Network aria-hidden="true" />
                                                            Check impact
                                                        </Link>
                                                    </Button>
                                                )}
                                            {availability.can.update && (
                                                <Button
                                                    asChild
                                                    variant="outline"
                                                    size="sm"
                                                >
                                                    <Link
                                                        href={route(
                                                            'households.availability.edit',
                                                            [
                                                                household.id,
                                                                availability.id,
                                                            ],
                                                        )}
                                                    >
                                                        <Pencil aria-hidden="true" />
                                                        Edit
                                                    </Link>
                                                </Button>
                                            )}
                                            {availability.can.delete && (
                                                <Button
                                                    type="button"
                                                    variant="ghost"
                                                    size="sm"
                                                    className="text-danger hover:bg-danger-soft"
                                                    onClick={() =>
                                                        setPendingDelete(
                                                            availability,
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

                        <Pagination paginator={availabilities} />
                    </>
                )}
            </div>

            <ConfirmDialog
                open={pendingDelete !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setPendingDelete(null);
                    }
                }}
                title="Remove this availability window?"
                description={`The availability record for ${
                    pendingDelete?.membership.user.name ?? 'this member'
                } will be removed. This cannot be undone.`}
                confirmLabel="Remove availability"
                processing={deleting}
                onConfirm={destroy}
            />
        </AuthenticatedLayout>
    );
}

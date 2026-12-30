import { PageHeader } from '@/components/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Pagination } from '@/components/ui/pagination';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import {
    priorityLabels,
    priorityTones,
    responsibilityStatusLabels,
    responsibilityStatusTones,
} from '@/lib/domain';
import { formatDateTime } from '@/lib/format';
import type { HouseholdSummary, Member, Paginator } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, ListChecks, Plus } from 'lucide-react';

interface ResponsibilityRow {
    id: number;
    title: string;
    description?: string | null;
    category?: string | null;
    status: string;
    priority: string;
    scheduled_start_at?: string | null;
    due_at?: string | null;
    estimated_duration_minutes?: number | null;
    effort_level?: string | null;
    owner: Member | null;
    backup: Member | null;
    can: { update: boolean; delete: boolean };
}

export default function ResponsibilityIndex({
    household,
    responsibilities,
    can,
}: {
    household: HouseholdSummary;
    responsibilities: Paginator<ResponsibilityRow>;
    can: { create: boolean };
}) {
    return (
        <AuthenticatedLayout household={household}>
            <Head title="Responsibilities" />

            <PageHeader
                eyebrow="Responsibilities"
                title="What the household is responsible for"
                description="Ownership, backups, schedules, and effort context — visible so changes can be handled with care."
                actions={
                    can.create ? (
                        <Button asChild>
                            <Link
                                href={route(
                                    'households.responsibilities.create',
                                    household.id,
                                )}
                            >
                                <Plus aria-hidden="true" />
                                New responsibility
                            </Link>
                        </Button>
                    ) : undefined
                }
            />

            <div className="mt-8 space-y-5">
                {responsibilities.data.length === 0 ? (
                    <EmptyState
                        icon={ListChecks}
                        title="No responsibilities yet"
                        description="Add the first responsibility with an owner and schedule. You can add a backup and effort estimates to make future changes easier."
                        action={
                            can.create ? (
                                <Button asChild>
                                    <Link
                                        href={route(
                                            'households.responsibilities.create',
                                            household.id,
                                        )}
                                    >
                                        <Plus aria-hidden="true" />
                                        Create responsibility
                                    </Link>
                                </Button>
                            ) : undefined
                        }
                    />
                ) : (
                    <>
                        <div className="grid gap-4">
                            {responsibilities.data.map((responsibility) => (
                                <Card
                                    key={responsibility.id}
                                    className="hover:shadow-float p-5 transition-shadow"
                                >
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                                        <div className="min-w-0 flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <Link
                                                    href={route(
                                                        'households.responsibilities.show',
                                                        [
                                                            household.id,
                                                            responsibility.id,
                                                        ],
                                                    )}
                                                    className="text-ink hover:text-primary text-lg font-semibold"
                                                >
                                                    {responsibility.title}
                                                </Link>
                                                <Badge
                                                    tone={
                                                        responsibilityStatusTones[
                                                            responsibility
                                                                .status
                                                        ] ?? 'neutral'
                                                    }
                                                >
                                                    {responsibilityStatusLabels[
                                                        responsibility.status
                                                    ] ?? responsibility.status}
                                                </Badge>
                                                <Badge
                                                    tone={
                                                        priorityTones[
                                                            responsibility
                                                                .priority
                                                        ] ?? 'neutral'
                                                    }
                                                >
                                                    {priorityLabels[
                                                        responsibility.priority
                                                    ] ??
                                                        responsibility.priority}
                                                </Badge>
                                            </div>

                                            {responsibility.description && (
                                                <p className="text-ink-soft mt-2 line-clamp-2 text-sm leading-relaxed">
                                                    {responsibility.description}
                                                </p>
                                            )}

                                            <div className="text-ink-soft mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs">
                                                <span>
                                                    Owner:{' '}
                                                    <strong className="text-ink font-semibold">
                                                        {responsibility.owner
                                                            ?.user.name ??
                                                            'Unknown'}
                                                    </strong>
                                                </span>
                                                <span>
                                                    Backup:{' '}
                                                    <strong className="text-ink font-semibold">
                                                        {responsibility.backup
                                                            ?.user.name ??
                                                            'None assigned'}
                                                    </strong>
                                                </span>
                                                {responsibility.due_at && (
                                                    <span>
                                                        Due:{' '}
                                                        <strong className="text-ink font-mono font-medium">
                                                            {formatDateTime(
                                                                responsibility.due_at,
                                                                household.timezone,
                                                            )}
                                                        </strong>
                                                    </span>
                                                )}
                                                {responsibility.estimated_duration_minutes && (
                                                    <span>
                                                        Duration:{' '}
                                                        {
                                                            responsibility.estimated_duration_minutes
                                                        }{' '}
                                                        min
                                                    </span>
                                                )}
                                                {responsibility.category && (
                                                    <span>
                                                        Category:{' '}
                                                        {
                                                            responsibility.category
                                                        }
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <Button
                                            asChild
                                            variant="outline"
                                            size="sm"
                                            className="shrink-0"
                                        >
                                            <Link
                                                href={route(
                                                    'households.responsibilities.show',
                                                    [
                                                        household.id,
                                                        responsibility.id,
                                                    ],
                                                )}
                                            >
                                                Details
                                                <ArrowRight aria-hidden="true" />
                                            </Link>
                                        </Button>
                                    </div>
                                </Card>
                            ))}
                        </div>

                        <Pagination paginator={responsibilities} />
                    </>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

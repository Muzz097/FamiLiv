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
import { EmptyState } from '@/components/ui/empty-state';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { roleLabel } from '@/lib/domain';
import type { Household } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowRight, House, Plus, UsersRound } from 'lucide-react';

export default function HouseholdIndex({
    households,
}: {
    households: Household[];
}) {
    return (
        <AuthenticatedLayout>
            <Head title="Households" />

            <PageHeader
                eyebrow="Your households"
                title="Households you belong to"
                description="You only see households where you have an active membership. Each household keeps its own responsibilities, availability, and dependencies."
                actions={
                    <Button asChild>
                        <Link href={route('households.create')}>
                            <Plus aria-hidden="true" />
                            New household
                        </Link>
                    </Button>
                }
            />

            <div className="mt-8">
                {households.length === 0 ? (
                    <EmptyState
                        icon={House}
                        title="No households yet"
                        description="Create a household to start organizing responsibilities and availability, or accept an invitation from your family."
                        action={
                            <Button asChild>
                                <Link href={route('households.create')}>
                                    <Plus aria-hidden="true" />
                                    Create household
                                </Link>
                            </Button>
                        }
                    />
                ) : (
                    <div className="grid gap-5 md:grid-cols-2">
                        {households.map((household) => (
                            <Card key={household.id} className="flex flex-col">
                                <CardHeader className="flex-1">
                                    <div className="flex items-start justify-between gap-3">
                                        <span className="bg-mint/55 text-success flex size-10 items-center justify-center rounded-xl">
                                            <House
                                                className="size-5"
                                                aria-hidden="true"
                                            />
                                        </span>
                                        <Badge tone="info">
                                            {roleLabel(household.role)}
                                        </Badge>
                                    </div>
                                    <CardTitle className="mt-2">
                                        {household.name}
                                    </CardTitle>
                                    <CardDescription>
                                        Timezone: {household.timezone}
                                    </CardDescription>
                                    <p className="text-ink-muted mt-2 flex items-center gap-1.5 text-xs">
                                        <UsersRound
                                            className="size-3.5"
                                            aria-hidden="true"
                                        />
                                        {household.members_count ?? 0} active{' '}
                                        {(household.members_count ?? 0) === 1
                                            ? 'member'
                                            : 'members'}
                                    </p>
                                </CardHeader>
                                <CardContent className="flex flex-wrap gap-2">
                                    <Button asChild>
                                        <Link
                                            href={route(
                                                'households.dashboard',
                                                household.id,
                                            )}
                                        >
                                            Open dashboard
                                            <ArrowRight aria-hidden="true" />
                                        </Link>
                                    </Button>
                                    <Button asChild variant="outline">
                                        <Link
                                            href={route(
                                                'households.show',
                                                household.id,
                                            )}
                                        >
                                            Members
                                        </Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}

import { AvailabilityForm } from '@/components/availability-form';
import { PageHeader } from '@/components/page-header';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import type { HouseholdSummary, Member } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

export default function AvailabilityCreate({
    household,
    members,
}: {
    household: HouseholdSummary;
    members: Member[];
}) {
    return (
        <AuthenticatedLayout household={household}>
            <Head title="Record availability" />

            <div className="mx-auto max-w-3xl">
                <PageHeader
                    eyebrow="Availability"
                    title="Record availability"
                    description="Add a window when a household member is available, limited, or unavailable."
                    actions={
                        <Button asChild variant="outline">
                            <Link
                                href={route(
                                    'households.availability.index',
                                    household.id,
                                )}
                            >
                                <ArrowLeft aria-hidden="true" />
                                Back to list
                            </Link>
                        </Button>
                    }
                />

                <div className="mt-8">
                    {members.length === 0 ? (
                        <EmptyState
                            icon={undefined}
                            title="No active members"
                            description="There are no active memberships in this household to record availability for."
                        />
                    ) : (
                        <>
                            <Alert tone="info" className="mb-5">
                                Availability is optional context. Members can
                                choose a broad reason without sharing personal
                                details.
                            </Alert>
                            <AvailabilityForm
                                household={household}
                                members={members}
                            />
                        </>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

import {
    AvailabilityForm,
    type AvailabilityFormValues,
} from '@/components/availability-form';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import type { HouseholdSummary, Member } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

export default function AvailabilityEdit({
    household,
    availability,
    members,
}: {
    household: HouseholdSummary;
    availability: AvailabilityFormValues & { id: number };
    members: Member[];
}) {
    return (
        <AuthenticatedLayout household={household}>
            <Head title="Edit availability" />

            <div className="mx-auto max-w-3xl">
                <PageHeader
                    eyebrow="Availability"
                    title="Edit availability"
                    description={`Update this window for ${
                        availability.membership_id
                            ? 'the selected member'
                            : 'a household member'
                    }. Times are shown in ${household.timezone}.`}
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
                    <AvailabilityForm
                        household={household}
                        members={members}
                        availability={availability}
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

import { PageHeader } from '@/components/page-header';
import {
    ResponsibilityForm,
    type ResponsibilityFormValues,
} from '@/components/responsibility-form';
import { Button } from '@/components/ui/button';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import type { HouseholdSummary, Member } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

export default function ResponsibilityEdit({
    household,
    responsibility,
    members,
}: {
    household: HouseholdSummary;
    responsibility: ResponsibilityFormValues & { id: number };
    members: Member[];
}) {
    return (
        <AuthenticatedLayout household={household}>
            <Head title={`Edit ${responsibility.title}`} />

            <div className="mx-auto max-w-3xl">
                <PageHeader
                    eyebrow="Responsibilities"
                    title="Edit responsibility"
                    description="Update ownership, backup, schedule, or effort context."
                    actions={
                        <Button asChild variant="outline">
                            <Link
                                href={route(
                                    'households.responsibilities.show',
                                    [household.id, responsibility.id],
                                )}
                            >
                                <ArrowLeft aria-hidden="true" />
                                Back to responsibility
                            </Link>
                        </Button>
                    }
                />

                <div className="mt-8">
                    <ResponsibilityForm
                        household={household}
                        members={members}
                        responsibility={responsibility}
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

import { PageHeader } from '@/components/page-header';
import { ResponsibilityForm } from '@/components/responsibility-form';
import { Button } from '@/components/ui/button';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import type { HouseholdSummary, Member } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';

export default function ResponsibilityCreate({
    household,
    members,
}: {
    household: HouseholdSummary;
    members: Member[];
}) {
    return (
        <AuthenticatedLayout household={household}>
            <Head title="New responsibility" />

            <div className="mx-auto max-w-3xl">
                <PageHeader
                    eyebrow="Responsibilities"
                    title="Create a responsibility"
                    description="Give the household a shared understanding of what needs to happen, who owns it, and when."
                    actions={
                        <Button asChild variant="outline">
                            <Link
                                href={route(
                                    'households.responsibilities.index',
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
                    <ResponsibilityForm
                        household={household}
                        members={members}
                    />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

import { PageHeader } from '@/components/page-header';
import { TimezoneSelect } from '@/components/timezone-select';
import { Alert } from '@/components/ui/alert';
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
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ArrowLeft, Save, TriangleAlert } from 'lucide-react';
import type { FormEventHandler } from 'react';
import { useState } from 'react';

export default function HouseholdEdit({
    household,
    can,
}: {
    household: { id: number; name: string; timezone: string };
    can: { delete: boolean; deleteBlocked: boolean };
}) {
    const [confirmingDelete, setConfirmingDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const { data, setData, patch, processing, errors } = useForm({
        name: household.name,
        timezone: household.timezone,
    });

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        patch(route('households.update', household.id));
    };

    const householdError = (
        errors as Partial<Record<string, string | undefined>>
    ).household;

    const destroy = () => {
        setDeleting(true);
        router.delete(route('households.destroy', household.id), {
            onFinish: () => setDeleting(false),
            onSuccess: () => setConfirmingDelete(false),
        });
    };

    return (
        <AuthenticatedLayout household={household}>
            <Head title={`Edit ${household.name}`} />

            <div className="mx-auto max-w-2xl">
                <PageHeader
                    eyebrow="Household settings"
                    title="Edit household"
                    description="Update the name or timezone your family sees."
                    actions={
                        <Button asChild variant="outline">
                            <Link href={route('households.show', household.id)}>
                                <ArrowLeft aria-hidden="true" />
                                Back to household
                            </Link>
                        </Button>
                    }
                />

                <Card className="mt-8">
                    <CardHeader>
                        <CardTitle>Household details</CardTitle>
                        <CardDescription>
                            Only household owners can change these settings.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form
                            onSubmit={submit}
                            className="space-y-5"
                            noValidate
                        >
                            <Field
                                label="Household name"
                                htmlFor="name"
                                error={errors.name}
                                required
                            >
                                <Input
                                    id="name"
                                    name="name"
                                    value={data.name}
                                    onChange={(event) =>
                                        setData('name', event.target.value)
                                    }
                                />
                            </Field>

                            <Field
                                label="Timezone"
                                htmlFor="timezone"
                                error={errors.timezone}
                                required
                            >
                                <TimezoneSelect
                                    id="timezone"
                                    name="timezone"
                                    value={data.timezone}
                                    onChange={(event) =>
                                        setData('timezone', event.target.value)
                                    }
                                />
                            </Field>

                            <div className="flex flex-wrap gap-3 pt-2">
                                <Button type="submit" disabled={processing}>
                                    <Save aria-hidden="true" />
                                    {processing ? 'Saving…' : 'Save changes'}
                                </Button>
                                <Button asChild variant="outline">
                                    <Link
                                        href={route(
                                            'households.show',
                                            household.id,
                                        )}
                                    >
                                        Cancel
                                    </Link>
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>

                {can.delete && (
                    <Card className="border-danger/30 mt-6">
                        <CardHeader>
                            <CardTitle className="text-danger flex items-center gap-2 text-lg">
                                <TriangleAlert
                                    className="size-4"
                                    aria-hidden="true"
                                />
                                Delete household
                            </CardTitle>
                            <CardDescription>
                                Deleting a household permanently removes its
                                responsibilities, availability, and
                                dependencies.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {householdError && (
                                <Alert tone="danger">{householdError}</Alert>
                            )}
                            {can.deleteBlocked ? (
                                <p className="text-ink-soft text-sm leading-relaxed">
                                    This household still has other active
                                    members. Remove other members before
                                    deleting the household.
                                </p>
                            ) : (
                                <Button
                                    type="button"
                                    variant="destructive"
                                    onClick={() => setConfirmingDelete(true)}
                                >
                                    Delete household
                                </Button>
                            )}
                        </CardContent>
                    </Card>
                )}
            </div>

            <ConfirmDialog
                open={confirmingDelete}
                onOpenChange={setConfirmingDelete}
                title={`Delete ${household.name}?`}
                description="This permanently removes the household and all responsibilities, availability entries, and dependencies inside it. This cannot be undone."
                confirmLabel="Delete household"
                processing={deleting}
                onConfirm={destroy}
            />
        </AuthenticatedLayout>
    );
}

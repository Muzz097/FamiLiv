import { PageHeader } from '@/components/page-header';
import { TimezoneSelect } from '@/components/timezone-select';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { localTimezone } from '@/lib/format';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, House } from 'lucide-react';
import type { FormEventHandler } from 'react';

export default function HouseholdCreate() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        timezone: localTimezone(),
    });

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        post(route('households.store'));
    };

    return (
        <AuthenticatedLayout>
            <Head title="Create household" />

            <div className="mx-auto max-w-2xl">
                <PageHeader
                    eyebrow="New household"
                    title="Create a household"
                    description="You will become the household owner. You can invite other members once the household exists."
                />

                <Card className="mt-8">
                    <CardHeader>
                        <span className="bg-mint/55 text-success mb-2 flex size-10 items-center justify-center rounded-xl">
                            <House className="size-5" aria-hidden="true" />
                        </span>
                        <CardTitle>Household details</CardTitle>
                        <CardDescription>
                            Choose a name your family recognizes and the
                            timezone used to display schedules.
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
                                    autoFocus
                                    placeholder="Our household"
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

                            <div className="flex flex-wrap items-center gap-3 pt-2">
                                <Button type="submit" disabled={processing}>
                                    {processing
                                        ? 'Creating household…'
                                        : 'Create household'}
                                </Button>
                                <Button asChild variant="outline">
                                    <Link href={route('households.index')}>
                                        <ArrowLeft aria-hidden="true" />
                                        Cancel
                                    </Link>
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </AuthenticatedLayout>
    );
}

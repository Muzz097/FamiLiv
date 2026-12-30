import { PageHeader } from '@/components/page-header';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Field } from '@/components/ui/field';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AuthenticatedLayout from '@/layouts/AuthenticatedLayout';
import { relationTypeLabels } from '@/lib/domain';
import type { HouseholdSummary } from '@/types';
import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Save } from 'lucide-react';
import type { FormEventHandler } from 'react';

interface ResponsibilityOption {
    id: number;
    title: string;
    status: string;
    owner: { user: { name?: string | null } };
}

export default function DependencyCreate({
    household,
    responsibilities,
}: {
    household: HouseholdSummary;
    responsibilities: ResponsibilityOption[];
}) {
    const { data, setData, post, processing, errors } = useForm({
        source_responsibility_id: '',
        dependent_responsibility_id: '',
        relation_type: 'must_complete_first',
        explanation: '',
    });

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        post(route('households.dependencies.store', household.id));
    };

    const canCreate = responsibilities.length >= 2;
    const dependencyError = (
        errors as Partial<Record<string, string | undefined>>
    ).dependency;

    return (
        <AuthenticatedLayout household={household}>
            <Head title="Add dependency" />

            <div className="mx-auto max-w-3xl">
                <PageHeader
                    eyebrow="Dependencies"
                    title="Record a dependency"
                    description="Connect two responsibilities with an explicit relationship. The family confirms it before it counts as agreed."
                    actions={
                        <Button asChild variant="outline">
                            <Link
                                href={route(
                                    'households.dependencies.index',
                                    household.id,
                                )}
                            >
                                <ArrowLeft aria-hidden="true" />
                                Back to list
                            </Link>
                        </Button>
                    }
                />

                <div className="mt-8 space-y-5">
                    {dependencyError && (
                        <Alert tone="danger" title="Dependency not recorded">
                            {dependencyError}
                        </Alert>
                    )}

                    {!canCreate ? (
                        <Alert
                            tone="info"
                            title="At least two responsibilities are needed"
                        >
                            Add another responsibility first, then return here
                            to record how they relate.
                        </Alert>
                    ) : (
                        <Card>
                            <CardHeader>
                                <CardTitle>Relationship details</CardTitle>
                                <CardDescription>
                                    Explain the connection briefly so other
                                    members understand why it matters.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <form
                                    onSubmit={submit}
                                    className="space-y-6"
                                    noValidate
                                >
                                    <Field
                                        label="First responsibility"
                                        htmlFor="source_responsibility_id"
                                        error={errors.source_responsibility_id}
                                        hint="The responsibility that happens first or enables the other."
                                        required
                                    >
                                        <Select
                                            value={
                                                data.source_responsibility_id ||
                                                undefined
                                            }
                                            onValueChange={(value) =>
                                                setData(
                                                    'source_responsibility_id',
                                                    value,
                                                )
                                            }
                                        >
                                            <SelectTrigger id="source_responsibility_id">
                                                <SelectValue placeholder="Select a responsibility" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {responsibilities.map(
                                                    (responsibility) => (
                                                        <SelectItem
                                                            key={
                                                                responsibility.id
                                                            }
                                                            value={String(
                                                                responsibility.id,
                                                            )}
                                                        >
                                                            {
                                                                responsibility.title
                                                            }
                                                            {responsibility
                                                                .owner.user.name
                                                                ? ` · ${responsibility.owner.user.name}`
                                                                : ''}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </Field>

                                    <Field
                                        label="Relationship"
                                        htmlFor="relation_type"
                                        error={errors.relation_type}
                                        required
                                    >
                                        <Select
                                            value={data.relation_type}
                                            onValueChange={(value) =>
                                                setData('relation_type', value)
                                            }
                                        >
                                            <SelectTrigger id="relation_type">
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {Object.entries(
                                                    relationTypeLabels,
                                                ).map(([value, label]) => (
                                                    <SelectItem
                                                        key={value}
                                                        value={value}
                                                    >
                                                        {label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </Field>

                                    <Field
                                        label="Second responsibility"
                                        htmlFor="dependent_responsibility_id"
                                        error={
                                            errors.dependent_responsibility_id
                                        }
                                        hint="The responsibility that depends on the first."
                                        required
                                    >
                                        <Select
                                            value={
                                                data.dependent_responsibility_id ||
                                                undefined
                                            }
                                            onValueChange={(value) =>
                                                setData(
                                                    'dependent_responsibility_id',
                                                    value,
                                                )
                                            }
                                        >
                                            <SelectTrigger id="dependent_responsibility_id">
                                                <SelectValue placeholder="Select a responsibility" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {responsibilities.map(
                                                    (responsibility) => (
                                                        <SelectItem
                                                            key={
                                                                responsibility.id
                                                            }
                                                            value={String(
                                                                responsibility.id,
                                                            )}
                                                        >
                                                            {
                                                                responsibility.title
                                                            }
                                                            {responsibility
                                                                .owner.user.name
                                                                ? ` · ${responsibility.owner.user.name}`
                                                                : ''}
                                                        </SelectItem>
                                                    ),
                                                )}
                                            </SelectContent>
                                        </Select>
                                    </Field>

                                    <Field
                                        label="Explanation (optional)"
                                        htmlFor="explanation"
                                        error={errors.explanation}
                                        hint="Why do these responsibilities depend on each other?"
                                    >
                                        <Textarea
                                            id="explanation"
                                            name="explanation"
                                            value={data.explanation}
                                            rows={4}
                                            placeholder="e.g., Groceries must be bought before meal preparation can start."
                                            onChange={(event) =>
                                                setData(
                                                    'explanation',
                                                    event.target.value,
                                                )
                                            }
                                        />
                                    </Field>

                                    <div className="border-line flex flex-wrap items-center gap-3 border-t pt-5">
                                        <Button
                                            type="submit"
                                            disabled={processing}
                                        >
                                            <Save aria-hidden="true" />
                                            {processing
                                                ? 'Saving…'
                                                : 'Record dependency'}
                                        </Button>
                                        <Button asChild variant="outline">
                                            <Link
                                                href={route(
                                                    'households.dependencies.index',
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
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

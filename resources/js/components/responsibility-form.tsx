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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { fromDateTimeLocal, toDateTimeLocal } from '@/lib/format';
import type { HouseholdSummary, Member } from '@/types';
import { Link, useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';
import type { FormEventHandler } from 'react';

export interface ResponsibilityFormValues {
    id?: number;
    title: string;
    description?: string | null;
    owner_membership_id: number | string;
    backup_membership_id?: number | string | null;
    category?: string | null;
    status: string;
    scheduled_start_at?: string | null;
    due_at?: string | null;
    estimated_duration_minutes?: number | string | null;
    effort_level?: string | null;
    planning_load?: number | string | null;
    coordination_load?: number | string | null;
    priority: string;
}

export function ResponsibilityForm({
    household,
    members,
    responsibility,
}: {
    household: HouseholdSummary;
    members: Member[];
    responsibility?: ResponsibilityFormValues;
}) {
    const isEdit = Boolean(responsibility?.id);

    const { data, setData, post, put, processing, errors, transform } = useForm(
        {
            title: responsibility?.title ?? '',
            description: responsibility?.description ?? '',
            owner_membership_id:
                responsibility?.owner_membership_id !== undefined
                    ? String(responsibility.owner_membership_id)
                    : '',
            backup_membership_id: responsibility?.backup_membership_id
                ? String(responsibility.backup_membership_id)
                : 'none',
            category: responsibility?.category ?? '',
            status: responsibility?.status ?? 'planned',
            scheduled_start_at: toDateTimeLocal(
                responsibility?.scheduled_start_at,
                household.timezone,
            ),
            due_at: toDateTimeLocal(responsibility?.due_at, household.timezone),
            estimated_duration_minutes:
                responsibility?.estimated_duration_minutes !== null &&
                responsibility?.estimated_duration_minutes !== undefined
                    ? String(responsibility.estimated_duration_minutes)
                    : '',
            effort_level: responsibility?.effort_level ?? 'none',
            planning_load:
                responsibility?.planning_load !== null &&
                responsibility?.planning_load !== undefined
                    ? String(responsibility.planning_load)
                    : '',
            coordination_load:
                responsibility?.coordination_load !== null &&
                responsibility?.coordination_load !== undefined
                    ? String(responsibility.coordination_load)
                    : '',
            priority: responsibility?.priority ?? 'medium',
        },
    );

    const submit: FormEventHandler = (event) => {
        event.preventDefault();

        transform((current) => ({
            ...current,
            backup_membership_id:
                current.backup_membership_id === 'none'
                    ? ''
                    : current.backup_membership_id,
            effort_level:
                current.effort_level === 'none' ? '' : current.effort_level,
            scheduled_start_at:
                fromDateTimeLocal(
                    current.scheduled_start_at,
                    household.timezone,
                ) ?? '',
            due_at: fromDateTimeLocal(current.due_at, household.timezone) ?? '',
        }));

        if (isEdit && responsibility?.id) {
            put(
                route('households.responsibilities.update', [
                    household.id,
                    responsibility.id,
                ]),
            );
        } else {
            post(route('households.responsibilities.store', household.id));
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Responsibility details</CardTitle>
                <CardDescription>
                    Clear ownership and realistic effort help the family
                    rebalance later without guessing.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={submit} className="space-y-6" noValidate>
                    <Field
                        label="Title"
                        htmlFor="title"
                        error={errors.title}
                        required
                    >
                        <Input
                            id="title"
                            name="title"
                            value={data.title}
                            autoFocus
                            placeholder="e.g., Weekly grocery shopping"
                            onChange={(event) =>
                                setData('title', event.target.value)
                            }
                        />
                    </Field>

                    <Field
                        label="Description"
                        htmlFor="description"
                        error={errors.description}
                        hint="Optional context, instructions, or what done looks like."
                    >
                        <Textarea
                            id="description"
                            name="description"
                            value={data.description}
                            rows={4}
                            placeholder="Add helpful context for this responsibility"
                            onChange={(event) =>
                                setData('description', event.target.value)
                            }
                        />
                    </Field>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field
                            label="Primary owner"
                            htmlFor="owner_membership_id"
                            error={errors.owner_membership_id}
                            required
                        >
                            <Select
                                value={data.owner_membership_id || undefined}
                                onValueChange={(value) =>
                                    setData('owner_membership_id', value)
                                }
                            >
                                <SelectTrigger
                                    id="owner_membership_id"
                                    aria-invalid={
                                        errors.owner_membership_id
                                            ? true
                                            : undefined
                                    }
                                >
                                    <SelectValue placeholder="Select a member" />
                                </SelectTrigger>
                                <SelectContent>
                                    {members.map((member) => (
                                        <SelectItem
                                            key={member.id}
                                            value={String(member.id)}
                                        >
                                            {member.user.name ?? 'Member'}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field
                            label="Backup member"
                            htmlFor="backup_membership_id"
                            error={errors.backup_membership_id}
                            hint="Optional. A backup does not transfer ownership."
                        >
                            <Select
                                value={data.backup_membership_id}
                                onValueChange={(value) =>
                                    setData('backup_membership_id', value)
                                }
                            >
                                <SelectTrigger
                                    id="backup_membership_id"
                                    aria-invalid={
                                        errors.backup_membership_id
                                            ? true
                                            : undefined
                                    }
                                >
                                    <SelectValue placeholder="No backup" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">
                                        No backup
                                    </SelectItem>
                                    {members.map((member) => (
                                        <SelectItem
                                            key={member.id}
                                            value={String(member.id)}
                                        >
                                            {member.user.name ?? 'Member'}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </Field>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-3">
                        <Field
                            label="Status"
                            htmlFor="status"
                            error={errors.status}
                            required
                        >
                            <Select
                                value={data.status}
                                onValueChange={(value) =>
                                    setData('status', value)
                                }
                            >
                                <SelectTrigger id="status">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="planned">
                                        Planned
                                    </SelectItem>
                                    <SelectItem value="active">
                                        Active
                                    </SelectItem>
                                    <SelectItem value="completed">
                                        Completed
                                    </SelectItem>
                                    <SelectItem value="cancelled">
                                        Cancelled
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field
                            label="Priority"
                            htmlFor="priority"
                            error={errors.priority}
                            required
                        >
                            <Select
                                value={data.priority}
                                onValueChange={(value) =>
                                    setData('priority', value)
                                }
                            >
                                <SelectTrigger id="priority">
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="low">Low</SelectItem>
                                    <SelectItem value="medium">
                                        Medium
                                    </SelectItem>
                                    <SelectItem value="high">High</SelectItem>
                                    <SelectItem value="critical">
                                        Critical
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field
                            label="Category"
                            htmlFor="category"
                            error={errors.category}
                        >
                            <Input
                                id="category"
                                name="category"
                                value={data.category}
                                placeholder="Home, childcare…"
                                onChange={(event) =>
                                    setData('category', event.target.value)
                                }
                            />
                        </Field>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field
                            label="Scheduled start"
                            htmlFor="scheduled_start_at"
                            error={errors.scheduled_start_at}
                            hint={`Shown in ${household.timezone}`}
                        >
                            <Input
                                id="scheduled_start_at"
                                type="datetime-local"
                                name="scheduled_start_at"
                                value={data.scheduled_start_at}
                                onChange={(event) =>
                                    setData(
                                        'scheduled_start_at',
                                        event.target.value,
                                    )
                                }
                            />
                        </Field>

                        <Field
                            label="Due"
                            htmlFor="due_at"
                            error={errors.due_at}
                            hint={`Shown in ${household.timezone}`}
                        >
                            <Input
                                id="due_at"
                                type="datetime-local"
                                name="due_at"
                                value={data.due_at}
                                onChange={(event) =>
                                    setData('due_at', event.target.value)
                                }
                            />
                        </Field>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        <Field
                            label="Duration (minutes)"
                            htmlFor="estimated_duration_minutes"
                            error={errors.estimated_duration_minutes}
                        >
                            <Input
                                id="estimated_duration_minutes"
                                type="number"
                                min={1}
                                max={10080}
                                name="estimated_duration_minutes"
                                value={data.estimated_duration_minutes}
                                placeholder="e.g., 60"
                                onChange={(event) =>
                                    setData(
                                        'estimated_duration_minutes',
                                        event.target.value,
                                    )
                                }
                            />
                        </Field>

                        <Field
                            label="Effort level"
                            htmlFor="effort_level"
                            error={errors.effort_level}
                        >
                            <Select
                                value={data.effort_level}
                                onValueChange={(value) =>
                                    setData('effort_level', value)
                                }
                            >
                                <SelectTrigger id="effort_level">
                                    <SelectValue placeholder="Not set" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">
                                        Not set
                                    </SelectItem>
                                    <SelectItem value="low">Low</SelectItem>
                                    <SelectItem value="medium">
                                        Medium
                                    </SelectItem>
                                    <SelectItem value="high">High</SelectItem>
                                </SelectContent>
                            </Select>
                        </Field>

                        <Field
                            label="Planning load (1–10)"
                            htmlFor="planning_load"
                            error={errors.planning_load}
                        >
                            <Input
                                id="planning_load"
                                type="number"
                                min={1}
                                max={10}
                                name="planning_load"
                                value={data.planning_load}
                                onChange={(event) =>
                                    setData('planning_load', event.target.value)
                                }
                            />
                        </Field>

                        <Field
                            label="Coordination load (1–10)"
                            htmlFor="coordination_load"
                            error={errors.coordination_load}
                        >
                            <Input
                                id="coordination_load"
                                type="number"
                                min={1}
                                max={10}
                                name="coordination_load"
                                value={data.coordination_load}
                                onChange={(event) =>
                                    setData(
                                        'coordination_load',
                                        event.target.value,
                                    )
                                }
                            />
                        </Field>
                    </div>

                    <div className="border-line flex flex-wrap items-center gap-3 border-t pt-5">
                        <Button type="submit" disabled={processing}>
                            <Save aria-hidden="true" />
                            {processing
                                ? 'Saving…'
                                : isEdit
                                  ? 'Save changes'
                                  : 'Create responsibility'}
                        </Button>
                        <Button asChild variant="outline">
                            <Link
                                href={
                                    isEdit && responsibility?.id
                                        ? route(
                                              'households.responsibilities.show',
                                              [household.id, responsibility.id],
                                          )
                                        : route(
                                              'households.responsibilities.index',
                                              household.id,
                                          )
                                }
                            >
                                Cancel
                            </Link>
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}

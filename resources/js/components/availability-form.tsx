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
import { reasonCategoryLabels } from '@/lib/domain';
import { fromDateTimeLocal, toDateTimeLocal } from '@/lib/format';
import type { HouseholdSummary, Member } from '@/types';
import { Link, useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';
import type { FormEventHandler } from 'react';

export interface AvailabilityFormValues {
    id?: number;
    membership_id: number | string;
    starts_at?: string | null;
    ends_at?: string | null;
    status: string;
    reason_category?: string | null;
    note?: string | null;
    capacity_percentage?: number | string | null;
}

export function AvailabilityForm({
    household,
    members,
    availability,
}: {
    household: HouseholdSummary;
    members: Member[];
    availability?: AvailabilityFormValues;
}) {
    const isEdit = Boolean(availability?.id);

    const { data, setData, post, put, processing, errors, transform } = useForm(
        {
            membership_id: availability?.membership_id
                ? String(availability.membership_id)
                : '',
            starts_at: toDateTimeLocal(
                availability?.starts_at,
                household.timezone,
            ),
            ends_at: toDateTimeLocal(availability?.ends_at, household.timezone),
            status: availability?.status ?? 'available',
            reason_category: availability?.reason_category ?? 'none',
            note: availability?.note ?? '',
            capacity_percentage:
                availability?.capacity_percentage !== null &&
                availability?.capacity_percentage !== undefined
                    ? String(availability.capacity_percentage)
                    : '',
        },
    );

    const submit: FormEventHandler = (event) => {
        event.preventDefault();

        transform((current) => ({
            ...current,
            starts_at:
                fromDateTimeLocal(current.starts_at, household.timezone) ?? '',
            ends_at:
                fromDateTimeLocal(current.ends_at, household.timezone) ?? '',
            reason_category:
                current.reason_category === 'none'
                    ? ''
                    : current.reason_category,
            capacity_percentage:
                current.status === 'limited' ? current.capacity_percentage : '',
        }));

        if (isEdit && availability?.id) {
            put(
                route('households.availability.update', [
                    household.id,
                    availability.id,
                ]),
            );
        } else {
            post(route('households.availability.store', household.id));
        }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Availability window</CardTitle>
                <CardDescription>
                    Record only what the household needs to coordinate. Share a
                    broad reason if you prefer not to give details.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={submit} className="space-y-6" noValidate>
                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field
                            label="Member"
                            htmlFor="membership_id"
                            error={errors.membership_id}
                            required
                        >
                            <Select
                                value={data.membership_id || undefined}
                                onValueChange={(value) =>
                                    setData('membership_id', value)
                                }
                            >
                                <SelectTrigger id="membership_id">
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
                                    <SelectItem value="available">
                                        Available
                                    </SelectItem>
                                    <SelectItem value="limited">
                                        Limited capacity
                                    </SelectItem>
                                    <SelectItem value="unavailable">
                                        Unavailable
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </Field>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field
                            label="Starts"
                            htmlFor="starts_at"
                            error={errors.starts_at}
                            hint={`Shown in ${household.timezone}`}
                            required
                        >
                            <Input
                                id="starts_at"
                                type="datetime-local"
                                name="starts_at"
                                value={data.starts_at}
                                onChange={(event) =>
                                    setData('starts_at', event.target.value)
                                }
                            />
                        </Field>

                        <Field
                            label="Ends"
                            htmlFor="ends_at"
                            error={errors.ends_at}
                            hint={`Shown in ${household.timezone}`}
                            required
                        >
                            <Input
                                id="ends_at"
                                type="datetime-local"
                                name="ends_at"
                                value={data.ends_at}
                                onChange={(event) =>
                                    setData('ends_at', event.target.value)
                                }
                            />
                        </Field>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        {data.status === 'limited' && (
                            <Field
                                label="Capacity (%)"
                                htmlFor="capacity_percentage"
                                error={errors.capacity_percentage}
                                hint="Optional. A rough share of usual capacity, from 0 to 100."
                            >
                                <Input
                                    id="capacity_percentage"
                                    type="number"
                                    min={0}
                                    max={100}
                                    name="capacity_percentage"
                                    value={data.capacity_percentage}
                                    placeholder="e.g., 50"
                                    onChange={(event) =>
                                        setData(
                                            'capacity_percentage',
                                            event.target.value,
                                        )
                                    }
                                />
                            </Field>
                        )}

                        <Field
                            label="Reason (optional)"
                            htmlFor="reason_category"
                            error={errors.reason_category}
                            hint="A broad category is enough."
                        >
                            <Select
                                value={data.reason_category}
                                onValueChange={(value) =>
                                    setData('reason_category', value)
                                }
                            >
                                <SelectTrigger id="reason_category">
                                    <SelectValue placeholder="No specific reason" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">
                                        No specific reason
                                    </SelectItem>
                                    {Object.entries(reasonCategoryLabels).map(
                                        ([value, label]) => (
                                            <SelectItem
                                                key={value}
                                                value={value}
                                            >
                                                {label}
                                            </SelectItem>
                                        ),
                                    )}
                                </SelectContent>
                            </Select>
                        </Field>
                    </div>

                    <Field
                        label="Note (optional)"
                        htmlFor="note"
                        error={errors.note}
                        hint="Keep this brief and helpful for coordination."
                    >
                        <Textarea
                            id="note"
                            name="note"
                            value={data.note}
                            rows={3}
                            placeholder="e.g., Away until Friday evening"
                            onChange={(event) =>
                                setData('note', event.target.value)
                            }
                        />
                    </Field>

                    <div className="border-line flex flex-wrap items-center gap-3 border-t pt-5">
                        <Button type="submit" disabled={processing}>
                            <Save aria-hidden="true" />
                            {processing
                                ? 'Saving…'
                                : isEdit
                                  ? 'Save changes'
                                  : 'Record availability'}
                        </Button>
                        <Button asChild variant="outline">
                            <Link
                                href={route(
                                    'households.availability.index',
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
    );
}

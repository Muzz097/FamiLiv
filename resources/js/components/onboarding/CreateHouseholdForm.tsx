import { LoadingInline } from '@/components/feedback/ActionFeedback';
import { TimezoneSelect } from '@/components/timezone-select';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { localTimezone } from '@/lib/format';
import { useForm } from '@inertiajs/react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { type FormEventHandler, useState } from 'react';

export function CreateHouseholdForm({
    onNameChange,
    onConfirmed,
}: {
    onNameChange?: (name: string) => void;
    onConfirmed?: () => void;
}) {
    const [created, setCreated] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        timezone: localTimezone(),
    });

    const hasErrors = Boolean(errors.name || errors.timezone);

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        setCreated(false);
        post(route('households.store'), {
            preserveScroll: true,
            onSuccess: () => {
                setCreated(true);
                onConfirmed?.();
            },
        });
    };

    return (
        <div className="space-y-6">
            <div>
                <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.16em] uppercase">
                    New household
                </p>
                <h2 className="text-ink font-display mt-1.5 text-2xl leading-tight font-semibold sm:text-3xl">
                    Build your family space.
                </h2>
                <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                    Give your household a name everyone recognizes. You will be
                    set as owner so you can invite members, add
                    responsibilities, and keep things connected.
                </p>
            </div>

            {created && (
                <Alert tone="success" title="Your household has been created">
                    <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="size-4" aria-hidden="true" />
                        Opening your family space…
                    </span>
                </Alert>
            )}

            {hasErrors && !created && (
                <Alert
                    tone="danger"
                    title="Please review the highlighted fields"
                >
                    Your entered values have been kept so you can fix them and
                    try again.
                </Alert>
            )}

            <form onSubmit={submit} className="space-y-5" noValidate>
                <Field
                    label="Household name"
                    htmlFor="onboarding-household-name"
                    error={errors.name}
                    hint="For example: Rumah Pratama or The Santoso Family."
                    required
                >
                    <Input
                        id="onboarding-household-name"
                        name="name"
                        value={data.name}
                        disabled={processing || created}
                        autoFocus
                        placeholder="Our family home"
                        autoComplete="organization"
                        onChange={(event) => {
                            setData('name', event.target.value);
                            onNameChange?.(event.target.value);
                        }}
                    />
                </Field>

                <Field
                    label="Timezone"
                    htmlFor="onboarding-household-timezone"
                    error={errors.timezone}
                    hint="Schedules, deadlines, and handover timestamps use this timezone."
                    required
                >
                    <TimezoneSelect
                        id="onboarding-household-timezone"
                        name="timezone"
                        value={data.timezone}
                        disabled={processing || created}
                        onChange={(event) =>
                            setData('timezone', event.target.value)
                        }
                    />
                </Field>

                <div className="pt-1">
                    <Button
                        type="submit"
                        size="lg"
                        className="w-full sm:w-auto sm:min-w-[220px]"
                        disabled={processing || created}
                    >
                        {processing ? (
                            <LoadingInline label="Creating your home..." />
                        ) : (
                            <>
                                Create household
                                <ArrowRight aria-hidden="true" />
                            </>
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
}

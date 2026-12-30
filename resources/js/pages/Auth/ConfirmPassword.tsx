import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import GuestLayout from '@/layouts/GuestLayout';
import { Head, useForm } from '@inertiajs/react';
import type { FormEventHandler } from 'react';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({
        password: '',
    });

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        post(route('password.confirm'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Confirm password" />

            <div className="mb-8">
                <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.18em] uppercase">
                    Secure area
                </p>
                <h1 className="text-ink mt-2 text-3xl leading-tight font-semibold sm:text-4xl">
                    Confirm your password
                </h1>
                <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                    Please confirm your password before continuing.
                </p>
            </div>

            <form onSubmit={submit} className="space-y-5" noValidate>
                <Field
                    label="Password"
                    htmlFor="password"
                    error={errors.password}
                    required
                >
                    <Input
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        autoComplete="current-password"
                        autoFocus
                        required
                        onChange={(event) =>
                            setData('password', event.target.value)
                        }
                    />
                </Field>

                <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={processing}
                >
                    {processing ? 'Confirming…' : 'Confirm'}
                </Button>
            </form>
        </GuestLayout>
    );
}

import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import GuestLayout from '@/layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEventHandler } from 'react';

export default function ForgotPassword({ status }: { status?: string }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        post(route('password.email'));
    };

    return (
        <GuestLayout>
            <Head title="Forgot password" />

            <div className="mb-8">
                <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.18em] uppercase">
                    Account recovery
                </p>
                <h1 className="text-ink mt-2 text-3xl leading-tight font-semibold sm:text-4xl">
                    Reset your password
                </h1>
                <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                    Enter your email address and we will send you a secure link
                    to choose a new password.
                </p>
            </div>

            {status && (
                <Alert tone="success" className="mb-5">
                    {status}
                </Alert>
            )}

            <form onSubmit={submit} className="space-y-5" noValidate>
                <Field
                    label="Email address"
                    htmlFor="email"
                    error={errors.email}
                    required
                >
                    <Input
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        autoComplete="username"
                        autoFocus
                        required
                        onChange={(event) =>
                            setData('email', event.target.value)
                        }
                    />
                </Field>

                <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={processing}
                >
                    {processing ? 'Sending link…' : 'Email reset link'}
                </Button>
            </form>

            <p className="text-ink-soft mt-6 text-center text-sm">
                <Link
                    href={route('login')}
                    className="text-primary hover:text-primary-strong font-semibold"
                >
                    Back to sign in
                </Link>
            </p>
        </GuestLayout>
    );
}

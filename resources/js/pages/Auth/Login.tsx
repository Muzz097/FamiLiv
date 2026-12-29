import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import GuestLayout from '@/layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEventHandler } from 'react';

export default function Login({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        post(route('login'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Sign in" />

            <div className="mb-8">
                <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.18em] uppercase">
                    Welcome back
                </p>
                <h1 className="text-ink mt-2 text-3xl leading-tight font-semibold sm:text-4xl">
                    Sign in to your household
                </h1>
                <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                    Pick up where your family left off.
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
                        required
                        onChange={(event) =>
                            setData('password', event.target.value)
                        }
                    />
                </Field>

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="text-ink-soft inline-flex items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            name="remember"
                            checked={data.remember}
                            onChange={(event) =>
                                setData('remember', event.target.checked)
                            }
                            className="border-line-strong accent-primary size-4 rounded"
                        />
                        Remember me on this device
                    </label>
                    {canResetPassword && (
                        <Link
                            href={route('password.request')}
                            className="text-primary hover:text-primary-strong text-sm font-semibold"
                        >
                            Forgot password?
                        </Link>
                    )}
                </div>

                <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={processing}
                >
                    {processing ? 'Signing in…' : 'Sign in'}
                </Button>
            </form>

            <p className="text-ink-soft mt-6 text-center text-sm">
                New to FamiLiv?{' '}
                <Link
                    href={route('register')}
                    className="text-primary hover:text-primary-strong font-semibold"
                >
                    Create an account
                </Link>
            </p>
        </GuestLayout>
    );
}

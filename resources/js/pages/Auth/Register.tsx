import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import GuestLayout from '@/layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import type { FormEventHandler } from 'react';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Create account" />

            <div className="mb-8">
                <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.18em] uppercase">
                    Get started
                </p>
                <h1 className="text-ink mt-2 text-3xl leading-tight font-semibold sm:text-4xl">
                    Create your FamiLiv account
                </h1>
                <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                    Next, you can create a household or accept an invitation
                    from your family.
                </p>
            </div>

            <form onSubmit={submit} className="space-y-5" noValidate>
                <Field
                    label="Full name"
                    htmlFor="name"
                    error={errors.name}
                    required
                >
                    <Input
                        id="name"
                        name="name"
                        value={data.name}
                        autoComplete="name"
                        autoFocus
                        required
                        onChange={(event) =>
                            setData('name', event.target.value)
                        }
                    />
                </Field>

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
                    hint="Use at least 8 characters with a mix of letters and numbers."
                    required
                >
                    <Input
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        autoComplete="new-password"
                        required
                        onChange={(event) =>
                            setData('password', event.target.value)
                        }
                    />
                </Field>

                <Field
                    label="Confirm password"
                    htmlFor="password_confirmation"
                    error={errors.password_confirmation}
                    required
                >
                    <Input
                        id="password_confirmation"
                        type="password"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        autoComplete="new-password"
                        required
                        onChange={(event) =>
                            setData('password_confirmation', event.target.value)
                        }
                    />
                </Field>

                <p className="text-ink-muted flex items-start gap-2 text-xs leading-relaxed">
                    <CheckCircle2
                        className="text-success mt-0.5 size-3.5 shrink-0"
                        aria-hidden="true"
                    />
                    We only collect the minimum information needed to coordinate
                    household responsibilities.
                </p>

                <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={processing}
                >
                    {processing ? 'Creating account…' : 'Create account'}
                </Button>
            </form>

            <p className="text-ink-soft mt-6 text-center text-sm">
                Already have an account?{' '}
                <Link
                    href={route('login')}
                    className="text-primary hover:text-primary-strong font-semibold"
                >
                    Sign in
                </Link>
            </p>
        </GuestLayout>
    );
}

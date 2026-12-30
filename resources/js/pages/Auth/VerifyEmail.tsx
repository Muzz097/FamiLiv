import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import GuestLayout from '@/layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import type { FormEventHandler } from 'react';

export default function VerifyEmail({ status }: { status?: string }) {
    const { post, processing } = useForm({});

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        post(route('verification.send'));
    };

    return (
        <GuestLayout>
            <Head title="Verify email" />

            <div className="mb-8">
                <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.18em] uppercase">
                    One more step
                </p>
                <h1 className="text-ink mt-2 text-3xl leading-tight font-semibold sm:text-4xl">
                    Verify your email address
                </h1>
                <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                    We sent a verification link to your email address. Click the
                    link to continue. If you did not receive it, we can send
                    another.
                </p>
            </div>

            {status === 'verification-link-sent' && (
                <Alert tone="success" className="mb-5">
                    A new verification link has been sent to the email address
                    you provided during registration.
                </Alert>
            )}

            <form onSubmit={submit} className="space-y-4">
                <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={processing}
                >
                    {processing ? 'Sending…' : 'Resend verification email'}
                </Button>

                <Link
                    href={route('logout')}
                    method="post"
                    as="button"
                    className="text-ink-soft hover:bg-paper block w-full rounded-lg px-3 py-2 text-center text-sm font-semibold"
                >
                    Sign out
                </Link>
            </form>
        </GuestLayout>
    );
}

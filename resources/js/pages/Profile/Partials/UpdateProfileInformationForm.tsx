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
import { Input } from '@/components/ui/input';
import type { PageProps } from '@/types';
import { Link, useForm, usePage } from '@inertiajs/react';
import { Save } from 'lucide-react';
import type { FormEventHandler } from 'react';

export default function UpdateProfileInformation({
    mustVerifyEmail,
    status,
}: {
    mustVerifyEmail: boolean;
    status?: string;
}) {
    const user = usePage<PageProps>().props.auth.user!;

    const { data, setData, patch, errors, processing, recentlySuccessful } =
        useForm({
            name: user.name,
            email: user.email,
        });

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        patch(route('profile.update'));
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Profile information</CardTitle>
                <CardDescription>
                    Update your name and email address. Changing your email
                    requires verification again.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={submit} className="space-y-5" noValidate>
                    <Field
                        label="Name"
                        htmlFor="name"
                        error={errors.name}
                        required
                    >
                        <Input
                            id="name"
                            name="name"
                            value={data.name}
                            autoComplete="name"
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
                            onChange={(event) =>
                                setData('email', event.target.value)
                            }
                        />
                    </Field>

                    {mustVerifyEmail && user.email_verified_at === null && (
                        <Alert tone="warning" title="Email not verified">
                            <p>
                                Your email address is unverified.{' '}
                                <Link
                                    href={route('verification.send')}
                                    method="post"
                                    as="button"
                                    className="font-semibold underline underline-offset-2"
                                >
                                    Resend the verification email
                                </Link>
                                .
                            </p>
                            {status === 'verification-link-sent' && (
                                <p className="mt-1">
                                    A new verification link has been sent to
                                    your email address.
                                </p>
                            )}
                        </Alert>
                    )}

                    <div className="border-line flex flex-wrap items-center gap-3 border-t pt-5">
                        <Button type="submit" disabled={processing}>
                            <Save aria-hidden="true" />
                            {processing ? 'Saving…' : 'Save profile'}
                        </Button>
                        {recentlySuccessful && (
                            <span className="text-success text-sm">Saved.</span>
                        )}
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}

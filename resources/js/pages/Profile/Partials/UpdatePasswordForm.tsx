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
import { useForm } from '@inertiajs/react';
import { KeyRound } from 'lucide-react';
import type { FormEventHandler } from 'react';
import { useRef } from 'react';

export default function UpdatePasswordForm() {
    const passwordInput = useRef<HTMLInputElement>(null);
    const currentPasswordInput = useRef<HTMLInputElement>(null);

    const {
        data,
        setData,
        errors,
        put,
        reset,
        processing,
        recentlySuccessful,
    } = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const updatePassword: FormEventHandler = (event) => {
        event.preventDefault();

        put(route('password.update'), {
            preserveScroll: true,
            onSuccess: () => reset(),
            onError: (formErrors) => {
                if (formErrors.password) {
                    reset('password', 'password_confirmation');
                    passwordInput.current?.focus();
                }
                if (formErrors.current_password) {
                    reset('current_password');
                    currentPasswordInput.current?.focus();
                }
            },
        });
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Password</CardTitle>
                <CardDescription>
                    Use a long, unique password that you do not reuse for other
                    accounts.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <form
                    onSubmit={updatePassword}
                    className="space-y-5"
                    noValidate
                >
                    <Field
                        label="Current password"
                        htmlFor="current_password"
                        error={errors.current_password}
                        required
                    >
                        <Input
                            id="current_password"
                            ref={currentPasswordInput}
                            type="password"
                            name="current_password"
                            value={data.current_password}
                            autoComplete="current-password"
                            onChange={(event) =>
                                setData('current_password', event.target.value)
                            }
                        />
                    </Field>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <Field
                            label="New password"
                            htmlFor="password"
                            error={errors.password}
                            required
                        >
                            <Input
                                id="password"
                                ref={passwordInput}
                                type="password"
                                name="password"
                                value={data.password}
                                autoComplete="new-password"
                                onChange={(event) =>
                                    setData('password', event.target.value)
                                }
                            />
                        </Field>

                        <Field
                            label="Confirm new password"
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
                                onChange={(event) =>
                                    setData(
                                        'password_confirmation',
                                        event.target.value,
                                    )
                                }
                            />
                        </Field>
                    </div>

                    <div className="border-line flex flex-wrap items-center gap-3 border-t pt-5">
                        <Button type="submit" disabled={processing}>
                            <KeyRound aria-hidden="true" />
                            {processing ? 'Updating…' : 'Update password'}
                        </Button>
                        {recentlySuccessful && (
                            <span className="text-success text-sm">
                                Password updated.
                            </span>
                        )}
                    </div>
                </form>
            </CardContent>
        </Card>
    );
}

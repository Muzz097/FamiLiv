import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { useForm } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import type { FormEventHandler } from 'react';
import { useRef, useState } from 'react';

export default function DeleteUserForm() {
    const [confirming, setConfirming] = useState(false);
    const passwordInput = useRef<HTMLInputElement>(null);

    const {
        data,
        setData,
        delete: destroy,
        processing,
        reset,
        errors,
        clearErrors,
    } = useForm({
        password: '',
    });

    const closeModal = () => {
        setConfirming(false);
        clearErrors();
        reset();
    };

    const deleteUser: FormEventHandler = (event) => {
        event.preventDefault();

        destroy(route('profile.destroy'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
            onError: () => passwordInput.current?.focus(),
            onFinish: () => reset('password'),
        });
    };

    return (
        <Card className="border-danger/30">
            <CardHeader>
                <CardTitle className="text-danger">Delete account</CardTitle>
                <CardDescription>
                    Once your account is deleted, its resources and data will be
                    permanently removed. Household records that belong to other
                    members are not deleted with your account.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <Button
                    type="button"
                    variant="destructive"
                    onClick={() => setConfirming(true)}
                >
                    <Trash2 aria-hidden="true" />
                    Delete account
                </Button>
            </CardContent>

            <Dialog
                open={confirming}
                onOpenChange={(open) => {
                    if (!open) {
                        closeModal();
                    } else {
                        setConfirming(true);
                    }
                }}
            >
                <DialogContent>
                    <form
                        onSubmit={deleteUser}
                        className="space-y-5"
                        noValidate
                    >
                        <DialogHeader>
                            <DialogTitle>
                                Delete your account permanently?
                            </DialogTitle>
                            <DialogDescription>
                                Enter your password to confirm. This action
                                cannot be undone.
                            </DialogDescription>
                        </DialogHeader>

                        <Field
                            label="Password"
                            htmlFor="delete_password"
                            error={errors.password}
                            required
                        >
                            <Input
                                id="delete_password"
                                ref={passwordInput}
                                type="password"
                                name="password"
                                value={data.password}
                                autoComplete="current-password"
                                onChange={(event) =>
                                    setData('password', event.target.value)
                                }
                            />
                        </Field>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={closeModal}
                                disabled={processing}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant="destructive"
                                disabled={processing}
                            >
                                {processing
                                    ? 'Deleting…'
                                    : 'Delete account permanently'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </Card>
    );
}

import {
    evaluatePasswordRules,
    isValidEmailFormat,
    useAuthHouse,
} from '@/components/auth/AuthContext';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import AuthLayout from '@/layouts/AuthLayout';
import { cn } from '@/lib/utils';
import { Head, Link, useForm } from '@inertiajs/react';
import { Check, CheckCircle2, Eye, EyeOff } from 'lucide-react';
import {
    useEffect,
    useState,
    type FormEventHandler,
    type ReactElement,
} from 'react';

function RuleItem({ met, label }: { met: boolean; label: string }) {
    return (
        <li
            className={cn(
                'flex items-center gap-1.5 text-xs transition-colors',
                met ? 'text-success font-medium' : 'text-ink-muted',
            )}
        >
            <span
                className={cn(
                    'inline-flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors',
                    met
                        ? 'border-success bg-success text-white'
                        : 'border-line-strong bg-transparent',
                )}
                aria-hidden="true"
            >
                {met && <Check className="size-2.5" strokeWidth={3} />}
            </span>
            <span>{label}</span>
        </li>
    );
}

function Register() {
    const { setRegisterState } = useAuthHouse();
    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [confirmVisible, setConfirmVisible] = useState(false);
    const [succeeded, setSucceeded] = useState(false);

    const passwordStatus = evaluatePasswordRules(data.password);
    const nameValid = data.name.trim().length >= 2;
    const emailValid = isValidEmailFormat(data.email);
    const passwordConfirmed =
        passwordStatus.valid &&
        data.password_confirmation.length > 0 &&
        data.password === data.password_confirmation;
    const hasError = Boolean(
        errors.name ||
        errors.email ||
        errors.password ||
        errors.password_confirmation,
    );

    useEffect(() => {
        setRegisterState({
            nameValid,
            emailValid,
            passwordValid: passwordStatus.valid,
            passwordConfirmed,
            processing,
            hasError,
            succeeded,
        });
    }, [
        nameValid,
        emailValid,
        passwordStatus.valid,
        passwordConfirmed,
        processing,
        hasError,
        succeeded,
        setRegisterState,
    ]);

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        setSucceeded(false);
        post(route('register'), {
            onSuccess: () => {
                setSucceeded(true);
            },
            onFinish: () => {
                reset('password', 'password_confirmation');
                setPasswordVisible(false);
                setConfirmVisible(false);
            },
        });
    };

    const showConfirmMismatch =
        data.password_confirmation.length > 0 &&
        data.password !== data.password_confirmation;

    return (
        <>
            <Head title="Daftar" />

            <div className="mb-6">
                <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.18em] uppercase">
                    Mulai bersama
                </p>
                <h1 className="text-ink mt-2 text-3xl leading-tight font-semibold sm:text-4xl">
                    Bangun rumah yang saling jaga.
                </h1>
                <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                    Mulai dari akun Anda, lalu ajak keluarga.
                </p>
            </div>

            <form onSubmit={submit} className="space-y-4" noValidate>
                <Field
                    label="Nama lengkap"
                    htmlFor="register-name"
                    error={errors.name}
                    required
                >
                    <Input
                        id="register-name"
                        name="name"
                        value={data.name}
                        autoComplete="name"
                        autoFocus
                        required
                        placeholder="Contoh: Raka Pratama"
                        onChange={(event) =>
                            setData('name', event.target.value)
                        }
                    />
                </Field>

                <Field
                    label="Alamat email"
                    htmlFor="register-email"
                    error={errors.email}
                    required
                >
                    <Input
                        id="register-email"
                        type="email"
                        name="email"
                        value={data.email}
                        autoComplete="username"
                        required
                        placeholder="nama@keluarga.id"
                        onChange={(event) =>
                            setData('email', event.target.value)
                        }
                    />
                </Field>

                <Field
                    label="Kata sandi"
                    htmlFor="register-password"
                    error={errors.password}
                    required
                >
                    <div className="relative">
                        <Input
                            id="register-password"
                            type={passwordVisible ? 'text' : 'password'}
                            name="password"
                            value={data.password}
                            autoComplete="new-password"
                            required
                            aria-invalid={errors.password ? true : undefined}
                            aria-describedby={
                                errors.password
                                    ? 'register-password-error'
                                    : 'register-password-rules'
                            }
                            className="pr-12"
                            onChange={(event) =>
                                setData('password', event.target.value)
                            }
                        />
                        <button
                            type="button"
                            onClick={() =>
                                setPasswordVisible((current) => !current)
                            }
                            aria-label={
                                passwordVisible
                                    ? 'Sembunyikan kata sandi'
                                    : 'Tampilkan kata sandi'
                            }
                            aria-pressed={passwordVisible}
                            className="text-ink-muted hover:text-ink focus-visible:outline-primary absolute top-1/2 right-1 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-lg transition-colors focus-visible:outline-2"
                        >
                            {passwordVisible ? (
                                <EyeOff className="size-4" aria-hidden="true" />
                            ) : (
                                <Eye className="size-4" aria-hidden="true" />
                            )}
                        </button>
                    </div>
                </Field>

                <ul
                    id="register-password-rules"
                    className="grid grid-cols-1 gap-1.5 pt-0.5 sm:grid-cols-3"
                    aria-label="Syarat kata sandi"
                >
                    <RuleItem
                        met={passwordStatus.minLength}
                        label="Min. 8 karakter"
                    />
                    <RuleItem
                        met={passwordStatus.hasLetter}
                        label="Mengandung huruf"
                    />
                    <RuleItem
                        met={passwordStatus.hasNumber}
                        label="Mengandung angka"
                    />
                </ul>

                <Field
                    label="Konfirmasi kata sandi"
                    htmlFor="register-password-confirmation"
                    error={
                        errors.password_confirmation ??
                        (showConfirmMismatch
                            ? 'Konfirmasi kata sandi belum cocok.'
                            : undefined)
                    }
                    required
                >
                    <div className="relative">
                        <Input
                            id="register-password-confirmation"
                            type={confirmVisible ? 'text' : 'password'}
                            name="password_confirmation"
                            value={data.password_confirmation}
                            autoComplete="new-password"
                            required
                            aria-invalid={
                                errors.password_confirmation ||
                                showConfirmMismatch
                                    ? true
                                    : undefined
                            }
                            aria-describedby={
                                errors.password_confirmation ||
                                showConfirmMismatch
                                    ? 'register-password-confirmation-error'
                                    : undefined
                            }
                            className="pr-12"
                            onChange={(event) =>
                                setData(
                                    'password_confirmation',
                                    event.target.value,
                                )
                            }
                        />
                        <button
                            type="button"
                            onClick={() =>
                                setConfirmVisible((current) => !current)
                            }
                            aria-label={
                                confirmVisible
                                    ? 'Sembunyikan konfirmasi kata sandi'
                                    : 'Tampilkan konfirmasi kata sandi'
                            }
                            aria-pressed={confirmVisible}
                            className="text-ink-muted hover:text-ink focus-visible:outline-primary absolute top-1/2 right-1 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-lg transition-colors focus-visible:outline-2"
                        >
                            {confirmVisible ? (
                                <EyeOff className="size-4" aria-hidden="true" />
                            ) : (
                                <Eye className="size-4" aria-hidden="true" />
                            )}
                        </button>
                    </div>
                </Field>

                <p className="text-ink-muted flex items-start gap-2 pt-1 text-xs leading-relaxed">
                    <CheckCircle2
                        className="text-success mt-0.5 size-3.5 shrink-0"
                        aria-hidden="true"
                    />
                    Kami hanya mengumpulkan informasi minimum yang diperlukan
                    untuk mengoordinasikan tanggung jawab keluarga.
                </p>

                <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={processing}
                >
                    {processing ? 'Sedang membuat akun…' : 'Buat akun'}
                </Button>
            </form>

            <p className="text-ink-soft mt-5 text-center text-sm">
                Sudah punya kunci?{' '}
                <Link
                    href={route('login')}
                    className="text-primary hover:text-primary-strong font-semibold underline-offset-4 hover:underline"
                >
                    Masuk
                </Link>
            </p>
        </>
    );
}

Register.layout = (page: ReactElement) => <AuthLayout>{page}</AuthLayout>;

export default Register;

import { useAuthHouse } from '@/components/auth/AuthContext';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import AuthLayout from '@/layouts/AuthLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff } from 'lucide-react';
import {
    useEffect,
    useState,
    type FormEventHandler,
    type ReactElement,
} from 'react';

function Login({
    status,
    canResetPassword,
}: {
    status?: string;
    canResetPassword: boolean;
}) {
    const { setLoginState } = useAuthHouse();
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
    });
    const [passwordVisible, setPasswordVisible] = useState(false);
    const [succeeded, setSucceeded] = useState(false);

    const hasError = Boolean(errors.email || errors.password);

    useEffect(() => {
        setLoginState({
            emailFilled: data.email.trim().length > 0,
            passwordFilled: data.password.length > 0,
            passwordVisible,
            processing,
            hasError,
            succeeded,
        });
    }, [
        data.email,
        data.password,
        passwordVisible,
        processing,
        hasError,
        succeeded,
        setLoginState,
    ]);

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        setSucceeded(false);
        post(route('login'), {
            onSuccess: () => {
                setSucceeded(true);
            },
            onFinish: () => {
                reset('password');
                setPasswordVisible(false);
            },
        });
    };

    return (
        <>
            <Head title="Masuk" />

            <div className="mb-7">
                <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.18em] uppercase">
                    Akses rumah
                </p>
                <h1 className="text-ink mt-2 text-3xl leading-tight font-semibold sm:text-4xl">
                    Selamat pulang.
                </h1>
                <p className="text-ink-soft mt-2 text-sm leading-relaxed">
                    Lihat apa yang berubah dan siapa yang bisa bantu.
                </p>
            </div>

            {status && (
                <Alert tone="success" className="mb-5">
                    {status}
                </Alert>
            )}

            <form onSubmit={submit} className="space-y-5" noValidate>
                <Field
                    label="Email"
                    htmlFor="login-email"
                    error={errors.email}
                    required
                >
                    <Input
                        id="login-email"
                        type="email"
                        name="email"
                        value={data.email}
                        autoComplete="username"
                        autoFocus
                        required
                        placeholder="nama@keluarga.id"
                        onChange={(event) =>
                            setData('email', event.target.value)
                        }
                    />
                </Field>

                <Field
                    label="Kata sandi"
                    htmlFor="login-password"
                    error={errors.password}
                    required
                >
                    <div className="relative">
                        <Input
                            id="login-password"
                            type={passwordVisible ? 'text' : 'password'}
                            name="password"
                            value={data.password}
                            autoComplete="current-password"
                            required
                            aria-invalid={errors.password ? true : undefined}
                            aria-describedby={
                                errors.password
                                    ? 'login-password-error'
                                    : undefined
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

                <div className="flex flex-wrap items-center justify-between gap-3">
                    <label className="text-ink-soft inline-flex min-h-10 cursor-pointer items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            name="remember"
                            checked={data.remember}
                            onChange={(event) =>
                                setData('remember', event.target.checked)
                            }
                            className="border-line-strong accent-primary size-4 rounded"
                        />
                        Ingat saya di perangkat ini
                    </label>
                    {canResetPassword && (
                        <Link
                            href={route('password.request')}
                            className="text-primary hover:text-primary-strong inline-flex min-h-10 items-center text-sm font-semibold"
                        >
                            Lupa kata sandi
                        </Link>
                    )}
                </div>

                <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={processing}
                >
                    {processing ? 'Sedang masuk…' : 'Masuk'}
                </Button>
            </form>

            <p className="text-ink-soft mt-6 text-center text-sm">
                Belum punya rumah di sini?{' '}
                <Link
                    href={route('register')}
                    className="text-primary hover:text-primary-strong font-semibold underline-offset-4 hover:underline"
                >
                    Daftar
                </Link>
            </p>
        </>
    );
}

Login.layout = (page: ReactElement) => <AuthLayout>{page}</AuthLayout>;

export default Login;

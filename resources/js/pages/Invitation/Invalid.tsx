import ApplicationLogo from '@/components/application-logo';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import type { PageProps } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Link2 } from 'lucide-react';

export default function InvitationInvalid() {
    const { auth } = usePage<PageProps>().props;

    return (
        <div className="bg-canvas flex min-h-screen flex-col">
            <header className="border-line bg-canvas/90 border-b">
                <div className="mx-auto flex h-16 max-w-4xl items-center justify-between px-4 sm:px-6">
                    <Link href={route('home')} aria-label="FamiLiv home">
                        <ApplicationLogo />
                    </Link>
                </div>
            </header>

            <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-10 sm:px-6">
                <Head title="Invitation unavailable" />

                <Card>
                    <CardHeader>
                        <span className="bg-warning-soft text-warning mb-2 flex size-11 items-center justify-center rounded-xl">
                            <Link2 className="size-5" aria-hidden="true" />
                        </span>
                        <CardTitle className="text-3xl">
                            This invitation is not available
                        </CardTitle>
                        <CardDescription>
                            The link may have expired after 48 hours, been
                            revoked by the household owner, already been used,
                            or the address may be incomplete.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-ink-soft text-sm leading-relaxed">
                            Ask the household owner to send a fresh invitation.
                            If you already accepted an invitation, open your
                            dashboard to see your household.
                        </p>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <Button asChild className="flex-1">
                                <Link
                                    href={
                                        auth.user
                                            ? route('dashboard')
                                            : route('login')
                                    }
                                >
                                    {auth.user ? 'Open dashboard' : 'Sign in'}
                                    <ArrowRight aria-hidden="true" />
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                className="flex-1"
                            >
                                <Link href={route('home')}>Back to home</Link>
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </main>

            <footer className="text-ink-muted px-4 py-6 text-center text-xs">
                FamiLiv · Household invitations are personal and expire after 48
                hours.
            </footer>
        </div>
    );
}

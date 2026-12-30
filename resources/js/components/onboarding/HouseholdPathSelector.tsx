import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { ArrowRight, House, MailOpen } from 'lucide-react';

export type OnboardingPath = 'create' | 'join';

export function HouseholdPathSelector({
    selectedPath,
    onSelect,
    pendingInvitationCount,
}: {
    selectedPath: OnboardingPath;
    onSelect: (path: OnboardingPath) => void;
    pendingInvitationCount: number;
}) {
    return (
        <div
            role="tablist"
            aria-label="Choose how to get started"
            className="grid gap-3 sm:grid-cols-2"
        >
            <button
                type="button"
                role="tab"
                aria-selected={selectedPath === 'create'}
                onClick={() => onSelect('create')}
                className={cn(
                    'group focus-visible:outline-primary flex flex-col justify-between rounded-xl border p-5 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2',
                    selectedPath === 'create'
                        ? 'border-primary bg-surface-elevated shadow-panel ring-primary/15 ring-1'
                        : 'border-line bg-surface hover:border-line-strong',
                )}
            >
                <div className="flex items-start justify-between gap-3">
                    <span
                        className={cn(
                            'flex size-10 items-center justify-center rounded-xl transition-colors',
                            selectedPath === 'create'
                                ? 'bg-primary text-white'
                                : 'bg-canvas text-ink-soft group-hover:text-ink',
                        )}
                    >
                        <House className="size-5" aria-hidden="true" />
                    </span>
                    <ArrowRight
                        className={cn(
                            'size-4 transition-transform',
                            selectedPath === 'create'
                                ? 'text-primary translate-x-0.5'
                                : 'text-ink-muted',
                        )}
                        aria-hidden="true"
                    />
                </div>
                <div className="mt-4">
                    <p className="text-ink font-display text-lg font-semibold">
                        Create a household
                    </p>
                    <p className="text-ink-soft mt-1 text-xs leading-relaxed">
                        Start a new family space as its owner and invite
                        everyone when you are ready.
                    </p>
                </div>
            </button>

            <button
                type="button"
                role="tab"
                aria-selected={selectedPath === 'join'}
                onClick={() => onSelect('join')}
                className={cn(
                    'group focus-visible:outline-primary flex flex-col justify-between rounded-xl border p-5 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2',
                    selectedPath === 'join'
                        ? 'border-success bg-surface-elevated shadow-panel ring-success/15 ring-1'
                        : 'border-line bg-surface hover:border-line-strong',
                )}
            >
                <div className="flex items-start justify-between gap-3">
                    <span
                        className={cn(
                            'flex size-10 items-center justify-center rounded-xl transition-colors',
                            selectedPath === 'join'
                                ? 'bg-success text-white'
                                : 'bg-canvas text-ink-soft group-hover:text-ink',
                        )}
                    >
                        <MailOpen className="size-5" aria-hidden="true" />
                    </span>
                    {pendingInvitationCount > 0 ? (
                        <Badge tone="warning">
                            {pendingInvitationCount}{' '}
                            {pendingInvitationCount === 1
                                ? 'invite'
                                : 'invites'}
                        </Badge>
                    ) : (
                        <ArrowRight
                            className={cn(
                                'size-4 transition-transform',
                                selectedPath === 'join'
                                    ? 'text-success translate-x-0.5'
                                    : 'text-ink-muted',
                            )}
                            aria-hidden="true"
                        />
                    )}
                </div>
                <div className="mt-4">
                    <p className="text-ink font-display text-lg font-semibold">
                        Join an existing household
                    </p>
                    <p className="text-ink-soft mt-1 text-xs leading-relaxed">
                        {pendingInvitationCount > 0
                            ? 'Accept the invitation sent to your email address.'
                            : 'Open an invitation sent to your email or paste a link.'}
                    </p>
                </div>
            </button>
        </div>
    );
}

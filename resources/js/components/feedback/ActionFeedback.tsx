import { Alert } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import { Loader2, RefreshCw } from 'lucide-react';

export function ActionFeedback({
    tone,
    title,
    message,
    className,
}: {
    tone: 'info' | 'success' | 'warning' | 'danger';
    title?: string;
    message: string;
    className?: string;
}) {
    return (
        <Alert tone={tone} title={title} className={className}>
            {message}
        </Alert>
    );
}

export function LoadingInline({
    label,
    className,
}: {
    label: string;
    className?: string;
}) {
    return (
        <span
            role="status"
            aria-live="polite"
            className={cn('inline-flex items-center gap-2', className)}
        >
            <Loader2
                className="size-4 shrink-0 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
            />
            <span>{label}</span>
        </span>
    );
}

export function RefreshIndicator({
    active,
    label = 'Updating…',
    className,
}: {
    active: boolean;
    label?: string;
    className?: string;
}) {
    if (!active) {
        return null;
    }

    return (
        <span
            role="status"
            aria-live="polite"
            className={cn(
                'border-line bg-surface-elevated text-ink-muted inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
                className,
            )}
        >
            <RefreshCw
                className="size-3 animate-spin motion-reduce:animate-none"
                aria-hidden="true"
            />
            <span>{label}</span>
        </span>
    );
}

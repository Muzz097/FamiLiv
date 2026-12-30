import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { AlertCircle, RotateCcw } from 'lucide-react';

export function ErrorState({
    title = 'Something went wrong',
    description = 'We could not load this information right now. Please try again.',
    onRetry,
    retryLabel = 'Try again',
    className,
}: {
    title?: string;
    description?: string;
    onRetry?: () => void;
    retryLabel?: string;
    className?: string;
}) {
    return (
        <div
            role="alert"
            className={cn(
                'border-danger/30 bg-danger-soft/50 flex flex-col items-center justify-center rounded-xl border px-6 py-10 text-center',
                className,
            )}
        >
            <span className="bg-danger/10 text-danger mb-3 flex size-11 items-center justify-center rounded-full">
                <AlertCircle className="size-5" aria-hidden="true" />
            </span>
            <h3 className="text-ink text-lg font-semibold">{title}</h3>
            <p className="text-ink-soft mt-1.5 max-w-md text-sm leading-relaxed">
                {description}
            </p>
            {onRetry && (
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onRetry}
                    className="mt-5"
                >
                    <RotateCcw aria-hidden="true" />
                    {retryLabel}
                </Button>
            )}
        </div>
    );
}

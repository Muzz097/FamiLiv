import { cn } from '@/lib/utils';

export function SkeletonBlock({ className }: { className?: string }) {
    return (
        <div
            aria-hidden="true"
            className={cn(
                'bg-line/55 dark:bg-line/45 animate-pulse rounded-md motion-reduce:animate-none',
                className,
            )}
        />
    );
}

export function SectionSkeleton({
    rows = 3,
    className,
}: {
    rows?: number;
    className?: string;
}) {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-label="Loading section"
            className={cn(
                'border-line bg-surface rounded-xl border p-6',
                className,
            )}
        >
            <span className="sr-only">Loading content…</span>
            <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                    <SkeletonBlock className="h-5 w-44" />
                    <SkeletonBlock className="h-4 w-20" />
                </div>
                <div className="space-y-3 pt-1">
                    {Array.from({ length: rows }).map((_, index) => (
                        <div
                            key={index}
                            className="border-line/70 flex items-center gap-3 border-t pt-3"
                        >
                            <SkeletonBlock className="size-9 shrink-0 rounded-lg" />
                            <div className="min-w-0 flex-1 space-y-2">
                                <SkeletonBlock className="h-4 w-2/3" />
                                <SkeletonBlock className="h-3 w-1/3" />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export function PageSkeleton({ className }: { className?: string }) {
    return (
        <div
            role="status"
            aria-live="polite"
            aria-label="Loading page"
            className={cn('space-y-6', className)}
        >
            <span className="sr-only">Loading page…</span>
            <div className="space-y-2.5">
                <SkeletonBlock className="h-3 w-28" />
                <SkeletonBlock className="h-9 w-72 max-w-full" />
                <SkeletonBlock className="h-4 w-96 max-w-full" />
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
                <SectionSkeleton rows={3} />
                <SectionSkeleton rows={3} />
            </div>
        </div>
    );
}

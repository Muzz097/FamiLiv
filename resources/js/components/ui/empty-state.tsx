import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';
import * as React from 'react';

export function EmptyState({
    icon: Icon,
    title,
    description,
    action,
    className,
}: {
    icon?: LucideIcon;
    title: string;
    description: string;
    action?: React.ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'border-line-strong bg-surface/70 flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-12 text-center',
                className,
            )}
        >
            {Icon && (
                <span className="bg-mint/50 text-success mb-4 flex size-12 items-center justify-center rounded-full">
                    <Icon className="size-5" aria-hidden="true" />
                </span>
            )}
            <h3 className="text-ink text-lg font-semibold">{title}</h3>
            <p className="text-ink-soft mt-2 max-w-md text-sm leading-relaxed">
                {description}
            </p>
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}

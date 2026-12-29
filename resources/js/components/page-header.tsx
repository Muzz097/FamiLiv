import { cn } from '@/lib/utils';
import * as React from 'react';

export function PageHeader({
    eyebrow,
    title,
    description,
    actions,
    className,
}: {
    eyebrow?: string;
    title: string;
    description?: string;
    actions?: React.ReactNode;
    className?: string;
}) {
    return (
        <div
            className={cn(
                'flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between',
                className,
            )}
        >
            <div className="max-w-2xl">
                {eyebrow && (
                    <p className="text-ink-muted mb-2 font-mono text-[11px] font-medium tracking-[0.16em] uppercase">
                        {eyebrow}
                    </p>
                )}
                <h1 className="text-ink text-3xl leading-tight font-semibold text-balance sm:text-4xl">
                    {title}
                </h1>
                {description && (
                    <p className="text-ink-soft mt-2 text-sm leading-relaxed text-pretty sm:text-base">
                        {description}
                    </p>
                )}
            </div>
            {actions && (
                <div className="flex flex-wrap items-center gap-2">
                    {actions}
                </div>
            )}
        </div>
    );
}

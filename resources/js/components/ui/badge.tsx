import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

const badgeVariants = cva(
    'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold leading-none',
    {
        variants: {
            tone: {
                neutral: 'border-line bg-paper text-ink-soft',
                info: 'border-primary/25 bg-primary-soft text-primary-strong',
                success: 'border-success/25 bg-success-soft text-success',
                warning: 'border-warm/45 bg-warning-soft text-warning',
                danger: 'border-danger/25 bg-danger-soft text-danger',
            },
        },
        defaultVariants: {
            tone: 'neutral',
        },
    },
);

export interface BadgeProps
    extends
        React.HTMLAttributes<HTMLSpanElement>,
        VariantProps<typeof badgeVariants> {}

function Badge({ className, tone, ...props }: BadgeProps) {
    return (
        <span className={cn(badgeVariants({ tone, className }))} {...props} />
    );
}

export { Badge };

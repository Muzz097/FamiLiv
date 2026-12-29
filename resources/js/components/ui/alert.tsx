import { cn } from '@/lib/utils';
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from 'lucide-react';
import * as React from 'react';

type AlertTone = 'info' | 'success' | 'warning' | 'danger';

const toneClasses: Record<AlertTone, string> = {
    info: 'border-primary/25 bg-primary-soft text-primary-strong',
    success: 'border-success/25 bg-success-soft text-success',
    warning: 'border-warm/50 bg-warning-soft text-warning',
    danger: 'border-danger/25 bg-danger-soft text-danger',
};

const toneIcons = {
    info: Info,
    success: CheckCircle2,
    warning: TriangleAlert,
    danger: AlertCircle,
};

export function Alert({
    tone = 'info',
    title,
    children,
    className,
    ...props
}: React.HTMLAttributes<HTMLDivElement> & {
    tone?: AlertTone;
    title?: string;
}) {
    const Icon = toneIcons[tone];

    return (
        <div
            role={tone === 'danger' ? 'alert' : 'status'}
            className={cn(
                'flex items-start gap-3 rounded-xl border px-4 py-3 text-sm leading-relaxed',
                toneClasses[tone],
                className,
            )}
            {...props}
        >
            <Icon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <div className="min-w-0">
                {title && <p className="font-semibold">{title}</p>}
                {children && (
                    <div className={cn(title && 'mt-0.5')}>{children}</div>
                )}
            </div>
        </div>
    );
}

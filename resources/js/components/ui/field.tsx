import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import * as React from 'react';

export function Field({
    label,
    htmlFor,
    hint,
    error,
    children,
    className,
    required,
}: {
    label: string;
    htmlFor: string;
    hint?: string;
    error?: string;
    children: React.ReactNode;
    className?: string;
    required?: boolean;
}) {
    const describedBy = [
        hint ? `${htmlFor}-hint` : null,
        error ? `${htmlFor}-error` : null,
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div className={cn('space-y-2', className)}>
            <Label htmlFor={htmlFor}>
                {label}
                {required && (
                    <span className="text-danger ml-1" aria-hidden="true">
                        *
                    </span>
                )}
                {required && <span className="sr-only"> (required)</span>}
            </Label>
            <div
                data-describedby={describedBy || undefined}
                className="space-y-1.5"
            >
                {React.isValidElement<{
                    'aria-describedby'?: string;
                    'aria-invalid'?: boolean | 'true' | 'false';
                }>(children)
                    ? React.cloneElement(children, {
                          'aria-describedby': describedBy || undefined,
                          'aria-invalid': error ? true : undefined,
                      })
                    : children}
            </div>
            {hint && !error && (
                <p
                    id={`${htmlFor}-hint`}
                    className="text-ink-muted text-xs leading-relaxed"
                >
                    {hint}
                </p>
            )}
            {error && (
                <p
                    id={`${htmlFor}-error`}
                    role="alert"
                    className="text-danger text-xs font-medium"
                >
                    {error}
                </p>
            )}
        </div>
    );
}

import { cn } from '@/lib/utils';
import * as React from 'react';

const Input = React.forwardRef<
    HTMLInputElement,
    React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => {
    return (
        <input
            ref={ref}
            type={type}
            className={cn(
                'border-line-strong bg-surface-strong text-ink placeholder:text-ink-muted/75 focus-visible:border-primary focus-visible:outline-primary disabled:bg-paper aria-[invalid=true]:border-danger flex h-11 w-full rounded-[10px] border px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 disabled:cursor-not-allowed disabled:opacity-70',
                className,
            )}
            {...props}
        />
    );
});
Input.displayName = 'Input';

export { Input };

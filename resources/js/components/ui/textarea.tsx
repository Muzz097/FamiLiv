import { cn } from '@/lib/utils';
import * as React from 'react';

const Textarea = React.forwardRef<
    HTMLTextAreaElement,
    React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => {
    return (
        <textarea
            ref={ref}
            className={cn(
                'border-line-strong bg-surface-strong text-ink placeholder:text-ink-muted/75 focus-visible:border-primary focus-visible:outline-primary disabled:bg-paper aria-[invalid=true]:border-danger flex min-h-24 w-full rounded-[10px] border px-3 py-2 text-sm leading-relaxed shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 disabled:cursor-not-allowed disabled:opacity-70',
                className,
            )}
            {...props}
        />
    );
});
Textarea.displayName = 'Textarea';

export { Textarea };

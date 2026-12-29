import { timezoneOptions } from '@/lib/format';
import { cn } from '@/lib/utils';
import * as React from 'react';

export const TimezoneSelect = React.forwardRef<
    HTMLSelectElement,
    React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, ...props }, ref) => {
    const options = React.useMemo(() => timezoneOptions(), []);

    return (
        <select
            ref={ref}
            className={cn(
                'border-line-strong bg-surface-strong text-ink focus-visible:border-primary focus-visible:outline-primary aria-[invalid=true]:border-danger flex h-11 w-full rounded-[10px] border px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 disabled:cursor-not-allowed disabled:opacity-70',
                className,
            )}
            {...props}
        >
            {options.map((timeZone) => (
                <option key={timeZone} value={timeZone}>
                    {timeZone.replace(/_/g, ' ')}
                </option>
            ))}
        </select>
    );
});
TimezoneSelect.displayName = 'TimezoneSelect';

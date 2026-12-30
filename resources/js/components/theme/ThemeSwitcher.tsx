import { cn } from '@/lib/utils';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme, type ThemePreference } from './ThemeProvider';

const OPTIONS: Array<{
    value: ThemePreference;
    label: string;
    shortLabel: string;
    icon: typeof Sun;
}> = [
    { value: 'light', label: 'Light theme', shortLabel: 'Light', icon: Sun },
    { value: 'dark', label: 'Dark theme', shortLabel: 'Dark', icon: Moon },
    {
        value: 'system',
        label: 'System theme',
        shortLabel: 'System',
        icon: Monitor,
    },
];

export function ThemeSwitcher({
    compact = false,
    className,
}: {
    compact?: boolean;
    className?: string;
}) {
    const { theme, setTheme } = useTheme();

    return (
        <div
            role="radiogroup"
            aria-label="Appearance"
            className={cn(
                'border-line bg-canvas/80 inline-flex items-center gap-0.5 rounded-lg border p-0.5',
                compact ? 'w-auto' : 'w-full',
                className,
            )}
        >
            {OPTIONS.map((option) => {
                const Icon = option.icon;
                const active = theme === option.value;

                return (
                    <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        aria-label={option.label}
                        title={option.label}
                        onClick={() => setTheme(option.value)}
                        className={cn(
                            'focus-visible:outline-primary inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1',
                            !compact && 'flex-1',
                            active
                                ? 'bg-surface-elevated text-ink ring-line/70 shadow-xs ring-1'
                                : 'text-ink-muted hover:text-ink',
                        )}
                    >
                        <Icon
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                        />
                        {!compact && <span>{option.shortLabel}</span>}
                    </button>
                );
            })}
        </div>
    );
}

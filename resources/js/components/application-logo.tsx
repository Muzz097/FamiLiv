import { cn } from '@/lib/utils';

export default function ApplicationLogo({ className }: { className?: string }) {
    return (
        <span
            className={cn(
                'font-display text-ink inline-flex items-center gap-2.5 text-xl font-semibold tracking-tight',
                className,
            )}
        >
            <span
                className="bg-midnight text-paper dark:bg-surface-elevated dark:ring-line relative flex size-8 items-center justify-center rounded-[10px] dark:ring-1"
                aria-hidden="true"
            >
                <svg viewBox="0 0 24 24" className="size-5" fill="none">
                    <path
                        d="M5 11.5 12 5l7 6.5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M7.5 10.5V18a1 1 0 0 0 1 1h7a1 1 0 0 0 1-1v-7.5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <circle cx="12" cy="13.5" r="1.6" fill="#BDE8D5" />
                </svg>
            </span>
            <span>FamiLiv</span>
        </span>
    );
}

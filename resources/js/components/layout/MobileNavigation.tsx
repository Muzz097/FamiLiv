import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import { motion } from 'motion/react';
import type { PrimaryNavItem } from './navigation';

export function MobileNavigation({ navItems }: { navItems: PrimaryNavItem[] }) {
    if (navItems.length === 0) {
        return null;
    }

    return (
        <nav
            aria-label="Primary mobile navigation"
            className="border-line bg-surface/95 fixed inset-x-0 bottom-0 z-40 border-t pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
        >
            <div className="grid grid-cols-4">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    return (
                        <Link
                            key={item.key}
                            href={item.href}
                            aria-current={item.active ? 'page' : undefined}
                            className={cn(
                                'focus-visible:outline-primary relative flex min-h-[60px] flex-col items-center justify-center gap-1 px-1 py-2 text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2',
                                item.active
                                    ? 'text-primary'
                                    : 'text-ink-muted hover:text-ink',
                            )}
                        >
                            {item.active && (
                                <motion.span
                                    layoutId="mobile-nav-active-pill"
                                    aria-hidden="true"
                                    className="bg-primary absolute top-0 h-0.5 w-8 rounded-b-full"
                                    transition={{
                                        duration: 0.22,
                                        ease: [0.22, 1, 0.36, 1],
                                    }}
                                />
                            )}
                            <Icon
                                className="size-5 shrink-0"
                                aria-hidden="true"
                            />
                            <span className="max-w-full truncate">
                                {item.label}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </nav>
    );
}

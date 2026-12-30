import { cn } from '@/lib/utils';
import type { Paginator } from '@/types';
import { Link } from '@inertiajs/react';

export function Pagination<T>({
    paginator,
    className,
}: {
    paginator: Paginator<T>;
    className?: string;
}) {
    if (paginator.last_page <= 1) {
        return null;
    }

    const links = paginator.links.filter(
        (link) =>
            link.label !== '&laquo; Previous' && link.label !== 'Next &raquo;',
    );

    return (
        <nav
            aria-label="Pagination"
            className={cn(
                'flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between',
                className,
            )}
        >
            <p className="text-ink-muted text-xs">
                Showing {paginator.from ?? 0}–{paginator.to ?? 0} of{' '}
                {paginator.total}
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
                {paginator.prev_page_url && (
                    <Link
                        href={paginator.prev_page_url}
                        preserveScroll
                        className="border-line bg-surface text-ink hover:bg-paper rounded-lg border px-3 py-1.5 text-xs font-semibold"
                    >
                        Previous
                    </Link>
                )}
                {links.map((link, index) =>
                    link.url ? (
                        <Link
                            key={`${link.label}-${index}`}
                            href={link.url}
                            preserveScroll
                            aria-current={link.active ? 'page' : undefined}
                            className={cn(
                                'rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors',
                                link.active
                                    ? 'border-midnight bg-midnight text-paper'
                                    : 'border-line bg-surface text-ink hover:bg-paper',
                            )}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ) : (
                        <span
                            key={`${link.label}-${index}`}
                            className="text-ink-muted rounded-lg border border-transparent px-3 py-1.5 text-xs"
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    ),
                )}
                {paginator.next_page_url && (
                    <Link
                        href={paginator.next_page_url}
                        preserveScroll
                        className="border-line bg-surface text-ink hover:bg-paper rounded-lg border px-3 py-1.5 text-xs font-semibold"
                    >
                        Next
                    </Link>
                )}
            </div>
        </nav>
    );
}

import { cn } from '@/lib/utils';
import { Link } from '@inertiajs/react';
import {
    AlertTriangle,
    ArrowRight,
    CheckCircle2,
    GitBranch,
    Handshake,
    ShieldAlert,
} from 'lucide-react';
import type { AttentionItem } from './types';

function AttentionIcon({ kind }: { kind: AttentionItem['kind'] }) {
    if (kind === 'pending_handover') {
        return <Handshake className="size-4 shrink-0" aria-hidden="true" />;
    }
    if (kind === 'owner_unavailable') {
        return <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />;
    }
    if (kind === 'unconfirmed_dependency') {
        return <GitBranch className="size-4 shrink-0" aria-hidden="true" />;
    }
    return <ShieldAlert className="size-4 shrink-0" aria-hidden="true" />;
}

export function NeedsAttention({ items }: { items: AttentionItem[] }) {
    return (
        <section
            aria-labelledby="needs-attention-heading"
            className="border-line bg-surface rounded-3xl border p-5 sm:p-6"
        >
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-ink-muted font-mono text-[11px] font-medium tracking-[0.14em] uppercase">
                        Needs attention
                    </p>
                    <h2
                        id="needs-attention-heading"
                        className="font-display text-ink mt-1 text-xl font-semibold"
                    >
                        Clear follow-ups
                    </h2>
                </div>
                {items.length > 0 && (
                    <span className="bg-warning-soft text-warning rounded-full px-2.5 py-0.5 font-mono text-xs font-semibold">
                        {items.length}
                    </span>
                )}
            </div>

            {items.length === 0 ? (
                <div className="border-success/25 bg-success-soft/55 mt-4 flex items-start gap-3 rounded-2xl border p-4">
                    <CheckCircle2
                        className="text-success mt-0.5 size-5 shrink-0"
                        aria-hidden="true"
                    />
                    <p className="text-ink text-sm leading-relaxed font-medium">
                        Everything is in place. Your household is running
                        smoothly.
                    </p>
                </div>
            ) : (
                <ul className="mt-4 space-y-2.5">
                    {items.map((item) => (
                        <li
                            key={item.id}
                            className={cn(
                                'rounded-2xl border p-3.5 transition-colors',
                                item.severity === 'danger' &&
                                    'border-danger/30 bg-danger-soft/55',
                                item.severity === 'warning' &&
                                    'border-warm/45 bg-warning-soft/55',
                                item.severity === 'info' &&
                                    'border-line bg-canvas/60',
                            )}
                        >
                            <div className="flex items-start gap-2.5">
                                <span
                                    className={cn(
                                        'mt-0.5',
                                        item.severity === 'danger' &&
                                            'text-danger',
                                        item.severity === 'warning' &&
                                            'text-warning',
                                        item.severity === 'info' &&
                                            'text-ink-muted',
                                    )}
                                >
                                    <AttentionIcon kind={item.kind} />
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="text-ink text-sm leading-snug font-semibold">
                                        {item.title}
                                    </p>
                                    <p className="text-ink-soft mt-1 text-xs leading-relaxed">
                                        {item.reason}
                                    </p>
                                    <Link
                                        href={item.action_href}
                                        className="text-primary hover:text-primary-strong mt-2 inline-flex items-center gap-1 text-xs font-semibold transition-colors"
                                    >
                                        {item.action_label}
                                        <ArrowRight
                                            className="size-3.5"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </div>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

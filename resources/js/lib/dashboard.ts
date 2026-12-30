export type HouseholdDayPeriod = 'dawn' | 'day' | 'dusk' | 'night';

export type AvailabilityWindowStatus =
    'available' | 'limited' | 'unavailable' | 'not_set';

export type CoverageStatus =
    | 'covered'
    | 'needs_backup'
    | 'at_risk'
    | 'unassigned'
    | 'completed'
    | 'cancelled';

export interface HouseholdClock {
    timezone: string;
    isFallback: boolean;
    hour: number;
    minute: number;
    timeLabel: string;
    dateLabel: string;
    period: HouseholdDayPeriod;
    periodLabel: string;
    greeting: string;
}

function validateTimeZone(timezone?: string | null): {
    tz: string;
    isFallback: boolean;
} {
    if (!timezone || !timezone.trim()) {
        return { tz: 'UTC', isFallback: true };
    }

    try {
        new Intl.DateTimeFormat('en-US', { timeZone: timezone });
        return { tz: timezone, isFallback: false };
    } catch {
        return { tz: 'UTC', isFallback: true };
    }
}

export function resolveHouseholdClock(
    isoNow: string | undefined,
    householdTimezone: string | null | undefined,
    serverFallbackFlag?: boolean,
): HouseholdClock {
    const validated = validateTimeZone(householdTimezone);
    const isFallback = Boolean(serverFallbackFlag || validated.isFallback);
    const tz = validated.tz;

    const date = isoNow ? new Date(isoNow) : new Date();
    const validDate = Number.isNaN(date.getTime()) ? new Date() : date;

    const hourFormatter = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    });

    const parts = hourFormatter.formatToParts(validDate);
    const hour = Number(
        parts.find((part) => part.type === 'hour')?.value ?? '12',
    );
    const minute = Number(
        parts.find((part) => part.type === 'minute')?.value ?? '0',
    );

    const timeLabel = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

    const dateLabel = new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        weekday: 'long',
        day: 'numeric',
        month: 'long',
    }).format(validDate);

    let period: HouseholdDayPeriod;
    let periodLabel: string;
    let greeting: string;

    if (hour >= 5 && hour < 8) {
        period = 'dawn';
        periodLabel = 'Early morning';
        greeting = 'Good morning';
    } else if (hour >= 8 && hour < 17) {
        period = 'day';
        periodLabel = hour < 12 ? 'Morning' : 'Afternoon';
        greeting = hour < 12 ? 'Good morning' : 'Good afternoon';
    } else if (hour >= 17 && hour < 20) {
        period = 'dusk';
        periodLabel = 'Evening';
        greeting = 'Good evening';
    } else {
        period = 'night';
        periodLabel = 'Night';
        greeting = 'Quiet evening';
    }

    return {
        timezone: tz,
        isFallback,
        hour,
        minute,
        timeLabel,
        dateLabel,
        period,
        periodLabel,
        greeting,
    };
}

export function formatHouseholdTime(
    value: string | null | undefined,
    timeZone: string,
): string | null {
    if (!value) {
        return null;
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return null;
    }

    const { tz } = validateTimeZone(timeZone);

    return new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    }).format(date);
}

export function firstName(name?: string | null): string | null {
    if (!name) {
        return null;
    }
    const trimmed = name.trim();
    if (!trimmed) {
        return null;
    }
    return trimmed.split(/\s+/)[0] ?? null;
}

export const windowStatusMeta: Record<
    AvailabilityWindowStatus,
    {
        label: string;
        shortLabel: string;
        description: string;
    }
> = {
    available: {
        label: 'Available',
        shortLabel: 'Available',
        description: 'Warm lit window — available right now.',
    },
    limited: {
        label: 'Limited capacity',
        shortLabel: 'Limited',
        description: 'Dimmed window — limited availability right now.',
    },
    unavailable: {
        label: 'Unavailable',
        shortLabel: 'Unavailable',
        description: 'Dark window — marked unavailable right now.',
    },
    not_set: {
        label: 'Not set',
        shortLabel: 'Not set',
        description:
            'Closed curtains — no availability recorded for right now. This does not mean unavailable.',
    },
};

export const coverageStatusMeta: Record<
    CoverageStatus,
    {
        label: string;
        tone: 'success' | 'warning' | 'danger' | 'neutral' | 'info';
    }
> = {
    covered: { label: 'Covered', tone: 'success' },
    needs_backup: { label: 'Needs backup', tone: 'warning' },
    at_risk: { label: 'At risk', tone: 'danger' },
    unassigned: { label: 'Unassigned', tone: 'neutral' },
    completed: { label: 'Completed', tone: 'neutral' },
    cancelled: { label: 'Cancelled', tone: 'neutral' },
};

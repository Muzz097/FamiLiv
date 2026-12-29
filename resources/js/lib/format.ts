function safeTimeZone(timeZone?: string | null): string | undefined {
    if (!timeZone) {
        return undefined;
    }

    try {
        new Intl.DateTimeFormat(undefined, { timeZone });
        return timeZone;
    } catch {
        return undefined;
    }
}

export function formatDateTime(
    value?: string | null,
    timeZone?: string | null,
): string {
    if (!value) {
        return '—';
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    return new Intl.DateTimeFormat(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: safeTimeZone(timeZone),
    }).format(date);
}

export function formatDate(
    value?: string | null,
    timeZone?: string | null,
): string {
    if (!value) {
        return '—';
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    return new Intl.DateTimeFormat(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        timeZone: safeTimeZone(timeZone),
    }).format(date);
}

export function formatRelative(value?: string | null): string {
    if (!value) {
        return '—';
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return '—';
    }

    const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
    const abs = Math.abs(diffSeconds);

    if (abs < 60) {
        return 'just now';
    }

    const formatter = new Intl.RelativeTimeFormat(undefined, {
        numeric: 'auto',
    });

    if (abs < 3600) {
        return formatter.format(Math.round(diffSeconds / 60), 'minute');
    }
    if (abs < 86400) {
        return formatter.format(Math.round(diffSeconds / 3600), 'hour');
    }
    if (abs < 604800) {
        return formatter.format(Math.round(diffSeconds / 86400), 'day');
    }

    return formatDate(value);
}

function partsToMap(parts: Intl.DateTimeFormatPart[]): Record<string, string> {
    return parts.reduce<Record<string, string>>((carry, part) => {
        if (part.type !== 'literal') {
            carry[part.type] = part.value;
        }
        return carry;
    }, {});
}

function zonedParts(date: Date, timeZone?: string | null) {
    const formatter = new Intl.DateTimeFormat('en-US', {
        timeZone: safeTimeZone(timeZone) ?? 'UTC',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23',
    });

    return partsToMap(formatter.formatToParts(date));
}

/**
 * Convert an ISO timestamp into a `datetime-local` value rendered in the
 * household's timezone.
 */
export function toDateTimeLocal(
    value?: string | null,
    timeZone?: string | null,
): string {
    if (!value) {
        return '';
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return '';
    }

    const parts = zonedParts(date, timeZone);

    return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

/**
 * Interpret a `datetime-local` value as wall-clock time in the household
 * timezone and convert it to an ISO instant for the backend.
 */
export function fromDateTimeLocal(
    value: string,
    timeZone?: string | null,
): string | null {
    if (!value) {
        return null;
    }

    const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
    if (!match) {
        return null;
    }

    const [, year, month, day, hour, minute] = match;
    const wallUtc = Date.UTC(
        Number(year),
        Number(month) - 1,
        Number(day),
        Number(hour),
        Number(minute),
    );

    const tz = safeTimeZone(timeZone) ?? 'UTC';
    let guess = wallUtc;

    // Two passes handle daylight-saving offsets around a boundary.
    for (let index = 0; index < 2; index++) {
        const parts = zonedParts(new Date(guess), tz);
        const asZoned = Date.UTC(
            Number(parts.year),
            Number(parts.month) - 1,
            Number(parts.day),
            Number(parts.hour),
            Number(parts.minute),
            Number(parts.second),
        );
        const offset = asZoned - guess;
        guess = wallUtc - offset;
    }

    return new Date(guess).toISOString();
}

export function timezoneOptions(): string[] {
    try {
        const supported = (
            Intl as typeof Intl & {
                supportedValuesOf?: (key: string) => string[];
            }
        ).supportedValuesOf?.('timeZone');

        if (supported && supported.length > 0) {
            return supported;
        }
    } catch {
        // Fall through to a pragmatic fallback list.
    }

    return [
        'UTC',
        'Asia/Jakarta',
        'Asia/Makassar',
        'Asia/Jayapura',
        'Asia/Singapore',
        'Asia/Tokyo',
        'Europe/London',
        'Europe/Amsterdam',
        'America/New_York',
        'America/Los_Angeles',
        'Australia/Sydney',
    ];
}

export function localTimezone(): string {
    try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
    } catch {
        return 'UTC';
    }
}

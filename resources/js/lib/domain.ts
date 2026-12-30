import type { MembershipRole } from '@/types';

export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export const roleLabels: Record<MembershipRole, string> = {
    owner: 'Owner',
    adult_member: 'Adult member',
    young_member: 'Young member',
    trusted_helper: 'Trusted helper',
};

export function roleLabel(role?: string | null): string {
    if (!role) {
        return 'Member';
    }

    return roleLabels[role as MembershipRole] ?? role;
}

export const responsibilityStatusLabels: Record<string, string> = {
    planned: 'Planned',
    active: 'Active',
    completed: 'Completed',
    cancelled: 'Cancelled',
};

export const responsibilityStatusTones: Record<string, BadgeTone> = {
    planned: 'info',
    active: 'success',
    completed: 'neutral',
    cancelled: 'danger',
};

export const priorityLabels: Record<string, string> = {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
    critical: 'Critical',
};

export const priorityTones: Record<string, BadgeTone> = {
    low: 'neutral',
    medium: 'info',
    high: 'warning',
    critical: 'danger',
};

export const availabilityStatusLabels: Record<string, string> = {
    available: 'Available',
    limited: 'Limited capacity',
    unavailable: 'Unavailable',
};

export const availabilityStatusTones: Record<string, BadgeTone> = {
    available: 'success',
    limited: 'warning',
    unavailable: 'danger',
};

export const relationTypeLabels: Record<string, string> = {
    must_complete_first: 'Must complete first',
    blocks: 'Blocks',
    enables: 'Enables',
    requires: 'Requires',
};

export const reasonCategoryLabels: Record<string, string> = {
    travel: 'Travel',
    illness: 'Health / rest',
    work_conflict: 'Work conflict',
    family_event: 'Family event',
    school: 'School',
    other: 'Other',
};

export const effortLabels: Record<string, string> = {
    low: 'Low',
    medium: 'Medium',
    high: 'High',
};

export const handoverStatusLabels: Record<string, string> = {
    pending: 'Pending consent',
    accepted: 'Accepted',
    rejected: 'Declined',
    cancelled: 'Cancelled',
    expired: 'Expired',
};

export const handoverStatusTones: Record<string, BadgeTone> = {
    pending: 'warning',
    accepted: 'success',
    rejected: 'danger',
    cancelled: 'neutral',
    expired: 'neutral',
};

export const continuityEventLabels: Record<string, string> = {
    handover_proposed: 'Handover proposed',
    handover_accepted: 'Handover accepted',
    handover_rejected: 'Handover declined',
    handover_cancelled: 'Handover cancelled',
    handover_expired: 'Handover expired',
    responsibility_owner_changed: 'Ownership transferred',
};

export function labelFor(
    labels: Record<string, string>,
    value?: string | null,
): string {
    if (!value) {
        return '—';
    }

    return labels[value] ?? value;
}

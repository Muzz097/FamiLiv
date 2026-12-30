export interface User {
    id: number;
    name: string;
    email: string;
    email_verified_at?: string | null;
}

export interface Flash {
    success?: string | null;
    error?: string | null;
    status?: string | null;
}

export interface MembershipSummary {
    id: number;
    household_id: number;
    role: MembershipRole;
    status: string;
}

export type MembershipRole =
    'owner' | 'adult_member' | 'young_member' | 'trusted_helper';

export interface Member {
    id: number;
    role: MembershipRole;
    status?: string;
    joined_at?: string | null;
    user: {
        id?: number;
        name?: string | null;
        email?: string | null;
    };
}

export interface HouseholdSummary {
    id: number;
    name: string;
    timezone: string;
}

export interface SharedHousehold extends HouseholdSummary {
    role?: MembershipRole | null;
}

export interface PendingInvitationSummary {
    id: number;
    household_name?: string | null;
    inviter_name?: string | null;
    email: string;
    role: MembershipRole | string;
    expires_at?: string | null;
}

export interface PendingHandoverSummary {
    id: number;
    household_id: number;
    household_name?: string | null;
    responsibility_title: string;
    from_name: string;
    proposed_at?: string | null;
    expires_at?: string | null;
}

export interface Household {
    id: number;
    name: string;
    timezone: string;
    role?: MembershipRole | null;
    members_count?: number;
    created_at?: string | null;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface Paginator<T> {
    data: T[];
    current_page: number;
    last_page: number;
    from: number | null;
    to: number | null;
    total: number;
    links: PaginationLink[];
    prev_page_url: string | null;
    next_page_url: string | null;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User | null;
    };
    flash: Flash;
    currentMembership: MembershipSummary | null;
    currentHousehold?: HouseholdSummary | null;
    households?: SharedHousehold[];
    pendingInvitations?: PendingInvitationSummary[];
    pendingHandovers?: PendingHandoverSummary[];
};

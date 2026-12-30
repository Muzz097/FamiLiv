import type { AvailabilityWindowStatus, CoverageStatus } from '@/lib/dashboard';

export interface DashboardHousehold {
    id: number;
    name: string;
    timezone: string;
    timezone_fallback?: boolean;
}

export interface DashboardMemberAvailability {
    status: AvailabilityWindowStatus;
    capacity_percentage: number | null;
    ends_at: string | null;
    reason_category: string | null;
}

export interface DashboardMember {
    id: number;
    role: string;
    status?: string;
    joined_at?: string | null;
    user: {
        id?: number;
        name?: string | null;
    };
    current_availability: DashboardMemberAvailability;
}

export interface DashboardSummary {
    members: number;
    responsibilities_total: number;
    responsibilities_planned: number;
    responsibilities_active: number;
    responsibilities_completed: number;
    responsibilities_cancelled: number;
    dependencies_confirmed: number;
    dependencies_unconfirmed: number;
    availability_upcoming: number;
    pending_invitations: number | null;
    pending_handovers?: number;
    pending_handovers_for_me?: number;
}

export interface DashboardSnapshot {
    active_planned_total: number;
    active_planned_with_backup: number;
    upcoming_changes_7d: number;
    capacity: Record<AvailabilityWindowStatus, number>;
}

export interface DashboardSetupState {
    invite_members: boolean;
    add_responsibility: boolean;
    set_availability: boolean;
    establish_backup: boolean;
}

export interface TodayResponsibilityItem {
    id: number;
    title: string;
    category?: string | null;
    status: string;
    priority: string;
    scheduled_start_at?: string | null;
    due_at?: string | null;
    estimated_duration_minutes?: number | null;
    owner: { id?: number | null; name?: string | null };
    backup: { id?: number | null; name?: string | null } | null;
    coverage_status: CoverageStatus;
    is_overdue: boolean;
    confirmed_dependencies_count: number;
    unconfirmed_dependencies_count: number;
}

export interface AttentionItem {
    id: string;
    kind:
        | 'pending_handover'
        | 'owner_unavailable'
        | 'unconfirmed_dependency'
        | 'missing_backup';
    severity: 'danger' | 'warning' | 'info';
    title: string;
    reason: string;
    action_label: string;
    action_href: string;
}

export interface DashboardPendingInvitation {
    id: number;
    email: string;
    role: string;
    expires_at?: string | null;
}

export interface DashboardCan {
    update: boolean;
    inviteMembers: boolean;
    createResponsibilities: boolean;
}

export interface DashboardProps {
    household: DashboardHousehold;
    households: Array<{ id: number; name: string }>;
    membership: { id: number; role: string };
    members: DashboardMember[];
    serverNow: string;
    summary: DashboardSummary;
    snapshot: DashboardSnapshot;
    setup: DashboardSetupState;
    todayResponsibilities: TodayResponsibilityItem[];
    upcomingResponsibilities: Array<{
        id: number;
        title: string;
        status: string;
        priority: string;
        due_at?: string | null;
        scheduled_start_at?: string | null;
        owner: { name?: string | null };
        backup: { name?: string | null } | null;
        coverage_status?: CoverageStatus;
    }>;
    upcomingAvailability: Array<{
        id: number;
        status: string;
        starts_at?: string | null;
        ends_at?: string | null;
        reason_category?: string | null;
        capacity_percentage?: number | null;
        member: { name?: string | null };
    }>;
    unconfirmedDependencies: Array<{
        id: number;
        relation_type: string;
        source: { id?: number; title?: string | null };
        dependent: { id?: number; title?: string | null };
    }>;
    attentionItems: AttentionItem[];
    pendingInvitations: DashboardPendingInvitation[];
    can: DashboardCan;
}

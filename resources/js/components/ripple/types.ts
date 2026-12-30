export type ImpactClass =
    'direct' | 'downstream' | 'needs_review' | 'unaffected';

export interface RippleDisplayNode {
    id: number;
    title: string;
    status: string;
    priority: string;
    category?: string | null;
    scheduled_start_at?: string | null;
    due_at?: string | null;
    estimated_duration_minutes?: number | null;
    owner: { id?: number; name?: string | null } | null;
    backup: { id?: number; name?: string | null } | null;
    impactClass: ImpactClass;
    depth: number | null;
    predecessor: number | null;
    predecessorTitle: string | null;
    impactReason: string | null;
    atRisk: boolean;
}

export interface RippleDisplayEdge {
    id: number;
    source: number;
    target: number;
    type: string;
    explanation?: string | null;
    confirmed: boolean;
    activePath: boolean;
}

export interface RippleDisplayGraph {
    nodes: RippleDisplayNode[];
    edges: RippleDisplayEdge[];
    confirmedEdgeCount: number;
    unconfirmedEdgeCount: number;
    truncated: boolean;
}

export interface RippleStats {
    directCount: number;
    downstreamCount: number;
    totalNodes: number;
    totalEdges: number;
    maxDepth: number;
    truncated: boolean;
}

export interface RippleMemberOption {
    id: number;
    name: string;
    role: string;
    current_status: 'available' | 'limited' | 'unavailable' | 'not_set';
}

export interface RippleMapPageProps {
    household: {
        id: number;
        name: string;
        timezone: string;
    };
    graph: {
        nodes: Array<{
            id: number;
            title: string;
            status: string;
            owner: { name?: string | null } | null;
            backup: { name?: string | null } | null;
            impactClass: string;
            depth: number;
            predecessor: number | null;
        }>;
        edges: Array<{
            source: number;
            target: number;
            type: string;
        }>;
        stats: RippleStats;
    };
    displayGraph: RippleDisplayGraph;
    focus: {
        mode: 'responsibility' | 'member';
        responsibilityId: number | null;
        memberId: number | null;
        memberName: string | null;
        included: boolean;
        reviewCount: number;
    };
    members: RippleMemberOption[];
    can: {
        createDependency: boolean;
        createResponsibility: boolean;
        proposeHandover: boolean;
    };
}

import type { HouseholdSummary } from '@/types';
import {
    Handshake,
    House,
    ListChecks,
    Network,
    Scale,
    Sparkles,
    UsersRound,
} from 'lucide-react';

export type PrimaryNavKey = 'rumah' | 'tugas' | 'peta-dampak' | 'keluarga';

export interface PrimaryNavItem {
    key: PrimaryNavKey;
    label: string;
    description: string;
    href: string;
    icon: typeof House;
    active: boolean;
}

export interface SecondaryNavItem {
    key: 'plan-b' | 'handovers' | 'rata';
    label: string;
    href: string;
    icon: typeof Sparkles;
    active: boolean;
}

export function buildPrimaryNav(
    household: HouseholdSummary | null | undefined,
): PrimaryNavItem[] {
    if (!household) {
        return [];
    }

    return [
        {
            key: 'rumah',
            label: 'Rumah',
            description: 'Household overview',
            href: route('households.dashboard', household.id),
            icon: House,
            active:
                route().current('households.dashboard') ||
                route().current('dashboard'),
        },
        {
            key: 'tugas',
            label: 'Tugas',
            description: 'Shared responsibilities',
            href: route('households.responsibilities.index', household.id),
            icon: ListChecks,
            active: route().current('households.responsibilities.*'),
        },
        {
            key: 'peta-dampak',
            label: 'Peta Dampak',
            description: 'Ripple map & dependencies',
            href: route('households.ripple-map', household.id),
            icon: Network,
            active:
                route().current('households.ripple-map') ||
                route().current('households.dependencies.*'),
        },
        {
            key: 'keluarga',
            label: 'Keluarga',
            description: 'Members & availability',
            href: route('households.show', household.id),
            icon: UsersRound,
            active:
                route().current('households.show') ||
                route().current('households.edit') ||
                route().current('households.availability.*'),
        },
    ];
}

export function buildContinuityNav(
    household: HouseholdSummary | null | undefined,
): SecondaryNavItem[] {
    if (!household) {
        return [];
    }

    return [
        {
            key: 'plan-b',
            label: 'Plan B',
            href: route('households.plan-b', household.id),
            icon: Sparkles,
            active: route().current('households.plan-b'),
        },
        {
            key: 'handovers',
            label: 'Handovers',
            href: route('households.handovers.index', household.id),
            icon: Handshake,
            active: route().current('households.handovers.*'),
        },
        {
            key: 'rata',
            label: 'RATA Insights',
            href: route('households.rata', household.id),
            icon: Scale,
            active: route().current('households.rata'),
        },
    ];
}

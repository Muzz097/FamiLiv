import type { HouseholdSummary } from '@/types';
import { GitBranch, House, ListChecks, UsersRound } from 'lucide-react';

export type PrimaryNavKey = 'rumah' | 'tugas' | 'peta-dampak' | 'keluarga';

export interface PrimaryNavItem {
    key: PrimaryNavKey;
    label: string;
    description: string;
    href: string;
    icon: typeof House;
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
            description: 'Dependencies & ripple links',
            href: route('households.dependencies.index', household.id),
            icon: GitBranch,
            active:
                route().current('households.dependencies.*') ||
                route().current('households.ripple-map'),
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

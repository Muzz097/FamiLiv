<?php

namespace App\Services\Rata;

use App\Models\Availability;
use App\Models\Household;
use App\Models\HouseholdMembership;
use App\Models\Responsibility;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

/**
 * RataEngineService — Adaptive Household Responsibility Balancing (MVP).
 *
 * Measures five distinct dimensions with explicit units and data coverage:
 * Time Load, Effort Load, Planning Load, Coordination Load, and Availability.
 *
 * Never treats missing data as zero, never labels a member as unfair/lazy,
 * and never exposes private availability notes.
 */
class RataEngineService
{
    public const EFFORT_SCALE = [
        'low' => 1,
        'medium' => 2,
        'high' => 3,
    ];

    public const INDICATOR_WEIGHTS = [
        'time' => 0.30,
        'effort' => 0.20,
        'planning' => 0.20,
        'coordination' => 0.15,
        'availability_pressure' => 0.15,
    ];

    public const MINIMUM_COVERAGE_PERCENT = 40;

    /**
     * Calculate RATA workload profiles for the next 7 days in the household's timezone.
     *
     * @return array<string, mixed>
     */
    public function analyze(Household $household, HouseholdMembership $viewerMembership): array
    {
        $timezone = in_array($household->timezone, timezone_identifiers_list(), true)
            ? $household->timezone
            : 'UTC';

        $nowUtc = CarbonImmutable::now('UTC');
        $periodStartUtc = $nowUtc->setTimezone($timezone)->startOfDay()->setTimezone('UTC');
        $periodEndUtc = $nowUtc->setTimezone($timezone)->addDays(6)->endOfDay()->setTimezone('UTC');
        $periodMinutes = max(1, (int) $periodStartUtc->diffInMinutes($periodEndUtc));

        $memberships = $household->activeMemberships()
            ->with('user:id,name')
            ->orderByRaw("CASE role WHEN 'owner' THEN 0 WHEN 'adult_member' THEN 1 WHEN 'trusted_helper' THEN 2 ELSE 3 END")
            ->orderBy('joined_at')
            ->get();

        // Active & planned responsibilities in this household (one query)
        $responsibilities = $household->responsibilities()
            ->whereIn('status', ['planned', 'active'])
            ->get([
                'id',
                'title',
                'owner_membership_id',
                'backup_membership_id',
                'estimated_duration_minutes',
                'effort_level',
                'planning_load',
                'coordination_load',
                'priority',
                'status',
            ]);

        $byOwner = $responsibilities->groupBy('owner_membership_id');

        // Availability windows overlapping the 7-day period (NO private notes loaded!)
        $availabilitiesByMember = $household->availabilities()
            ->where('starts_at', '<', $periodEndUtc)
            ->where('ends_at', '>', $periodStartUtc)
            ->get([
                'id',
                'membership_id',
                'starts_at',
                'ends_at',
                'status',
                'capacity_percentage',
            ])
            ->groupBy('membership_id');

        $profiles = $memberships->map(function (HouseholdMembership $member) use (
            $byOwner,
            $availabilitiesByMember,
            $periodStartUtc,
            $periodEndUtc,
            $periodMinutes,
        ) {
            return $this->buildMemberProfile(
                member: $member,
                owned: $byOwner->get($member->id) ?? collect(),
                windows: $availabilitiesByMember->get($member->id) ?? collect(),
                periodStartUtc: $periodStartUtc,
                periodEndUtc: $periodEndUtc,
                periodMinutes: $periodMinutes,
            );
        })->values()->all();

        // Normalize optional "estimated workload indicator" ONLY across members meeting minimum coverage
        $maxTime = max(1, (int) collect($profiles)->max(fn (array $p) => $p['dimensions']['time']['total_minutes']));
        $maxEffort = max(1, (int) collect($profiles)->max(fn (array $p) => $p['dimensions']['effort']['total_points']));
        $maxPlanning = max(1, (int) collect($profiles)->max(fn (array $p) => $p['dimensions']['planning']['total_points']));
        $maxCoord = max(1, (int) collect($profiles)->max(fn (array $p) => $p['dimensions']['coordination']['total_points']));

        foreach ($profiles as &$profile) {
            $dims = $profile['dimensions'];
            $knownWeight = 0.0;
            $weighted = 0.0;

            if ($dims['time']['coverage_percent'] > 0) {
                $knownWeight += self::INDICATOR_WEIGHTS['time'];
                $weighted += self::INDICATOR_WEIGHTS['time'] * ($dims['time']['total_minutes'] / $maxTime);
            }
            if ($dims['effort']['coverage_percent'] > 0) {
                $knownWeight += self::INDICATOR_WEIGHTS['effort'];
                $weighted += self::INDICATOR_WEIGHTS['effort'] * ($dims['effort']['total_points'] / $maxEffort);
            }
            if ($dims['planning']['coverage_percent'] > 0) {
                $knownWeight += self::INDICATOR_WEIGHTS['planning'];
                $weighted += self::INDICATOR_WEIGHTS['planning'] * ($dims['planning']['total_points'] / $maxPlanning);
            }
            if ($dims['coordination']['coverage_percent'] > 0) {
                $knownWeight += self::INDICATOR_WEIGHTS['coordination'];
                $weighted += self::INDICATOR_WEIGHTS['coordination'] * ($dims['coordination']['total_points'] / $maxCoord);
            }
            if ($dims['availability']['has_records']) {
                $knownWeight += self::INDICATOR_WEIGHTS['availability_pressure'];
                $pressure = ($dims['availability']['unavailable_minutes'] + (0.5 * $dims['availability']['limited_minutes']))
                    / max(1, $dims['availability']['recorded_minutes']);
                $weighted += self::INDICATOR_WEIGHTS['availability_pressure'] * min(1.0, $pressure);
            }

            $overallCoverage = (int) round($knownWeight * 100);
            $profile['data_coverage_percent'] = $overallCoverage;
            $profile['workload_indicator'] = (
                $profile['active_count'] > 0
                && $overallCoverage >= self::MINIMUM_COVERAGE_PERCENT
                && $knownWeight > 0
            )
                ? round(($weighted / $knownWeight) * 100, 1)
                : null;
        }
        unset($profile);

        // Household-wide data completeness summary
        $totalActive = $responsibilities->count();
        $householdCoverage = [
            'total_active_responsibilities' => $totalActive,
            'with_time_estimate' => $responsibilities->whereNotNull('estimated_duration_minutes')->count(),
            'with_effort_level' => $responsibilities->whereNotNull('effort_level')->count(),
            'with_planning_load' => $responsibilities->whereNotNull('planning_load')->count(),
            'with_coordination_load' => $responsibilities->whereNotNull('coordination_load')->count(),
            'with_backup' => $responsibilities->whereNotNull('backup_membership_id')->count(),
            'members_with_availability' => collect($profiles)->filter(fn (array $p) => $p['dimensions']['availability']['has_records'])->count(),
            'total_members' => count($profiles),
        ];

        $indicators = $this->deriveDiscussionIndicators($profiles, $responsibilities);

        // Privacy scoping: young_member and trusted_helper see full detail for themselves
        // and compact workload summary for the household without exposing individual notes.
        $isRestrictedViewer = ! in_array($viewerMembership->role, ['owner', 'adult_member'], true);

        return [
            'period' => [
                'starts_at' => $periodStartUtc->toIso8601String(),
                'ends_at' => $periodEndUtc->toIso8601String(),
                'timezone' => $timezone,
                'label' => 'Next 7 days',
            ],
            'profiles' => $profiles,
            'coverage' => $householdCoverage,
            'indicators' => $indicators,
            'viewer' => [
                'membership_id' => $viewerMembership->id,
                'restricted' => $isRestrictedViewer,
            ],
            'methodology' => [
                'dimensions' => [
                    [
                        'key' => 'time',
                        'label' => 'Time Load',
                        'unit' => 'minutes',
                        'definition' => 'Sum of estimated minutes for active and planned responsibilities currently owned.',
                    ],
                    [
                        'key' => 'effort',
                        'label' => 'Effort Load',
                        'unit' => 'points (low=1, medium=2, high=3)',
                        'definition' => 'Approximate physical effort or task complexity using a 1–3 ordinal scale.',
                    ],
                    [
                        'key' => 'planning',
                        'label' => 'Planning Load',
                        'unit' => '1–10 scale per task',
                        'definition' => 'Mental effort spent remembering, anticipating, and preparing ahead of execution.',
                    ],
                    [
                        'key' => 'coordination',
                        'label' => 'Coordination Load',
                        'unit' => '1–10 scale per task',
                        'definition' => 'Effort spent aligning people, schedules, reminders, and handoffs.',
                    ],
                    [
                        'key' => 'availability',
                        'label' => 'Availability',
                        'unit' => 'hours recorded over 7 days',
                        'definition' => 'Time and capacity constraints recorded for the period. Treated as a constraint, not a contribution score.',
                    ],
                ],
                'indicator_weights' => self::INDICATOR_WEIGHTS,
                'minimum_coverage_percent' => self::MINIMUM_COVERAGE_PERCENT,
                'disclaimers' => [
                    'Equal task counts do not reflect equal time, effort, planning, or coordination load.',
                    'Equal estimated workload is not automatically fair — personal capacity, paid work, care needs, and preferences matter.',
                    'Missing estimates are disclosed explicitly and never treated as zero.',
                    'RATA indicators are conversation starters for the household, not rankings or moral judgments.',
                ],
            ],
        ];
    }

    /**
     * @param  Collection<int, Responsibility>  $owned
     * @param  Collection<int, Availability>  $windows
     * @return array<string, mixed>
     */
    private function buildMemberProfile(
        HouseholdMembership $member,
        Collection $owned,
        Collection $windows,
        CarbonImmutable $periodStartUtc,
        CarbonImmutable $periodEndUtc,
        int $periodMinutes,
    ): array {
        $activeCount = $owned->count();

        $withTime = $owned->whereNotNull('estimated_duration_minutes');
        $withEffort = $owned->whereNotNull('effort_level');
        $withPlanning = $owned->whereNotNull('planning_load');
        $withCoord = $owned->whereNotNull('coordination_load');
        $withoutBackup = $owned->whereNull('backup_membership_id')->count();

        $totalMinutes = (int) $withTime->sum('estimated_duration_minutes');
        $effortPoints = (int) $withEffort->sum(fn (Responsibility $r) => self::EFFORT_SCALE[$r->effort_level] ?? 0);
        $planningTotal = (int) $withPlanning->sum('planning_load');
        $coordTotal = (int) $withCoord->sum('coordination_load');

        $availabilitySummary = $this->summarizeAvailability($windows, $periodStartUtc, $periodEndUtc, $periodMinutes);

        return [
            'membership_id' => $member->id,
            'name' => $member->user?->name ?? 'Household member',
            'role' => $member->role,
            'active_count' => $activeCount,
            'without_backup_count' => $withoutBackup,
            'dimensions' => [
                'time' => [
                    'total_minutes' => $totalMinutes,
                    'recorded_count' => $withTime->count(),
                    'missing_count' => $activeCount - $withTime->count(),
                    'coverage_percent' => $activeCount > 0 ? (int) round(($withTime->count() / $activeCount) * 100) : 0,
                ],
                'effort' => [
                    'total_points' => $effortPoints,
                    'average_points' => $withEffort->isNotEmpty() ? round($effortPoints / $withEffort->count(), 1) : null,
                    'low_count' => $withEffort->where('effort_level', 'low')->count(),
                    'medium_count' => $withEffort->where('effort_level', 'medium')->count(),
                    'high_count' => $withEffort->where('effort_level', 'high')->count(),
                    'recorded_count' => $withEffort->count(),
                    'missing_count' => $activeCount - $withEffort->count(),
                    'coverage_percent' => $activeCount > 0 ? (int) round(($withEffort->count() / $activeCount) * 100) : 0,
                ],
                'planning' => [
                    'total_points' => $planningTotal,
                    'average_score' => $withPlanning->isNotEmpty() ? round($planningTotal / $withPlanning->count(), 1) : null,
                    'recorded_count' => $withPlanning->count(),
                    'missing_count' => $activeCount - $withPlanning->count(),
                    'coverage_percent' => $activeCount > 0 ? (int) round(($withPlanning->count() / $activeCount) * 100) : 0,
                ],
                'coordination' => [
                    'total_points' => $coordTotal,
                    'average_score' => $withCoord->isNotEmpty() ? round($coordTotal / $withCoord->count(), 1) : null,
                    'recorded_count' => $withCoord->count(),
                    'missing_count' => $activeCount - $withCoord->count(),
                    'coverage_percent' => $activeCount > 0 ? (int) round(($withCoord->count() / $activeCount) * 100) : 0,
                ],
                'availability' => $availabilitySummary,
            ],
            'data_coverage_percent' => 0,
            'workload_indicator' => null,
        ];
    }

    /**
     * Summarize availability minutes within the 7-day period without double-counting notes or private data.
     *
     * @param  Collection<int, Availability>  $windows
     * @return array<string, mixed>
     */
    private function summarizeAvailability(
        Collection $windows,
        CarbonImmutable $periodStartUtc,
        CarbonImmutable $periodEndUtc,
        int $periodMinutes,
    ): array {
        if ($windows->isEmpty()) {
            return [
                'has_records' => false,
                'window_count' => 0,
                'available_minutes' => 0,
                'limited_minutes' => 0,
                'unavailable_minutes' => 0,
                'recorded_minutes' => 0,
                'unrecorded_minutes' => $periodMinutes,
                'coverage_percent' => 0,
            ];
        }

        $available = 0;
        $limited = 0;
        $unavailable = 0;

        foreach ($windows as $window) {
            $start = $window->starts_at->lt($periodStartUtc) ? $periodStartUtc : $window->starts_at;
            $end = $window->ends_at->gt($periodEndUtc) ? $periodEndUtc : $window->ends_at;
            $mins = max(0, (int) $start->diffInMinutes($end));

            if ($window->status === 'available') {
                $available += $mins;
            } elseif ($window->status === 'limited') {
                $limited += $mins;
            } elseif ($window->status === 'unavailable') {
                $unavailable += $mins;
            }
        }

        $recorded = min($periodMinutes, $available + $limited + $unavailable);

        return [
            'has_records' => true,
            'window_count' => $windows->count(),
            'available_minutes' => $available,
            'limited_minutes' => $limited,
            'unavailable_minutes' => $unavailable,
            'recorded_minutes' => $recorded,
            'unrecorded_minutes' => max(0, $periodMinutes - $recorded),
            'coverage_percent' => (int) round(($recorded / $periodMinutes) * 100),
        ];
    }

    /**
     * Generate respectful, factual discussion prompts — never blaming or judging members.
     *
     * @param  array<int, array<string, mixed>>  $profiles
     * @param  Collection<int, Responsibility>  $responsibilities
     * @return array<int, array<string, string>>
     */
    private function deriveDiscussionIndicators(array $profiles, Collection $responsibilities): array
    {
        $indicators = [];
        $totalActive = $responsibilities->count();

        if ($totalActive === 0) {
            $indicators[] = [
                'id' => 'no-responsibilities',
                'tone' => 'info',
                'title' => 'Not enough responsibility records yet',
                'detail' => 'Add active or planned responsibilities with duration and load estimates to see meaningful RATA insights.',
            ];

            return $indicators;
        }

        // 1. Missing estimates disclosure
        $missingTime = $responsibilities->whereNull('estimated_duration_minutes')->count();
        $missingPlanning = $responsibilities->whereNull('planning_load')->count();
        $missingCoord = $responsibilities->whereNull('coordination_load')->count();
        if ($missingTime > 0 || $missingPlanning > 0 || $missingCoord > 0) {
            $parts = [];
            if ($missingTime > 0) {
                $parts[] = "{$missingTime} missing duration";
            }
            if ($missingPlanning > 0) {
                $parts[] = "{$missingPlanning} missing planning load";
            }
            if ($missingCoord > 0) {
                $parts[] = "{$missingCoord} missing coordination load";
            }
            $indicators[] = [
                'id' => 'incomplete-estimates',
                'tone' => 'warning',
                'title' => 'Incomplete workload estimates',
                'detail' => 'Of '.$totalActive.' active/planned responsibilities: '.implode(', ', $parts).'. Missing values are excluded instead of treated as zero.',
            ];
        }

        // 2. Single-owner concentration (only when >= 2 members and >= 3 tasks)
        if (count($profiles) >= 2 && $totalActive >= 3) {
            $sorted = collect($profiles)->sortByDesc('active_count')->values();
            $highest = $sorted->first();
            $share = $highest['active_count'] / $totalActive;

            if ($share >= 0.70) {
                $pct = (int) round($share * 100);
                $indicators[] = [
                    'id' => 'concentration',
                    'tone' => 'warning',
                    'title' => 'Most active responsibilities rest with one member',
                    'detail' => "{$highest['name']} currently owns {$highest['active_count']} of {$totalActive} active/planned responsibilities ({$pct}%). Consider discussing whether backups or shared ownership would add resilience.",
                ];
            }
        }

        // 3. Planning / coordination invisibility check
        $highMentalMembers = collect($profiles)->filter(
            fn (array $p) => ($p['dimensions']['planning']['average_score'] ?? 0) >= 7
                || ($p['dimensions']['coordination']['average_score'] ?? 0) >= 7
        );
        if ($highMentalMembers->isNotEmpty()) {
            $names = $highMentalMembers->pluck('name')->join(', ');
            $indicators[] = [
                'id' => 'mental-load',
                'tone' => 'info',
                'title' => 'High planning or coordination load noticed',
                'detail' => "Tasks owned by {$names} average 7/10 or higher on planning or coordination load. Invisible mental load often matters more than raw task count.",
            ];
        }

        // 4. Backup resilience gap
        $noBackupCount = $responsibilities->whereNull('backup_membership_id')->count();
        if ($noBackupCount > 0) {
            $indicators[] = [
                'id' => 'backup-gap',
                'tone' => 'warning',
                'title' => "{$noBackupCount} ".($noBackupCount === 1 ? 'responsibility lacks' : 'responsibilities lack').' a designated backup',
                'detail' => 'Designating a backup helps the household respond calmly when availability changes. Backups are support roles and never trigger automatic transfers.',
            ];
        }

        // 5. Availability data gap
        $withoutAvail = collect($profiles)->filter(fn (array $p) => ! $p['dimensions']['availability']['has_records'])->count();
        if ($withoutAvail > 0) {
            $indicators[] = [
                'id' => 'availability-gap',
                'tone' => 'info',
                'title' => 'Some members have no availability windows recorded',
                'detail' => "{$withoutAvail} of ".count($profiles).' active members have no availability recorded for the next 7 days. Unrecorded time is shown as unknown rather than free.',
            ];
        }

        return $indicators;
    }
}

<?php

namespace App\Http\Middleware;

use App\Models\Handover;
use App\Models\Household;
use App\Models\HouseholdInvitation;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        $currentMembership = null;
        $currentHousehold = null;
        $userHouseholds = [];
        $pendingInvitations = [];
        $pendingHandovers = [];
        $household = $request->route('household');

        if ($user) {
            $households = $user->activeHouseholds()
                ->orderBy('name')
                ->get(['households.id', 'households.name', 'households.timezone']);

            $memberships = $user->householdMemberships()
                ->where('status', 'active')
                ->whereIn('household_id', $households->pluck('id'))
                ->get(['id', 'household_id', 'role', 'status'])
                ->keyBy('household_id');

            $userHouseholds = $households->map(function (Household $item) use ($memberships) {
                $membership = $memberships->get($item->id);

                return [
                    'id' => $item->id,
                    'name' => $item->name,
                    'timezone' => $item->timezone,
                    'role' => $membership?->role,
                ];
            })->values()->all();

            if ($household instanceof Household) {
                $membership = $memberships->get($household->id);

                if ($membership) {
                    $currentMembership = [
                        'id' => $membership->id,
                        'household_id' => $membership->household_id,
                        'role' => $membership->role,
                        'status' => $membership->status,
                    ];
                    $currentHousehold = [
                        'id' => $household->id,
                        'name' => $household->name,
                        'timezone' => $household->timezone,
                    ];
                }
            } elseif ($households->isNotEmpty()) {
                $first = $households->first();
                $currentHousehold = [
                    'id' => $first->id,
                    'name' => $first->name,
                    'timezone' => $first->timezone,
                ];
            }

            $pendingInvitations = fn () => HouseholdInvitation::query()
                ->where('email', $user->email)
                ->pending()
                ->with(['household:id,name', 'creator:id,name'])
                ->orderBy('expires_at')
                ->limit(10)
                ->get()
                ->map(fn (HouseholdInvitation $invitation) => [
                    'id' => $invitation->id,
                    'household_name' => $invitation->household?->name,
                    'inviter_name' => $invitation->creator?->name,
                    'email' => $invitation->email,
                    'role' => $invitation->role,
                    'expires_at' => $invitation->expires_at?->toIso8601String(),
                ])
                ->values()
                ->all();

            $activeMembershipIds = $memberships->pluck('id')->all();
            $pendingHandovers = fn () => empty($activeMembershipIds)
                ? []
                : Handover::query()
                    ->whereIn('to_membership_id', $activeMembershipIds)
                    ->pending()
                    ->where(function ($q) {
                        $q->whereNull('expires_at')->orWhere('expires_at', '>', now());
                    })
                    ->with([
                        'household:id,name',
                        'responsibility:id,title,priority',
                        'fromMembership.user:id,name',
                    ])
                    ->orderByDesc('proposed_at')
                    ->limit(10)
                    ->get()
                    ->map(fn (Handover $handover) => [
                        'id' => $handover->id,
                        'household_id' => $handover->household_id,
                        'household_name' => $handover->household?->name,
                        'responsibility_title' => $handover->responsibility?->title ?? 'Responsibility',
                        'from_name' => $handover->fromMembership?->user?->name ?? 'Household member',
                        'proposed_at' => $handover->proposed_at?->toIso8601String(),
                        'expires_at' => $handover->expires_at?->toIso8601String(),
                    ])
                    ->values()
                    ->all();
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'email_verified_at' => $user->email_verified_at?->toIso8601String(),
                ] : null,
            ],
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
                'status' => fn () => $request->session()->get('status'),
            ],
            'currentMembership' => $currentMembership,
            'currentHousehold' => $currentHousehold,
            'households' => $userHouseholds,
            'pendingInvitations' => $pendingInvitations,
            'pendingHandovers' => $pendingHandovers,
        ];
    }
}

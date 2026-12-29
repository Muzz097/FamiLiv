<?php

namespace App\Http\Controllers;

use App\Actions\Household\CreateHouseholdAction;
use App\Http\Requests\CreateHouseholdRequest;
use App\Models\Household;
use App\Models\HouseholdInvitation;
use Illuminate\Http\Request;
use Inertia\Inertia;

class HouseholdController extends Controller
{
    /**
     * Display a listing of households the user is a member of.
     */
    public function index(Request $request)
    {
        $this->authorize('viewAny', Household::class);

        $user = $request->user();

        $households = $user->activeHouseholds()
            ->withCount('activeMemberships')
            ->orderBy('name')
            ->get();

        $memberships = $user->householdMemberships()
            ->where('status', 'active')
            ->whereIn('household_id', $households->pluck('id'))
            ->get()
            ->keyBy('household_id');

        return Inertia::render('Household/Index', [
            'households' => $households->map(function (Household $household) use ($memberships) {
                $membership = $memberships->get($household->id);

                return [
                    'id' => $household->id,
                    'name' => $household->name,
                    'timezone' => $household->timezone,
                    'role' => $membership?->role,
                    'members_count' => $household->active_memberships_count,
                    'created_at' => $household->created_at?->toIso8601String(),
                ];
            })->values(),
        ]);
    }

    /**
     * Show the form for creating a new household.
     */
    public function create()
    {
        $this->authorize('create', Household::class);

        return Inertia::render('Household/Create');
    }

    /**
     * Store a newly created household.
     */
    public function store(CreateHouseholdRequest $request)
    {
        $this->authorize('create', Household::class);

        $household = (new CreateHouseholdAction)->execute(
            $request->user(),
            $request->validated('name'),
            $request->validated('timezone', 'UTC')
        );

        return redirect()->route('households.dashboard', $household)
            ->with('success', 'Household created successfully.');
    }

    /**
     * Display the specified household.
     */
    public function show(Request $request, Household $household)
    {
        $this->authorize('view', $household);

        $user = $request->user();
        $membership = $household->activeMemberships()
            ->where('user_id', $user->id)
            ->firstOrFail();

        $members = $household->activeMemberships()
            ->with('user:id,name,email')
            ->orderBy('role')
            ->get()
            ->map(fn ($member) => [
                'id' => $member->id,
                'role' => $member->role,
                'status' => $member->status,
                'joined_at' => $member->joined_at?->toIso8601String(),
                'user' => [
                    'id' => $member->user?->id,
                    'name' => $member->user?->name,
                    'email' => $member->user?->email,
                ],
            ])
            ->values();

        $isOwner = $membership->isOwner();

        $invitations = $isOwner
            ? $household->invitations()
                ->where('status', 'pending')
                ->where('expires_at', '>', now())
                ->orderBy('created_at', 'desc')
                ->get()
                ->map(fn (HouseholdInvitation $invitation) => [
                    'id' => $invitation->id,
                    'email' => $invitation->email,
                    'role' => $invitation->role,
                    'status' => $invitation->status,
                    'expires_at' => $invitation->expires_at?->toIso8601String(),
                    'created_at' => $invitation->created_at?->toIso8601String(),
                ])
                ->values()
            : collect();

        return Inertia::render('Household/Show', [
            'household' => [
                'id' => $household->id,
                'name' => $household->name,
                'timezone' => $household->timezone,
                'created_at' => $household->created_at?->toIso8601String(),
            ],
            'members' => $members,
            'invitations' => $invitations,
            'membership' => [
                'id' => $membership->id,
                'role' => $membership->role,
            ],
            'can' => [
                'update' => $user->can('update', $household),
                'delete' => $user->can('delete', $household),
                'inviteMembers' => $user->can('inviteMembers', $household),
                'deleteBlocked' => $members->count() > 1,
            ],
        ]);
    }

    /**
     * Show the form for editing the household.
     */
    public function edit(Household $household)
    {
        $this->authorize('update', $household);

        return Inertia::render('Household/Edit', [
            'household' => [
                'id' => $household->id,
                'name' => $household->name,
                'timezone' => $household->timezone,
            ],
            'can' => [
                'delete' => auth()->user()->can('delete', $household),
                'deleteBlocked' => $household->activeMemberships()->count() > 1,
            ],
        ]);
    }

    /**
     * Update the household.
     */
    public function update(Request $request, Household $household)
    {
        $this->authorize('update', $household);

        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'timezone' => 'required|timezone',
        ]);

        $household->update($validated);

        return redirect()->route('households.show', $household)
            ->with('success', 'Household updated successfully.');
    }

    /**
     * Delete the household.
     * Only owners can delete, and only if no members remain.
     */
    public function destroy(Household $household)
    {
        $this->authorize('delete', $household);

        if ($household->activeMemberships()->count() > 1) {
            return back()->withErrors(['household' => 'Cannot delete household with members.']);
        }

        $household->delete();

        return redirect()->route('households.index')
            ->with('success', 'Household deleted successfully.');
    }
}

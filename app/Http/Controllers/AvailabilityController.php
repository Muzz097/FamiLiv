<?php

namespace App\Http\Controllers;

use App\Actions\Availability\CreateAvailabilityAction;
use App\Http\Requests\StoreAvailabilityRequest;
use App\Models\Availability;
use App\Models\Household;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class AvailabilityController extends Controller
{
    public function index(Household $household)
    {
        $this->authorize('viewAny', [Availability::class, $household]);

        $user = auth()->user();

        $availabilities = $household->availabilities()
            ->with(['membership.user:id,name', 'createdBy:id,name'])
            ->orderBy('starts_at', 'desc')
            ->paginate(20)
            ->through(fn (Availability $availability) => [
                'id' => $availability->id,
                'membership_id' => $availability->membership_id,
                'starts_at' => $availability->starts_at?->toIso8601String(),
                'ends_at' => $availability->ends_at?->toIso8601String(),
                'status' => $availability->status,
                'reason_category' => $availability->reason_category,
                'note' => $availability->note,
                'capacity_percentage' => $availability->capacity_percentage,
                'created_at' => $availability->created_at?->toIso8601String(),
                'membership' => [
                    'id' => $availability->membership?->id,
                    'user' => ['name' => $availability->membership?->user?->name],
                ],
                'can' => [
                    'update' => $user->can('update', $availability),
                    'delete' => $user->can('delete', $availability),
                ],
            ]);

        return Inertia::render('Availability/Index', [
            'household' => $this->householdSummary($household),
            'availabilities' => $availabilities,
            'can' => [
                'create' => auth()->user()->can('create', [Availability::class, $household]),
            ],
        ]);
    }

    public function create(Household $household)
    {
        $this->authorize('create', [Availability::class, $household]);

        $members = $household->activeMemberships()
            ->with('user:id,name')
            ->get()
            ->map(fn ($member) => [
                'id' => $member->id,
                'role' => $member->role,
                'user' => ['id' => $member->user?->id, 'name' => $member->user?->name],
            ])
            ->values();

        return Inertia::render('Availability/Create', [
            'household' => $this->householdSummary($household),
            'members' => $members,
        ]);
    }

    public function store(Household $household, StoreAvailabilityRequest $request)
    {
        $this->authorize('create', [Availability::class, $household]);

        (new CreateAvailabilityAction)->execute(
            household: $household,
            user: $request->user(),
            membershipId: (int) $request->input('membership_id'),
            startsAt: $request->input('starts_at'),
            endsAt: $request->input('ends_at'),
            status: $request->input('status', 'available'),
            reasonCategory: $request->input('reason_category'),
            note: $request->input('note'),
            capacityPercentage: $request->input('capacity_percentage'),
        );

        return redirect()->route('households.availability.index', $household)
            ->with('success', 'Availability recorded successfully.');
    }

    public function edit(Household $household, Availability $availability)
    {
        abort_unless($availability->household_id === $household->id, 404);
        $this->authorize('update', $availability);

        $members = $household->activeMemberships()
            ->with('user:id,name')
            ->get()
            ->map(fn ($member) => [
                'id' => $member->id,
                'role' => $member->role,
                'user' => ['id' => $member->user?->id, 'name' => $member->user?->name],
            ])
            ->values();

        return Inertia::render('Availability/Edit', [
            'household' => $this->householdSummary($household),
            'availability' => [
                'id' => $availability->id,
                'membership_id' => $availability->membership_id,
                'starts_at' => $availability->starts_at?->toIso8601String(),
                'ends_at' => $availability->ends_at?->toIso8601String(),
                'status' => $availability->status,
                'reason_category' => $availability->reason_category,
                'note' => $availability->note,
                'capacity_percentage' => $availability->capacity_percentage,
            ],
            'members' => $members,
        ]);
    }

    public function update(Household $household, Availability $availability, StoreAvailabilityRequest $request)
    {
        abort_unless($availability->household_id === $household->id, 404);
        $this->authorize('update', $availability);

        $validated = $request->validated();

        // Verify membership belongs to the same household and is active.
        $membershipExists = $household->activeMemberships()
            ->where('id', $validated['membership_id'])
            ->exists();

        abort_unless($membershipExists, 404);

        DB::transaction(function () use ($availability, $validated) {
            $availability->update([
                'membership_id' => $validated['membership_id'],
                'starts_at' => $validated['starts_at'],
                'ends_at' => $validated['ends_at'],
                'status' => $validated['status'],
                'reason_category' => $validated['reason_category'] ?? null,
                'note' => $validated['note'] ?? null,
                'capacity_percentage' => $validated['capacity_percentage'] ?? null,
            ]);
        });

        return redirect()->route('households.availability.index', $household)
            ->with('success', 'Availability updated successfully.');
    }

    public function destroy(Household $household, Availability $availability)
    {
        abort_unless($availability->household_id === $household->id, 404);
        $this->authorize('delete', $availability);

        $availability->delete();

        return redirect()->route('households.availability.index', $household)
            ->with('success', 'Availability entry removed.');
    }

    private function householdSummary(Household $household): array
    {
        return [
            'id' => $household->id,
            'name' => $household->name,
            'timezone' => $household->timezone,
        ];
    }
}

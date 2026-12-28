<?php

namespace App\Http\Controllers;

use App\Actions\Availability\CreateAvailabilityAction;
use App\Http\Requests\StoreAvailabilityRequest;
use App\Models\Availability;
use App\Models\Household;
use Inertia\Inertia;

class AvailabilityController extends Controller
{
    public function index(Household $household)
    {
        $this->authorize('viewAny', [Availability::class, $household]);

        $availabilities = $household->availabilities()
            ->with(['membership.user', 'createdBy'])
            ->orderBy('starts_at', 'desc')
            ->paginate(20);

        return Inertia::render('Availability/Index', [
            'household' => $household,
            'availabilities' => $availabilities,
        ]);
    }

    public function create(Household $household)
    {
        $this->authorize('create', [Availability::class, $household]);

        $members = $household->activeMemberships()
            ->with('user')
            ->get();

        return Inertia::render('Availability/Create', [
            'household' => $household,
            'members' => $members,
        ]);
    }

    public function store(Household $household, StoreAvailabilityRequest $request)
    {
        $this->authorize('create', [Availability::class, $household]);

        $action = new CreateAvailabilityAction;
        $action->execute(
            household: $household,
            user: auth()->user(),
            membershipId: $request->input('membership_id'),
            startsAt: $request->input('starts_at'),
            endsAt: $request->input('ends_at'),
            status: $request->input('status', 'available'),
            reasonCategory: $request->input('reason_category'),
            note: $request->input('note'),
            capacityPercentage: $request->input('capacity_percentage'),
        );

        return redirect()->route('households.availability.index', $household)
            ->with('status', 'Availability recorded successfully.');
    }

    public function edit(Household $household, Availability $availability)
    {
        $this->authorize('update', $availability);

        $members = $household->activeMemberships()
            ->with('user')
            ->get();

        $availability->load('membership.user');

        return Inertia::render('Availability/Edit', [
            'household' => $household,
            'availability' => $availability,
            'members' => $members,
        ]);
    }

    public function update(Household $household, Availability $availability, StoreAvailabilityRequest $request)
    {
        $this->authorize('update', $availability);

        $availability->update($request->validated());

        return redirect()->route('households.availability.index', $household)
            ->with('status', 'Availability updated successfully.');
    }

    public function destroy(Household $household, Availability $availability)
    {
        $this->authorize('delete', $availability);

        $availability->delete();

        return redirect()->route('households.availability.index', $household)
            ->with('status', 'Availability deleted successfully.');
    }
}

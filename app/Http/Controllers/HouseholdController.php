<?php

namespace App\Http\Controllers;

use App\Actions\Household\CreateHouseholdAction;
use App\Http\Requests\CreateHouseholdRequest;
use App\Models\Household;
use Illuminate\Http\Request;
use Inertia\Inertia;

class HouseholdController extends Controller
{
    /**
     * Display a listing of households the user is a member of.
     */
    public function index()
    {
        $this->authorize('viewAny', Household::class);

        $households = auth()->user()
            ->activeHouseholds()
            ->with('activeMemberships.user')
            ->get();

        return Inertia::render('Household/Index', [
            'households' => $households,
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
            auth()->user(),
            $request->validated('name'),
            $request->validated('timezone', 'UTC')
        );

        return redirect()->route('households.show', $household)
            ->with('success', 'Household created successfully.');
    }

    /**
     * Display the specified household.
     */
    public function show(Household $household)
    {
        $this->authorize('view', $household);

        $household->load([
            'activeMemberships.user',
            'invitations' => fn ($q) => $q->where('status', 'pending'),
        ]);

        return Inertia::render('Household/Show', [
            'household' => $household,
            'members' => $household->activeMemberships,
            'invitations' => $household->invitations,
        ]);
    }

    /**
     * Show the form for editing the household.
     */
    public function edit(Household $household)
    {
        $this->authorize('update', $household);

        return Inertia::render('Household/Edit', [
            'household' => $household,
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

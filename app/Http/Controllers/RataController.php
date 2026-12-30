<?php

namespace App\Http\Controllers;

use App\Models\Household;
use App\Models\Responsibility;
use App\Services\Rata\RataEngineService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class RataController extends Controller
{
    public function __construct(
        private readonly RataEngineService $rataService,
    ) {}

    public function show(Request $request, Household $household)
    {
        $this->authorize('viewAny', [Responsibility::class, $household]);

        $membership = $household->activeMemberships()
            ->where('user_id', $request->user()->id)
            ->firstOrFail();

        $analysis = $this->rataService->analyze($household, $membership);

        return Inertia::render('Rata/Show', [
            'household' => [
                'id' => $household->id,
                'name' => $household->name,
                'timezone' => $household->timezone,
            ],
            'rata' => $analysis,
        ]);
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\Handover;
use App\Models\Household;
use App\Models\Responsibility;
use App\Services\PlanB\PlanBSimulatorService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PlanBController extends Controller
{
    public function __construct(
        private readonly PlanBSimulatorService $simulator,
    ) {}

    public function show(Request $request, Household $household)
    {
        $this->authorize('viewAny', [Responsibility::class, $household]);

        $user = $request->user();

        $responsibilities = $household->responsibilities()
            ->with('owner.user:id,name')
            ->whereIn('status', ['planned', 'active'])
            ->orderByRaw("CASE priority WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END")
            ->orderByRaw('due_at IS NULL')
            ->orderBy('due_at')
            ->orderBy('title')
            ->get()
            ->map(fn (Responsibility $r) => [
                'id' => $r->id,
                'title' => $r->title,
                'priority' => $r->priority,
                'status' => $r->status,
                'owner_name' => $r->owner?->user?->name,
                'has_backup' => $r->backup_membership_id !== null,
                'due_at' => $r->due_at?->toIso8601String(),
            ])
            ->values();

        $selectedId = $request->input('responsibility');
        $selectedResponsibility = null;

        if ($selectedId !== null && $selectedId !== '') {
            $selectedResponsibility = $household->responsibilities()
                ->whereKey((int) $selectedId)
                ->first();

            if (! $selectedResponsibility) {
                return back()->withErrors(['responsibility' => 'Selected responsibility not found in this household.']);
            }
        } elseif ($responsibilities->isNotEmpty()) {
            $selectedResponsibility = $household->responsibilities()
                ->whereKey($responsibilities->first()['id'])
                ->first();
        }

        $simulation = null;
        $canPropose = false;
        if ($selectedResponsibility) {
            $simulation = $this->simulator->simulate($household, $selectedResponsibility, [
                'windowStart' => $request->input('start'),
                'windowEnd' => $request->input('end'),
            ]);
            $canPropose = $user->can('create', [Handover::class, $household, $selectedResponsibility]);
        }

        return Inertia::render('PlanB/Show', [
            'household' => [
                'id' => $household->id,
                'name' => $household->name,
                'timezone' => $household->timezone,
            ],
            'responsibilities' => $responsibilities,
            'simulation' => $simulation,
            'can' => [
                'proposeHandover' => $canPropose,
            ],
        ]);
    }
}

<?php

use App\Http\Controllers\AvailabilityController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\HandoverController;
use App\Http\Controllers\HouseholdController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\OnboardingController;
use App\Http\Controllers\PlanBController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\RataController;
use App\Http\Controllers\ResponsibilityController;
use App\Http\Controllers\ResponsibilityDependencyController;
use App\Http\Controllers\RippleMapController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome');
})->name('home');

Route::middleware('auth')->group(function () {
    // Dashboard & onboarding
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('/onboarding', [OnboardingController::class, 'show'])->name('onboarding.show');

    // Profile
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

    // Household routes
    Route::resource('households', HouseholdController::class);

    // Household nested resources
    Route::prefix('households/{household}')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'show'])
            ->name('households.dashboard');

        // Invitation routes
        Route::post('/invite', [InvitationController::class, 'store'])
            ->name('invitations.store');
        Route::delete('/invitations/{invitation}/revoke', [InvitationController::class, 'revoke'])
            ->name('invitations.revoke');

        // Responsibility routes
        Route::resource('responsibilities', ResponsibilityController::class)
            ->names('households.responsibilities');

        // Availability routes
        Route::resource('availability', AvailabilityController::class)
            ->except(['show'])
            ->names('households.availability');

        // Dependency routes
        Route::resource('dependencies', ResponsibilityDependencyController::class)
            ->except(['edit', 'update'])
            ->names('households.dependencies');
        Route::post('/dependencies/{dependency}/confirm', [ResponsibilityDependencyController::class, 'confirm'])
            ->name('households.dependencies.confirm');

        // Ripple Map route
        Route::get('/ripple-map', [RippleMapController::class, 'show'])
            ->name('households.ripple-map');

        // Plan B Simulator route
        Route::get('/plan-b', [PlanBController::class, 'show'])
            ->name('households.plan-b');

        // Smart Handover routes
        Route::get('/handovers', [HandoverController::class, 'index'])
            ->name('households.handovers.index');
        Route::post('/handovers', [HandoverController::class, 'store'])
            ->name('households.handovers.store');
        Route::get('/handovers/{handover}', [HandoverController::class, 'show'])
            ->name('households.handovers.show');
        Route::post('/handovers/{handover}/accept', [HandoverController::class, 'accept'])
            ->name('households.handovers.accept');
        Route::post('/handovers/{handover}/reject', [HandoverController::class, 'reject'])
            ->name('households.handovers.reject');
        Route::post('/handovers/{handover}/cancel', [HandoverController::class, 'cancel'])
            ->name('households.handovers.cancel');

        // RATA Engine MVP route
        Route::get('/rata', [RataController::class, 'show'])
            ->name('households.rata');
    });

    // Invitation acceptance / rejection (authenticated recipient)
    Route::post('/invitations/pending/{invitation}/accept', [InvitationController::class, 'acceptPending'])
        ->name('invitations.accept-pending');
    Route::post('/invitations/pending/{invitation}/reject', [InvitationController::class, 'rejectPending'])
        ->name('invitations.reject-pending');
    Route::post('/invitations/{token}/accept', [InvitationController::class, 'accept'])
        ->name('invitations.accept');
    Route::post('/invitations/{token}/reject', [InvitationController::class, 'reject'])
        ->name('invitations.reject');
});

// Public invitation landing page (guests can view; session stores intended URL)
Route::get('/invitations/{token}', [InvitationController::class, 'show'])
    ->name('invitations.show');

require __DIR__.'/auth.php';

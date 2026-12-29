<?php

use App\Http\Controllers\AvailabilityController;
use App\Http\Controllers\HouseholdController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\ResponsibilityController;
use App\Http\Controllers\ResponsibilityDependencyController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::middleware('auth')->group(function () {
    // Dashboard
    Route::get('/dashboard', function () {
        return redirect()->route('households.index');
    })->name('dashboard');

    // Household routes
    Route::resource('households', HouseholdController::class);

    // Household nested resources
    Route::prefix('households/{household}')->group(function () {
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
            ->names('households.availability');

        // Dependency routes
        Route::resource('dependencies', ResponsibilityDependencyController::class)
            ->names('households.dependencies');
        Route::post('/dependencies/{dependency}/confirm', [ResponsibilityDependencyController::class, 'confirm'])
            ->name('households.dependencies.confirm');
    });

    // Invitation routes
    Route::post('/invitations/accept', [InvitationController::class, 'accept'])
        ->name('invitations.accept');
    Route::post('/invitations/reject', [InvitationController::class, 'reject'])
        ->name('invitations.reject');
});

// Public invitation acceptance page
Route::get('/invitations/{token}', [InvitationController::class, 'show'])
    ->name('invitations.show')
    ->middleware('guest');

require __DIR__.'/auth.php';

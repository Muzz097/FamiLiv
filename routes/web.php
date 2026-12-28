<?php

use App\Http\Controllers\HouseholdController;
use App\Http\Controllers\InvitationController;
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

    // Invitation routes
    Route::post('/households/{household}/invite', [InvitationController::class, 'store'])
        ->name('invitations.store');
    Route::delete('/households/{household}/invitations/{invitation}/revoke', [InvitationController::class, 'revoke'])
        ->name('invitations.revoke');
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

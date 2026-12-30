<?php

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

test('login screen can be rendered', function () {
    $response = $this->get(route('login'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('Auth/Login'));
});

test('register screen can be rendered', function () {
    $response = $this->get(route('register'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page->component('Auth/Register'));
});

test('users can authenticate using the login screen', function () {
    $user = User::factory()->create([
        'email' => 'raka@example.com',
        'password' => 'FamiLiv2026',
    ]);

    $response = $this->post(route('login'), [
        'email' => $user->email,
        'password' => 'FamiLiv2026',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('dashboard', absolute: false));
});

test('users can not authenticate with invalid password', function () {
    $user = User::factory()->create([
        'email' => 'raka@example.com',
        'password' => 'FamiLiv2026',
    ]);

    $this->post(route('login'), [
        'email' => $user->email,
        'password' => 'wrong-password1',
    ]);

    $this->assertGuest();
});

test('registration enforces minimum 8 characters with letters and numbers', function (string $password) {
    $response = $this->post(route('register'), [
        'name' => 'Raka Pratama',
        'email' => 'raka@example.com',
        'password' => $password,
        'password_confirmation' => $password,
    ]);

    $response->assertSessionHasErrors('password');
    $this->assertGuest();
})->with([
    'too short' => 'Ab1234',
    'letters only' => 'abcdefghij',
    'numbers only' => '1234567890',
]);

test('registration rejects mismatched password confirmation', function () {
    $response = $this->post(route('register'), [
        'name' => 'Raka Pratama',
        'email' => 'raka@example.com',
        'password' => 'RumahAman1',
        'password_confirmation' => 'RumahAman2',
    ]);

    $response->assertSessionHasErrors('password');
    $this->assertGuest();
});

test('users can register with a valid password containing letters and numbers', function () {
    $response = $this->post(route('register'), [
        'name' => 'Raka Pratama',
        'email' => 'raka@example.com',
        'password' => 'RumahAman1',
        'password_confirmation' => 'RumahAman1',
    ]);

    $this->assertAuthenticated();
    $response->assertRedirect(route('dashboard', absolute: false));
});

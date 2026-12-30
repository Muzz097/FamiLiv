<?php

namespace App\Exceptions;

use DomainException;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class DependencyCycleException extends DomainException
{
    public function render(Request $request): Response
    {
        $message = $this->getMessage() ?: 'Creating this dependency would create a cycle.';

        if ($request->expectsJson() && ! $request->header('X-Inertia')) {
            return response()->json(['message' => $message], 409);
        }

        // Inertia forms expect a redirect back with validation-style errors.
        if ($request->header('X-Inertia')) {
            return back()->withErrors(['dependency' => $message]);
        }

        // Preserve the documented 409 for non-Inertia HTTP clients (and tests).
        return response($message, 409);
    }
}

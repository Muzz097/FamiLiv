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

        if ($request->expectsJson()) {
            return response()->json(['message' => $message], 409);
        }

        return response($message, 409);
    }
}

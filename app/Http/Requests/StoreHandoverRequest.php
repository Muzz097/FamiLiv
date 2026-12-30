<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreHandoverRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'responsibility_id' => ['required', 'integer', 'exists:responsibilities,id'],
            'to_membership_id' => ['required', 'integer', 'exists:household_memberships,id'],
            'reason' => ['nullable', 'string', 'max:1000'],
            'expires_in_hours' => ['nullable', 'integer', 'min:1', 'max:720'],
            'plan_b_context' => ['nullable', 'array'],
            'plan_b_context.classification' => ['nullable', 'string', 'in:feasible,conditional'],
            'plan_b_context.score' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'plan_b_context.snapshot_hash' => ['nullable', 'string', 'max:128'],
            'plan_b_context.summary' => ['nullable', 'string', 'max:500'],
        ];
    }

    public function messages(): array
    {
        return [
            'responsibility_id.required' => 'Choose a responsibility to hand over.',
            'to_membership_id.required' => 'Choose a household member to invite to accept this responsibility.',
        ];
    }
}

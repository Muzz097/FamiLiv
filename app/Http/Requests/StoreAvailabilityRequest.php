<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreAvailabilityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'membership_id' => 'required|integer|exists:household_memberships,id',
            'starts_at' => 'required|date_time',
            'ends_at' => 'required|date_time|after:starts_at',
            'status' => 'required|in:available,limited,unavailable',
            'reason_category' => 'nullable|string|max:100',
            'note' => 'nullable|string|max:500',
            'capacity_percentage' => 'nullable|integer|min:0|max:100',
        ];
    }

    public function messages(): array
    {
        return [
            'membership_id.required' => 'Member is required.',
            'membership_id.exists' => 'The selected member does not exist.',
            'starts_at.required' => 'Start time is required.',
            'ends_at.required' => 'End time is required.',
            'ends_at.after' => 'End time must be after start time.',
            'capacity_percentage.max' => 'Capacity cannot exceed 100%.',
        ];
    }
}

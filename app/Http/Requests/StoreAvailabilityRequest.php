<?php

namespace App\Http\Requests;

use App\Models\Household;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAvailabilityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    public function rules(): array
    {
        $household = $this->route('household');
        $householdId = $household instanceof Household ? $household->id : null;

        return [
            'membership_id' => [
                'required',
                'integer',
                Rule::exists('household_memberships', 'id')
                    ->where('household_id', $householdId)
                    ->where('status', 'active'),
            ],
            'starts_at' => 'required|date',
            'ends_at' => 'required|date|after:starts_at',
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
            'membership_id.exists' => 'The selected member does not belong to this household.',
            'starts_at.required' => 'Start time is required.',
            'ends_at.required' => 'End time is required.',
            'ends_at.after' => 'End time must be after start time.',
            'capacity_percentage.max' => 'Capacity cannot exceed 100%.',
        ];
    }
}

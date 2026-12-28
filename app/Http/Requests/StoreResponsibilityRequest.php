<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreResponsibilityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'description' => 'nullable|string|max:1000',
            'owner_membership_id' => 'required|integer|exists:household_memberships,id',
            'backup_membership_id' => 'nullable|integer|exists:household_memberships,id|different:owner_membership_id',
            'category' => 'nullable|string|max:100',
            'status' => 'required|in:planned,active,completed,cancelled',
            'scheduled_start_at' => 'nullable|date_time',
            'due_at' => 'nullable|date_time|after_or_equal:scheduled_start_at',
            'estimated_duration_minutes' => 'nullable|integer|min:1|max:10080',
            'effort_level' => 'nullable|in:low,medium,high',
            'planning_load' => 'nullable|integer|min:1|max:10',
            'coordination_load' => 'nullable|integer|min:1|max:10',
            'priority' => 'required|in:low,medium,high,critical',
        ];
    }

    public function messages(): array
    {
        return [
            'title.required' => 'Responsibility title is required.',
            'owner_membership_id.required' => 'Primary responsible member is required.',
            'owner_membership_id.exists' => 'The selected member does not exist.',
            'backup_membership_id.different' => 'Backup member must be different from primary member.',
            'due_at.after_or_equal' => 'Due date must be after or equal to start date.',
            'estimated_duration_minutes.max' => 'Duration cannot exceed 7 days (10080 minutes).',
        ];
    }
}

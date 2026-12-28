<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreResponsibilityDependencyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'source_responsibility_id' => 'required|integer|exists:responsibilities,id',
            'dependent_responsibility_id' => 'required|integer|exists:responsibilities,id|different:source_responsibility_id',
            'relation_type' => 'required|string|in:must_complete_first,blocks,enables,requires',
            'explanation' => 'nullable|string|max:500',
        ];
    }

    public function messages(): array
    {
        return [
            'source_responsibility_id.required' => 'Source responsibility is required.',
            'source_responsibility_id.exists' => 'The selected source responsibility does not exist.',
            'dependent_responsibility_id.required' => 'Dependent responsibility is required.',
            'dependent_responsibility_id.exists' => 'The selected dependent responsibility does not exist.',
            'dependent_responsibility_id.different' => 'Responsibilities must be different.',
            'relation_type.required' => 'Relationship type is required.',
        ];
    }
}

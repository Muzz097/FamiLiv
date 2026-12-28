<?php

namespace App\Actions\Responsibility;

use App\Models\Responsibility;
use App\Models\User;

class UpdateResponsibilityAction
{
    public function execute(
        Responsibility $responsibility,
        User $user,
        array $data,
    ): Responsibility {
        $responsibility->update($data);

        return $responsibility;
    }
}

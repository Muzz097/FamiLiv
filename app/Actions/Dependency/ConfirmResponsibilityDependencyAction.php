<?php

namespace App\Actions\Dependency;

use App\Models\ResponsibilityDependency;
use App\Models\User;

class ConfirmResponsibilityDependencyAction
{
    public function execute(
        ResponsibilityDependency $dependency,
        User $user,
    ): ResponsibilityDependency {
        $dependency->confirm($user);

        return $dependency;
    }
}

<?php

declare(strict_types=1);

namespace App\Application\Queries\Auth;

class GetAuthenticatedUserQuery
{
    public function __construct(public readonly int $userId)
    {
    }
}

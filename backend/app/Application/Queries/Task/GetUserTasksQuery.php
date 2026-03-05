<?php

declare(strict_types=1);

namespace App\Application\Queries\Task;

class GetUserTasksQuery
{
    public function __construct(
        public readonly int $userId,
        public readonly int $page = 1,
        public readonly int $perPage = 10,
    ) {
    }
}

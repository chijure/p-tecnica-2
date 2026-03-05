<?php

declare(strict_types=1);

namespace App\Application\Queries\Task;

class GetTaskByIdQuery
{
    public function __construct(
        public readonly int $taskId,
        public readonly int $userId,
    ) {
    }
}

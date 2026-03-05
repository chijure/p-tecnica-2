<?php

declare(strict_types=1);

namespace App\Application\Commands\Task;

class CompleteTaskCommand
{
    public function __construct(
        public readonly int $taskId,
        public readonly int $userId,
    ) {
    }
}

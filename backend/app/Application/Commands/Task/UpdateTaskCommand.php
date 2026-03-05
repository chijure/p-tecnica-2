<?php

declare(strict_types=1);

namespace App\Application\Commands\Task;

class UpdateTaskCommand
{
    public function __construct(
        public readonly int $taskId,
        public readonly int $userId,
        public readonly ?string $title,
        public readonly ?string $description,
        public readonly ?bool $isCompleted,
    ) {
    }
}

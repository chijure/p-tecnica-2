<?php

declare(strict_types=1);

namespace App\Application\Commands\Task;

class CreateTaskCommand
{
    public function __construct(
        public readonly int $userId,
        public readonly string $title,
        public readonly ?string $description,
    ) {
    }
}

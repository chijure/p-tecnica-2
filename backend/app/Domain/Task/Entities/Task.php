<?php

declare(strict_types=1);

namespace App\Domain\Task\Entities;

use DateTimeImmutable;

class Task
{
    public function __construct(
        public readonly ?int $id,
        public int $userId,
        public string $title,
        public ?string $description,
        public bool $isCompleted,
        public readonly ?DateTimeImmutable $createdAt = null,
        public readonly ?DateTimeImmutable $updatedAt = null,
        public readonly ?DateTimeImmutable $deletedAt = null,
    ) {
    }
}

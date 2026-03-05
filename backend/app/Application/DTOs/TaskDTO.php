<?php

declare(strict_types=1);

namespace App\Application\DTOs;

use App\Domain\Task\Entities\Task;

class TaskDTO
{
    public function __construct(
        public readonly int $id,
        public readonly string $title,
        public readonly ?string $description,
        public readonly bool $isCompleted,
        public readonly string $createdAt,
        public readonly string $updatedAt,
    ) {
    }

    public static function fromEntity(Task $task): self
    {
        return new self(
            id: $task->id ?? 0,
            title: $task->title,
            description: $task->description,
            isCompleted: $task->isCompleted,
            createdAt: $task->createdAt?->format('c') ?? '',
            updatedAt: $task->updatedAt?->format('c') ?? '',
        );
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'is_completed' => $this->isCompleted,
            'created_at' => $this->createdAt,
            'updated_at' => $this->updatedAt,
        ];
    }
}

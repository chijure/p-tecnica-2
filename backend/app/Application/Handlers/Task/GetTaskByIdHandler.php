<?php

declare(strict_types=1);

namespace App\Application\Handlers\Task;

use App\Application\DTOs\TaskDTO;
use App\Application\Queries\Task\GetTaskByIdQuery;
use App\Domain\Task\Exceptions\TaskNotFoundException;
use App\Domain\Task\Repositories\TaskRepositoryInterface;

class GetTaskByIdHandler
{
    public function __construct(private readonly TaskRepositoryInterface $tasks)
    {
    }

    public function handle(GetTaskByIdQuery $query): TaskDTO
    {
        $task = $this->tasks->findByIdForUser($query->taskId, $query->userId);
        if (!$task) {
            throw new TaskNotFoundException('Task not found');
        }

        return TaskDTO::fromEntity($task);
    }
}

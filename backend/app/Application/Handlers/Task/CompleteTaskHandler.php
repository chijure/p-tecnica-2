<?php

declare(strict_types=1);

namespace App\Application\Handlers\Task;

use App\Application\Commands\Task\CompleteTaskCommand;
use App\Application\DTOs\TaskDTO;
use App\Domain\Task\Exceptions\TaskNotFoundException;
use App\Domain\Task\Repositories\TaskRepositoryInterface;

class CompleteTaskHandler
{
    public function __construct(private readonly TaskRepositoryInterface $tasks)
    {
    }

    public function handle(CompleteTaskCommand $command): TaskDTO
    {
        $task = $this->tasks->findByIdForUser($command->taskId, $command->userId);
        if (!$task) {
            throw new TaskNotFoundException('Task not found');
        }

        $task->isCompleted = true;

        $updated = $this->tasks->update($task);

        return TaskDTO::fromEntity($updated);
    }
}

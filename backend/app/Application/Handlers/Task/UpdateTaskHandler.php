<?php

declare(strict_types=1);

namespace App\Application\Handlers\Task;

use App\Application\Commands\Task\UpdateTaskCommand;
use App\Application\DTOs\TaskDTO;
use App\Domain\Task\Exceptions\TaskNotFoundException;
use App\Domain\Task\Repositories\TaskRepositoryInterface;

class UpdateTaskHandler
{
    public function __construct(private readonly TaskRepositoryInterface $tasks)
    {
    }

    public function handle(UpdateTaskCommand $command): TaskDTO
    {
        $task = $this->tasks->findByIdForUser($command->taskId, $command->userId);
        if (!$task) {
            throw new TaskNotFoundException('Task not found');
        }

        if ($command->title !== null) {
            $task->title = $command->title;
        }

        if ($command->description !== null) {
            $task->description = $command->description;
        }

        if ($command->isCompleted !== null) {
            $task->isCompleted = $command->isCompleted;
        }

        $updated = $this->tasks->update($task);

        return TaskDTO::fromEntity($updated);
    }
}

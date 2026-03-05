<?php

declare(strict_types=1);

namespace App\Application\Handlers\Task;

use App\Application\Commands\Task\DeleteTaskCommand;
use App\Domain\Task\Exceptions\TaskNotFoundException;
use App\Domain\Task\Repositories\TaskRepositoryInterface;

class DeleteTaskHandler
{
    public function __construct(private readonly TaskRepositoryInterface $tasks)
    {
    }

    public function handle(DeleteTaskCommand $command): void
    {
        $task = $this->tasks->findByIdForUser($command->taskId, $command->userId);
        if (!$task) {
            throw new TaskNotFoundException('Task not found');
        }

        $this->tasks->delete($task);
    }
}

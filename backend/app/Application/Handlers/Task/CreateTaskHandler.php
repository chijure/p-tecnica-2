<?php

declare(strict_types=1);

namespace App\Application\Handlers\Task;

use App\Application\Commands\Task\CreateTaskCommand;
use App\Application\DTOs\TaskDTO;
use App\Domain\Task\Entities\Task;
use App\Domain\Task\Repositories\TaskRepositoryInterface;

class CreateTaskHandler
{
    public function __construct(private readonly TaskRepositoryInterface $tasks)
    {
    }

    public function handle(CreateTaskCommand $command): TaskDTO
    {
        $task = new Task(
            id: null,
            userId: $command->userId,
            title: $command->title,
            description: $command->description,
            isCompleted: false,
        );

        $persisted = $this->tasks->create($task);

        return TaskDTO::fromEntity($persisted);
    }
}

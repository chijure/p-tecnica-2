<?php

declare(strict_types=1);

namespace App\Application\Handlers\Task;

use App\Application\DTOs\TaskDTO;
use App\Application\Queries\Task\GetUserTasksQuery;
use App\Domain\Task\Repositories\TaskRepositoryInterface;

class GetUserTasksHandler
{
    public function __construct(private readonly TaskRepositoryInterface $tasks)
    {
    }

    /**
     * @return array{tasks: TaskDTO[], meta: array}
     */
    public function handle(GetUserTasksQuery $query): array
    {
        $result = $this->tasks->paginateByUserId($query->userId, $query->page, $query->perPage);
        $tasks = $result['tasks'];

        return [
            'tasks' => array_map(static fn ($task) => TaskDTO::fromEntity($task), $tasks),
            'meta' => [
                'current_page' => $query->page,
                'per_page' => $query->perPage,
                'total' => $result['total'],
                'last_page' => (int) ceil($result['total'] / $query->perPage),
            ],
        ];
    }
}

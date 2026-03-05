<?php

declare(strict_types=1);

namespace App\Domain\Task\Repositories;

use App\Domain\Task\Entities\Task;

interface TaskRepositoryInterface
{
    public function create(Task $task): Task;

    public function update(Task $task): Task;

    public function findByIdForUser(int $id, int $userId): ?Task;

    /** @return Task[] */
    public function getByUserId(int $userId): array;

    /**
     * @return array{tasks: Task[], total: int}
     */
    public function paginateByUserId(int $userId, int $page, int $perPage): array;

    public function delete(Task $task): void;
}

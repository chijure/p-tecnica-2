<?php

declare(strict_types=1);

namespace App\Infrastructure\Persistence\Eloquent\Repositories;

use App\Domain\Task\Entities\Task;
use App\Domain\Task\Repositories\TaskRepositoryInterface;
use App\Infrastructure\Persistence\Eloquent\Models\TaskModel;
use DateTimeImmutable;
use DateTimeInterface;

class TaskRepository implements TaskRepositoryInterface
{
    public function __construct(private readonly TaskModel $model)
    {
    }

    public function create(Task $task): Task
    {
        $created = $this->model->newQuery()->create([
            'user_id' => $task->userId,
            'title' => $task->title,
            'description' => $task->description,
            'is_completed' => $task->isCompleted,
        ]);

        return $this->toEntity($created);
    }

    public function update(Task $task): Task
    {
        $model = $this->model->newQuery()->findOrFail($task->id);
        $model->fill([
            'title' => $task->title,
            'description' => $task->description,
            'is_completed' => $task->isCompleted,
        ]);
        $model->save();

        return $this->toEntity($model);
    }

    public function findByIdForUser(int $id, int $userId): ?Task
    {
        $model = $this->model->newQuery()
            ->where('id', $id)
            ->where('user_id', $userId)
            ->first();

        return $model ? $this->toEntity($model) : null;
    }

    public function getByUserId(int $userId): array
    {
        $models = $this->model->newQuery()
            ->where('user_id', $userId)
            ->orderByDesc('created_at')
            ->get();

        return $models->map(fn (TaskModel $model) => $this->toEntity($model))->all();
    }

    public function paginateByUserId(int $userId, int $page, int $perPage): array
    {
        $query = $this->model->newQuery()
            ->where('user_id', $userId)
            ->orderByDesc('created_at');

        $total = (clone $query)->count();

        $models = $query->forPage($page, $perPage)->get();

        return [
            'tasks' => $models->map(fn (TaskModel $model) => $this->toEntity($model))->all(),
            'total' => $total,
        ];
    }

    public function delete(Task $task): void
    {
        $this->model->newQuery()->where('id', $task->id)->delete();
    }

    private function toEntity(TaskModel $model): Task
    {
        return new Task(
            id: $model->id,
            userId: $model->user_id,
            title: $model->title,
            description: $model->description,
            isCompleted: (bool) $model->is_completed,
            createdAt: $this->toImmutable($model->created_at),
            updatedAt: $this->toImmutable($model->updated_at),
            deletedAt: $model->deleted_at ? $this->toImmutable($model->deleted_at) : null,
        );
    }

    private function toImmutable(DateTimeInterface $value): DateTimeImmutable
    {
        return DateTimeImmutable::createFromInterface($value);
    }
}

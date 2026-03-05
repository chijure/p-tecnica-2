<?php

declare(strict_types=1);

namespace App\Infrastructure\Persistence\Eloquent\Repositories;

use App\Domain\User\Entities\User;
use App\Domain\User\Repositories\UserRepositoryInterface;
use App\Infrastructure\Persistence\Eloquent\Models\UserModel;
use DateTimeImmutable;
use DateTimeInterface;

class UserRepository implements UserRepositoryInterface
{
    public function __construct(private readonly UserModel $model)
    {
    }

    public function create(User $user): User
    {
        $created = $this->model->newQuery()->create([
            'name' => $user->name,
            'email' => $user->email,
            'password' => $user->passwordHash,
        ]);

        return $this->toEntity($created);
    }

    public function findByEmail(string $email): ?User
    {
        $model = $this->model->newQuery()->where('email', $email)->first();

        return $model ? $this->toEntity($model) : null;
    }

    public function findById(int $id): ?User
    {
        $model = $this->model->newQuery()->find($id);

        return $model ? $this->toEntity($model) : null;
    }

    private function toEntity(UserModel $model): User
    {
        return new User(
            id: $model->id,
            name: $model->name,
            email: $model->email,
            passwordHash: $model->password,
            createdAt: $this->toImmutable($model->created_at),
            updatedAt: $this->toImmutable($model->updated_at),
        );
    }

    private function toImmutable(DateTimeInterface $value): DateTimeImmutable
    {
        return DateTimeImmutable::createFromInterface($value);
    }
}

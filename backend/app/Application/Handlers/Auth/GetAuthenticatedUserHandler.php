<?php

declare(strict_types=1);

namespace App\Application\Handlers\Auth;

use App\Application\DTOs\UserDTO;
use App\Application\Queries\Auth\GetAuthenticatedUserQuery;
use App\Domain\User\Exceptions\UserNotFoundException;
use App\Domain\User\Repositories\UserRepositoryInterface;

class GetAuthenticatedUserHandler
{
    public function __construct(private readonly UserRepositoryInterface $users)
    {
    }

    public function handle(GetAuthenticatedUserQuery $query): UserDTO
    {
        $user = $this->users->findById($query->userId);
        if (!$user) {
            throw new UserNotFoundException('User not found');
        }

        return UserDTO::fromEntity($user);
    }
}

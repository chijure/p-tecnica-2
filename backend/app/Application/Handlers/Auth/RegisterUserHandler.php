<?php

declare(strict_types=1);

namespace App\Application\Handlers\Auth;

use App\Application\Commands\Auth\RegisterUserCommand;
use App\Application\DTOs\UserDTO;
use App\Domain\Security\TokenServiceInterface;
use App\Domain\User\Entities\User;
use App\Domain\User\Exceptions\InvalidCredentialsException;
use App\Domain\User\Repositories\UserRepositoryInterface;
use Illuminate\Contracts\Hashing\Hasher;

class RegisterUserHandler
{
    public function __construct(
        private readonly UserRepositoryInterface $users,
        private readonly TokenServiceInterface $tokens,
        private readonly Hasher $hasher,
    ) {
    }

    public function handle(RegisterUserCommand $command): array
    {
        $existing = $this->users->findByEmail($command->email);
        if ($existing) {
            throw new InvalidCredentialsException('Email already in use');
        }

        $user = new User(
            id: null,
            name: $command->name,
            email: $command->email,
            passwordHash: $this->hasher->make($command->password),
        );

        $persisted = $this->users->create($user);
        $token = $this->tokens->createFromUser($persisted);

        return [
            'user' => UserDTO::fromEntity($persisted),
            'token' => $token,
        ];
    }
}

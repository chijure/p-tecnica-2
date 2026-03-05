<?php

declare(strict_types=1);

namespace App\Infrastructure\Security\Jwt;

use App\Domain\Security\TokenServiceInterface;
use App\Domain\User\Entities\User;
use App\Domain\User\Exceptions\InvalidCredentialsException;
use App\Infrastructure\Persistence\Eloquent\Models\UserModel;
use DateTimeImmutable;
use PHPOpenSourceSaver\JWTAuth\JWTAuth;

class JwtTokenService implements TokenServiceInterface
{
    public function __construct(private readonly JWTAuth $jwtAuth, private readonly UserModel $userModel)
    {
    }

    public function createFromUser(User $user): string
    {
        $model = $this->userModel->newQuery()->findOrFail($user->id);

        return $this->jwtAuth->fromUser($model);
    }

    public function attemptLogin(string $email, string $password): string
    {
        if (!$token = $this->jwtAuth->attempt(['email' => $email, 'password' => $password])) {
            throw new InvalidCredentialsException('Invalid credentials');
        }

        return $token;
    }

    public function getUserFromToken(string $token): User
    {
        $model = $this->jwtAuth->setToken($token)->authenticate();

        if (!$model instanceof UserModel) {
            throw new InvalidCredentialsException('Invalid token');
        }

        return new User(
            id: $model->id,
            name: $model->name,
            email: $model->email,
            passwordHash: $model->password,
            createdAt: new DateTimeImmutable($model->created_at),
            updatedAt: new DateTimeImmutable($model->updated_at),
        );
    }
}

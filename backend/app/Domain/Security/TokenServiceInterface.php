<?php

declare(strict_types=1);

namespace App\Domain\Security;

use App\Domain\User\Entities\User;

interface TokenServiceInterface
{
    public function createFromUser(User $user): string;

    public function attemptLogin(string $email, string $password): string;

    public function getUserFromToken(string $token): User;
}

<?php

declare(strict_types=1);

namespace App\Application\Handlers\Auth;

use App\Application\Commands\Auth\LoginUserCommand;
use App\Domain\Security\TokenServiceInterface;
use App\Domain\User\Exceptions\InvalidCredentialsException;

class LoginUserHandler
{
    public function __construct(private readonly TokenServiceInterface $tokens)
    {
    }

    public function handle(LoginUserCommand $command): string
    {
        try {
            return $this->tokens->attemptLogin($command->email, $command->password);
        } catch (InvalidCredentialsException $exception) {
            throw $exception;
        }
    }
}

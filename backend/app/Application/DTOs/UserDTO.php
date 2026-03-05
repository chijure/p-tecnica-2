<?php

declare(strict_types=1);

namespace App\Application\DTOs;

use App\Domain\User\Entities\User;

class UserDTO
{
    public function __construct(
        public readonly int $id,
        public readonly string $name,
        public readonly string $email,
    ) {
    }

    public static function fromEntity(User $user): self
    {
        return new self(
            id: $user->id ?? 0,
            name: $user->name,
            email: $user->email,
        );
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
        ];
    }
}

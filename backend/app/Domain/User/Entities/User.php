<?php

declare(strict_types=1);

namespace App\Domain\User\Entities;

use DateTimeImmutable;

class User
{
    public function __construct(
        public readonly ?int $id,
        public string $name,
        public string $email,
        public string $passwordHash,
        public readonly ?DateTimeImmutable $createdAt = null,
        public readonly ?DateTimeImmutable $updatedAt = null,
    ) {
    }
}

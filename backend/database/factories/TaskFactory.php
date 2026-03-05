<?php

declare(strict_types=1);

namespace Database\Factories;

use App\Infrastructure\Persistence\Eloquent\Models\TaskModel;
use App\Infrastructure\Persistence\Eloquent\Models\UserModel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TaskModel>
 */
class TaskFactory extends Factory
{
    protected $model = TaskModel::class;

    public function definition(): array
    {
        return [
            'user_id' => UserModel::factory(),
            'title' => $this->faker->sentence(3),
            'description' => $this->faker->optional()->sentence(8),
            'is_completed' => false,
        ];
    }
}

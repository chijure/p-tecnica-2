<?php

declare(strict_types=1);

namespace Tests\Unit\Task;

use App\Application\Commands\Task\CreateTaskCommand;
use App\Application\Handlers\Task\CreateTaskHandler;
use App\Domain\Task\Repositories\TaskRepositoryInterface;
use App\Infrastructure\Persistence\Eloquent\Models\UserModel;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CreateTaskHandlerTest extends TestCase
{
    use RefreshDatabase;

    public function test_create_task_handler_creates_task(): void
    {
        $user = UserModel::factory()->create();
        $handler = new CreateTaskHandler(app(TaskRepositoryInterface::class));

        $dto = $handler->handle(new CreateTaskCommand(
            userId: $user->id,
            title: 'Test Task',
            description: 'Testing create handler',
        ));

        $this->assertDatabaseHas('tasks', [
            'id' => $dto->id,
            'title' => 'Test Task',
            'user_id' => $user->id,
        ]);
    }
}

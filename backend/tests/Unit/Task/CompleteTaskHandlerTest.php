<?php

declare(strict_types=1);

namespace Tests\Unit\Task;

use App\Application\Commands\Task\CompleteTaskCommand;
use App\Application\Handlers\Task\CompleteTaskHandler;
use App\Domain\Task\Repositories\TaskRepositoryInterface;
use App\Infrastructure\Persistence\Eloquent\Models\TaskModel;
use App\Infrastructure\Persistence\Eloquent\Models\UserModel;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CompleteTaskHandlerTest extends TestCase
{
    use RefreshDatabase;

    public function test_complete_task_marks_task_completed(): void
    {
        $user = UserModel::factory()->create();
        $task = TaskModel::factory()->for($user, 'user')->create(['is_completed' => false]);

        $handler = new CompleteTaskHandler(app(TaskRepositoryInterface::class));
        $dto = $handler->handle(new CompleteTaskCommand($task->id, $user->id));

        $this->assertTrue($dto->isCompleted);
        $this->assertDatabaseHas('tasks', ['id' => $task->id, 'is_completed' => true]);
    }
}

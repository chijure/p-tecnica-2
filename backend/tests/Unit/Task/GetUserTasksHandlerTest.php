<?php

declare(strict_types=1);

namespace Tests\Unit\Task;

use App\Application\Handlers\Task\GetUserTasksHandler;
use App\Application\Queries\Task\GetUserTasksQuery;
use App\Domain\Task\Repositories\TaskRepositoryInterface;
use App\Infrastructure\Persistence\Eloquent\Models\TaskModel;
use App\Infrastructure\Persistence\Eloquent\Models\UserModel;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class GetUserTasksHandlerTest extends TestCase
{
    use RefreshDatabase;

    public function test_get_user_tasks_returns_only_user_tasks(): void
    {
        $user = UserModel::factory()->create();
        $other = UserModel::factory()->create();

        TaskModel::factory()->count(3)->for($user, 'user')->create();
        TaskModel::factory()->count(2)->for($other, 'user')->create();

        $handler = new GetUserTasksHandler(app(TaskRepositoryInterface::class));
        $result = $handler->handle(new GetUserTasksQuery($user->id));

        $this->assertCount(3, $result['tasks']);
        $this->assertContainsOnlyInstancesOf(\App\Application\DTOs\TaskDTO::class, $result['tasks']);
        $this->assertEquals(3, $result['meta']['total']);
    }
}

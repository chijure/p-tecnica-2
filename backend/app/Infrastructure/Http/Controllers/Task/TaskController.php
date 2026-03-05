<?php

declare(strict_types=1);

namespace App\Infrastructure\Http\Controllers\Task;

use App\Application\Commands\Task\CompleteTaskCommand;
use App\Application\Commands\Task\CreateTaskCommand;
use App\Application\Commands\Task\DeleteTaskCommand;
use App\Application\Commands\Task\UpdateTaskCommand;
use App\Application\Handlers\Task\CompleteTaskHandler;
use App\Application\Handlers\Task\CreateTaskHandler;
use App\Application\Handlers\Task\DeleteTaskHandler;
use App\Application\Handlers\Task\GetTaskByIdHandler;
use App\Application\Handlers\Task\GetUserTasksHandler;
use App\Application\Handlers\Task\UpdateTaskHandler;
use App\Application\Queries\Task\GetTaskByIdQuery;
use App\Application\Queries\Task\GetUserTasksQuery;
use App\Http\Controllers\Controller;
use App\Infrastructure\Http\Requests\Task\StoreTaskRequest;
use App\Infrastructure\Http\Requests\Task\UpdateTaskRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TaskController extends Controller
{
    public function __construct(
        private readonly CreateTaskHandler $createHandler,
        private readonly UpdateTaskHandler $updateHandler,
        private readonly CompleteTaskHandler $completeHandler,
        private readonly DeleteTaskHandler $deleteHandler,
        private readonly GetUserTasksHandler $listHandler,
        private readonly GetTaskByIdHandler $getHandler,
    ) {
    }

    public function index(Request $request): JsonResponse
    {
        $page = max(1, (int) $request->query('page', 1));
        $perPage = min(100, max(1, (int) $request->query('per_page', 10)));

        $result = $this->listHandler->handle(new GetUserTasksQuery(
            userId: $request->user()->id,
            page: $page,
            perPage: $perPage,
        ));

        return response()->json([
            'success' => true,
            'message' => 'Tasks retrieved',
            'data' => array_map(fn ($task) => $task->toArray(), $result['tasks']),
            'meta' => $result['meta'],
        ]);
    }

    public function store(StoreTaskRequest $request): JsonResponse
    {
        $task = $this->createHandler->handle(new CreateTaskCommand(
            userId: $request->user()->id,
            title: $request->string('title')->toString(),
            description: $request->input('description'),
        ));

        return response()->json([
            'success' => true,
            'message' => 'Task created successfully',
            'data' => $task->toArray(),
        ], 201);
    }

    public function show(int $id, Request $request): JsonResponse
    {
        $task = $this->getHandler->handle(new GetTaskByIdQuery(
            taskId: $id,
            userId: $request->user()->id,
        ));

        return response()->json([
            'success' => true,
            'message' => 'Task retrieved',
            'data' => $task->toArray(),
        ]);
    }

    public function update(int $id, UpdateTaskRequest $request): JsonResponse
    {
        $task = $this->updateHandler->handle(new UpdateTaskCommand(
            taskId: $id,
            userId: $request->user()->id,
            title: $request->has('title') ? $request->string('title')->toString() : null,
            description: $request->has('description') ? $request->input('description') : null,
            isCompleted: $request->has('is_completed') ? (bool) $request->boolean('is_completed') : null,
        ));

        return response()->json([
            'success' => true,
            'message' => 'Task updated',
            'data' => $task->toArray(),
        ]);
    }

    public function complete(int $id, Request $request): JsonResponse
    {
        $task = $this->completeHandler->handle(new CompleteTaskCommand(
            taskId: $id,
            userId: $request->user()->id,
        ));

        return response()->json([
            'success' => true,
            'message' => 'Task completed',
            'data' => $task->toArray(),
        ]);
    }

    public function destroy(int $id, Request $request): JsonResponse
    {
        $this->deleteHandler->handle(new DeleteTaskCommand(
            taskId: $id,
            userId: $request->user()->id,
        ));

        return response()->json([
            'success' => true,
            'message' => 'Task deleted',
            'data' => null,
        ]);
    }
}

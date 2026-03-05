<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Infrastructure\Persistence\Eloquent\Models\TaskModel;
use App\Infrastructure\Persistence\Eloquent\Models\UserModel;
use Illuminate\Foundation\Testing\RefreshDatabase;
use PHPOpenSourceSaver\JWTAuth\Facades\JWTAuth;
use Tests\TestCase;

class AuthTaskFeatureTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'John Doe',
            'email' => 'john@example.com',
            'password' => 'secret123',
            'password_confirmation' => 'secret123',
        ]);

        $response->assertCreated()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.user.email', 'john@example.com')
            ->assertJsonStructure(['data' => ['token']]);
    }

    public function test_user_can_login(): void
    {
        $user = UserModel::factory()->create([
            'email' => 'login@example.com',
            'password' => bcrypt('password123'),
        ]);

        $response = $this->postJson('/api/login', [
            'email' => $user->email,
            'password' => 'password123',
        ]);

        $response->assertOk()->assertJsonPath('success', true)->assertJsonStructure(['data' => ['token']]);
    }

    public function test_protected_route_requires_token(): void
    {
        $response = $this->getJson('/api/tasks');

        $response->assertStatus(401);
    }

    public function test_authenticated_user_can_create_task(): void
    {
        $user = UserModel::factory()->create();
        $token = JWTAuth::fromUser($user);

        $response = $this->withToken($token)->postJson('/api/tasks', [
            'title' => 'My Task',
            'description' => 'Test description',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.title', 'My Task')
            ->assertJsonPath('data.is_completed', false);
    }

    public function test_user_sees_only_own_tasks(): void
    {
        $user = UserModel::factory()->create();
        $other = UserModel::factory()->create();

        TaskModel::factory()->count(2)->for($user, 'user')->create();
        TaskModel::factory()->count(1)->for($other, 'user')->create();

        $token = JWTAuth::fromUser($user);

        $response = $this->withToken($token)->getJson('/api/tasks');

        $response->assertOk()->assertJsonCount(2, 'data');
    }

    public function test_user_cannot_access_others_task(): void
    {
        $owner = UserModel::factory()->create();
        $intruder = UserModel::factory()->create();
        $task = TaskModel::factory()->for($owner, 'user')->create();

        $token = JWTAuth::fromUser($intruder);

        $response = $this->withToken($token)->getJson('/api/tasks/'.$task->id);

        $response->assertStatus(404);
    }

    public function test_user_can_complete_task(): void
    {
        $user = UserModel::factory()->create();
        $task = TaskModel::factory()->for($user, 'user')->create(['is_completed' => false]);
        $token = JWTAuth::fromUser($user);

        $response = $this->withToken($token)->patchJson('/api/tasks/'.$task->id.'/complete');

        $response->assertOk()->assertJsonPath('data.is_completed', true);
        $this->assertDatabaseHas('tasks', ['id' => $task->id, 'is_completed' => true]);
    }
}

<?php

declare(strict_types=1);

namespace App\Infrastructure\Http\Controllers\Auth;

use App\Application\Commands\Auth\LoginUserCommand;
use App\Application\Commands\Auth\RegisterUserCommand;
use App\Application\Handlers\Auth\GetAuthenticatedUserHandler;
use App\Application\Handlers\Auth\LoginUserHandler;
use App\Application\Handlers\Auth\RegisterUserHandler;
use App\Application\Queries\Auth\GetAuthenticatedUserQuery;
use App\Http\Controllers\Controller;
use App\Infrastructure\Http\Requests\Auth\LoginRequest;
use App\Infrastructure\Http\Requests\Auth\RegisterRequest;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AuthController extends Controller
{
    public function __construct(
        private readonly RegisterUserHandler $registerHandler,
        private readonly LoginUserHandler $loginHandler,
        private readonly GetAuthenticatedUserHandler $meHandler,
    ) {
    }

    public function register(RegisterRequest $request): JsonResponse
    {
        $result = $this->registerHandler->handle(new RegisterUserCommand(
            name: $request->string('name')->toString(),
            email: $request->string('email')->toString(),
            password: $request->string('password')->toString(),
        ));

        return response()->json([
            'success' => true,
            'message' => 'User registered successfully',
            'data' => [
                'user' => $result['user']->toArray(),
                'token' => $result['token'],
            ],
        ], 201);
    }

    public function login(LoginRequest $request): JsonResponse
    {
        $token = $this->loginHandler->handle(new LoginUserCommand(
            email: $request->string('email')->toString(),
            password: $request->string('password')->toString(),
        ));

        return response()->json([
            'success' => true,
            'message' => 'Authenticated successfully',
            'data' => [
                'token' => $token,
                'token_type' => 'bearer',
                'expires_in' => config('jwt.ttl') * 60,
            ],
        ]);
    }

    public function me(Request $request): JsonResponse
    {
        $user = $this->meHandler->handle(new GetAuthenticatedUserQuery($request->user()->id));

        return response()->json([
            'success' => true,
            'message' => 'Authenticated user retrieved',
            'data' => $user->toArray(),
        ]);
    }
}

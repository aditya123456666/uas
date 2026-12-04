<?php

use App\Http\Controllers\AIController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Health Check
|--------------------------------------------------------------------------
*/
Route::get('/health', function () {
    return response()->json([
        'status'  => 'ok',
        'service' => 'BaturGarden REST API',
        'version' => '1.0.0',
    ]);
});

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);

// Public Catalog
Route::get('/products',          [ProductController::class, 'index']);
Route::get('/products/{slug}',   [ProductController::class, 'show']);
Route::get('/categories',        [CategoryController::class, 'index']);
Route::get('/categories/{slug}', [CategoryController::class, 'show']);

// Public AI Fruit Sommelier (saves history when user sends Sanctum token)
Route::post('/ai/chat', [AIController::class, 'chat']);

/*
|--------------------------------------------------------------------------
| Authenticated Routes (Laravel Sanctum)
|--------------------------------------------------------------------------
*/
Route::middleware('auth:sanctum')->group(function () {

    // Profile & Auth
    Route::get('/me',      [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::put('/profile', [AuthController::class, 'updateProfile']);

    // Buyer Orders
    Route::get('/my-orders',      [OrderController::class, 'myOrders']);
    Route::get('/my-orders/{id}', [OrderController::class, 'show']);
    Route::post('/orders',        [OrderController::class, 'store']);

    // AI Consultation History
    Route::get('/ai/history', [AIController::class, 'history']);

    /*
    |--------------------------------------------------------------------------
    | Admin Routes (Protected by AdminMiddleware)
    |--------------------------------------------------------------------------
    */
    Route::middleware('admin')->prefix('admin')->group(function () {

        // Analytics Overview
        Route::get('/stats', [OrderController::class, 'stats']);

        // Product CRUD
        Route::post('/products',        [ProductController::class, 'store']);
        Route::put('/products/{id}',    [ProductController::class, 'update']);
        Route::post('/products/{id}',   [ProductController::class, 'update']); // supports multipart/form-data _method=PUT
        Route::delete('/products/{id}', [ProductController::class, 'destroy']);

        // Category CRUD
        Route::post('/categories',        [CategoryController::class, 'store']);
        Route::put('/categories/{id}',    [CategoryController::class, 'update']);
        Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);

        // Order Management
        Route::get('/orders',                [OrderController::class, 'index']);
        Route::patch('/orders/{id}/status',  [OrderController::class, 'updateStatus']);

        // User Management
        Route::get('/users',             [UserController::class, 'index']);
        Route::get('/users/{id}',        [UserController::class, 'show']);
        Route::patch('/users/{id}/role', [UserController::class, 'updateRole']);
        Route::delete('/users/{id}',     [UserController::class, 'destroy']);

        // AI Copywriter for Admin
        Route::post('/ai/generate-description', [AIController::class, 'generateDescription']);
    });
});

<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BillController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\PropertyController;
use App\Http\Controllers\Api\RoomController;
use App\Http\Controllers\Api\TenantController;
use Illuminate\Support\Facades\Route;

// Public auth routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login',    [AuthController::class, 'login']);
Route::post('/midtrans/notification', [PaymentController::class, 'notification']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me',      [AuthController::class, 'me']);

    // Dashboard (role-aware)
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // Bills and payments are role-aware inside the controllers.
    Route::get('/bills',             [BillController::class, 'index']);
    Route::get('/bills/{bill}',      [BillController::class, 'show']);
    Route::get('/payments',          [PaymentController::class, 'index']);
    Route::post('/payments',         [PaymentController::class, 'store']);
    Route::get('/payments/{payment}',[PaymentController::class, 'show']);
    Route::post('/payments/{payment}/snap-token', [PaymentController::class, 'snapToken']);

    // Admin-only routes
    Route::middleware('admin')->group(function () {
        // Properties
        Route::apiResource('properties', PropertyController::class);

        // Rooms
        Route::apiResource('rooms', RoomController::class);

        // Tenants
        Route::apiResource('tenants', TenantController::class);

        // Bills
        Route::post('/bills', [BillController::class, 'store']);
        Route::put('/bills/{bill}', [BillController::class, 'update']);
        Route::patch('/bills/{bill}', [BillController::class, 'update']);
        Route::delete('/bills/{bill}', [BillController::class, 'destroy']);
        Route::post('/bills/generate-monthly', [BillController::class, 'generateMonthly']);
        Route::post('/bills/mark-overdue',     [BillController::class, 'markOverdue']);

        // Payments
        Route::post('/payments/{payment}/verify', [PaymentController::class, 'verify']);
        Route::delete('/payments/{payment}', [PaymentController::class, 'destroy']);
    });
});

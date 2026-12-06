<?php

use App\Http\Controllers\AdminAuthController;
use App\Http\Controllers\InventoryController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Route;

// Public health check (Neon Postgres + Object Storage readiness)
Route::get('/health', function () {
    try {
        DB::select('select 1');

        return response()->json([
            'status' => 'ok',
            'database' => 'connected',
            'driver' => config('database.default'),
            'storage_disk' => config('filesystems.default'),
            'storage_configured' => (bool) (
                config('filesystems.disks.s3.key') &&
                config('filesystems.disks.s3.endpoint') &&
                config('filesystems.disks.s3.bucket')
            ),
        ]);
    } catch (\Throwable $e) {
        Log::error('Health check failed', ['error' => $e->getMessage()]);

        return response()->json([
            'status' => 'error',
            'database' => 'disconnected',
        ], 503);
    }
})->middleware('throttle:30,1');

// Public read endpoints for browsing inventory & loan form dropdowns
Route::get('/inventories', [InventoryController::class, 'index']);
Route::get('/inventories/{inventory}', [InventoryController::class, 'show']);

// Admin login to unlock write endpoints (rate-limited against brute-force)
Route::post('/admin/login', [AdminAuthController::class, 'login'])->middleware('throttle:10,1');

// Protected admin write endpoints (Sanctum Bearer Token required)
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/admin/check', function (Request $request) {
        return response()->json([
            'authenticated' => true,
            'user' => $request->user(),
        ]);
    });
    Route::post('/admin/logout', [AdminAuthController::class, 'logout']);

    Route::post('/inventories', [InventoryController::class, 'store']);
    Route::post('/inventories/{inventory}', [InventoryController::class, 'handleSpoofedPost']);
    Route::put('/inventories/{inventory}', [InventoryController::class, 'update']);
    Route::patch('/inventories/{inventory}', [InventoryController::class, 'update']);
    Route::delete('/inventories/{inventory}', [InventoryController::class, 'destroy']);
});

<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\TodoController;

Route::get('/', function () {
    return view('welcome');
});

// API Routes for Todos
Route::prefix('api')->group(function () {
    Route::get('/todos', [TodoController::class, 'index']);
    Route::post('/todos', [TodoController::class, 'store']);
    Route::put('/todos/{id}/status', [TodoController::class, 'updateStatus']);
    Route::put('/todos/{id}/deadline', [TodoController::class, 'updateDeadline']);
    Route::put('/todos/{id}', [TodoController::class, 'update']); // Add this line
    Route::delete('/todos/{id}', [TodoController::class, 'destroy']);
});
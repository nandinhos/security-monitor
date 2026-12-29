<?php

use App\Http\Controllers\DashboardController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return auth()->check()
        ? redirect()->route('dashboard')
        : redirect()->route('login');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::post('scans', [DashboardController::class, 'scan'])->name('scans.store');
    Route::patch('alerts/{alert}', [DashboardController::class, 'updateAlert'])->name('alerts.update');
});

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';

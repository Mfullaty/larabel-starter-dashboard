<?php

use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

if (app()->environment('local', 'development')) {
    Route::inertia('dev/templates', 'dev/templates', ['template' => 'default'])->middleware('auth')->name('dev.templates');
}

require __DIR__.'/settings.php';

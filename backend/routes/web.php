<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return response()->json([
        'name'    => 'BaturGarden API',
        'version' => '1.0.0',
        'status'  => 'running',
        'docs'    => '/api/health',
    ]);
});

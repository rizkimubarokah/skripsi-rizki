#!/usr/bin/env bash
# scaffold_backend.sh
# Create Laravel backend project and set up Sanctum
composer create-project --prefer-dist laravel/laravel backend
cd backend
composer require laravel/sanctum
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"
php artisan migrate

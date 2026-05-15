@echo off

:: ---------- Backend (Laravel) ----------
cd "%~dp0"
if not exist .env copy .env.example .env
composer install
php artisan migrate --seed
start "Laravel" php artisan serve --host=127.0.0.1 --port=8000

:: ---------- Frontend (React) ----------
cd "%~dp0frontend"
npm install
start "React" npm run dev

pause

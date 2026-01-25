@echo off
REM Quick Start Script untuk UMKM Analytics Dashboard
REM Jalankan di folder root (data_analisis)

echo.
echo ╔════════════════════════════════════════════════╗
echo ║   UMKM Analytics Dashboard - Quick Start       ║
echo ╚════════════════════════════════════════════════╝
echo.

REM Check if Node is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js tidak terinstall!
    echo 📥 Download dari: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js terdeteksi: 
node --version
echo.

REM Menu
echo Pilih untuk menjalankan:
echo [1] Backend (Port 5000)
echo [2] Frontend (Port 5173)
echo [3] Both (Backend + Frontend)
echo [4] Exit
echo.

set /p choice="Pilih (1-4): "

if "%choice%"=="1" goto backend
if "%choice%"=="2" goto frontend
if "%choice%"=="3" goto both
if "%choice%"=="4" exit /b 0

echo ❌ Input tidak valid
goto menu

:backend
echo.
echo 🚀 Starting Backend...
cd backend
if not exist node_modules (
    echo 📦 Installing dependencies...
    npm install
)
npm start
exit /b 0

:frontend
echo.
echo 🚀 Starting Frontend...
if not exist node_modules (
    echo 📦 Installing dependencies...
    npm install
)
npm run dev
exit /b 0

:both
echo.
echo 🚀 Starting both Backend and Frontend...
echo.
echo NOTE: Buka 2 terminal!
echo   Terminal 1: Backend (Port 5000)
echo   Terminal 2: Frontend (Port 5173)
echo.
pause

start "UMKM Backend" cmd /k "cd backend && npm install && npm start"
start "UMKM Frontend" cmd /k "npm install && npm run dev"

echo ✅ Backend dan Frontend dimulai di terminal terpisah
echo.
echo 📍 Akses:
echo   - Frontend: http://localhost:5173
echo   - Backend:  http://localhost:5000
echo   - API:      http://localhost:5000/api
echo.
pause
exit /b 0

@echo off
REM AgrTech Backend Setup Script for Windows
REM This script automates the setup process

echo.
echo ====================================
echo  AgrTech Backend Setup
echo ====================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js found: & node --version

REM Check if PostgreSQL is installed
psql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] PostgreSQL might not be in PATH
    echo Make sure PostgreSQL is installed from https://www.postgresql.org/download/windows/
)

REM Check if npm is installed
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] npm is not installed!
    pause
    exit /b 1
)

echo [OK] npm found: & npm --version
echo.

REM Create .env if it doesn't exist
if not exist .env (
    echo [SETUP] Creating .env file from .env.example...
    copy .env.example .env >nul
    echo [OK] .env file created. Please edit it with your database credentials!
    echo.
    echo [NEXT] Edit .env file with your database credentials:
    echo  - DB_HOST (usually localhost)
    echo  - DB_USER (usually postgres)
    echo  - DB_PASSWORD (your PostgreSQL password)
    echo.
    pause
) else (
    echo [OK] .env file already exists
)

REM Install dependencies
echo [SETUP] Installing npm dependencies...
echo This may take a few minutes...
echo.
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] npm install failed!
    pause
    exit /b 1
)

echo.
echo [OK] Dependencies installed!
echo.

REM Run database migration
echo [SETUP] Running database migration...
echo This will create tables and insert sample data...
echo.

call npm run migrate
if %errorlevel% neq 0 (
    echo [ERROR] Database migration failed!
    echo Make sure PostgreSQL is running and .env credentials are correct
    pause
    exit /b 1
)

echo.
echo ====================================
echo  Setup Complete!
echo ====================================
echo.
echo [NEXT] To start the server:
echo   npm run dev
echo.
echo [THEN] Open in browser:
echo   http://localhost:5000/health
echo.
pause

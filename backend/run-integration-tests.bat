@echo off
REM Integration Test Runner Script for Windows
REM Sprint 2 - Phase 5.3: Backend Integration Testing
REM
REM This script sets up and runs all integration tests
REM Requirements:
REM - PostgreSQL running on port 5434
REM - Node.js and npm installed
REM - Backend dependencies installed

echo ================================================
echo     Sprint 2 Integration Test Suite
echo     Backend System Integration Testing
echo ================================================
echo.

REM Check prerequisites
echo [STEP] Checking prerequisites...

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed
    exit /b 1
)

REM Check if npm is installed
where npm >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] npm is not installed
    exit /b 1
)

echo [SUCCESS] Prerequisites check completed
echo.

REM Set up test environment variables
echo [STEP] Setting up test environment...

set NODE_ENV=test
set DB_HOST=localhost
set DB_PORT=5434
set DB_USER=taskmanager_user
set DB_PASSWORD=taskmanager_dev_password_2024
set DB_NAME=taskmanager_test
set JWT_SECRET=test-secret-key
set LOG_LEVEL=error

echo [SUCCESS] Environment configured
echo.

REM Check for node_modules
if not exist "node_modules" (
    echo [STEP] Installing dependencies...
    call npm ci
    echo [SUCCESS] Dependencies installed
) else (
    echo [SUCCESS] Dependencies already installed
)
echo.

REM Run integration tests
echo [STEP] Running integration tests...
echo ================================================
echo.

REM Run tests with coverage
call npm run test:integration

if %errorlevel% neq 0 (
    echo.
    echo ================================================
    echo [ERROR] Some integration tests failed
    exit /b 1
) else (
    echo.
    echo ================================================
    echo [SUCCESS] All integration tests passed!
)

REM Generate summary report
echo.
echo ================================================
echo     Integration Test Summary
echo ================================================

REM Count test files
for /f %%i in ('dir /b test\integration\*.spec.ts 2^>nul ^| find /c /v ""') do set TEST_FILES=%%i
echo Test Files: %TEST_FILES%

REM Show coverage info if available
if exist "coverage-integration" (
    echo.
    echo Coverage Report:
    if exist "coverage-integration\lcov-report\index.html" (
        echo HTML Report: coverage-integration\lcov-report\index.html
    )
)

echo.
echo ================================================
echo [SUCCESS] Integration testing completed successfully!
echo ================================================
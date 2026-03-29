@echo off
setlocal EnableDelayedExpansion

REM Backend Test Coverage Execution Script
REM Objective: Run all backend tests and generate coverage report
REM Target: 100% coverage on all metrics

echo =========================================
echo Backend Test Coverage Analysis
echo =========================================
echo.

REM Change to backend directory
cd /d "%~dp0"

REM Step 1: Clean previous coverage
echo Step 1: Cleaning previous coverage...
if exist coverage rmdir /s /q coverage
if exist .nyc_output rmdir /s /q .nyc_output

REM Step 2: Check dependencies
echo Step 2: Checking dependencies...
if not exist node_modules (
    call npm install
)

REM Step 3: Run tests with coverage
echo Step 3: Running tests with coverage...
call npm run test:cov > coverage-output.txt 2>&1
type coverage-output.txt

if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] Tests executed successfully
) else (
    echo [ERROR] Test execution failed
    echo Check coverage-output.txt for details
    exit /b 1
)

REM Step 4: Display results
echo.
echo =========================================
echo Coverage Summary
echo =========================================

REM Parse coverage output (Windows version)
findstr /C:"Statements" coverage-output.txt
findstr /C:"Branches" coverage-output.txt
findstr /C:"Functions" coverage-output.txt
findstr /C:"Lines" coverage-output.txt

echo =========================================

REM Step 5: Check for HTML report
if exist coverage (
    echo Step 5: Coverage report generated at coverage\index.html
    echo You can open it with: start coverage\index.html
)

echo.
echo To achieve 100%% coverage:
echo 1. Open coverage\index.html to see uncovered lines
echo 2. Write tests for uncovered code
echo 3. Run this script again

pause
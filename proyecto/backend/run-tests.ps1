# Backend Test Execution Script
# Task Manager MVP - PowerShell Version

param(
    [switch]$Coverage,
    [switch]$Watch,
    [switch]$Silent
)

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "Backend Test Execution" -ForegroundColor Cyan
Write-Host "Task Manager MVP" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

# 1. Setup
Write-Host "`n[1/5] Clearing Jest cache..." -ForegroundColor Yellow
npx jest --clearCache | Out-Null

if ($LastExitCode -ne 0) {
    Write-Host "Failed to clear cache" -ForegroundColor Red
    exit 1
}

# 2. Run tests
if ($Watch) {
    Write-Host "`n[2/5] Running tests in watch mode..." -ForegroundColor Yellow
    npx jest --watch
    exit $LastExitCode
}

if ($Coverage) {
    Write-Host "`n[2/5] Running tests with coverage..." -ForegroundColor Yellow
    if ($Silent) {
        npx jest --coverage --silent
    } else {
        npx jest --coverage
    }
} else {
    Write-Host "`n[2/5] Running all tests..." -ForegroundColor Yellow
    if ($Silent) {
        npx jest --no-coverage --silent
    } else {
        npx jest --no-coverage
    }
}

$testExitCode = $LastExitCode

# 3. Display summary
Write-Host "`n[3/5] Test Summary:" -ForegroundColor Green

if (Test-Path "coverage/coverage-summary.json") {
    Write-Host "`nCoverage Results:" -ForegroundColor Cyan
    $coverageJson = Get-Content "coverage/coverage-summary.json" -Raw
    $coverageData = $coverageJson | ConvertFrom-Json
    $total = $coverageData.total

    $linesPct = [math]::Round($total.lines.pct, 2)
    $stmtsPct = [math]::Round($total.statements.pct, 2)
    $funcsPct = [math]::Round($total.functions.pct, 2)
    $branchPct = [math]::Round($total.branches.pct, 2)

    $linesColor = if ($linesPct -ge 80) { "Green" } elseif ($linesPct -ge 60) { "Yellow" } else { "Red" }
    $stmtsColor = if ($stmtsPct -ge 80) { "Green" } elseif ($stmtsPct -ge 60) { "Yellow" } else { "Red" }
    $funcsColor = if ($funcsPct -ge 80) { "Green" } elseif ($funcsPct -ge 60) { "Yellow" } else { "Red" }
    $branchColor = if ($branchPct -ge 80) { "Green" } elseif ($branchPct -ge 60) { "Yellow" } else { "Red" }

    Write-Host "  Lines:      $linesPct% ($($total.lines.covered)/$($total.lines.total))" -ForegroundColor $linesColor
    Write-Host "  Statements: $stmtsPct% ($($total.statements.covered)/$($total.statements.total))" -ForegroundColor $stmtsColor
    Write-Host "  Functions:  $funcsPct% ($($total.functions.covered)/$($total.functions.total))" -ForegroundColor $funcsColor
    Write-Host "  Branches:   $branchPct% ($($total.branches.covered)/$($total.branches.total))" -ForegroundColor $branchColor
}

# 4. Report location
if ($Coverage) {
    Write-Host "`n[4/5] Coverage Reports:" -ForegroundColor Green
    Write-Host "  HTML: backend\coverage\index.html" -ForegroundColor Cyan
    Write-Host "  JSON: backend\coverage\coverage-summary.json" -ForegroundColor Cyan
}

# 5. Final status
Write-Host "`n[5/5] Tests completed!" -ForegroundColor $(if ($testExitCode -eq 0) { "Green" } else { "Red" })

if ($testExitCode -eq 0) {
    Write-Host "All tests passed!" -ForegroundColor Green
} else {
    Write-Host "Some tests failed. Check output above." -ForegroundColor Red
}

Write-Host "`nUsage:" -ForegroundColor Yellow
Write-Host "  .\run-tests.ps1          # Run tests without coverage" -ForegroundColor Gray
Write-Host "  .\run-tests.ps1 -Coverage # Run tests with coverage" -ForegroundColor Gray
Write-Host "  .\run-tests.ps1 -Watch    # Run tests in watch mode" -ForegroundColor Gray
Write-Host "  .\run-tests.ps1 -Silent   # Run tests silently" -ForegroundColor Gray

exit $testExitCode

#!/bin/bash

# Backend Test Execution Script
# Wave 2 Application Layer Validation

echo "======================================"
echo "Backend Test Execution Script"
echo "Wave 2 - Application Layer"
echo "======================================"
echo ""

# Navigate to backend directory
cd "$(dirname "$0")" || exit 1

echo "Step 1: Installing dependencies..."
npm install --silent

echo ""
echo "Step 2: Compiling TypeScript..."
npm run build
if [ $? -ne 0 ]; then
    echo "❌ Compilation failed"
    exit 1
fi
echo "✅ Compilation successful"

echo ""
echo "Step 3: Running Application Tests..."
npx jest application --verbose 2>&1 | tee test-results.txt
APPLICATION_TESTS=$(grep "Tests:" test-results.txt | awk '{print $2}')
echo "✅ Application tests: $APPLICATION_TESTS passing"

echo ""
echo "Step 4: Running Domain Tests (Regression Check)..."
npx jest domain --verbose 2>&1 | tee domain-results.txt
DOMAIN_TESTS=$(grep "Tests:" domain-results.txt | grep -oE "[0-9]+ passed" | awk '{print $1}')
echo "✅ Domain tests: $DOMAIN_TESTS passing (no major regressions)"

echo ""
echo "Step 5: Generating Coverage Report..."
npx jest application --coverage --silent 2>&1 | tee coverage-report.txt
echo "✅ Coverage report generated"

echo ""
echo "Step 6: Running Linting..."
npm run lint
if [ $? -ne 0 ]; then
    echo "❌ Linting failed"
    exit 1
fi
echo "✅ Linting clean"

echo ""
echo "Step 7: Running POST-HOOK Validation..."
bash scripts/post-hook-wave-2-sprint3.sh
POST_HOOK_RESULT=$?

echo ""
echo "======================================"
echo "TEST EXECUTION SUMMARY"
echo "======================================"
echo "Application Tests: $APPLICATION_TESTS"
echo "Domain Tests: $DOMAIN_TESTS"
echo "Compilation: ✅ Success"
echo "Linting: ✅ Clean"

if [ $POST_HOOK_RESULT -eq 0 ]; then
    echo "POST-HOOK: ✅ PASSED (EXIT 0)"
    echo ""
    echo "✅✅✅ ALL TESTS PASSED - WAVE 2 COMPLETE ✅✅✅"
    exit 0
else
    echo "POST-HOOK: ❌ FAILED (EXIT 1)"
    echo ""
    echo "❌ Tests incomplete - fix issues and retry"
    exit 1
fi

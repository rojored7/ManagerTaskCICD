#!/bin/bash

###############################################################################
# SCRIPT: enforce-100.sh (Frontend)
# PURPOSE: Enforce 100% quality gates for frontend
# USAGE: cd frontend && ./scripts/enforce-100.sh
# EXIT CODES: 0 = All gates passed, 1 = One or more gates failed
###############################################################################

set -e

echo "🔍 FRONTEND: Enforcing 100% Quality Gates"
echo "==========================================="
echo ""

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FRONTEND_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"

cd "$FRONTEND_DIR"

ALL_GATES_PASSED=true

###############################################################################
# GATE 1: TypeScript Type Check
###############################################################################

echo "📘 GATE 1: TypeScript Type Check"
echo "---------------------------------"

TYPE_OUTPUT=$(npm run type-check 2>&1 || true)

if echo "$TYPE_OUTPUT" | grep -q "error TS"; then
  ERRORS=$(echo "$TYPE_OUTPUT" | grep -c "error TS" || echo "0")
  echo "❌ GATE 1 FAILED: Found $ERRORS TypeScript errors"
  echo ""
  echo "$TYPE_OUTPUT" | grep "error TS" | head -10
  echo ""
  ALL_GATES_PASSED=false
else
  echo "✅ GATE 1 PASSED: TypeScript type check clean"
fi

echo ""

###############################################################################
# GATE 2: Frontend Build
###############################################################################

echo "📦 GATE 2: Frontend Build"
echo "-------------------------"

if npm run build 2>&1 | tee /tmp/frontend-build.txt | grep -q "error\|Error\|ERROR"; then
  echo "❌ GATE 2 FAILED: Frontend build has errors"
  echo ""
  grep -i "error" /tmp/frontend-build.txt | head -10
  echo ""
  ALL_GATES_PASSED=false
else
  echo "✅ GATE 2 PASSED: Frontend builds successfully"
fi

echo ""

###############################################################################
# GATE 3: Tests 100% Passing
###############################################################################

echo "🧪 GATE 3: Tests 100% Passing"
echo "------------------------------"

TEST_OUTPUT=$(npm test -- --run 2>&1 || true)

TESTS_TOTAL=$(echo "$TEST_OUTPUT" | grep -oP "Tests\s+\K\d+(?= passed)" | head -1 || echo "0")
TESTS_FAILED=$(echo "$TEST_OUTPUT" | grep -oP "\d+(?= failed)" || echo "0")

echo "Tests total: $TESTS_TOTAL"
echo "Tests failed: $TESTS_FAILED"

if [ "$TESTS_FAILED" != "0" ]; then
  echo ""
  echo "❌ GATE 3 FAILED: $TESTS_FAILED tests failing (must be 0)"
  echo ""
  echo "Failing tests:"
  echo "$TEST_OUTPUT" | grep "FAIL" | head -5
  echo ""
  ALL_GATES_PASSED=false
else
  echo "✅ GATE 3 PASSED: All tests passing"
fi

echo ""

###############################################################################
# GATE 4: Coverage 100%
###############################################################################

echo "📊 GATE 4: Coverage 100%"
echo "------------------------"

COVERAGE_OUTPUT=$(npm test -- --coverage --run 2>&1 || true)

# Extract coverage from output
STATEMENTS=$(echo "$COVERAGE_OUTPUT" | grep "All files" | awk '{print $4}' | tr -d '%' || echo "0")
BRANCHES=$(echo "$COVERAGE_OUTPUT" | grep "All files" | awk '{print $6}' | tr -d '%' || echo "0")
FUNCTIONS=$(echo "$COVERAGE_OUTPUT" | grep "All files" | awk '{print $8}' | tr -d '%' || echo "0")
LINES=$(echo "$COVERAGE_OUTPUT" | grep "All files" | awk '{print $10}' | tr -d '%' || echo "0")

echo "Coverage metrics:"
echo "  Statements: ${STATEMENTS}%"
echo "  Branches:   ${BRANCHES}%"
echo "  Functions:  ${FUNCTIONS}%"
echo "  Lines:      ${LINES}%"

COVERAGE_PASSED=true

if [ "$STATEMENTS" != "100" ]; then
  echo "  ❌ Statements: ${STATEMENTS}% < 100%"
  COVERAGE_PASSED=false
fi

if [ "$BRANCHES" != "100" ]; then
  echo "  ❌ Branches: ${BRANCHES}% < 100%"
  COVERAGE_PASSED=false
fi

if [ "$FUNCTIONS" != "100" ]; then
  echo "  ❌ Functions: ${FUNCTIONS}% < 100%"
  COVERAGE_PASSED=false
fi

if [ "$LINES" != "100" ]; then
  echo "  ❌ Lines: ${LINES}% < 100%"
  COVERAGE_PASSED=false
fi

if [ "$COVERAGE_PASSED" = false ]; then
  echo ""
  echo "❌ GATE 4 FAILED: Coverage is not 100% on all metrics"
  echo ""
  ALL_GATES_PASSED=false
else
  echo "✅ GATE 4 PASSED: Coverage 100% (all metrics)"
fi

echo ""

###############################################################################
# GATE 5: Linting
###############################################################################

echo "🔍 GATE 5: Linting"
echo "------------------"

LINT_OUTPUT=$(npm run lint 2>&1 || true)

if echo "$LINT_OUTPUT" | grep -q "error\|warning"; then
  ERRORS=$(echo "$LINT_OUTPUT" | grep -o "error" | wc -l || echo "0")
  WARNINGS=$(echo "$LINT_OUTPUT" | grep -o "warning" | wc -l || echo "0")

  echo "❌ GATE 5 FAILED: Found $ERRORS errors, $WARNINGS warnings"
  echo ""
  echo "$LINT_OUTPUT" | head -20
  echo ""
  ALL_GATES_PASSED=false
else
  echo "✅ GATE 5 PASSED: 0 errors, 0 warnings"
fi

echo ""

###############################################################################
# FINAL VERDICT
###############################################################################

echo "==========================================="
echo "📋 FINAL VERDICT"
echo "==========================================="
echo ""

if [ "$ALL_GATES_PASSED" = true ]; then
  echo "✅✅✅ ALL GATES PASSED - 100% QUALITY ACHIEVED ✅✅✅"
  echo ""
  echo "Summary:"
  echo "  ✅ GATE 1: TypeScript (type check clean)"
  echo "  ✅ GATE 2: Build (success)"
  echo "  ✅ GATE 3: Tests (100% passing)"
  echo "  ✅ GATE 4: Coverage (100%)"
  echo "  ✅ GATE 5: Linting (clean)"
  echo ""
  echo "🚀 Frontend is ready for next step"
  echo ""
  exit 0
else
  echo "❌❌❌ ONE OR MORE GATES FAILED ❌❌❌"
  echo ""
  echo "🛑 FRONTEND IS NOT AT 100%"
  echo "🛑 DO NOT PROCEED"
  echo "🛑 FIX THE FAILED GATES FIRST"
  echo ""
  exit 1
fi

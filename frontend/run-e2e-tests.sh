#!/bin/bash

# E2E Test Runner Script for Sprint 2
# This script executes all end-to-end tests with proper reporting

set -e

echo "======================================"
echo "  Sprint 2 - E2E Test Suite Runner"
echo "======================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if services are running
echo "📋 Checking service status..."

# Check backend
if curl -s http://localhost:8010/health > /dev/null; then
    echo -e "${GREEN}✓${NC} Backend is running on port 8010"
else
    echo -e "${RED}✗${NC} Backend is not running. Please start it with: cd backend && npm run start:dev"
    exit 1
fi

# Check frontend
if curl -s http://localhost:3010 > /dev/null; then
    echo -e "${GREEN}✓${NC} Frontend is running on port 3010"
else
    echo -e "${RED}✗${NC} Frontend is not running. Please start it with: cd frontend && npm run dev"
    exit 1
fi

echo ""
echo "🚀 Starting E2E Tests..."
echo "========================="
echo ""

# Create test results directory
mkdir -p e2e-results

# Run Playwright tests
echo "Running Playwright E2E tests..."
npx playwright test \
  --reporter=html,json,line \
  --output=e2e-results \
  || true  # Continue even if tests fail to generate report

# Generate summary
echo ""
echo "📊 Test Summary"
echo "==============="

# Parse JSON results if available
if [ -f "playwright-report/results.json" ]; then
    node -e "
    const results = require('./playwright-report/results.json');
    const stats = results.stats || {};
    console.log('Total Tests:', stats.total || 0);
    console.log('Passed:', stats.passed || 0);
    console.log('Failed:', stats.failed || 0);
    console.log('Skipped:', stats.skipped || 0);
    console.log('Duration:', (stats.duration / 1000).toFixed(2), 'seconds');
    "
fi

echo ""
echo "📁 Reports generated:"
echo "  - HTML Report: playwright-report/index.html"
echo "  - JSON Report: playwright-report/results.json"
echo ""

# Open HTML report
echo "Opening test report in browser..."
npx playwright show-report

echo ""
echo "✅ E2E Test execution complete!"
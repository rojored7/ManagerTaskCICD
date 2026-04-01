#!/bin/bash

# Backend Test Coverage Execution Script
# Objective: Run all backend tests and generate coverage report
# Target: 100% coverage on all metrics

echo "========================================="
echo "Backend Test Coverage Analysis"
echo "========================================="
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Change to backend directory
cd "$(dirname "$0")"

# Step 1: Clean previous coverage
echo -e "${YELLOW}Step 1: Cleaning previous coverage...${NC}"
rm -rf coverage
rm -rf .nyc_output

# Step 2: Install dependencies if needed
echo -e "${YELLOW}Step 2: Checking dependencies...${NC}"
if [ ! -d "node_modules" ]; then
    npm install
fi

# Step 3: Run tests with coverage
echo -e "${YELLOW}Step 3: Running tests with coverage...${NC}"
npm run test:cov 2>&1 | tee coverage-output.txt

# Check if the command succeeded
if [ ${PIPESTATUS[0]} -eq 0 ]; then
    echo -e "${GREEN}✓ Tests executed successfully${NC}"
else
    echo -e "${RED}✗ Test execution failed${NC}"
    echo "Check coverage-output.txt for details"
    exit 1
fi

# Step 4: Extract coverage metrics
echo -e "${YELLOW}Step 4: Analyzing coverage metrics...${NC}"

# Parse coverage output
STATEMENTS=$(grep -oP 'Statements\s+:\s+\K[\d.]+' coverage-output.txt | head -1)
BRANCHES=$(grep -oP 'Branches\s+:\s+\K[\d.]+' coverage-output.txt | head -1)
FUNCTIONS=$(grep -oP 'Functions\s+:\s+\K[\d.]+' coverage-output.txt | head -1)
LINES=$(grep -oP 'Lines\s+:\s+\K[\d.]+' coverage-output.txt | head -1)

# Display coverage summary
echo ""
echo "========================================="
echo "Coverage Summary"
echo "========================================="

# Function to check if coverage is 100%
check_coverage() {
    local metric=$1
    local value=$2
    if [ "$value" = "100" ]; then
        echo -e "$metric: ${GREEN}$value%${NC} ✓"
        return 0
    else
        echo -e "$metric: ${RED}$value%${NC} ✗ (Target: 100%)"
        return 1
    fi
}

# Check each metric
ALL_PASS=true
check_coverage "Statements" "$STATEMENTS" || ALL_PASS=false
check_coverage "Branches" "$BRANCHES" || ALL_PASS=false
check_coverage "Functions" "$FUNCTIONS" || ALL_PASS=false
check_coverage "Lines" "$LINES" || ALL_PASS=false

echo "========================================="

# Step 5: Generate HTML report if available
if [ -d "coverage" ]; then
    echo -e "${YELLOW}Step 5: Coverage report generated at coverage/index.html${NC}"
fi

# Final status
echo ""
if [ "$ALL_PASS" = true ]; then
    echo -e "${GREEN}✓✓✓ SUCCESS: 100% Coverage Achieved! ✓✓✓${NC}"
    exit 0
else
    echo -e "${RED}✗✗✗ FAILED: Coverage below 100% ✗✗✗${NC}"
    echo ""
    echo "Next steps:"
    echo "1. Open coverage/index.html to see uncovered lines"
    echo "2. Write tests for uncovered code"
    echo "3. Run this script again"
    exit 1
fi
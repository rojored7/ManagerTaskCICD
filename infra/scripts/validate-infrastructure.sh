#!/bin/bash

# Infrastructure Validation Script
# This script validates that all infrastructure components are properly configured

echo "======================================"
echo "Infrastructure Validation Script"
echo "======================================"
echo

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Counters
TOTAL_CHECKS=0
PASSED_CHECKS=0
FAILED_CHECKS=0
WARNINGS=0

# Function to check a condition
check() {
    local description=$1
    local command=$2
    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))

    echo -n "Checking: $description... "

    if eval "$command" > /dev/null 2>&1; then
        echo -e "${GREEN}✓ PASS${NC}"
        PASSED_CHECKS=$((PASSED_CHECKS + 1))
        return 0
    else
        echo -e "${RED}✗ FAIL${NC}"
        FAILED_CHECKS=$((FAILED_CHECKS + 1))
        return 1
    fi
}

# Function for warning checks
check_warn() {
    local description=$1
    local command=$2
    TOTAL_CHECKS=$((TOTAL_CHECKS + 1))

    echo -n "Checking: $description... "

    if eval "$command" > /dev/null 2>&1; then
        echo -e "${GREEN}✓ PASS${NC}"
        PASSED_CHECKS=$((PASSED_CHECKS + 1))
        return 0
    else
        echo -e "${YELLOW}⚠ WARNING${NC}"
        WARNINGS=$((WARNINGS + 1))
        return 1
    fi
}

echo "1. Docker Environment"
echo "---------------------"
check "Docker is installed" "command -v docker"
check "Docker daemon is running" "docker info"
check "Docker Compose is installed" "command -v docker-compose || docker compose version"
echo

echo "2. Kubernetes Tools"
echo "-------------------"
check_warn "kubectl is installed" "command -v kubectl"
check_warn "Helm is installed" "command -v helm"
check_warn "k6 is installed" "command -v k6"
echo

echo "3. Project Structure"
echo "--------------------"
check "Backend directory exists" "[ -d backend ]"
check "Frontend directory exists" "[ -d frontend ]"
check "Infrastructure directory exists" "[ -d infra ]"
check "Kubernetes manifests exist" "[ -d infra/kubernetes ]"
check "Load test scripts exist" "[ -d loadtest ]"
check "Documentation exists" "[ -d docs ]"
echo

echo "4. Configuration Files"
echo "----------------------"
check "Docker Compose file exists" "[ -f infra/compose.yaml ] || [ -f docker-compose.yml ]"
check "Environment example exists" "[ -f .env.example ]"
check_warn "Helm charts exist" "[ -d infra/helm ]"
echo

echo "5. Security Files"
echo "-----------------"
check "Network policies exist" "[ -f infra/kubernetes/security/network-policy.yaml ]"
check "Pod security policies exist" "[ -f infra/kubernetes/security/pod-security-policy.yaml ]"
check "Security scan workflow exists" "[ -f .github/workflows/security-scan.yml ]"
echo

echo "6. Load Testing"
echo "---------------"
check "Auth load test exists" "[ -f loadtest/auth-load-test.js ]"
check "Stress test exists" "[ -f loadtest/stress-test.js ]"
check "Test runner script exists" "[ -f loadtest/run-tests.sh ]"
check "Test runner is executable" "[ -x loadtest/run-tests.sh ]"
echo

echo "7. Documentation"
echo "----------------"
check "Deployment runbook exists" "[ -f docs/deployment-runbook.md ]"
check "Disaster recovery plan exists" "[ -f docs/disaster-recovery.md ]"
check "Troubleshooting guide exists" "[ -f docs/troubleshooting-guide.md ]"
check "Wave 4 report exists" "[ -f docs/wave4-infrastructure-report.md ]"
echo

echo "8. CI/CD Workflows"
echo "------------------"
check "CI workflow exists" "[ -f .github/workflows/ci.yml ] || [ -f .github/workflows/ci-cd.yml ]"
check "Security scan workflow exists" "[ -f .github/workflows/security-scan.yml ]"
check_warn "Code quality workflow exists" "[ -f .github/workflows/code-quality.yml ]"
echo

echo "9. Container Images (if running)"
echo "---------------------------------"
if docker info > /dev/null 2>&1; then
    check_warn "Backend image exists" "docker images | grep -q backend"
    check_warn "Frontend image exists" "docker images | grep -q frontend"
    check_warn "PostgreSQL image available" "docker images | grep -q postgres"
    check_warn "Redis image available" "docker images | grep -q redis"
else
    echo "Docker not running - skipping image checks"
fi
echo

echo "10. Port Availability (for local development)"
echo "----------------------------------------------"
check_warn "Port 3013 (Frontend) is available" "! lsof -i:3013 2>/dev/null | grep -q LISTEN"
check_warn "Port 8011 (Backend) is available" "! lsof -i:8011 2>/dev/null | grep -q LISTEN"
check_warn "Port 5433 (PostgreSQL) is available" "! lsof -i:5433 2>/dev/null | grep -q LISTEN"
check_warn "Port 6380 (Redis) is available" "! lsof -i:6380 2>/dev/null | grep -q LISTEN"
echo

# Generate summary
echo "======================================"
echo "Validation Summary"
echo "======================================"
echo -e "Total Checks: $TOTAL_CHECKS"
echo -e "${GREEN}Passed: $PASSED_CHECKS${NC}"
echo -e "${YELLOW}Warnings: $WARNINGS${NC}"
echo -e "${RED}Failed: $FAILED_CHECKS${NC}"
echo

# Overall status
if [ $FAILED_CHECKS -eq 0 ]; then
    if [ $WARNINGS -eq 0 ]; then
        echo -e "${GREEN}✓ Infrastructure validation PASSED - All checks successful!${NC}"
        exit 0
    else
        echo -e "${YELLOW}⚠ Infrastructure validation PASSED with warnings${NC}"
        echo "Review warnings above for optional improvements."
        exit 0
    fi
else
    echo -e "${RED}✗ Infrastructure validation FAILED${NC}"
    echo "Please address the failed checks before proceeding."
    exit 1
fi
#!/bin/bash

# Integration Test Runner Script
# Sprint 2 - Phase 5.3: Backend Integration Testing
#
# This script sets up and runs all integration tests
# Requirements:
# - PostgreSQL running on port 5434
# - Node.js and npm installed
# - Backend dependencies installed

set -e

echo "================================================"
echo "    Sprint 2 Integration Test Suite"
echo "    Backend System Integration Testing"
echo "================================================"
echo ""

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to print colored output
print_step() {
    echo -e "${GREEN}[STEP]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

# Check prerequisites
print_step "Checking prerequisites..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed"
    exit 1
fi

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    print_error "npm is not installed"
    exit 1
fi

# Check if PostgreSQL is accessible
if ! pg_isready -h localhost -p 5434 &> /dev/null; then
    print_warning "PostgreSQL may not be running on port 5434"
    echo "Please ensure PostgreSQL is running and accessible"
fi

print_success "Prerequisites check completed"
echo ""

# Set up test environment variables
print_step "Setting up test environment..."

export NODE_ENV=test
export DB_HOST=localhost
export DB_PORT=5434
export DB_USER=taskmanager_user
export DB_PASSWORD=taskmanager_dev_password_2024
export DB_NAME=taskmanager_test
export JWT_SECRET=test-secret-key
export LOG_LEVEL=error

print_success "Environment configured"
echo ""

# Create test database if it doesn't exist
print_step "Setting up test database..."

# Check if test database exists
if psql -h localhost -p 5434 -U taskmanager_user -lqt | cut -d \| -f 1 | grep -qw taskmanager_test; then
    print_warning "Test database 'taskmanager_test' already exists"
else
    print_step "Creating test database..."
    createdb -h localhost -p 5434 -U taskmanager_user taskmanager_test || {
        print_warning "Could not create test database (may already exist)"
    }
fi

print_success "Database setup completed"
echo ""

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    print_step "Installing dependencies..."
    npm ci
    print_success "Dependencies installed"
else
    print_success "Dependencies already installed"
fi
echo ""

# Run integration tests
print_step "Running integration tests..."
echo "================================================"
echo ""

# Run tests with coverage
npm run test:integration || TEST_FAILED=1

echo ""
echo "================================================"

if [ "$TEST_FAILED" = "1" ]; then
    print_error "Some integration tests failed"
    exit 1
else
    print_success "All integration tests passed!"
fi

# Generate summary report
echo ""
echo "================================================"
echo "    Integration Test Summary"
echo "================================================"

# Count test files
TEST_FILES=$(find test/integration -name "*.spec.ts" | wc -l)
echo "Test Files: $TEST_FILES"

# Show coverage summary if available
if [ -d "coverage-integration" ]; then
    echo ""
    echo "Coverage Report:"
    if [ -f "coverage-integration/lcov-report/index.html" ]; then
        echo "HTML Report: coverage-integration/lcov-report/index.html"
    fi
fi

echo ""
echo "================================================"
print_success "Integration testing completed successfully!"
echo "================================================"
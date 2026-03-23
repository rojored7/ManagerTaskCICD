#!/bin/bash

# Load Testing Script Runner
# Usage: ./run-tests.sh [auth|stress|full] [local|staging|production]

TEST_TYPE=${1:-auth}
ENVIRONMENT=${2:-local}

# Set base URL based on environment
case $ENVIRONMENT in
  local)
    export BASE_URL="http://localhost:8011"
    export FRONTEND_URL="http://localhost:3013"
    ;;
  staging)
    export BASE_URL="https://api-staging.taskmanager.com"
    export FRONTEND_URL="https://staging.taskmanager.com"
    ;;
  production)
    echo "Production load testing requires explicit approval!"
    read -p "Are you sure you want to run load tests against production? (yes/no): " confirm
    if [ "$confirm" != "yes" ]; then
      echo "Cancelled."
      exit 1
    fi
    export BASE_URL="https://api.taskmanager.com"
    export FRONTEND_URL="https://taskmanager.com"
    ;;
  *)
    echo "Unknown environment: $ENVIRONMENT"
    echo "Usage: $0 [auth|stress|full] [local|staging|production]"
    exit 1
    ;;
esac

# Check if k6 is installed
if ! command -v k6 &> /dev/null; then
    echo "k6 is not installed. Installing..."

    # Detect OS
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        # Linux
        sudo apt-key adv --keyserver hkp://keyserver.ubuntu.com:80 --recv-keys C5AD17C747E3415A3642D57D77C6C491D6AC1D69
        echo "deb https://dl.k6.io/deb stable main" | sudo tee /etc/apt/sources.list.d/k6.list
        sudo apt-get update
        sudo apt-get install k6
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        # macOS
        brew install k6
    elif [[ "$OSTYPE" == "msys" || "$OSTYPE" == "cygwin" ]]; then
        # Windows (Git Bash/Cygwin)
        echo "Please install k6 manually from https://k6.io/docs/getting-started/installation/"
        exit 1
    else
        echo "Unsupported OS. Please install k6 manually from https://k6.io/docs/getting-started/installation/"
        exit 1
    fi
fi

# Create results directory
RESULTS_DIR="loadtest/results/$(date +%Y%m%d_%H%M%S)"
mkdir -p $RESULTS_DIR

echo "========================================"
echo "Load Testing Configuration"
echo "========================================"
echo "Test Type: $TEST_TYPE"
echo "Environment: $ENVIRONMENT"
echo "Base URL: $BASE_URL"
echo "Frontend URL: $FRONTEND_URL"
echo "Results Directory: $RESULTS_DIR"
echo "========================================"
echo

# Run the appropriate test
case $TEST_TYPE in
  auth)
    echo "Running authentication load test..."
    k6 run \
      --out json=$RESULTS_DIR/auth-test-results.json \
      --summary-export=$RESULTS_DIR/auth-test-summary.json \
      loadtest/auth-load-test.js
    ;;
  stress)
    echo "Running stress test (500+ users)..."
    k6 run \
      --out json=$RESULTS_DIR/stress-test-results.json \
      --summary-export=$RESULTS_DIR/stress-test-summary.json \
      loadtest/stress-test.js
    ;;
  full)
    echo "Running full test suite..."

    echo "Phase 1: Authentication test..."
    k6 run \
      --out json=$RESULTS_DIR/auth-test-results.json \
      --summary-export=$RESULTS_DIR/auth-test-summary.json \
      loadtest/auth-load-test.js

    echo "Waiting 60 seconds before stress test..."
    sleep 60

    echo "Phase 2: Stress test..."
    k6 run \
      --out json=$RESULTS_DIR/stress-test-results.json \
      --summary-export=$RESULTS_DIR/stress-test-summary.json \
      loadtest/stress-test.js
    ;;
  *)
    echo "Unknown test type: $TEST_TYPE"
    echo "Usage: $0 [auth|stress|full] [local|staging|production]"
    exit 1
    ;;
esac

echo
echo "========================================"
echo "Load Testing Complete"
echo "========================================"
echo "Results saved to: $RESULTS_DIR"
echo

# Generate HTML report
echo "Generating HTML report..."
cat > $RESULTS_DIR/index.html << EOF
<!DOCTYPE html>
<html>
<head>
    <title>Load Test Results - $(date)</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; background: #f5f5f5; }
        .container { max-width: 1200px; margin: 0 auto; background: white; padding: 20px; }
        h1 { color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px; }
        .info { background: #e9ecef; padding: 15px; border-radius: 5px; margin: 20px 0; }
        .success { color: #28a745; font-weight: bold; }
        .warning { color: #ffc107; font-weight: bold; }
        .error { color: #dc3545; font-weight: bold; }
        pre { background: #f8f9fa; padding: 10px; border-radius: 5px; overflow-x: auto; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Load Test Results</h1>
        <div class="info">
            <p><strong>Test Type:</strong> $TEST_TYPE</p>
            <p><strong>Environment:</strong> $ENVIRONMENT</p>
            <p><strong>Date:</strong> $(date)</p>
            <p><strong>Base URL:</strong> $BASE_URL</p>
        </div>
        <h2>Test Output</h2>
        <pre>Check JSON files for detailed results</pre>
    </div>
</body>
</html>
EOF

echo "HTML report generated: $RESULTS_DIR/index.html"
echo
echo "To view detailed results:"
echo "  - JSON data: $RESULTS_DIR/*.json"
echo "  - HTML report: $RESULTS_DIR/index.html"
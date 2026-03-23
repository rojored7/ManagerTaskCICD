#!/bin/bash
# Wait for all services to be healthy

echo "====================================="
echo "Task Manager Infrastructure Health Check"
echo "====================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Service health endpoints
declare -A HEALTH_CHECKS=(
    ["PostgreSQL"]="docker exec taskmanager-postgres pg_isready -U taskmanager_user"
    ["Redis"]="docker exec taskmanager-redis redis-cli ping"
    ["Backend"]="curl -f http://localhost:8011/health"
    ["Frontend"]="curl -f http://localhost:3011"
    ["Nginx"]="curl -f http://localhost:8092/health"
)

# Optional services
declare -A OPTIONAL_CHECKS=(
    ["Adminer"]="curl -f http://localhost:8093"
    ["Mailhog"]="curl -f http://localhost:8025"
)

# Maximum wait time (seconds)
MAX_WAIT=120
WAIT_INTERVAL=2

wait_for_service() {
    local service_name=$1
    local check_command=$2
    local elapsed=0

    printf "%-20s : " "$service_name"

    while [ $elapsed -lt $MAX_WAIT ]; do
        if eval $check_command &> /dev/null; then
            echo -e "${GREEN}HEALTHY${NC} (${elapsed}s)"
            return 0
        fi

        sleep $WAIT_INTERVAL
        elapsed=$((elapsed + WAIT_INTERVAL))
        printf "."
    done

    echo -e "${RED}FAILED${NC} (timeout after ${MAX_WAIT}s)"
    return 1
}

echo "Waiting for core services to be healthy..."
echo "(Maximum wait time: ${MAX_WAIT} seconds per service)"
echo ""

TOTAL_SUCCESS=0
TOTAL_FAILED=0

# Check core services
echo -e "${BLUE}Core Services:${NC}"
for service in "${!HEALTH_CHECKS[@]}"; do
    if wait_for_service "$service" "${HEALTH_CHECKS[$service]}"; then
        TOTAL_SUCCESS=$((TOTAL_SUCCESS + 1))
    else
        TOTAL_FAILED=$((TOTAL_FAILED + 1))
    fi
done

# Check optional services if dev-tools profile is active
if docker ps | grep -q "taskmanager-adminer\|taskmanager-mailhog"; then
    echo ""
    echo -e "${BLUE}Development Tools:${NC}"
    for service in "${!OPTIONAL_CHECKS[@]}"; do
        if wait_for_service "$service" "${OPTIONAL_CHECKS[$service]}"; then
            TOTAL_SUCCESS=$((TOTAL_SUCCESS + 1))
        else
            TOTAL_FAILED=$((TOTAL_FAILED + 1))
        fi
    done
fi

echo ""
echo "====================================="
echo "Health Check Summary:"
echo "  Healthy services: $TOTAL_SUCCESS"
echo "  Failed services:  $TOTAL_FAILED"

if [ $TOTAL_FAILED -gt 0 ]; then
    echo ""
    echo -e "${RED}Some services failed health checks!${NC}"
    echo "Check logs with:"
    echo "  docker-compose logs [service-name]"
    exit 1
else
    echo ""
    echo -e "${GREEN}All services are healthy!${NC}"
    echo ""
    echo "Service Endpoints:"
    echo "  PostgreSQL:    postgresql://localhost:5434"
    echo "  Redis:         redis://localhost:6381"
    echo "  Backend API:   http://localhost:8011"
    echo "  Frontend:      http://localhost:3011"
    echo "  Nginx Proxy:   http://localhost:8092"
    echo "  API Docs:      http://localhost:8011/api/docs"

    if docker ps | grep -q "taskmanager-adminer"; then
        echo "  Adminer:       http://localhost:8093"
    fi

    if docker ps | grep -q "taskmanager-mailhog"; then
        echo "  Mailhog:       http://localhost:8025"
    fi

    exit 0
fi
#!/bin/bash

# Task Manager Infrastructure Health Check Script
# Validates all services are running correctly

set -e

echo "======================================"
echo "Task Manager Infrastructure Health Check"
echo "======================================"
echo ""

# Color codes for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Function to check service health
check_service() {
    local service_name=$1
    local port=$2
    local endpoint=${3:-""}

    echo -n "Checking $service_name on port $port... "

    if nc -zv localhost $port 2>/dev/null; then
        if [ -n "$endpoint" ]; then
            if curl -sf "http://localhost:$port$endpoint" > /dev/null 2>&1; then
                echo -e "${GREEN}✓ Healthy${NC}"
                return 0
            else
                echo -e "${YELLOW}⚠ Port open but endpoint not responding${NC}"
                return 1
            fi
        else
            echo -e "${GREEN}✓ Port open${NC}"
            return 0
        fi
    else
        echo -e "${RED}✗ Not accessible${NC}"
        return 1
    fi
}

# Function to check Docker container status
check_container() {
    local container_name=$1

    echo -n "Checking container $container_name... "

    if docker ps --format "table {{.Names}}" | grep -q "^$container_name$"; then
        local status=$(docker inspect -f '{{.State.Status}}' $container_name 2>/dev/null)
        if [ "$status" = "running" ]; then
            echo -e "${GREEN}✓ Running${NC}"
            return 0
        else
            echo -e "${YELLOW}⚠ Status: $status${NC}"
            return 1
        fi
    else
        echo -e "${RED}✗ Not found or not running${NC}"
        return 1
    fi
}

# Function to check volume
check_volume() {
    local volume_name=$1

    echo -n "Checking volume $volume_name... "

    if docker volume ls --format "{{.Name}}" | grep -q "^$volume_name$"; then
        echo -e "${GREEN}✓ Exists${NC}"
        return 0
    else
        echo -e "${RED}✗ Not found${NC}"
        return 1
    fi
}

# Track overall health
HEALTH_STATUS=0

echo "1. Checking Docker Containers"
echo "------------------------------"
check_container "taskmanager-postgres" || HEALTH_STATUS=1
check_container "taskmanager-redis" || HEALTH_STATUS=1
check_container "taskmanager-nginx" || HEALTH_STATUS=1
check_container "taskmanager-backend" || HEALTH_STATUS=1
check_container "taskmanager-frontend" || HEALTH_STATUS=1
echo ""

echo "2. Checking Service Ports"
echo "-------------------------"
check_service "PostgreSQL" 5433 || HEALTH_STATUS=1
check_service "Redis" 6380 || HEALTH_STATUS=1
check_service "Backend API" 8010 "/health" || HEALTH_STATUS=1
check_service "Frontend" 3010 || HEALTH_STATUS=1
check_service "Nginx" 8090 "/health" || HEALTH_STATUS=1
echo ""

echo "3. Checking Docker Volumes"
echo "--------------------------"
check_volume "pruebaagents_postgres_data" || HEALTH_STATUS=1
check_volume "pruebaagents_redis_data" || HEALTH_STATUS=1
echo ""

echo "4. Checking Database Connection"
echo "--------------------------------"
echo -n "Testing PostgreSQL connection... "
if docker exec taskmanager-postgres pg_isready -U taskmanager_user -d taskmanager_dev > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Database ready${NC}"
else
    echo -e "${RED}✗ Database not ready${NC}"
    HEALTH_STATUS=1
fi
echo ""

echo "5. Checking Redis Connection"
echo "-----------------------------"
echo -n "Testing Redis connection... "
if docker exec taskmanager-redis redis-cli ping > /dev/null 2>&1; then
    echo -e "${GREEN}✓ Redis responding${NC}"
else
    echo -e "${RED}✗ Redis not responding${NC}"
    HEALTH_STATUS=1
fi
echo ""

echo "======================================"
if [ $HEALTH_STATUS -eq 0 ]; then
    echo -e "${GREEN}✓ All services are healthy!${NC}"
    echo ""
    echo "Access points:"
    echo "  - Frontend: http://localhost:3010"
    echo "  - Backend API: http://localhost:8010"
    echo "  - Nginx Proxy: http://localhost:8090"
    echo "  - PostgreSQL: localhost:5433"
    echo "  - Redis: localhost:6380"
    echo "  - Adminer: http://localhost:8091 (if enabled)"
    echo "  - Mailhog: http://localhost:8025 (if enabled)"
else
    echo -e "${RED}✗ Some services are not healthy${NC}"
    echo ""
    echo "Troubleshooting steps:"
    echo "  1. Check Docker daemon: docker ps"
    echo "  2. View logs: docker-compose logs [service-name]"
    echo "  3. Restart services: docker-compose restart"
    echo "  4. Rebuild if needed: docker-compose up --build"
fi
echo "======================================"

exit $HEALTH_STATUS
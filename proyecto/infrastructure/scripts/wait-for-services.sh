#!/bin/bash

# Wait for all services to be ready
# Used during initialization to ensure proper startup order

set -e

echo "Waiting for services to be ready..."

# Wait for PostgreSQL
echo -n "Waiting for PostgreSQL..."
until docker exec taskmanager-postgres pg_isready -U taskmanager_user -d taskmanager_dev > /dev/null 2>&1; do
    echo -n "."
    sleep 2
done
echo " Ready!"

# Wait for Redis
echo -n "Waiting for Redis..."
until docker exec taskmanager-redis redis-cli ping > /dev/null 2>&1; do
    echo -n "."
    sleep 2
done
echo " Ready!"

# Wait for Backend
echo -n "Waiting for Backend API..."
until curl -sf http://localhost:8010/health > /dev/null 2>&1; do
    echo -n "."
    sleep 2
done
echo " Ready!"

# Wait for Frontend
echo -n "Waiting for Frontend..."
until curl -sf http://localhost:3010 > /dev/null 2>&1; do
    echo -n "."
    sleep 2
done
echo " Ready!"

echo ""
echo "All services are ready!"
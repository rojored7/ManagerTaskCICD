#!/bin/bash
# Service repair script for common issues

echo "====================================="
echo "Task Manager Infrastructure Repair Tool"
echo "====================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to check if Docker is running
check_docker() {
    if ! docker info &> /dev/null; then
        echo -e "${RED}Docker is not running!${NC}"
        echo "Please start Docker Desktop and try again."
        exit 1
    fi
}

# Function to clean up stopped containers
cleanup_containers() {
    echo -e "${BLUE}Cleaning up stopped containers...${NC}"
    docker container prune -f
    echo -e "${GREEN}Done${NC}"
}

# Function to remove orphaned volumes
cleanup_volumes() {
    echo -e "${BLUE}Removing orphaned volumes...${NC}"
    docker volume prune -f
    echo -e "${GREEN}Done${NC}"
}

# Function to restart a specific service
restart_service() {
    local service=$1
    echo -e "${BLUE}Restarting $service...${NC}"
    docker-compose -f ../compose.yaml restart $service
    sleep 5
}

# Function to rebuild a specific service
rebuild_service() {
    local service=$1
    echo -e "${BLUE}Rebuilding $service...${NC}"
    docker-compose -f ../compose.yaml up -d --build $service
    sleep 5
}

# Function to fix port conflicts
fix_port_conflicts() {
    echo -e "${BLUE}Checking for port conflicts...${NC}"

    # Check each service port
    declare -A PORTS=(
        ["postgres"]="5434"
        ["redis"]="6381"
        ["backend"]="8011"
        ["frontend"]="3011"
        ["nginx"]="8092"
    )

    for service in "${!PORTS[@]}"; do
        port="${PORTS[$service]}"
        if netstat -an | grep -E ":$port\s" | grep -q LISTEN; then
            container_id=$(docker ps -q -f name=taskmanager-$service)
            if [ -z "$container_id" ]; then
                echo -e "${YELLOW}Port $port is occupied by another process (not our container)${NC}"
                echo "You may need to stop the conflicting service or change the port mapping"
            fi
        fi
    done
}

# Function to recreate network
fix_network() {
    echo -e "${BLUE}Recreating Docker network...${NC}"
    docker network rm taskmanager-network 2>/dev/null
    docker network create --driver bridge --subnet=172.28.0.0/16 taskmanager-network
    echo -e "${GREEN}Network recreated${NC}"
}

# Function to reset database
reset_database() {
    echo -e "${YELLOW}WARNING: This will delete all database data!${NC}"
    read -p "Are you sure you want to reset the database? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo -e "${BLUE}Resetting database...${NC}"
        docker-compose -f ../compose.yaml down postgres
        docker volume rm pruebaagents_taskmanager_postgres_data 2>/dev/null
        docker-compose -f ../compose.yaml up -d postgres
        echo -e "${GREEN}Database reset complete${NC}"
    else
        echo "Database reset cancelled"
    fi
}

# Main repair menu
main_menu() {
    echo ""
    echo "Select repair action:"
    echo "1) Check Docker status"
    echo "2) Clean up containers and volumes"
    echo "3) Fix port conflicts"
    echo "4) Restart all services"
    echo "5) Rebuild all services"
    echo "6) Fix network issues"
    echo "7) Reset database (WARNING: Data loss!)"
    echo "8) Full reset (WARNING: All data will be lost!)"
    echo "9) Exit"
    echo ""
    read -p "Enter your choice (1-9): " choice

    case $choice in
        1)
            check_docker
            echo -e "${GREEN}Docker is running${NC}"
            ;;
        2)
            cleanup_containers
            cleanup_volumes
            ;;
        3)
            fix_port_conflicts
            ;;
        4)
            echo -e "${BLUE}Restarting all services...${NC}"
            docker-compose -f ../compose.yaml restart
            ;;
        5)
            echo -e "${BLUE}Rebuilding all services...${NC}"
            docker-compose -f ../compose.yaml up -d --build
            ;;
        6)
            fix_network
            ;;
        7)
            reset_database
            ;;
        8)
            echo -e "${YELLOW}WARNING: This will delete ALL data and containers!${NC}"
            read -p "Are you sure? (y/N): " -n 1 -r
            echo
            if [[ $REPLY =~ ^[Yy]$ ]]; then
                docker-compose -f ../compose.yaml down -v
                docker-compose -f ../compose.yaml up -d --build
                echo -e "${GREEN}Full reset complete${NC}"
            fi
            ;;
        9)
            echo "Exiting repair tool"
            exit 0
            ;;
        *)
            echo -e "${RED}Invalid choice${NC}"
            ;;
    esac

    # Ask if user wants to continue
    echo ""
    read -p "Do you want to perform another action? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        main_menu
    fi
}

# Start repair process
check_docker
main_menu

echo ""
echo -e "${GREEN}Repair process complete!${NC}"
echo "Run './wait_for_health.sh' to check service health"
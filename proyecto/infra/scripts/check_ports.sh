#!/bin/bash
# Port availability checker for Task Manager infrastructure

echo "====================================="
echo "Task Manager Infrastructure Port Check"
echo "====================================="

# Define required ports
declare -A PORTS=(
    ["PostgreSQL"]="5434"
    ["Redis"]="6381"
    ["Backend"]="8011"
    ["Frontend"]="3011"
    ["Nginx"]="8092"
    ["Adminer"]="8093"
    ["Mailhog SMTP"]="1025"
    ["Mailhog Web"]="8025"
)

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if running on Windows/WSL
if [[ "$OSTYPE" == "msys" ]] || [[ "$OSTYPE" == "cygwin" ]] || [[ -n "$WSL_DISTRO_NAME" ]]; then
    echo "Detected Windows/WSL environment"
    echo ""
fi

# Function to check if port is in use
check_port() {
    local port=$1
    if command -v netstat &> /dev/null; then
        # Use netstat if available
        netstat -an | grep -E ":$port\s" | grep -q LISTEN
        return $?
    elif command -v ss &> /dev/null; then
        # Use ss on Linux
        ss -ln | grep -q ":$port\s"
        return $?
    elif command -v lsof &> /dev/null; then
        # Use lsof as fallback
        lsof -i:$port &> /dev/null
        return $?
    else
        echo -e "${YELLOW}Warning: No port checking tool available${NC}"
        return 2
    fi
}

echo "Checking port availability..."
echo ""

CONFLICTS=0
AVAILABLE=0

for service in "${!PORTS[@]}"; do
    port="${PORTS[$service]}"
    printf "%-20s Port %-6s : " "$service" "$port"

    if check_port $port; then
        echo -e "${RED}OCCUPIED${NC}"
        CONFLICTS=$((CONFLICTS + 1))

        # Try to identify what's using the port
        if command -v lsof &> /dev/null; then
            process=$(lsof -i:$port -P -n | grep LISTEN | awk '{print $1}' | uniq | head -1)
            if [ ! -z "$process" ]; then
                echo "    └─ Used by: $process"
            fi
        fi
    else
        echo -e "${GREEN}AVAILABLE${NC}"
        AVAILABLE=$((AVAILABLE + 1))
    fi
done

echo ""
echo "====================================="
echo "Summary:"
echo "  Available ports: $AVAILABLE"
echo "  Occupied ports:  $CONFLICTS"

if [ $CONFLICTS -gt 0 ]; then
    echo ""
    echo -e "${YELLOW}Warning: Some ports are occupied.${NC}"
    echo "You may need to:"
    echo "  1. Stop conflicting services"
    echo "  2. Update port mappings in compose.yaml"
    echo "  3. Update .env.docker with new ports"
    exit 1
else
    echo ""
    echo -e "${GREEN}All ports are available!${NC}"
    echo "You can start the infrastructure with:"
    echo "  cd infra && docker-compose up -d"
    exit 0
fi
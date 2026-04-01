# Local Development Setup Guide

## Prerequisites

### Required Software
- **Docker Desktop** (Windows/Mac) or Docker Engine (Linux)
- **Docker Compose** v2.0+
- **Git** for version control
- **Node.js** 18+ (for local development without Docker)
- **WSL2** (Windows users)

### System Requirements
- **RAM:** Minimum 8GB (16GB recommended)
- **Storage:** 10GB free space
- **CPU:** 4+ cores recommended

## Initial Setup

### 1. Clone the Repository
```bash
git clone https://github.com/your-org/task-manager.git
cd task-manager
```

### 2. Configure Environment
```bash
# Copy environment template
cp .env.example .env

# Edit .env with your preferred editor
# Update passwords and secrets
nano .env
```

### 3. Create Data Directories
```bash
# Create directories for volume mounts
mkdir -p data/postgres data/redis
```

### 4. Start Infrastructure

#### Basic Setup (Recommended)
```bash
# Start core services only
docker-compose up -d

# Wait for services to be ready
bash ./infrastructure/scripts/wait-for-services.sh
```

#### Full Development Setup
```bash
# Start with all development tools
docker-compose --profile dev-tools up -d
```

## Service Access

### Application URLs
After successful startup, access the services at:

| Service | URL | Credentials |
|---------|-----|-------------|
| Frontend | http://localhost:3010 | N/A |
| Backend API | http://localhost:8010 | N/A |
| API Docs | http://localhost:8010/api/docs | N/A |
| Adminer | http://localhost:8091 | See below |
| Mailhog | http://localhost:8025 | N/A |

### Database Access

#### Via Adminer (Web UI)
1. Navigate to http://localhost:8091
2. Use these credentials:
   - **System:** PostgreSQL
   - **Server:** taskmanager-postgres
   - **Username:** taskmanager_user
   - **Password:** taskmanager_dev_password_2024
   - **Database:** taskmanager_dev

#### Via Command Line
```bash
# PostgreSQL CLI
docker exec -it taskmanager-postgres psql -U taskmanager_user -d taskmanager_dev

# Redis CLI
docker exec -it taskmanager-redis redis-cli
```

#### Via Application
```javascript
// PostgreSQL connection string
postgresql://taskmanager_user:taskmanager_dev_password_2024@localhost:5433/taskmanager_dev

// Redis connection string
redis://localhost:6380
```

## Development Workflow

### Starting Development
```bash
# 1. Start infrastructure
docker-compose up -d

# 2. Verify all services are healthy
bash ./infrastructure/scripts/check-infrastructure.sh

# 3. Start coding!
```

### Viewing Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend

# Last 100 lines
docker-compose logs --tail=100 backend
```

### Restarting Services
```bash
# Restart single service
docker-compose restart backend

# Restart all services
docker-compose restart

# Stop and start fresh
docker-compose down && docker-compose up -d
```

### Rebuilding After Changes

#### Backend Changes
```bash
# If package.json changed
docker-compose build backend
docker-compose up -d backend

# For code changes (hot reload should work)
# No action needed
```

#### Frontend Changes
```bash
# If package.json changed
docker-compose build frontend
docker-compose up -d frontend

# For code changes (hot reload should work)
# No action needed
```

#### Database Schema Changes
```bash
# Run migrations
docker exec taskmanager-backend npm run migration:run

# Or reset database (CAUTION: loses data)
docker-compose down -v
docker-compose up -d
```

## Common Tasks

### Running Tests
```bash
# Backend tests
docker exec taskmanager-backend npm test

# Frontend tests
docker exec taskmanager-frontend npm test

# E2E tests
docker exec taskmanager-backend npm run test:e2e
```

### Database Operations
```bash
# Create backup
docker exec taskmanager-postgres pg_dump -U taskmanager_user taskmanager_dev > backup.sql

# Restore backup
docker exec -i taskmanager-postgres psql -U taskmanager_user taskmanager_dev < backup.sql

# Reset database
docker-compose down -v
docker-compose up -d
```

### Checking Service Health
```bash
# Automated health check
bash ./infrastructure/scripts/check-infrastructure.sh

# Manual checks
curl http://localhost:8010/health
curl http://localhost:3010
docker exec taskmanager-postgres pg_isready
docker exec taskmanager-redis redis-cli ping
```

## Troubleshooting

### Port Conflicts

If you see errors like "bind: address already in use":

1. Check what's using the port:
```bash
# Windows
netstat -ano | findstr :5433

# Linux/Mac
lsof -i :5433
```

2. Either stop the conflicting service or change the port in `docker-compose.yml`

### Container Won't Start

1. Check logs:
```bash
docker-compose logs [service-name]
```

2. Common fixes:
```bash
# Remove and recreate
docker-compose rm -f [service-name]
docker-compose up -d [service-name]

# Clean restart
docker-compose down -v
docker-compose up -d
```

### Database Connection Issues

1. Verify PostgreSQL is running:
```bash
docker ps | grep postgres
docker exec taskmanager-postgres pg_isready
```

2. Check connection details:
```bash
# Should match your .env file
docker exec taskmanager-backend env | grep DATABASE
```

### Performance Issues

1. Check resource usage:
```bash
docker stats
```

2. Allocate more resources in Docker Desktop settings

3. Reduce service count:
```bash
# Stop development tools
docker-compose stop adminer mailhog
```

## Hot Reload Not Working

### Backend
1. Check volume mount:
```bash
docker exec taskmanager-backend ls -la /app
```

2. Restart with debug:
```bash
docker-compose logs -f backend
```

### Frontend
1. Check environment:
```bash
docker exec taskmanager-frontend env | grep CHOKIDAR
```

2. May need to set:
```bash
# In .env
CHOKIDAR_USEPOLLING=true
```

## Advanced Configuration

### Using Different Ports

Edit `docker-compose.yml`:
```yaml
services:
  postgres:
    ports:
      - "5434:5432"  # Change 5434 to your preferred port
```

Update `.env`:
```bash
DATABASE_PORT=5434
```

### Increasing Memory Limits

Edit `docker-compose.yml`:
```yaml
services:
  backend:
    deploy:
      resources:
        limits:
          memory: 1G
        reservations:
          memory: 512M
```

### Custom Network Configuration

```yaml
networks:
  taskmanager-network:
    driver: bridge
    ipam:
      config:
        - subnet: 172.29.0.0/16  # Different subnet
```

## Cleanup

### Remove Everything
```bash
# Stop and remove containers, networks, volumes
docker-compose down -v

# Remove images too
docker-compose down -v --rmi all

# Clean Docker system
docker system prune -a
```

### Selective Cleanup
```bash
# Just containers
docker-compose down

# Keep volumes (data)
docker-compose down --volumes=false

# Remove specific volume
docker volume rm pruebaagents_postgres_data
```

## Getting Help

1. Check service logs: `docker-compose logs [service]`
2. Run health check: `bash ./infrastructure/scripts/check-infrastructure.sh`
3. Review this guide's troubleshooting section
4. Check Docker daemon: `docker version`
5. Verify Docker Compose: `docker-compose version`

---
*Last updated: March 22, 2024*
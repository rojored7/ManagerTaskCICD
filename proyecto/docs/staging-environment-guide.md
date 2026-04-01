# Staging Environment Guide

## Overview

This guide provides comprehensive instructions for accessing, managing, and troubleshooting the Task Manager MVP staging environment deployed via Docker.

## Environment Architecture

```
┌─────────────────────────────────────────────────┐
│              Docker Host (WSL/Local)            │
├─────────────────────────────────────────────────┤
│  ┌──────────┐  ┌──────────┐  ┌──────────┐     │
│  │ Frontend │  │  Backend │  │  Nginx   │     │
│  │  :3010   │  │   :8010  │  │  :8090   │     │
│  └──────────┘  └──────────┘  └──────────┘     │
│                                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐     │
│  │PostgreSQL│  │  Redis   │  │ Adminer  │     │
│  │  :5434   │  │  :6381   │  │  :8091   │     │
│  └──────────┘  └──────────┘  └──────────┘     │
└─────────────────────────────────────────────────┘
```

## Access Points

### Application URLs
| Service | URL | Purpose |
|---------|-----|---------|
| Frontend App | http://localhost:3010 | React application UI |
| Backend API | http://localhost:8010 | NestJS API server |
| API Documentation | http://localhost:8010/api/docs | Swagger API docs |
| Nginx Proxy | http://localhost:8090 | Reverse proxy (optional) |
| Adminer | http://localhost:8091 | Database management UI |

### Service Ports
| Service | Internal Port | External Port | Protocol |
|---------|--------------|---------------|----------|
| PostgreSQL | 5432 | 5434 | TCP |
| Redis | 6379 | 6381 | TCP |
| Backend | 8010 | 8010 | HTTP |
| Frontend | 3010 | 3010 | HTTP |
| Nginx | 80 | 8090 | HTTP |
| Adminer | 8080 | 8091 | HTTP |

## Quick Start

### Starting the Environment

```bash
# Navigate to project root
cd /path/to/task-manager-mvp

# Start all services
docker-compose up -d

# Start with dev tools (includes Adminer)
docker-compose --profile dev-tools up -d

# Verify all services are running
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
```

### Stopping the Environment

```bash
# Stop all services (preserves data)
docker-compose down

# Stop and remove volumes (CAUTION: deletes all data)
docker-compose down -v

# Stop specific service
docker-compose stop backend
```

## Service Management

### Viewing Logs

```bash
# View all service logs
docker-compose logs

# Follow logs in real-time
docker-compose logs -f

# View specific service logs
docker-compose logs backend
docker-compose logs frontend

# View last 100 lines
docker-compose logs --tail=100 backend
```

### Restarting Services

```bash
# Restart all services
docker-compose restart

# Restart specific service
docker-compose restart backend

# Rebuild and restart (after code changes)
docker-compose up -d --build backend
```

### Scaling Services

```bash
# Scale backend to 3 instances (if configured for scaling)
docker-compose up -d --scale backend=3
```

## Database Access

### PostgreSQL Connection

```bash
# Direct connection via psql
docker exec -it taskmanager-postgres psql -U taskmanager_user -d taskmanager_dev

# Connection string for external tools
postgresql://taskmanager_user:taskmanager_dev_password_2024@localhost:5434/taskmanager_dev
```

### Database Credentials
- **Host:** localhost (from host) or postgres (from containers)
- **Port:** 5434 (external) / 5432 (internal)
- **Database:** taskmanager_dev
- **Username:** taskmanager_user
- **Password:** taskmanager_dev_password_2024

### Using Adminer
1. Open http://localhost:8091
2. Enter credentials:
   - System: PostgreSQL
   - Server: postgres
   - Username: taskmanager_user
   - Password: taskmanager_dev_password_2024
   - Database: taskmanager_dev

### Redis Access

```bash
# Connect to Redis CLI
docker exec -it taskmanager-redis redis-cli

# Test connection
docker exec -it taskmanager-redis redis-cli ping
```

## Health Checks

### Automated Health Checks

```bash
# Run smoke tests
bash scripts/smoke-test.sh

# Check individual service health
curl http://localhost:8010/health
curl http://localhost:3010/
```

### Manual Health Verification

```bash
# Check container health status
docker ps --format "table {{.Names}}\t{{.Status}}"

# Inspect specific container health
docker inspect taskmanager-backend | grep -A 5 "Health"
```

## Monitoring & Debugging

### Container Statistics

```bash
# View real-time resource usage
docker stats

# View specific container stats
docker stats taskmanager-backend
```

### Inspecting Containers

```bash
# Get detailed container information
docker inspect taskmanager-backend

# Enter container shell
docker exec -it taskmanager-backend sh

# View container processes
docker top taskmanager-backend
```

### Network Debugging

```bash
# List networks
docker network ls

# Inspect network
docker network inspect pruebaagents_taskmanager-network

# Test connectivity between containers
docker exec taskmanager-backend ping postgres
```

## Common Operations

### Updating Code

```bash
# Backend updates
cd backend
# Make code changes
docker-compose up -d --build backend

# Frontend updates
cd frontend
# Make code changes
docker-compose up -d --build frontend
```

### Database Operations

```bash
# Backup database
docker exec taskmanager-postgres pg_dump -U taskmanager_user taskmanager_dev > backup.sql

# Restore database
docker exec -i taskmanager-postgres psql -U taskmanager_user taskmanager_dev < backup.sql

# Run migrations
docker exec taskmanager-backend npm run migration:run
```

### Clear Cache

```bash
# Clear Redis cache
docker exec taskmanager-redis redis-cli FLUSHALL

# Clear specific keys
docker exec taskmanager-redis redis-cli DEL "session:*"
```

## Troubleshooting

### Service Won't Start

```bash
# Check logs for errors
docker-compose logs [service-name]

# Check if port is already in use
netstat -an | grep [port-number]
lsof -i :[port-number]

# Force recreate container
docker-compose up -d --force-recreate [service-name]
```

### Database Connection Issues

```bash
# Verify PostgreSQL is running
docker ps | grep postgres

# Check PostgreSQL logs
docker logs taskmanager-postgres

# Test connection from backend container
docker exec taskmanager-backend nc -zv postgres 5432
```

### Frontend Not Loading

```bash
# Check frontend logs
docker logs taskmanager-frontend

# Verify backend is accessible
curl http://localhost:8010/health

# Check CORS settings
docker exec taskmanager-backend env | grep CORS
```

### Port Conflicts

If ports are already in use, update `docker-compose.yml`:
```yaml
services:
  postgres:
    ports:
      - "5435:5432"  # Change external port
```

### Memory Issues

```bash
# Check Docker resource limits
docker system df

# Clean up unused resources
docker system prune -a

# Remove unused volumes
docker volume prune
```

## Environment Variables

### Backend Environment
```bash
NODE_ENV=development
PORT=8010
DATABASE_HOST=postgres
DATABASE_PORT=5432
DATABASE_NAME=taskmanager_dev
DATABASE_USER=taskmanager_user
DATABASE_PASSWORD=taskmanager_dev_password_2024
REDIS_HOST=redis
REDIS_PORT=6379
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRATION=15m
JWT_REFRESH_EXPIRATION=7d
CORS_ORIGIN=http://localhost:3010
```

### Frontend Environment
```bash
NODE_ENV=development
PORT=3010
REACT_APP_API_URL=http://localhost:8010/api
REACT_APP_WS_URL=ws://localhost:8010
```

## Security Considerations

### Production Deployment
Before deploying to production:
1. Change all default passwords
2. Use environment-specific .env files
3. Enable HTTPS/TLS
4. Configure firewall rules
5. Implement rate limiting
6. Enable audit logging
7. Regular security updates

### Secrets Management
```bash
# Generate new secrets
openssl rand -hex 32  # For JWT_SECRET

# Store secrets securely
# Use Docker secrets or external secret manager
docker secret create jwt_secret ./jwt_secret.txt
```

## Backup & Recovery

### Full Backup
```bash
# Create backup directory
mkdir -p backups/$(date +%Y%m%d)

# Backup database
docker exec taskmanager-postgres pg_dumpall -U taskmanager_user > backups/$(date +%Y%m%d)/postgres.sql

# Backup Redis
docker exec taskmanager-redis redis-cli --rdb /data/dump.rdb
docker cp taskmanager-redis:/data/dump.rdb backups/$(date +%Y%m%d)/redis.rdb

# Backup volumes
docker run --rm -v pruebaagents_postgres_data:/data -v $(pwd)/backups:/backup alpine tar -czf /backup/postgres_volume.tar.gz /data
```

### Recovery
```bash
# Restore database
docker exec -i taskmanager-postgres psql -U taskmanager_user < backups/20240323/postgres.sql

# Restore Redis
docker cp backups/20240323/redis.rdb taskmanager-redis:/data/dump.rdb
docker restart taskmanager-redis
```

## Performance Tuning

### PostgreSQL Optimization
Already configured in docker-compose.yml:
- shared_buffers=256MB
- effective_cache_size=1GB
- work_mem=4MB

### Redis Optimization
Configured with:
- maxmemory=256mb
- maxmemory-policy=allkeys-lru

### Container Resources
```yaml
# Add to docker-compose.yml for resource limits
services:
  backend:
    deploy:
      resources:
        limits:
          cpus: '1.0'
          memory: 512M
```

## Maintenance Scripts

### Daily Health Check
```bash
#!/bin/bash
# health-check.sh
echo "Running daily health check..."
docker-compose ps
bash scripts/smoke-test.sh
docker system df
```

### Weekly Cleanup
```bash
#!/bin/bash
# cleanup.sh
docker system prune -f
docker volume prune -f
docker exec taskmanager-postgres vacuumdb -U taskmanager_user -d taskmanager_dev
```

## Support & Contact

### Documentation
- Project Docs: `/docs/`
- API Docs: http://localhost:8010/api/docs
- Architecture: `/04_architecture_decision.md`

### Logs Location
- Container logs: `docker logs [container-name]`
- Application logs: Inside containers at `/app/logs/`

### Getting Help
1. Check this guide first
2. Review container logs
3. Check health endpoints
4. Consult team documentation
5. Contact DevOps team

---

**Last Updated:** 2024-03-23
**Environment Version:** Sprint 1 Release
**Docker Compose Version:** 3.8
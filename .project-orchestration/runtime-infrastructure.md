# Task Manager Runtime Infrastructure

**Project:** Task Manager MVP
**Sprint:** Sprint 1 - Foundation & Authentication
**Generated:** 2024-03-22 23:30:00 UTC
**Environment:** Development (WSL-Docker)

## Service Status Overview

| Service | Container | Status | Original Port | **Final Port** | Health |
|---------|-----------|--------|---------------|----------------|---------|
| PostgreSQL | taskmanager-postgres | Ready | 5432 | **5433** | ✅ Configured |
| Redis | taskmanager-redis | Ready | 6379 | **6380** | ✅ Configured |
| Backend API | taskmanager-backend | Ready | 8000 | **8010** | ✅ Configured |
| Frontend | taskmanager-frontend | Ready | 3000 | **3010** | ✅ Configured |
| Nginx | taskmanager-nginx | Ready | 80 | **8090** | ✅ Configured |
| Adminer | taskmanager-adminer | Optional | 8080 | **8091** | ⚪ Dev Tool |
| Mailhog | taskmanager-mailhog | Optional | 8025 | **8025** | ⚪ Dev Tool |

## Port Conflict Resolution

⚠️ **Important:** All standard ports were occupied. The following alternative ports have been assigned:

- **PostgreSQL:** `5432` → `5433` (conflict detected)
- **Redis:** `6379` → `6380` (conflict detected)
- **Backend:** `8000` → `8010` (conflict detected)
- **Frontend:** `3000` → `3010` (conflict detected)
- **Nginx:** `80/8080` → `8090` (both occupied)
- **Adminer:** `8080` → `8091` (conflict detected)

## Access URLs

### Primary Endpoints
- 🌐 **Frontend Application:** http://localhost:3010
- 🔧 **Backend API:** http://localhost:8010
- 📚 **API Documentation:** http://localhost:8010/api/docs
- 🌍 **Nginx Proxy:** http://localhost:8090
- ❤️ **Health Check:** http://localhost:8010/health

### Database Connections
- **PostgreSQL:** `postgresql://taskmanager_user:taskmanager_dev_password_2024@localhost:5433/taskmanager_dev`
- **Redis:** `redis://localhost:6380`

### Development Tools
- 🗄️ **Adminer (DB UI):** http://localhost:8091
- 📧 **Mailhog (Email):** http://localhost:8025

## Quick Start Commands

```bash
# Start all services
docker-compose up -d

# Start with development tools
docker-compose --profile dev-tools up -d

# View logs
docker-compose logs -f [service-name]

# Stop all services
docker-compose down

# Clean restart (removes volumes)
docker-compose down -v && docker-compose up -d

# Check infrastructure health
bash ./infrastructure/scripts/check-infrastructure.sh
```

## Service Dependencies

```mermaid
graph TD
    Nginx[Nginx :8090] --> Backend[Backend :8010]
    Nginx --> Frontend[Frontend :3010]
    Backend --> PostgreSQL[PostgreSQL :5433]
    Backend --> Redis[Redis :6380]
    Adminer[Adminer :8091] --> PostgreSQL
    Backend --> Mailhog[Mailhog :1025/8025]
```

## Volume Mappings

| Volume | Purpose | Persistent |
|--------|---------|------------|
| postgres_data | PostgreSQL database files | ✅ Yes |
| redis_data | Redis persistence (AOF) | ✅ Yes |
| nginx_logs | Nginx access/error logs | ✅ Yes |
| ./backend | Backend source code | 🔄 Bind mount |
| ./frontend | Frontend source code | 🔄 Bind mount |

## Configuration Highlights

### PostgreSQL
- **Version:** 15 Alpine
- **Memory:** 256MB shared buffers
- **Connections:** Max 100
- **Schemas:** 6 bounded contexts created
- **Extensions:** uuid-ossp, pgcrypto

### Redis
- **Version:** 7 Alpine
- **Memory Limit:** 256MB
- **Eviction Policy:** allkeys-lru
- **Persistence:** AOF enabled (everysec)

### Backend (NestJS)
- **Hot Reload:** Enabled
- **JWT Expiration:** 15 minutes (access), 7 days (refresh)
- **CORS Origin:** http://localhost:3010

### Frontend (React)
- **Hot Reload:** Enabled
- **API URL:** http://localhost:8010/api
- **WebSocket URL:** ws://localhost:8010

### Nginx
- **Rate Limiting:** API: 10r/s, Auth: 5r/m
- **Compression:** Gzip enabled
- **Security Headers:** X-Frame-Options, CSP, HSTS ready
- **WebSocket:** Supported on /ws

## Environment Variables

Copy `.env.example` to `.env` and update:

```bash
cp .env.example .env
# Edit .env with your values
```

Key variables to configure:
- `DB_PASSWORD` - PostgreSQL password
- `JWT_SECRET` - JWT signing key
- `CORS_ORIGIN` - Frontend URL for CORS

## Health Verification

Run the health check script:
```bash
bash ./infrastructure/scripts/check-infrastructure.sh
```

Expected output:
- ✅ All containers running
- ✅ All ports accessible
- ✅ Database connected
- ✅ Redis responding
- ✅ API endpoints healthy

## Troubleshooting

### Port Conflicts
If you see port binding errors:
1. Check occupied ports: `netstat -an | grep LISTEN`
2. Update ports in `docker-compose.yml`
3. Update `.env` file accordingly

### Container Issues
```bash
# Check container status
docker ps -a

# View specific service logs
docker-compose logs [service-name]

# Restart a service
docker-compose restart [service-name]

# Rebuild containers
docker-compose up --build -d
```

### Database Connection
```bash
# Test PostgreSQL connection
docker exec taskmanager-postgres pg_isready -U taskmanager_user

# Access PostgreSQL CLI
docker exec -it taskmanager-postgres psql -U taskmanager_user -d taskmanager_dev
```

### Redis Connection
```bash
# Test Redis connection
docker exec taskmanager-redis redis-cli ping

# Access Redis CLI
docker exec -it taskmanager-redis redis-cli
```

## Next Steps for Other Agents

### Backend Agent
1. Use database at `localhost:5433`
2. Use Redis at `localhost:6380`
3. Bind to port `8010`
4. API docs will be at `/api/docs`

### Frontend Agent
1. Use port `3010` for development server
2. API base URL: `http://localhost:8010/api`
3. WebSocket URL: `ws://localhost:8010`

### Test Agents
1. Backend API: `http://localhost:8010`
2. Frontend: `http://localhost:3010`
3. Database: `localhost:5433`
4. Redis: `localhost:6380`

## Notes

- ⚠️ All services use non-standard ports due to conflicts
- 🔄 Hot reload enabled for development
- 🛡️ Security headers configured in Nginx
- 📧 Email testing via Mailhog (SMTP: 1025)
- 🗄️ Database UI via Adminer (port 8091)
- 📊 Monitoring endpoints configured for health checks

---
*Infrastructure prepared for Sprint 1: Foundation & Authentication*
# Task Manager MVP

A modern, scalable task management application built with a modular monolith architecture, designed for productivity and team collaboration.

## Sprint 1: Foundation & Authentication

This repository contains the complete infrastructure and codebase for the Task Manager MVP, currently implementing Sprint 1 focusing on core authentication and infrastructure setup.

## Quick Start

### Prerequisites
- Docker Desktop with Docker Compose v2.0+
- WSL2 (Windows users)
- 8GB RAM minimum
- Ports available: 5433, 6380, 8010, 3010, 8090

### Setup Instructions

1. **Clone the repository**
```bash
git clone [repository-url]
cd task-manager
```

2. **Configure environment**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Start the infrastructure**
```bash
docker-compose up -d
```

4. **Verify services**
```bash
bash ./infrastructure/scripts/check-infrastructure.sh
```

5. **Access the application**
- Frontend: http://localhost:3010
- Backend API: http://localhost:8010
- API Docs: http://localhost:8010/api/docs

## Architecture

### Technology Stack
- **Backend:** NestJS (Node.js + TypeScript)
- **Frontend:** React 18 with TypeScript
- **Database:** PostgreSQL 15
- **Cache:** Redis 7
- **Proxy:** Nginx
- **Container:** Docker & Docker Compose

### Service Ports (Adjusted for local conflicts)

| Service | Standard Port | **Our Port** | URL |
|---------|--------------|--------------|-----|
| PostgreSQL | 5432 | **5433** | localhost:5433 |
| Redis | 6379 | **6380** | localhost:6380 |
| Backend | 8000 | **8010** | http://localhost:8010 |
| Frontend | 3000 | **3010** | http://localhost:3010 |
| Nginx | 80 | **8090** | http://localhost:8090 |

## Project Structure

```
task-manager/
├── backend/                 # NestJS backend application
│   ├── src/                # Source code
│   ├── test/               # Tests
│   ├── Dockerfile          # Container configuration
│   └── package.json        # Dependencies
├── frontend/               # React frontend application
│   ├── src/                # Source code
│   ├── public/             # Static assets
│   ├── Dockerfile          # Container configuration
│   └── package.json        # Dependencies
├── infrastructure/         # Infrastructure configuration
│   ├── database/           # PostgreSQL configs & migrations
│   ├── redis/              # Redis configuration
│   ├── nginx/              # Nginx configuration
│   └── scripts/            # Utility scripts
├── .project-orchestration/ # Runtime configuration
│   ├── runtime-infrastructure.json
│   └── runtime-infrastructure.md
├── docs/                   # Documentation
├── docker-compose.yml      # Container orchestration
└── .env.example           # Environment template
```

## Development

### Available Commands

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f [service-name]

# Stop services
docker-compose down

# Rebuild after changes
docker-compose up --build -d

# Clean restart (removes data)
docker-compose down -v && docker-compose up -d

# Run tests
docker exec taskmanager-backend npm test
docker exec taskmanager-frontend npm test
```

### Development Tools

Enable development tools with:
```bash
docker-compose --profile dev-tools up -d
```

This starts:
- **Adminer** (Database UI): http://localhost:8091
- **Mailhog** (Email testing): http://localhost:8025

### Hot Reload

Both backend and frontend support hot reload:
- Backend: Changes in `/backend/src` auto-restart the server
- Frontend: Changes in `/frontend/src` auto-refresh the browser

## Testing

### Backend Tests
```bash
# Unit tests
docker exec taskmanager-backend npm test

# E2E tests
docker exec taskmanager-backend npm run test:e2e

# Test coverage
docker exec taskmanager-backend npm run test:cov
```

### Frontend Tests
```bash
# Unit tests
docker exec taskmanager-frontend npm test

# Test coverage
docker exec taskmanager-frontend npm run test -- --coverage
```

## API Documentation

Interactive API documentation is available at:
- Swagger UI: http://localhost:8010/api/docs
- OpenAPI JSON: http://localhost:8010/api/docs-json

## Database Access

### Via Adminer (Web UI)
1. Navigate to http://localhost:8091
2. Login with:
   - System: PostgreSQL
   - Server: taskmanager-postgres
   - Username: taskmanager_user
   - Password: (from .env file)
   - Database: taskmanager_dev

### Via CLI
```bash
docker exec -it taskmanager-postgres psql -U taskmanager_user -d taskmanager_dev
```

## Monitoring

### Health Checks
```bash
# Comprehensive health check
bash ./infrastructure/scripts/check-infrastructure.sh

# Individual service health
curl http://localhost:8010/health  # Backend
curl http://localhost:8090/health  # Nginx
```

### Logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f postgres
```

## Troubleshooting

### Port Conflicts
If ports are already in use, check the `.project-orchestration/runtime-infrastructure.json` file for the adjusted port mappings.

### Container Issues
```bash
# Check container status
docker ps -a

# Restart problematic service
docker-compose restart [service-name]

# Rebuild service
docker-compose build [service-name]
docker-compose up -d [service-name]
```

### Database Connection
```bash
# Test connection
docker exec taskmanager-postgres pg_isready -U taskmanager_user

# Check logs
docker-compose logs postgres
```

## Security Notes

⚠️ **For Development Only**
- Default passwords in `.env.example` must be changed for production
- Secrets should be managed via environment variables or secret management tools
- SSL/TLS configuration required for production deployment

## Contributing

1. Create a feature branch from `develop`
2. Make your changes
3. Ensure all tests pass
4. Submit a pull request

## Documentation

- [Local Setup Guide](docs/infrastructure/local-setup.md)
- [Architecture Decision](04_architecture_decision.md)
- [Service Design](05_service_design.md)
- [Sprint Plan](09_sprint_plan/sprint_01/)

## Sprint 1 Status

Current implementation includes:
- ✅ Docker infrastructure setup
- ✅ PostgreSQL 15 with schemas for bounded contexts
- ✅ Redis 7 with persistence
- ✅ Nginx reverse proxy with rate limiting
- ✅ Development environment configuration
- ✅ Health check scripts
- ⏳ NestJS backend scaffolding (ready for backend agent)
- ⏳ React frontend scaffolding (ready for frontend agent)

## Contact & Support

For issues or questions:
1. Check the [troubleshooting guide](docs/infrastructure/local-setup.md#troubleshooting)
2. Review logs: `docker-compose logs`
3. Run health check: `bash ./infrastructure/scripts/check-infrastructure.sh`

---
*Task Manager MVP - Sprint 1: Foundation & Authentication*
*Infrastructure Version: 1.0.0*
*Last Updated: March 22, 2024*
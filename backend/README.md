# Task Manager Backend

## Overview

Task Manager Backend is a NestJS application built with Clean Architecture principles, providing RESTful APIs for task management with real-time synchronization capabilities.

## Architecture

The backend follows **Clean Architecture** and **Domain-Driven Design (DDD)** principles:

```
src/
├── config/               # Centralized configuration
├── modules/
│   ├── auth/            # Authentication module
│   │   ├── domain/      # Business entities and rules
│   │   ├── application/ # Use cases and DTOs
│   │   ├── infrastructure/ # External services
│   │   └── api/         # Controllers
│   ├── user/            # User management module
│   │   └── domain/
│   │       └── value-objects/ # Email, Password VOs
│   └── common/          # Shared components
│       ├── exceptions/
│       ├── guards/
│       ├── interceptors/
│       └── health/      # Health check endpoints
└── database/            # Migrations and seeds
```

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+
- Redis 6+
- Docker and Docker Compose (optional)

## Installation

1. Clone the repository and navigate to backend:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

## Configuration

The backend reads configuration from multiple sources (in priority order):
1. `./.project-orchestration/runtime-infrastructure.json` - Infrastructure configuration
2. Environment variables (`.env` file)
3. Default values in `src/config/configuration.ts`

### Required Environment Variables

```env
# Database
DB_HOST=localhost
DB_PORT=5433
DB_USERNAME=taskmanager_user
DB_PASSWORD=your_password
DB_NAME=taskmanager_dev

# Redis
REDIS_HOST=localhost
REDIS_PORT=6380

# JWT
JWT_SECRET=your-secret-key

# Port (from infrastructure config)
PORT=8010
```

## Running the Application

### Development Mode
```bash
npm run start:dev
```
The server will start on http://localhost:8010 with hot-reload enabled.

### Production Mode
```bash
npm run build
npm run start:prod
```

### Debug Mode
```bash
npm run start:debug
```

## API Documentation

When running in development mode, Swagger documentation is available at:
```
http://localhost:8010/api/docs
```

## Endpoints

### Health Check
- `GET /api/health` - Complete health check with database, memory, and disk status
- `GET /api/health/liveness` - Kubernetes liveness probe
- `GET /api/health/readiness` - Kubernetes readiness probe

### Authentication (Coming in Sprint 1)
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh` - Refresh JWT token
- `POST /api/auth/logout` - User logout

## Testing

### Unit Tests
```bash
npm run test
```

### Test Coverage
```bash
npm run test:cov
```

### E2E Tests
```bash
npm run test:e2e
```

### Watch Mode
```bash
npm run test:watch
```

## Code Quality

### Linting
```bash
npm run lint
```

### Formatting
```bash
npm run format
```

## Value Objects

The backend implements two critical value objects following DDD principles:

### Email Value Object
- RFC 5322 email validation
- Disposable email detection
- Case normalization
- Maximum length validation

### Password Value Object
- Bcrypt hashing (12 rounds)
- Complexity requirements:
  - Minimum 8 characters
  - At least one uppercase letter
  - At least one lowercase letter
  - At least one number
  - At least one special character
- Common password detection
- Sequential character detection
- Password strength calculation

## Database

### Migrations
```bash
npm run migration:create -- -n MigrationName
npm run migration:run
npm run migration:revert
```

### Connection Configuration
- Connection pooling: 10 connections
- Retry attempts: 3
- Retry delay: 3000ms

## Security Features

- JWT authentication with access/refresh tokens
- Password hashing with bcrypt (12 rounds)
- CORS configuration for frontend integration
- Input validation with class-validator
- Rate limiting (configurable)
- Security headers with Helmet
- SQL injection protection with TypeORM

## Performance

- Target response time: <200ms (P95)
- Database query optimization with indexes
- Connection pooling
- Redis caching for sessions
- Horizontal scaling ready

## Monitoring

The backend includes comprehensive health checks:
- Database connectivity
- Memory usage (heap and RSS)
- Disk space availability
- Uptime tracking
- Version information

## Docker Support

Build the Docker image:
```bash
docker build -t taskmanager-backend .
```

Run with Docker Compose:
```bash
docker-compose up backend
```

## Project Structure

### Domain Layer
Contains business entities, value objects, and domain rules. Technology-agnostic.

### Application Layer
Use cases, DTOs, and application services. Orchestrates business logic.

### Infrastructure Layer
External service implementations, database repositories, and adapters.

### API Layer
Controllers, request/response handling, and API documentation.

## Clean Architecture Principles

1. **Dependency Inversion**: All dependencies point inward toward the domain
2. **Separation of Concerns**: Each layer has a single responsibility
3. **Technology Independence**: Domain layer is framework-free
4. **Testability**: All components designed for isolation testing
5. **Interface Segregation**: Small, focused interfaces

## Development Guidelines

1. Always use TypeScript strict mode
2. Write tests for all business logic (minimum 80% coverage)
3. Follow the established folder structure
4. Use dependency injection for all services
5. Document all API endpoints with Swagger
6. Use value objects for domain concepts
7. Keep controllers thin - business logic in use cases
8. Use DTOs for API contracts
9. Implement proper error handling
10. Log important operations

## Troubleshooting

### Port Already in Use
The backend is configured to run on port 8010. If this port is in use:
1. Check `.project-orchestration/runtime-infrastructure.json` for the assigned port
2. Update the PORT environment variable if needed

### Database Connection Failed
1. Verify PostgreSQL is running on port 5433
2. Check credentials in `.env` file
3. Ensure database `taskmanager_dev` exists

### Redis Connection Failed
1. Verify Redis is running on port 6380
2. Check REDIS_HOST and REDIS_PORT in `.env`

## License

MIT

## Support

For issues or questions, please contact the Task Manager Team.

---

Built with NestJS and Clean Architecture principles for maintainability and scalability.
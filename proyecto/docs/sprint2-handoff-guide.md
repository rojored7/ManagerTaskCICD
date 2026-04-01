# Sprint 2 Handoff Guide - Task Management Features

## Overview

This document provides everything the Sprint 2 team needs to continue development on the Task Manager MVP, building upon the foundation established in Sprint 1.

## Sprint 1 Deliverables Summary

### What's Already Built

#### Authentication System (100% Complete)
- User registration with email validation
- JWT-based authentication (access + refresh tokens)
- Login/logout functionality
- Password reset mechanism
- Protected route middleware
- User profile management

#### Infrastructure (100% Ready)
- Docker environment configured and running
- PostgreSQL database (port 5434)
- Redis cache (port 6381)
- Backend API (NestJS on port 8010)
- Frontend (React on port 3010)
- CI/CD pipeline with GitHub Actions

#### Architecture Foundation
- Clean Architecture with DDD principles
- Repository pattern for data access
- Use case pattern for business logic
- Dependency injection configured
- Error handling middleware
- Validation pipeline

## Available Endpoints (Sprint 1)

### Authentication Endpoints
```typescript
POST   /api/auth/register     - User registration
POST   /api/auth/login        - User login
POST   /api/auth/logout       - User logout
POST   /api/auth/refresh      - Refresh access token
GET    /api/auth/me           - Get current user (protected)
POST   /api/auth/verify-email - Email verification
POST   /api/auth/forgot-password - Request password reset
POST   /api/auth/reset-password  - Reset password with token
```

### Health & Monitoring
```typescript
GET    /health                - Service health check
GET    /api/docs              - API documentation (Swagger)
```

## Database Schema Ready for Extension

### Existing Tables
```sql
-- Users table (complete)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    subscription_plan VARCHAR(50) DEFAULT 'free',
    is_email_verified BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sessions table (for refresh tokens)
CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    refresh_token VARCHAR(500) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Tables Needed for Sprint 2
```sql
-- Suggested schema for tasks
CREATE TABLE tasks (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(50) DEFAULT 'pending',
    priority VARCHAR(20) DEFAULT 'medium',
    due_date TIMESTAMP,
    completed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Suggested schema for categories
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    color VARCHAR(7),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Task categories junction table
CREATE TABLE task_categories (
    task_id UUID REFERENCES tasks(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
    PRIMARY KEY (task_id, category_id)
);
```

## Code Structure for Sprint 2 Integration

### Backend - Add New Modules

Create task module following the existing pattern:

```typescript
// src/modules/task/domain/entities/task.entity.ts
export class Task {
    constructor(
        public readonly id: string,
        public readonly userId: string,
        public readonly title: string,
        public readonly description?: string,
        public readonly status: TaskStatus = TaskStatus.PENDING,
        public readonly priority: TaskPriority = TaskPriority.MEDIUM,
        public readonly dueDate?: Date,
        public readonly completedAt?: Date,
        public readonly createdAt: Date = new Date(),
        public readonly updatedAt: Date = new Date()
    ) {}
}

// src/modules/task/application/use-cases/create-task.use-case.ts
@Injectable()
export class CreateTaskUseCase {
    constructor(
        private readonly taskRepository: TaskRepository,
        private readonly userRepository: UserRepository
    ) {}

    async execute(dto: CreateTaskDto, userId: string): Promise<Task> {
        // Validate user exists
        const user = await this.userRepository.findById(userId);
        if (!user) throw new UnauthorizedException();

        // Create and save task
        const task = new Task(/* ... */);
        return this.taskRepository.save(task);
    }
}

// src/modules/task/api/task.controller.ts
@Controller('api/tasks')
@UseGuards(JwtAuthGuard)
export class TaskController {
    constructor(private readonly createTask: CreateTaskUseCase) {}

    @Post()
    async create(@Body() dto: CreateTaskDto, @Req() req) {
        return this.createTask.execute(dto, req.user.id);
    }
}
```

### Frontend - Add Task Components

Use existing auth context and API setup:

```tsx
// src/services/task.service.ts
import { apiClient } from './api.client';

export const taskService = {
    create: (data: CreateTaskData) =>
        apiClient.post('/api/tasks', data),

    list: (params?: TaskFilters) =>
        apiClient.get('/api/tasks', { params }),

    update: (id: string, data: UpdateTaskData) =>
        apiClient.put(`/api/tasks/${id}`, data),

    delete: (id: string) =>
        apiClient.delete(`/api/tasks/${id}`)
};

// src/pages/Tasks.tsx
import { useAuth } from '../contexts/AuthContext';
import { taskService } from '../services/task.service';

export function TasksPage() {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);

    useEffect(() => {
        if (user) {
            taskService.list().then(setTasks);
        }
    }, [user]);

    // Task management UI...
}
```

## Environment Setup for Sprint 2 Development

### 1. Clone and Setup
```bash
# Clone repository
git clone [repository-url]
cd task-manager-mvp

# Install dependencies
cd backend && npm install
cd ../frontend && npm install
```

### 2. Start Development Environment
```bash
# Start all services with Docker
docker-compose up -d

# Verify services are running
docker ps | grep taskmanager

# Check logs if needed
docker-compose logs -f backend
```

### 3. Access Points
- **Frontend:** http://localhost:3010
- **Backend API:** http://localhost:8010
- **API Docs:** http://localhost:8010/api/docs
- **PostgreSQL:** localhost:5434 (user: taskmanager_user, db: taskmanager_dev)
- **Redis:** localhost:6381

### 4. Test User Credentials
```json
{
    "email": "test@example.com",
    "password": "Test123!@#"
}
```

## Sprint 2 Technical Guidelines

### API Design Pattern
Follow RESTful conventions established in Sprint 1:
- Use proper HTTP methods (GET, POST, PUT, DELETE)
- Return appropriate status codes
- Include pagination for list endpoints
- Use DTOs for request/response validation

### Authentication Usage
All task endpoints should be protected:
```typescript
@Controller('api/tasks')
@UseGuards(JwtAuthGuard)  // Already implemented in Sprint 1
export class TaskController {
    // All routes here are protected
}
```

### Frontend State Management
Use existing patterns:
- React Context for global state (auth already setup)
- Custom hooks for data fetching
- Service layer for API calls
- Error boundary for error handling

### Database Migrations
```bash
# Create new migration
npm run migration:create -- CreateTasksTable

# Run migrations
npm run migration:run

# Revert if needed
npm run migration:revert
```

## Testing Strategy for Sprint 2

### Backend Testing
```bash
# Run all tests
npm test

# Run with coverage
npm run test:cov

# Run specific test suite
npm test -- --testPathPattern=task
```

### Frontend Testing
```bash
# Run tests
npm test

# Run with coverage
npm run test:coverage

# Run E2E tests
npm run test:e2e
```

### Integration Testing
Use the existing test database setup:
```typescript
// Example task integration test
describe('Task Management', () => {
    it('should create task for authenticated user', async () => {
        const { accessToken } = await authService.login(testUser);

        const response = await request(app.getHttpServer())
            .post('/api/tasks')
            .set('Authorization', `Bearer ${accessToken}`)
            .send({
                title: 'Test Task',
                description: 'Test Description'
            });

        expect(response.status).toBe(201);
        expect(response.body).toHaveProperty('id');
    });
});
```

## Common Issues & Solutions

### Issue 1: Port Conflicts
**Problem:** Ports already in use
**Solution:** Check docker-compose.yml for current port mappings:
- PostgreSQL: 5434 (not 5432)
- Redis: 6381 (not 6379)
- Backend: 8010 (not 8000)
- Frontend: 3010 (not 3000)

### Issue 2: TypeScript Errors
**Problem:** Compilation errors in backend
**Known Issues:** Some unused imports, not blocking
**Solution:** Run `npm run build` to see if it's blocking

### Issue 3: Database Connection
**Problem:** Cannot connect to database
**Solution:**
```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Check logs
docker logs taskmanager-postgres

# Test connection
docker exec -it taskmanager-postgres psql -U taskmanager_user -d taskmanager_dev
```

## Sprint 2 Definition of Done

For each task management feature:
- [ ] Unit tests written and passing (>80% coverage)
- [ ] Integration tests for critical paths
- [ ] API documentation updated
- [ ] Frontend components tested
- [ ] Code reviewed and approved
- [ ] No critical security issues
- [ ] Performance within acceptable limits
- [ ] Deployed to staging environment

## Resources & Documentation

### Project Documentation
- Architecture: `/04_architecture_decision.md`
- Service Design: `/05_service_design.md`
- User Stories: `/07_user_stories/sprint_02/`
- Implementation Details: `/08_implementation_breakdown/`

### External Resources
- [NestJS Documentation](https://docs.nestjs.com)
- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)

### Team Contacts
- Sprint 1 Lead: [Contact Info]
- DevOps Support: [Contact Info]
- Product Owner: [Contact Info]

## Handoff Checklist

Before starting Sprint 2, verify:
- [ ] Docker environment is running
- [ ] Can access all services
- [ ] Test user can login
- [ ] API documentation is accessible
- [ ] CI/CD pipeline is working
- [ ] Have access to repository
- [ ] Understand the architecture
- [ ] Know how to run tests

## Success Metrics for Sprint 2

Target metrics to maintain quality:
- Code Coverage: >80%
- API Response Time: <200ms (p95)
- Build Time: <5 minutes
- Zero Critical Vulnerabilities
- All User Stories Completed

---

**Sprint 2 Start Date:** 2024-03-24
**Sprint 2 End Date:** 2024-04-04
**Good luck with Sprint 2! 🚀**
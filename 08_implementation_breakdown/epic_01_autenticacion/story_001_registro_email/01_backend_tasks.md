# Backend Implementation Tasks - US-001: Registro de Usuario con Email y Contraseña

**Story Points**: 5
**Priority**: High
**Dependencies**: Base infrastructure must be configured

## Domain Layer Tasks

### Task 1: Create User Entity
- **File**: `src/user-management/domain/entities/user.entity.ts`
- **Description**: Implement User entity with validation rules and business logic
- **Acceptance Criteria**:
  - UUID-based identification
  - Email uniqueness validation
  - Password complexity rules enforced
  - Audit fields (createdAt, updatedAt)
- **Estimated Hours**: 2
- **Dependencies**: None

### Task 2: Implement Email Value Object
- **File**: `src/user-management/domain/value-objects/email.vo.ts`
- **Description**: Create Email value object with format validation
- **Acceptance Criteria**:
  - RFC 5322 email format validation
  - Lowercase normalization
  - Domain blacklist checking
  - Immutability guaranteed
- **Estimated Hours**: 1.5
- **Dependencies**: None

### Task 3: Implement Password Value Object
- **File**: `src/user-management/domain/value-objects/password.vo.ts`
- **Description**: Create Password value object with hashing and validation
- **Acceptance Criteria**:
  - bcrypt hashing with 12 rounds
  - Complexity validation (8+ chars, uppercase, lowercase, number, special)
  - Password strength calculation
  - Comparison methods for verification
- **Estimated Hours**: 2
- **Dependencies**: None

### Task 4: Create UserRegistered Domain Event
- **File**: `src/user-management/domain/events/user-registered.event.ts`
- **Description**: Define domain event for user registration
- **Acceptance Criteria**:
  - Event contains userId, email, timestamp
  - Serializable for event bus
  - Metadata for tracking
- **Estimated Hours**: 1
- **Dependencies**: Task 1

### Task 5: Implement Business Rules
- **File**: `src/user-management/domain/rules/user-registration.rules.ts`
- **Description**: Codify business rules for user registration
- **Acceptance Criteria**:
  - One email per account rule
  - FREE plan 100 task limit rule
  - Password policy enforcement
  - Terms acceptance requirement
- **Estimated Hours**: 1.5
- **Dependencies**: Tasks 1, 2, 3

## Application Layer Tasks

### Task 6: Create RegisterUserCommand and Handler
- **File**: `src/user-management/application/commands/register-user.command.ts`
- **Description**: Implement CQRS command for user registration
- **Acceptance Criteria**:
  - Command validation
  - Handler orchestrates registration flow
  - Idempotency support
  - Error handling with specific codes
- **Estimated Hours**: 2
- **Dependencies**: Tasks 1-5

### Task 7: Implement UserRegistrationService
- **File**: `src/user-management/application/services/user-registration.service.ts`
- **Description**: Application service for registration orchestration
- **Acceptance Criteria**:
  - User creation logic
  - Subscription initialization
  - Email verification token generation
  - Event publishing
- **Estimated Hours**: 3
- **Dependencies**: Tasks 1-6

### Task 8: Create Registration DTOs
- **File**: `src/user-management/application/dtos/registration.dto.ts`
- **Description**: Define data transfer objects for registration
- **Acceptance Criteria**:
  - RegisterUserRequestDto with validation decorators
  - RegisterUserResponseDto with user info
  - Error response DTOs
  - Swagger documentation
- **Estimated Hours**: 1
- **Dependencies**: None

### Task 9: Implement Email Verification Token Generation
- **File**: `src/user-management/application/services/verification-token.service.ts`
- **Description**: Service for generating and validating email tokens
- **Acceptance Criteria**:
  - Secure token generation (UUID v4)
  - 24-hour expiration
  - One-time use enforcement
  - Token storage in Redis
- **Estimated Hours**: 2
- **Dependencies**: Task 7

### Task 10: Create Domain Event Handlers
- **File**: `src/user-management/application/handlers/user-events.handler.ts`
- **Description**: Event handlers for domain events
- **Acceptance Criteria**:
  - Handle UserRegistered event
  - Trigger email sending
  - Create audit log entry
  - Update metrics
- **Estimated Hours**: 2
- **Dependencies**: Tasks 4, 7

## Infrastructure Layer Tasks

### Task 11: Implement UserRepository with PostgreSQL
- **File**: `src/user-management/infrastructure/repositories/user.repository.ts`
- **Description**: Repository implementation with TypeORM/Prisma
- **Acceptance Criteria**:
  - CRUD operations for User
  - Unique email constraint
  - Transaction support
  - Query optimization with indexes
- **Estimated Hours**: 3
- **Dependencies**: Task 1

### Task 12: Create EmailService Adapter
- **File**: `src/user-management/infrastructure/services/email.service.ts`
- **Description**: Email service implementation with SendGrid/SES
- **Acceptance Criteria**:
  - Send verification emails
  - Template management
  - Retry logic with exponential backoff
  - Error tracking
- **Estimated Hours**: 2.5
- **Dependencies**: Task 9

### Task 13: Implement Redis Queue for Email Retry
- **File**: `src/user-management/infrastructure/queues/email.queue.ts`
- **Description**: Bull queue for email retry mechanism
- **Acceptance Criteria**:
  - Queue failed emails
  - Retry every 5 minutes for 24 hours
  - Dead letter queue for permanent failures
  - Queue monitoring
- **Estimated Hours**: 2
- **Dependencies**: Task 12

### Task 14: Create Disposable Email Checker Service
- **File**: `src/user-management/infrastructure/services/disposable-email.service.ts`
- **Description**: Service to detect temporary/disposable emails
- **Acceptance Criteria**:
  - Check against known disposable domains
  - Cache results in Redis
  - Regular updates of blacklist
  - Configurable strictness levels
- **Estimated Hours**: 1.5
- **Dependencies**: Task 2

### Task 15: Implement Subscription Repository
- **File**: `src/user-management/infrastructure/repositories/subscription.repository.ts`
- **Description**: Repository for managing user subscriptions
- **Acceptance Criteria**:
  - Create FREE subscription on registration
  - Set 100 task limit
  - Track usage metrics
  - Support future upgrades
- **Estimated Hours**: 2
- **Dependencies**: Tasks 1, 11

## API Layer Tasks

### Task 16: Create POST /api/auth/register Endpoint
- **File**: `src/user-management/api/controllers/auth.controller.ts`
- **Description**: REST endpoint for user registration
- **Acceptance Criteria**:
  - Request validation with class-validator
  - Proper HTTP status codes
  - Error response formatting
  - OpenAPI/Swagger documentation
- **Estimated Hours**: 2
- **Dependencies**: Tasks 6, 8

### Task 17: Implement Request Validation Middleware
- **File**: `src/user-management/api/middleware/validation.middleware.ts`
- **Description**: Middleware for validating registration requests
- **Acceptance Criteria**:
  - Validate email format
  - Check password requirements
  - Validate terms acceptance
  - Return descriptive errors
- **Estimated Hours**: 1.5
- **Dependencies**: Task 16

### Task 18: Add Rate Limiting for Registration
- **File**: `src/user-management/api/middleware/rate-limit.middleware.ts`
- **Description**: Rate limiting to prevent abuse
- **Acceptance Criteria**:
  - 5 registration attempts per IP per hour
  - Redis-based rate limiting
  - Configurable limits
  - Bypass for whitelisted IPs
- **Estimated Hours**: 1.5
- **Dependencies**: Task 16

### Task 19: Integrate reCAPTCHA Verification
- **File**: `src/user-management/api/middleware/captcha.middleware.ts`
- **Description**: Google reCAPTCHA v3 integration
- **Acceptance Criteria**:
  - Verify reCAPTCHA token
  - Score threshold configuration
  - Fallback for service outages
  - Audit logging of scores
- **Estimated Hours**: 2
- **Dependencies**: Task 16

### Task 20: Create GET /api/auth/check-email Endpoint
- **File**: `src/user-management/api/controllers/auth.controller.ts`
- **Description**: Endpoint to check email availability
- **Acceptance Criteria**:
  - Real-time availability check
  - Rate limited to prevent enumeration
  - Response time < 100ms
  - Cache results for performance
- **Estimated Hours**: 1
- **Dependencies**: Tasks 11, 16

## Integration Tasks

### Task 21: Implement Event Bus Integration
- **File**: `src/shared/infrastructure/event-bus/event-bus.service.ts`
- **Description**: In-memory event bus for domain events
- **Acceptance Criteria**:
  - Publish UserRegistered events
  - Subscribe to relevant events
  - Error handling and retry
  - Event ordering guarantees
- **Estimated Hours**: 2
- **Dependencies**: Tasks 4, 10

### Task 22: Create Audit Log Integration
- **File**: `src/shared/infrastructure/audit/audit-log.service.ts`
- **Description**: Audit logging for user registration
- **Acceptance Criteria**:
  - Log all registration attempts
  - Include IP address and user agent
  - Store in separate audit table
  - Compliance with retention policies
- **Estimated Hours**: 1.5
- **Dependencies**: Task 7

## Total Backend Effort

**Total Story Points**: 5
**Total Estimated Hours**: 40.5
**Required Skills**: Node.js, TypeScript, NestJS, PostgreSQL, Redis, Domain-Driven Design
# Backend Implementation Tasks - US-002: Verificación de Email

**Story Points**: 3
**Priority**: High
**Dependencies**: US-001 must be completed

## Domain Layer Tasks

### Task 1: Update User Entity for Verification
- **File**: `src/user-management/domain/entities/user.entity.ts`
- **Description**: Add verification methods to User entity
- **Acceptance Criteria**: verifyEmail(), isVerified(), getVerificationStatus()
- **Estimated Hours**: 1

### Task 2: Create VerificationToken Value Object
- **File**: `src/user-management/domain/value-objects/verification-token.vo.ts`
- **Description**: Token generation and validation logic
- **Acceptance Criteria**: 32-byte secure tokens, expiry validation
- **Estimated Hours**: 1

### Task 3: Define EmailVerified Domain Event
- **File**: `src/user-management/domain/events/email-verified.event.ts`
- **Description**: Event emitted when email is verified
- **Acceptance Criteria**: Contains userId, verifiedAt, metadata
- **Estimated Hours**: 0.5

### Task 4: Implement Token Expiry Rules
- **File**: `src/user-management/domain/rules/token-expiry.rules.ts`
- **Description**: Business rules for token validity
- **Acceptance Criteria**: 24-hour expiry, one-time use validation
- **Estimated Hours**: 1

### Task 5: Create Resend Limit Rules
- **File**: `src/user-management/domain/rules/resend-limit.rules.ts`
- **Description**: Enforce resend rate limiting
- **Acceptance Criteria**: Max 3 resends per hour per user
- **Estimated Hours**: 0.5

## Application Layer Tasks

### Task 6: Create VerifyEmailCommand
- **File**: `src/user-management/application/commands/verify-email.command.ts`
- **Description**: CQRS command for email verification
- **Acceptance Criteria**: Token validation, user update, event emission
- **Estimated Hours**: 1.5

### Task 7: Implement EmailVerificationService
- **File**: `src/user-management/application/services/email-verification.service.ts`
- **Description**: Service orchestrating verification flow
- **Acceptance Criteria**: Token verification, user activation, welcome email
- **Estimated Hours**: 2

### Task 8: Create ResendVerificationCommand
- **File**: `src/user-management/application/commands/resend-verification.command.ts`
- **Description**: Handle verification email resend requests
- **Acceptance Criteria**: Rate limiting, token regeneration, email sending
- **Estimated Hours**: 1.5

### Task 9: Implement VerificationStatusQuery
- **File**: `src/user-management/application/queries/verification-status.query.ts`
- **Description**: Query handler for verification status
- **Acceptance Criteria**: Return verification state, resend count, expiry
- **Estimated Hours**: 1

### Task 10: Create Welcome Email Handler
- **File**: `src/user-management/application/handlers/welcome-email.handler.ts`
- **Description**: Send welcome email after verification
- **Acceptance Criteria**: Personalized content, onboarding tips
- **Estimated Hours**: 1

## Infrastructure Layer Tasks

### Task 11: Implement TokenRepository
- **File**: `src/user-management/infrastructure/repositories/token.repository.ts`
- **Description**: Repository for verification tokens
- **Acceptance Criteria**: CRUD operations, expiry queries, usage tracking
- **Estimated Hours**: 1.5

### Task 12: Create Email Template Service
- **File**: `src/user-management/infrastructure/services/email-template.service.ts`
- **Description**: Manage email templates for verification
- **Acceptance Criteria**: HTML/text templates, personalization, responsive design
- **Estimated Hours**: 1.5

### Task 13: Implement Resend Tracking Cache
- **File**: `src/user-management/infrastructure/cache/resend-tracking.cache.ts`
- **Description**: Redis-based resend attempt tracking
- **Acceptance Criteria**: Track attempts per user, TTL management
- **Estimated Hours**: 1

### Task 14: Create Reminder Job Service
- **File**: `src/user-management/infrastructure/jobs/verification-reminder.job.ts`
- **Description**: Scheduled job for 7-day reminders
- **Acceptance Criteria**: Daily job, unverified user query, email sending
- **Estimated Hours**: 1.5

### Task 15: Implement Email Delivery Tracking
- **File**: `src/user-management/infrastructure/services/email-tracking.service.ts`
- **Description**: Track email delivery status
- **Acceptance Criteria**: Webhook handling, bounce detection, analytics
- **Estimated Hours**: 1.5

## API Layer Tasks

### Task 16: Create GET /verify-email Endpoint
- **File**: `src/user-management/api/controllers/verification.controller.ts`
- **Description**: Endpoint for email verification via token
- **Acceptance Criteria**: Token validation, success/error pages, redirects
- **Estimated Hours**: 1.5

### Task 17: Implement POST /resend-verification Endpoint
- **File**: `src/user-management/api/controllers/verification.controller.ts`
- **Description**: Endpoint to resend verification email
- **Acceptance Criteria**: Rate limiting, authentication, response codes
- **Estimated Hours**: 1

### Task 18: Create GET /verification-status Endpoint
- **File**: `src/user-management/api/controllers/verification.controller.ts`
- **Description**: Check user's verification status
- **Acceptance Criteria**: Return status, resend availability, restrictions
- **Estimated Hours**: 1

### Task 19: Implement Verification Middleware
- **File**: `src/user-management/api/middleware/verification.middleware.ts`
- **Description**: Middleware to check verification status
- **Acceptance Criteria**: Block unverified users from restricted actions
- **Estimated Hours**: 1

### Task 20: Create Verification Success Page
- **File**: `src/user-management/api/views/verification-success.html`
- **Description**: Success page after email verification
- **Acceptance Criteria**: Success message, auto-redirect, branding
- **Estimated Hours**: 0.5

## Total Backend Effort

**Total Story Points**: 3
**Total Estimated Hours**: 22
**Required Skills**: Node.js, TypeScript, NestJS, Redis, Email Services
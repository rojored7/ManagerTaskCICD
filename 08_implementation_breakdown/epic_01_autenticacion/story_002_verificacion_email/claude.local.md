# Implementation Breakdown Instructions - US-002: Verificación de Email

## Story Context

**Epic**: Epic 01 - Autenticación y Registro
**Story ID**: US-002
**Story Title**: Verificación de Email
**Story File**: `../../07_user_stories/epic_01_autenticacion/US-002_verificacion_email.md`

## Required Files to Create

This breakdown MUST generate exactly 8 files in this directory:

1. ✅ `01_backend_tasks.md` - Backend implementation tasks
2. ✅ `02_frontend_tasks.md` - Frontend implementation tasks
3. ✅ `03_database_tasks.md` - Database schema and migrations
4. ✅ `04_devops_tasks.md` - Infrastructure and deployment
5. ✅ `05_security_tasks.md` - Security implementation
6. ✅ `06_qa_testing_tasks.md` - Testing strategy and tests
7. ✅ `07_observability_tasks.md` - Logging, metrics, monitoring
8. ✅ `README.md` - Summary and implementation guide

## Architecture References

**Domain Model**: `../../02_domain_model.md`
- Entities: User (verified_at field)
- Value Objects: VerificationToken, EmailTemplate
- Aggregates: User Aggregate
- Business Rules: R4 (24hr expiry), R5 (3 reenvíos/hora), R6 (acceso limitado)
- Domain Events: EmailVerified, VerificationEmailResent, VerificationTokenExpired

**Architecture Decision**: `../../04_architecture_decision.md`
- Pattern: Modular Monolith with Clean Architecture
- Tech Stack: Node.js + TypeScript + NestJS + PostgreSQL + Redis
- Communication: Event-driven with in-memory bus

**Service Design**: `../../05_service_design.md`
- Service: User Management Context
- Layers: Domain → Application → Infrastructure
- Ports & Adapters: TokenRepository, EmailService, VerificationService

## Story Acceptance Criteria

1. Email sent immediately after registration (< 30 seconds)
2. Unique token valid for 24 hours
3. Personalized email with clear CTA
4. Resend option (max 3 per hour)
5. Auto-activation on click
6. Expired tokens show regeneration option
7. One-time token usage
8. Limited access for unverified users
9. 7-day reminder emails
10. Cross-client email compatibility

## BDD Scenarios

### Scenario 1: Successful Verification
- Valid token verification
- Account activation
- Welcome email sent
- Full access granted

### Scenario 2: Expired Token
- Show expiry message
- Offer new token generation
- Send new verification email

### Scenario 3: Resend Email
- Invalidate old token
- Generate new token
- Rate limiting (3/hour)
- Update resend counter

### Scenario 4: Limited Access
- Read-only mode
- Verification reminder banner
- Restricted features

### Scenario 5: Already Used Token
- Detect reuse attempt
- Show already verified message
- Redirect to login

## Technical Requirements per File

Each file must contain:
- Minimum 15 specific tasks
- Reference to domain model entities
- Story point estimates
- Acceptance criteria for each task
- Dependencies clearly marked

## Validation Checklist

Before marking this breakdown complete:
- [ ] All 8 files created
- [ ] Each file has 15+ tasks minimum
- [ ] All tasks reference architecture documents
- [ ] Story points estimated (3 total)
- [ ] BDD scenarios mapped to tests
- [ ] Security considerations included
- [ ] Observability configured

## Estimated Effort

**Total Story Points**: 3
**Estimated Hours**: 4.5
**Team Members**: Backend Dev + Frontend Dev + QA Engineer
**Sprint Duration**: 3 days

---

**Status**: ⏳ Breakdown in Progress
**Created**: 2024-03-19
**Agent**: 08-Tech-Lead-Delivery-Agent
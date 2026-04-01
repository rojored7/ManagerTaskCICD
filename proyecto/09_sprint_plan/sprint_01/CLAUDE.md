# CLAUDE.md - Sprint 1: Foundation & Authentication

## Sprint 1 Context

This is the **foundation sprint** that establishes the technical bedrock for the entire Task Manager application. Sprint 1 has zero dependencies on previous sprints but is critical for all subsequent development.

## Sprint Goal

**"Establish a secure, scalable foundation with working authentication that enables all future feature development"**

## User Stories in This Sprint

### From Epic 01: Authentication
- **US-001**: User Registration with Email (5 points) - [07_user_stories/epic_01_autenticacion/US-001_registro_email.md]
- **US-002**: Email Verification (3 points) - [07_user_stories/epic_01_autenticacion/US-002_verificacion_email.md]
- **US-003**: Login with Credentials (5 points) - [07_user_stories/epic_01_autenticacion/US-003_login_credenciales.md]
- **US-004**: OAuth Integration Setup (8 points) - [07_user_stories/epic_01_autenticacion/US-004_autenticacion_oauth.md]
- **US-005**: Password Recovery (5 points) - [07_user_stories/epic_01_autenticacion/US-005_recuperacion_password.md]

### From Epic 13: DevOps
- **US-130**: Development Environment Setup (8 points) - [07_user_stories/epic_13_devops/US-130_entorno_desarrollo.md]
- **US-131**: CI/CD Pipeline (8 points) - [07_user_stories/epic_13_devops/US-131_pipeline_ci_cd.md]

### From Epic 14: Security
- **US-140**: Security Headers and CORS (5 points) - [07_user_stories/epic_14_seguridad/US-140_headers_cors.md]
- **US-141**: Input Validation Framework (5 points) - [07_user_stories/epic_14_seguridad/US-141_validacion_entrada.md]

### From Epic 15: Onboarding
- **US-150**: Welcome Email Template (3 points) - [07_user_stories/epic_15_onboarding/US-150_email_bienvenida.md]

## Implementation Breakdowns for This Sprint

Refer to the following implementation breakdowns for detailed technical tasks:
- [08_implementation_breakdown/epic_01_autenticacion/] - All 5 authentication stories
- [08_implementation_breakdown/epic_13_devops/story_130_131/] - DevOps setup
- [08_implementation_breakdown/epic_14_seguridad/story_140_141/] - Security implementation
- [08_implementation_breakdown/epic_15_onboarding/story_150/] - Welcome email

## Architecture Alignment

### Domain Model (from 02_domain_model.md)
Sprint 1 implements these core entities:
- **User**: Central entity with authentication properties
- **VerificationToken**: Email verification tracking
- **PasswordResetToken**: Password recovery management
- **Subscription**: FREE tier initialization (100 task limit)

### Architecture Decision (from 04_architecture_decision.md)
- **Pattern**: Modular Monolith with Clean Architecture
- **Layers**: Domain → Application → Infrastructure → API
- **Database**: PostgreSQL with TypeORM/Prisma
- **Caching**: Redis for sessions and tokens

### Service Design (from 05_service_design.md)
Sprint 1 establishes these services:
- **AuthService**: JWT token management
- **UserService**: User CRUD operations
- **EmailService**: Transactional email delivery
- **ValidationService**: Input sanitization and validation

## Development Agent Instructions

### Backend Agent
1. **Start with**: S1-BE-001 (NestJS scaffolding)
2. **Critical path**: Database → User Entity → Auth Services → Controllers
3. **Focus on**: Security, proper error handling, comprehensive logging
4. **Testing**: Minimum 80% coverage on auth modules
5. **Documentation**: OpenAPI specs for all endpoints

### Frontend Agent
1. **Start with**: S1-FE-001 (React setup)
2. **Critical path**: Auth Context → Forms → Pages → Integration
3. **Focus on**: User experience, form validation, error handling
4. **Testing**: Unit tests for auth context, E2E for flows
5. **Accessibility**: WCAG 2.1 AA compliance

### Infrastructure Agent
1. **Start with**: S1-INFRA-001 (Docker environment)
2. **Critical path**: Cloud Setup → K8s → CI/CD → Deployment
3. **Focus on**: Security, scalability, monitoring
4. **Documentation**: Complete deployment guides
5. **Cost management**: Stay within budget constraints

## Quality Gates

### Definition of Done for Sprint 1
- [ ] Code reviewed by 2+ developers
- [ ] Unit test coverage >80%
- [ ] Integration tests passing
- [ ] API documentation complete
- [ ] Security scan passed
- [ ] Performance benchmarks met (<200ms response)
- [ ] Deployed to staging environment
- [ ] Acceptance criteria validated

### Security Requirements
- Passwords hashed with bcrypt (12+ rounds)
- JWT tokens with proper expiration
- Rate limiting on auth endpoints
- Input validation on all fields
- CORS properly configured
- Security headers implemented

### Performance Requirements
- API response time <200ms (p95)
- Frontend initial load <2 seconds
- Database queries <50ms
- Zero memory leaks
- Proper connection pooling

## Communication Protocols

### Daily Sync Points
- **9:00 AM**: Team standup (15 min)
- **2:00 PM**: Backend-Frontend API sync
- **5:00 PM**: Progress update in Slack

### Escalation Path
1. Technical blockers → Team Lead (same day)
2. Resource issues → Scrum Master (next day)
3. Scope concerns → Product Owner (within 2 days)

### Integration Checkpoints
- Day 2: Environment validation
- Day 4: API contract finalization
- Day 6: Auth flow testing
- Day 8: Full integration testing
- Day 10: Sprint demo

## Coding Standards

### TypeScript/JavaScript
- Strict TypeScript mode enabled
- ESLint + Prettier configured
- No `any` types without justification
- Comprehensive JSDoc comments
- Async/await over callbacks

### API Design
- RESTful conventions
- Consistent error responses
- Pagination from day one
- Versioning strategy (v1)
- Rate limiting headers

### Database
- Migrations, never synchronize
- Indexes on foreign keys
- UUID primary keys
- Soft deletes where appropriate
- Audit fields (created, updated)

### Git Workflow
- Feature branches from `develop`
- PR requires 2 approvals
- Squash commits on merge
- Semantic commit messages
- No direct pushes to main

## Risk Mitigation

### Technical Risks
1. **Auth complexity**: Use proven libraries (Passport.js)
2. **Database performance**: Optimize queries early
3. **Email delivery**: Multiple provider fallback
4. **Cloud delays**: Local development first

### Process Risks
1. **Integration delays**: Daily sync meetings
2. **Testing bottleneck**: Parallel test execution
3. **Documentation lag**: Write as you code
4. **Knowledge silos**: Pair programming

## What Was Completed Previously

**N/A** - This is Sprint 1, the foundation sprint with no predecessors.

## What Will Be Delivered in Sprint 1

### For End Users
- Complete registration flow
- Email verification process
- Secure login/logout
- Password reset capability
- Welcome email

### For Development Team
- NestJS backend foundation
- React frontend scaffold
- PostgreSQL database
- Redis cache
- CI/CD pipeline
- Staging environment
- API documentation
- Monitoring basics

### For Future Sprints
- Authentication middleware
- User context system
- Reusable UI components
- Database migration framework
- Deployment pipeline
- Testing infrastructure

## Sprint 1 Success Metrics

### Must Achieve
- 100% authentication stories complete
- 0 critical security issues
- <5 minor bugs
- Staging environment live
- Team velocity baseline established

### Should Achieve
- 80%+ code coverage
- <200ms API response time
- Documentation complete
- OAuth prepared (not integrated)
- Monitoring operational

### Stretch Goals
- OAuth fully integrated
- Performance optimization complete
- Advanced monitoring dashboards
- Security audit passed
- Load testing complete

## Handoff to Sprint 2

Sprint 2 teams will receive:
1. **Working authentication system** with JWT tokens
2. **User management foundation** for task ownership
3. **Database schema** ready for task entities
4. **Frontend components** for reuse
5. **CI/CD pipeline** for continuous deployment
6. **Documentation** for all implemented features

## Important Notes

- **This sprint blocks everything** - No other work can begin until Sprint 1 completes successfully
- **Security is paramount** - Do not compromise on authentication security for speed
- **Documentation is mandatory** - Future sprints depend on clear documentation
- **Testing is not optional** - Minimum coverage must be met
- **Communication is critical** - Daily updates prevent integration issues

---

**Sprint Duration**: 10 working days
**Team Size**: 5-7 developers
**Total Story Points**: 55
**Critical Path**: Infrastructure → Auth → Integration → Deployment

**Remember**: Sprint 1 sets the tone for the entire project. Quality over speed, but deliver on time.
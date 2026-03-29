# Backend Development Guide - Task Manager MVP

**Context**: NestJS + TypeScript + TypeORM Backend
**Architecture**: Clean Architecture + DDD
**Quality Standard**: 100% (no exceptions)

---

## ⚠️ MANDATORY: 100% Quality Requirements

### Definition of "Complete"

Work is ONLY complete when ALL of the following are ✅:

| Gate | Requirement | Validation Command |
|------|-------------|-------------------|
| **1** | Compilation: 0 errors | `npm run build` |
| **2** | Tests: 100% passing | `npm test` |
| **3** | Coverage: 100% | `npm test -- --coverage` |
| **4** | Linting: 0 errors/warnings | `npm run lint` |
| **5** | OWASP: Compliant | `../scripts/validate-owasp.sh` |

**NO EXCEPTIONS TO 100%**

---

## 🔒 HOOK ENFORCEMENT: Automated Quality Gates

### Why HOOKS?

```
┌─────────────────────────────────────────────────────────┐
│  PROBLEM: Agents report "complete" without verification │
│  SOLUTION: HOOKS validate AUTOMATICALLY                 │
│                                                          │
│  PRE-HOOK: Validates BEFORE work starts                 │
│  POST-HOOK: Validates AFTER work completes              │
│                                                          │
│  If hook exits 1 = Work BLOCKED/REJECTED                │
└─────────────────────────────────────────────────────────┘
```

### PRE-HOOK: Run BEFORE Starting Work

**Purpose**: Verify system is ready (no regressions, infrastructure UP, existing tests pass)

```bash
cd backend
./scripts/pre-hook-wave-{N}.sh
```

**What it validates**:
- ✅ PostgreSQL and Redis are running
- ✅ Backend compiles with 0 errors
- ✅ All existing tests pass (no regressions)
- ✅ Coverage meets threshold
- ✅ Linting is clean

**If pre-hook fails (exit 1)**: CANNOT start work - fix issues first

### POST-HOOK: Run AFTER Completing Work

**Purpose**: Verify work is ACTUALLY complete (100% tests, 100% coverage, 0 errors)

```bash
cd backend
./scripts/post-hook-wave-{N}.sh
```

**What it validates**:
- ✅ Backend compiles with 0 errors
- ✅ ALL tests pass (100%)
- ✅ Coverage is 100%
- ✅ Linting is clean
- ✅ Integration tests pass (if applicable)

**If post-hook fails (exit 1)**: Work is REJECTED - fix issues, DON'T report "complete"

### MANDATORY: Include Hook Results in Reports

Every report MUST include PRE-HOOK and POST-HOOK validation:

```markdown
## PRE-HOOK Validation
```bash
$ ./scripts/pre-hook-wave-2.sh
✅ PRE-HOOK PASSED: System ready
```

## POST-HOOK Validation
```bash
$ ./scripts/post-hook-wave-2.sh
✅✅✅ POST-HOOK PASSED: Wave 2 is COMPLETE ✅✅✅
```
```

See `docs/INICIALIZACION_FRAMEWORK.md` for complete hook scripts and implementation.

---

## 🚀 Quick Start Validation

Before committing ANY code, run:

```bash
./scripts/enforce-100.sh
```

**If script exits 0**: ✅ All gates passed, OK to proceed
**If script exits 1**: ❌ Fix failed gates FIRST

---

## 📊 Current Status (Run to Check)

```bash
# Check compilation
npm run build

# Check tests
npm test

# Check coverage
npm test -- --coverage

# Check linting
npm run lint

# Full validation
./scripts/enforce-100.sh
```

---

## 🎯 Coverage = 100% (Not 80%, Not 95%)

### Why 100%?

```
80% coverage = 20% untested code = 20% that can break in production
95% coverage = 5% untested code = 5% that can break in production
100% coverage = 0% untested code = 0% that can break ✅
```

### How to Achieve 100%

1. **Run coverage report**:
   ```bash
   npm test -- --coverage
   ```

2. **Identify uncovered lines**:
   Look for files with < 100% in any metric (statements, branches, functions, lines)

3. **Write tests for uncovered code**:
   - Uncovered branches → test all if/else paths
   - Uncovered functions → call the function in a test
   - Uncovered lines → execute that line in a test

4. **Verify 100% achieved**:
   ```bash
   npm test -- --coverage
   # Should show: All files | 100 | 100 | 100 | 100
   ```

---

## 🧪 Testing Strategy

### Test Types

| Type | Tool | Location | Coverage Target |
|------|------|----------|-----------------|
| Unit Tests | Jest | `src/**/*.spec.ts` | 100% |
| Integration Tests | Jest | `test/integration/*.spec.ts` | 100% |
| E2E Tests | Jest | `test/e2e/*.spec.ts` | Critical paths |

### Test Structure (AAA Pattern)

```typescript
describe('TaskEntity', () => {
  describe('create', () => {
    it('should create a valid task with required fields', () => {
      // Arrange
      const props = {
        title: 'Test Task',
        description: null,
        userId: 'user-123'
      };

      // Act
      const result = Task.create(props);

      // Assert
      expect(result.isSuccess).toBe(true);
      expect(result.getValue().title).toBe('Test Task');
    });

    it('should fail when title is empty', () => {
      // Arrange
      const props = { title: '', userId: 'user-123' };

      // Act
      const result = Task.create(props);

      // Assert
      expect(result.isFailure).toBe(true);
      expect(result.error).toContain('Title');
    });
  });
});
```

---

## 🏗️ Architecture Layers

### Clean Architecture Flow

```
Domain (Core) → Application (Use Cases) → Infrastructure (Adapters) → API (Controllers)
```

### Module Structure

```
src/modules/task/
├── domain/
│   ├── entities/           # Pure business logic, NO dependencies
│   ├── value-objects/      # Immutable VOs with validation
│   └── repositories/       # Repository INTERFACES (ports)
│
├── application/
│   ├── services/           # Application services (orchestration)
│   ├── use-cases/          # Single-purpose use cases
│   └── ports/              # Output ports (interfaces)
│
├── infrastructure/
│   ├── persistence/
│   │   ├── entities/       # TypeORM entities
│   │   ├── repositories/   # Repository IMPLEMENTATIONS
│   │   └── mappers/        # Domain ↔ ORM mapping
│   └── adapters/           # External service adapters
│
└── api/
    ├── controllers/        # HTTP endpoints
    ├── dto/                # API DTOs with validation
    └── guards/             # Auth/authorization guards
```

---

## 🔒 OWASP Security Requirements

### A01: Broken Access Control

**ALL endpoints MUST have authentication**:

```typescript
@Controller('tasks')
@UseGuards(JwtAuthGuard)  // ← MANDATORY on ALL controllers
export class TaskController {

  @Post()
  @Roles('user', 'admin')  // ← RBAC where needed
  async create(@CurrentUser() user: User, @Body() dto: CreateTaskDto) {
    // Only allow users to create tasks for themselves
    return this.taskService.create(user.id, dto);
  }

  @Get(':id')
  @UseGuards(TaskOwnershipGuard)  // ← Resource ownership validation
  async getTask(@Param('id') id: string) {
    return this.taskService.getById(id);
  }
}
```

### A02: Cryptographic Failures

**Passwords MUST use bcrypt**:

```typescript
import * as bcrypt from 'bcrypt';

const SALT_ROUNDS = 12;  // Minimum 12
const hashedPassword = await bcrypt.hash(plainPassword, SALT_ROUNDS);
```

**NO secrets in code**:
- Use `.env` file for local development
- Use Doppler/AWS Secrets Manager for production
- NEVER commit secrets to git

### A03: Injection Prevention

**ALWAYS use parameterized queries**:

```typescript
// ✅ CORRECT: Parameterized query
const tasks = await this.taskRepository
  .createQueryBuilder('task')
  .where('task.userId = :userId', { userId })  // ← Safe
  .getMany();

// ❌ WRONG: String concatenation (SQL injection risk)
const tasks = await this.taskRepository.query(
  `SELECT * FROM tasks WHERE userId = '${userId}'`  // ← DANGEROUS
);
```

### A04: Input Validation

**ALL DTOs MUST have validation**:

```typescript
import { IsString, IsEmail, Min, Max, MinLength, MaxLength } from 'class-validator';

export class CreateTaskDto {
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  title: string;

  @IsEmail()
  @IsOptional()
  assignedTo?: string;

  @Min(1)
  @Max(5)
  @IsOptional()
  priority?: number;
}
```

### A05: Rate Limiting

**Public endpoints MUST have rate limiting**:

```typescript
@Post('login')
@UseGuards(ThrottlerGuard)
@Throttle(5, 900)  // 5 attempts per 15 minutes
async login(@Body() dto: LoginDto) {
  return this.authService.login(dto);
}
```

### Validation Command

```bash
../scripts/validate-owasp.sh
```

---

## 🐛 Common Issues & Solutions

### Issue 1: Tests Failing

```bash
# Run specific test file
npm test -- path/to/file.spec.ts

# Run in watch mode
npm test -- --watch

# See full error details
npm test -- --verbose
```

### Issue 2: Coverage < 100%

```bash
# Generate HTML coverage report
npm test -- --coverage --coverageReporters=html

# Open report
open coverage/index.html

# Find uncovered lines (highlighted in red)
```

### Issue 3: Linting Errors

```bash
# Auto-fix what can be fixed
npm run lint -- --fix

# See specific errors
npm run lint
```

### Issue 4: Compilation Errors

```bash
# See all TypeScript errors
npm run build

# Check specific file
npx tsc --noEmit src/path/to/file.ts
```

---

## 📋 Pre-Commit Checklist

Before committing code, verify:

- [ ] `npm run build` → 0 errors
- [ ] `npm test` → All passing
- [ ] `npm test -- --coverage` → 100% all metrics
- [ ] `npm run lint` → 0 errors, 0 warnings
- [ ] `./scripts/enforce-100.sh` → Exit code 0

---

## 🚀 Deployment Readiness

Before marking work as "complete":

```bash
# Full validation
./scripts/enforce-100.sh

# Expected output:
# ✅ GATE 1: Compilation (0 errors)
# ✅ GATE 2: Tests (100% passing)
# ✅ GATE 3: Coverage (100%)
# ✅ GATE 4: Linting (clean)
# ✅ GATE 5: OWASP (compliant)
#
# ✅✅✅ ALL GATES PASSED - 100% QUALITY ACHIEVED ✅✅✅
```

---

## 📚 Additional Resources

- **Global Context**: `../CLAUDE.md` (project-wide guidelines)
- **Framework**: `../docs/INICIALIZACION_FRAMEWORK.md` (development protocol)
- **OWASP Checklist**: `../docs/OWASP_COMPLIANCE_CHECKLIST.md`
- **Architecture**: `../04_architecture_decision.md`
- **Service Design**: `../05_service_design.md`

---

## 🎯 Remember

```
┌──────────────────────────────────────────────────────┐
│  100% is NOT aspirational                            │
│  100% is MANDATORY                                   │
│                                                      │
│  Anything less than 100% = INCOMPLETE                │
└──────────────────────────────────────────────────────┘
```

**Quality is not negotiable. 100% is the only acceptable standard.**

---

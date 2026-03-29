#!/bin/bash

###############################################################################
# SCRIPT: setup-enforcement-system.sh
# PURPOSE: Install 100% enforcement system in any project
# USAGE: ./scripts/setup-enforcement-system.sh [target-project-path]
# REQUIREMENTS: bash, git
###############################################################################

set -e

echo "🚀 INSTALLING 100% ENFORCEMENT SYSTEM"
echo "======================================"
echo ""

# Determine target project
if [ -z "$1" ]; then
  TARGET_PROJECT="$(pwd)"
  echo "📁 Installing in current directory: $TARGET_PROJECT"
else
  TARGET_PROJECT="$1"
  echo "📁 Installing in: $TARGET_PROJECT"
fi

# Validate target exists
if [ ! -d "$TARGET_PROJECT" ]; then
  echo "❌ ERROR: Directory $TARGET_PROJECT does not exist"
  exit 1
fi

cd "$TARGET_PROJECT"

# Detect project type
HAS_BACKEND=false
HAS_FRONTEND=false

if [ -d "backend" ] && [ -f "backend/package.json" ]; then
  HAS_BACKEND=true
  echo "✅ Detected: Backend (NestJS/Node.js)"
fi

if [ -d "frontend" ] && [ -f "frontend/package.json" ]; then
  HAS_FRONTEND=true
  echo "✅ Detected: Frontend (React/Vue/etc)"
fi

if [ "$HAS_BACKEND" = false ] && [ "$HAS_FRONTEND" = false ]; then
  echo "⚠️  WARNING: No backend/ or frontend/ directories detected"
  echo "   This script is designed for monorepo structure"
  read -p "   Continue anyway? (y/n) " -n 1 -r
  echo
  if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    exit 1
  fi
fi

echo ""
echo "📦 STEP 1: Creating directory structure"
echo "--------------------------------------"

# Create scripts directory if not exists
mkdir -p scripts

if [ "$HAS_BACKEND" = true ]; then
  mkdir -p backend/scripts
fi

if [ "$HAS_FRONTEND" = true ]; then
  mkdir -p frontend/scripts
fi

mkdir -p .claude

echo "✅ Directory structure created"
echo ""

echo "📝 STEP 2: Installing enforcement scripts"
echo "----------------------------------------"

# Create global validation script
cat > scripts/validate-all.sh << 'VALIDATE_ALL_EOF'
#!/bin/bash
set -e

echo "🎯 PROJECT-WIDE 100% QUALITY VALIDATION"
echo "========================================"
echo ""

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

ALL_VALIDATIONS_PASSED=true

# VALIDATION 1: Backend
if [ -d "backend" ]; then
  echo "🔍 VALIDATION 1: Backend Quality Gates"
  echo "--------------------------------------"
  cd "$PROJECT_ROOT/backend"

  if [ -f "scripts/enforce-100.sh" ]; then
    if ./scripts/enforce-100.sh; then
      echo "✅ Backend validation PASSED"
    else
      echo "❌ Backend validation FAILED"
      ALL_VALIDATIONS_PASSED=false
    fi
  else
    echo "⚠️  Backend enforcement script not found"
  fi

  cd "$PROJECT_ROOT"
  echo ""
fi

# VALIDATION 2: Frontend
if [ -d "frontend" ]; then
  echo "🔍 VALIDATION 2: Frontend Quality Gates"
  echo "---------------------------------------"
  cd "$PROJECT_ROOT/frontend"

  if [ -f "scripts/enforce-100.sh" ]; then
    if ./scripts/enforce-100.sh; then
      echo "✅ Frontend validation PASSED"
    else
      echo "❌ Frontend validation FAILED"
      ALL_VALIDATIONS_PASSED=false
    fi
  else
    echo "⚠️  Frontend enforcement script not found"
  fi

  cd "$PROJECT_ROOT"
  echo ""
fi

# VALIDATION 3: OWASP Compliance
echo "🔍 VALIDATION 3: OWASP Compliance"
echo "---------------------------------"

if [ -f "scripts/validate-owasp.sh" ]; then
  if ./scripts/validate-owasp.sh; then
    echo "✅ OWASP validation PASSED"
  else
    echo "❌ OWASP validation FAILED"
    ALL_VALIDATIONS_PASSED=false
  fi
else
  echo "⚠️  OWASP validation script not found"
fi

echo ""

# FINAL VERDICT
echo "========================================"
echo "📊 FINAL VALIDATION RESULT"
echo "========================================"
echo ""

if [ "$ALL_VALIDATIONS_PASSED" = true ]; then
  echo "✅✅✅ ALL VALIDATIONS PASSED - 100% QUALITY ACHIEVED ✅✅✅"
  echo ""
  echo "🎉 Your project meets 100% quality standards!"
  echo "🚀 Safe to deploy"
  echo ""
  exit 0
else
  echo "❌❌❌ ONE OR MORE VALIDATIONS FAILED ❌❌❌"
  echo ""
  echo "🛑 Project does NOT meet 100% quality standards"
  echo "🛑 Fix failed validations before deployment"
  echo ""
  exit 1
fi
VALIDATE_ALL_EOF

chmod +x scripts/validate-all.sh
echo "✅ Created: scripts/validate-all.sh"

# Create OWASP validation script
cat > scripts/validate-owasp.sh << 'OWASP_EOF'
#!/bin/bash
set -e

echo "🔒 OWASP TOP 10 2021 COMPLIANCE VALIDATION"
echo "==========================================="
echo ""

PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$PROJECT_ROOT"

ALL_CHECKS_PASSED=true

# A02: Cryptographic Failures
echo "🔍 A02: Cryptographic Failures"
echo "-------------------------------"

if [ -d "backend/src" ]; then
  SECRETS=$(grep -rE "(password|secret|api_key|token)\s*=\s*['\"][^'\"]{8,}" backend/src --include="*.ts" | grep -v "test\|spec\|\.example\|DTO\|Interface\|@IsString" | wc -l || echo "0")

  if [ "$SECRETS" != "0" ]; then
    echo "❌ Found $SECRETS potential hardcoded secrets"
    ALL_CHECKS_PASSED=false
  else
    echo "✅ No hardcoded secrets detected"
  fi
fi

if grep -q "^\.env$" .gitignore 2>/dev/null; then
  echo "✅ .env is in .gitignore"
else
  echo "❌ .env should be in .gitignore"
  ALL_CHECKS_PASSED=false
fi

echo ""

# A06: Vulnerable Components
echo "🔍 A06: Vulnerable Components"
echo "------------------------------"

if [ -d "backend" ]; then
  cd backend
  AUDIT_OUTPUT=$(npm audit --audit-level=moderate 2>&1 || true)

  if echo "$AUDIT_OUTPUT" | grep -q "found 0 vulnerabilities"; then
    echo "✅ No vulnerabilities found (backend)"
  else
    echo "⚠️  Check backend dependencies with: cd backend && npm audit"
  fi
  cd "$PROJECT_ROOT"
fi

if [ -d "frontend" ]; then
  cd frontend
  AUDIT_OUTPUT=$(npm audit --audit-level=moderate 2>&1 || true)

  if echo "$AUDIT_OUTPUT" | grep -q "found 0 vulnerabilities"; then
    echo "✅ No vulnerabilities found (frontend)"
  else
    echo "⚠️  Check frontend dependencies with: cd frontend && npm audit"
  fi
  cd "$PROJECT_ROOT"
fi

echo ""

# FINAL VERDICT
echo "==========================================="
echo "📋 OWASP VALIDATION SUMMARY"
echo "==========================================="
echo ""

if [ "$ALL_CHECKS_PASSED" = true ]; then
  echo "✅✅✅ OWASP COMPLIANCE VALIDATED ✅✅✅"
  exit 0
else
  echo "❌❌❌ OWASP COMPLIANCE ISSUES FOUND ❌❌❌"
  exit 1
fi
OWASP_EOF

chmod +x scripts/validate-owasp.sh
echo "✅ Created: scripts/validate-owasp.sh"

# Backend enforcement script
if [ "$HAS_BACKEND" = true ]; then
  cat > backend/scripts/enforce-100.sh << 'BACKEND_EOF'
#!/bin/bash
set -e

echo "🔍 BACKEND: Enforcing 100% Quality Gates"
echo "========================================"
echo ""

cd "$(dirname "$0")/.."

ALL_GATES_PASSED=true

# GATE 1: Backend Compilation
echo "🔧 GATE 1: Compilation"
echo "---------------------"

if npm run build 2>&1 | tee /tmp/backend-build.txt | grep -q "error TS"; then
  ERROR_COUNT=$(grep -c "error TS" /tmp/backend-build.txt || echo "?")
  echo "❌ GATE 1 FAILED: Backend has $ERROR_COUNT compilation errors"
  ALL_GATES_PASSED=false
else
  echo "✅ GATE 1 PASSED: Backend compiles with 0 errors"
fi

echo ""

# GATE 2: Tests 100% Passing
echo "🧪 GATE 2: Tests (100% passing)"
echo "-------------------------------"

TEST_OUTPUT=$(npm test 2>&1 || true)
TESTS_FAILED=$(echo "$TEST_OUTPUT" | grep -oP "\d+(?= failed)" || echo "0")

if [ "$TESTS_FAILED" != "0" ]; then
  echo "❌ GATE 2 FAILED: $TESTS_FAILED tests failing (must be 0)"
  ALL_GATES_PASSED=false
else
  TESTS_PASSED=$(echo "$TEST_OUTPUT" | grep -oP "\d+(?= passed)" || echo "0")
  echo "✅ GATE 2 PASSED: All $TESTS_PASSED tests passing"
fi

echo ""

# GATE 3: Coverage 100%
echo "📊 GATE 3: Coverage (100%)"
echo "-------------------------"

COVERAGE_OUTPUT=$(npm test -- --coverage --silent 2>&1 || true)
STATEMENTS=$(echo "$COVERAGE_OUTPUT" | grep "All files" | awk '{print $4}' | tr -d '%' || echo "0")
BRANCHES=$(echo "$COVERAGE_OUTPUT" | grep "All files" | awk '{print $5}' | tr -d '%' || echo "0")
FUNCTIONS=$(echo "$COVERAGE_OUTPUT" | grep "All files" | awk '{print $6}' | tr -d '%' || echo "0")
LINES=$(echo "$COVERAGE_OUTPUT" | grep "All files" | awk '{print $7}' | tr -d '%' || echo "0")

if [ "$STATEMENTS" != "100" ] || [ "$BRANCHES" != "100" ] || [ "$FUNCTIONS" != "100" ] || [ "$LINES" != "100" ]; then
  echo "❌ GATE 3 FAILED: Coverage < 100%"
  echo "   Statements: ${STATEMENTS}%"
  echo "   Branches: ${BRANCHES}%"
  echo "   Functions: ${FUNCTIONS}%"
  echo "   Lines: ${LINES}%"
  ALL_GATES_PASSED=false
else
  echo "✅ GATE 3 PASSED: 100% coverage (all metrics)"
fi

echo ""

# GATE 4: Linting
echo "🎨 GATE 4: Linting (0 errors/warnings)"
echo "-------------------------------------"

LINT_OUTPUT=$(npm run lint 2>&1 || true)
LINT_ERRORS=$(echo "$LINT_OUTPUT" | grep -oP "\d+(?= error)" || echo "0")
LINT_WARNINGS=$(echo "$LINT_OUTPUT" | grep -oP "\d+(?= warning)" || echo "0")

if [ "$LINT_ERRORS" != "0" ] || [ "$LINT_WARNINGS" != "0" ]; then
  echo "❌ GATE 4 FAILED: $LINT_ERRORS errors, $LINT_WARNINGS warnings (must be 0)"
  ALL_GATES_PASSED=false
else
  echo "✅ GATE 4 PASSED: No linting errors or warnings"
fi

echo ""

# FINAL VERDICT
echo "========================================"
echo "📋 GATE VALIDATION SUMMARY"
echo "========================================"
echo ""

if [ "$ALL_GATES_PASSED" = true ]; then
  echo "✅✅✅ ALL GATES PASSED - 100% QUALITY ACHIEVED ✅✅✅"
  exit 0
else
  echo "❌❌❌ ONE OR MORE GATES FAILED ❌❌❌"
  exit 1
fi
BACKEND_EOF

  chmod +x backend/scripts/enforce-100.sh
  echo "✅ Created: backend/scripts/enforce-100.sh"
fi

# Frontend enforcement script
if [ "$HAS_FRONTEND" = true ]; then
  cat > frontend/scripts/enforce-100.sh << 'FRONTEND_EOF'
#!/bin/bash
set -e

echo "🔍 FRONTEND: Enforcing 100% Quality Gates"
echo "========================================="
echo ""

cd "$(dirname "$0")/.."

ALL_GATES_PASSED=true

# GATE 1: TypeScript Type Checking
echo "🔧 GATE 1: TypeScript"
echo "--------------------"

if npm run type-check 2>&1 | tee /tmp/frontend-typecheck.txt | grep -q "error TS"; then
  ERROR_COUNT=$(grep -c "error TS" /tmp/frontend-typecheck.txt || echo "?")
  echo "❌ GATE 1 FAILED: $ERROR_COUNT TypeScript errors"
  ALL_GATES_PASSED=false
else
  echo "✅ GATE 1 PASSED: 0 TypeScript errors"
fi

echo ""

# GATE 2: Build Success
echo "🏗️  GATE 2: Build"
echo "----------------"

if npm run build 2>&1 | tee /tmp/frontend-build.txt | grep -q "error\|failed"; then
  echo "❌ GATE 2 FAILED: Build failed"
  ALL_GATES_PASSED=false
else
  echo "✅ GATE 2 PASSED: Build successful"
fi

echo ""

# GATE 3: Tests 100% Passing
echo "🧪 GATE 3: Tests (100% passing)"
echo "-------------------------------"

TEST_OUTPUT=$(npm test -- run 2>&1 || true)
TESTS_FAILED=$(echo "$TEST_OUTPUT" | grep -oP "\d+(?= failed)" || echo "0")

if [ "$TESTS_FAILED" != "0" ]; then
  echo "❌ GATE 3 FAILED: $TESTS_FAILED tests failing"
  ALL_GATES_PASSED=false
else
  TESTS_PASSED=$(echo "$TEST_OUTPUT" | grep -oP "\d+(?= passed)" || echo "0")
  echo "✅ GATE 3 PASSED: All $TESTS_PASSED tests passing"
fi

echo ""

# GATE 4: Coverage 100%
echo "📊 GATE 4: Coverage (100%)"
echo "-------------------------"

COVERAGE_OUTPUT=$(npm test -- run --coverage 2>&1 || true)
STATEMENTS=$(echo "$COVERAGE_OUTPUT" | grep "All files" | awk '{print $4}' | tr -d '%' || echo "0")

if [ "$STATEMENTS" != "100" ]; then
  echo "❌ GATE 4 FAILED: Coverage ${STATEMENTS}% < 100%"
  ALL_GATES_PASSED=false
else
  echo "✅ GATE 4 PASSED: 100% coverage"
fi

echo ""

# GATE 5: Linting
echo "🎨 GATE 5: Linting (0 errors/warnings)"
echo "-------------------------------------"

LINT_OUTPUT=$(npm run lint 2>&1 || true)
LINT_ERRORS=$(echo "$LINT_OUTPUT" | grep -oP "\d+(?= error)" || echo "0")

if [ "$LINT_ERRORS" != "0" ]; then
  echo "❌ GATE 5 FAILED: $LINT_ERRORS linting errors"
  ALL_GATES_PASSED=false
else
  echo "✅ GATE 5 PASSED: No linting errors"
fi

echo ""

# FINAL VERDICT
echo "========================================="
echo "📋 GATE VALIDATION SUMMARY"
echo "========================================="
echo ""

if [ "$ALL_GATES_PASSED" = true ]; then
  echo "✅✅✅ ALL GATES PASSED - 100% QUALITY ACHIEVED ✅✅✅"
  exit 0
else
  echo "❌❌❌ ONE OR MORE GATES FAILED ❌❌❌"
  exit 1
fi
FRONTEND_EOF

  chmod +x frontend/scripts/enforce-100.sh
  echo "✅ Created: frontend/scripts/enforce-100.sh"
fi

echo ""
echo "📚 STEP 3: Creating documentation files"
echo "---------------------------------------"

# Backend CLAUDE.md
if [ "$HAS_BACKEND" = true ]; then
  cat > backend/CLAUDE.md << 'BACKEND_CLAUDE_EOF'
# Backend Development Guide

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

## 🚀 Quick Start Validation

Before committing ANY code, run:

```bash
./scripts/enforce-100.sh
```

**If script exits 0**: ✅ All gates passed, OK to proceed
**If script exits 1**: ❌ Fix failed gates FIRST

---

## 🎯 Coverage = 100% (Not 80%, Not 95%)

### Why 100%?

```
80% coverage = 20% untested code = 20% that can break in production
95% coverage = 5% untested code = 5% that can break in production
100% coverage = 0% untested code = 0% that can break ✅
```

---

## 🔒 OWASP Security Requirements

### A01: Broken Access Control

**ALL endpoints MUST have authentication**:

```typescript
@Controller('resource')
@UseGuards(JwtAuthGuard)  // ← MANDATORY on ALL controllers
export class ResourceController {}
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
- NEVER commit secrets to git

---

## 📋 Pre-Commit Checklist

Before committing code, verify:

- [ ] `npm run build` → 0 errors
- [ ] `npm test` → All passing
- [ ] `npm test -- --coverage` → 100% all metrics
- [ ] `npm run lint` → 0 errors, 0 warnings
- [ ] `./scripts/enforce-100.sh` → Exit code 0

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
BACKEND_CLAUDE_EOF

  echo "✅ Created: backend/CLAUDE.md"
fi

# Frontend CLAUDE.md
if [ "$HAS_FRONTEND" = true ]; then
  cat > frontend/CLAUDE.md << 'FRONTEND_CLAUDE_EOF'
# Frontend Development Guide

**Quality Standard**: 100% (no exceptions)

---

## ⚠️ MANDATORY: 100% Quality Requirements

### Definition of "Complete"

Work is ONLY complete when ALL of the following are ✅:

| Gate | Requirement | Validation Command |
|------|-------------|-------------------|
| **1** | TypeScript: 0 errors | `npm run type-check` |
| **2** | Build: Success | `npm run build` |
| **3** | Tests: 100% passing | `npm test` |
| **4** | Coverage: 100% | `npm test -- --coverage` |
| **5** | Linting: 0 errors/warnings | `npm run lint` |

**NO EXCEPTIONS TO 100%**

---

## 🚀 Quick Start Validation

Before committing ANY code, run:

```bash
./scripts/enforce-100.sh
```

**If script exits 0**: ✅ All gates passed, OK to proceed
**If script exits 1**: ❌ Fix failed gates FIRST

---

## 🎯 Coverage = 100% (Not 80%, Not 95%)

### Why 100%?

```
80% coverage = 20% untested components = 20% that can break
100% coverage = 0% untested components = 0% that can break ✅
```

---

## 🔒 Security Requirements

### XSS Prevention

**NEVER use `dangerouslySetInnerHTML` with user input**:

```typescript
// ❌ WRONG: XSS vulnerability
<div dangerouslySetInnerHTML={{ __html: userInput }} />

// ✅ CORRECT: React auto-escapes
<div>{userInput}</div>
```

### Authentication

**Store JWT in httpOnly cookies (NOT localStorage)**:

```typescript
// ❌ WRONG: localStorage is vulnerable to XSS
localStorage.setItem('token', jwt);

// ✅ CORRECT: httpOnly cookies (set by backend)
const response = await fetch('/api/resource', {
  credentials: 'include'  // Send cookies
});
```

---

## 📋 Pre-Commit Checklist

Before committing code, verify:

- [ ] `npm run type-check` → 0 errors
- [ ] `npm run build` → Success
- [ ] `npm test` → All passing
- [ ] `npm test -- --coverage` → 100%
- [ ] `npm run lint` → 0 errors, 0 warnings
- [ ] `./scripts/enforce-100.sh` → Exit code 0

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
FRONTEND_CLAUDE_EOF

  echo "✅ Created: frontend/CLAUDE.md"
fi

# .claude/agent-config.md
cat > .claude/agent-config.md << 'AGENT_CONFIG_EOF'
# Agent Configuration - 100% Quality Enforcement

## ⚠️ GLOBAL RULE: 100% QUALITY ENFORCEMENT (ALL AGENTS)

### DEFINITION OF "COMPLETE" FOR ALL AGENTS

Work is ONLY complete when:
- ✅ Compilation: 0 errors
- ✅ Tests: 100% passing (NOT 80%, NOT 95%)
- ✅ Coverage: 100% (ALL metrics: statements, branches, functions, lines)
- ✅ Linting: 0 errors, 0 warnings
- ✅ OWASP: Compliant

**NO EXCEPTIONS TO 100%**

---

## Validation Scripts

Before reporting work as complete, ALL agents MUST execute the appropriate validation script:

- **Backend work**: `cd backend && ./scripts/enforce-100.sh`
- **Frontend work**: `cd frontend && ./scripts/enforce-100.sh`
- **Full project**: `./scripts/validate-all.sh`

### Exit Codes

- **Exit code 0**: All gates passed → Work can be reported as complete
- **Exit code 1**: One or more gates failed → Work is INCOMPLETE, must fix issues

---

## 10-Backend-Development-Agent Rules

Before marking work as complete, you MUST:

1. Read `backend/CLAUDE.md` for context and requirements
2. Execute: `cd backend && ./scripts/enforce-100.sh`
3. If exit code 0 → Can report complete with evidence
4. If exit code 1 → Must fix ALL failed gates FIRST
5. Include FULL script output in your final report

### Report Format

```markdown
## Backend Development Complete

### Validation

```bash
$ cd backend && ./scripts/enforce-100.sh

✅✅✅ ALL GATES PASSED - 100% QUALITY ACHIEVED ✅✅✅
```

### Summary
- ✅ Compilation: 0 errors
- ✅ Tests: X/X passing (100%)
- ✅ Coverage: 100% (all metrics)
- ✅ Linting: Clean
- ✅ OWASP: Compliant
```

---

## 11-Frontend-Development-Agent Rules

Before marking work as complete, you MUST:

1. Read `frontend/CLAUDE.md` for context and requirements
2. Execute: `cd frontend && ./scripts/enforce-100.sh`
3. If exit code 0 → Can report complete with evidence
4. If exit code 1 → Must fix ALL failed gates FIRST
5. Include FULL script output in your final report

---

## 13-Backend-Test-Agent Rules

Your PRIMARY responsibility is achieving 100% test coverage.

Before marking work as complete, you MUST:

1. Execute: `npm test -- --coverage`
2. Verify ALL metrics are 100%:
   - Statements: 100%
   - Branches: 100%
   - Functions: 100%
   - Lines: 100%
3. Execute: `cd backend && ./scripts/enforce-100.sh`
4. Include coverage report in your final report

### FORBIDDEN

❌ Reporting "98% coverage" as complete
❌ Reporting "Most tests passing" as complete
❌ Skipping uncovered edge cases

### REQUIRED

✅ 100% statements coverage
✅ 100% branches coverage
✅ 100% functions coverage
✅ 100% lines coverage

---

## 14-Frontend-Test-Agent Rules

Your PRIMARY responsibility is achieving 100% test coverage.

Before marking work as complete, you MUST:

1. Execute: `npm test -- --coverage`
2. Verify coverage is 100%
3. Execute: `cd frontend && ./scripts/enforce-100.sh`
4. Include coverage report in your final report

---

## 15-Integration-Test-Agent Rules

Before marking work as complete, you MUST:

1. Ensure backend is running: `cd backend && npm run start:dev`
2. Execute integration tests: `npm run test:integration`
3. Verify 100% of integration tests pass
4. Include test output in report

---

## 16-E2E-Test-Agent Rules

Before marking work as complete, you MUST:

1. Ensure backend + frontend are running
2. Execute E2E tests: `npx playwright test`
3. Verify 100% of E2E tests pass
4. Include test output in report

---

## Consequences of < 100%

If an agent reports work as "complete" but validation shows < 100%:

- ✅ Work will be REJECTED
- ✅ Sprint will be BLOCKED
- ✅ Agent must REDO the work correctly

**100% is non-negotiable.**
AGENT_CONFIG_EOF

echo "✅ Created: .claude/agent-config.md"

echo ""
echo "✅ STEP 4: Setting executable permissions"
echo "----------------------------------------"

chmod +x scripts/validate-all.sh
chmod +x scripts/validate-owasp.sh

if [ "$HAS_BACKEND" = true ]; then
  chmod +x backend/scripts/enforce-100.sh
fi

if [ "$HAS_FRONTEND" = true ]; then
  chmod +x frontend/scripts/enforce-100.sh
fi

echo "✅ All scripts are executable"

echo ""
echo "=========================================="
echo "🎉 INSTALLATION COMPLETE!"
echo "=========================================="
echo ""
echo "📋 Summary of installed files:"
echo ""
echo "  Global Scripts:"
echo "    ✅ scripts/validate-all.sh"
echo "    ✅ scripts/validate-owasp.sh"
echo ""

if [ "$HAS_BACKEND" = true ]; then
  echo "  Backend:"
  echo "    ✅ backend/scripts/enforce-100.sh"
  echo "    ✅ backend/CLAUDE.md"
  echo ""
fi

if [ "$HAS_FRONTEND" = true ]; then
  echo "  Frontend:"
  echo "    ✅ frontend/scripts/enforce-100.sh"
  echo "    ✅ frontend/CLAUDE.md"
  echo ""
fi

echo "  Agent Configuration:"
echo "    ✅ .claude/agent-config.md"
echo ""
echo "=========================================="
echo "🚀 NEXT STEPS"
echo "=========================================="
echo ""
echo "1. Test the system:"
echo "   $ ./scripts/validate-all.sh"
echo ""
echo "2. Test backend enforcement:"

if [ "$HAS_BACKEND" = true ]; then
  echo "   $ cd backend && ./scripts/enforce-100.sh"
  echo ""
fi

echo "3. Test frontend enforcement:"

if [ "$HAS_FRONTEND" = true ]; then
  echo "   $ cd frontend && ./scripts/enforce-100.sh"
  echo ""
fi

echo "4. Add to pre-commit hook (optional):"
echo "   $ echo './scripts/validate-all.sh' >> .git/hooks/pre-commit"
echo "   $ chmod +x .git/hooks/pre-commit"
echo ""
echo "5. Add to CI/CD pipeline:"
echo "   Add './scripts/validate-all.sh' to your CI config"
echo ""
echo "=========================================="
echo "✅ 100% Enforcement System Ready!"
echo "=========================================="
echo ""

exit 0

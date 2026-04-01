# Frontend Development Guide - Task Manager MVP

**Context**: React 18 + TypeScript + Vite + TailwindCSS
**Testing**: Vitest + React Testing Library + Playwright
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

**Purpose**: Verify system is ready (no regressions, all existing tests pass, builds successfully)

```bash
cd frontend
./scripts/pre-hook-wave-{N}.sh
```

**What it validates**:
- ✅ TypeScript compiles with 0 errors
- ✅ Frontend builds successfully
- ✅ All existing tests pass (no regressions)
- ✅ Coverage is 100%
- ✅ Linting is clean

**If pre-hook fails (exit 1)**: CANNOT start work - fix issues first

### POST-HOOK: Run AFTER Completing Work

**Purpose**: Verify work is ACTUALLY complete (100% tests, 100% coverage, 0 errors)

```bash
cd frontend
./scripts/post-hook-wave-{N}.sh
```

**What it validates**:
- ✅ TypeScript compiles with 0 errors
- ✅ Frontend builds successfully
- ✅ ALL tests pass (100%)
- ✅ Coverage is 100%
- ✅ Linting is clean

**If post-hook fails (exit 1)**: Work is REJECTED - fix issues, DON'T report "complete"

### MANDATORY: Include Hook Results in Reports

Every report MUST include PRE-HOOK and POST-HOOK validation:

```markdown
## PRE-HOOK Validation
```bash
$ ./scripts/pre-hook-wave-4.sh
✅ PRE-HOOK PASSED: Frontend ready
```

## POST-HOOK Validation
```bash
$ ./scripts/post-hook-wave-4.sh
✅✅✅ POST-HOOK PASSED: Wave 4 is COMPLETE ✅✅✅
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
# Check TypeScript types
npm run type-check

# Check build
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
80% coverage = 20% untested components = 20% that can break
100% coverage = 0% untested components = 0% that can break ✅
```

### How to Achieve 100%

1. **Run coverage report**:
   ```bash
   npm test -- --coverage
   ```

2. **Identify uncovered components/functions**:
   Look for files with < 100% coverage

3. **Write tests for uncovered code**:
   - Uncovered components → render and test interactions
   - Uncovered hooks → test all state transitions
   - Uncovered utils → test all code paths

4. **Verify 100% achieved**:
   ```bash
   npm test -- --coverage
   # Should show: All files | 100 | 100 | 100 | 100
   ```

---

## 🧪 Testing Strategy

### Test Types

| Type | Tool | Location | Purpose |
|------|------|----------|---------|
| Unit Tests | Vitest + RTL | `src/**/*.test.tsx` | Component/hook logic |
| Integration Tests | Vitest | `src/**/*.integration.test.tsx` | Feature flows |
| E2E Tests | Playwright | `e2e/**/*.spec.ts` | User journeys |

### Component Testing Pattern

```typescript
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { TaskCard } from './TaskCard';

describe('TaskCard', () => {
  const mockTask = {
    id: '1',
    title: 'Test Task',
    status: 'TODO',
    priority: 'HIGH'
  };

  it('should render task details', () => {
    // Arrange
    render(<TaskCard task={mockTask} />);

    // Act
    const title = screen.getByText('Test Task');

    // Assert
    expect(title).toBeInTheDocument();
  });

  it('should call onStatusChange when button clicked', async () => {
    // Arrange
    const onStatusChange = vi.fn();
    render(<TaskCard task={mockTask} onStatusChange={onStatusChange} />);

    // Act
    const button = screen.getByRole('button', { name: /complete/i });
    fireEvent.click(button);

    // Assert
    await waitFor(() => {
      expect(onStatusChange).toHaveBeenCalledWith('1', 'COMPLETED');
    });
  });
});
```

### Hook Testing Pattern

```typescript
import { renderHook, act } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { useTaskFilters } from './useTaskFilters';

describe('useTaskFilters', () => {
  it('should initialize with default filters', () => {
    // Act
    const { result } = renderHook(() => useTaskFilters());

    // Assert
    expect(result.current.filters).toEqual({
      status: 'ALL',
      priority: 'ALL'
    });
  });

  it('should update status filter', () => {
    // Arrange
    const { result } = renderHook(() => useTaskFilters());

    // Act
    act(() => {
      result.current.setStatus('TODO');
    });

    // Assert
    expect(result.current.filters.status).toBe('TODO');
  });
});
```

---

## 🏗️ Architecture

### Folder Structure

```
src/
├── features/              # Feature-based organization
│   ├── auth/
│   │   ├── components/    # Auth-specific components
│   │   ├── hooks/         # Auth hooks
│   │   ├── services/      # Auth API calls
│   │   └── types/         # Auth types
│   └── tasks/
│       ├── components/    # Task components
│       ├── hooks/         # Task hooks
│       ├── services/      # Task API calls
│       └── stores/        # Task state (Zustand)
│
├── shared/
│   ├── components/        # Reusable UI components
│   ├── hooks/             # Shared hooks
│   ├── lib/               # Utilities
│   └── types/             # Shared types
│
├── config/                # Configuration
│   ├── api.ts             # API config
│   └── constants.ts       # App constants
│
└── App.tsx                # Root component
```

### State Management

**Local State**: `useState` for component-specific state
**Feature State**: Zustand stores for feature state
**Server State**: React Query for API data

```typescript
// Zustand store example
import create from 'zustand';

interface TaskStore {
  tasks: Task[];
  addTask: (task: Task) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
}

export const useTaskStore = create<TaskStore>((set) => ({
  tasks: [],
  addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
  updateTask: (id, updates) => set((state) => ({
    tasks: state.tasks.map(t => t.id === id ? { ...t, ...updates } : t)
  }))
}));
```

---

## 🔒 Security Requirements

### XSS Prevention

**NEVER use `dangerouslySetInnerHTML` with user input**:

```typescript
// ❌ WRONG: XSS vulnerability
<div dangerouslySetInnerHTML={{ __html: task.description }} />

// ✅ CORRECT: React auto-escapes
<div>{task.description}</div>

// ✅ CORRECT: If HTML needed, use DOMPurify
import DOMPurify from 'dompurify';
<div dangerouslySetInnerHTML={{
  __html: DOMPurify.sanitize(task.description)
}} />
```

### Authentication

**Store JWT in httpOnly cookies (NOT localStorage)**:

```typescript
// ❌ WRONG: localStorage is vulnerable to XSS
localStorage.setItem('token', jwt);

// ✅ CORRECT: httpOnly cookies (set by backend)
// Frontend just makes authenticated requests
const response = await fetch('/api/tasks', {
  credentials: 'include'  // Send cookies
});
```

### Input Validation

**Validate ALL user inputs**:

```typescript
import { z } from 'zod';

const taskSchema = z.object({
  title: z.string().min(3).max(200),
  description: z.string().max(4000).optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
});

function TaskForm() {
  const handleSubmit = (data: unknown) => {
    // Validate before sending to API
    const result = taskSchema.safeParse(data);

    if (!result.success) {
      // Show validation errors
      return;
    }

    // Safe to send
    api.createTask(result.data);
  };
}
```

### File Uploads

**Validate file type and size**:

```typescript
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'application/pdf'];
const MAX_SIZE = 10 * 1024 * 1024; // 10MB

function handleFileUpload(file: File) {
  // Check type
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error('Invalid file type');
  }

  // Check size
  if (file.size > MAX_SIZE) {
    throw new Error('File too large (max 10MB)');
  }

  // Upload
  uploadFile(file);
}
```

---

## 🐛 Common Issues & Solutions

### Issue 1: TypeScript Errors

```bash
# Check types
npm run type-check

# Fix specific file
npx tsc --noEmit src/path/to/file.tsx
```

### Issue 2: Tests Failing

```bash
# Run specific test
npm test -- TaskCard.test.tsx

# Run in watch mode
npm test

# Debug test
npm test -- --inspect-brk TaskCard.test.tsx
```

### Issue 3: Coverage < 100%

```bash
# HTML coverage report
npm test -- --coverage

# View report
open coverage/index.html

# Find uncovered lines (red in report)
```

### Issue 4: Build Errors

```bash
# Clean and rebuild
rm -rf dist node_modules/.vite
npm run build

# Check for circular dependencies
npx madge --circular src/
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

## 🚀 Deployment Readiness

Before marking work as "complete":

```bash
# Full validation
./scripts/enforce-100.sh

# Expected output:
# ✅ GATE 1: TypeScript (0 errors)
# ✅ GATE 2: Build (success)
# ✅ GATE 3: Tests (100% passing)
# ✅ GATE 4: Coverage (100%)
# ✅ GATE 5: Linting (clean)
#
# ✅✅✅ ALL GATES PASSED - 100% QUALITY ACHIEVED ✅✅✅
```

---

## 🎭 E2E Testing

### Running E2E Tests

```bash
# Install Playwright browsers (first time only)
npx playwright install

# Run E2E tests
npx playwright test

# Run in UI mode
npx playwright test --ui

# Run specific test
npx playwright test login.spec.ts
```

### E2E Test Pattern

```typescript
import { test, expect } from '@playwright/test';

test('user can create a task', async ({ page }) => {
  // Navigate to app
  await page.goto('http://localhost:3010');

  // Login
  await page.fill('input[name="email"]', 'test@example.com');
  await page.fill('input[name="password"]', 'password123');
  await page.click('button[type="submit"]');

  // Wait for redirect to tasks page
  await expect(page).toHaveURL(/\/tasks/);

  // Create task
  await page.click('button:has-text("New Task")');
  await page.fill('input[name="title"]', 'Test Task');
  await page.click('button:has-text("Create")');

  // Verify task appears
  await expect(page.locator('text=Test Task')).toBeVisible();
});
```

---

## 📚 Additional Resources

- **Global Context**: `../CLAUDE.md` (project-wide guidelines)
- **Backend API**: `../backend/CLAUDE.md` (API reference)
- **Component Library**: Shadcn UI (https://ui.shadcn.com/)
- **Testing Library**: https://testing-library.com/docs/react-testing-library/intro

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

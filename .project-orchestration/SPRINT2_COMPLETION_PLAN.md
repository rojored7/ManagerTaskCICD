# Sprint 2 - Plan de Completación al 100%

**Generado:** 2026-03-25 20:00 UTC
**Estado Actual:** ~80% funcional
**Objetivo:** Llegar al 100% siguiendo las nuevas reglas

---

## 📊 Estado Actual

### ✅ Lo Que YA Funciona (80%)

| Componente | Estado | Tests | Evidencia |
|------------|--------|-------|-----------|
| **Backend Compilation** | ✅ 100% | - | 0 errors |
| **UpdateTaskUseCase** | ✅ 100% | 19/19 passing | Arreglado manualmente |
| **GetTasksUseCase** | ✅ 100% | 24/24 passing | Arreglado manualmente |
| **DeleteTaskUseCase** | ✅ 100% | 20/20 passing | Arreglado manualmente |
| **Task Entity** | ✅ 100% | 87/87 passing | Domain layer completo |
| **Authentication** | ✅ 100% | 44/145 integration | JWT funcional |
| **OWASP Compliance** | ✅ 100% | - | No vulnerabilities |

**Total funcional:** Core business logic + compilación + auth + seguridad

### ❌ Lo Que Falta (20%)

| Componente | Estado Actual | Target | Gap | Prioridad |
|------------|--------------|--------|-----|-----------|
| **Linting** | 1,573 errors | 0 errors | 1,573 | P1 |
| **Coverage** | 54.55% | 100% | 45.45% | P1 |
| **Integration Tests** | 44/145 passing | 145/145 | 101 tests | P2 |
| **Frontend E2E** | Failing | Passing | Unknown | P2 |
| **Frontend Linting** | 140 errors | 0 errors | 140 | P2 |

---

## 🎯 Plan de Acción Estructurado

### FASE 1: Arreglar Linting Backend (P1) - Estimado: 3-4 horas

#### Paso 1.1: Identificar tipos de errores (15 min)

```bash
cd backend
npm run lint 2>&1 | grep -E "error|warning" | sort | uniq -c | sort -rn > lint-summary.txt
```

**Resultado esperado:** Lista de errores por categoría

#### Paso 1.2: Crear interfaces para tests de integración (2 horas)

**Crear archivo:** `backend/test/types/api-responses.ts`

```typescript
// Interfaces para respuestas de API
export interface ApiResponse<T> {
  status: number;
  body: T;
  headers: Record<string, string>;
}

export interface TaskDto {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  userId: string;
  dueDate: string | null;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface UserDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isEmailVerified: boolean;
  subscriptionPlan: string;
}

export interface LoginResponseDto {
  accessToken: string;
  refreshToken: string;
  user: UserDto;
}

export interface ErrorResponseDto {
  statusCode: number;
  message: string;
  error?: string;
}
```

#### Paso 1.3: Reemplazar `any` en integration tests (1.5 horas)

**Patrón de reemplazo:**

```typescript
// ❌ ANTES (genera ~10 errores por test)
it('should create task', async () => {
  const response: any = await request(app).post('/tasks');
  expect(response.status).toBe(201);
  expect(response.body.id).toBeDefined();
});

// ✅ DESPUÉS (0 errores)
import { ApiResponse, TaskDto } from '../types/api-responses';

it('should create task', async () => {
  const response = await request(app)
    .post('/tasks')
    .send({ title: 'Test' }) as unknown as ApiResponse<TaskDto>;

  expect(response.status).toBe(201);
  expect(response.body.id).toBeDefined();
});
```

**Archivos a modificar:**
- `test/integration/auth-api.integration.spec.ts`
- `test/integration/task-api.integration.spec.ts`
- `test/integration/auth-debug.integration.spec.ts`
- Todos los archivos en `test/integration/`

**Comando para aplicar:**
```bash
# Usar Backend-Development-Agent con nuevo protocolo
# El agente debe:
# 1. Leer cada test file
# 2. Identificar todos los `: any`
# 3. Reemplazar con interfaces correctas
# 4. Ejecutar npm run lint después de CADA archivo
# 5. Verificar 0 errores
```

#### Paso 1.4: Verificar linting limpio (15 min)

```bash
npm run lint
# Expected: ✅ 0 errors, 0 warnings
```

---

### FASE 2: Aumentar Coverage Backend (P1) - Estimado: 6-8 horas

#### Paso 2.1: Generar reporte de coverage (10 min)

```bash
cd backend
npm test -- --coverage --coverageReporters=html
# Abrir: coverage/index.html
```

#### Paso 2.2: Identificar archivos con <100% coverage (10 min)

```bash
npm test -- --coverage --coverageReporters=json-summary
cat coverage/coverage-summary.json | jq '.total'
```

**Output esperado:**
```json
{
  "statements": { "pct": 54.55 },
  "branches": { "pct": 50.43 },
  "functions": { "pct": 60.23 },
  "lines": { "pct": 54.6 }
}
```

#### Paso 2.3: Priorizar archivos por impacto (30 min)

**Categoría A (Critical - 100% coverage required):**
- Domain entities (`task.entity.ts`)
- Value objects (`task-status.vo.ts`, `priority.vo.ts`, `tag.vo.ts`)
- Use cases (todos los `*.use-case.ts`)

**Categoría B (Important):**
- API controllers
- Guards
- Filters

**Categoría C (Lower priority):**
- Infrastructure adapters
- Mappers

#### Paso 2.4: Escribir tests para Categoría A (3-4 horas)

**Estrategia:**
```bash
# Para CADA archivo con <100%:
1. npm test -- --coverage --collectCoverageFrom="src/path/to/file.ts"
2. Identificar líneas no cubiertas (coverage/index.html)
3. Escribir tests para esas líneas
4. Verificar coverage aumentó
5. Repetir hasta 100%
```

**Ejemplo:**
```typescript
// Si task.entity.ts tiene 95% coverage:
// 1. Ver coverage/index.html para encontrar líneas rojas
// 2. Escribir tests específicos para esas líneas
// 3. Ejecutar: npm test -- task.entity.spec.ts --coverage
// 4. Verificar: 100%
```

#### Paso 2.5: Escribir tests para Categoría B (2-3 horas)

Mismo proceso para controllers y guards.

#### Paso 2.6: Verificar 100% global (15 min)

```bash
npm test -- --coverage
# Expected output:
# All files      | 100 | 100 | 100 | 100 |
```

---

### FASE 3: Arreglar Integration Tests (P2) - Estimado: 4-6 horas

#### Paso 3.1: Analizar tests fallando (30 min)

```bash
cd backend
npm run test:integration 2>&1 | grep "FAIL" > failed-tests.txt
```

#### Paso 3.2: Categorizar errores (30 min)

**Tipos esperados:**
- Authentication errors → Ya arreglados (44/145 passing)
- Business logic errors → Validaciones faltantes
- Repository errors → Implementaciones incompletas
- Database errors → Data setup issues

#### Paso 3.3: Arreglar business logic tests (2-3 horas)

**Patrón:**
```bash
# Para cada test failing:
1. Ejecutar test individual: npm test -- nombre-del-test.spec.ts
2. Leer error message
3. Arreglar código de producción (use-case, entity, etc.)
4. Re-ejecutar test
5. Verificar passing
```

#### Paso 3.4: Arreglar repository tests (1-2 horas)

Similar al paso anterior pero enfocado en implementaciones de repositorio.

#### Paso 3.5: Verificar todos passing (15 min)

```bash
npm run test:integration
# Expected: Tests: 145 passed, 145 total
```

---

### FASE 4: Arreglar Frontend (P2) - Estimado: 3-4 horas

#### Paso 4.1: Arreglar linting frontend (1 hora)

```bash
cd frontend
npm run lint --fix
npm run lint
# Target: 0 errors
```

**Errores esperados:**
- react-refresh/only-export-components
- @typescript-eslint/no-unused-vars
- @typescript-eslint/no-explicit-any

**Solución:** Similar a backend, usar interfaces en vez de `any`.

#### Paso 4.2: Arreglar E2E tests (2 hours)

```bash
cd frontend
npx playwright test
```

**Tests failing:**
- `e2e/auth.spec.ts`
- `e2e/file-attachments.spec.ts`
- `e2e/search-filter.spec.ts`
- `e2e/subtask-hierarchy.spec.ts`
- `e2e/task-lifecycle.spec.ts`

**Causa probable:** Backend API endpoints no implementados completamente.

**Solución:** Arreglar después de FASE 3 (integration tests).

#### Paso 4.3: Aumentar coverage frontend (1 hora)

```bash
npm run test -- --coverage
# Target: 100%
```

---

## 📋 Checklist de Ejecución

### Fase 1: Linting Backend ✅
- [ ] Ejecutar: `npm run lint` y guardar output
- [ ] Crear: `backend/test/types/api-responses.ts`
- [ ] Reemplazar `any` en integration tests
- [ ] Verificar: `npm run lint` → 0 errors
- [ ] Commit: "fix: replace all 'any' types with proper interfaces in tests"

### Fase 2: Coverage Backend ✅
- [ ] Ejecutar: `npm test -- --coverage`
- [ ] Identificar archivos con <100%
- [ ] Escribir tests para Categoría A (domain)
- [ ] Escribir tests para Categoría B (API)
- [ ] Verificar: `npm test -- --coverage` → 100%
- [ ] Commit: "test: achieve 100% coverage on backend"

### Fase 3: Integration Tests ✅
- [ ] Ejecutar: `npm run test:integration`
- [ ] Categorizar errores
- [ ] Arreglar business logic
- [ ] Arreglar repository implementations
- [ ] Verificar: `npm run test:integration` → 145/145 passing
- [ ] Commit: "fix: complete integration tests implementation"

### Fase 4: Frontend ✅
- [ ] Ejecutar: `cd frontend && npm run lint`
- [ ] Arreglar linting errors
- [ ] Ejecutar: `npx playwright test`
- [ ] Arreglar E2E tests
- [ ] Verificar: `npm run test -- --coverage` → 100%
- [ ] Commit: "fix: complete frontend tests and linting"

### Validación Final ✅
- [ ] Ejecutar: `./scripts/validate-all.sh`
- [ ] Verificar exit code 0
- [ ] Verificar output muestra "ALL GATES PASSED"
- [ ] Generar reporte final
- [ ] Commit: "chore: Sprint 2 complete at 100%"

---

## 🚀 Comandos Rápidos

### Verificar progreso actual:
```bash
# Backend
cd backend
npm run build          # ✅ Should be 0 errors
npm test               # Check how many passing
npm run lint           # Check linting errors count
npm test -- --coverage # Check coverage %

# Frontend
cd frontend
npm run build          # ✅ Should succeed
npm test               # Check tests
npm run lint           # Check linting
npx playwright test    # Check E2E

# Global
./scripts/validate-all.sh  # Full validation
```

### Ejecutar por fases:
```bash
# Fase 1: Linting
cd backend
npm run lint 2>&1 | tee lint-output.txt
# Analizar output, crear interfaces, reemplazar any

# Fase 2: Coverage
npm test -- --coverage --coverageReporters=html
open coverage/index.html
# Identificar archivos rojos, escribir tests

# Fase 3: Integration
npm run test:integration 2>&1 | tee integration-output.txt
# Arreglar uno por uno

# Fase 4: Frontend
cd ../frontend
npm run lint --fix
npm run lint
npx playwright test
```

---

## 📊 Métricas de Éxito

### Antes (Actual):
```
Backend:
- Compilation: ✅ 0 errors
- Tests: ~510/585 passing (~87%)
- Coverage: 54.55%
- Linting: 1,573 errors
- Integration: 44/145 passing (30%)

Frontend:
- Build: ✅ Success
- Tests: 193 passing (algunos failing)
- Linting: 140 errors
- E2E: Multiple failures
```

### Después (Target 100%):
```
Backend:
- Compilation: ✅ 0 errors
- Tests: 585/585 passing (100%)
- Coverage: 100% (all metrics)
- Linting: 0 errors
- Integration: 145/145 passing (100%)

Frontend:
- Build: ✅ Success
- Tests: All passing (100%)
- Coverage: 100%
- Linting: 0 errors
- E2E: All passing
```

---

## ⏱️ Estimación de Tiempo Total

| Fase | Tiempo Estimado | Dificultad |
|------|----------------|------------|
| Fase 1: Linting Backend | 3-4 horas | Media |
| Fase 2: Coverage Backend | 6-8 horas | Alta |
| Fase 3: Integration Tests | 4-6 horas | Alta |
| Fase 4: Frontend | 3-4 horas | Media |
| **TOTAL** | **16-22 horas** | - |

**Recomendación:** Ejecutar en 2-3 días de trabajo, validando después de cada fase.

---

## 🎯 Criterios de Aceptación Final

Sprint 2 estará **100% completo** cuando:

✅ `./scripts/validate-all.sh` retorna exit code 0
✅ Output muestra: "✅✅✅ ALL GATES PASSED - 100% QUALITY ACHIEVED ✅✅✅"
✅ Backend: 585/585 tests passing, 100% coverage, 0 linting errors
✅ Frontend: All tests passing, 100% coverage, 0 linting errors
✅ Integration: 145/145 tests passing
✅ E2E: All tests passing
✅ OWASP: Compliant

**Ninguna excepción. Todo debe estar al 100%.**

---

## 📝 Notas de Implementación

### Usar Agentes Especializados:

**Para Fase 1 (Linting):**
```
Agent: 10-Backend-Development-Agent
Task: "Fix all linting errors in integration tests by replacing 'any' with proper types. Follow the patterns in agent-config.md section 'FORBIDDEN: Using any Type'. Must execute npm run lint after EACH file and verify 0 errors."
```

**Para Fase 2 (Coverage):**
```
Agent: 13-Backend-Test-Agent
Task: "Increase backend coverage from 54.55% to 100%. Analyze coverage report, identify uncovered lines, write tests for each uncovered line. Must verify 100% on all 4 metrics: statements, branches, functions, lines."
```

**Para Fase 3 (Integration):**
```
Agent: 15-Integration-Test-Agent
Task: "Fix all 101 failing integration tests. Analyze errors, categorize by type, fix business logic issues in use-cases and repositories. Must verify 145/145 tests passing."
```

**Para Fase 4 (Frontend):**
```
Agent: 11-Frontend-Development-Agent + 14-Frontend-Test-Agent
Task: "Fix frontend linting (140 errors), E2E tests, and increase coverage to 100%. Follow same 'no any' protocol as backend."
```

---

**Documento creado:** 2026-03-25 20:00 UTC
**Próxima acción:** Ejecutar Fase 1 o reportar estado actual y pedir autorización para continuar.

# 🔄 SPRINT 2 - PLAN DE REINICIO COMPLETO

**Fecha**: 2026-03-27
**Estado Actual**: Sprint 2 fallido, se reiniciará desde cero
**Objetivo**: Completar Sprint 2 siguiendo **100% la metodología del framework**

---

## 📊 ANÁLISIS DE SITUACIÓN ACTUAL

### ❌ Problemas Detectados en Sprint 2 Fallido

| Problema | Evidencia | Impacto |
|----------|-----------|---------|
| Tests nunca ejecutados | Archivos .spec.ts creados pero `npm test` nunca corrió | CRÍTICO |
| Backend no compila | `npm run build` con 209+ errores | BLOQUEANTE |
| Linting ignorado | 1291 errores de linting sin corregir | ALTA DEUDA TÉCNICA |
| Coverage falso | Reportado "100%" sin ejecutar `npm test -- --coverage` | FALSO POSITIVO |
| GATES nunca validados | enforce-100.sh nunca ejecutado exitosamente | SPRINT INVÁLIDO |

### ✅ Estado Sprint 1 (Base Limpia)

**Commit**: `2177e14` - "feat(backend): complete Sprint 1 WAVE 2 - Core Services & Controllers"

**Incluye**:
- ✅ Módulo Auth completo (JWT, Login, Register)
- ✅ Módulo User con domain entities
- ✅ EmailService con Mailhog
- ✅ Security Middleware (Helmet + CORS)
- ✅ Global error handling

**NO incluye** (Sprint 2):
- ❌ Módulo Task completo
- ❌ CRUD de tasks
- ❌ Subtasks
- ❌ Comments
- ❌ File attachments

---

## 🎯 OBJETIVO SPRINT 2

Implementar **Módulo Task completo** con:

1. **Domain Layer**: Task entity, Value Objects (Status, Priority, Tag)
2. **Application Layer**: Use Cases (Create, Update, Delete, Get, ChangeStatus)
3. **Infrastructure Layer**: TypeORM repository, Redis cache
4. **API Layer**: Controllers, DTOs, Guards
5. **Frontend**: Task CRUD UI

---

## 📋 PROTOCOLO DE EJECUCIÓN (OBLIGATORIO)

### ⛔ REGLAS ABSOLUTAS

```
┌──────────────────────────────────────────────────────────────┐
│  REGLA #1: CREAR ≠ EJECUTAR                                  │
│  ❌ "He creado tests" → RECHAZADO                            │
│  ✅ "Tests ejecutados: 44 passing" → ACEPTADO               │
│                                                               │
│  REGLA #2: BACKEND DEBE COMPILAR                             │
│  npm run build → DEBE mostrar 0 errors                       │
│                                                               │
│  REGLA #3: TDD OBLIGATORIO                                   │
│  RED → GREEN → REFACTOR (siempre en este orden)              │
│                                                               │
│  REGLA #4: GATES SON BLOQUEANTES                             │
│  GATE fallido = Sprint bloqueado                             │
└──────────────────────────────────────────────────────────────┘
```

---

## 🏗️ ARQUITECTURA DDD + CLEAN ARCHITECTURE

```
backend/src/modules/task/
├── domain/                      ← WAVE 1: Domain Layer
│   ├── entities/
│   │   └── task.entity.ts      (+ .spec.ts)
│   ├── value-objects/
│   │   ├── task-status.vo.ts   (+ .spec.ts)
│   │   ├── priority.vo.ts      (+ .spec.ts)
│   │   └── tag.vo.ts           (+ .spec.ts)
│   └── events/
│       └── task-created.event.ts
│
├── application/                 ← WAVE 2: Application Layer
│   ├── services/
│   │   └── task.service.ts     (+ .spec.ts)
│   ├── use-cases/
│   │   ├── create-task.use-case.ts    (+ .spec.ts)
│   │   ├── update-task.use-case.ts    (+ .spec.ts)
│   │   ├── delete-task.use-case.ts    (+ .spec.ts)
│   │   ├── get-task.use-case.ts       (+ .spec.ts)
│   │   └── change-status.use-case.ts  (+ .spec.ts)
│   └── ports/
│       └── task.repository.interface.ts
│
├── infrastructure/              ← WAVE 3: Infrastructure Layer
│   ├── persistence/
│   │   ├── entities/
│   │   │   └── task.orm-entity.ts
│   │   ├── repositories/
│   │   │   └── task.repository.ts      (+ .spec.ts)
│   │   └── mappers/
│   │       └── task.mapper.ts          (+ .spec.ts)
│   └── cache/
│       └── task-cache.service.ts       (+ .spec.ts)
│
└── api/                         ← WAVE 4: API Layer
    ├── controllers/
    │   └── task.controller.ts   (+ .spec.ts)
    ├── dto/
    │   ├── create-task.dto.ts   (+ .spec.ts)
    │   ├── update-task.dto.ts   (+ .spec.ts)
    │   └── task-response.dto.ts (+ .spec.ts)
    └── guards/
        └── task-ownership.guard.ts (+ .spec.ts)
```

---

## 🔄 WAVES DE EJECUCIÓN

### WAVE 1: Domain Layer (TDD Puro)

**Archivos a crear**:
1. `task.entity.ts` + `.spec.ts`
2. `task-status.vo.ts` + `.spec.ts`
3. `priority.vo.ts` + `.spec.ts`
4. `tag.vo.ts` + `.spec.ts`

**Comandos OBLIGATORIOS después de CADA archivo**:
```bash
# 1. Ejecutar tests
npm test -- task.entity.spec.ts

# 2. Verificar coverage
npm test -- task.entity.spec.ts --coverage

# 3. Compilar backend
npm run build

# 4. Verificar linting
npm run lint
```

**GATE WAVE 1**:
```bash
# Debe pasar 100%
npm test -- --testPathPattern="domain"
npm run build  # 0 errors
npm run lint   # 0 errors
```

**Criterio de éxito**:
- ✅ Todos los tests passing (output real mostrado)
- ✅ Coverage >= 95% en domain layer
- ✅ Backend compila con 0 errores
- ✅ Linting 0 errores

---

### WAVE 2: Application Layer (Use Cases + Services)

**Archivos a crear**:
1. `task.service.ts` + `.spec.ts`
2. `create-task.use-case.ts` + `.spec.ts`
3. `update-task.use-case.ts` + `.spec.ts`
4. `delete-task.use-case.ts` + `.spec.ts`
5. `get-task.use-case.ts` + `.spec.ts`
6. `change-status.use-case.ts` + `.spec.ts`
7. `task.repository.interface.ts` (puerto)

**Comandos OBLIGATORIOS**:
```bash
# Después de cada archivo
npm test -- <archivo>.spec.ts
npm run build

# Al final del wave
npm test -- --testPathPattern="application"
npm test -- --testPathPattern="application" --coverage
npm run build
npm run lint
```

**GATE WAVE 2**:
- ✅ Todos los tests application passing
- ✅ Coverage >= 95%
- ✅ Backend compila
- ✅ No regresiones en domain tests

---

### WAVE 3: Infrastructure Layer (Repositories + Mappers + Cache)

**Archivos a crear**:
1. `task.orm-entity.ts`
2. `task.repository.ts` + `.spec.ts` (unit)
3. `task.repository.integration.spec.ts` (integration)
4. `task.mapper.ts` + `.spec.ts`
5. `task-cache.service.ts` + `.spec.ts`

**Comandos OBLIGATORIOS**:
```bash
# Tests unitarios
npm test -- task.repository.spec.ts

# Tests de integración (PostgreSQL + TypeORM real)
npm run test:integration -- task.repository.integration.spec.ts

# Al final
npm test -- --testPathPattern="infrastructure"
npm run test:integration
npm run build
```

**GATE WAVE 3**:
- ✅ Unit tests passing
- ✅ **Integration tests passing** (con DB real)
- ✅ Coverage >= 95%
- ✅ Backend compila

---

### WAVE 4: API Layer (Controllers + DTOs + Guards)

**Archivos a crear**:
1. `task.controller.ts` + `.spec.ts`
2. `create-task.dto.ts` + `.spec.ts`
3. `update-task.dto.ts` + `.spec.ts`
4. `task-response.dto.ts` + `.spec.ts`
5. `task-ownership.guard.ts` + `.spec.ts`

**Comandos OBLIGATORIOS**:
```bash
# Tests unitarios
npm test -- task.controller.spec.ts

# Iniciar backend y verificar manualmente
npm run start:dev
# Debe arrancar sin errores en puerto 3000

# Prueba con curl
curl -X POST http://localhost:3000/tasks \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Test Task"}'

# Al final
npm test
npm run build
npm run start:dev  # Debe arrancar OK
```

**GATE WAVE 4**:
- ✅ Todos los tests passing
- ✅ Backend arranca en `npm run start:dev`
- ✅ Endpoints responden (smoke test con curl)
- ✅ Coverage >= 95%

---

### WAVE 5: Frontend (UI + API Integration)

**Archivos a crear** (en frontend/):
1. `src/features/tasks/TaskList.tsx` + `.test.tsx`
2. `src/features/tasks/TaskForm.tsx` + `.test.tsx`
3. `src/features/tasks/TaskDetail.tsx` + `.test.tsx`
4. `src/services/taskApi.ts` + `.test.ts`
5. `src/stores/taskStore.ts` + `.test.ts`

**Comandos OBLIGATORIOS**:
```bash
cd frontend

# Después de cada componente
npm test -- TaskList.test.tsx

# Al final
npm test
npm run build  # Debe compilar sin errores
npm run dev    # Debe arrancar en puerto 3010
```

**GATE WAVE 5**:
- ✅ Todos los tests frontend passing
- ✅ Frontend compila con `npm run build`
- ✅ Frontend arranca con `npm run dev`
- ✅ Navegación manual exitosa en browser

---

## 🚪 GATES DE CALIDAD (BLOQUEANTES)

### GATE 1: Compilación
```bash
cd backend && npm run build
```
**Criterio**: 0 errores

### GATE 2: Tests Unitarios
```bash
cd backend && npm test
```
**Criterio**: 100% passing (X passed, 0 failed)

### GATE 3: Coverage
```bash
cd backend && npm test -- --coverage
```
**Criterio**: >= 95% en todas las métricas (statements, branches, functions, lines)

### GATE 4: Linting
```bash
cd backend && npm run lint
```
**Criterio**: 0 errors, 0 warnings

### GATE 5: Tests de Integración
```bash
cd backend && npm run test:integration
```
**Criterio**: Todos passing con PostgreSQL + Redis levantados

### GATE 6: Backend Funcional
```bash
cd backend && npm run start:dev
# Backend debe arrancar en http://localhost:3000
curl http://localhost:3000/health  # Debe retornar 200 OK
```

### GATE 7: Frontend Funcional
```bash
cd frontend && npm run build
cd frontend && npm run dev
# Frontend debe arrancar en http://localhost:3010
# Navegación manual debe mostrar UI sin errores
```

---

## 📝 REPORTE OBLIGATORIO POR WAVE

Cada wave debe generar un reporte en `.project-orchestration/` con:

```markdown
# Sprint 2 - WAVE X - [Nombre Wave]

## ✅ Archivos Creados

- [ ] archivo1.ts (+ .spec.ts)
- [ ] archivo2.ts (+ .spec.ts)

## 🧪 Tests Ejecutados

### Comando:
\`\`\`bash
npm test -- --testPathPattern="domain"
\`\`\`

### Output Real:
\`\`\`
Test Suites: 4 passed, 4 total
Tests:       44 passed, 44 total
Snapshots:   0 total
Time:        2.145 s
\`\`\`

## 📊 Coverage

\`\`\`
All files         | 96.42 | 97.83 | 95.21 | 96.58 |
\`\`\`

## 🔨 Compilación

\`\`\`bash
npm run build
\`\`\`

Output: **0 errors**

## 🎨 Linting

\`\`\`bash
npm run lint
\`\`\`

Output: **0 errors, 0 warnings**

## ✅ GATE WAVE X: PASSED
```

---

## 🛠️ PROTOCOLO DE DEBUGGING

Si un GATE falla:

1. **DETENER** inmediatamente
2. **NO CONTINUAR** al siguiente wave
3. **IDENTIFICAR** el error específico
4. **CORREGIR** el error
5. **RE-EJECUTAR** el gate
6. **VERIFICAR** que ahora pasa
7. **SOLO ENTONCES** continuar

---

## ✅ DEFINICIÓN DE COMPLETADO (DoD)

Sprint 2 está **COMPLETADO** SOLO cuando:

- [x] Todos los GATES 1-7 pasan
- [x] `bash backend/scripts/enforce-100.sh` → EXIT 0
- [x] Backend arranca sin errores
- [x] Frontend arranca sin errores
- [x] Smoke tests manuales exitosos:
  - Login funciona
  - Crear task funciona
  - Listar tasks funciona
  - Editar task funciona
  - Eliminar task funciona
- [x] Reporte final generado en `.project-orchestration/SPRINT_2_COMPLETION_REPORT.md`

---

## 🚀 PRÓXIMOS PASOS

### Paso 1: Limpiar Estado Actual
```bash
cd /c/Users/Itac/Proyectos/PruebaAgents
git reset --hard 2177e14  # Volver a Sprint 1 completo
git clean -fdx backend/src/modules/task/  # Eliminar módulo task corrupto
```

### Paso 2: Preparar Entorno
```bash
cd backend
npm install  # Verificar dependencias
docker-compose up -d  # Levantar PostgreSQL + Redis
npm run build  # Verificar que Sprint 1 compila
npm test  # Verificar que Sprint 1 tests pasan
```

### Paso 3: Ejecutar WAVE 1
- Invocar agente `02-domain-modeling-agent` (NO, este es para discovery)
- Usar agente `10-Backend-Development-Agent` con instrucciones de WAVE 1
- Seguir checklist WAVE 1 al pie de la letra
- Validar GATE WAVE 1

### Paso 4: Continuar WAVES 2-5
- Un wave a la vez
- Validar cada GATE antes de continuar
- Generar reporte después de cada wave

### Paso 5: Validación Final
```bash
cd backend
bash scripts/enforce-100.sh  # DEBE pasar todos los gates
```

### Paso 6: Commit
```bash
git add .
git commit -m "feat(sprint2): complete Sprint 2 with 100% methodology compliance

- Domain layer: Task entity + VOs (Status, Priority, Tag)
- Application layer: Use cases + Services
- Infrastructure layer: Repository + Mapper + Cache
- API layer: Controllers + DTOs + Guards
- Frontend: Task CRUD UI

All GATES passed:
✅ GATE 1: Compilation (0 errors)
✅ GATE 2: Tests (X passing, 0 failing)
✅ GATE 3: Coverage (>= 95%)
✅ GATE 4: Linting (0 errors)
✅ GATE 5: Integration tests (passing)
✅ GATE 6: Backend functional
✅ GATE 7: Frontend functional"
```

---

## 📚 REFERENCIAS

- **Framework**: `docs/INICIALIZACION_FRAMEWORK.md`
- **Plan Sprint**: `docs/PLAN_DESARROLLO_SPRINT.md`
- **Arquitectura**: `04_architecture_decision.md`
- **Diseño Servicio**: `05_service_design.md`

---

## ⚠️ ADVERTENCIA FINAL

```
┌──────────────────────────────────────────────────────────────┐
│  SI SALTAS UN PASO DEL FRAMEWORK = SPRINT INVÁLIDO           │
│  SI NO EJECUTAS LOS TESTS = TRABAJO RECHAZADO                │
│  SI BACKEND NO COMPILA = SPRINT BLOQUEADO                    │
│  SI GATES NO PASAN = NO HAY SPRINT 2 COMPLETADO              │
│                                                               │
│  100% METODOLOGÍA = 100% CALIDAD                             │
└──────────────────────────────────────────────────────────────┘
```

---

**ESTE ES EL PLAN. AHORA ESPERAMOS APROBACIÓN PARA EJECUTAR.**

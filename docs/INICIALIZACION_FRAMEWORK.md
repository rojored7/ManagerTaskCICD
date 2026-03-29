# 🚨 INICIALIZACIÓN FRAMEWORK - PROTOCOLO OBLIGATORIO PARA TODOS LOS AGENTES

## ⛔ LEE ESTE ARCHIVO COMPLETAMENTE ANTES DE EJECUTAR CUALQUIER TAREA

> **ADVERTENCIA CRÍTICA**: Este documento contiene los protocolos OBLIGATORIOS que TODOS los agentes DEBEN seguir. El incumplimiento de estos protocolos resultará en trabajo rechazado y bloqueo del sprint.

---

## 📋 ÍNDICE

1. [⛔ REGLAS ABSOLUTAS](#-reglas-absolutas)
2. [✅ CHECKLIST PRE-EJECUCIÓN](#-checklist-pre-ejecución)
3. [🚨 COMANDOS MANDATORIOS POR WAVE](#-comandos-mandatorios-por-wave)
4. [📊 GATES DE VERIFICACIÓN](#-gates-de-verificación)
5. [📋 FORMATO DE REPORTE OBLIGATORIO](#-formato-de-reporte-obligatorio)
6. [🐛 PROTOCOLO DE DEBUGGING](#-protocolo-de-debugging)
7. [⚠️ CONSECUENCIAS DE INCUMPLIMIENTO](#️-consecuencias-de-incumplimiento)
8. [📚 EJEMPLOS DE REPORTES CORRECTOS](#-ejemplos-de-reportes-correctos)

---

## ⛔ REGLAS ABSOLUTAS

### REGLA #1: CREAR ≠ EJECUTAR

```
┌────────────────────────────────────────────────────────────────┐
│  ❌ INCORRECTO: Crear archivos .spec.ts y reportar "completado"│
│  ✅ CORRECTO: Crear archivos .spec.ts Y EJECUTARLOS            │
│                                                                 │
│  ❌ INCORRECTO: "He creado los tests"                          │
│  ✅ CORRECTO: "Tests ejecutados: 44 passing, 93.41% coverage"  │
│                                                                 │
│  NO SE ACEPTA "tests creados" como evidencia de éxito.         │
│  SOLO SE ACEPTA "tests EJECUTADOS y PASANDO" como evidencia.   │
└────────────────────────────────────────────────────────────────┘
```

**Ejemplo de Sprint 2 (INCORRECTO)**:
- Agente reportó: "Task entity created with tests"
- Backend tenía 209 errores de compilación
- Agente nunca ejecutó `npm run build`
- Sprint BLOQUEADO

### REGLA #2: BACKEND DEBE COMPILAR CON 0 ERRORES

```bash
# ESTE COMANDO ES OBLIGATORIO DESPUÉS DE CADA WAVE
npm run build

# SI FALLA, NO PUEDES CONTINUAR
# NO puedes pasar al siguiente wave
# NO puedes reportar "completado"
# DEBES arreglar TODOS los errores primero
```

**Razón**: Un backend que no compila NO puede ejecutarse. Si no puede ejecutarse, TODO el trabajo posterior es inútil.

### REGLA #3: TDD ES OBLIGATORIO

```
RED → GREEN → REFACTOR

1. ❌ RED: Escribe el test PRIMERO, debe FALLAR
2. ✅ GREEN: Implementa el código mínimo para que PASE
3. 🔄 REFACTOR: Mejora el código sin romper los tests

NUNCA escribas código sin test primero.
NUNCA reportes test "pasando" sin haberlos ejecutado.
```

### REGLA #4: METODOLOGÍA DDD + CLEAN ARCHITECTURE

**Capas obligatorias (de adentro hacia afuera)**:

```
┌─────────────────────────────────────┐
│  1. DOMAIN (Core Business Logic)   │  ← Entities, VOs, Business Rules
│     ↓                               │
│  2. APPLICATION (Use Cases)        │  ← Services, DTOs, Ports
│     ↓                               │
│  3. INFRASTRUCTURE (Adapters)      │  ← Repositories, DB, External APIs
│     ↓                               │
│  4. API (Controllers)              │  ← HTTP Endpoints, Validators
└─────────────────────────────────────┘

DEPENDENCIAS SOLO HACIA ADENTRO
Domain NO depende de nada
Application depende solo de Domain
Infrastructure depende de Application y Domain
API depende de todas las anteriores
```

### REGLA #5: GATES SON BLOQUEANTES

Un **GATE** es un checkpoint que DEBE pasar antes de continuar.

```
GATE FALLIDO = SPRINT BLOQUEADO

Si un GATE falla:
1. DETENTE inmediatamente
2. NO continues al siguiente wave
3. REPORTA el error con contexto completo
4. ARREGLA el problema
5. VERIFICA que el GATE ahora pasa
6. SOLO entonces continúa
```

---

## ✅ CHECKLIST PRE-EJECUCIÓN

Antes de empezar CUALQUIER tarea, verifica:

### 1. ✅ He leído completamente este archivo (INICIALIZACION_FRAMEWORK.md)

### 2. ✅ He leído el archivo CLAUDE.md del sprint actual
```bash
# Ejemplo para Sprint 2
cat 09_sprint_plan/sprint_02/CLAUDE.md
```

### 3. ✅ He verificado que la infraestructura está UP
```bash
# PostgreSQL debe estar corriendo
docker ps | grep postgres

# Redis debe estar corriendo
docker ps | grep redis

# Si alguno NO está corriendo, DETENTE y levanta la infraestructura
docker-compose up -d
```

### 4. ✅ Entiendo la metodología DDD + TDD
- Domain-Driven Design: Business logic en el dominio
- Test-Driven Development: Test primero, código después
- Clean Architecture: Dependencias hacia adentro

### 5. ✅ Conozco los GATES del sprint actual
Revisa `docs/PLAN_DESARROLLO_SPRINT.md` sección de GATES.

### 6. ✅ Tengo claridad sobre qué wave voy a ejecutar
- Wave 1: Domain Layer
- Wave 2: Application Layer
- Wave 3: API Layer
- Wave 4: Frontend
- Wave 5: Testing (Integration + E2E)

---

## 🚨 COMANDOS MANDATORIOS POR WAVE

### WAVE 1: DOMAIN LAYER

**Objetivo**: Implementar entidades, value objects, y reglas de negocio.

**Comandos OBLIGATORIOS**:

```bash
# 1. Ejecutar tests del dominio (DEBE pasar 100%)
npm test -- --testPathPattern="domain"

# 2. Ver coverage (DEBE ser > 80%)
npm test -- --testPathPattern="domain" --coverage

# 3. ⚠️ CRÍTICO: Compilar backend (DEBE ser 0 errores)
npm run build

# 4. Verificar que no hay errores de linting
npm run lint
```

**Output REQUERIDO en tu reporte**:
- Número de tests ejecutados y pasando
- Porcentaje de coverage por archivo
- Output completo de `npm run build` (mostrando 0 errores)
- Cualquier warning o error encontrado

**GATE 1.1**: ✅ Domain tests passing (100%)
**GATE 1.2**: ✅ Coverage > 80%
**GATE 1.3**: ✅ Backend compiles with 0 errors

### WAVE 2: APPLICATION LAYER

**Objetivo**: Implementar servicios, use cases, y DTOs.

**Comandos OBLIGATORIOS**:

```bash
# 1. Ejecutar tests de application (DEBE pasar 100%)
npm test -- --testPathPattern="application"

# 2. Ver coverage (DEBE ser > 80%)
npm test -- --testPathPattern="application" --coverage

# 3. ⚠️ CRÍTICO: Compilar backend (DEBE ser 0 errores)
npm run build

# 4. Ejecutar TODOS los tests hasta ahora (domain + application)
npm test

# 5. Verificar que no hay errores de linting
npm run lint
```

**Output REQUERIDO en tu reporte**:
- Número de tests ejecutados y pasando (application + domain)
- Porcentaje de coverage total
- Output completo de `npm run build`
- Verificación de que servicios se pueden instanciar

**GATE 2.1**: ✅ Application tests passing (100%)
**GATE 2.2**: ✅ Domain tests SIGUEN passing (no regresiones)
**GATE 2.3**: ✅ Coverage > 80%
**GATE 2.4**: ✅ Backend compiles with 0 errors

### WAVE 3: API LAYER

**Objetivo**: Implementar controllers, endpoints REST, validaciones.

**Comandos OBLIGATORIOS**:

```bash
# 1. Ejecutar tests de API (DEBE pasar 100%)
npm test -- --testPathPattern="api"

# 2. Ver coverage (DEBE ser > 80%)
npm test -- --testPathPattern="api" --coverage

# 3. ⚠️ CRÍTICO: Compilar backend (DEBE ser 0 errores)
npm run build

# 4. Ejecutar TODOS los tests (domain + application + api)
npm test

# 5. ⚠️ CRÍTICO: Levantar el backend (DEBE arrancar sin errores)
npm run start:dev

# 6. Ejecutar smoke tests (verificar endpoints responden)
curl http://localhost:3000/health
curl http://localhost:3000/api/tasks -H "Authorization: Bearer <token>"

# 7. Revisar logs (NO debe haber errores)
# Backend debe mostrar: "Application is running on: http://localhost:3000"
```

**Output REQUERIDO en tu reporte**:
- Número de tests ejecutados y pasando (api + application + domain)
- Porcentaje de coverage total
- Output completo de `npm run build`
- Output de `npm run start:dev` mostrando backend arrancó correctamente
- Resultado de smoke tests (curl commands)
- Captura de logs mostrando backend corriendo

**GATE 3.1**: ✅ API tests passing (100%)
**GATE 3.2**: ✅ Domain + Application tests SIGUEN passing
**GATE 3.3**: ✅ Backend compiles with 0 errors
**GATE 3.4**: ✅ Backend ARRANCA sin errores (CRÍTICO)
**GATE 3.5**: ✅ Smoke tests pasan

### WAVE 4: FRONTEND

**Objetivo**: Implementar componentes React, páginas, integración con API.

**Comandos OBLIGATORIOS**:

```bash
# 1. Compilar frontend (DEBE ser 0 errores)
cd frontend
npm run build

# 2. Ejecutar tests de frontend
npm run test

# 3. Ejecutar linting
npm run lint

# 4. ⚠️ CRÍTICO: Levantar frontend en dev (DEBE arrancar)
npm run dev

# 5. Verificar en navegador (localhost:5173)
# - Verifica que la app carga sin errores en consola
# - Verifica que puedes navegar entre páginas
# - Verifica que los componentes se renderizan correctamente
```

**Output REQUERIDO en tu reporte**:
- Output completo de `npm run build`
- Número de tests ejecutados y pasando
- Output de `npm run dev` mostrando frontend corriendo
- Screenshot de la aplicación funcionando en navegador
- Screenshot de consola de navegador (0 errores)

**GATE 4.1**: ✅ Frontend compiles with 0 errors
**GATE 4.2**: ✅ Frontend tests passing
**GATE 4.3**: ✅ Frontend ARRANCA sin errores
**GATE 4.4**: ✅ App se visualiza correctamente en navegador
**GATE 4.5**: ✅ Consola de navegador sin errores

### WAVE 5: TESTING (Integration + E2E)

**Objetivo**: Validar integración completa del sistema end-to-end.

**Comandos OBLIGATORIOS**:

```bash
# 1. ⚠️ CRÍTICO: Backend y Frontend deben estar corriendo
# Terminal 1:
cd backend && npm run start:dev

# Terminal 2:
cd frontend && npm run dev

# 2. Ejecutar integration tests (backend)
cd backend
npm run test:integration

# 3. Ejecutar E2E tests (full system)
cd ..
npm run test:e2e

# 4. Verificar coverage total
npm run test:coverage

# 5. Ejecutar smoke tests completos
./scripts/smoke-tests.sh
```

**Output REQUERIDO en tu reporte**:
- Output de integration tests (todos pasando)
- Output de E2E tests (todos pasando)
- Coverage report final (backend + frontend)
- Resultado de smoke tests
- Evidencia de que backend y frontend están corriendo
- Screenshots de flujos E2E funcionando

**GATE 5.1**: ✅ Integration tests passing (100%)
**GATE 5.2**: ✅ E2E tests passing (100%)
**GATE 5.3**: ✅ Coverage total > 80%
**GATE 5.4**: ✅ Smoke tests passing (100%)
**GATE 5.5**: ✅ Sistema funciona end-to-end

---

## 📊 GATES DE VERIFICACIÓN

### ¿Qué es un GATE?

Un **GATE** es un punto de verificación BLOQUEANTE. Si un GATE falla, NO puedes continuar.

### GATES CRÍTICOS DEL FRAMEWORK

#### GATE GLOBAL 1: Backend Compila
```bash
npm run build
# DEBE mostrar: "Build succeeded" con 0 errors
```

**Si falla**:
1. DETENTE inmediatamente
2. Lee TODOS los errores de compilación
3. Arregla TODOS los errores (no solo el primero)
4. Vuelve a ejecutar `npm run build`
5. Repite hasta que compile con 0 errores

#### GATE GLOBAL 2: Tests Pasan
```bash
npm test
# DEBE mostrar: "X passing" sin ningún "failing"
```

**Si falla**:
1. DETENTE inmediatamente
2. Identifica qué test falló y por qué
3. Arregla el código o el test
4. Vuelve a ejecutar `npm test`
5. Repite hasta que TODOS los tests pasen

#### GATE GLOBAL 3: Backend Arranca
```bash
npm run start:dev
# DEBE mostrar: "Application is running on: http://localhost:3000"
```

**Si falla**:
1. DETENTE inmediatamente
2. Lee el error en los logs
3. Identifica qué módulo o servicio falló
4. Arregla el problema (usualmente dependencias o configuración)
5. Vuelve a ejecutar `npm run start:dev`
6. Repite hasta que arranque sin errores

#### GATE GLOBAL 4: Frontend Arranca
```bash
cd frontend && npm run dev
# DEBE mostrar: "Local: http://localhost:5173"
```

**Si falla**:
1. DETENTE inmediatamente
2. Lee el error en los logs
3. Arregla el problema
4. Vuelve a ejecutar `npm run dev`

#### GATE GLOBAL 5: Sistema End-to-End
```bash
# Backend corriendo en :3000
# Frontend corriendo en :5173
# Puedes hacer login y crear una tarea
```

**Si falla**:
1. DETENTE inmediatamente
2. Identifica en qué punto falla (login, API call, UI, etc.)
3. Arregla el problema
4. Verifica end-to-end nuevamente

---

## 🔒 HOOKS OBLIGATORIOS: ENFORCEMENT DE 100%

### ⚠️ REGLA ABSOLUTA: HOOKS NO SON OPCIONALES

**CADA wave, CADA agent, CADA tarea DEBE tener**:
1. **PRE-HOOK**: Valida ANTES de empezar
2. **POST-HOOK**: Valida DESPUÉS de terminar

**Si hook falla (exit 1) = Trabajo BLOQUEADO/RECHAZADO**

---

### 🚨 PRE-HOOK REQUIREMENTS

Un **PRE-HOOK** se ejecuta ANTES de empezar cualquier trabajo en un wave.

#### Propósito del Pre-Hook

```
┌─────────────────────────────────────────────────────────┐
│  PRE-HOOK = "¿Está el sistema listo para trabajar?"    │
│                                                          │
│  ✅ Valida que no hay regresiones                        │
│  ✅ Valida que la infraestructura está UP                │
│  ✅ Valida que todos los tests existentes pasan          │
│  ✅ Valida que el código actual compila                  │
│                                                          │
│  Si PRE-HOOK falla → NO puedes empezar el wave          │
└─────────────────────────────────────────────────────────┘
```

#### Pre-Hook Script (Backend)

**Ubicación**: `backend/scripts/pre-hook-wave-{N}.sh`

```bash
#!/bin/bash
# PRE-HOOK for Wave {N}
# This script MUST pass (exit 0) before starting the wave

set -e  # Exit on any error

echo "🔍 PRE-HOOK WAVE {N}: Validating system readiness..."

# 1. Verify infrastructure is UP
echo "📊 Checking infrastructure..."
docker ps | grep postgres || { echo "❌ PostgreSQL not running"; exit 1; }
docker ps | grep redis || { echo "❌ Redis not running"; exit 1; }

# 2. Verify backend compiles
echo "🏗️  Verifying compilation..."
npm run build || { echo "❌ Backend does not compile"; exit 1; }

# 3. Run ALL existing tests (no regressions)
echo "🧪 Running existing tests..."
npm test || { echo "❌ Tests failing - fix regressions first"; exit 1; }

# 4. Verify coverage threshold
echo "📊 Checking coverage..."
npm test -- --coverage --silent | grep "All files" | awk '{if ($2 < 80) exit 1}' || {
  echo "❌ Coverage below 80%"
  exit 1
}

# 5. Verify linting
echo "🔍 Checking linting..."
npm run lint || { echo "❌ Linting errors found"; exit 1; }

echo "✅ PRE-HOOK PASSED: System ready for Wave {N}"
exit 0
```

#### Pre-Hook Script (Frontend)

**Ubicación**: `frontend/scripts/pre-hook-wave-{N}.sh`

```bash
#!/bin/bash
# PRE-HOOK for Wave {N} (Frontend)

set -e

echo "🔍 PRE-HOOK WAVE {N}: Validating frontend readiness..."

# 1. Verify TypeScript types
echo "📝 Checking TypeScript..."
npm run type-check || { echo "❌ TypeScript errors"; exit 1; }

# 2. Verify build
echo "🏗️  Verifying build..."
npm run build || { echo "❌ Build failed"; exit 1; }

# 3. Run ALL existing tests
echo "🧪 Running existing tests..."
npm test -- --run || { echo "❌ Tests failing"; exit 1; }

# 4. Verify coverage
echo "📊 Checking coverage..."
npm test -- --coverage --run --silent | grep "All files" | awk '{if ($2 < 100) exit 1}' || {
  echo "❌ Coverage not 100%"
  exit 1
}

# 5. Verify linting
echo "🔍 Checking linting..."
npm run lint || { echo "❌ Linting errors"; exit 1; }

echo "✅ PRE-HOOK PASSED: Frontend ready for Wave {N}"
exit 0
```

#### Cómo Usar Pre-Hooks

**ANTES de empezar cada wave**:

```bash
# Backend Wave
cd backend
./scripts/pre-hook-wave-2.sh

# Si exit 0: ✅ Puedes empezar
# Si exit 1: ❌ ARREGLA los problemas primero, NO continúes
```

**En tu reporte, DEBES incluir**:

```markdown
## PRE-HOOK Validation

### Command
```bash
$ ./scripts/pre-hook-wave-2.sh

🔍 PRE-HOOK WAVE 2: Validating system readiness...
📊 Checking infrastructure... ✅
🏗️  Verifying compilation... ✅
🧪 Running existing tests... ✅ (44 tests passing)
📊 Checking coverage... ✅ (93.41%)
🔍 Checking linting... ✅
✅ PRE-HOOK PASSED: System ready for Wave 2
```

**Status**: ✅ PASSED - Safe to start Wave 2
```

---

### ✅ POST-HOOK REQUIREMENTS

Un **POST-HOOK** se ejecuta DESPUÉS de completar el trabajo de un wave.

#### Propósito del Post-Hook

```
┌─────────────────────────────────────────────────────────┐
│  POST-HOOK = "¿El trabajo está REALMENTE completado?"  │
│                                                          │
│  ✅ Valida que TODOS los tests pasan (100%)             │
│  ✅ Valida que coverage es 100%                          │
│  ✅ Valida que el backend compila (0 errores)            │
│  ✅ Valida que no hay regresiones                        │
│  ✅ Valida que linting está limpio                       │
│                                                          │
│  Si POST-HOOK falla → Trabajo RECHAZADO                 │
│  Si POST-HOOK pasa → Trabajo ACEPTADO                   │
└─────────────────────────────────────────────────────────┘
```

#### Post-Hook Script (Backend)

**Ubicación**: `backend/scripts/post-hook-wave-{N}.sh`

```bash
#!/bin/bash
# POST-HOOK for Wave {N}
# This script MUST pass (exit 0) to mark wave as complete

set -e  # Exit on any error

echo "🔍 POST-HOOK WAVE {N}: Validating wave completion..."

FAILED_GATES=()

# GATE 1: Backend MUST compile with 0 errors
echo "🏗️  GATE 1: Compilation..."
if ! npm run build > /tmp/build.log 2>&1; then
  echo "❌ GATE 1 FAILED: Backend does not compile"
  cat /tmp/build.log
  FAILED_GATES+=("GATE 1: Compilation")
else
  echo "✅ GATE 1 PASSED: Backend compiles (0 errors)"
fi

# GATE 2: ALL tests MUST pass (100%)
echo "🧪 GATE 2: Tests..."
TEST_OUTPUT=$(npm test 2>&1)
if echo "$TEST_OUTPUT" | grep -q "failing"; then
  echo "❌ GATE 2 FAILED: Tests failing"
  echo "$TEST_OUTPUT" | grep -A 20 "failing"
  FAILED_GATES+=("GATE 2: Tests")
else
  TESTS_PASSED=$(echo "$TEST_OUTPUT" | grep "Tests:" | awk '{print $2}')
  echo "✅ GATE 2 PASSED: All tests passing ($TESTS_PASSED tests)"
fi

# GATE 3: Coverage MUST be 100%
echo "📊 GATE 3: Coverage..."
COVERAGE_OUTPUT=$(npm test -- --coverage --silent 2>&1)
COVERAGE=$(echo "$COVERAGE_OUTPUT" | grep "All files" | awk '{print $2}')

if [ -z "$COVERAGE" ]; then
  echo "❌ GATE 3 FAILED: Cannot determine coverage"
  FAILED_GATES+=("GATE 3: Coverage")
elif [ "$COVERAGE" != "100" ]; then
  echo "❌ GATE 3 FAILED: Coverage is $COVERAGE% (requires 100%)"
  echo "$COVERAGE_OUTPUT" | grep -v "100" | grep -E "src/"
  FAILED_GATES+=("GATE 3: Coverage")
else
  echo "✅ GATE 3 PASSED: Coverage is 100%"
fi

# GATE 4: Linting MUST be clean
echo "🔍 GATE 4: Linting..."
if ! npm run lint > /tmp/lint.log 2>&1; then
  echo "❌ GATE 4 FAILED: Linting errors found"
  cat /tmp/lint.log
  FAILED_GATES+=("GATE 4: Linting")
else
  echo "✅ GATE 4 PASSED: Linting clean"
fi

# GATE 5: Integration tests MUST pass (if they exist)
if [ -d "test/integration" ]; then
  echo "🔗 GATE 5: Integration Tests..."
  if ! npm run test:integration > /tmp/integration.log 2>&1; then
    echo "❌ GATE 5 FAILED: Integration tests failing"
    cat /tmp/integration.log
    FAILED_GATES+=("GATE 5: Integration")
  else
    echo "✅ GATE 5 PASSED: Integration tests passing"
  fi
fi

# SUMMARY
echo ""
echo "═══════════════════════════════════════════════════════"

if [ ${#FAILED_GATES[@]} -eq 0 ]; then
  echo "✅✅✅ POST-HOOK PASSED: Wave {N} is COMPLETE ✅✅✅"
  echo "═══════════════════════════════════════════════════════"
  exit 0
else
  echo "❌❌❌ POST-HOOK FAILED: Wave {N} is INCOMPLETE ❌❌❌"
  echo ""
  echo "Failed Gates:"
  for gate in "${FAILED_GATES[@]}"; do
    echo "  - $gate"
  done
  echo ""
  echo "❌ FIX ALL FAILED GATES BEFORE MARKING WAVE COMPLETE"
  echo "═══════════════════════════════════════════════════════"
  exit 1
fi
```

#### Post-Hook Script (Frontend)

**Ubicación**: `frontend/scripts/post-hook-wave-{N}.sh`

```bash
#!/bin/bash
# POST-HOOK for Wave {N} (Frontend)

set -e

echo "🔍 POST-HOOK WAVE {N}: Validating frontend completion..."

FAILED_GATES=()

# GATE 1: TypeScript MUST have 0 errors
echo "📝 GATE 1: TypeScript..."
if ! npm run type-check > /tmp/type-check.log 2>&1; then
  echo "❌ GATE 1 FAILED: TypeScript errors"
  cat /tmp/type-check.log
  FAILED_GATES+=("GATE 1: TypeScript")
else
  echo "✅ GATE 1 PASSED: TypeScript clean (0 errors)"
fi

# GATE 2: Build MUST succeed
echo "🏗️  GATE 2: Build..."
if ! npm run build > /tmp/build.log 2>&1; then
  echo "❌ GATE 2 FAILED: Build failed"
  cat /tmp/build.log
  FAILED_GATES+=("GATE 2: Build")
else
  echo "✅ GATE 2 PASSED: Build successful"
fi

# GATE 3: ALL tests MUST pass (100%)
echo "🧪 GATE 3: Tests..."
TEST_OUTPUT=$(npm test -- --run 2>&1)
if echo "$TEST_OUTPUT" | grep -q "failed"; then
  echo "❌ GATE 3 FAILED: Tests failing"
  FAILED_GATES+=("GATE 3: Tests")
else
  echo "✅ GATE 3 PASSED: All tests passing"
fi

# GATE 4: Coverage MUST be 100%
echo "📊 GATE 4: Coverage..."
COVERAGE_OUTPUT=$(npm test -- --coverage --run --silent 2>&1)
if echo "$COVERAGE_OUTPUT" | grep "All files" | grep -qv "| 100 "; then
  echo "❌ GATE 4 FAILED: Coverage not 100%"
  echo "$COVERAGE_OUTPUT" | grep "All files"
  FAILED_GATES+=("GATE 4: Coverage")
else
  echo "✅ GATE 4 PASSED: Coverage is 100%"
fi

# GATE 5: Linting MUST be clean
echo "🔍 GATE 5: Linting..."
if ! npm run lint > /tmp/lint.log 2>&1; then
  echo "❌ GATE 5 FAILED: Linting errors"
  cat /tmp/lint.log
  FAILED_GATES+=("GATE 5: Linting")
else
  echo "✅ GATE 5 PASSED: Linting clean"
fi

# SUMMARY
echo ""
echo "═══════════════════════════════════════════════════════"

if [ ${#FAILED_GATES[@]} -eq 0 ]; then
  echo "✅✅✅ POST-HOOK PASSED: Wave {N} is COMPLETE ✅✅✅"
  echo "═══════════════════════════════════════════════════════"
  exit 0
else
  echo "❌❌❌ POST-HOOK FAILED: Wave {N} is INCOMPLETE ❌❌❌"
  echo ""
  echo "Failed Gates:"
  for gate in "${FAILED_GATES[@]}"; do
    echo "  - $gate"
  done
  echo ""
  echo "❌ FIX ALL FAILED GATES BEFORE MARKING WAVE COMPLETE"
  echo "═══════════════════════════════════════════════════════"
  exit 1
fi
```

#### Cómo Usar Post-Hooks

**DESPUÉS de completar cada wave**:

```bash
# Backend Wave
cd backend
./scripts/post-hook-wave-2.sh

# Si exit 0: ✅ Wave completado - puedes reportar
# Si exit 1: ❌ ARREGLA los problemas - NO reportes "completado"
```

**En tu reporte, DEBES incluir**:

```markdown
## POST-HOOK Validation

### Command
```bash
$ ./scripts/post-hook-wave-2.sh

🔍 POST-HOOK WAVE 2: Validating wave completion...
🏗️  GATE 1: Compilation... ✅ Backend compiles (0 errors)
🧪 GATE 2: Tests... ✅ All tests passing (102 tests)
📊 GATE 3: Coverage... ✅ Coverage is 100%
🔍 GATE 4: Linting... ✅ Linting clean
🔗 GATE 5: Integration Tests... ✅ Integration tests passing

═══════════════════════════════════════════════════════
✅✅✅ POST-HOOK PASSED: Wave 2 is COMPLETE ✅✅✅
═══════════════════════════════════════════════════════
```

**Status**: ✅ PASSED - Wave 2 verified complete
```

---

### 🚫 QUÉ HACER SI UN HOOK FALLA

#### Si PRE-HOOK falla:

```
1. ❌ NO empieces el wave
2. 🔍 Lee el error del pre-hook
3. 🛠️  Arregla el problema (tests fallando, código roto, etc.)
4. ✅ Vuelve a ejecutar pre-hook hasta que pase
5. ✅ SOLO ENTONCES empieza el wave
```

#### Si POST-HOOK falla:

```
1. ❌ NO reportes el wave como "completado"
2. 🔍 Lee qué GATE falló
3. 🛠️  Arregla el problema específico
4. ✅ Vuelve a ejecutar post-hook hasta que pase
5. ✅ SOLO ENTONCES reporta "completado"
```

---

### 📋 EJEMPLO DE REPORTE CON HOOKS

```markdown
# Wave 2 Completed: Application Layer

## PRE-HOOK Validation

```bash
$ ./scripts/pre-hook-wave-2.sh
✅ PRE-HOOK PASSED: System ready for Wave 2
```

**Status**: ✅ Pre-requisites verified

---

## Development Work

[... tu trabajo aquí ...]

---

## POST-HOOK Validation

```bash
$ ./scripts/post-hook-wave-2.sh

🏗️  GATE 1: Compilation... ✅
🧪 GATE 2: Tests... ✅ (102 passing)
📊 GATE 3: Coverage... ✅ (100%)
🔍 GATE 4: Linting... ✅
🔗 GATE 5: Integration... ✅

✅✅✅ POST-HOOK PASSED: Wave 2 is COMPLETE ✅✅✅
```

**Status**: ✅ All gates passed

---

## GATES Status

- ✅ **PRE-HOOK**: System ready before starting
- ✅ **GATE 1**: Compilation (0 errors)
- ✅ **GATE 2**: Tests (102/102 passing)
- ✅ **GATE 3**: Coverage (100%)
- ✅ **GATE 4**: Linting (clean)
- ✅ **GATE 5**: Integration tests (passing)
- ✅ **POST-HOOK**: Wave verified complete

**CONCLUSIÓN**: ✅ Wave 2 is COMPLETE and verified by hooks
```

---

### 🎯 STANDARD DE 100%

```
┌─────────────────────────────────────────────────────────┐
│                                                          │
│             100% O NADA                                  │
│                                                          │
│  ✅ Tests: 100% passing (not 80%, not 95%)               │
│  ✅ Coverage: 100% (not 80%, not 95%)                    │
│  ✅ Compilation: 0 errors (not "most compile")           │
│  ✅ Linting: 0 errors (not "mostly clean")               │
│                                                          │
│  Cualquier cosa menos de 100% = INCOMPLETO              │
│                                                          │
│  Los HOOKS lo verifican AUTOMÁTICAMENTE                 │
│  Si hook falla = Trabajo BLOQUEADO                      │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

**NO HAY EXCEPCIONES**

**NO HAY "casi 100%"**

**NO HAY "funciona pero falta coverage"**

**100% O EL HOOK RECHAZA EL TRABAJO**

---

## 📋 FORMATO DE REPORTE OBLIGATORIO

Tu reporte de finalización de wave DEBE incluir:

### 1. 📝 Resumen Ejecutivo
```markdown
## Wave X Completado: [Nombre del Wave]

**Objetivo**: [Qué se debía lograr]
**Status**: ✅ COMPLETADO / ❌ BLOQUEADO / 🔄 EN PROGRESO
**Tests**: [X passing / Y total]
**Coverage**: [X%]
**Compilation**: ✅ 0 errors / ❌ [N] errors
```

### 2. 📊 Evidencia de Ejecución

**CRÍTICO**: Debes incluir el OUTPUT REAL de los comandos, NO un resumen.

```markdown
### Comando: npm test

```bash
$ npm test

 PASS  src/modules/task/domain/entities/task.entity.spec.ts
  TaskEntity
    ✓ should create a valid task (5 ms)
    ✓ should not allow empty title (3 ms)
    ... [resto del output]

Test Suites: 4 passed, 4 total
Tests:       44 passed, 44 total
Snapshots:   0 total
Time:        3.521 s
```

### Comando: npm run build

```bash
$ npm run build

> backend@1.0.0 build
> nest build

✓ 125 modules transformed.
Build succeeded. Output files:
  dist/main.js
```
```

### 3. ✅ GATES Verificados

```markdown
### GATES Status

- ✅ GATE X.1: Tests passing (44/44)
- ✅ GATE X.2: Coverage > 80% (93.41%)
- ✅ GATE X.3: Backend compiles (0 errors)
- ✅ GATE X.4: No regressions (all previous tests passing)
```

### 4. 📁 Archivos Creados/Modificados

```markdown
### Archivos Creados

1. `backend/src/modules/task/domain/entities/task.entity.ts`
   - Task domain entity
   - Business rules: title validation, state transitions
   - Tests: 44 passing, 93.41% coverage

2. `backend/src/modules/task/domain/value-objects/task-status.vo.ts`
   - TaskStatus value object
   - State machine implementation
   - Tests: 58 passing, 100% coverage

[... resto de archivos]
```

### 5. 🐛 Problemas Encontrados y Soluciones

```markdown
### Problemas Durante Desarrollo

#### Problema 1: Migration no compilaba
**Error**: `Cannot find name 'Index'`
**Causa**: TypeORM cambió API, ahora usa `TableIndex`
**Solución**: Cambié import y constructor
**Verificación**: `npm run build` → 0 errors

#### Problema 2: Tests fallaban por timeout
**Error**: `Timeout - Async callback was not invoked`
**Causa**: Mock de repository no resolvía promesa
**Solución**: Agregué `.mockResolvedValue()` en lugar de `.mockReturnValue()`
**Verificación**: `npm test` → all passing
```

### 6. 🎯 Próximos Pasos

```markdown
### Para el Siguiente Wave

**Prerequisites verificados**:
- ✅ Backend compila
- ✅ Todos los tests pasan
- ✅ No hay regresiones

**Lo que el siguiente agente necesita saber**:
1. Task entity completamente implementada y testeada
2. State machine funcionando (TODO → IN_PROGRESS → DONE)
3. Interfaces de repositories definidas (ITaskRepository, ICommentRepository)
4. Mappers disponibles (TaskMapper.toDomain, TaskMapper.toPersistence)

**Comandos para verificar estado actual**:
```bash
npm test                    # 44 tests passing
npm run build               # 0 errors
cat coverage/coverage-summary.json  # 93.41% coverage
```
```

---

## 🐛 PROTOCOLO DE DEBUGGING

### Cuando Algo Falla

#### 1. NO ENTRES EN PÁNICO, SIGUE EL PROCESO

```
❌ INCORRECTO: "Algo falló, voy a probar cosas random hasta que funcione"
✅ CORRECTO: "Algo falló, voy a diagnosticar sistemáticamente"
```

#### 2. PROTOCOLO DE 5 PASOS

**Paso 1: IDENTIFICA EXACTAMENTE QUÉ FALLÓ**
```bash
# Lee el error COMPLETO, no solo la primera línea
npm run build 2>&1 | tee build-error.log

# Identifica:
# - ¿Qué archivo tiene el error?
# - ¿Qué línea exacta?
# - ¿Cuál es el mensaje de error COMPLETO?
```

**Paso 2: REPRODUCE EL ERROR**
```bash
# Asegúrate de poder reproducir el error consistentemente
npm run build  # ¿Falla siempre? ¿O es intermitente?
```

**Paso 3: AÍSLA LA CAUSA**
```bash
# Si es un error de compilación, verifica el archivo específico
cat src/path/to/file.ts | head -n 50  # Lee el archivo

# Si es un test fallando, ejecuta SOLO ese test
npm test -- --testPathPattern="failing-test-name"

# Si es el backend no arrancando, verifica dependencias
npm run start:dev --verbose
```

**Paso 4: ARREGLA LA CAUSA RAÍZ**
```bash
# NO hagas cambios random esperando que funcione
# ENTIENDE el problema primero, luego arregla

# Ejemplo: Si hay "duplicate return statement"
# - Abre el archivo
# - Encuentra TODAS las ocurrencias del problema
# - Arregla TODAS (no solo la primera)
```

**Paso 5: VERIFICA QUE EL FIX FUNCIONA**
```bash
# Ejecuta TODOS los comandos relevantes

npm run build   # ¿Ahora compila?
npm test        # ¿Tests siguen pasando?
npm run start:dev  # ¿Backend arranca?

# Si TODO pasa, entonces SÍ resolviste el problema
```

### Errores Comunes y Soluciones

#### Error: "Cannot find module"
```bash
# Causa: Import incorrecto o módulo no instalado
# Solución 1: Verifica el path del import
# Solución 2: npm install <module-name>
```

#### Error: "Duplicate return statement"
```bash
# Causa: Copy-paste error, hay dos returns en la misma función
# Solución: Elimina el return duplicado
# Verificación: Busca en el archivo TODAS las funciones similares
```

#### Error: "Type X is not assignable to type Y"
```bash
# Causa: Problema de tipos TypeScript
# Solución: Verifica que el tipo de retorno coincida con la interfaz
# Ejemplo: Si la interfaz dice Comment[], NO devuelvas { comments: Comment[] }
```

#### Error: Backend no arranca
```bash
# Causa más común: Errores de compilación no resueltos
# Solución: PRIMERO ejecuta npm run build y arregla TODOS los errores
# LUEGO intenta npm run start:dev
```

#### Error: Tests fallan después de cambios
```bash
# Causa: Regresión introducida
# Solución:
# 1. Revisa qué cambió desde el último commit que funcionaba
# 2. Identifica qué test falló y por qué
# 3. Arregla el código O el test (según corresponda)
# 4. Ejecuta TODOS los tests para verificar no rompiste otra cosa
```

---

## ⚠️ CONSECUENCIAS DE INCUMPLIMIENTO

### Si NO sigues este protocolo:

#### ❌ Consecuencia 1: Sprint BLOQUEADO
- El sprint no puede avanzar
- Todo el equipo queda bloqueado
- Se pierde tiempo valioso

#### ❌ Consecuencia 2: Trabajo RECHAZADO
- Tu wave será marcada como INCOMPLETA
- Deberás rehacer TODO el trabajo
- Se generará retraso en el proyecto

#### ❌ Consecuencia 3: Deuda Técnica
- Código que no compila = deuda técnica
- Tests no ejecutados = bugs no detectados
- Backend que no arranca = sprint inútil

### Ejemplo Real: Sprint 2

**Lo que pasó**:
- Agente reportó: "Wave 1 y Wave 2 completados"
- Backend tenía 209 errores de compilación
- Agente NUNCA ejecutó `npm run build`
- Sprint BLOQUEADO durante horas

**Impacto**:
- 5 waves posteriores bloqueadas
- Frontend no pudo continuar
- Testing no pudo ejecutarse
- Sistema no funcional

**Lección aprendida**:
- **SIEMPRE ejecuta `npm run build`**
- **SIEMPRE verifica que compile con 0 errores**
- **NUNCA asumas que "debe funcionar"**
- **SIEMPRE prueba REALMENTE antes de reportar**

---

## 📚 EJEMPLOS DE REPORTES CORRECTOS

### Ejemplo 1: Reporte de Wave 1 (Domain Layer) - CORRECTO ✅

```markdown
# Wave 1 Completado: Domain Layer

## Resumen Ejecutivo

**Objetivo**: Implementar Task entity, value objects, y business rules
**Status**: ✅ COMPLETADO
**Tests**: 102 passing / 102 total
**Coverage**: 93.41%
**Compilation**: ✅ 0 errors
**Time**: 45 minutos

---

## Evidencia de Ejecución

### Comando 1: npm test -- --testPathPattern="domain"

```bash
$ npm test -- --testPathPattern="domain"

 PASS  src/modules/task/domain/entities/task.entity.spec.ts
  TaskEntity
    Creation
      ✓ should create a valid task with required fields (3ms)
      ✓ should assign UUID if not provided (2ms)
      ✓ should set default status to TODO (1ms)
    Validation
      ✓ should not allow empty title (2ms)
      ✓ should not allow title longer than 200 chars (3ms)
      ✓ should not allow estimated hours > 1000 (2ms)
    State Transitions
      ✓ should transition from TODO to IN_PROGRESS (2ms)
      ✓ should transition from IN_PROGRESS to DONE (3ms)
      ✓ should not allow invalid transitions (2ms)
    [... 35 more tests ...]

 PASS  src/modules/task/domain/value-objects/task-status.vo.spec.ts
  TaskStatus
    ✓ should create valid status (1ms)
    ✓ should validate allowed transitions (2ms)
    [... 56 more tests ...]

Test Suites: 4 passed, 4 total
Tests:       102 passed, 102 total
Snapshots:   0 total
Time:        4.125 s
Ran all test suites matching /domain/i.
```

### Comando 2: npm test -- --testPathPattern="domain" --coverage

```bash
$ npm test -- --testPathPattern="domain" --coverage

---------------------------------|---------|----------|---------|---------|
File                             | % Stmts | % Branch | % Funcs | % Lines |
---------------------------------|---------|----------|---------|---------|
All files                        |   93.41 |    90.12 |   95.23 |   93.41 |
 domain/entities                 |   94.23 |    91.45 |   96.15 |   94.23 |
  task.entity.ts                 |   94.23 |    91.45 |   96.15 |   94.23 |
 domain/value-objects            |   92.15 |    88.23 |   93.75 |   92.15 |
  task-status.vo.ts              |   100.0 |    100.0 |   100.0 |   100.0 |
  priority.vo.ts                 |   89.47 |    82.35 |   90.00 |   89.47 |
---------------------------------|---------|----------|---------|---------|
```

### Comando 3: npm run build

```bash
$ npm run build

> backend@1.0.0 build C:\Users\Itac\Proyectos\PruebaAgents\backend
> nest build

✓ 125 modules transformed.

dist/main.js                    245.32 kB
dist/app.module.js              12.45 kB
dist/modules/task/...           89.23 kB
[... more files ...]

✨  Build succeeded in 12.3s
```

### Comando 4: npm run lint

```bash
$ npm run lint

> backend@1.0.0 lint
> eslint "{src,apps,libs,test}/**/*.ts"

✔ No linting errors found
```

---

## GATES Status

- ✅ **GATE 1.1**: Domain tests passing (102/102) ← **EVIDENCIA: output de npm test arriba**
- ✅ **GATE 1.2**: Coverage > 80% (93.41%) ← **EVIDENCIA: coverage report arriba**
- ✅ **GATE 1.3**: Backend compiles (0 errors) ← **EVIDENCIA: npm run build success arriba**
- ✅ **GATE 1.4**: No linting errors ← **EVIDENCIA: npm run lint success arriba**

---

## Archivos Creados

### 1. Task Entity
**Path**: `backend/src/modules/task/domain/entities/task.entity.ts`
**Lines**: 250
**Purpose**: Core Task domain entity with business rules
**Tests**: `task.entity.spec.ts` - 44 tests, 94.23% coverage

**Key Methods**:
- `create()`: Factory method with validation
- `changeStatus()`: State transition with business rules
- `assignTo()`: Assignment validation
- `addSubtask()`: Hierarchical relationship management (max depth 3)
- `markAsCompleted()`: Completion logic with validation

**Business Rules Implemented**:
- Title: 1-200 characters
- Status transitions follow state machine
- Estimated hours: 0-1000
- Depth: 1-3 (max 2 levels of subtasks)
- Completed tasks cannot be edited

### 2. TaskStatus Value Object
**Path**: `backend/src/modules/task/domain/value-objects/task-status.vo.ts`
**Lines**: 120
**Purpose**: Implement status state machine
**Tests**: `task-status.vo.spec.ts` - 58 tests, 100% coverage

**State Machine**:
```
TODO → IN_PROGRESS → DONE
  ↓         ↓          ↓
      ARCHIVED (soft delete)
```

**Allowed Transitions**:
- TODO → IN_PROGRESS ✅
- IN_PROGRESS → DONE ✅
- TODO → ARCHIVED ✅
- IN_PROGRESS → TODO ✅
- DONE → TODO ❌ (business rule: cannot reopen completed tasks)

### 3. Priority Value Object
**Path**: `backend/src/modules/task/domain/value-objects/priority.vo.ts`
**Lines**: 45
**Purpose**: Priority enum with validation
**Tests**: Included in task.entity.spec.ts

**Values**: URGENT | HIGH | MEDIUM | LOW | NONE

### 4. ITaskRepository Interface
**Path**: `backend/src/modules/task/domain/repositories/task.repository.interface.ts`
**Lines**: 60
**Purpose**: Define contract for task persistence
**Methods**: findById, save, delete, findByUserId, findByStatus, etc.

---

## Problemas Encontrados y Soluciones

### Problema 1: Subtask depth validation
**Error**: Tests failing - "should not allow more than 2 levels of subtasks"
**Causa**: Logic was checking `depth > 3` instead of `depth >= 3`
**Solución**: Changed condition to `depth >= 3` in task.entity.ts:156
**Verificación**: Test now passes ✅

### Problema 2: State transition validation
**Error**: "Cannot transition from DONE to IN_PROGRESS"
**Causa**: Business rule - completed tasks should not be reopened
**Solución**: Updated TaskStatus.canTransitionTo() to disallow DONE → IN_PROGRESS
**Verificación**: All state machine tests pass ✅

### Problema 3: TypeScript strict mode errors
**Error**: "Object is possibly 'null'" in findById method
**Causa**: TypeScript strict null checks
**Solución**: Added null checks and proper type guards
**Verificación**: `npm run build` succeeds with 0 errors ✅

---

## Próximos Pasos

### Para Wave 2 (Application Layer)

**Prerequisites verificados**:
- ✅ Domain layer completo y testeado
- ✅ Backend compila sin errores
- ✅ Todos los tests pasan
- ✅ Coverage > 80%

**Interfaces disponibles para Application Layer**:
```typescript
// Ya implementadas en Domain
interface ITaskRepository {
  findById(id: string): Promise<Task | null>;
  save(task: Task): Promise<Task>;
  delete(id: string): Promise<void>;
  findByUserId(userId: string): Promise<Task[]>;
  // ... more methods
}

// Task entity completamente funcional
class Task {
  create(props): Task
  changeStatus(newStatus: TaskStatus): void
  assignTo(userId: string): void
  // ... more methods
}
```

**Lo que el siguiente agente debe hacer**:
1. Implementar TaskService en `backend/src/modules/task/application/services/task.service.ts`
2. Implementar DTOs (CreateTaskDto, UpdateTaskDto, TaskResponseDto)
3. Crear tests PRIMERO (TDD), luego implementación
4. **CRÍTICO**: Ejecutar `npm run build` al finalizar
5. Verificar que TODOS los tests (domain + application) pasan

**Comandos de verificación del estado actual**:
```bash
npm test                                 # 102 tests passing
npm run build                            # 0 errors
npm test -- --testPathPattern="domain" --coverage  # 93.41%
```

---

## Notas Adicionales

- **Tiempo total de desarrollo**: 45 minutos
- **Approach**: TDD estricto (RED-GREEN-REFACTOR)
- **Challenges**: State machine complexity, subtask depth validation
- **Learning**: TypeScript strict mode requiere manejo explícito de null/undefined

**Firma**: Backend Development Agent
**Fecha**: 2026-03-24
**Wave**: 1 de 5
**Status**: ✅ COMPLETADO
```

---

### Ejemplo 2: Reporte de Error - CORRECTO ✅

```markdown
# Wave 2 BLOQUEADO: Application Layer

## Resumen Ejecutivo

**Objetivo**: Implementar TaskService y DTOs
**Status**: ❌ BLOQUEADO
**Tests**: 78 passing, 12 FAILING
**Coverage**: 67.45% (< 80% requerido)
**Compilation**: ❌ 15 errors
**Blocker**: Backend no compila, no puedo continuar

---

## GATE Status

- ❌ **GATE 2.1**: Application tests passing (78/90) - **12 tests FAILING**
- ❌ **GATE 2.2**: Coverage > 80% (67.45%) - **BELOW threshold**
- ❌ **GATE 2.3**: Backend compiles - **15 compilation errors**

**CONCLUSIÓN**: Wave 2 NO PUEDE ser marcado como completado hasta resolver estos bloqueos.

---

## Error Principal: Backend No Compila

### Comando: npm run build

```bash
$ npm run build

> backend@1.0.0 build
> nest build

src/modules/task/application/services/task.service.ts:45:12 - error TS2322: Type 'Promise<TaskResponseDto>' is not assignable to type 'Promise<Task>'.
  Type 'TaskResponseDto' is missing the following properties from type 'Task': changeStatus, assignTo, addSubtask, markAsCompleted

45     return this.taskRepository.save(task);
             ~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~

src/modules/task/application/services/task.service.ts:67:20 - error TS2339: Property 'toDomain' does not exist on type 'typeof TaskMapper'.

67     const task = TaskMapper.toDomain(taskEntity);
                     ~~~~~~~~~~~

[... 13 more errors ...]

Found 15 errors. Watching for file changes.
```

---

## Análisis de Causas

### Error 1: Wrong Return Type
**Ubicación**: `task.service.ts:45`
**Problema**: Service method is returning `TaskResponseDto` but interface expects `Task`
**Causa Raíz**: Mixing domain entities with DTOs in return types

**Solución Propuesta**:
```typescript
// INCORRECTO
async create(dto: CreateTaskDto): Promise<TaskResponseDto> {
  const task = Task.create(dto);
  return this.taskRepository.save(task); // ❌ Returns Task, not TaskResponseDto
}

// CORRECTO
async create(dto: CreateTaskDto): Promise<Task> {
  const task = Task.create(dto);
  return this.taskRepository.save(task); // ✅ Returns Task
}
```

### Error 2: Missing Mapper Method
**Ubicación**: `task.service.ts:67`
**Problema**: `TaskMapper.toDomain()` doesn't exist
**Causa Raíz**: TaskMapper was not implemented yet

**Solución Propuesta**:
Implementar TaskMapper en `backend/src/modules/task/infrastructure/mappers/task.mapper.ts`:
```typescript
export class TaskMapper {
  static toDomain(entity: TaskEntity): Task {
    return Task.create({
      id: entity.id,
      title: entity.title,
      description: entity.description,
      // ... rest of mapping
    });
  }

  static toPersistence(task: Task): TaskEntity {
    const entity = new TaskEntity();
    entity.id = task.id;
    entity.title = task.title;
    // ... rest of mapping
    return entity;
  }
}
```

---

## Tests Fallando

### Test 1: "should create task with valid data"
```bash
● TaskService › create › should create task with valid data

  expect(received).resolves.toMatchObject(expected)

  Expected: {"title": "Test Task"}
  Received: undefined

  at Object.<anonymous> (src/modules/task/application/services/task.service.spec.ts:45:7)
```

**Causa**: Mock de repository no está retornando valor
**Solución**: Usar `.mockResolvedValue()` en lugar de `.mockReturnValue()`

### Test 2: "should throw error if user not found"
```bash
● TaskService › create › should throw error if user not found

  expect(received).rejects.toThrow(expected)

  Expected: "User not found"
  Received: (no error thrown)
```

**Causa**: Falta validación de user existence en el service
**Solución**: Agregar validación antes de crear task

---

## Plan de Acción

### Step 1: Arreglar Errores de Compilación (Prioridad CRÍTICA)
1. ✅ Implementar TaskMapper completo
2. ✅ Corregir return types en TaskService
3. ✅ Agregar imports faltantes
4. ✅ Ejecutar `npm run build` → DEBE ser 0 errors

### Step 2: Arreglar Tests Fallando
1. ✅ Corregir mocks en tests (usar .mockResolvedValue)
2. ✅ Agregar validaciones faltantes en service
3. ✅ Ejecutar `npm test` → DEBE ser 0 failing

### Step 3: Mejorar Coverage
1. ✅ Agregar tests para casos edge
2. ✅ Agregar tests para error handling
3. ✅ Ejecutar `npm test -- --coverage` → DEBE ser > 80%

### Step 4: Reverificar GATES
1. ✅ GATE 2.1: Tests passing
2. ✅ GATE 2.2: Coverage > 80%
3. ✅ GATE 2.3: Backend compiles

---

## Tiempo Estimado de Resolución

- Arreglar compilación: 15 minutos
- Arreglar tests: 20 minutos
- Mejorar coverage: 15 minutos
- **Total**: ~50 minutos

---

## Notas

- **NO continuar a Wave 3** hasta resolver estos issues
- **NO reportar Wave 2 como completado** hasta que TODOS los GATES pasen
- **Lección aprendida**: Siempre ejecutar `npm run build` ANTES de reportar completado

**Firma**: Backend Development Agent
**Fecha**: 2026-03-24
**Wave**: 2 de 5
**Status**: ❌ BLOQUEADO - Requiere atención inmediata
```

---

## 🎓 RESUMEN PARA AGENTES

### Lee Este Archivo PRIMERO

Antes de escribir UNA SOLA LÍNEA de código:

1. ✅ Lee este archivo COMPLETO
2. ✅ Lee el CLAUDE.md del sprint actual
3. ✅ Verifica que entiendes DDD + TDD + Clean Architecture
4. ✅ Verifica que sabes qué wave vas a ejecutar
5. ✅ Verifica que conoces los GATES de tu wave

### Durante el Desarrollo

1. 🔴 RED: Escribe el test PRIMERO (debe fallar)
2. 🟢 GREEN: Implementa el código mínimo (test debe pasar)
3. 🔵 REFACTOR: Mejora el código (tests siguen pasando)
4. ✅ BUILD: Ejecuta `npm run build` (DEBE compilar con 0 errores)
5. ✅ VERIFY: Ejecuta TODOS los comandos mandatorios de tu wave

### Al Finalizar

1. 📋 Crea reporte siguiendo el formato obligatorio
2. 📊 Incluye OUTPUT REAL de comandos (no resúmenes)
3. ✅ Verifica que TODOS los GATES pasaron
4. 🚀 Solo entonces reporta "COMPLETADO"

---

## ❓ FAQ (Preguntas Frecuentes)

### Q1: ¿Puedo reportar completado si solo compilé una vez al principio?
**R**: ❌ NO. Debes compilar DESPUÉS de cada cambio significativo y ESPECIALMENTE al final del wave.

### Q2: ¿Puedo continuar al siguiente wave si un test falla?
**R**: ❌ NO. Los GATES son BLOQUEANTES. Debes arreglar el test antes de continuar.

### Q3: ¿Qué hago si encuentro un error que no puedo resolver?
**R**:
1. REPORTA el error con contexto completo
2. Incluye el output completo del comando que falló
3. Incluye lo que intentaste para resolverlo
4. PIDE ayuda en lugar de continuar

### Q4: ¿Puedo saltarme el TDD si ya sé cómo implementarlo?
**R**: ❌ NO. TDD es OBLIGATORIO. No hay excepciones.

### Q5: ¿Cuánto coverage necesito?
**R**: Mínimo 80%. Idealmente > 90%.

### Q6: ¿Qué hago si npm run build toma mucho tiempo?
**R**: Esperas. El backend DEBE compilar antes de reportar completado. Sin excepciones.

### Q7: ¿Puedo usar resúmenes en mi reporte en lugar del output completo?
**R**: ❌ NO. El reporte DEBE incluir output REAL de comandos.

### Q8: ¿Qué pasa si no sigo este protocolo?
**R**: Tu trabajo será RECHAZADO y el sprint quedará BLOQUEADO.

---

## 🚀 MENSAJE FINAL

**Este framework existe para garantizar CALIDAD y PREVENIR ERRORES.**

Seguir estos protocolos puede parecer "lento" al principio, pero te ahorrará HORAS de debugging después.

**Recuerda**:
- ✅ TDD no es opcional
- ✅ Tests DEBEN ejecutarse, no solo crearse
- ✅ Backend DEBE compilar con 0 errores
- ✅ GATES son BLOQUEANTES
- ✅ Reportes DEBEN incluir evidencia real

**Si tienes dudas, PREGUNTA antes de continuar.**

**Si algo falla, REPORTA en lugar de ocultar.**

**Si un GATE no pasa, DETENTE y arregla antes de continuar.**

---

**Firma**: Framework Team
**Versión**: 1.0.0
**Fecha**: 2026-03-24
**Status**: Documento Vigente - Obligatorio para TODOS los agentes

---

## 📞 CONTACTO

Si encuentras algún problema con este framework o necesitas clarificación:
1. Revisa la sección de FAQ arriba
2. Revisa los ejemplos de reportes
3. Si aún tienes dudas, reporta en tu reporte de wave

**NO continues sin entender lo que debes hacer.**
**Este documento está aquí para ayudarte a tener ÉXITO.**

---

🎯 **Objetivo**: Código de calidad, entregado con confianza, verificado con evidencia.

⚠️ **Recuerda**: Un sprint exitoso es un sprint donde TODOS los GATES pasan.

✅ **Éxito = Tests pasando + Backend compilando + Sistema funcionando**

# Sistema de Enforcement - Defensa en 5 Capas

**Fecha de Creación**: 2026-03-30
**Propósito**: PREVENIR que los 6 errores críticos de Sprint 3 vuelvan a ocurrir
**Estado**: ACTIVO y MANDATORY

---

## 🎯 Objetivo

**HACER IMPOSIBLE que el desarrollo continue con baseline defectuoso.**

Este sistema implementa **5 capas de defensa** que detectan y BLOQUEAN errores conocidos ANTES de que lleguen al código:

1. ✅ **Pre-Commit Hook** → BLOQUEA commits con errores
2. ✅ **Pre-Push Hook** → BLOQUEA push con 6 GATES fallando
3. ✅ **Post-Merge Hook** → DETECTA problemas después de merge
4. ✅ **Sprint Baseline Enforcer** → BLOQUEA sprint si baseline no es 100%
5. ✅ **Entity Validation Script** → DETECTA entities duplicadas y rutas obsoletas

---

## 📋 Quick Start

### Setup Inicial (Una Sola Vez)

```bash
# 1. Instalar todos los git hooks
bash scripts/install-git-hooks.sh

# 2. Verificar instalación
ls -la .git/hooks/
# Debes ver: pre-commit, pre-push, post-merge (todos ejecutables)

# 3. Hacer ejecutables los scripts de enforcement
chmod +x scripts/validate-entities.sh
chmod +x scripts/enforce-sprint-baseline.sh
```

---

## 🔒 Capa 1: Pre-Commit Hook

**Cuándo se ejecuta**: AUTOMÁTICAMENTE en cada `git commit`

**Qué valida**:
- ✅ Entities structure (sin duplicados)
- ✅ Backend compilation (0 errors)
- ✅ No `.env` files en staged
- ✅ No `dist/` compilado en staged
- ✅ Mappers usan `getHashedValue()` correctamente
- ⚠️  Console.log warnings

**Resultado**:
- ✅ Si pasa: Commit se crea normalmente
- ❌ Si falla: Commit BLOQUEADO hasta corregir

### Uso

```bash
# Uso normal (hook se ejecuta automáticamente)
git add .
git commit -m "feat: nueva funcionalidad"

# Hook se ejecuta:
# 🔒 Ejecutando validaciones pre-commit...
# ✅ Entities validadas correctamente
# ✅ Backend compila correctamente
# ✅ No se están commiteando archivos .env
# ✅✅✅ PRE-COMMIT VALIDATIONS PASSED

# Si falla:
# ❌ Backend no compila
# ❌❌❌ PRE-COMMIT VALIDATIONS FAILED: 1 errores críticos
# Commit BLOQUEADO
```

### Bypass (Solo Emergencias)

```bash
git commit --no-verify -m "emergencia: fix crítico"
```

⚠️ **NO RECOMENDADO** - Solo usar en emergencias reales.

---

## 🚀 Capa 2: Pre-Push Hook

**Cuándo se ejecuta**: AUTOMÁTICAMENTE en cada `git push`

**Qué valida**: **6 GATES completos**

### GATE 1: Infrastructure Health
- ✅ PostgreSQL: UP & HEALTHY
- ✅ Redis: UP & HEALTHY
- ✅ Puertos libres (8010, 3010, 5434, 6381)

### GATE 2: Backend Compilation & Tests
- ✅ Entities structure: VALID
- ✅ Backend compilation: 0 errors
- ✅ Unit tests: 100% passing
- ✅ No failing tests

### GATE 3: Frontend Compilation & Tests
- ✅ Type check: 0 errors
- ✅ Build: SUCCESS
- ✅ Unit tests: PASSING
- ✅ Linting: CLEAN

### GATE 4: Security Checks
- ✅ No secrets in code
- ✅ No `.env` files in git history
- ✅ Credential patterns checked

### GATE 5: Code Quality
- ✅ Backend linting: CLEAN
- ✅ Frontend linting: CLEAN

### GATE 6: Database Schema
- ✅ DB connection: OK
- ✅ Schema: VALID (~23 columns in users, no duplicates)

**Resultado**:
- ✅ 0 errores → Push ALLOWED
- ⚠️  Warnings → Push ALLOWED con confirmación
- ❌ Errores críticos → Push BLOQUEADO

### Uso

```bash
# Uso normal (hook se ejecuta automáticamente)
git push origin main

# Hook ejecuta 6 GATES:
# 📍 GATE 1: Infrastructure Health Check
# 📍 GATE 2: Backend Compilation & Tests
# 📍 GATE 3: Frontend Compilation & Tests
# 📍 GATE 4: Security Checks
# 📍 GATE 5: Code Quality
# 📍 GATE 6: Database Schema Validation

# Si pasa:
# ✅✅✅ ALL GATES PASSED - PUSH ALLOWED
# 🚀 Push is ALLOWED. Code quality verified.

# Si falla:
# ❌❌❌ GATES FAILED - PUSH BLOCKED
# 🔴 Critical Errors: 3
# ❌ PUSH IS BLOCKED
```

### Bypass (Solo Emergencias)

```bash
git push --no-verify origin main
```

⚠️ **SOLO usar si el pre-push hook tiene un bug** - NO para saltear validaciones.

---

## 🔀 Capa 3: Post-Merge Hook

**Cuándo se ejecuta**: AUTOMÁTICAMENTE después de `git merge` o `git pull`

**Qué detecta**:
- ⚠️  package.json changed → Recomienda `npm install`
- ⚠️  Entities changed → Recomienda validación
- ⚠️  Migrations added → Recomienda ejecutar migraciones
- ⚠️  dist/ merged → Recomienda limpiar y rebuild

**Resultado**:
- NUNCA bloquea (solo warnings)
- Proporciona recomendaciones de acciones a tomar

### Uso

```bash
# Uso automático
git pull origin main

# Hook detecta cambios:
# 🔀 POST-MERGE VALIDATION - Checking merged changes
# ⚠️  Entity files changed - validation recommended
#   Run: bash scripts/validate-entities.sh
# ⚠️  package.json changed - dependencies may need update
#   Run: cd backend && npm install

# Ejecutar recomendaciones:
bash scripts/validate-entities.sh
cd backend && npm install && npm run build
```

---

## 🛡️ Capa 4: Sprint Baseline Enforcer (MANDATORY antes de sprint)

**Cuándo ejecutar**: **OBLIGATORIO** antes de iniciar CUALQUIER sprint

**Qué valida**: **6 GATES completos + Generación de reporte**

Este script es el **enforcement más completo** y BLOQUEA el inicio del sprint si el baseline no está 100%.

### GATES Validados

Ejecuta los mismos 6 GATES que pre-push, pero con:
- ✅ Reporte detallado en Markdown
- ✅ Output completo de errores
- ✅ Acciones requeridas documentadas
- ✅ Timestamp y trazabilidad

### Uso OBLIGATORIO

```bash
# ANTES de Sprint 4
bash scripts/enforce-sprint-baseline.sh 4

# Output:
# 🔒🔒🔒 SPRINT 4 BASELINE ENFORCEMENT 🔒🔒🔒
# ⚠️  THIS SCRIPT ENFORCES 100% BASELINE BEFORE SPRINT STARTS
# ⚠️  DEVELOPMENT IS BLOCKED UNTIL ALL GATES PASS

# Ejecuta 6 GATES...

# Si pasa:
# ✅✅✅ ALL GATES PASSED - SPRINT 4 BASELINE: 100%
# 🚀 SPRINT 4 IS CLEARED TO START
# 📄 Enforcement report saved to: .project-orchestration/sprint-4-baseline-report-2026-03-30_10-30-00.md

# Si falla:
# ❌❌❌ BASELINE ENFORCEMENT FAILED - SPRINT 4 BLOCKED
# 🚫 DEVELOPMENT IS BLOCKED UNTIL BASELINE IS 100%
# Gate Failures: 3
# 📄 Detailed enforcement report saved to: ...
```

### Reporte Generado

El script genera un reporte Markdown completo:

```
.project-orchestration/
  sprint-4-baseline-report-2026-03-30_10-30-00.md
```

**Contenido**:
- ✅ Resumen de enforcement
- ✅ Detalle de cada GATE
- ✅ Output completo de errores (si aplica)
- ✅ Acciones requeridas
- ✅ Timestamp y trazabilidad

**REGLA**: **NO SE PUEDE INICIAR EL SPRINT SIN ESTE REPORTE CON 100% PASSING**

---

## 📦 Capa 5: Entity Validation Script

**Script**: `scripts/validate-entities.sh`

**Cuándo ejecutar**:
- ✅ ANTES de cada sprint
- ✅ DESPUÉS de refactorizar entities
- ✅ ANTES de commitear cambios en entities
- ✅ Cuando pre-commit o pre-push hook falla por entities

### Qué Detecta

1. **Entities Duplicadas**
   ```
   ❌ ERROR: Entities duplicadas detectadas:
   user.entity.ts

   Archivos encontrados:
   backend/src/modules/user/infrastructure/persistence/user.entity.ts
   backend/src/modules/user/infrastructure/persistence/entities/user.entity.ts
   ```

2. **Entities en Rutas Obsoletas**
   ```
   ⚠️  WARNING: Entities en ruta obsoleta /entities/:
   backend/src/modules/task/infrastructure/persistence/entities/task.entity.ts
   ```

3. **Imports Rotos**
   ```
   ⚠️  WARNING: Imports que apuntan a /entities/ (ruta obsoleta):
   backend/src/modules/task/task.module.ts:import { TaskEntity } from './infrastructure/persistence/entities/task.entity';
   ```

4. **Entities Obsoletas en dist/**
   ```
   ⚠️  WARNING: Entities obsoletas en dist/ compilado:
   backend/dist/modules/task/infrastructure/persistence/entities/task.entity.js
   ```

5. **Columnas Obsoletas**
   ```
   ⚠️  WARNING: Referencias a 'hashedPassword' encontradas:
   backend/src/modules/user/infrastructure/persistence/user.entity.ts:25:  hashedPassword: string;
   ```

### Uso

```bash
# Validar entities
bash scripts/validate-entities.sh

# Si pasa:
# ✅✅✅ VALIDACIÓN EXITOSA: Estructura de entities correcta

# Si falla:
# ❌❌❌ VALIDACIÓN FALLIDA: 4 problemas detectados
# (Ver detalles arriba)

# Tiempo: ~2 segundos
```

### Correcciones Comunes

**Error: Entities duplicadas**
```bash
# 1. Identificar cuál es la correcta (usualmente la que NO está en /entities/)
# 2. Eliminar la obsoleta
rm backend/src/modules/user/infrastructure/persistence/entities/user.entity.ts

# 3. Limpiar dist/
cd backend && rm -rf dist && npm run build
```

**Error: Imports rotos**
```bash
# Buscar todos los imports obsoletos
grep -r "from '.*\/entities\/.*\.entity'" backend/src

# Actualizar cada uno manualmente
# Antes:  import { UserEntity } from '...persistence/entities/user.entity';
# Después: import { UserEntity } from '...persistence/user.entity';
```

---

## 🎯 Workflow Completo

### Antes de Cada Sprint

```bash
# 1. MANDATORY: Ejecutar baseline enforcer
bash scripts/enforce-sprint-baseline.sh <sprint_number>

# 2. Si falla, corregir y volver a ejecutar
# NO CONTINUAR hasta que pase 100%

# 3. Una vez pasa, guardar el reporte
# El reporte queda en .project-orchestration/sprint-X-baseline-report-<timestamp>.md

# 4. AHORA SÍ, iniciar desarrollo del sprint
```

### Durante Desarrollo

```bash
# Desarrollo normal...

# Commit (pre-commit se ejecuta automáticamente)
git add .
git commit -m "feat: nueva funcionalidad"

# Si pre-commit falla, corregir y volver a commitear

# Push (pre-push se ejecuta automáticamente)
git push origin feature/nueva-funcionalidad

# Si pre-push falla, corregir y volver a pushear
```

### Después de Merge/Pull

```bash
# Pull changes
git pull origin main

# Post-merge hook se ejecuta y muestra warnings

# Seguir recomendaciones del hook:
cd backend && npm install
bash scripts/validate-entities.sh
npm run build
```

### Si Modificas Entities

```bash
# SIEMPRE validar antes de commitear
bash scripts/validate-entities.sh

# Si pasa, proceder con commit normal
git add .
git commit -m "refactor: move entities"

# Si falla, corregir primero
```

---

## ⚠️ Reglas de Oro del Enforcement

### 1. **NUNCA saltear validaciones "porque sí"**

```bash
# ❌ MALO
git commit --no-verify -m "fix rápido"  # Saltea pre-commit
git push --no-verify  # Saltea pre-push

# ✅ BUENO
# Corregir el problema primero, LUEGO commitear/pushear normalmente
```

**Excepción**: Solo usar `--no-verify` si el HOOK tiene un BUG, NO para saltear validaciones.

### 2. **SIEMPRE ejecutar baseline enforcer antes de sprint**

```bash
# ❌ MALO
# "Ya lo corrí la semana pasada, no hace falta"

# ✅ BUENO
bash scripts/enforce-sprint-baseline.sh <sprint_number>
# Ejecutar CADA VEZ antes de iniciar un sprint
```

### 3. **NO modificar hooks para "relajar" validaciones**

```bash
# ❌ MALO
# Comentar líneas del pre-commit para que no valide entities

# ✅ BUENO
# Si un check es molesto, discutir en equipo si debe eliminarse
# Documentar la decisión
# Actualizar el hook oficialmente
```

### 4. **Limpiar dist/ después de cambios estructurales**

```bash
# ❌ MALO
# Eliminar entities y hacer commit directo

# ✅ BUENO
# 1. Eliminar entities obsoletas
# 2. Limpiar dist/
cd backend && rm -rf dist && npm run build
# 3. Validar entities
bash scripts/validate-entities.sh
# 4. Commit
```

### 5. **100% o Nada**

```
# ❌ MALO
# "El backend compila con solo 2 errores, está casi bien"

# ✅ BUENO
# 0 errores = Adelante
# 1+ errores = BLOQUEADO hasta corregir TODO
```

---

## 📊 Métricas de Enforcement

Después de implementar este sistema, SIEMPRE medir:

| Métrica | Target | Comando |
|---------|--------|---------|
| Pre-commit pass rate | >95% | (Manual tracking) |
| Pre-push pass rate | >90% | (Manual tracking) |
| Sprint baseline enforcement | 100% | (Check reportes en .project-orchestration/) |
| Entities duplicadas detectadas | 0 | `bash scripts/validate-entities.sh` |
| Compilación backend | 0 errors | `cd backend && npm run build` |
| Tests backend | 100% passing | `cd backend && npm test` |
| Tests frontend | 100% passing | `cd frontend && npm test` |

---

## 🐛 Troubleshooting

### "Pre-commit hook not executing"

```bash
# Verificar que esté instalado
ls -la .git/hooks/pre-commit

# Si no existe, reinstalar
bash scripts/install-git-hooks.sh

# Verificar que sea ejecutable
chmod +x .git/hooks/pre-commit
```

### "Pre-push taking too long"

El pre-push ejecuta **6 GATES completos**, puede tomar 2-5 minutos. Esto es **intencional** para prevenir push de código roto.

Si es demasiado lento:
- ✅ Optimizar tests (reducir timeouts)
- ✅ Skipear tests lentos en pre-push (configurar en hook)
- ❌ NO saltear el pre-push con `--no-verify`

### "Sprint baseline enforcer failing on fresh install"

```bash
# Verificar que infraestructura esté UP
docker-compose up -d

# Verificar que dependencies estén instaladas
cd backend && npm install
cd ../frontend && npm install

# Limpiar dist/
cd backend && rm -rf dist

# Volver a ejecutar
bash scripts/enforce-sprint-baseline.sh <sprint_number>
```

### "Entity validation detecting false positives"

**Conocido**: El script detecta domain entities + TypeORM entities como "duplicados".

**Solución temporal**: Revisar manualmente los duplicados reportados.

**Solución definitiva**: Ajustar `scripts/validate-entities.sh` para ignorar `domain/entities/*.entity.ts`.

---

## 📚 Referencias

- **Lecciones Aprendidas**: `docs/LECCIONES_APRENDIDAS.md`
- **Informe de Causas Raíz**: `INFORME_CAUSAS_RAIZ_FALLOS_SPRINT3.md`
- **Checklist Pre-Sprint**: `docs/CHECKLIST_PRE_SPRINT.md`
- **Framework Protocol**: `docs/INICIALIZACION_FRAMEWORK.md`
- **Herramientas Preventivas**: `docs/COMO_USAR_HERRAMIENTAS_PREVENTIVAS.md`

---

## 🔄 Mantenimiento del Enforcement System

### Actualizar Hooks

```bash
# 1. Modificar hook en scripts/hooks/
nano scripts/hooks/pre-commit

# 2. Reinstalar hooks
bash scripts/install-git-hooks.sh

# 3. Verificar que funcione
git add .
git commit -m "test"
```

### Agregar Nuevo GATE

Para agregar un nuevo GATE al pre-push o baseline enforcer:

1. Editar `scripts/hooks/pre-push` o `scripts/enforce-sprint-baseline.sh`
2. Agregar sección de GATE con formato:
   ```bash
   echo "📍 GATE X: Nombre del Gate"
   # ... validación ...
   if [ validación exitosa ]; then
     echo "  ✅ Check: PASSED"
   else
     echo "  ❌ Check: FAILED"
     GATE_FAILURES=$((GATE_FAILURES + 1))
   fi
   ```
3. Documentar el nuevo GATE en esta documentación
4. Comunicar al equipo

---

**Última actualización**: 2026-03-30
**Próxima revisión**: Sprint 4 start

---

## 🎯 Conclusión

Este sistema de enforcement en 5 capas **GARANTIZA** que los 6 errores críticos de Sprint 3 **NUNCA vuelvan a ocurrir**:

1. ✅ Password hashing bug → Detectado por pre-commit (mappers validation)
2. ✅ Duplicate entities → Detectado por entity validation script + pre-commit
3. ✅ Broken imports → Detectado por backend compilation check
4. ✅ Stale dist/ → Detectado por entity validation script
5. ✅ ValidationPipe hang → Detectado por baseline enforcer (backend start check)
6. ✅ Navigation race condition → Detectado por frontend tests + linting

**NINGUNO de estos errores puede llegar a producción** con este sistema activo.

**Uso correcto = Calidad garantizada.**

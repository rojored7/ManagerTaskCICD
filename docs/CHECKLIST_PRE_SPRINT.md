# Checklist Pre-Sprint - OBLIGATORIO

**Ejecutar ANTES de comenzar CUALQUIER sprint para evitar problemas conocidos.**

---

## ⚡ Quick Start (5 minutos)

```bash
# 1. Validaciones automáticas
bash scripts/validate-entities.sh

# 2. Installar Git Hooks (una sola vez)
bash scripts/install-git-hooks.sh

# 3. Verificar infraestructura
docker ps | grep -E "(postgres|redis)"

# 4. Verificar tests baseline
cd backend && npm test
cd ../frontend && npm test

# 5. Si TODO está ✅, continuar con el sprint
```

---

## 📋 Checklist Completo

### 1️⃣ Infraestructura (GATE 1)

| Check | Comando | Expected | Actual |
|-------|---------|----------|--------|
| PostgreSQL UP | `docker ps \| grep postgres` | `healthy` | □ |
| Redis UP | `docker ps \| grep redis` | `healthy` | □ |
| Puertos libres | `netstat -ano \| findstr "8010 3010"` | Sin conflictos | □ |

**Si falla**: `docker-compose up -d`

---

### 2️⃣ Backend Baseline (GATE 2)

| Check | Comando | Expected | Actual |
|-------|---------|----------|--------|
| Dependencies OK | `cd backend && npm install` | 0 vulnerabilities | □ |
| Compilation | `npm run build` | 0 errors | □ |
| Unit Tests | `npm test` | 100% passing | □ |
| Linting | `npm run lint` | 0 errors/warnings | □ |
| Entities validadas | `bash ../scripts/validate-entities.sh` | ✅ PASS | □ |

**Si falla compilación**:
```bash
rm -rf dist node_modules
npm install
npm run build
```

**Si fallan tests**:
```bash
# Ver tests específicos que fallan
npm test -- --verbose

# Limpiar DB y reintentar
docker exec taskmanager-postgres psql -U taskmanager_user -d taskmanager_dev \
  -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public;"
```

---

### 3️⃣ Frontend Baseline (GATE 3)

| Check | Comando | Expected | Actual |
|-------|---------|----------|--------|
| Dependencies OK | `cd frontend && npm install` | 0 vulnerabilities | □ |
| Compilation | `npm run build` | 0 errors | □ |
| Unit Tests | `npm test` | 100% passing | □ |
| Linting | `npm run lint` | 0 errors/warnings | □ |
| Type Check | `npm run type-check` | 0 errors | □ |

**Si falla type-check**:
```bash
# Ver errores específicos
npx tsc --noEmit

# Verificar tsconfig.json
cat tsconfig.json
```

---

### 4️⃣ Esquema de Base de Datos (GATE 4)

| Check | Comando | Expected | Actual |
|-------|---------|----------|--------|
| Tablas existen | `docker exec taskmanager-postgres psql -U taskmanager_user -d taskmanager_dev -c "\dt"` | users, tasks, projects | □ |
| Users columnas | `docker exec taskmanager-postgres psql -U taskmanager_user -d taskmanager_dev -c "SELECT COUNT(*) FROM information_schema.columns WHERE table_name = 'users';"` | ~23 columnas | □ |
| Sin duplicados | Verificar que NO aparezca: `hashedPassword`, columnas repetidas | Clean | □ |

**Si hay duplicados**:
```bash
# Dropear y recrear
docker exec taskmanager-postgres psql -U taskmanager_user -d taskmanager_dev \
  -c "DROP TABLE IF EXISTS users CASCADE; DROP TABLE IF EXISTS tasks CASCADE; DROP TABLE IF EXISTS projects CASCADE;"

# Reiniciar backend para recrear
cd backend
rm -rf dist
taskkill /F /IM node.exe  # Windows
# o killall node  # Linux/Mac
PORT=8010 npm run start:dev
```

---

### 5️⃣ Git Hooks (GATE 5)

| Check | Comando | Expected | Actual |
|-------|---------|----------|--------|
| Pre-commit instalado | `ls -la .git/hooks/pre-commit` | Archivo existe | □ |
| Pre-commit ejecutable | `test -x .git/hooks/pre-commit && echo OK` | OK | □ |
| Validación funciona | `bash .git/hooks/pre-commit` | ✅ PASS | □ |

**Si falla**:
```bash
bash scripts/install-git-hooks.sh
```

---

### 6️⃣ Variables de Entorno (GATE 6)

| Check | Archivo | Variable | Expected | Actual |
|-------|---------|----------|----------|--------|
| Backend .env | `backend/.env` | NODE_ENV | `development` | □ |
| Backend .env | `backend/.env` | PORT | `8010` | □ |
| Backend .env | `backend/.env` | DB_PORT | `5434` | □ |
| Backend .env | `backend/.env` | REDIS_PORT | `6381` | □ |

**Verificar**:
```bash
cd backend
grep -E "(NODE_ENV|PORT|DB_PORT|REDIS_PORT)" .env
```

---

### 7️⃣ Tests E2E Baseline (GATE 7)

| Check | Comando | Expected | Actual |
|-------|---------|----------|--------|
| Backend arranca | `cd backend && PORT=8010 npm run start:dev` | No hangs | □ |
| Frontend arranca | `cd frontend && npm run dev` | Port 3010 | □ |
| E2E Auth pasan | `cd frontend && npx playwright test e2e/sprint2-auth.spec.ts` | 6/6 passing | □ |

**Si fallan E2E**:
```bash
# Ver screenshots de fallas
ls -la frontend/test-results/

# Ver log detallado
npx playwright test --debug
```

---

## ✅ Checklist de Validación Final

Antes de empezar el sprint, TODOS estos deben ser ✅:

- [ ] Infraestructura UP (Postgres + Redis healthy)
- [ ] Backend compila (0 errors)
- [ ] Frontend compila (0 errors)
- [ ] Backend tests pasan (100%)
- [ ] Frontend tests pasan (100%)
- [ ] Entities validadas (sin duplicados)
- [ ] Git hooks instalados
- [ ] E2E auth tests pasan (6/6)
- [ ] Esquema DB limpio (~23 columnas en users)
- [ ] Variables de entorno correctas

---

## 🚨 Si CUALQUIER check falla:

1. **NO CONTINUAR CON EL SPRINT**
2. Corregir el problema usando las instrucciones de cada sección
3. Volver a ejecutar el checklist completo
4. Solo continuar cuando TODOS los checks sean ✅

---

## 🎯 Tiempo Estimado

- **Primera vez**: ~15 minutos
- **Sprints subsiguientes**: ~5 minutos

---

## 📝 Registro de Ejecución

**Sprint**: ___________
**Fecha**: ___________
**Ejecutado por**: ___________

**Resultado**:
- [ ] ✅ Todos los gates pasaron
- [ ] ❌ Hubo issues (documentar abajo)

**Issues encontrados** (si aplica):
```
1.
2.
3.
```

**Acciones tomadas**:
```
1.
2.
3.
```

---

**Próxima revisión**: Antes de Sprint ___

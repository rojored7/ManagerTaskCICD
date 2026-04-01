# Cómo Usar las Herramientas Preventivas

**Estas herramientas previenen los 6 errores críticos que encontramos en Sprint 3.**

---

## 🚀 Setup Inicial (Una Sola Vez)

```bash
# 1. Instalar Git Hooks
bash scripts/install-git-hooks.sh

# Verás:
# ✅ Pre-commit hook instalado
# ✅ Script validate-entities.sh ahora es ejecutable
```

Esto instala:
- Pre-commit hook que valida antes de cada `git commit`
- Hace ejecutables los scripts de validación

---

## 📋 Uso Diario

### Antes de Cada Sprint (OBLIGATORIO)

```bash
# Ejecutar checklist completo
bash scripts/validate-entities.sh
```

**Si sale ✅ VALIDACIÓN EXITOSA**: Continuar con el sprint

**Si sale ❌ VALIDACIÓN FALLIDA**: Corregir problemas primero

---

### Antes de Cada Commit (AUTOMÁTICO)

El pre-commit hook se ejecuta automáticamente cuando haces:

```bash
git add .
git commit -m "mensaje"
```

**Validará**:
- ✅ Entities sin duplicados
- ✅ Backend compila
- ✅ No commitear `.env`
- ✅ No commitear `dist/`
- ✅ Mappers usan `getHashedValue()`

**Si pasa**: Commit se crea normalmente

**Si falla**: Commit bloqueado hasta corregir

**Bypass de emergencia** (solo usar si sabes lo que haces):
```bash
git commit --no-verify -m "emergencia"
```

---

## 🔧 Comandos Individuales

### 1. Validar Entities

```bash
bash scripts/validate-entities.sh
```

**Detecta**:
- Entities duplicadas
- Entities en rutas obsoletas (`/entities/`)
- Imports rotos
- Entities obsoletas en `dist/`
- Columnas obsoletas (`hashedPassword`)

**Tiempo**: ~2 segundos

---

### 2. Limpiar Dist y Recompilar

```bash
cd backend
rm -rf dist
npm run build
```

**Cuándo usar**:
- Después de eliminar entities
- Después de cambios estructurales
- Si TypeORM carga entities viejas

**Tiempo**: ~30 segundos

---

### 3. Limpiar DB y Recrear Esquema

```bash
# Dropear tablas
docker exec taskmanager-postgres psql -U taskmanager_user -d taskmanager_dev \
  -c "DROP TABLE IF EXISTS users CASCADE; DROP TABLE IF EXISTS tasks CASCADE; DROP TABLE IF EXISTS projects CASCADE;"

# Limpiar dist
cd backend && rm -rf dist && npm run build

# Reiniciar backend (recreará tablas)
taskkill /F /IM node.exe  # Windows
# o killall node  # Linux/Mac

PORT=8010 npm run start:dev
```

**Cuándo usar**:
- Esquema DB corrupto (columnas duplicadas)
- Migraciones fallidas
- Reset completo de DB

**Tiempo**: ~1 minuto

---

## 📊 Interpretando Resultados

### Validación Exitosa ✅

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅✅✅ VALIDACIÓN EXITOSA: Estructura de entities correcta
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**Acción**: Continuar con el desarrollo

---

### Validación Fallida ❌

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
❌❌❌ VALIDACIÓN FALLIDA: 4 problemas detectados
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

**Acción**: Leer los errores arriba y corregirlos

**Errores Comunes**:

#### Error: "Entities duplicadas detectadas"
```
❌ ERROR: Entities duplicadas detectadas:
user.entity.ts

Archivos encontrados:
backend/src/modules/user/domain/entities/user.entity.ts
backend/src/modules/user/infrastructure/persistence/user.entity.ts
```

**Solución**: Esto es normal en Clean Architecture. Domain entities son diferentes a TypeORM entities. El script necesita ajustarse (ver nota abajo).

---

#### Error: "Entities en ruta obsoleta /entities/"
```
⚠️  WARNING: Entities en ruta obsoleta /entities/:
backend/src/modules/task/infrastructure/persistence/entities/task.entity.ts
```

**Problema REAL**: TypeORM entity en subcarpeta `/entities/`

**Solución**:
```bash
# Mover entity a ruta correcta
mv backend/src/modules/task/infrastructure/persistence/entities/task.entity.ts \
   backend/src/modules/task/infrastructure/persistence/task.entity.ts

# Actualizar imports en otros archivos
grep -r "from '.*\/entities\/task.entity'" backend/src
# Cambiar cada uno a la nueva ruta
```

---

#### Error: "Imports que apuntan a /entities/"
```
⚠️  WARNING: Imports que apuntan a /entities/ (ruta obsoleta):
backend/src/modules/task/task.module.ts:import { TaskEntity } from './infrastructure/persistence/entities/task.entity';
```

**Problema REAL**: Import apunta a ruta vieja

**Solución**: Actualizar el import
```typescript
// Antes
import { TaskEntity } from './infrastructure/persistence/entities/task.entity';

// Después
import { TaskEntity } from './infrastructure/persistence/task.entity';
```

---

#### Error: "Entities obsoletas en dist/"
```
⚠️  WARNING: Entities obsoletas en dist/ compilado:
backend/dist/modules/task/infrastructure/persistence/entities/task.entity.js
```

**Problema REAL**: Dist tiene archivos viejos

**Solución**:
```bash
cd backend
rm -rf dist
npm run build
```

---

## 🎯 Workflow Recomendado

### Cada Sprint:

```bash
# 1. Antes de empezar
bash scripts/validate-entities.sh

# 2. Si falla, corregir y volver a validar
# (repetir hasta que pase)

# 3. Desarrollo normal...

# 4. Antes de commitear (automático)
git add .
git commit -m "feat: nueva funcionalidad"
# Pre-commit hook valida automáticamente

# 5. Si pre-commit falla
# Corregir y volver a commitear
```

---

## 📚 Documentación Relacionada

- **Lecciones Aprendidas**: `docs/LECCIONES_APRENDIDAS.md`
- **Checklist Pre-Sprint**: `docs/CHECKLIST_PRE_SPRINT.md`
- **Framework Protocol**: `docs/INICIALIZACION_FRAMEWORK.md`

---

## ⚠️ Nota Importante Sobre Domain vs TypeORM Entities

**El script detectará "duplicados" entre**:
- `domain/entities/user.entity.ts` (Domain Entity - lógica de negocio)
- `infrastructure/persistence/user.entity.ts` (TypeORM Entity - base de datos)

**Esto es NORMAL en Clean Architecture** y no es un error.

**Qué SÍ es error**:
- Dos TypeORM entities para la misma tabla
- Ejemplo: `infrastructure/persistence/user.entity.ts` Y `infrastructure/persistence/entities/user.entity.ts`

**Ajuste futuro del script**: Filtrar para ignorar domain entities y solo validar TypeORM entities.

---

## 🐛 Troubleshooting

### "bash: scripts/validate-entities.sh: Permission denied"

**Solución**:
```bash
chmod +x scripts/validate-entities.sh
```

### "Pre-commit hook no se ejecuta"

**Verificar**:
```bash
ls -la .git/hooks/pre-commit
```

**Si no existe**:
```bash
bash scripts/install-git-hooks.sh
```

### "Backend no compila después de limpiar dist"

**Verificar**:
```bash
cd backend
npm install  # Reinstalar dependencias
npm run build
```

---

**Última actualización**: 2026-03-30

# Lecciones Aprendidas - Sprint 3 Wave 5

**Fecha**: 2026-03-30
**Contexto**: Debugging de tests E2E fallidos por bugs en password hashing y entities duplicadas

---

## 🎓 Lecciones Críticas

### 1. Entities Duplicadas en TypeORM Causan Esquemas Corruptos

**Problema**:
- Dos archivos `UserEntity` en rutas diferentes:
  - `user/infrastructure/persistence/user.entity.ts` (correcto)
  - `user/infrastructure/persistence/entities/user.entity.ts` (obsoleto)
- TypeORM cargó AMBOS, creando esquema con 38 columnas (duplicadas)

**Síntomas**:
- Tabla `users` con columnas duplicadas: `password` y `hashedPassword`, `email` y `email`, etc.
- Migraciones extrañas: `ALTER TABLE users ADD email... ALTER TABLE users DROP email... ALTER TABLE users ADD email...`

**Prevención**:
```bash
# Ejecutar ANTES de cada sprint:
bash scripts/validate-entities.sh
```

**Regla**:
- ✅ **UNA entity por tabla**
- ✅ Ubicación: `modules/{module}/infrastructure/persistence/{entity}.entity.ts`
- ❌ NO crear subcarpetas `/entities/` dentro de `/persistence/`

---

### 2. Dist Compilado Puede Persistir Código Eliminado

**Problema**:
- Eliminamos `user/infrastructure/persistence/entities/user.entity.ts` del source
- TypeORM seguía cargando `dist/user/infrastructure/persistence/entities/user.entity.js` compilado
- El esquema corrupto persistía

**Solución**:
```bash
cd backend
rm -rf dist
npm run build
```

**Prevención**:
- Siempre limpiar `dist/` después de eliminar archivos importantes
- Agregar al pre-commit hook: validar que no haya entities obsoletas en dist/

**Regla**:
- Después de eliminar entities: `rm -rf dist && npm run build`
- Después de cambios estructurales mayores: reiniciar servidor completamente

---

### 3. Mappers Async Requieren Await en VOs con Métodos Async

**Problema**:
```typescript
// ❌ INCORRECTO
private toEntity(user: User): UserEntity {
  entity.password = user.password.value; // Raw value, no hash
}
```

**Causa**:
- El Password VO tiene método `getHashedValue()` que es **async**
- El mapper usaba `.value` (raw) en vez de `.getHashedValue()` (hashed)
- Database constraint violation: `null value in column "hashedPassword"`

**Solución**:
```typescript
// ✅ CORRECTO
private async toEntity(user: User): Promise<UserEntity> {
  entity.password = await user.password.getHashedValue(); // Hashed value
}

async save(user: User): Promise<User> {
  const entity = await this.toEntity(user); // Await mapper
  // ...
}
```

**Regla**:
- Si un VO tiene métodos async (ej. hashing, encryption), el mapper DEBE ser async
- NUNCA usar `.value` directamente en VOs que requieren transformación async

---

### 4. ValidationPipe Puede Causar Hangs Indefinidos

**Problema**:
- Backend se colgaba en `app.listen()` con ValidationPipe habilitado
- Error engañoso: "class-validator package is missing" (pero estaba instalado)

**Intentos fallidos**:
```typescript
// ❌ Hang indefinido
app.useGlobalPipes(new ValidationPipe({ transform: true }));

// ❌ También hang
@UsePipes(ValidationPipe)
async register(@Body() dto: RegisterDto) { ... }
```

**Solución temporal**:
- Deshabilitar ValidationPipe completamente
- Validar manualmente en controllers o usar pipes custom

**Regla**:
- Si ValidationPipe causa hangs: usar validación manual con class-validator directamente
- Investigar conflictos con otras dependencias (Helmet, CORS, etc.)

---

### 5. Navigation Race Conditions en React Router

**Problema**:
```typescript
// AuthContext.tsx línea 121
const login = async (credentials) => {
  // ... login logic ...
  navigate('/dashboard'); // ❌ Conflict con LoginPage
}

// LoginPage.tsx línea 46
const onSubmit = async (data) => {
  await login(data);
  navigate('/dashboard'); // ❌ Race condition!
}
```

**Síntoma**:
- Login exitoso pero página quedaba en `/login`
- Tests E2E fallaban en redirect

**Solución**:
```typescript
// AuthContext.tsx
const login = async (credentials) => {
  // ... login logic ...
  // ✅ NO navegar aquí, dejar que el componente lo maneje
}

// LoginPage.tsx (único responsable de navegación)
const onSubmit = async (data) => {
  await login(data);
  navigate(location.state?.from || '/dashboard'); // ✅ Una sola navegación
}
```

**Regla**:
- **Separation of Concerns**: Contexts manejan estado, Components manejan navegación
- Una sola llamada a `navigate()` por flujo de usuario

---

### 6. Imports Rotos Después de Refactoring

**Problema**:
```typescript
// task.entity.ts
import { UserEntity } from '../../../../user/infrastructure/persistence/entities/user.entity';
//                                                                         ^^^^^^^^^ Ya no existe
```

**Causa**:
- Eliminamos `/entities/` subfolder
- Los imports seguían apuntando a la ruta vieja
- TypeScript error: `TS2307: Cannot find module`

**Solución**:
```typescript
// ✅ Import correcto
import { UserEntity } from '../../../../user/infrastructure/persistence/user.entity';
```

**Prevención**:
- Usar búsqueda global después de mover/eliminar archivos:
  ```bash
  grep -r "from '.*\/entities\/.*\.entity'" backend/src
  ```
- Pre-commit hook detecta estos imports obsoletos

---

## 🛠️ Herramientas Preventivas Creadas

### 1. Script de Validación de Entities
**Archivo**: `scripts/validate-entities.sh`

**Detecta**:
- ✅ Entities duplicadas
- ✅ Entities en rutas obsoletas (`/entities/`)
- ✅ Imports rotos
- ✅ Entities obsoletas en `dist/`
- ✅ Columnas obsoletas (`hashedPassword`)

**Uso**:
```bash
bash scripts/validate-entities.sh
```

---

### 2. Pre-Commit Hook
**Archivo**: `scripts/hooks/pre-commit`

**Valida antes de cada commit**:
- ✅ Estructura de entities correcta
- ✅ Backend compila (0 errores)
- ✅ No commitear archivos `.env`
- ✅ No commitear `dist/` compilado
- ✅ Mappers usan `getHashedValue()` correctamente
- ⚠️ Console.log warnings

**Instalación**:
```bash
bash scripts/install-git-hooks.sh
```

**Bypass (solo emergencias)**:
```bash
git commit --no-verify -m "mensaje"
```

---

## 📋 Checklist Pre-Sprint (OBLIGATORIO)

Ejecutar **ANTES de comenzar cualquier sprint**:

### ✅ Validación de Estructura
```bash
# 1. Validar entities
bash scripts/validate-entities.sh

# 2. Verificar compilación limpia
cd backend && rm -rf dist && npm run build

# 3. Verificar tests pasan
npm test

# 4. Verificar esquema DB limpio
docker exec taskmanager-postgres psql -U taskmanager_user -d taskmanager_dev \
  -c "SELECT COUNT(*) FROM information_schema.columns WHERE table_name = 'users';"
# Debe mostrar ~23 columnas (no 38)
```

### ✅ Validación de Configuración
```bash
# 5. Verificar puertos correctos en .env
grep PORT backend/.env
# Backend: 8010, Frontend: 3010

# 6. Verificar infraestructura UP
docker ps | grep -E "(postgres|redis)"
# Ambos deben estar "healthy"

# 7. Verificar NODE_ENV
grep NODE_ENV backend/.env
# Debe ser: development
```

### ✅ Validación de Dependencias
```bash
# 8. Verificar node_modules actualizados
cd backend && npm install
cd ../frontend && npm install

# 9. Verificar ValidationPipe status
grep -A5 "ValidationPipe" backend/src/main.ts
# Debe estar comentado/deshabilitado si causa issues
```

---

## 🔄 Proceso de Recuperación ante Errores

### Si encuentras esquema DB corrupto:
```bash
# 1. Dropear tablas
docker exec taskmanager-postgres psql -U taskmanager_user -d taskmanager_dev \
  -c "DROP TABLE IF EXISTS users CASCADE; DROP TABLE IF EXISTS tasks CASCADE; DROP TABLE IF EXISTS projects CASCADE;"

# 2. Limpiar dist
cd backend && rm -rf dist && npm run build

# 3. Matar todos los procesos node
taskkill /F /IM node.exe  # Windows
# o
killall node  # Linux/Mac

# 4. Reiniciar backend
cd backend && PORT=8010 npm run start:dev

# 5. Verificar esquema recreado correctamente
docker exec taskmanager-postgres psql -U taskmanager_user -d taskmanager_dev \
  -c "\d users"
```

---

## 📊 Métricas de Calidad

Después de implementar estas lecciones, **SIEMPRE verificar**:

| Métrica | Target | Comando |
|---------|--------|---------|
| Tests E2E Auth | 100% passing | `npx playwright test e2e/sprint2-auth.spec.ts` |
| Backend Unit Tests | 100% passing | `cd backend && npm test` |
| Frontend Unit Tests | 100% passing | `cd frontend && npm test` |
| Compilación Backend | 0 errors | `cd backend && npm run build` |
| Compilación Frontend | 0 errors | `cd frontend && npm run build` |
| Linting | 0 errors | `npm run lint` |

---

## 🎯 Reglas de Oro

1. **UNA entity por tabla** - Sin duplicados, sin subcarpetas `/entities/`
2. **Limpiar dist/ después de cambios estructurales** - `rm -rf dist && npm run build`
3. **Mappers async para VOs async** - `await password.getHashedValue()`
4. **Una llamada a navigate()** - Evitar race conditions
5. **Validar ANTES de commitear** - Pre-commit hooks activos
6. **100% o nada** - No aceptar tests "casi pasando"

---

## 📚 Referencias

- **Script validación**: `scripts/validate-entities.sh`
- **Pre-commit hook**: `scripts/hooks/pre-commit`
- **Instalador hooks**: `scripts/install-git-hooks.sh`
- **Framework protocol**: `docs/INICIALIZACION_FRAMEWORK.md`
- **CLAUDE.md backend**: `backend/CLAUDE.md`

---

**Última actualización**: 2026-03-30
**Próxima revisión**: Inicio de Sprint 4

# Quick Start Guide - Framework de Desarrollo Sprint

## TL;DR - Inicio Rápido

Si necesitas empezar YA, sigue estos pasos:

### 1. Lee el Plan Completo (10-15 min)
```bash
# Abrir en tu editor favorito
code docs/PLAN_DESARROLLO_SPRINT.md

# O leer en navegador
start docs/PLAN_DESARROLLO_SPRINT.md
```

### 2. Verifica el Estado Actual
```bash
# En Windows
scripts\health-check.bat

# En Git Bash / WSL / Linux
./scripts/health-check.sh
```

**Resultado esperado**:
- Si todo está ✅: Continuar con desarrollo
- Si hay ❌: Arreglar primero (ver troubleshooting)

### 3. Ejecuta Próximo Sprint

Sigue el protocolo wave por wave descrito en `docs/PLAN_DESARROLLO_SPRINT.md`

---

## Documentación Disponible

### Documentos Principales

| Documento | Propósito | Cuándo Leer |
|-----------|-----------|-------------|
| `PLAN_DESARROLLO_SPRINT.md` | Plan completo y exhaustivo | Antes de iniciar cualquier sprint |
| `SPRINT_DEVELOPMENT_FRAMEWORK_SUMMARY.md` | Resumen ejecutivo | Para entender el framework rápidamente |
| `QUICK_START_GUIDE.md` | Esta guía | Para empezar inmediatamente |
| `SPRINT_1_FINAL_REPORT.md` | Reporte Sprint 1 | Para entender qué salió mal |

### Scripts

| Script | Plataforma | Uso |
|--------|------------|-----|
| `scripts/README.md` | Todas | Documentación de scripts |
| `scripts/health-check.*` | Win/Linux | Verificar servicios UP |
| `scripts/smoke-test-backend.*` | Win/Linux | Validar backend funcional |
| `scripts/smoke-test-frontend.*` | Win/Linux | Validar frontend carga |
| `scripts/smoke-test-api.sh` | Bash | Validar API endpoints |
| `scripts/validate-wave.sh` | Bash | Validar wave completo |

---

## Workflow Recomendado

### Para Sprint Nuevo

```mermaid
graph TD
    A[Leer PLAN_DESARROLLO_SPRINT.md] --> B[Verificar Pre-Sprint Checklist]
    B --> C[Wave 1: Infrastructure]
    C --> D{GATE 1 Pass?}
    D -->|No| C
    D -->|Yes| E[Wave 2: Domain]
    E --> F{GATE 2 Pass?}
    F -->|No| E
    F -->|Yes| G[Wave 3: Application]
    G --> H{GATE 3 Pass?}
    H -->|No| G
    H -->|Yes| I[Wave 4: API]
    I --> J{GATE 4 Pass?}
    J -->|No| I
    J -->|Yes| K[Wave 5: Frontend]
    K --> L{GATE 5 Pass?}
    L -->|No| K
    L -->|Yes| M[Validación Final]
    M --> N{100% Complete?}
    N -->|No| O[Fix Issues]
    O --> M
    N -->|Yes| P[Sprint DONE!]
```

### Para Arreglar Sprint 1

```bash
# 1. Diagnosticar problema backend
cd backend
npm run start:dev
# Revisar logs de error

# 2. Ver troubleshooting
# Leer sección "Problema: Backend no arranca" en PLAN_DESARROLLO_SPRINT.md

# 3. Aplicar fix
# Ejemplo: npm install class-validator class-transformer

# 4. Re-validar
cd ..
scripts\health-check.bat
scripts\smoke-test-backend.bat

# 5. Si pasa, continuar con E2E
npm run test:e2e

# 6. Generar reporte final
# Usar checklist "Sprint Complete"
```

---

## Checklists Esenciales

### Pre-Sprint
```
[ ] Sprint plan existe en 09_sprint_plan/sprint_0X/
[ ] User stories en 07_user_stories/
[ ] Implementation breakdown en 08_implementation_breakdown/
[ ] Equipo entiende arquitectura
[ ] Git branch creado
```

### Post-Sprint (Must Pass)
```
[ ] Todos los waves 1-5 completos
[ ] Todos los GATES pasados
[ ] Tests: Unit ✅ Integration ✅ E2E ✅
[ ] Backend arranca ✅
[ ] Frontend carga ✅
[ ] Smoke tests ✅
[ ] Manual validation ✅
[ ] Sin errores en logs ✅
```

---

## Comandos Frecuentes

### Desarrollo

```bash
# Levantar infraestructura
docker-compose up -d

# Backend
cd backend
npm run start:dev

# Frontend
cd frontend
npm run dev

# Tests
npm test                    # Unit tests
npm run test:integration    # Integration tests
npm run test:e2e           # E2E tests
```

### Validación

```bash
# Health check
scripts\health-check.bat

# Smoke tests
scripts\smoke-test-backend.bat
scripts\smoke-test-frontend.bat
bash scripts/smoke-test-api.sh    # Requiere Git Bash

# Validar wave
bash scripts/validate-wave.sh 3   # Requiere Git Bash
```

### Troubleshooting

```bash
# Ver logs backend
cd backend
npm run start:dev 2>&1 | tee backend.log

# Ver servicios Docker
docker-compose ps
docker-compose logs postgres
docker-compose logs redis

# Verificar puertos
netstat -ano | findstr :8010
netstat -ano | findstr :3010

# Limpiar y reiniciar
docker-compose down
docker-compose up -d
```

---

## Preguntas Frecuentes

### ¿Por qué tantos niveles de testing?

**Respuesta**: Porque TDD solo garantiza código correcto, NO que el sistema funcione.

```
TDD (Unit Tests)          → Código correcto ✅
Integration Tests         → Servicios se comunican ✅
Smoke Tests              → Sistema arranca ✅
E2E Tests                → Flujos completos funcionan ✅
```

### ¿Qué es un GATE?

**Respuesta**: Un checkpoint BLOQUEANTE. Si falla, NO puedes avanzar al siguiente wave.

**Ejemplo**: GATE 3.4 (Backend arranca)
- Si backend NO arranca → BLOQUEADO
- No importa si todos los tests pasan
- Debes arreglar el problema primero

### ¿Cuándo está completo un sprint?

**Respuesta**: SOLO cuando:
```
✅ Tests pasan (100%)
✅ Backend arranca
✅ Frontend carga
✅ API responde
✅ Smoke tests pass
✅ Manual validation completa
```

**NO está completo si**:
```
❌ Tests pasan pero backend no arranca
❌ Backend arranca pero API no responde
❌ API responde pero frontend no carga
❌ Frontend carga pero con errores
```

### ¿Qué hacer si un GATE falla?

**Pasos**:
1. ❌ Marcar GATE como FAILED
2. 🔴 BLOQUEAR avance al siguiente wave
3. 🔍 Diagnosticar problema (ver troubleshooting)
4. 🛠️ Arreglar problema
5. 🔄 Re-ejecutar validación del GATE
6. ✅ Si pasa, continuar al siguiente wave

### ¿Debo seguir el orden de waves?

**Respuesta**: SÍ, SIEMPRE. El orden es:

```
Wave 1 (Infrastructure) →
Wave 2 (Domain) →
Wave 3 (Application) →
Wave 4 (API) →
Wave 5 (Frontend)
```

**NO puedes**:
- Hacer frontend antes de backend
- Hacer API antes de domain
- Saltarte infrastructure

**Cada wave depende de la anterior.**

### ¿Puedo usar solo TDD sin smoke tests?

**Respuesta**: NO. Lección de Sprint 1:
- Todos los tests pasaban (239/239)
- Backend no arrancaba
- Sprint incompleto

**TDD + Smoke Tests = Sistema funcional garantizado**

---

## Errores Comunes

### ❌ "Tests pasan pero backend no arranca"

**Diagnóstico**:
```bash
cd backend
npm run start:dev
# Ver error específico
```

**Soluciones comunes**:
- Instalar dependencias faltantes
- Verificar .env configurado
- Verificar puerto no ocupado
- Revisar imports en modules

**Ver**: Sección "Troubleshooting" en PLAN_DESARROLLO_SPRINT.md

### ❌ "Docker services unhealthy"

**Diagnóstico**:
```bash
docker-compose ps
docker-compose logs <service-name>
```

**Soluciones comunes**:
- Reiniciar servicios: `docker-compose restart`
- Verificar puertos disponibles
- Revisar healthchecks en docker-compose.yml

### ❌ "E2E tests fallan"

**Diagnóstico**:
1. Verificar backend corriendo: `curl http://localhost:8010/health`
2. Verificar frontend corriendo: `curl http://localhost:3010`
3. Ejecutar en modo debug: `npx playwright test --debug`

**Soluciones comunes**:
- Iniciar backend/frontend primero
- Aumentar timeouts
- Verificar selectores en tests

---

## Recursos Adicionales

### Para Profundizar

1. **Domain-Driven Design (DDD)**:
   - Leer: `04_architecture_decision.md`
   - Leer: `05_service_design.md`

2. **Test-Driven Development (TDD)**:
   - Ver ejemplos en `PLAN_DESARROLLO_SPRINT.md`
   - Ciclo: RED → GREEN → REFACTOR

3. **Clean Architecture**:
   - Backend: Domain → Application → Infrastructure → API
   - Dependencias: Siempre hacia el dominio

### Herramientas Recomendadas

- **Backend**: NestJS + Jest + TypeORM
- **Frontend**: React + Vitest + Playwright
- **Infrastructure**: Docker + PostgreSQL + Redis
- **Testing**: Jest, Vitest, Playwright, Supertest

---

## Checklist de Inicio

Antes de comenzar tu próximo sprint:

```
[ ] He leído PLAN_DESARROLLO_SPRINT.md completo
[ ] Entiendo la pirámide de testing (4 niveles)
[ ] Entiendo el sistema de GATES
[ ] Entiendo la Definition of Done (6 checkpoints)
[ ] He probado los scripts de validación
[ ] Tengo Docker funcionando
[ ] Tengo Node.js + npm instalados
[ ] Backend actual arranca (si aplicable)
[ ] Frontend actual carga (si aplicable)
```

**Solo entonces**: Listo para empezar sprint

---

## Próximos Pasos

### Ahora Mismo

1. **Leer plan completo** (15-20 min):
   ```bash
   code docs/PLAN_DESARROLLO_SPRINT.md
   ```

2. **Probar scripts** (5 min):
   ```bash
   scripts\health-check.bat
   scripts\smoke-test-backend.bat
   ```

3. **Decidir**:
   - ¿Arreglar Sprint 1?
   - ¿Comenzar Sprint 2 con el framework?

### Esta Semana

1. Aplicar framework en próximo sprint
2. Usar checklists
3. Validar cada GATE
4. Ejecutar smoke tests
5. Confirmar 100% antes de cerrar

### Este Mes

1. Refinar framework según experiencia
2. Crear Functional Validation Agent
3. Automatizar más validaciones
4. Compartir aprendizajes con equipo

---

## Soporte

### ¿Dónde Encontrar Respuestas?

1. **PLAN_DESARROLLO_SPRINT.md**: Plan completo, protocolo, ejemplos
2. **scripts/README.md**: Documentación de scripts
3. **Troubleshooting section**: Problemas comunes y soluciones

### ¿Algo No Funciona?

1. Leer sección "Troubleshooting" del plan
2. Revisar ejemplos de código
3. Verificar pre-requisitos
4. Consultar checklists

---

## Resumen en 30 Segundos

```
Framework de desarrollo sprint = DDD + TDD + Validación Funcional

5 Waves con GATES bloqueantes
6 Checkpoints de Definition of Done
4 Niveles de testing
Scripts de validación automatizados

Objetivo: Garantizar que el sistema FUNCIONE, no solo que tests pasen

Próximo paso: Leer PLAN_DESARROLLO_SPRINT.md
```

---

**¡Éxito en tu próximo sprint!** 🚀

---

**Generado**: 2026-03-23
**Versión**: 1.0
**Basado en**: PLAN_DESARROLLO_SPRINT.md

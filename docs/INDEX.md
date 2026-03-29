# Documentación del Framework de Desarrollo Sprint

## 📚 Índice de Documentación

Este índice te ayudará a encontrar la información que necesitas rápidamente.

---

## 🚀 Empezar Rápido

**¿Primera vez aquí?** Lee estos documentos en este orden:

1. **[QUICK_START_GUIDE.md](QUICK_START_GUIDE.md)** (5 min)
   - Inicio rápido
   - Comandos esenciales
   - FAQs

2. **[SPRINT_DEVELOPMENT_FRAMEWORK_SUMMARY.md](SPRINT_DEVELOPMENT_FRAMEWORK_SUMMARY.md)** (10 min)
   - Resumen ejecutivo
   - Qué se creó y por qué
   - Estructura general

3. **[PLAN_DESARROLLO_SPRINT.md](PLAN_DESARROLLO_SPRINT.md)** (30-45 min)
   - Plan completo y exhaustivo
   - Protocolo detallado
   - Ejemplos de código
   - Checklists completos

---

## 📖 Documentación Principal

### Documentos Core

| Documento | Tamaño | Propósito | Cuándo Leer |
|-----------|--------|-----------|-------------|
| **PLAN_DESARROLLO_SPRINT.md** | ~1,100 líneas | Plan maestro completo | Antes de cada sprint |
| **SPRINT_DEVELOPMENT_FRAMEWORK_SUMMARY.md** | ~400 líneas | Resumen ejecutivo | Para entender el framework |
| **QUICK_START_GUIDE.md** | ~300 líneas | Guía de inicio rápido | Para empezar YA |
| **SPRINT_1_FINAL_REPORT.md** | Existente | Reporte Sprint 1 | Para entender qué salió mal |

### Documentación de Scripts

| Documento | Ubicación | Propósito |
|-----------|-----------|-----------|
| **scripts/README.md** | `../scripts/` | Documentación de scripts de validación |

---

## 🏗️ Estructura del Framework

### Los 3 Pilares

```
┌─────────────────────────────────────────────────┐
│                                                 │
│  1. DDD (Domain-Driven Design)                  │
│     └─ Arquitectura limpia por capas           │
│                                                 │
│  2. TDD (Test-Driven Development)               │
│     └─ Tests primero, código después           │
│                                                 │
│  3. Validación Funcional                        │
│     └─ El sistema REALMENTE funciona           │
│                                                 │
└─────────────────────────────────────────────────┘
```

### Las 5 Waves

```
Wave 1: Infrastructure    (Docker, PostgreSQL, Redis)
    ↓
Wave 2: Domain Layer     (Value Objects, Entities)
    ↓
Wave 3: Application Layer (Use Cases, Services)
    ↓
Wave 4: API Layer        (Controllers, DTOs, Guards)
    ↓
Wave 5: Frontend         (Components, Pages, E2E)
```

### Los 4 Niveles de Testing

```
         ┌─────────────┐
         │  E2E Tests  │ ← Playwright
         ├─────────────┤
         │ Smoke Tests │ ← Scripts bash/bat
         ├─────────────┤
         │ Integration │ ← Jest con servicios reales
         ├─────────────┤
         │ Unit Tests  │ ← Jest/Vitest (TDD)
         └─────────────┘
```

---

## 🔧 Scripts Disponibles

### Scripts de Validación

| Script | Windows | Linux/Mac | Propósito |
|--------|---------|-----------|-----------|
| Health Check | `health-check.bat` | `health-check.sh` | Verificar servicios UP |
| Backend Smoke | `smoke-test-backend.bat` | `smoke-test-backend.sh` | Validar backend funcional |
| Frontend Smoke | `smoke-test-frontend.bat` | `smoke-test-frontend.sh` | Validar frontend carga |
| API Smoke | - | `smoke-test-api.sh` | Validar API endpoints |
| Integration | - | `integration-test.sh` | Ejecutar integration tests |
| Validate Wave | - | `validate-wave.sh` | Validar wave completo |

**Ubicación**: `../scripts/`

**Documentación**: `../scripts/README.md`

---

## 📋 Checklists Disponibles

Todos los checklists están en `PLAN_DESARROLLO_SPRINT.md`:

1. **Checklist: Pre-Sprint**
   - Verificar planes
   - Preparar ambiente
   - Crear branch

2. **Checklist: Wave 1 - Infrastructure**
   - Docker services UP
   - Health checks GREEN
   - Migrations ejecutadas

3. **Checklist: Wave 2 - Domain Layer**
   - Value Objects con TDD
   - Entities con TDD
   - Coverage >80%

4. **Checklist: Wave 3 - Application Layer**
   - Use Cases con TDD
   - Services con TDD
   - **Backend arranca** (CRÍTICO)

5. **Checklist: Wave 4 - API Layer**
   - Controllers con TDD
   - DTOs validados
   - **Smoke tests pass**

6. **Checklist: Wave 5 - Frontend**
   - Components con tests
   - Pages con tests
   - **E2E tests pass**

7. **Checklist: Sprint Complete**
   - Todos los waves ✅
   - Todos los GATES ✅
   - Sistema funcional ✅

---

## 🎯 Definición de Completado (DoD)

Para que un sprint esté **100% COMPLETO**:

```
✅ 1. Code Complete
   - Clean Architecture
   - Sin hardcoded values
   - Sin errores TypeScript/ESLint

✅ 2. Unit Tests Pass
   - 100% passing
   - Coverage >80%
   - TDD aplicado

✅ 3. Integration Tests Pass
   - Servicios reales (DB, Redis)
   - Sin mocks de infraestructura

✅ 4. Smoke Tests Pass
   - Health checks GREEN
   - Servicios arrancan
   - Endpoints responden

✅ 5. Functional Validation Complete
   - Sistema funciona end-to-end
   - Manual validation completa
   - Performance acceptable

✅ 6. Deployment Ready
   - Frontend builds
   - Backend arranca
   - Sin errores en logs
```

**Solo cuando TODOS están ✅**: Sprint completo

---

## 🛠️ Agentes Disponibles

### Agentes Existentes

1. **12-Infrastructure-Development-Agent**
   - Docker, servicios, healthchecks
   - Cuándo: Wave 1

2. **10-Backend-Development-Agent**
   - Backend con TDD estricto
   - Cuándo: Waves 2, 3, 4

3. **13-Backend-Test-Agent**
   - Integration tests backend
   - Cuándo: Después de Wave 3

4. **11-Frontend-Development-Agent**
   - Frontend con tests
   - Cuándo: Wave 5

5. **14-Frontend-Test-Agent**
   - Auditoría tests frontend
   - Cuándo: Después de Wave 5

6. **16-E2E-Test-Agent**
   - Tests end-to-end
   - Cuándo: Final de Wave 5

### Agente Propuesto (Nuevo)

7. **17-Functional-Validation-Agent**
   - Validación funcional del sistema
   - Ejecuta smoke tests
   - Genera functional validation report
   - Cuándo: Al final de cada wave y sprint

---

## 📊 Sistema de GATES

### ¿Qué es un GATE?

Un checkpoint **BLOQUEANTE** que DEBE pasar antes de continuar.

### GATES por Wave

**Wave 1**: 3 GATES (services UP, health GREEN, migrations)
**Wave 2**: 3 GATES (VOs tests, Entities tests, coverage)
**Wave 3**: 4 GATES (Use Cases, Services, Integration, **Backend arranca**)
**Wave 4**: 5 GATES (Controllers, DTOs, Guards, **Smoke tests**, API functional)
**Wave 5**: 5 GATES (Components, Pages, Build, **Frontend carga**, E2E)

**Total**: 20 GATES en un sprint completo

**Regla**: Si un GATE falla → NO avanzar

---

## 🔍 Troubleshooting

Problemas comunes cubiertos en `PLAN_DESARROLLO_SPRINT.md`:

1. Backend no arranca
2. Tests pasan pero backend no funciona
3. E2E tests fallan
4. Frontend carga pero con errores
5. Docker services no healthy
6. Migrations fallan
7. Coverage <80%

**Cada problema incluye**:
- Diagnóstico paso a paso
- Soluciones comunes
- Comandos específicos

---

## 📈 Workflow Recomendado

### Para Nuevo Sprint

```bash
# 1. Leer documentación
cat docs/PLAN_DESARROLLO_SPRINT.md

# 2. Verificar estado actual
scripts\health-check.bat

# 3. Ejecutar Wave 1
# [Desplegar Infrastructure Agent]
bash scripts/validate-wave.sh 1

# 4. Ejecutar Wave 2
# [Desplegar Backend Agent - Domain]
bash scripts/validate-wave.sh 2

# 5. Ejecutar Wave 3
# [Desplegar Backend Agent - Application]
bash scripts/validate-wave.sh 3

# 6. Ejecutar Wave 4
# [Desplegar Backend Agent - API]
bash scripts/validate-wave.sh 4

# 7. Ejecutar Wave 5
# [Desplegar Frontend Agent]
bash scripts/validate-wave.sh 5

# 8. Validación Final
scripts\health-check.bat
scripts\smoke-test-backend.bat
scripts\smoke-test-frontend.bat
bash scripts/smoke-test-api.sh
npm run test:e2e

# 9. Checklist Sprint Complete
# Verificar todos los items ✅
```

---

## 💡 Ejemplos de Código

El documento principal incluye ejemplos completos de:

### Backend
- Value Objects con TDD (Email, Password)
- Entities con TDD (User)
- Use Cases con TDD (RegisterUserUseCase)
- Controllers con TDD (AuthController)
- DTOs con validación (RegisterDto)

### Frontend
- Components con tests (LoginForm)
- Pages con tests (LoginPage)
- API client (axios con interceptors)
- Auth Context (global state)

### Scripts
- health-check.sh/bat
- smoke-test-backend.sh/bat
- smoke-test-api.sh
- validate-wave.sh

**Total**: >20 ejemplos completos y funcionales

---

## 🎓 Conceptos Clave

### DDD (Domain-Driven Design)
- **Capas**: Domain → Application → Infrastructure → API
- **Entidades**: Objetos con identidad única
- **Value Objects**: Objetos inmutables sin identidad
- **Use Cases**: Casos de uso de la aplicación
- **Regla de dependencias**: Siempre hacia el dominio

### TDD (Test-Driven Development)
- **Ciclo**: RED (test falla) → GREEN (test pasa) → REFACTOR (mejorar)
- **Regla**: NUNCA escribir código sin test primero
- **Beneficios**: Diseño mejor, bugs tempranos, confianza en cambios

### Validación Funcional
- **Objetivo**: Verificar que el sistema FUNCIONA en runtime
- **Herramientas**: Smoke tests, health checks, manual validation
- **Regla**: TDD solo no es suficiente, necesitas validación funcional

### Clean Architecture
- **Principio**: Separación de responsabilidades
- **Beneficio**: Código mantenible, testeable, escalable
- **Estructura**: Capas concéntricas con dependencias hacia adentro

---

## 📚 Referencias Externas

### Arquitectura del Proyecto
- `02_domain_model.md` - Modelo de dominio
- `03_context_map.md` - Bounded contexts
- `04_architecture_decision.md` - Decisiones arquitectónicas
- `05_service_design.md` - Diseño de servicios

### Sprint Planning
- `07_user_stories/` - User stories por epic
- `08_implementation_breakdown/` - Breakdown técnico
- `09_sprint_plan/` - Planes de sprint

---

## 🔄 Próximos Pasos

### Inmediato (Hoy)
1. Leer `QUICK_START_GUIDE.md`
2. Probar scripts de validación
3. Revisar estado actual con `health-check`

### Esta Semana
1. Leer `PLAN_DESARROLLO_SPRINT.md` completo
2. Aplicar framework en próximo sprint
3. Usar checklists

### Este Mes
1. Refinar framework según experiencia
2. Crear Functional Validation Agent
3. Automatizar más validaciones

---

## 📝 Changelog del Framework

### v1.0 (2026-03-23)
- ✅ Creado `PLAN_DESARROLLO_SPRINT.md` (plan completo)
- ✅ Creado `SPRINT_DEVELOPMENT_FRAMEWORK_SUMMARY.md` (resumen)
- ✅ Creado `QUICK_START_GUIDE.md` (inicio rápido)
- ✅ Creado 10 scripts de validación (.sh y .bat)
- ✅ Creado `scripts/README.md` (documentación scripts)
- ✅ Definido sistema de GATES (20 gates)
- ✅ Expandido Definition of Done (6 checkpoints)
- ✅ Documentado 7 problemas comunes con soluciones

**Total archivos**: 13 nuevos
**Total líneas**: ~3,000 líneas de documentación y código

---

## 🎯 Objetivo del Framework

```
┌─────────────────────────────────────────────────┐
│                                                 │
│  GARANTIZAR QUE EL SISTEMA FUNCIONE             │
│  NO SOLO QUE LOS TESTS PASEN                    │
│                                                 │
│  Un sprint está 100% completo SOLO cuando:      │
│  - Tests pasan (Unit + Integration + E2E)       │
│  - Backend arranca y responde                   │
│  - Frontend carga sin errores                   │
│  - API endpoints funcionan                      │
│  - Smoke tests pasan                            │
│  - Manual validation completa                   │
│                                                 │
└─────────────────────────────────────────────────┘
```

---

## 📞 Soporte

### ¿Dónde Buscar Ayuda?

1. **QUICK_START_GUIDE.md** → FAQs y comandos rápidos
2. **PLAN_DESARROLLO_SPRINT.md** → Protocolo completo y troubleshooting
3. **scripts/README.md** → Uso de scripts
4. **Este documento** → Navegación y estructura

### ¿Algo Falta?

Si encuentras algo que debería estar documentado:
1. Revisar todos los documentos del índice
2. Buscar en sección "Troubleshooting"
3. Consultar ejemplos de código en el plan

---

## ✅ Verificación Final

Antes de considerar que entiendes el framework:

```
[ ] He leído QUICK_START_GUIDE.md
[ ] He leído SPRINT_DEVELOPMENT_FRAMEWORK_SUMMARY.md
[ ] He leído PLAN_DESARROLLO_SPRINT.md
[ ] Entiendo los 3 pilares (DDD + TDD + Validación Funcional)
[ ] Entiendo las 5 waves
[ ] Entiendo el sistema de GATES
[ ] Entiendo la Definition of Done (6 checkpoints)
[ ] He probado los scripts de validación
[ ] Sé cómo validar un wave completo
[ ] Sé cuándo un sprint está 100% completo
```

**Solo entonces**: Listo para aplicar el framework

---

## 🚀 ¡Comienza Ya!

**Próximo paso**: Leer [QUICK_START_GUIDE.md](QUICK_START_GUIDE.md) (5 minutos)

---

**Generado**: 2026-03-23
**Versión**: 1.0
**Framework**: DDD + TDD + Validación Funcional
**Objetivo**: Sistema que FUNCIONA, no solo tests que pasan

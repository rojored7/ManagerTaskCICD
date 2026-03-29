# Plan de Desarrollo Sprint - Metodología DDD + TDD + Validación Funcional

## Tabla de Contenidos

1. [Introducción](#introducción)
2. [⚠️ PROTOCOLO DE EJECUCIÓN OBLIGATORIO](#️-protocolo-de-ejecución-obligatorio)
3. [Principios Fundamentales](#principios-fundamentales)
4. [Arquitectura de Testing](#arquitectura-de-testing)
5. [Sistema de GATES](#sistema-de-gates)
6. [Protocolo de Ejecución de Sprint](#protocolo-de-ejecución-de-sprint)
7. [Agentes y Responsabilidades](#agentes-y-responsabilidades)
8. [Scripts de Validación](#scripts-de-validación)
9. [Definición de Completado (DoD)](#definición-de-completado-dod)
10. [Checklists de Validación](#checklists-de-validación)
11. [Troubleshooting](#troubleshooting)

---

## Introducción

Este documento define el protocolo completo para ejecutar sprints usando **Domain-Driven Design (DDD)**, **Test-Driven Development (TDD)** y **Validación Funcional** con agentes especializados.

### Problema Identificado

**TDD por sí solo NO garantiza que el sistema funcione**, solo garantiza que el código es correcto:

- ✅ **TDD garantiza**: Lógica correcta, código testeado
- ❌ **TDD NO garantiza**: Sistema arranca, servicios se comunican, deployment funciona

### Solución: Triple Framework

```
DDD (Diseño)  +  TDD (Desarrollo)  +  Validación Funcional (Runtime)
     ↓                  ↓                        ↓
Arquitectura        Código         Sistema Funcionando
  Limpia          Correcto           End-to-End
```

---

## ⚠️ PROTOCOLO DE EJECUCIÓN OBLIGATORIO

### REGLA CRÍTICA PARA TODOS LOS AGENTES

```
┌────────────────────────────────────────────────────────────────┐
│  CREAR TESTS ≠ EJECUTAR TESTS                                  │
│                                                                 │
│  ❌ INCORRECTO: Crear archivos .spec.ts y reportar "completado"│
│  ✅ CORRECTO: Crear archivos .spec.ts Y EJECUTARLOS            │
│                                                                 │
│  NO SE ACEPTA "tests creados" como evidencia de éxito.         │
│  SOLO SE ACEPTA "tests EJECUTADOS y PASANDO" como evidencia.   │
└────────────────────────────────────────────────────────────────┘
```

### PROTOCOLO OBLIGATORIO DE VALIDACIÓN

**Para CADA tipo de test, el agente DEBE:**

1. **CREAR** el archivo de test
2. **EJECUTAR** el test (`npm test`, `npm run test:integration`, `npx playwright test`)
3. **VERIFICAR** que el test PASA (output muestra PASS, no FAIL)
4. **REPORTAR** el output real de ejecución (no solo "tests creados")

**Ejemplo INCORRECTO (reportar solo creación):**
```
❌ "He creado los archivos de test E2E en tests/e2e/"
❌ "Tests E2E implementados: auth-flow.e2e.spec.ts, task-crud.e2e.spec.ts"
```

**Ejemplo CORRECTO (reportar ejecución real):**
```
✅ "Tests E2E ejecutados con npx playwright test:
    - Running 44 tests using 4 workers
    - 44 passed (2.3m)
    Output completo adjunto."
```

### CONSECUENCIAS DE INCUMPLIMIENTO

Si un agente reporta "tests completados" sin ejecutarlos:

1. ❌ **El GATE NO SE CONSIDERA PASADO**
2. ❌ **El wave NO SE CONSIDERA COMPLETO**
3. 🔴 **El sprint NO puede continuar al siguiente wave**
4. 🛠️ **Se debe re-ejecutar el wave completo**

### COMANDOS DE EJECUCIÓN OBLIGATORIOS

**Backend Tests:**
```bash
# Unit tests - DEBE ejecutarse y mostrar output
npm test

# Integration tests - DEBE ejecutarse contra servicios reales
npm run test:integration

# Coverage - DEBE mostrarse el % real
npm test -- --coverage
```

**Frontend Tests:**
```bash
# Component tests - DEBE ejecutarse y mostrar output
npm test -- --run

# E2E tests - DEBE ejecutarse con Playwright
npx playwright test
```

**Smoke Tests:**
```bash
# Backend smoke test - DEBE ejecutarse y mostrar ✅ o ❌
./scripts/smoke-test-backend.sh

# API smoke test - DEBE ejecutarse y mostrar ✅ o ❌
./scripts/smoke-test-api.sh

# Frontend smoke test - DEBE ejecutarse y mostrar ✅ o ❌
./scripts/smoke-test-frontend.sh
```

**Validación de Sistema Corriendo:**
```bash
# Backend DEBE arrancar - DEBE mostrarse el mensaje de éxito
npm run start:dev
# Esperar: "Application is running on: http://localhost:8010"

# Frontend DEBE cargar - DEBE verificarse en navegador
npm run dev
# Abrir http://localhost:3010 y verificar carga sin errores
```

### EVIDENCIA REQUERIDA

Cada agente DEBE incluir en su reporte:

1. **Comando ejecutado** (exacto, copy-paste)
2. **Output completo** de la ejecución
3. **Resultado**: X tests passed / X tests total
4. **Screenshots** (para validación manual de UI)
5. **Logs** (de arranque de servicios)

**NO se acepta**:
- "Tests pasan" sin mostrar output
- "Todo funciona" sin evidencia
- "Ejecuté los tests" sin mostrar comando ni resultado

---

## Principios Fundamentales

### 1. Separación de Capas (DDD)

```
📦 Domain Layer (Entidades, Value Objects, Reglas de Negocio)
    ↓
📦 Application Layer (Use Cases, Servicios)
    ↓
📦 Infrastructure Layer (Database, Redis, Email)
    ↓
📦 API Layer (Controllers, DTOs, Guards)
```

**Regla de Oro**: Las dependencias siempre apuntan hacia adentro (hacia el dominio).

### 2. Ciclo TDD

```
RED → GREEN → REFACTOR
 ↓      ↓        ↓
Test   Código   Mejora
Falla   Pasa    Calidad
```

**Regla de Oro**: NUNCA escribir código sin test primero.

### 3. Pirámide de Testing

```
           /\
          /E2E\         <- Pocos tests, validan flujos completos
         /------\
        /Smoke  \       <- Tests de funcionalidad básica
       /----------\
      /Integration\     <- Tests con servicios reales
     /--------------\
    /   Unit Tests   \  <- Muchos tests, validan lógica
   /------------------\
```

**Regla de Oro**: Cada capa superior depende del éxito de las inferiores.

### 4. Validación Funcional

**No es suficiente que los tests pasen, el sistema debe FUNCIONAR en runtime.**

Validaciones obligatorias:
- ✅ Backend arranca y responde (health check)
- ✅ Base de datos conecta y acepta queries
- ✅ Redis conecta y acepta operaciones
- ✅ Emails se envían correctamente
- ✅ Frontend carga y renderiza
- ✅ API endpoints responden con datos correctos

### 5. Política de Mocks y Persistencia

**⚠️ REGLA CRÍTICA: NO USAR MOCKS EN DESARROLLO NI INTEGRATION TESTS**

```
┌─────────────────────────────────────────────────────────────┐
│ ✅ PERMITIDO: Mocks solo en Unit Tests                      │
│ ❌ PROHIBIDO: Mocks en Integration Tests, Development,      │
│              Smoke Tests, E2E Tests                         │
└─────────────────────────────────────────────────────────────┘
```

**Política por Tipo de Test**:

| Tipo de Test | Mocks Permitidos | Infraestructura Real Requerida |
|--------------|------------------|--------------------------------|
| **Unit Tests** | ✅ SÍ (dependencies externas) | ❌ NO requerida |
| **Integration Tests** | ❌ NO | ✅ PostgreSQL + Redis (Docker) |
| **Development** | ❌ NO | ✅ PostgreSQL + Redis (Docker) |
| **Smoke Tests** | ❌ NO | ✅ Todos los servicios UP |
| **E2E Tests** | ❌ NO | ✅ Sistema completo deployado |

**¿Por qué NO usar mocks en desarrollo?**

1. **Tests pasan pero sistema no funciona** ← El problema que este framework resuelve
2. **Diferencias entre mock y realidad** → Bugs en producción
3. **No valida integración real** → Fallas al desplegar
4. **Falsa sensación de seguridad** → 100% tests, 0% funcionalidad

**Implementación Correcta**:

```typescript
// ❌ MAL: Mock repository en desarrollo
class MockUserRepository implements IUserRepository {
  private users: Map<string, User> = new Map();
  async save(user: User) { return user; } // ← Memoria volátil
}

// ✅ BIEN: TypeORM repository real
@Injectable()
export class TypeOrmUserRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepo: Repository<UserEntity>,
  ) {}

  async save(user: User): Promise<User> {
    const entity = this.toEntity(user);
    const saved = await this.userRepo.save(entity); // ← PostgreSQL real
    return this.toDomain(saved);
  }
}
```

**Setup Obligatorio antes de Desarrollo**:

```bash
# 1. Levantar infraestructura Docker
docker-compose up -d

# 2. Verificar servicios
docker ps # PostgreSQL, Redis, Mailhog deben estar UP

# 3. Configurar TypeORM en desarrollo
# backend/.env
DATABASE_URL=postgresql://postgres:password@localhost:5434/taskmanager_dev
REDIS_URL=redis://localhost:6381

# 4. Ejecutar migraciones
npm run migration:run

# 5. SOLO ENTONCES iniciar desarrollo
npm run start:dev
```

**Resumen**:
- 🧪 Unit Tests → Mocks OK (testing lógica aislada)
- 🔗 Integration Tests+ → **SOLO servicios reales**
- 💻 Development → **SOLO PostgreSQL/Redis reales**
- 🚀 Production → **TODO real**

---

## Arquitectura de Testing

### Nivel 1: Unit Tests (TDD)

**Responsable**: Backend Development Agent / Frontend Development Agent

**Qué testean**:
- Lógica de negocio aislada
- Value Objects (Email, Password)
- Entidades del dominio
- Use Cases con mocks
- Servicios con mocks

**Tecnología**:
- Backend: Jest con NestJS Testing
- Frontend: Vitest con React Testing Library

**Criterio de éxito**: 100% de tests pasan, 99%+ coverage

**Ejemplo**:
```typescript
// email.vo.spec.ts
describe('Email', () => {
  it('debe crear email válido', () => {
    const result = Email.create('user@example.com');
    expect(result.isSuccess).toBe(true);
  });

  it('debe fallar con email inválido', () => {
    const result = Email.create('invalid-email');
    expect(result.isFailure).toBe(true);
  });
});
```

### Nivel 2: Integration Tests

**Responsable**: Backend Test Agent (13-Backend-Test-Agent)

**Qué testean**:
- Comunicación entre capas
- Base de datos real (PostgreSQL de test)
- Redis real (instancia de test)
- Repositorios con TypeORM
- Servicios completos sin mocks externos

**Tecnología**:
- Jest con supertest
- Docker Compose (test environment)

**Criterio de éxito**: Todos los tests de integración pasan contra servicios reales

**Ejemplo**:
```typescript
// auth-flow.integration.spec.ts
describe('Authentication Flow (Integration)', () => {
  let app: INestApplication;
  let db: DataSource;

  beforeAll(async () => {
    // Levantar app con DB real
    const module = await Test.createTestingModule({...}).compile();
    app = module.createNestApplication();
    await app.init();
  });

  it('debe registrar usuario y guardar en DB', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({ email: 'test@example.com', password: 'Test123!@#' });

    expect(response.status).toBe(201);

    // Verificar en DB real
    const user = await db.getRepository(User).findOne({
      where: { email: 'test@example.com' }
    });
    expect(user).toBeDefined();
  });
});
```

### Nivel 3: Smoke Tests

**Responsable**: Functional Validation Agent (nuevo - 17-Functional-Validation-Agent)

**Qué testean**:
- Sistema arranca correctamente
- Health endpoints responden
- Conexiones a servicios externos funcionan
- Operaciones básicas end-to-end

**Tecnología**:
- Scripts bash/shell
- curl para health checks
- Verificación de logs

**Criterio de éxito**: Todos los servicios UP, health checks GREEN

**Ejemplo**:
```bash
#!/bin/bash
# smoke-test.sh

echo "=== SMOKE TESTS ==="

# 1. Backend health
curl -f http://localhost:8010/health || exit 1
echo "✅ Backend health OK"

# 2. Database connection
curl -f http://localhost:8010/health/db || exit 1
echo "✅ Database connection OK"

# 3. Redis connection
curl -f http://localhost:8010/health/redis || exit 1
echo "✅ Redis connection OK"

# 4. Frontend loads
curl -f http://localhost:3010 || exit 1
echo "✅ Frontend loads OK"

echo "✅ ALL SMOKE TESTS PASSED"
```

### Nivel 4: E2E Tests

**Responsable**: E2E Test Agent (16-E2E-Test-Agent)

**Qué testean**:
- Flujos completos de usuario
- Frontend + Backend + Database
- Navegación entre páginas
- Formularios y validaciones
- Autenticación end-to-end

**Tecnología**:
- Playwright para E2E

**Criterio de éxito**: Todos los user journeys completos funcionan

**Ejemplo**:
```typescript
// auth-flow.e2e.spec.ts
test('usuario puede registrarse y hacer login', async ({ page }) => {
  // 1. Ir a registro
  await page.goto('http://localhost:3010/register');

  // 2. Llenar formulario
  await page.fill('[name="email"]', 'newuser@example.com');
  await page.fill('[name="password"]', 'Test123!@#');
  await page.click('button[type="submit"]');

  // 3. Verificar redirección a login
  await expect(page).toHaveURL(/login/);

  // 4. Login con credenciales
  await page.fill('[name="email"]', 'newuser@example.com');
  await page.fill('[name="password"]', 'Test123!@#');
  await page.click('button[type="submit"]');

  // 5. Verificar dashboard
  await expect(page).toHaveURL(/dashboard/);
  await expect(page.locator('h1')).toContainText('Dashboard');
});
```

---

## Sistema de GATES

### ¿Qué es un GATE?

Un **GATE** es un punto de control bloqueante que **DEBE** pasar antes de continuar al siguiente wave.

**Regla de Oro**: Si un GATE falla, NO se puede avanzar. Se debe arreglar el problema y volver a validar.

### GATES por Wave

```
Wave 1: Infrastructure
├─ GATE 1.1: Docker services UP
├─ GATE 1.2: Health checks GREEN
└─ GATE 1.3: DB migrations executed

Wave 2: Domain Layer
├─ GATE 2.1: Value Objects tests pass (100%)
├─ GATE 2.2: Entities tests pass (100%)
└─ GATE 2.3: Domain logic correct (no business rule violations)

Wave 3: Application Layer
├─ GATE 3.1: Use Cases tests pass (100%)
├─ GATE 3.2: Services tests pass (100%)
├─ GATE 3.3: Integration tests pass
└─ GATE 3.4: Backend ARRANCA y responde

Wave 4: API Layer
├─ GATE 4.1: Controllers tests pass (100%)
├─ GATE 4.2: DTOs validation tests pass
├─ GATE 4.3: Guards/Interceptors tests pass
├─ GATE 4.4: Smoke tests pass
└─ GATE 4.5: API endpoints functional (curl/Postman)

Wave 5: Frontend
├─ GATE 5.1: Component tests pass (100%)
├─ GATE 5.2: Page tests pass (100%)
├─ GATE 5.3: Frontend builds sin errores
├─ GATE 5.4: Frontend carga en navegador
└─ GATE 5.5: E2E tests pass (100%)
```

### Protocolo de Validación de GATE

Para cada GATE:

1. **Ejecutar validación automática** (script)
2. **Verificar resultado** (todos los checks GREEN)
3. **Si FALLA**:
   - ❌ Marcar GATE como FAILED
   - 🔴 Bloquear avance al siguiente wave
   - 🛠️ Crear tareas de corrección
   - 🔄 Re-ejecutar validación
4. **Si PASA**:
   - ✅ Marcar GATE como PASSED
   - 📝 Documentar evidencia
   - ➡️ Avanzar al siguiente wave

---

## Protocolo de Ejecución de Sprint

### Pre-Sprint: Preparación

**Responsable**: Manual (Tech Lead o desarrollador)

**Checklist**:
- [ ] Sprint plan creado en `09_sprint_plan/sprint_0X/`
- [ ] User stories definidas en `07_user_stories/`
- [ ] Implementation breakdown completo en `08_implementation_breakdown/`
- [ ] Infrastructure plan en `09_sprint_plan/infrastructure_execution_plan.md`
- [ ] Backend plan en `09_sprint_plan/backend_execution_plan.md`
- [ ] Frontend plan en `09_sprint_plan/frontend_execution_plan.md`

### Wave 1: Infrastructure (Infraestructura)

**Agente**: Infrastructure Development Agent (12-Infrastructure-Development-Agent)

**Objetivo**: Levantar toda la infraestructura Docker necesaria

**Pasos**:

1. **Leer planes**:
   ```
   - 04_architecture_decision.md
   - 05_service_design.md
   - 09_sprint_plan/infrastructure_execution_plan.md
   ```

2. **Crear/actualizar Docker Compose**:
   ```yaml
   # docker-compose.yml
   services:
     postgres:
       image: postgres:15-alpine
       ports: ["5442:5432"]
       environment:
         POSTGRES_DB: taskmanager_dev
         POSTGRES_USER: taskmanager_dev_user
         POSTGRES_PASSWORD: taskmanager_dev_password_2024
       healthcheck:
         test: ["CMD-EXEC", "pg_isready -U taskmanager_dev_user -d taskmanager_dev"]
         interval: 5s
         timeout: 5s
         retries: 5

     redis:
       image: redis:7-alpine
       ports: ["6389:6379"]
       healthcheck:
         test: ["CMD", "redis-cli", "ping"]
         interval: 5s
         timeout: 5s
         retries: 5

     mailhog:
       image: mailhog/mailhog:latest
       ports: ["1025:1025", "8025:8025"]
   ```

3. **Levantar servicios**:
   ```bash
   docker-compose up -d
   ```

4. **GATE 1.1 - Validar servicios UP**:
   ```bash
   ./scripts/validate-infrastructure.sh
   ```

   Script debe verificar:
   - ✅ PostgreSQL UP y acepta conexiones
   - ✅ Redis UP y responde a PING
   - ✅ Mailhog UP en puertos 1025 y 8025
   - ✅ Todos los healthchecks GREEN

5. **GATE 1.2 - Health checks**:
   ```bash
   docker-compose ps
   # Todos los servicios deben mostrar "healthy"
   ```

6. **GATE 1.3 - Ejecutar migraciones**:
   ```bash
   cd backend
   npm run migration:run
   ```

7. **Generar runtime-infrastructure.json**:
   ```json
   {
     "database": {
       "host": "localhost",
       "port": 5442,
       "database": "taskmanager_dev",
       "healthEndpoint": "http://localhost:8010/health/db"
     },
     "redis": {
       "host": "localhost",
       "port": 6389,
       "healthEndpoint": "http://localhost:8010/health/redis"
     },
     "mailhog": {
       "smtp": { "host": "localhost", "port": 1025 },
       "web": "http://localhost:8025"
     }
   }
   ```

**Criterio de Éxito**: Todos los GATES 1.1, 1.2, 1.3 PASARON

**Evidencia**: Infrastructure validation report en `docs/`

---

### Wave 2: Domain Layer (Capa de Dominio)

**Agente**: Backend Development Agent (10-Backend-Development-Agent)

**Objetivo**: Implementar entidades, value objects, reglas de negocio con TDD

**Protocolo TDD Estricto**:

#### Para cada Value Object:

1. **RED - Escribir test que falla**:
   ```typescript
   // email.vo.spec.ts
   describe('Email', () => {
     it('debe crear email válido', () => {
       const result = Email.create('user@example.com');
       expect(result.isSuccess).toBe(true);
       expect(result.getValue().value).toBe('user@example.com');
     });
   });
   ```

2. **Ejecutar test**:
   ```bash
   npm test email.vo.spec.ts
   # Debe FALLAR (archivo no existe aún)
   ```

3. **GREEN - Escribir código mínimo**:
   ```typescript
   // email.vo.ts
   import { Result } from '../../common/core/result';

   export class Email {
     private constructor(public readonly value: string) {}

     static create(email: string): Result<Email> {
       if (!email || !this.isValidFormat(email)) {
         return Result.fail<Email>('Invalid email format');
       }
       return Result.ok<Email>(new Email(email));
     }

     private static isValidFormat(email: string): boolean {
       const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
       return emailRegex.test(email);
     }
   }
   ```

4. **Ejecutar test**:
   ```bash
   npm test email.vo.spec.ts
   # Debe PASAR
   ```

5. **REFACTOR - Mejorar código**:
   - Añadir más validaciones
   - Extraer constantes
   - Mejorar legibilidad

6. **Repetir para casos edge**:
   ```typescript
   it('debe rechazar email sin @', () => {
     const result = Email.create('invalid-email');
     expect(result.isFailure).toBe(true);
   });

   it('debe rechazar email vacío', () => {
     const result = Email.create('');
     expect(result.isFailure).toBe(true);
   });

   it('debe rechazar email con espacios', () => {
     const result = Email.create('user @example.com');
     expect(result.isFailure).toBe(true);
   });
   ```

#### Para cada Entidad:

1. **RED - Tests primero**:
   ```typescript
   // user.entity.spec.ts
   describe('User Entity', () => {
     it('debe crear usuario válido', () => {
       const email = Email.create('test@example.com').getValue();
       const password = Password.create('Test123!@#').getValue();

       const user = User.create({
         email,
         password,
         firstName: 'John',
         lastName: 'Doe'
       });

       expect(user.isSuccess).toBe(true);
     });
   });
   ```

2. **GREEN - Implementación**:
   ```typescript
   // user.entity.ts
   export class User {
     private constructor(
       public readonly id: string,
       public readonly email: Email,
       public readonly password: Password,
       public readonly firstName: string,
       public readonly lastName: string,
       public isEmailVerified: boolean = false
     ) {}

     static create(props: UserProps): Result<User> {
       if (!props.firstName?.trim()) {
         return Result.fail<User>('First name is required');
       }
       if (!props.lastName?.trim()) {
         return Result.fail<User>('Last name is required');
       }

       const user = new User(
         uuidv4(),
         props.email,
         props.password,
         props.firstName,
         props.lastName
       );

       return Result.ok<User>(user);
     }
   }
   ```

3. **REFACTOR - Añadir métodos de dominio**:
   ```typescript
   verifyEmail(): void {
     this.isEmailVerified = true;
   }

   updatePassword(newPassword: Password): Result<void> {
     this.password = newPassword;
     return Result.ok<void>();
   }
   ```

**GATE 2.1 - Value Objects Tests**:
```bash
npm test -- --testPathPattern="value-objects"
# Debe mostrar: Tests: X passed, X total
```

**GATE 2.2 - Entities Tests**:
```bash
npm test -- --testPathPattern="entities"
# Debe mostrar: Tests: X passed, X total
```

**GATE 2.3 - Domain Coverage**:
```bash
npm test -- --coverage --testPathPattern="domain"
# Coverage: >99% en domain layer
```

**Criterio de Éxito**:
- ✅ 100% de tests de dominio pasan
- ✅ Coverage >99% en domain layer
- ✅ Ninguna regla de negocio violada

---

### Wave 3: Application Layer (Use Cases y Servicios)

**Agente**: Backend Development Agent (10-Backend-Development-Agent)

**Objetivo**: Implementar use cases y servicios de aplicación con TDD

#### Para cada Use Case:

1. **RED - Test del caso de uso completo**:
   ```typescript
   // register-user.use-case.spec.ts
   describe('RegisterUserUseCase', () => {
     it('debe registrar usuario nuevo correctamente', async () => {
       // Arrange
       userRepository.findByEmail.mockResolvedValue(null);
       userRepository.save.mockResolvedValue(expectedUser);

       // Act
       const result = await useCase.execute({
         email: 'test@example.com',
         password: 'Test123!@#',
         firstName: 'John',
         lastName: 'Doe'
       });

       // Assert
       expect(result.isSuccess).toBe(true);
       expect(userRepository.save).toHaveBeenCalled();
       expect(emailService.sendVerificationEmail).toHaveBeenCalled();
     });
   });
   ```

2. **GREEN - Implementación del use case**:
   ```typescript
   // register-user.use-case.ts
   @Injectable()
   export class RegisterUserUseCase {
     constructor(
       private readonly userRepository: UserRepository,
       private readonly emailService: EmailService
     ) {}

     async execute(dto: RegisterUserDto): Promise<Result<User>> {
       // 1. Verificar email único
       const existingUser = await this.userRepository.findByEmail(dto.email);
       if (existingUser) {
         return Result.fail<User>('Email already exists');
       }

       // 2. Crear value objects
       const emailOrError = Email.create(dto.email);
       if (emailOrError.isFailure) {
         return Result.fail<User>(emailOrError.error);
       }

       const passwordOrError = Password.create(dto.password);
       if (passwordOrError.isFailure) {
         return Result.fail<User>(passwordOrError.error);
       }

       // 3. Crear entidad
       const userOrError = User.create({
         email: emailOrError.getValue(),
         password: passwordOrError.getValue(),
         firstName: dto.firstName,
         lastName: dto.lastName
       });

       if (userOrError.isFailure) {
         return Result.fail<User>(userOrError.error);
       }

       // 4. Guardar
       const user = await this.userRepository.save(userOrError.getValue());

       // 5. Enviar email
       await this.emailService.sendVerificationEmail(
         dto.email,
         user.verificationToken
       );

       return Result.ok<User>(user);
     }
   }
   ```

3. **Tests adicionales (edge cases)**:
   ```typescript
   it('debe rechazar email duplicado', async () => {
     userRepository.findByEmail.mockResolvedValue(existingUser);

     const result = await useCase.execute(validDto);

     expect(result.isFailure).toBe(true);
     expect(result.error).toContain('already exists');
   });

   it('debe validar formato de email', async () => {
     const result = await useCase.execute({
       ...validDto,
       email: 'invalid-email'
     });

     expect(result.isFailure).toBe(true);
   });

   it('debe hashear password antes de guardar', async () => {
     userRepository.findByEmail.mockResolvedValue(null);

     await useCase.execute(validDto);

     const savedUser = userRepository.save.mock.calls[0][0];
     expect(await savedUser.password.compare(validDto.password)).toBe(true);
   });
   ```

**GATE 3.1 - Use Cases Tests**:
```bash
npm test -- --testPathPattern="use-cases"
# Resultado esperado: Tests: X passed, X total (100%)
```

**GATE 3.2 - Services Tests**:
```bash
npm test -- --testPathPattern="services"
# Resultado esperado: Tests: X passed, X total (100%)
```

**GATE 3.3 - Integration Tests**:
```bash
# Levantar infraestructura de test
docker-compose -f docker-compose.test.yml up -d

# Ejecutar integration tests
npm run test:integration

# Resultado esperado: All integration tests pass
```

**GATE 3.4 - Backend Arranca (CRÍTICO)**:
```bash
# Método 1: Smoke test
./scripts/smoke-test-backend.sh

# Método 2: Manual
npm run start:dev
# Esperar mensaje: "Application is running on: http://localhost:8010"

# Método 3: Health check
curl http://localhost:8010/health
# Respuesta esperada: {"status":"ok","info":{"database":{"status":"up"},"redis":{"status":"up"}}}
```

**Criterio de Éxito**:
- ✅ 100% use cases tests pasan
- ✅ 100% services tests pasan
- ✅ Integration tests pasan contra servicios reales
- ✅ **Backend arranca sin errores**
- ✅ **Health check responde OK**

**Si GATE 3.4 FALLA**:
- ❌ **NO continuar a Wave 4**
- 🔴 **Debugging obligatorio**:
  1. Revisar logs de inicio
  2. Verificar dependencias (class-validator, class-transformer, etc.)
  3. Verificar puertos disponibles
  4. Verificar configuración .env
  5. Ejecutar en modo debug: `npm run start:debug`

---

### Wave 4: API Layer (Controllers, DTOs, Guards)

**Agente**: Backend Development Agent (10-Backend-Development-Agent)

**Objetivo**: Implementar capa de API con TDD

#### Para cada Controller:

1. **RED - Test del controller**:
   ```typescript
   // auth.controller.spec.ts
   describe('AuthController', () => {
     it('POST /auth/register debe registrar usuario', async () => {
       const dto: RegisterDto = {
         email: 'test@example.com',
         password: 'Test123!@#',
         firstName: 'John',
         lastName: 'Doe'
       };

       authService.register.mockResolvedValue({
         id: 'user-123',
         email: dto.email
       });

       const result = await controller.register(dto);

       expect(result).toBeDefined();
       expect(result.id).toBe('user-123');
     });
   });
   ```

2. **GREEN - Implementación**:
   ```typescript
   // auth.controller.ts
   @Controller('auth')
   export class AuthController {
     constructor(private readonly authService: AuthService) {}

     @Post('register')
     @HttpCode(HttpStatus.CREATED)
     async register(@Body() dto: RegisterDto) {
       const result = await this.authService.register(dto);
       if (result.isFailure) {
         throw new BadRequestException(result.error);
       }
       return result.getValue();
     }
   }
   ```

3. **Tests de validación de DTOs**:
   ```typescript
   // register.dto.spec.ts
   describe('RegisterDto Validation', () => {
     it('debe rechazar email inválido', async () => {
       const dto = new RegisterDto();
       dto.email = 'invalid-email';
       dto.password = 'Test123!@#';

       const errors = await validate(dto);
       expect(errors.length).toBeGreaterThan(0);
     });

     it('debe rechazar password débil', async () => {
       const dto = new RegisterDto();
       dto.email = 'test@example.com';
       dto.password = 'weak';

       const errors = await validate(dto);
       expect(errors.length).toBeGreaterThan(0);
     });
   });
   ```

**GATE 4.1 - Controllers Tests**:
```bash
npm test -- --testPathPattern="controllers"
# Resultado: Tests: X passed, X total (100%)
```

**GATE 4.2 - DTOs Validation**:
```bash
npm test -- --testPathPattern="dto"
# Resultado: Tests: X passed, X total (100%)
```

**GATE 4.3 - Guards/Interceptors**:
```bash
npm test -- --testPathPattern="guards|interceptors"
# Resultado: Tests: X passed, X total (100%)
```

**GATE 4.4 - Smoke Tests (CRÍTICO)**:
```bash
./scripts/smoke-test-api.sh
```

Script debe:
```bash
#!/bin/bash
# smoke-test-api.sh

echo "=== API SMOKE TESTS ==="

# 1. Backend debe estar corriendo
curl -f http://localhost:8010/health || {
  echo "❌ Backend not running"
  exit 1
}

# 2. Register endpoint
curl -X POST http://localhost:8010/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"smoke@test.com","password":"Test123!@#","firstName":"Smoke","lastName":"Test"}' \
  | grep -q "id" || {
  echo "❌ Register endpoint failed"
  exit 1
}

# 3. Login endpoint
curl -X POST http://localhost:8010/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"smoke@test.com","password":"Test123!@#"}' \
  | grep -q "accessToken" || {
  echo "❌ Login endpoint failed"
  exit 1
}

echo "✅ ALL API SMOKE TESTS PASSED"
```

**GATE 4.5 - API Functional (Postman/curl)**:
```bash
# Test manual con curl o Postman
# Verificar que cada endpoint:
# - Responde con status code correcto
# - Retorna datos en formato esperado
# - Maneja errores correctamente
# - Valida DTOs correctamente
```

**Criterio de Éxito**:
- ✅ 100% controllers tests pasan
- ✅ 100% DTOs validation tests pasan
- ✅ 100% guards/interceptors tests pasan
- ✅ **Smoke tests pasan**
- ✅ **API endpoints funcionales (verificado con curl/Postman)**

---

### Wave 5: Frontend

**Agente**: Frontend Development Agent (11-Frontend-Development-Agent)

**Objetivo**: Implementar UI con tests y validación funcional

#### Para cada Componente:

1. **RED - Test del componente**:
   ```typescript
   // LoginForm.test.tsx
   describe('LoginForm', () => {
     it('debe renderizar formulario de login', () => {
       render(<LoginForm />);

       expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
       expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
       expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
     });
   });
   ```

2. **GREEN - Implementación**:
   ```tsx
   // LoginForm.tsx
   export const LoginForm = () => {
     const [email, setEmail] = useState('');
     const [password, setPassword] = useState('');

     return (
       <form onSubmit={handleSubmit}>
         <label htmlFor="email">Email</label>
         <input
           id="email"
           type="email"
           value={email}
           onChange={(e) => setEmail(e.target.value)}
         />

         <label htmlFor="password">Password</label>
         <input
           id="password"
           type="password"
           value={password}
           onChange={(e) => setPassword(e.target.value)}
         />

         <button type="submit">Login</button>
       </form>
     );
   };
   ```

3. **Tests de interacción**:
   ```typescript
   it('debe llamar onSubmit con credenciales', async () => {
     const mockSubmit = vi.fn();
     render(<LoginForm onSubmit={mockSubmit} />);

     await userEvent.type(screen.getByLabelText(/email/i), 'test@example.com');
     await userEvent.type(screen.getByLabelText(/password/i), 'Test123!@#');
     await userEvent.click(screen.getByRole('button', { name: /login/i }));

     expect(mockSubmit).toHaveBeenCalledWith({
       email: 'test@example.com',
       password: 'Test123!@#'
     });
   });
   ```

**GATE 5.1 - Component Tests**:
```bash
npm test -- --run
# Resultado: Tests: X passed, X total (100%)
```

**GATE 5.2 - Page Tests**:
```bash
npm test -- --run --testPathPattern="pages"
# Resultado: Tests: X passed, X total (100%)
```

**GATE 5.3 - Frontend Build**:
```bash
npm run build
# Debe completar sin errores TypeScript
# Resultado: ✓ built in XXXms
```

**GATE 5.4 - Frontend Carga en Navegador (CRÍTICO)**:
```bash
# Método 1: Smoke test
./scripts/smoke-test-frontend.sh

# Método 2: Manual
npm run dev
# Abrir http://localhost:3010 en navegador
# Verificar: Página carga sin errores, no hay errores en console
```

Script smoke-test-frontend.sh:
```bash
#!/bin/bash
# smoke-test-frontend.sh

echo "=== FRONTEND SMOKE TESTS ==="

# 1. Build debe pasar
npm run build || {
  echo "❌ Frontend build failed"
  exit 1
}

# 2. Frontend debe servir
timeout 10 bash -c 'until curl -f http://localhost:3010; do sleep 1; done' || {
  echo "❌ Frontend not serving"
  exit 1
}

# 3. Página principal debe cargar
curl http://localhost:3010 | grep -q "<!DOCTYPE html>" || {
  echo "❌ Frontend not loading HTML"
  exit 1
}

echo "✅ ALL FRONTEND SMOKE TESTS PASSED"
```

**GATE 5.5 - E2E Tests**:
```bash
# Asegurar que backend y frontend están corriendo
npm run test:e2e

# Resultado esperado: All E2E tests pass
```

**Criterio de Éxito**:
- ✅ 100% component tests pasan
- ✅ 100% page tests pasan
- ✅ Frontend builds sin errores TypeScript
- ✅ **Frontend carga en navegador**
- ✅ **No hay errores en console del navegador**
- ✅ **E2E tests pasan (flujos completos funcionan)**

---

### Post-Wave: Validación Final de Sprint

**Agente**: Functional Validation Agent (17-Functional-Validation-Agent)

**Objetivo**: Validar que TODO el sistema funciona end-to-end

**Checklist Final**:

1. **Infrastructure Validation**:
   ```bash
   docker-compose ps
   # Todos los servicios: healthy
   ```

2. **Backend Validation**:
   ```bash
   curl http://localhost:8010/health
   # Response: {"status":"ok"}

   npm test
   # All tests pass
   ```

3. **Frontend Validation**:
   ```bash
   curl http://localhost:3010
   # Returns HTML

   npm test -- --run
   # All tests pass
   ```

4. **Integration Validation**:
   ```bash
   npm run test:integration
   # All integration tests pass
   ```

5. **E2E Validation**:
   ```bash
   npm run test:e2e
   # All E2E tests pass
   ```

6. **Manual Validation** (Critical User Journeys):
   - [ ] Usuario puede registrarse
   - [ ] Usuario puede hacer login
   - [ ] Usuario puede ver dashboard
   - [ ] Usuario puede logout
   - [ ] Emails se envían correctamente (verificar Mailhog)

7. **Performance Validation**:
   - [ ] Backend responde en <200ms (health check)
   - [ ] Frontend carga en <2s
   - [ ] No hay memory leaks (verificar con herramientas)

**Criterio de Completado del Sprint**:

```
✅ Todos los GATES pasaron
✅ Todos los tests pasan (Unit + Integration + E2E)
✅ Backend arranca y responde
✅ Frontend carga en navegador
✅ No hay errores en logs
✅ Smoke tests pasan
✅ Manual validation completada
✅ Performance acceptable
```

**Solo entonces**: Sprint 1 COMPLETO al 100%

---

## Agentes y Responsabilidades

### 12-Infrastructure-Development-Agent

**Responsabilidad**: Infraestructura Docker

**Cuándo usar**:
- Inicio de sprint
- Cambios en servicios (nuevas bases de datos, caches, etc.)
- Problemas de conectividad

**Tareas**:
1. Leer architecture documents (04, 05)
2. Crear/actualizar docker-compose.yml
3. Configurar healthchecks
4. Ejecutar migraciones
5. Generar runtime-infrastructure.json
6. Validar servicios UP

**Output esperado**:
- Infrastructure validation report
- runtime-infrastructure.json
- Todos los servicios healthy

---

### 10-Backend-Development-Agent

**Responsabilidad**: Desarrollo backend con TDD

**Cuándo usar**:
- Wave 2 (Domain Layer)
- Wave 3 (Application Layer)
- Wave 4 (API Layer)

**⚠️ PROTOCOLO TDD CON EJECUCIÓN OBLIGATORIA:**

Para CADA componente (Value Object, Entity, Use Case, Controller):

```bash
# 1. RED: Escribir test que falla
# Crear archivo .spec.ts

# 2. EJECUTAR test - DEBE FALLAR
npm test nombre-archivo.spec.ts
# Verificar output: FAIL

# 3. GREEN: Escribir código mínimo
# Crear archivo .ts

# 4. EJECUTAR test - DEBE PASAR
npm test nombre-archivo.spec.ts
# Verificar output: PASS

# 5. REFACTOR: Mejorar código

# 6. RE-EJECUTAR test - DEBE SEGUIR PASANDO
npm test nombre-archivo.spec.ts
```

**⚠️ EJECUCIÓN DE TESTS AL FINALIZAR WAVE - OBLIGATORIO:**

```bash
# Al completar Wave 2 (Domain)
npm test -- --testPathPattern="domain"
# Reportar: Tests: X passed, X total

# Al completar Wave 3 (Application)
npm test -- --testPathPattern="application"
npm run test:integration
npm run start:dev # DEBE arrancar sin errores
# Reportar output completo de cada comando

# Al completar Wave 4 (API)
npm test -- --testPathPattern="api"
./scripts/smoke-test-api.sh
# Reportar output completo
```

**Tareas por Wave**:
- **Wave 2**: Value Objects, Entities (CREAR + EJECUTAR tests)
- **Wave 3**: Use Cases, Services (CREAR + EJECUTAR tests + ARRANCAR backend)
- **Wave 4**: Controllers, DTOs, Guards (CREAR + EJECUTAR tests + SMOKE tests)

**Output esperado**:
- Código con 100% tests passing (EVIDENCIA: output de `npm test`)
- Coverage >99% (EVIDENCIA: output de `npm test -- --coverage`)
- Backend arranca sin errores (EVIDENCIA: logs mostrando "Application is running")
- Health checks responden OK (EVIDENCIA: output de `curl http://localhost:8010/health`)

---

### 13-Backend-Test-Agent

**Responsabilidad**: Integration tests backend

**Cuándo usar**:
- Después de Wave 3
- Cuando se añaden nuevos servicios
- Para validar comunicación entre capas

**⚠️ EJECUCIÓN OBLIGATORIA - NO OPCIONAL:**

El agente DEBE ejecutar los siguientes comandos y reportar output completo:

```bash
# 1. CREAR tests (archivo .spec.ts)
# 2. EJECUTAR tests contra servicios reales
npm run test:integration

# 3. REPORTAR output real con números exactos
# Ejemplo output requerido:
# "Test Suites: 15 passed, 15 total
#  Tests:       148 passed, 148 total
#  Snapshots:   0 total
#  Time:        45.231 s"
```

**Tareas**:
1. Leer domain model y use cases
2. **CREAR** tests de integración
3. Usar servicios reales (DB, Redis) - **NO MOCKS**
4. **EJECUTAR** `npm run test:integration` contra docker-compose.test.yml
5. **VALIDAR** que tests PASAN (verificar output)
6. **REPORTAR** output completo de ejecución

**Output esperado**:
- Integration test suite (archivos creados)
- **Comando ejecutado**: `npm run test:integration`
- **Output completo** de la ejecución mostrando:
  - Tests: X passed, X total
  - Time: X seconds
  - Coverage: X%
- Backend integration test report con evidencia

---

### 11-Frontend-Development-Agent

**Responsabilidad**: Desarrollo frontend con tests

**Cuándo usar**:
- Wave 5 (después de backend completo)

**Tareas**:
1. Leer service design y sprint plan
2. Crear componentes con tests
3. Crear páginas con tests
4. Implementar API client
5. Configurar auth context
6. Validar que frontend builda
7. Validar que frontend carga en navegador

**Output esperado**:
- Frontend code con tests
- Frontend builds sin errores
- Frontend carga en navegador
- No hay errores en console

---

### 14-Frontend-Test-Agent

**Responsabilidad**: Auditoría y completado de tests frontend

**Cuándo usar**:
- Después de implementación frontend
- Cuando faltan tests
- Para mejorar coverage

**⚠️ EJECUCIÓN OBLIGATORIA - NO OPCIONAL:**

El agente DEBE ejecutar los siguientes comandos y reportar output completo:

```bash
# 1. AUDITAR componentes (identificar archivos sin tests)

# 2. CREAR tests faltantes (archivos .test.tsx)

# 3. EJECUTAR tests - OBLIGATORIO
npm test -- --run

# 4. EJECUTAR con coverage - OBLIGATORIO
npm test -- --run --coverage

# 5. REPORTAR output real con números exactos
# Ejemplo output requerido:
# "Test Files  45 passed (45)
#  Tests  306 passed (306)
#  Coverage: 99.2% Statements
#            99.1% Branches
#            99.3% Functions
#            99.2% Lines"
```

**⚠️ CRÍTICO - NO CONFUNDIR:**
- ❌ "He creado tests para 45 componentes" = INCOMPLETO
- ✅ "He ejecutado 306 tests con npm test -- --run, coverage 99%" = CORRECTO

**Tareas**:
1. **AUDITAR** componentes sin tests
2. **CREAR** tests faltantes (archivos .test.tsx)
3. **EJECUTAR** `npm test -- --run` - **OBLIGATORIO**
4. **VALIDAR** coverage >99%
5. **GENERAR** reporte HTML de coverage
6. **REPORTAR** output completo de ejecución

**Output esperado**:
- Frontend test files creados
- **Comando ejecutado**: `npm test -- --run --coverage`
- **Output completo** mostrando:
  - Test Files: X passed
  - Tests: X passed
  - Coverage: X% (debe ser >99%)
- Frontend test report con evidencia

---

### 16-E2E-Test-Agent

**Responsabilidad**: Tests end-to-end con Playwright

**Cuándo usar**:
- Después de GATE 5.4 (frontend carga)
- Antes de considerar sprint completo

**⚠️ EJECUCIÓN OBLIGATORIA - NO OPCIONAL:**

El agente DEBE ejecutar los siguientes comandos y reportar output completo:

```bash
# 1. INSTALAR Playwright browsers (si no están)
npx playwright install

# 2. CREAR tests E2E (archivos .e2e.spec.ts)

# 3. EJECUTAR tests con Playwright - OBLIGATORIO
npx playwright test

# 4. REPORTAR output real con números exactos
# Ejemplo output requerido:
# "Running 44 tests using 4 workers
#  44 passed (2.3m)
#
#  To open last HTML report run:
#  npx playwright show-report"
```

**⚠️ CRÍTICO - NO CONFUNDIR:**
- ❌ "He creado 44 tests E2E" = INCOMPLETO
- ✅ "He ejecutado 44 tests E2E con npx playwright test, todos PASARON" = CORRECTO

**Tareas**:
1. Leer user stories
2. **CREAR** tests E2E para cada flujo (archivos .e2e.spec.ts)
3. **EJECUTAR** `npx playwright test` - **OBLIGATORIO**
4. **VALIDAR** que flujos completos PASAN (verificar output)
5. **CAPTURAR** screenshots/videos de ejecución
6. **GENERAR** reporte HTML con `npx playwright show-report`

**Output esperado**:
- E2E test suite (archivos .e2e.spec.ts creados)
- **Comando ejecutado**: `npx playwright test`
- **Output completo** mostrando:
  - Running X tests using Y workers
  - X passed, Y failed (debe ser 0 failed)
  - Time: X.Xm
- Screenshots/videos de tests ejecutándose
- HTML report generado
- E2E test report con evidencia REAL de ejecución

---

### 17-Functional-Validation-Agent (NUEVO)

**Responsabilidad**: Validación funcional del sistema en runtime

**Cuándo usar**:
- Al finalizar cada wave
- Antes de avanzar al siguiente GATE
- Al finalizar sprint

**Tareas**:
1. Ejecutar scripts de validación:
   - health-check.sh
   - smoke-test-backend.sh
   - smoke-test-frontend.sh
   - smoke-test-api.sh
   - integration-test.sh
2. Validar que servicios están UP
3. Validar que endpoints responden
4. Validar que frontend carga
5. Ejecutar manual validation checklist
6. Generar functional validation report

**Output esperado**:
- Functional validation report
- ✅ Todos los checks GREEN
- Evidencia (screenshots, logs, curl outputs)

**Criterio de éxito**:
- Sistema completo funciona end-to-end
- No hay errores en runtime
- Performance acceptable

---

## Scripts de Validación

### 1. health-check.sh

**Propósito**: Verificar que todos los servicios están UP

```bash
#!/bin/bash
# scripts/health-check.sh

set -e

echo "=== HEALTH CHECK ==="

# Backend
echo -n "Backend health... "
curl -f http://localhost:8010/health -s > /dev/null && echo "✅ OK" || (echo "❌ FAIL" && exit 1)

# Database
echo -n "Database health... "
curl -f http://localhost:8010/health/db -s > /dev/null && echo "✅ OK" || (echo "❌ FAIL" && exit 1)

# Redis
echo -n "Redis health... "
curl -f http://localhost:8010/health/redis -s > /dev/null && echo "✅ OK" || (echo "❌ FAIL" && exit 1)

# Frontend
echo -n "Frontend serving... "
curl -f http://localhost:3010 -s > /dev/null && echo "✅ OK" || (echo "❌ FAIL" && exit 1)

echo "✅ ALL HEALTH CHECKS PASSED"
```

**Uso**:
```bash
chmod +x scripts/health-check.sh
./scripts/health-check.sh
```

---

### 2. smoke-test-backend.sh

**Propósito**: Validar funcionalidad básica del backend

```bash
#!/bin/bash
# scripts/smoke-test-backend.sh

set -e

echo "=== BACKEND SMOKE TESTS ==="

# 1. Health check
echo -n "1. Health check... "
HEALTH=$(curl -s http://localhost:8010/health)
echo $HEALTH | grep -q '"status":"ok"' && echo "✅" || (echo "❌" && exit 1)

# 2. Database connection
echo -n "2. Database connection... "
DB_HEALTH=$(curl -s http://localhost:8010/health/db)
echo $DB_HEALTH | grep -q '"database":{"status":"up"}' && echo "✅" || (echo "❌" && exit 1)

# 3. Redis connection
echo -n "3. Redis connection... "
REDIS_HEALTH=$(curl -s http://localhost:8010/health/redis)
echo $REDIS_HEALTH | grep -q '"redis":{"status":"up"}' && echo "✅" || (echo "❌" && exit 1)

echo "✅ ALL BACKEND SMOKE TESTS PASSED"
```

---

### 3. smoke-test-api.sh

**Propósito**: Validar endpoints de API funcionan

```bash
#!/bin/bash
# scripts/smoke-test-api.sh

set -e

echo "=== API SMOKE TESTS ==="

# Generar email único
TIMESTAMP=$(date +%s)
EMAIL="smoke-${TIMESTAMP}@test.com"

# 1. Register
echo -n "1. Register endpoint... "
REGISTER_RESPONSE=$(curl -s -X POST http://localhost:8010/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"${EMAIL}\",\"password\":\"Test123!@#\",\"firstName\":\"Smoke\",\"lastName\":\"Test\"}")

echo $REGISTER_RESPONSE | grep -q '"id"' && echo "✅" || (echo "❌ $REGISTER_RESPONSE" && exit 1)

# 2. Login
echo -n "2. Login endpoint... "
LOGIN_RESPONSE=$(curl -s -X POST http://localhost:8010/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"${EMAIL}\",\"password\":\"Test123!@#\"}")

echo $LOGIN_RESPONSE | grep -q '"accessToken"' && echo "✅" || (echo "❌ $LOGIN_RESPONSE" && exit 1)

# Extraer token
ACCESS_TOKEN=$(echo $LOGIN_RESPONSE | grep -o '"accessToken":"[^"]*' | cut -d'"' -f4)

# 3. Protected endpoint (ejemplo: GET /auth/me)
echo -n "3. Protected endpoint... "
ME_RESPONSE=$(curl -s http://localhost:8010/auth/me \
  -H "Authorization: Bearer ${ACCESS_TOKEN}")

echo $ME_RESPONSE | grep -q '"email"' && echo "✅" || (echo "❌ $ME_RESPONSE" && exit 1)

echo "✅ ALL API SMOKE TESTS PASSED"
```

---

### 4. smoke-test-frontend.sh

**Propósito**: Validar que frontend carga correctamente

```bash
#!/bin/bash
# scripts/smoke-test-frontend.sh

set -e

echo "=== FRONTEND SMOKE TESTS ==="

# 1. Frontend serves HTML
echo -n "1. Frontend serves HTML... "
RESPONSE=$(curl -s http://localhost:3010)
echo $RESPONSE | grep -q "<!DOCTYPE html>" && echo "✅" || (echo "❌" && exit 1)

# 2. JavaScript bundles load
echo -n "2. JavaScript bundles... "
echo $RESPONSE | grep -q "<script" && echo "✅" || (echo "❌" && exit 1)

# 3. No obvious errors in HTML
echo -n "3. No errors in HTML... "
echo $RESPONSE | grep -qi "error" && (echo "❌ Found 'error' in HTML" && exit 1) || echo "✅"

# 4. Build artifacts exist
echo -n "4. Build artifacts... "
[ -d "frontend/dist" ] && echo "✅" || (echo "❌ frontend/dist not found" && exit 1)

echo "✅ ALL FRONTEND SMOKE TESTS PASSED"
```

---

### 5. integration-test.sh

**Propósito**: Ejecutar todos los integration tests

```bash
#!/bin/bash
# scripts/integration-test.sh

set -e

echo "=== INTEGRATION TESTS ==="

# 1. Levantar servicios de test
echo "Starting test services..."
docker-compose -f docker-compose.test.yml up -d
sleep 5

# 2. Ejecutar integration tests backend
echo "Running backend integration tests..."
cd backend
npm run test:integration || (echo "❌ Backend integration tests failed" && exit 1)
cd ..

# 3. Ejecutar E2E tests
echo "Running E2E tests..."
npm run test:e2e || (echo "❌ E2E tests failed" && exit 1)

# 4. Limpiar
echo "Cleaning up test services..."
docker-compose -f docker-compose.test.yml down

echo "✅ ALL INTEGRATION TESTS PASSED"
```

---

### 6. validate-wave.sh

**Propósito**: Validar completado de un wave específico

```bash
#!/bin/bash
# scripts/validate-wave.sh <wave_number>

set -e

WAVE=$1

if [ -z "$WAVE" ]; then
  echo "Usage: ./validate-wave.sh <wave_number>"
  echo "Example: ./validate-wave.sh 3"
  exit 1
fi

echo "=== VALIDATING WAVE $WAVE ==="

case $WAVE in
  1)
    echo "Wave 1: Infrastructure"
    ./scripts/health-check.sh
    docker-compose ps | grep -q "healthy" || (echo "❌ Services not healthy" && exit 1)
    echo "✅ WAVE 1 VALIDATED"
    ;;

  2)
    echo "Wave 2: Domain Layer"
    cd backend
    npm test -- --testPathPattern="domain" || (echo "❌ Domain tests failed" && exit 1)
    npm test -- --coverage --testPathPattern="domain" | grep -q "99" || (echo "❌ Coverage <99%" && exit 1)
    cd ..
    echo "✅ WAVE 2 VALIDATED"
    ;;

  3)
    echo "Wave 3: Application Layer"
    cd backend
    npm test -- --testPathPattern="use-cases|services" || (echo "❌ Application tests failed" && exit 1)
    cd ..
    ./scripts/smoke-test-backend.sh || (echo "❌ Backend not running" && exit 1)
    echo "✅ WAVE 3 VALIDATED"
    ;;

  4)
    echo "Wave 4: API Layer"
    cd backend
    npm test -- --testPathPattern="controllers|dto|guards" || (echo "❌ API tests failed" && exit 1)
    cd ..
    ./scripts/smoke-test-api.sh || (echo "❌ API smoke tests failed" && exit 1)
    echo "✅ WAVE 4 VALIDATED"
    ;;

  5)
    echo "Wave 5: Frontend"
    cd frontend
    npm test -- --run || (echo "❌ Frontend tests failed" && exit 1)
    npm run build || (echo "❌ Frontend build failed" && exit 1)
    cd ..
    ./scripts/smoke-test-frontend.sh || (echo "❌ Frontend smoke tests failed" && exit 1)
    npm run test:e2e || (echo "❌ E2E tests failed" && exit 1)
    echo "✅ WAVE 5 VALIDATED"
    ;;

  *)
    echo "Invalid wave number: $WAVE"
    echo "Valid waves: 1, 2, 3, 4, 5"
    exit 1
    ;;
esac

echo "✅ WAVE $WAVE VALIDATION COMPLETE"
```

**Uso**:
```bash
# Validar Wave 3
./scripts/validate-wave.sh 3

# Validar todos los waves
for wave in 1 2 3 4 5; do
  ./scripts/validate-wave.sh $wave
done
```

---

## Definición de Completado (DoD)

### Definition of Done - EXPANDIDA

Para considerar una tarea/wave/sprint como **COMPLETO**, TODOS los siguientes checkpoints deben estar ✅:

#### ✅ 1. Code Complete
- [ ] Código escrito siguiendo Clean Architecture
- [ ] Sin hardcoded values (todo en configuración centralizada)
- [ ] Sin warnings ni errores de TypeScript/ESLint
- [ ] Code review completado (si aplicable)

#### ✅ 2. Unit Tests Pass (TDD)
- [ ] 100% de unit tests pasan
- [ ] Coverage mínimo 99% en capa correspondiente
- [ ] Tests escritos ANTES del código (TDD)
- [ ] Tests cubren casos edge

#### ✅ 3. Integration Tests Pass
- [ ] Integration tests creados y ejecutados
- [ ] Tests pasan contra servicios reales (DB, Redis)
- [ ] Sin mocks en integration layer

#### ✅ 4. Smoke Tests Pass
- [ ] Health checks GREEN
- [ ] Servicios arrancan correctamente
- [ ] Endpoints básicos responden
- [ ] No hay errores en logs de inicio

#### ✅ 5. Functional Validation Complete
- [ ] Sistema funciona end-to-end
- [ ] Manual validation completada
- [ ] Flujos críticos verificados manualmente
- [ ] Performance acceptable

#### ✅ 6. Deployment Ready
- [ ] Frontend builds sin errores
- [ ] Backend arranca sin errores
- [ ] Docker services healthy
- [ ] Configuración documentada
- [ ] README actualizado (si necesario)

### DoD por Wave

#### Wave 1 (Infrastructure)
- ✅ Docker Compose configurado
- ✅ Servicios UP y healthy
- ✅ Health checks GREEN
- ✅ Migraciones ejecutadas
- ✅ runtime-infrastructure.json generado

#### Wave 2 (Domain)
- ✅ Value Objects implementados con TDD
- ✅ Entities implementadas con TDD
- ✅ 100% tests pasan
- ✅ Coverage >99%

#### Wave 3 (Application)
- ✅ Use Cases implementados con TDD
- ✅ Services implementados con TDD
- ✅ 100% unit tests pasan
- ✅ Integration tests pasan
- ✅ **Backend arranca y responde**

#### Wave 4 (API)
- ✅ Controllers implementados con TDD
- ✅ DTOs validados
- ✅ Guards/Interceptors testeados
- ✅ 100% tests pasan
- ✅ **Smoke tests API pasan**
- ✅ **Endpoints funcionales (verificado con curl)**

#### Wave 5 (Frontend)
- ✅ Componentes implementados con tests
- ✅ Páginas implementadas con tests
- ✅ 100% tests pasan
- ✅ **Frontend builds sin errores**
- ✅ **Frontend carga en navegador**
- ✅ **E2E tests pasan**

### DoD de Sprint Completo

**Un sprint se considera 100% COMPLETO solo cuando**:

```
✅ Todos los waves completados (1-5)
✅ Todos los GATES pasados
✅ Todos los tests pasan:
   - Unit tests: X/X passing
   - Integration tests: X/X passing
   - E2E tests: X/X passing
✅ Sistema funciona end-to-end:
   - Backend arranca ✅
   - Frontend carga ✅
   - API responde ✅
   - DB conecta ✅
   - Redis conecta ✅
✅ Smoke tests pasan (todos GREEN)
✅ Manual validation completada
✅ Performance acceptable
✅ Sin errores en logs
✅ Deployment successful
```

**Regla de Oro**: Si CUALQUIERA de estos puntos falla, el sprint NO está completo al 100%.

---

## Checklists de Validación

### Checklist: Pre-Sprint

```markdown
## Pre-Sprint Checklist

- [ ] Sprint plan revisado y aprobado
- [ ] User stories definidas en 07_user_stories/
- [ ] Implementation breakdown completo en 08_implementation_breakdown/
- [ ] Equipo entiende arquitectura (04_architecture_decision.md)
- [ ] Service design claro (05_service_design.md)
- [ ] Infraestructura anterior funcionando (si sprint >1)
- [ ] Git branch creado (sprint-XX)
- [ ] Todos los agentes disponibles
```

---

### Checklist: Wave 1 - Infrastructure

```markdown
## Wave 1: Infrastructure Validation

### Setup
- [ ] docker-compose.yml creado/actualizado
- [ ] Healthchecks configurados para cada servicio
- [ ] Puertos documentados en runtime-infrastructure.json
- [ ] .env.example actualizado

### Servicios
- [ ] PostgreSQL UP (puerto 5442)
- [ ] Redis UP (puerto 6389)
- [ ] Mailhog UP (puertos 1025, 8025)
- [ ] Otros servicios específicos del sprint

### GATE 1.1 - Docker Services
- [ ] `docker-compose ps` muestra todos los servicios UP
- [ ] Todos los healthchecks GREEN (healthy)
- [ ] Sin errores en logs de inicio

### GATE 1.2 - Health Checks
- [ ] PostgreSQL healthcheck responde
- [ ] Redis healthcheck responde
- [ ] Servicios accesibles desde host

### GATE 1.3 - Migrations
- [ ] Migraciones creadas
- [ ] Migraciones ejecutadas sin errores
- [ ] Tablas creadas en base de datos
- [ ] Esquema validado

### Evidencia
- [ ] Infrastructure validation report generado
- [ ] runtime-infrastructure.json creado
- [ ] Screenshots de servicios UP (opcional)
```

---

### Checklist: Wave 2 - Domain Layer

```markdown
## Wave 2: Domain Layer Validation

### Value Objects
- [ ] Email VO implementado con TDD
- [ ] Password VO implementado con TDD
- [ ] Otros VOs específicos del sprint
- [ ] Todos los VOs tienen tests (RED-GREEN-REFACTOR)

### Entities
- [ ] User Entity implementada con TDD
- [ ] Otras entities específicas del sprint
- [ ] Entidades tienen métodos de dominio
- [ ] Reglas de negocio implementadas

### GATE 2.1 - Value Objects Tests
- [ ] `npm test -- --testPathPattern="value-objects"` → 100% pass
- [ ] Casos edge cubiertos (email inválido, password débil, etc.)
- [ ] Validaciones correctas

### GATE 2.2 - Entities Tests
- [ ] `npm test -- --testPathPattern="entities"` → 100% pass
- [ ] Casos edge cubiertos
- [ ] Métodos de dominio testeados

### GATE 2.3 - Domain Coverage
- [ ] `npm test -- --coverage --testPathPattern="domain"` → >99%
- [ ] Sin reglas de negocio violadas
- [ ] Inmutabilidad respetada (VOs, Entities)

### TDD Compliance
- [ ] Tests escritos ANTES del código
- [ ] Ciclo RED-GREEN-REFACTOR seguido
- [ ] Commits muestran TDD workflow

### Evidencia
- [ ] Domain layer test report
- [ ] Coverage report >99%
```

---

### Checklist: Wave 3 - Application Layer

```markdown
## Wave 3: Application Layer Validation

### Use Cases
- [ ] RegisterUserUseCase implementado con TDD
- [ ] Otros use cases específicos del sprint
- [ ] Use cases usan entidades y VOs correctamente
- [ ] Manejo de errores con Result pattern

### Services
- [ ] AuthService implementado con TDD
- [ ] JwtService implementado con TDD
- [ ] EmailService implementado con TDD
- [ ] Otros services específicos del sprint

### GATE 3.1 - Use Cases Tests
- [ ] `npm test -- --testPathPattern="use-cases"` → 100% pass
- [ ] Casos edge cubiertos (email duplicado, etc.)
- [ ] Validaciones correctas

### GATE 3.2 - Services Tests
- [ ] `npm test -- --testPathPattern="services"` → 100% pass
- [ ] Servicios correctamente mockeados en tests
- [ ] Lógica de negocio correcta

### GATE 3.3 - Integration Tests
- [ ] Integration tests creados
- [ ] `npm run test:integration` → 100% pass
- [ ] Tests usan DB/Redis reales
- [ ] Sin mocks de infraestructura

### GATE 3.4 - Backend Arranca (CRÍTICO)
- [ ] `npm run start:dev` arranca sin errores
- [ ] Logs muestran "Application is running on: http://localhost:8010"
- [ ] `curl http://localhost:8010/health` → {"status":"ok"}
- [ ] **Backend responde en <5 segundos**

### Debugging (si GATE 3.4 falla)
- [ ] Verificar dependencias instaladas (class-validator, etc.)
- [ ] Verificar puertos disponibles
- [ ] Verificar .env configurado correctamente
- [ ] Revisar logs completos de inicio
- [ ] Ejecutar en modo debug: `npm run start:debug`

### Evidencia
- [ ] Application layer test report
- [ ] Integration test report
- [ ] Screenshot/log de backend running
```

---

### Checklist: Wave 4 - API Layer

```markdown
## Wave 4: API Layer Validation

### Controllers
- [ ] AuthController implementado con TDD
- [ ] Otros controllers específicos del sprint
- [ ] Controllers usan services correctamente
- [ ] Manejo de errores HTTP correcto

### DTOs
- [ ] RegisterDto implementado con validaciones
- [ ] LoginDto implementado con validaciones
- [ ] Otros DTOs específicos del sprint
- [ ] class-validator decorators correctos

### Guards/Interceptors
- [ ] JwtAuthGuard implementado con tests
- [ ] Interceptors implementados (si aplica)
- [ ] Filters implementados (HttpExceptionFilter)

### GATE 4.1 - Controllers Tests
- [ ] `npm test -- --testPathPattern="controllers"` → 100% pass
- [ ] Casos edge cubiertos (401, 400, etc.)
- [ ] Responses correctos

### GATE 4.2 - DTOs Validation
- [ ] `npm test -- --testPathPattern="dto"` → 100% pass
- [ ] Validaciones funcionan correctamente
- [ ] Errores de validación retornan mensajes claros

### GATE 4.3 - Guards/Interceptors
- [ ] `npm test -- --testPathPattern="guards|interceptors"` → 100% pass
- [ ] Guards bloquean acceso no autorizado
- [ ] Interceptors transforman correctamente

### GATE 4.4 - Smoke Tests API (CRÍTICO)
- [ ] `./scripts/smoke-test-api.sh` → ✅ ALL PASS
- [ ] POST /auth/register funciona
- [ ] POST /auth/login funciona
- [ ] Endpoints protegidos requieren token
- [ ] **API responde en <200ms**

### GATE 4.5 - API Functional
- [ ] Postman/Insomnia collection creada (opcional)
- [ ] Cada endpoint testeado manualmente con curl
- [ ] Status codes correctos (200, 201, 400, 401, etc.)
- [ ] Response payloads correctos
- [ ] Error messages claros

### Evidencia
- [ ] API layer test report
- [ ] Smoke test output (script)
- [ ] curl outputs (ejemplos de endpoints funcionando)
```

---

### Checklist: Wave 5 - Frontend

```markdown
## Wave 5: Frontend Validation

### Components
- [ ] LoginForm implementado con tests
- [ ] RegisterForm implementado con tests
- [ ] Otros componentes específicos del sprint
- [ ] Componentes usan Tailwind CSS
- [ ] Validaciones de formularios correctas

### Pages
- [ ] LoginPage implementada con tests
- [ ] RegisterPage implementada con tests
- [ ] Dashboard implementado con tests
- [ ] Otras páginas específicas del sprint

### Services/Contexts
- [ ] API service configurado (axios con interceptors)
- [ ] AuthContext implementado con tests
- [ ] Protected routes configuradas

### GATE 5.1 - Component Tests
- [ ] `npm test -- --run` → 100% pass (components)
- [ ] Render tests
- [ ] Interaction tests
- [ ] Validation tests

### GATE 5.2 - Page Tests
- [ ] `npm test -- --run --testPathPattern="pages"` → 100% pass
- [ ] Navegación testeada
- [ ] API calls mockeadas correctamente

### GATE 5.3 - Frontend Build (CRÍTICO)
- [ ] `npm run build` completa sin errores
- [ ] Sin errores TypeScript
- [ ] Sin warnings críticos
- [ ] Bundle size reasonable (<500KB gzipped)

### GATE 5.4 - Frontend Carga en Navegador (CRÍTICO)
- [ ] `npm run dev` arranca sin errores
- [ ] http://localhost:3010 carga correctamente
- [ ] **No hay errores en DevTools Console**
- [ ] **No hay errores de red (Network tab)**
- [ ] CSS carga correctamente (Tailwind funciona)

### GATE 5.5 - E2E Tests (CRÍTICO)
- [ ] `npm run test:e2e` → 100% pass
- [ ] User registration flow funciona end-to-end
- [ ] User login flow funciona end-to-end
- [ ] Protected routes funcionan
- [ ] Logout funciona

### Manual Validation
- [ ] Abrir frontend en navegador
- [ ] Registrar nuevo usuario → éxito
- [ ] Login con usuario registrado → éxito
- [ ] Ver dashboard → éxito
- [ ] Logout → éxito
- [ ] Email recibido en Mailhog → éxito

### Evidencia
- [ ] Frontend test report
- [ ] E2E test report
- [ ] Screenshots de frontend funcionando
- [ ] Screenshots de Mailhog con emails
```

---

### Checklist: Sprint Complete

```markdown
## Sprint Completion Checklist

### All Waves Complete
- [ ] ✅ Wave 1 (Infrastructure) - PASSED
- [ ] ✅ Wave 2 (Domain Layer) - PASSED
- [ ] ✅ Wave 3 (Application Layer) - PASSED
- [ ] ✅ Wave 4 (API Layer) - PASSED
- [ ] ✅ Wave 5 (Frontend) - PASSED

### All Tests Passing
- [ ] Unit tests: X/X passing (100%)
- [ ] Integration tests: X/X passing (100%)
- [ ] E2E tests: X/X passing (100%)
- [ ] Total: X/X passing (100%)

### System Functional
- [ ] ✅ Backend arranca sin errores
- [ ] ✅ Backend responde a health checks
- [ ] ✅ Frontend carga en navegador
- [ ] ✅ Frontend sin errores en console
- [ ] ✅ API endpoints funcionales
- [ ] ✅ Database conecta
- [ ] ✅ Redis conecta
- [ ] ✅ Emails se envían (Mailhog)

### Smoke Tests
- [ ] ✅ `./scripts/health-check.sh` → ALL PASS
- [ ] ✅ `./scripts/smoke-test-backend.sh` → ALL PASS
- [ ] ✅ `./scripts/smoke-test-api.sh` → ALL PASS
- [ ] ✅ `./scripts/smoke-test-frontend.sh` → ALL PASS

### Manual Validation
- [ ] ✅ Usuario puede registrarse
- [ ] ✅ Usuario puede hacer login
- [ ] ✅ Usuario puede ver dashboard
- [ ] ✅ Usuario puede logout
- [ ] ✅ Email de verificación se envía
- [ ] ✅ Password reset funciona (si aplica)

### Performance
- [ ] Backend health check responde <200ms
- [ ] Frontend carga <2s
- [ ] API endpoints responden <500ms
- [ ] Sin memory leaks detectados

### Documentation
- [ ] Sprint final report generado
- [ ] README actualizado (si necesario)
- [ ] API documentation actualizada (si aplica)
- [ ] Cambios en .env documentados

### Deployment
- [ ] Git commits con mensajes claros
- [ ] Git branch merged a main (si aplica)
- [ ] Tag de versión creado (vX.X.X)
- [ ] Deployment successful (si aplica)

### Quality Metrics
- [ ] Code coverage >99%
- [ ] Sin errores críticos en logs
- [ ] Sin warnings de seguridad
- [ ] Linter passing (ESLint/Prettier)

### Sign-Off
- [ ] Tech Lead approval
- [ ] QA approval (si aplica)
- [ ] Product Owner approval (si aplica)
```

---

## Troubleshooting

### Problema: Backend no arranca

**Síntoma**: `npm run start:dev` se cuelga, no muestra "Application is running"

**Diagnóstico**:

1. **Verificar logs completos**:
   ```bash
   npm run start:dev 2>&1 | tee backend-startup.log
   ```

2. **Buscar errores comunes**:
   ```bash
   grep -i "error\|fail\|exception" backend-startup.log
   ```

3. **Verificar dependencias faltantes**:
   ```bash
   npm list class-validator class-transformer
   # Si alguna falta:
   npm install class-validator class-transformer
   ```

4. **Verificar puertos ocupados**:
   ```bash
   # Windows
   netstat -ano | findstr :8010
   # Linux/Mac
   lsof -i :8010
   ```

5. **Verificar configuración .env**:
   ```bash
   cat .env
   # Verificar que todas las variables estén definidas
   ```

**Soluciones**:

- **Dependencias faltantes**: `npm install <missing-package>`
- **Puerto ocupado**: Matar proceso o cambiar puerto en .env
- **Module init hang**: Verificar que todos los módulos importen correctamente
- **TypeORM issues**: Verificar entities en TypeOrmModule.forRoot()
- **Modo watch problems**: Usar `npm run start` (sin watch)

---

### Problema: Tests pasan pero backend no funciona

**Síntoma**: `npm test` → 100% pass, pero backend no arranca o API no responde

**Diagnóstico**:

Este es exactamente el problema que identificamos: **TDD ≠ Sistema funcional**

**Root Cause**: Tests unitarios usan mocks, no validan runtime.

**Solución**:

1. **Ejecutar smoke tests**:
   ```bash
   ./scripts/smoke-test-backend.sh
   ```

2. **Ejecutar integration tests**:
   ```bash
   npm run test:integration
   ```

3. **Health check manual**:
   ```bash
   curl -v http://localhost:8010/health
   ```

4. **Revisar logs de inicio**:
   ```bash
   npm run start:dev 2>&1 | grep -A 10 "Application"
   ```

**Prevención**:
- SIEMPRE ejecutar GATE 3.4 (Backend arranca)
- SIEMPRE ejecutar smoke tests antes de GATE 4
- NO confiar solo en unit tests

---

### Problema: E2E tests fallan

**Síntoma**: `npm run test:e2e` → algunos tests fallan

**Diagnóstico**:

1. **Verificar servicios corriendo**:
   ```bash
   curl http://localhost:8010/health
   curl http://localhost:3010
   ```

2. **Verificar Playwright instalado**:
   ```bash
   npx playwright --version
   # Si no está:
   npx playwright install
   ```

3. **Ejecutar en modo debug**:
   ```bash
   npx playwright test --debug
   ```

4. **Ver screenshots de failures**:
   ```bash
   ls test-results/
   # Revisar screenshots en carpeta de failures
   ```

**Soluciones**:
- **Backend/Frontend no corriendo**: Iniciar servicios primero
- **Timeouts**: Aumentar timeout en playwright.config.ts
- **Selectores incorrectos**: Verificar con Playwright Inspector
- **Estado compartido**: Limpiar DB entre tests

---

### Problema: Frontend carga pero con errores

**Síntoma**: Frontend carga en navegador pero DevTools Console muestra errores

**Diagnóstico**:

1. **Abrir DevTools Console** (F12)

2. **Categorizar errores**:
   - **Network errors (API)**: Backend no responde o CORS
   - **JavaScript errors**: Bugs en código
   - **CSS errors**: Tailwind no cargó
   - **React errors**: Component issues

3. **Verificar Network tab**:
   - ¿API calls fallan con 404/500?
   - ¿CORS errors?

**Soluciones**:
- **CORS**: Verificar backend tiene CORS configurado correctamente
- **API errors**: Verificar backend está corriendo en puerto correcto
- **JS errors**: Revisar código, ejecutar `npm run build` para ver errors
- **CSS**: Verificar Tailwind configurado correctamente

---

### Problema: Docker services no healthy

**Síntoma**: `docker-compose ps` muestra servicios "unhealthy" o "starting"

**Diagnóstico**:

1. **Ver logs del servicio**:
   ```bash
   docker-compose logs postgres
   docker-compose logs redis
   ```

2. **Verificar healthcheck**:
   ```bash
   docker inspect <container-id> | grep -A 10 Health
   ```

3. **Conectar manualmente**:
   ```bash
   # PostgreSQL
   docker exec -it <postgres-container> psql -U taskmanager_dev_user -d taskmanager_dev

   # Redis
   docker exec -it <redis-container> redis-cli ping
   ```

**Soluciones**:
- **PostgreSQL no inicia**: Verificar volumen, permisos, puerto no ocupado
- **Redis no inicia**: Verificar puerto, configuración
- **Healthcheck falla**: Ajustar intervalo/retries en docker-compose.yml
- **Port binding error**: Cambiar puerto externo en docker-compose.yml

---

### Problema: Migrations fallan

**Síntoma**: `npm run migration:run` falla con error

**Diagnóstico**:

1. **Verificar DB conecta**:
   ```bash
   docker exec -it <postgres-container> psql -U taskmanager_dev_user -d taskmanager_dev -c "SELECT 1"
   ```

2. **Ver error específico**:
   ```bash
   npm run migration:run 2>&1 | grep -A 5 "Error"
   ```

3. **Verificar migrations existentes**:
   ```bash
   ls backend/src/database/migrations/
   ```

**Soluciones**:
- **Connection error**: Verificar .env DATABASE_URL correcto
- **Syntax error**: Revisar SQL en migration file
- **Migration ya ejecutada**: Revertir con `npm run migration:revert`
- **Tabla existe**: Usar `IF NOT EXISTS` en migration

---

### Problema: Coverage <99%

**Síntoma**: `npm test -- --coverage` muestra coverage <99%

**Diagnóstico**:

1. **Ver reporte detallado**:
   ```bash
   npm test -- --coverage
   # Buscar líneas/funciones sin cubrir
   ```

2. **HTML report**:
   ```bash
   npm test -- --coverage --coverageReporters=html
   # Abrir coverage/index.html en navegador
   ```

**Soluciones**:
- **Añadir tests para edge cases**
- **Testear métodos privados indirectamente**
- **Verificar que todos los archivos tienen .spec.ts**
- **Excluir archivos que no necesitan coverage (.module.ts, main.ts)**

---

## Resumen: Cómo Ejecutar un Sprint Completo

### Paso a Paso

1. **Pre-Sprint**:
   ```bash
   # Crear rama
   git checkout -b sprint-01

   # Verificar planes
   cat 09_sprint_plan/sprint_01/backend_execution_plan.md
   ```

2. **Wave 1 - Infrastructure**:
   ```bash
   # Desplegar Infrastructure Agent
   # Esperar: Infrastructure validation report

   # Validar
   ./scripts/validate-wave.sh 1
   ```

3. **Wave 2 - Domain Layer**:
   ```bash
   # Desplegar Backend Development Agent (Domain)
   # Esperar: Domain implementation completa + tests

   # Validar
   ./scripts/validate-wave.sh 2
   ```

4. **Wave 3 - Application Layer**:
   ```bash
   # Desplegar Backend Development Agent (Application)
   # Esperar: Use Cases + Services + Integration tests

   # Validar
   ./scripts/validate-wave.sh 3

   # CRÍTICO: Verificar backend arranca
   npm run start:dev
   curl http://localhost:8010/health
   ```

5. **Wave 4 - API Layer**:
   ```bash
   # Desplegar Backend Development Agent (API)
   # Esperar: Controllers + DTOs + Guards

   # Validar
   ./scripts/validate-wave.sh 4
   ./scripts/smoke-test-api.sh
   ```

6. **Wave 5 - Frontend**:
   ```bash
   # Desplegar Frontend Development Agent
   # Esperar: Components + Pages + Tests

   # Validar
   ./scripts/validate-wave.sh 5
   npm run test:e2e
   ```

7. **Post-Sprint - Functional Validation**:
   ```bash
   # Ejecutar todos los smoke tests
   ./scripts/health-check.sh
   ./scripts/smoke-test-backend.sh
   ./scripts/smoke-test-frontend.sh
   ./scripts/smoke-test-api.sh

   # Ejecutar integration tests
   npm run test:integration

   # Ejecutar E2E tests
   npm run test:e2e

   # Manual validation
   # 1. Abrir http://localhost:3010
   # 2. Registrar usuario
   # 3. Login
   # 4. Ver dashboard
   # 5. Verificar email en Mailhog
   ```

8. **Sprint Complete**:
   ```bash
   # Generar final report
   # Verificar todos los checkpoints ✅

   # Si TODO está ✅:
   git add .
   git commit -m "feat: Complete Sprint 1 - Authentication System"
   git push origin sprint-01
   ```

---

## Métricas de Éxito

### Sprint 1 - Ejemplo

**Antes (con TDD solo)**:
- Tests passing: ✅ 239/239 (100%)
- Backend arranca: ❌ NO
- Sistema funcional: ❌ NO
- Sprint complete: ❌ 55/100

**Después (con DDD + TDD + Validación Funcional)**:
- Tests passing: ✅ 239/239 (100%)
- Integration tests: ✅ 25/25 (100%)
- E2E tests: ✅ 12/12 (100%)
- Backend arranca: ✅ SÍ (health check OK)
- Frontend carga: ✅ SÍ (sin errores)
- Smoke tests: ✅ TODOS PASS
- Manual validation: ✅ COMPLETA
- Sistema funcional: ✅ SÍ
- **Sprint complete: ✅ 100/100**

---

## Conclusión

Este plan de desarrollo sprint garantiza que:

1. ✅ **Diseño correcto** (DDD)
2. ✅ **Código correcto** (TDD)
3. ✅ **Sistema funcional** (Validación Funcional)

**Regla de Oro Final**:

```
NO BASTA CON QUE LOS TESTS PASEN.
EL SISTEMA DEBE FUNCIONAR END-TO-END.
```

**Aplicar en TODOS los sprints, SIEMPRE.**

---

**Generado**: 2026-03-23
**Versión**: 1.0
**Basado en**: Lecciones aprendidas de Sprint 1

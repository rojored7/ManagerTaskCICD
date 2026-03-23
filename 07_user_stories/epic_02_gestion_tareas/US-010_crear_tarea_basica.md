# US-010: Crear Tarea Básica

## User Story

**Como** usuario autenticado
**Quiero** crear tareas con información básica
**Para** registrar y organizar mi trabajo pendiente

## Business Value

La creación de tareas es la funcionalidad más fundamental del producto. Una experiencia de creación rápida y fluida es esencial para la adopción del producto. Reducir el tiempo de creación de tareas de 30 segundos a menos de 5 segundos puede aumentar el uso diario en un 40%.

**Value Metrics**:
- Tiempo promedio de creación < 5 segundos
- Tareas creadas por usuario por día > 5
- Tasa de abandono durante creación < 5%
- Usuarios activos creando tareas > 80%

## Acceptance Criteria

**Functional Requirements**:
1. [ ] Campo título obligatorio (mínimo 1, máximo 200 caracteres)
2. [ ] Descripción opcional (máximo 4000 caracteres) con formato markdown
3. [ ] Fecha de vencimiento opcional con selector de calendario
4. [ ] Prioridad con 5 niveles (URGENT, HIGH, MEDIUM, LOW, NONE)
5. [ ] Asignación automática al usuario creador
6. [ ] Estado inicial PENDING automático
7. [ ] Validación de límite según plan (100 FREE, 1000 PREMIUM, ilimitado BUSINESS)
8. [ ] Guardado automático mientras se escribe (debounce 2 segundos)
9. [ ] Atajos de teclado (Ctrl+N nueva tarea, Tab para navegar)
10. [ ] Entrada rápida con lenguaje natural ("Reunión mañana a las 3pm")

**Non-Functional Requirements**:
- **Performance**: Creación < 200ms, sincronización < 2 segundos
- **Security**: Validación XSS en todos los campos
- **Usability**: Formulario minimalista, expansible para opciones avanzadas
- **Availability**: 99.9% uptime del servicio

## BDD Scenarios

### Scenario 1: Creación exitosa de tarea básica
```gherkin
Given un usuario "maria@example.com" con plan FREE y 50 tareas activas
When crea una nueva tarea con:
  | Campo | Valor |
  | Título | Comprar materiales para proyecto |
  | Descripción | Lista: papel, marcadores, post-its |
  | Fecha vencimiento | 2024-03-25 |
  | Prioridad | HIGH |
Then el sistema debe crear la tarea con ID único
And establecer estado PENDING
And asignar al usuario "maria@example.com"
And sincronizar en < 2 segundos con otros dispositivos
And mostrar confirmación "Tarea creada exitosamente"
And actualizar contador de tareas activas a 51/100
```

### Scenario 2: Límite de plan alcanzado
```gherkin
Given un usuario "pedro@example.com" con plan FREE y 100 tareas activas
When intenta crear una nueva tarea
Then el sistema debe mostrar "Has alcanzado el límite de 100 tareas"
And ofrecer opciones: "Archivar tareas antiguas" o "Actualizar a Premium"
And NO permitir la creación de la tarea
And registrar evento de límite alcanzado para analytics
```

### Scenario 3: Entrada con lenguaje natural
```gherkin
Given un usuario escribiendo en el campo de creación rápida
When ingresa "Llamar a cliente mañana a las 2pm alta prioridad"
Then el sistema debe interpretar:
  | Campo extraído | Valor |
  | Título | Llamar a cliente |
  | Fecha | Mañana 14:00 |
  | Prioridad | HIGH |
And pre-llenar los campos correspondientes
And permitir al usuario confirmar o editar
```

## Technical Considerations

### Domain Model Impact
**Entities**: Task (nueva instancia)
**Value Objects**: Priority, TaskStatus
**Aggregates**: Task Aggregate
**Business Rules**: R1-R6 sobre creación de tareas
**Domain Events**: TaskCreated, TaskLimitReached

### Architecture Alignment
**Bounded Context**: Task Management
**Service Layer**: TaskService
**API Endpoints**:
- POST /api/tasks
- GET /api/tasks/parse-natural-language

**Database Schema**:
```sql
-- task_management schema
tasks table: id, title, description, status, priority,
            due_date, created_by, assigned_to, created_at
```

### Dependencies
- **Blocks**: US-011, US-012, US-013
- **Blocked By**: US-001, US-003 (autenticación)
- **Related**: US-020 (asociar a proyecto)

## Estimated Complexity

- **Story Points**: 5
- **Development Hours**: 7.5
- **Team**: Backend (4h), Frontend (5h), QA (2h)

## Definition of Done

- [ ] Clean Architecture implementada
- [ ] Unit tests >80% cobertura
- [ ] Integration tests para límites de plan
- [ ] E2E tests para todos los escenarios
- [ ] Validación de seguridad XSS
- [ ] Performance test < 200ms
- [ ] Sincronización WebSocket funcional
- [ ] Documentación API actualizada
- [ ] Code review aprobado
- [ ] QA sign-off en staging
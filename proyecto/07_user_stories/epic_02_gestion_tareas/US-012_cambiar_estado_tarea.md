# US-012: Cambiar Estado de Tarea

## User Story

**Como** usuario trabajando en tareas
**Quiero** cambiar el estado de mis tareas según avanzo
**Para** reflejar el progreso real de mi trabajo

## Business Value

El cambio de estado es fundamental para el tracking de progreso. El 70% de la productividad percibida viene de ver tareas moverse de "pendiente" a "completado". Es clave para las métricas de productividad y analytics.

**Value Metrics**:
- Tareas completadas por usuario por semana > 20
- Tiempo promedio en estado IN_PROGRESS < 2 días
- Tasa de tareas bloqueadas < 10%
- Tareas reabiertas < 5%

## Acceptance Criteria

**Functional Requirements**:
1. [ ] Transiciones válidas entre estados según máquina de estados
2. [ ] Cambio con un click o arrastrar a columna kanban
3. [ ] Registro automático de timestamp en cada cambio
4. [ ] Cálculo automático de duración real al completar
5. [ ] Notificación a asignados cuando cambia estado
6. [ ] Validación de dependencias antes de completar
7. [ ] Comentario opcional al bloquear tarea
8. [ ] Bulk update para múltiples tareas
9. [ ] Atajos de teclado (Space para toggle completado)
10. [ ] Animación visual del cambio de estado

**Non-Functional Requirements**:
- **Performance**: Cambio de estado < 100ms
- **Security**: Solo el asignado o creador puede cambiar estado
- **Usability**: Feedback visual inmediato
- **Reliability**: Cambios persistentes incluso offline

## BDD Scenarios

### Scenario 1: Completar tarea simple
```gherkin
Given una tarea "Enviar reporte" en estado PENDING
And asignada a "carlos@example.com"
When el usuario marca la tarea como completada
Then el sistema debe cambiar estado a COMPLETED
And establecer completedAt con timestamp actual
And calcular actualDuration desde createdAt
And mostrar animación de checkmark
And sincronizar el cambio inmediatamente
And actualizar métricas de productividad
```

### Scenario 2: Bloquear tarea con razón
```gherkin
Given una tarea "Implementar feature" en estado IN_PROGRESS
When el usuario cambia a estado BLOCKED
Then el sistema debe solicitar razón del bloqueo
And al ingresar "Esperando aprobación de diseño"
And confirmar el cambio
Then establecer estado BLOCKED
And agregar comentario automático con la razón
And notificar al project manager
And marcar visualmente con icono de advertencia
```

### Scenario 3: Validación de dependencias
```gherkin
Given una tarea "Deploy a producción" con dependencia de "Pasar QA"
And la tarea "Pasar QA" está en estado IN_PROGRESS
When el usuario intenta marcar "Deploy a producción" como COMPLETED
Then el sistema debe rechazar el cambio
And mostrar "No puedes completar esta tarea hasta que 'Pasar QA' esté completada"
And resaltar la tarea bloqueante
```

## Technical Considerations

### Domain Model Impact
**Entities**: Task (actualización de status)
**Value Objects**: TaskStatus, StateTransition
**Business Rules**: R11-R15 sobre transiciones de estado
**Domain Events**: TaskStatusChanged, TaskCompleted, TaskBlocked

### Architecture Alignment
**Bounded Context**: Task Management
**API Endpoints**:
- PATCH /api/tasks/{id}/status
- POST /api/tasks/bulk-status-update

**Database Schema**:
```sql
task_status_history: task_id, from_status, to_status,
                    changed_by, changed_at, reason
```

### Dependencies
- **Blocks**: Analytics (US-080)
- **Blocked By**: US-010
- **Related**: US-013 (dependencias)

## Estimated Complexity

- **Story Points**: 3
- **Development Hours**: 4.5
- **Team**: Backend (3h), Frontend (3h), QA (1.5h)

## Definition of Done

- [ ] Máquina de estados implementada
- [ ] Validaciones de transición
- [ ] Historial de estados
- [ ] Tests de todas las transiciones
- [ ] Animaciones UI
- [ ] Notificaciones configuradas
- [ ] Bulk update funcional
- [ ] Documentación actualizada
- [ ] Code review aprobado
- [ ] QA sign-off
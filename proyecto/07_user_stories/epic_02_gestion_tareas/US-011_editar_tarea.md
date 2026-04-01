# US-011: Editar Tarea Existente

## User Story

**Como** usuario con tareas creadas
**Quiero** poder editar todos los campos de mis tareas
**Para** mantener la información actualizada según evoluciona mi trabajo

## Business Value

La capacidad de editar tareas es fundamental para mantener el sistema útil y actualizado. El 60% de las tareas requieren al menos una actualización durante su ciclo de vida. Una edición fluida mejora la adopción continua del sistema.

**Value Metrics**:
- Tareas editadas por usuario por semana > 10
- Tiempo promedio de edición < 3 segundos
- Conflictos de sincronización < 0.1%
- Satisfacción con la edición > 4.5/5

## Acceptance Criteria

**Functional Requirements**:
1. [ ] Todos los campos editables excepto ID y fecha creación
2. [ ] Guardado automático con debounce de 1 segundo
3. [ ] Indicador visual de "guardando" y "guardado"
4. [ ] Historial de cambios con posibilidad de deshacer
5. [ ] Edición inline sin modal para campos simples
6. [ ] Editor rich text para descripción con markdown
7. [ ] Validación en tiempo real de campos
8. [ ] Detección de conflictos en edición simultánea
9. [ ] Bloqueo optimista para prevenir sobrescritura
10. [ ] Acceso rápido con doble click o tecla E

**Non-Functional Requirements**:
- **Performance**: Actualización < 100ms local, < 2s sincronización
- **Security**: Validación de permisos, sanitización XSS
- **Usability**: Cambios visibles inmediatamente (optimistic UI)
- **Reliability**: Reintentos automáticos si falla guardado

## BDD Scenarios

### Scenario 1: Edición exitosa de múltiples campos
```gherkin
Given una tarea "Revisar documento" propiedad de "ana@example.com"
When la usuaria edita:
  | Campo | Valor anterior | Valor nuevo |
  | Título | Revisar documento | Revisar documento Q1 |
  | Prioridad | MEDIUM | HIGH |
  | Fecha | 2024-03-20 | 2024-03-18 |
Then el sistema debe guardar cambios automáticamente
And mostrar indicador "Guardando..." por 1 segundo
And luego mostrar "Cambios guardados"
And sincronizar con otros dispositivos en < 2 segundos
And registrar en historial de cambios
```

### Scenario 2: Conflicto de edición simultánea
```gherkin
Given dos usuarios editando la misma tarea simultáneamente
When Usuario A cambia prioridad a HIGH
And Usuario B cambia prioridad a LOW al mismo tiempo
Then el sistema debe detectar el conflicto
And aplicar last-write-wins (Usuario B)
And notificar a Usuario A: "La tarea fue modificada por otro usuario"
And ofrecer opciones: "Ver cambios" o "Sobrescribir"
```

### Scenario 3: Deshacer cambios
```gherkin
Given un usuario editó el título de "Llamar cliente" a "Email cliente"
And han pasado menos de 30 segundos
When presiona Ctrl+Z o click en "Deshacer"
Then el sistema debe revertir al título anterior "Llamar cliente"
And sincronizar el cambio revertido
And mantener el historial completo
```

## Technical Considerations

### Domain Model Impact
**Entities**: Task (actualización)
**Value Objects**: TaskHistory
**Business Rules**: R7-R10 sobre edición
**Domain Events**: TaskUpdated, TaskConflictDetected

### Architecture Alignment
**Bounded Context**: Task Management
**API Endpoints**:
- PUT /api/tasks/{id}
- PATCH /api/tasks/{id}
- GET /api/tasks/{id}/history

**Database Schema**:
```sql
task_history table: task_id, field_name, old_value,
                   new_value, changed_by, changed_at
```

### Dependencies
- **Blocks**: Ninguno
- **Blocked By**: US-010 (crear tarea)
- **Related**: US-012 (cambiar estado)

## Estimated Complexity

- **Story Points**: 5
- **Development Hours**: 7.5
- **Team**: Backend (4h), Frontend (5h), QA (2h)

## Definition of Done

- [ ] Optimistic UI implementado
- [ ] Detección de conflictos funcional
- [ ] Historial de cambios persistente
- [ ] Tests de concurrencia
- [ ] Validación XSS completa
- [ ] WebSocket sync < 2s
- [ ] Undo/Redo funcional
- [ ] Documentación actualizada
- [ ] Code review aprobado
- [ ] QA sign-off
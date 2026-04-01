# US-021: Asociar Tareas a Proyecto

## User Story

**Como** usuario con proyectos creados
**Quiero** asociar tareas existentes y nuevas a mis proyectos
**Para** organizar mi trabajo y ver progreso consolidado

## Business Value

La asociación de tareas a proyectos es esencial para la organización efectiva. Mejora la visibilidad del progreso en un 35% y reduce el tiempo de búsqueda de tareas relacionadas en 40%.

**Value Metrics**:
- Tareas asociadas a proyectos > 70%
- Tiempo de asociación < 2 segundos
- Reasignaciones por semana: 5-10
- Satisfacción con organización > 4.5/5

## Acceptance Criteria

**Functional Requirements**:
1. [ ] Asociar tarea a proyecto desde creación
2. [ ] Mover tareas entre proyectos
3. [ ] Asociación múltiple (bulk) de tareas
4. [ ] Desasociar tarea de proyecto
5. [ ] Heredar configuración del proyecto
6. [ ] Actualización inmediata de métricas
7. [ ] Drag & drop en vista kanban
8. [ ] Filtro de tareas sin proyecto
9. [ ] Sugerencia inteligente de proyecto
10. [ ] Historial de cambios de proyecto

**Non-Functional Requirements**:
- **Performance**: Asociación < 200ms
- **Security**: Validar permisos del proyecto
- **Usability**: Drag & drop intuitivo
- **Reliability**: Consistencia transaccional

## BDD Scenarios

### Scenario 1: Asociar tarea nueva a proyecto
```gherkin
Given un proyecto "Website Redesign" activo
When el usuario crea una tarea "Diseñar homepage"
And selecciona "Website Redesign" como proyecto
Then la tarea debe asociarse al proyecto
And heredar color y etiquetas del proyecto
And el contador de tareas del proyecto incrementa a n+1
And el progreso del proyecto se recalcula
And la tarea aparece en la vista del proyecto
```

### Scenario 2: Mover tareas entre proyectos
```gherkin
Given una tarea "Revisar contratos" en proyecto "Legal Q1"
When el usuario la mueve a proyecto "Legal Q2"
Then la tarea debe desasociarse de "Legal Q1"
And asociarse a "Legal Q2"
And actualizar métricas de ambos proyectos
And registrar el cambio en historial
And notificar a miembros del proyecto si es compartido
```

### Scenario 3: Asociación masiva
```gherkin
Given 10 tareas sin proyecto asignado
When el usuario selecciona todas
And elige "Asociar a proyecto" > "Marketing 2024"
Then todas las tareas deben asociarse
And mostrar progreso de operación
And actualizar vista del proyecto
And permitir deshacer la operación masiva
```

## Technical Considerations

### Domain Model Impact
**Entities**: Task (projectId), Project (taskCount)
**Value Objects**: ProjectAssociation
**Business Rules**: Tareas solo en un proyecto a la vez
**Domain Events**: TaskAssignedToProject, TaskMovedBetweenProjects

### Architecture Alignment
**Bounded Context**: Task Management, Collaboration
**API Endpoints**:
- PUT /api/tasks/{id}/project
- POST /api/projects/{id}/tasks/bulk-assign
- DELETE /api/tasks/{id}/project

### Dependencies
- **Blocks**: US-022 (vistas de proyecto)
- **Blocked By**: US-020, US-010
- **Related**: US-080 (métricas)

## Estimated Complexity

- **Story Points**: 3
- **Development Hours**: 4.5
- **Team**: Backend (3h), Frontend (3h), QA (1.5h)

## Definition of Done

- [ ] Asociación/desasociación funcional
- [ ] Bulk operations implementado
- [ ] Drag & drop en kanban
- [ ] Recálculo de métricas
- [ ] Tests de consistencia
- [ ] Historial de cambios
- [ ] Documentación
- [ ] Code review
- [ ] QA sign-off
# US-013: Gestionar Subtareas

## User Story

**Como** usuario con tareas complejas
**Quiero** dividir mis tareas en subtareas más pequeñas
**Para** gestionar mejor el trabajo y ver progreso granular

## Business Value

Las subtareas aumentan la completación de proyectos complejos en un 35% al hacer el trabajo más manejable. Es una característica diferenciadora que mejora significativamente la organización del trabajo.

**Value Metrics**:
- Tareas con subtareas > 30%
- Completación de tareas con subtareas > 85%
- Profundidad promedio de anidación: 2 niveles
- Reducción de tareas abandonadas: 25%

## Acceptance Criteria

**Functional Requirements**:
1. [ ] Crear subtareas desde tarea padre
2. [ ] Máximo 3 niveles de anidación
3. [ ] Heredar proyecto y etiquetas del padre
4. [ ] Progreso automático del padre basado en subtareas
5. [ ] Expandir/colapsar vista de subtareas
6. [ ] Mover subtareas entre padres (drag & drop)
7. [ ] Convertir tarea en subtarea y viceversa
8. [ ] Completar padre completa todas las subtareas
9. [ ] Indicador visual de cantidad de subtareas
10. [ ] Bulk operations en subtareas

**Non-Functional Requirements**:
- **Performance**: Carga de árbol < 200ms para 100 subtareas
- **Security**: Permisos heredados del padre
- **Usability**: Indentación clara, drag & drop intuitivo
- **Reliability**: Prevención de referencias circulares

## BDD Scenarios

### Scenario 1: Crear subtarea desde tarea padre
```gherkin
Given una tarea "Lanzar nueva feature" sin subtareas
When el usuario hace click en "Agregar subtarea"
And ingresa título "Diseñar mockups"
Then el sistema debe crear la subtarea
And establecer parentTaskId = "Lanzar nueva feature"
And heredar proyecto y etiquetas del padre
And mostrar la subtarea indentada bajo el padre
And actualizar contador a "1 subtarea"
And recalcular progreso del padre (0% completado)
```

### Scenario 2: Progreso automático del padre
```gherkin
Given una tarea "Proyecto Q1" con 4 subtareas
And 2 subtareas están COMPLETED
And 1 subtarea está IN_PROGRESS
And 1 subtarea está PENDING
When se visualiza el progreso
Then el padre debe mostrar "50% completado"
And barra de progreso visual al 50%
And al completar todas las subtareas
Then preguntar "¿Marcar tarea padre como completada?"
```

### Scenario 3: Prevención de anidación excesiva
```gherkin
Given una estructura: Tarea > Subtarea > Sub-subtarea
When el usuario intenta crear una subtarea de la sub-subtarea
Then el sistema debe rechazar la operación
And mostrar "Máximo 3 niveles de anidación permitidos"
And sugerir "Crea una tarea separada en su lugar"
```

## Technical Considerations

### Domain Model Impact
**Entities**: Task (parentTaskId, cálculo de progreso)
**Value Objects**: TaskHierarchy, ProgressCalculation
**Business Rules**: R16-R20 sobre jerarquías
**Domain Events**: SubtaskCreated, ParentProgressUpdated

### Architecture Alignment
**Bounded Context**: Task Management
**API Endpoints**:
- POST /api/tasks/{parentId}/subtasks
- GET /api/tasks/{id}/tree
- PUT /api/tasks/{id}/parent

**Database Schema**:
```sql
tasks table: parentTaskId (self-reference)
Índice: (parentTaskId, status) para queries eficientes
```

### Dependencies
- **Blocks**: US-014 (archivos en subtareas)
- **Blocked By**: US-010
- **Related**: US-020 (proyectos)

## Estimated Complexity

- **Story Points**: 5
- **Development Hours**: 7.5
- **Team**: Backend (5h), Frontend (5h), QA (2h)

## Definition of Done

- [ ] Jerarquía de 3 niveles funcional
- [ ] Cálculo de progreso automático
- [ ] Drag & drop implementado
- [ ] Prevención de ciclos
- [ ] Tests de jerarquías complejas
- [ ] UI tree view optimizado
- [ ] Bulk operations
- [ ] Documentación
- [ ] Code review
- [ ] QA sign-off
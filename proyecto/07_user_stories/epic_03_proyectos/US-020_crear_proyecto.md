# US-020: Crear Proyecto

## User Story

**Como** usuario con múltiples tareas relacionadas
**Quiero** crear proyectos para agrupar mis tareas
**Para** organizar mejor mi trabajo y ver el progreso consolidado

## Business Value

Los proyectos son fundamentales para la organización del trabajo complejo. Usuarios con proyectos tienen 3x mayor retención y completan 40% más tareas. Es clave para escalar de tareas individuales a iniciativas complejas.

**Value Metrics**:
- Usuarios con al menos 1 proyecto > 60%
- Proyectos promedio por usuario: 3-5
- Tareas organizadas en proyectos > 70%
- Mejora en completación de iniciativas: 35%

## Acceptance Criteria

**Functional Requirements**:
1. [ ] Formulario con nombre (obligatorio), descripción, color, icono
2. [ ] Selección de vista por defecto (lista, kanban, calendario)
3. [ ] Configuración de visibilidad (privado, equipo, público)
4. [ ] Fechas de inicio y fin opcionales
5. [ ] Etiquetas de proyecto para categorización
6. [ ] Límite de proyectos por plan (10 FREE, 50 PREMIUM, ilimitado BUSINESS)
7. [ ] Duplicar proyecto existente como base
8. [ ] Proyecto favorito para acceso rápido
9. [ ] Imagen de portada opcional
10. [ ] Configuración de notificaciones del proyecto

**Non-Functional Requirements**:
- **Performance**: Creación < 500ms
- **Security**: Validación de permisos
- **Usability**: Wizard guiado para primera creación
- **Reliability**: Transacción atómica

## BDD Scenarios

### Scenario 1: Crear proyecto básico exitoso
```gherkin
Given un usuario "laura@example.com" con plan PREMIUM
And tiene 5 proyectos activos
When crea un proyecto con:
  | Campo | Valor |
  | Nombre | Q1 Marketing Campaign |
  | Descripción | Campaña de lanzamiento producto X |
  | Color | #3B82F6 |
  | Vista default | Kanban |
  | Visibilidad | Team |
Then el sistema debe crear el proyecto con ID único
And establecer laura@example.com como owner
And configurar las preferencias especificadas
And mostrar el proyecto en la lista de proyectos
And establecer progreso inicial en 0%
And redirigir a la vista kanban del proyecto
```

### Scenario 2: Límite de proyectos alcanzado
```gherkin
Given un usuario con plan FREE y 10 proyectos
When intenta crear un proyecto adicional
Then el sistema debe mostrar "Límite de 10 proyectos alcanzado"
And ofrecer "Archivar proyecto antiguo" o "Actualizar a Premium"
And NO crear el proyecto
```

### Scenario 3: Duplicar proyecto existente
```gherkin
Given un proyecto "Template Onboarding" con 15 tareas
When el usuario selecciona "Duplicar proyecto"
And modifica el nombre a "Onboarding Q2 2024"
Then el sistema debe crear nuevo proyecto
And copiar todas las tareas con estado PENDING
And mantener estructura de subtareas
And resetear fechas relativas al día actual
And NO copiar comentarios ni archivos
```

## Technical Considerations

### Domain Model Impact
**Entities**: Project (nueva instancia)
**Value Objects**: ProjectSettings, Visibility, ProjectStatus
**Business Rules**: R32-R35 sobre límites de proyectos
**Domain Events**: ProjectCreated, ProjectDuplicated

### Architecture Alignment
**Bounded Context**: Collaboration
**API Endpoints**:
- POST /api/projects
- POST /api/projects/{id}/duplicate
- GET /api/projects

**Database Schema**:
```sql
-- collaboration schema
projects table: id, name, description, owner_id, team_id,
               color, icon, default_view, visibility,
               start_date, end_date, created_at, status
```

### Dependencies
- **Blocks**: US-021 (asociar tareas)
- **Blocked By**: US-001 (autenticación)
- **Related**: US-040 (equipos)

## Estimated Complexity

- **Story Points**: 5
- **Development Hours**: 7.5
- **Team**: Backend (5h), Frontend (5h), QA (2h)

## Definition of Done

- [ ] CRUD de proyectos completo
- [ ] Validación de límites por plan
- [ ] Duplicación funcional
- [ ] Favoritos implementado
- [ ] Tests de límites
- [ ] UI responsive
- [ ] Documentación API
- [ ] Code review
- [ ] QA sign-off
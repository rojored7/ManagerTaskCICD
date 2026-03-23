# Modelo de Dominio - Task Manager

## 1. Entidades (Entities)

### 1.1 Task (Tarea)
**Identidad**: `taskId` (UUID)

**Atributos**:
- `taskId`: UUID - Identificador único
- `title`: String (1-200 chars) - Título de la tarea
- `description`: String (0-4000 chars) - Descripción detallada
- `status`: TaskStatus - Estado actual
- `priority`: Priority - Nivel de prioridad
- `dueDate`: DateTime? - Fecha de vencimiento
- `completedAt`: DateTime? - Fecha de completación
- `estimatedDuration`: Duration? - Duración estimada
- `actualDuration`: Duration? - Duración real
- `createdAt`: DateTime - Fecha de creación
- `updatedAt`: DateTime - Última actualización
- `createdBy`: UserId - Usuario creador
- `assignedTo`: UserId? - Usuario asignado
- `projectId`: ProjectId? - Proyecto al que pertenece
- `parentTaskId`: TaskId? - Tarea padre (para subtareas)
- `tags`: Set<Tag> - Etiquetas asociadas
- `attachments`: List<Attachment> - Archivos adjuntos
- `recurrenceRule`: RecurrenceRule? - Regla de recurrencia
- `dependencies`: Set<TaskId> - Tareas de las que depende
- `customFields`: Map<String, Any> - Campos personalizables

**Comportamientos**:
- `create()`: Crear nueva tarea
- `updateDetails()`: Actualizar información básica
- `changeStatus()`: Cambiar estado (con validación de transiciones)
- `assign()`: Asignar a usuario
- `reschedule()`: Cambiar fecha de vencimiento
- `complete()`: Marcar como completada
- `reopen()`: Reabrir tarea completada
- `addSubtask()`: Agregar subtarea
- `addDependency()`: Agregar dependencia
- `addTag()`: Agregar etiqueta
- `attachFile()`: Adjuntar archivo
- `addComment()`: Agregar comentario
- `calculateProgress()`: Calcular progreso basado en subtareas

**Estados (TaskStatus)**:
- `PENDING`: Pendiente
- `IN_PROGRESS`: En progreso
- `BLOCKED`: Bloqueada
- `COMPLETED`: Completada
- `CANCELLED`: Cancelada
- `ARCHIVED`: Archivada

### 1.2 User (Usuario)
**Identidad**: `userId` (UUID)

**Atributos**:
- `userId`: UUID - Identificador único
- `email`: Email - Correo electrónico único
- `username`: String - Nombre de usuario
- `fullName`: String - Nombre completo
- `avatar`: URL? - Foto de perfil
- `role`: UserRole - Rol en el sistema
- `timezone`: TimeZone - Zona horaria
- `language`: Language - Idioma preferido
- `preferences`: UserPreferences - Preferencias de usuario
- `status`: UserStatus - Estado de la cuenta
- `createdAt`: DateTime - Fecha de registro
- `lastLogin`: DateTime? - Último acceso
- `subscription`: Subscription - Plan de suscripción
- `storageUsed`: Size - Almacenamiento usado
- `deviceTokens`: Set<DeviceToken> - Tokens para notificaciones

**Comportamientos**:
- `register()`: Registrar nuevo usuario
- `updateProfile()`: Actualizar perfil
- `changePassword()`: Cambiar contraseña
- `updatePreferences()`: Actualizar preferencias
- `upgradeSubscription()`: Mejorar plan
- `deactivate()`: Desactivar cuenta
- `addDevice()`: Agregar dispositivo
- `removeDevice()`: Remover dispositivo
- `calculateProductivity()`: Calcular métricas de productividad

### 1.3 Project (Proyecto)
**Identidad**: `projectId` (UUID)

**Atributos**:
- `projectId`: UUID - Identificador único
- `name`: String - Nombre del proyecto
- `description`: String - Descripción
- `color`: Color - Color para visualización
- `icon`: Icon? - Icono del proyecto
- `status`: ProjectStatus - Estado del proyecto
- `visibility`: Visibility - Visibilidad (privado/equipo/público)
- `ownerId`: UserId - Propietario del proyecto
- `teamId`: TeamId? - Equipo asociado
- `startDate`: DateTime? - Fecha de inicio
- `endDate`: DateTime? - Fecha de fin
- `progress`: Percentage - Progreso calculado
- `createdAt`: DateTime - Fecha de creación
- `settings`: ProjectSettings - Configuraciones del proyecto
- `templates`: List<TaskTemplate> - Plantillas de tareas

**Comportamientos**:
- `create()`: Crear proyecto
- `updateDetails()`: Actualizar información
- `addMember()`: Agregar miembro
- `removeMember()`: Remover miembro
- `archive()`: Archivar proyecto
- `restore()`: Restaurar proyecto archivado
- `duplicate()`: Duplicar proyecto
- `calculateProgress()`: Calcular progreso basado en tareas
- `applyTemplate()`: Aplicar plantilla de proyecto
- `exportData()`: Exportar datos del proyecto

### 1.4 Team (Equipo)
**Identidad**: `teamId` (UUID)

**Atributos**:
- `teamId`: UUID - Identificador único
- `name`: String - Nombre del equipo
- `description`: String - Descripción
- `organizationId`: OrganizationId? - Organización padre
- `leaderId`: UserId - Líder del equipo
- `members`: Set<TeamMember> - Miembros del equipo
- `invitations`: List<Invitation> - Invitaciones pendientes
- `createdAt`: DateTime - Fecha de creación
- `settings`: TeamSettings - Configuraciones del equipo
- `subscription`: TeamSubscription - Plan del equipo

**Comportamientos**:
- `create()`: Crear equipo
- `inviteMember()`: Invitar miembro
- `acceptInvitation()`: Aceptar invitación
- `removeMember()`: Remover miembro
- `changeLeader()`: Cambiar líder
- `updateSettings()`: Actualizar configuración
- `calculateCapacity()`: Calcular capacidad del equipo
- `distributeWorkload()`: Distribuir carga de trabajo

### 1.5 Comment (Comentario)
**Identidad**: `commentId` (UUID)

**Atributos**:
- `commentId`: UUID - Identificador único
- `content`: String - Contenido del comentario
- `authorId`: UserId - Autor
- `taskId`: TaskId - Tarea asociada
- `parentCommentId`: CommentId? - Comentario padre (para respuestas)
- `mentions`: Set<UserId> - Usuarios mencionados
- `createdAt`: DateTime - Fecha de creación
- `updatedAt`: DateTime? - Última edición
- `isEdited`: Boolean - Si fue editado

**Comportamientos**:
- `create()`: Crear comentario
- `edit()`: Editar contenido
- `delete()`: Eliminar comentario
- `mention()`: Mencionar usuario
- `reply()`: Responder a comentario

## 2. Value Objects

### 2.1 TaskTemplate
**Atributos**:
- `name`: String - Nombre de la plantilla
- `defaultTitle`: String - Título por defecto
- `defaultDescription`: String - Descripción por defecto
- `defaultTags`: Set<Tag> - Etiquetas por defecto
- `defaultPriority`: Priority - Prioridad por defecto
- `defaultDuration`: Duration? - Duración estimada por defecto
- `subtaskTemplates`: List<TaskTemplate> - Plantillas de subtareas

**Reglas de igualdad**: Dos plantillas son iguales si tienen el mismo nombre y contenido

### 2.2 RecurrenceRule
**Atributos**:
- `pattern`: RecurrencePattern - Patrón (diario, semanal, mensual, anual)
- `interval`: Integer - Intervalo de repetición
- `daysOfWeek`: Set<DayOfWeek>? - Días de la semana (para semanal)
- `dayOfMonth`: Integer? - Día del mes (para mensual)
- `endDate`: DateTime? - Fecha de fin de recurrencia
- `maxOccurrences`: Integer? - Número máximo de ocurrencias

**Validaciones**:
- Interval debe ser positivo
- DaysOfWeek solo para patrón semanal
- DayOfMonth entre 1 y 31

### 2.3 Priority
**Valores posibles**:
- `URGENT`: Urgente (debe hacerse inmediatamente)
- `HIGH`: Alta (importante y con fecha límite cercana)
- `MEDIUM`: Media (importante pero no urgente)
- `LOW`: Baja (puede esperar)
- `NONE`: Sin prioridad definida

**Comportamientos**:
- `compare()`: Comparar prioridades
- `toNumericValue()`: Convertir a valor numérico para ordenamiento

### 2.4 Tag
**Atributos**:
- `name`: String (1-30 chars) - Nombre de la etiqueta
- `color`: Color - Color asociado

**Validaciones**:
- Nombre sin espacios al inicio/final
- Color válido en formato hexadecimal

### 2.5 Attachment
**Atributos**:
- `fileId`: String - ID del archivo en almacenamiento
- `fileName`: String - Nombre del archivo
- `fileSize`: Size - Tamaño del archivo
- `mimeType`: String - Tipo MIME
- `uploadedAt`: DateTime - Fecha de carga
- `uploadedBy`: UserId - Usuario que cargó

**Validaciones**:
- Tamaño máximo según plan de suscripción
- Tipos MIME permitidos

### 2.6 TeamMember
**Atributos**:
- `userId`: UserId - ID del usuario
- `role`: TeamRole - Rol en el equipo
- `joinedAt`: DateTime - Fecha de ingreso
- `permissions`: Set<Permission> - Permisos específicos

### 2.7 UserPreferences
**Atributos**:
- `theme`: Theme - Tema de la interfaz
- `defaultView`: ViewType - Vista por defecto
- `notificationSettings`: NotificationSettings - Configuración de notificaciones
- `workingHours`: WorkingHours - Horario laboral
- `weekStartDay`: DayOfWeek - Día de inicio de semana
- `dateFormat`: DateFormat - Formato de fecha
- `timeFormat`: TimeFormat - Formato de hora

### 2.8 NotificationSettings
**Atributos**:
- `emailEnabled`: Boolean - Notificaciones por email
- `pushEnabled`: Boolean - Notificaciones push
- `taskReminders`: ReminderSettings - Recordatorios de tareas
- `mentionAlerts`: Boolean - Alertas de menciones
- `dailyDigest`: Boolean - Resumen diario
- `weeklyReport`: Boolean - Reporte semanal

### 2.9 WorkingHours
**Atributos**:
- `monday`: TimeRange? - Horario del lunes
- `tuesday`: TimeRange? - Horario del martes
- `wednesday`: TimeRange? - Horario del miércoles
- `thursday`: TimeRange? - Horario del jueves
- `friday`: TimeRange? - Horario del viernes
- `saturday`: TimeRange? - Horario del sábado
- `sunday`: TimeRange? - Horario del domingo
- `timezone`: TimeZone - Zona horaria

### 2.10 Subscription
**Atributos**:
- `plan`: PlanType - Tipo de plan (FREE, PREMIUM, BUSINESS)
- `status`: SubscriptionStatus - Estado de la suscripción
- `startDate`: DateTime - Fecha de inicio
- `endDate`: DateTime? - Fecha de fin
- `limits`: SubscriptionLimits - Límites del plan
- `billingCycle`: BillingCycle? - Ciclo de facturación

## 3. Aggregates

### 3.1 Task Aggregate
**Root**: Task

**Entidades incluidas**:
- Task (root)
- Comment

**Value Objects incluidos**:
- Tag
- Attachment
- RecurrenceRule

**Invariantes**:
- Una tarea no puede ser su propia subtarea
- Una tarea no puede depender de sí misma (ni crear dependencias circulares)
- Una tarea completada no puede tener subtareas pendientes
- Las fechas de subtareas deben estar dentro del rango de la tarea padre
- El asignado debe ser miembro del proyecto (si existe)

**Boundary**: Todo lo relacionado con la gestión y ciclo de vida de una tarea individual

### 3.2 User Aggregate
**Root**: User

**Value Objects incluidos**:
- UserPreferences
- NotificationSettings
- Subscription
- DeviceToken

**Invariantes**:
- El email debe ser único en el sistema
- El usuario no puede exceder los límites de su plan de suscripción
- Un usuario desactivado no puede realizar acciones

**Boundary**: Todo lo relacionado con la identidad y preferencias del usuario

### 3.3 Project Aggregate
**Root**: Project

**Value Objects incluidos**:
- ProjectSettings
- TaskTemplate

**Invariantes**:
- El propietario debe ser miembro del proyecto
- Un proyecto archivado no puede modificarse
- Los miembros del proyecto deben tener al menos un permiso

**Boundary**: Organización y agrupación de tareas con configuración compartida

### 3.4 Team Aggregate
**Root**: Team

**Entidades incluidas**:
- Team (root)

**Value Objects incluidos**:
- TeamMember
- Invitation
- TeamSettings

**Invariantes**:
- Un equipo debe tener al menos un líder
- Los miembros no pueden exceder el límite del plan
- Las invitaciones expiran después de 7 días

**Boundary**: Gestión de equipos y colaboración

## 4. Reglas de Negocio (Business Rules)

### 4.1 Reglas de Creación de Tareas
- **R1**: Una tarea debe tener un título de entre 1 y 200 caracteres
- **R2**: La fecha de vencimiento debe ser futura (excepto al editar tareas existentes)
- **R3**: Las subtareas heredan el proyecto del padre
- **R4**: Un usuario FREE puede crear máximo 100 tareas activas
- **R5**: Un usuario PREMIUM puede crear máximo 1000 tareas activas
- **R6**: Un usuario BUSINESS tiene tareas ilimitadas

### 4.2 Reglas de Priorización
- **R7**: El sistema sugiere prioridad basado en: fecha de vencimiento + palabras clave + historial
- **R8**: Tareas con vencimiento < 24 horas se marcan automáticamente como URGENT
- **R9**: La priorización automática puede ser sobrescrita por el usuario
- **R10**: Las tareas bloqueadas no pueden tener prioridad URGENT

### 4.3 Reglas de Colaboración
- **R11**: Solo el propietario o líder puede eliminar un proyecto
- **R12**: Los miembros con permiso VIEW solo pueden ver, no editar
- **R13**: Los miembros con permiso EDIT pueden modificar tareas pero no configuración
- **R14**: Los miembros con permiso ADMIN tienen control total excepto eliminar proyecto
- **R15**: Las menciones (@usuario) generan notificación inmediata

### 4.4 Reglas de Sincronización
- **R16**: Los cambios se sincronizan en máximo 2 segundos con conexión activa
- **R17**: En modo offline, se permite hasta 72 horas de cambios locales
- **R18**: Los conflictos se resuelven por timestamp (último cambio gana)
- **R19**: Máximo 10 dispositivos simultáneos por cuenta

### 4.5 Reglas de Automatización
- **R20**: Las reglas de automatización se ejecutan máximo 1 vez por minuto
- **R21**: Un usuario FREE puede tener máximo 3 reglas activas
- **R22**: Un usuario PREMIUM puede tener máximo 20 reglas activas
- **R23**: Las automatizaciones no pueden crear loops infinitos

### 4.6 Reglas de Notificación
- **R24**: Los recordatorios se envían basados en la zona horaria del usuario
- **R25**: Máximo 10 notificaciones push por hora por usuario
- **R26**: El resumen diario se envía a las 8 AM hora local del usuario
- **R27**: Las notificaciones respetan el horario laboral configurado

### 4.7 Reglas de Almacenamiento
- **R28**: Plan FREE: 5 GB de almacenamiento total
- **R29**: Plan PREMIUM: 50 GB de almacenamiento total
- **R30**: Plan BUSINESS: 500 GB por equipo
- **R31**: Archivos individuales máximo 100 MB (FREE), 500 MB (PREMIUM), 2 GB (BUSINESS)

## 5. Invariantes (Invariants)

### 5.1 Invariantes de Tarea
- **I1**: El ciclo de vida de una tarea es: PENDING → IN_PROGRESS → COMPLETED (con posibles transiciones a BLOCKED o CANCELLED)
- **I2**: Una tarea completada tiene `completedAt` no nulo
- **I3**: Una tarea con subtareas tiene progreso = promedio(progreso de subtareas)
- **I4**: Las dependencias entre tareas no pueden formar ciclos

### 5.2 Invariantes de Proyecto
- **I5**: Un proyecto activo tiene al menos un miembro
- **I6**: El progreso del proyecto está entre 0% y 100%
- **I7**: La fecha de fin debe ser posterior a la fecha de inicio

### 5.3 Invariantes de Usuario
- **I8**: Un email de usuario es único en todo el sistema
- **I9**: Un usuario no puede pertenecer a más de 50 equipos
- **I10**: El almacenamiento usado no puede exceder el límite del plan

### 5.4 Invariantes de Equipo
- **I11**: Un equipo tiene exactamente un líder activo
- **I12**: El número de miembros no excede el límite del plan
- **I13**: Un usuario no puede tener múltiples roles en el mismo equipo

## 6. Eventos de Dominio (Domain Events)

### 6.1 Eventos de Tarea
- **TaskCreated**: Nueva tarea creada
  - `taskId`, `title`, `createdBy`, `projectId?`, `timestamp`
- **TaskAssigned**: Tarea asignada a usuario
  - `taskId`, `assignedTo`, `assignedBy`, `timestamp`
- **TaskStatusChanged**: Estado de tarea cambiado
  - `taskId`, `oldStatus`, `newStatus`, `changedBy`, `timestamp`
- **TaskCompleted**: Tarea completada
  - `taskId`, `completedBy`, `completionTime`, `timestamp`
- **TaskReopened**: Tarea reabierta
  - `taskId`, `reopenedBy`, `reason?`, `timestamp`
- **TaskDeleted**: Tarea eliminada
  - `taskId`, `deletedBy`, `timestamp`
- **TaskPriorityChanged**: Prioridad cambiada
  - `taskId`, `oldPriority`, `newPriority`, `changedBy`, `timestamp`
- **SubtaskAdded**: Subtarea agregada
  - `parentTaskId`, `subtaskId`, `addedBy`, `timestamp`
- **TaskCommented**: Comentario agregado
  - `taskId`, `commentId`, `authorId`, `mentions[]`, `timestamp`
- **TaskDueDateApproaching**: Fecha límite próxima
  - `taskId`, `dueDate`, `hoursRemaining`, `timestamp`

### 6.2 Eventos de Usuario
- **UserRegistered**: Nuevo usuario registrado
  - `userId`, `email`, `registrationMethod`, `timestamp`
- **UserLoggedIn**: Usuario inició sesión
  - `userId`, `deviceInfo`, `ipAddress`, `timestamp`
- **UserSubscriptionUpgraded**: Suscripción mejorada
  - `userId`, `oldPlan`, `newPlan`, `timestamp`
- **UserPreferencesUpdated**: Preferencias actualizadas
  - `userId`, `changedPreferences[]`, `timestamp`
- **UserDeactivated**: Cuenta desactivada
  - `userId`, `reason`, `timestamp`

### 6.3 Eventos de Proyecto
- **ProjectCreated**: Proyecto creado
  - `projectId`, `name`, `createdBy`, `teamId?`, `timestamp`
- **ProjectMemberAdded**: Miembro agregado al proyecto
  - `projectId`, `userId`, `role`, `addedBy`, `timestamp`
- **ProjectMemberRemoved**: Miembro removido
  - `projectId`, `userId`, `removedBy`, `timestamp`
- **ProjectArchived**: Proyecto archivado
  - `projectId`, `archivedBy`, `timestamp`
- **ProjectRestored**: Proyecto restaurado
  - `projectId`, `restoredBy`, `timestamp`
- **ProjectCompleted**: Proyecto completado
  - `projectId`, `completionDate`, `finalProgress`, `timestamp`

### 6.4 Eventos de Equipo
- **TeamCreated**: Equipo creado
  - `teamId`, `name`, `leaderId`, `timestamp`
- **TeamMemberInvited**: Invitación enviada
  - `teamId`, `invitedEmail`, `invitedBy`, `role`, `timestamp`
- **TeamMemberJoined**: Miembro unido al equipo
  - `teamId`, `userId`, `role`, `timestamp`
- **TeamMemberLeft**: Miembro dejó el equipo
  - `teamId`, `userId`, `timestamp`
- **TeamLeaderChanged**: Líder cambiado
  - `teamId`, `oldLeaderId`, `newLeaderId`, `timestamp`

### 6.5 Eventos de Colaboración
- **UserMentioned**: Usuario mencionado
  - `mentionedUserId`, `mentionedBy`, `context`, `taskId`, `timestamp`
- **TaskShared**: Tarea compartida
  - `taskId`, `sharedWith[]`, `sharedBy`, `permissions`, `timestamp`
- **ProjectShared**: Proyecto compartido
  - `projectId`, `sharedWith[]`, `sharedBy`, `permissions`, `timestamp`

### 6.6 Eventos de Sistema
- **SyncConflictDetected**: Conflicto de sincronización detectado
  - `entityType`, `entityId`, `devices[]`, `timestamp`
- **StorageLimitReached**: Límite de almacenamiento alcanzado
  - `userId`, `currentUsage`, `limit`, `timestamp`
- **AutomationRuleTriggered**: Regla de automatización ejecutada
  - `ruleId`, `triggerCondition`, `actions[]`, `timestamp`
- **DataExported**: Datos exportados
  - `userId`, `exportType`, `entityCount`, `timestamp`

## 7. Lenguaje Ubicuo (Ubiquitous Language)

### Términos del Dominio

**Task (Tarea)**: Unidad de trabajo con un objetivo específico que puede ser completada
**Subtask (Subtarea)**: Tarea que forma parte de una tarea mayor
**Project (Proyecto)**: Contenedor de tareas relacionadas con un objetivo común
**Team (Equipo)**: Grupo de usuarios que colaboran en proyectos compartidos
**Sprint**: Período de tiempo fijo para completar un conjunto de tareas
**Backlog**: Lista de tareas pendientes sin asignar a un sprint específico
**Milestone (Hito)**: Punto de control importante en un proyecto
**Deadline (Fecha límite)**: Fecha y hora máxima para completar una tarea
**Priority (Prioridad)**: Nivel de importancia/urgencia de una tarea
**Tag (Etiqueta)**: Marcador para categorizar y filtrar tareas
**Workflow**: Flujo de estados por los que pasa una tarea
**Assignee (Asignado)**: Usuario responsable de completar una tarea
**Owner (Propietario)**: Usuario que creó o tiene control total sobre un recurso
**Member (Miembro)**: Usuario que pertenece a un equipo o proyecto
**Leader (Líder)**: Usuario con permisos administrativos en un equipo
**Mention (Mención)**: Referencia directa a un usuario en comentarios
**Attachment (Adjunto)**: Archivo asociado a una tarea
**Comment (Comentario)**: Nota o discusión sobre una tarea
**Reminder (Recordatorio)**: Notificación programada sobre una tarea
**Recurrence (Recurrencia)**: Patrón de repetición para tareas periódicas
**Template (Plantilla)**: Modelo reutilizable para crear tareas
**Progress (Progreso)**: Porcentaje de completación
**Workload (Carga de trabajo)**: Cantidad de trabajo asignado a un usuario
**Capacity (Capacidad)**: Cantidad máxima de trabajo que puede manejar un usuario/equipo
**Productivity (Productividad)**: Medida de eficiencia en completar tareas
**Dashboard**: Vista consolidada de métricas y estado
**Notification (Notificación)**: Alerta sobre eventos relevantes
**Sync (Sincronización)**: Proceso de actualizar datos entre dispositivos
**Offline Mode (Modo sin conexión)**: Capacidad de trabajar sin conexión a internet
**Conflict (Conflicto)**: Discrepancia entre versiones de datos
**Archive (Archivo)**: Almacenamiento de elementos inactivos
**Export (Exportación)**: Extracción de datos en formato externo
**Integration (Integración)**: Conexión con servicios externos
**Automation Rule (Regla de automatización)**: Acción automática basada en condiciones
**Permission (Permiso)**: Autorización para realizar acciones específicas
**Role (Rol)**: Conjunto de permisos predefinidos
**Subscription (Suscripción)**: Plan de servicio del usuario
**Storage (Almacenamiento)**: Espacio para archivos y datos
**Quota (Cuota)**: Límite de uso de recursos
**Billing (Facturación)**: Proceso de cobro por servicios

## 8. Relaciones entre Objetos del Dominio

### 8.1 Diagrama de Relaciones Principales

```mermaid
graph TB
    %% Entities
    User[User<br/>Entity]
    Task[Task<br/>Entity]
    Project[Project<br/>Entity]
    Team[Team<br/>Entity]
    Comment[Comment<br/>Entity]

    %% Value Objects
    UserPrefs[UserPreferences<br/>VO]
    Subscription[Subscription<br/>VO]
    Tag[Tag<br/>VO]
    Attachment[Attachment<br/>VO]
    RecurrenceRule[RecurrenceRule<br/>VO]
    TeamMember[TeamMember<br/>VO]
    TaskTemplate[TaskTemplate<br/>VO]

    %% Relationships
    User -->|1:N| Task
    User -->|1:1| UserPrefs
    User -->|1:1| Subscription
    User -->|N:M via TeamMember| Team
    User -->|1:N| Project
    User -->|1:N| Comment

    Task -->|0:N| Task
    Task -->|N:1| Project
    Task -->|0:1| RecurrenceRule
    Task -->|0:N| Tag
    Task -->|0:N| Attachment
    Task -->|1:N| Comment
    Task -->|N:M dependencies| Task

    Project -->|1:N| Task
    Project -->|N:M| User
    Project -->|0:1| Team
    Project -->|0:N| TaskTemplate

    Team -->|1:N| TeamMember
    Team -->|1:N| Project

    Comment -->|N:1| Task
    Comment -->|N:1| User
    Comment -->|0:N replies| Comment
```

### 8.2 Cardinalidades y Navegación

#### User ↔ Task
- **Cardinalidad**: 1:N (Un usuario puede tener muchas tareas)
- **Navegación**: Bidireccional
- **Referencia**: Task mantiene `createdBy` y `assignedTo` como UserId

#### User ↔ Project
- **Cardinalidad**: N:M (Muchos usuarios en muchos proyectos)
- **Navegación**: Bidireccional
- **Referencia**: A través de ProjectMembership

#### User ↔ Team
- **Cardinalidad**: N:M (Muchos usuarios en muchos equipos)
- **Navegación**: Bidireccional
- **Referencia**: A través de TeamMember value object

#### Task ↔ Project
- **Cardinalidad**: N:1 (Muchas tareas en un proyecto)
- **Navegación**: Unidireccional (Task → Project)
- **Referencia**: Task mantiene `projectId`

#### Task ↔ Task (Subtareas)
- **Cardinalidad**: 1:N (Una tarea puede tener muchas subtareas)
- **Navegación**: Bidireccional
- **Referencia**: Task mantiene `parentTaskId`

#### Task ↔ Task (Dependencias)
- **Cardinalidad**: N:M (Muchas tareas pueden depender de muchas)
- **Navegación**: Unidireccional
- **Referencia**: Task mantiene `Set<TaskId> dependencies`

#### Task ↔ Comment
- **Cardinalidad**: 1:N (Una tarea puede tener muchos comentarios)
- **Navegación**: Unidireccional (Comment → Task)
- **Referencia**: Comment mantiene `taskId`

#### Project ↔ Team
- **Cardinalidad**: N:1 (Muchos proyectos por equipo)
- **Navegación**: Bidireccional
- **Referencia**: Project mantiene `teamId`

### 8.3 Bounded Contexts

#### Task Management Context
- **Aggregates**: Task Aggregate
- **Responsabilidad**: Gestión del ciclo de vida de tareas
- **Interfaces**:
  - Commands: CreateTask, UpdateTask, CompleteTask, AssignTask
  - Queries: GetTaskById, GetTasksByProject, GetUserTasks

#### User Management Context
- **Aggregates**: User Aggregate
- **Responsabilidad**: Identidad, autenticación, preferencias
- **Interfaces**:
  - Commands: RegisterUser, UpdateProfile, ChangeSubscription
  - Queries: GetUserById, GetUserByEmail, GetUserPreferences

#### Collaboration Context
- **Aggregates**: Team Aggregate, Project Aggregate
- **Responsabilidad**: Trabajo en equipo y organización
- **Interfaces**:
  - Commands: CreateTeam, InviteMember, CreateProject, ShareProject
  - Queries: GetTeamMembers, GetProjectTasks, GetTeamProjects

#### Analytics Context
- **Aggregates**: Read models derivados
- **Responsabilidad**: Métricas y reportes
- **Interfaces**:
  - Queries: GetProductivityMetrics, GetTeamPerformance, GetProjectProgress

#### Notification Context
- **Aggregates**: Notification Aggregate (no detallado)
- **Responsabilidad**: Gestión de notificaciones y recordatorios
- **Interfaces**:
  - Commands: ScheduleReminder, SendNotification
  - Events: Consume todos los eventos de dominio relevantes

#### Integration Context
- **Aggregates**: Integration Aggregate (no detallado)
- **Responsabilidad**: Conexiones con servicios externos
- **Interfaces**:
  - Commands: ConfigureIntegration, SyncExternalData
  - Adapters: CalendarAdapter, EmailAdapter, StorageAdapter

### 8.4 Patrones de Referencia

#### Referencias por ID
- Entre aggregates: Siempre usar IDs (no referencias de objeto)
- Ejemplo: Task mantiene `projectId`, no referencia a Project

#### Referencias por Objeto
- Dentro del mismo aggregate: Pueden usar referencias directas
- Ejemplo: Task puede tener lista directa de Comments

#### Eventual Consistency
- Cambios entre aggregates son eventually consistent
- Los eventos de dominio propagan cambios

## 9. Domain Services

### 9.1 TaskPrioritizationService
**Responsabilidad**: Calcular y sugerir prioridades de tareas
**Operaciones**:
- `calculatePriority(task, userHistory)`: Calcula prioridad sugerida
- `rebalancePriorities(tasks[])`: Rebalancea prioridades de un conjunto
- `detectUrgentTasks(tasks[])`: Identifica tareas que requieren atención inmediata

### 9.2 WorkloadDistributionService
**Responsabilidad**: Distribuir trabajo equitativamente en equipos
**Operaciones**:
- `calculateMemberCapacity(member, timeRange)`: Calcula capacidad disponible
- `suggestAssignment(task, team)`: Sugiere mejor asignado para tarea
- `balanceWorkload(team, tasks[])`: Redistribuye tareas en el equipo

### 9.3 ConflictResolutionService
**Responsabilidad**: Resolver conflictos de sincronización
**Operaciones**:
- `detectConflicts(changes[])`: Detecta cambios conflictivos
- `resolveConflict(conflict, strategy)`: Resuelve conflicto según estrategia
- `mergeChanges(localChanges, remoteChanges)`: Fusiona cambios

### 9.4 NotificationSchedulingService
**Responsabilidad**: Programar y gestionar notificaciones
**Operaciones**:
- `scheduleReminder(task, user)`: Programa recordatorio
- `calculateOptimalTime(notification, userPreferences)`: Calcula mejor momento para notificar
- `batchNotifications(notifications[])`: Agrupa notificaciones para evitar spam

### 9.5 ProductivityAnalyticsService
**Responsabilidad**: Calcular métricas de productividad
**Operaciones**:
- `calculateCompletionRate(user, timeRange)`: Tasa de completación
- `analyzePatterns(user)`: Identifica patrones de productividad
- `generateInsights(data)`: Genera recomendaciones personalizadas

## 10. State Machines

### 10.1 Task State Machine

```mermaid
stateDiagram-v2
    [*] --> PENDING: Create
    PENDING --> IN_PROGRESS: Start
    IN_PROGRESS --> PENDING: Pause
    IN_PROGRESS --> BLOCKED: Block
    BLOCKED --> IN_PROGRESS: Unblock
    IN_PROGRESS --> COMPLETED: Complete
    COMPLETED --> IN_PROGRESS: Reopen
    PENDING --> CANCELLED: Cancel
    IN_PROGRESS --> CANCELLED: Cancel
    BLOCKED --> CANCELLED: Cancel
    COMPLETED --> ARCHIVED: Archive
    CANCELLED --> ARCHIVED: Archive
    ARCHIVED --> [*]
```

### 10.2 Project State Machine

```mermaid
stateDiagram-v2
    [*] --> PLANNING: Create
    PLANNING --> ACTIVE: Start
    ACTIVE --> ON_HOLD: Pause
    ON_HOLD --> ACTIVE: Resume
    ACTIVE --> COMPLETED: Complete
    ACTIVE --> CANCELLED: Cancel
    ON_HOLD --> CANCELLED: Cancel
    COMPLETED --> ARCHIVED: Archive
    CANCELLED --> ARCHIVED: Archive
    ARCHIVED --> [*]
```

### 10.3 User Subscription State Machine

```mermaid
stateDiagram-v2
    [*] --> FREE_TRIAL: Register
    FREE_TRIAL --> FREE: Trial Expires
    FREE_TRIAL --> PREMIUM: Upgrade
    FREE --> PREMIUM: Upgrade
    PREMIUM --> BUSINESS: Upgrade
    PREMIUM --> FREE: Downgrade
    BUSINESS --> PREMIUM: Downgrade
    FREE --> SUSPENDED: Payment Issue
    PREMIUM --> SUSPENDED: Payment Issue
    BUSINESS --> SUSPENDED: Payment Issue
    SUSPENDED --> FREE: Resolve
    SUSPENDED --> PREMIUM: Resolve & Pay
    SUSPENDED --> BUSINESS: Resolve & Pay
    ANY --> CANCELLED: Cancel Account
    CANCELLED --> [*]
```

## 11. Validación del Modelo

### Cobertura de Casos de Uso
✓ Creación y gestión de tareas individuales
✓ Organización mediante proyectos y etiquetas
✓ Colaboración en equipo con permisos
✓ Priorización inteligente y automatización
✓ Sincronización multi-dispositivo
✓ Análisis de productividad
✓ Gestión de suscripciones y límites
✓ Notificaciones y recordatorios
✓ Integraciones con servicios externos

### Cumplimiento de Objetivos de Negocio
✓ Modelo soporta plan freemium con límites claros
✓ Permite escalabilidad a múltiples usuarios y equipos
✓ Facilita la retención mediante características de valor
✓ Habilita la monetización por niveles de servicio

### Alineación con Restricciones
✓ Modelo preparado para sincronización en tiempo real
✓ Soporta modo offline con resolución de conflictos
✓ Considera límites de almacenamiento y recursos
✓ Cumple con requerimientos de privacidad (segregación de datos)

### Áreas de Extensión Futura
- Sistema de gamificación (logros, puntos)
- IA para sugerencias más avanzadas
- Integraciones adicionales
- Características de empresa (SSO, audit logs)
- Plantillas de industria específicas

---

*Modelo de Dominio creado siguiendo principios de Domain-Driven Design (DDD), Event Sourcing, y CQRS donde aplica. El modelo es agnóstico a la tecnología y puede implementarse en cualquier stack técnico.*
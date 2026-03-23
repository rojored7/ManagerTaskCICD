# US-015: Sistema de Comentarios en Tareas

## User Story

**Como** usuario colaborando en tareas
**Quiero** agregar y ver comentarios en las tareas
**Para** comunicar progreso, hacer preguntas y mantener contexto

## Business Value

Los comentarios mejoran la colaboración en un 50% y reducen reuniones de status en un 30%. Mantienen el contexto histórico y facilitan la comunicación asíncrona entre equipos.

**Value Metrics**:
- Tareas con comentarios > 40%
- Comentarios promedio por tarea: 3-5
- Tiempo de respuesta a menciones < 2 horas
- Reducción de emails sobre tareas: 60%

## Acceptance Criteria

**Functional Requirements**:
1. [ ] Agregar comentarios con formato markdown
2. [ ] Mencionar usuarios con @usuario
3. [ ] Editar comentarios propios (marca "editado")
4. [ ] Eliminar comentarios propios
5. [ ] Responder a comentarios (threading)
6. [ ] Adjuntar imágenes en comentarios
7. [ ] Notificación en tiempo real de nuevos comentarios
8. [ ] Historial cronológico de comentarios
9. [ ] Búsqueda dentro de comentarios
10. [ ] Reacciones emoji a comentarios

**Non-Functional Requirements**:
- **Performance**: Carga de comentarios < 200ms
- **Security**: XSS prevention, sanitización HTML
- **Usability**: Auto-scroll a nuevo comentario
- **Reliability**: Comentarios nunca se pierden

## BDD Scenarios

### Scenario 1: Agregar comentario con mención
```gherkin
Given una tarea "Revisar propuesta" asignada a "juan@example.com"
When "maria@example.com" agrega comentario:
  "@juan necesito tu feedback sobre la sección 3"
Then el sistema debe guardar el comentario
And detectar la mención @juan
And enviar notificación push a "juan@example.com"
And resaltar la mención en azul
And mostrar el comentario en tiempo real a todos los viewers
```

### Scenario 2: Editar comentario propio
```gherkin
Given un comentario "Primera versión" creado hace 5 minutos
When el autor edita a "Primera versión - actualizada"
Then el sistema debe actualizar el contenido
And mostrar "(editado)" junto al timestamp
And mantener historial de la versión original
And NO reenviar notificaciones
```

### Scenario 3: Thread de respuestas
```gherkin
Given un comentario principal "¿Cuál es el status?"
When un usuario responde "Esperando aprobación del cliente"
Then el sistema debe mostrar la respuesta indentada
And vincular con el comentario padre
And notificar al autor del comentario original
And permitir colapsar/expandir el thread
```

## Technical Considerations

### Domain Model Impact
**Entities**: Comment, Task
**Value Objects**: Mention, CommentThread
**Business Rules**: Comentarios editables por 30 minutos
**Domain Events**: CommentAdded, UserMentioned, CommentEdited

### Architecture Alignment
**Bounded Context**: Task Management / Collaboration
**API Endpoints**:
- POST /api/tasks/{id}/comments
- PUT /api/comments/{id}
- DELETE /api/comments/{id}
- GET /api/tasks/{id}/comments

**Database Schema**:
```sql
comments table: id, task_id, author_id, content,
               parent_comment_id, created_at, updated_at
mentions table: comment_id, mentioned_user_id
```

### Dependencies
- **Blocks**: US-060 (notificaciones)
- **Blocked By**: US-010
- **Related**: US-040 (colaboración)

## Estimated Complexity

- **Story Points**: 5
- **Development Hours**: 7.5
- **Team**: Backend (5h), Frontend (5h), QA (2h)

## Definition of Done

- [ ] CRUD de comentarios
- [ ] Sistema de menciones
- [ ] Threading funcional
- [ ] Notificaciones real-time
- [ ] Markdown rendering
- [ ] XSS prevention
- [ ] Tests de concurrencia
- [ ] WebSocket para real-time
- [ ] Documentación API
- [ ] QA sign-off
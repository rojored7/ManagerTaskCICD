# US-014: Adjuntar Archivos a Tareas

## User Story

**Como** usuario trabajando en tareas
**Quiero** adjuntar archivos y documentos a mis tareas
**Para** tener toda la información relevante en un solo lugar

## Business Value

Los archivos adjuntos mejoran la completitud de la información en un 45% y reducen el tiempo buscando documentos relacionados. Es esencial para tareas que requieren documentación de soporte.

**Value Metrics**:
- Tareas con archivos adjuntos > 25%
- Tiempo ahorrado buscando documentos: 15 min/día
- Tamaño promedio de archivo: 2MB
- Satisfacción con gestión de archivos > 4/5

## Acceptance Criteria

**Functional Requirements**:
1. [ ] Drag & drop de archivos a la tarea
2. [ ] Límites por plan: 100MB FREE, 500MB PREMIUM, 2GB BUSINESS
3. [ ] Máximo 5 archivos por tarea (10 PREMIUM, ilimitado BUSINESS)
4. [ ] Tipos permitidos: PDF, DOC, XLS, PNG, JPG, ZIP
5. [ ] Preview de imágenes y PDFs inline
6. [ ] Descarga individual o bulk de archivos
7. [ ] Escaneo antivirus automático
8. [ ] Versionado de archivos con mismo nombre
9. [ ] Compartir link público temporal (24h)
10. [ ] Búsqueda por nombre de archivo

**Non-Functional Requirements**:
- **Performance**: Upload < 10 segundos para 10MB
- **Security**: Encriptación en tránsito y reposo, antivirus
- **Usability**: Progreso de carga visible
- **Reliability**: Resumable uploads para archivos grandes

## BDD Scenarios

### Scenario 1: Upload exitoso con drag & drop
```gherkin
Given una tarea abierta y usuario con plan PREMIUM
When el usuario arrastra "reporte.pdf" (3MB) a la zona de archivos
Then el sistema debe mostrar barra de progreso
And validar tipo de archivo permitido
And validar tamaño < 500MB (límite PREMIUM)
And subir archivo a S3 con encriptación
And mostrar preview del PDF
And actualizar storage usado: 3MB/500MB
```

### Scenario 2: Límite de archivos alcanzado
```gherkin
Given una tarea con 5 archivos y usuario FREE
When intenta adjuntar un 6to archivo
Then el sistema debe rechazar con mensaje
  "Límite de 5 archivos alcanzado (Plan FREE)"
And ofrecer: "Eliminar archivo existente" o "Actualizar plan"
```

### Scenario 3: Archivo malicioso detectado
```gherkin
Given un usuario intenta subir "virus.exe"
When el sistema escanea el archivo
And detecta contenido malicioso
Then debe rechazar el archivo inmediatamente
And mostrar "Archivo bloqueado por seguridad"
And registrar incidente en security log
And NO almacenar el archivo
```

## Technical Considerations

### Domain Model Impact
**Entities**: Task, Attachment
**Value Objects**: FileMetadata, StorageQuota
**Business Rules**: R28-R31 sobre almacenamiento
**Domain Events**: FileAttached, StorageLimitReached

### Architecture Alignment
**Bounded Context**: Task Management
**API Endpoints**:
- POST /api/tasks/{id}/attachments
- DELETE /api/tasks/{id}/attachments/{attachmentId}
- GET /api/attachments/{id}/download

**Infrastructure**:
- S3 para almacenamiento
- CloudFront para CDN
- ClamAV para antivirus

### Dependencies
- **Blocks**: Ninguno
- **Blocked By**: US-010
- **Related**: US-120 (límites de plan)

## Estimated Complexity

- **Story Points**: 8
- **Development Hours**: 12
- **Team**: Backend (8h), Frontend (5h), DevOps (2h), QA (3h)

## Definition of Done

- [ ] Upload/download funcional
- [ ] Límites por plan implementados
- [ ] Preview de archivos
- [ ] Antivirus integrado
- [ ] Encriptación configurada
- [ ] Tests de archivos grandes
- [ ] CDN configurado
- [ ] Documentación S3
- [ ] Security review
- [ ] QA sign-off
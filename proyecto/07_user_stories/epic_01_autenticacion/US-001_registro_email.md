# US-001: Registro de Usuario con Email y Contraseña

## User Story

**Como** usuario nuevo sin cuenta
**Quiero** poder registrarme con mi email y contraseña
**Para** crear una cuenta y empezar a usar la aplicación de gestión de tareas

## Business Value

La capacidad de registro es el punto de entrada crítico para todos los nuevos usuarios. Un proceso de registro simple y rápido puede aumentar la conversión de visitantes a usuarios registrados en un 25-30%. Este story establece la base para la adquisición de usuarios y es esencial para cumplir el objetivo de negocio de capturar el 5% del mercado en el primer año.

**Value Metrics**:
- Tasa de conversión de visitante a usuario registrado > 15%
- Tiempo promedio de registro < 60 segundos
- Tasa de abandono durante el registro < 20%
- Porcentaje de usuarios que completan la verificación de email > 80%

## Acceptance Criteria

**Functional Requirements**:
1. [ ] El formulario de registro debe contener campos para: email, contraseña, confirmación de contraseña y nombre completo
2. [ ] La contraseña debe cumplir requisitos mínimos: 8 caracteres, 1 mayúscula, 1 minúscula, 1 número, 1 carácter especial
3. [ ] El email debe ser único en el sistema y tener formato válido
4. [ ] Se debe enviar un email de verificación inmediatamente después del registro
5. [ ] El usuario debe aceptar términos y condiciones antes de registrarse
6. [ ] Se debe crear automáticamente una suscripción FREE con límite de 100 tareas
7. [ ] El sistema debe detectar y rechazar emails temporales/desechables
8. [ ] Se debe mostrar un indicador de fortaleza de contraseña en tiempo real
9. [ ] Los errores de validación deben mostrarse inline sin recargar la página
10. [ ] Debe existir protección contra bots (reCAPTCHA o similar)

**Non-Functional Requirements**:
- **Performance**: Tiempo de respuesta < 200ms para validación de email
- **Security**: Contraseñas encriptadas con bcrypt (12 rounds mínimo)
- **Usability**: Formulario responsive, accesible (WCAG 2.1 AA)
- **Availability**: Disponibilidad del servicio de registro 99.9%

## BDD Scenarios

### Scenario 1: Registro exitoso con datos válidos
```gherkin
Given un visitante en la página de registro
And el email "juan.perez@example.com" no existe en el sistema
When el usuario ingresa:
  | Campo                  | Valor                    |
  | Email                  | juan.perez@example.com   |
  | Nombre completo        | Juan Pérez               |
  | Contraseña            | SecureP@ss123            |
  | Confirmar contraseña  | SecureP@ss123            |
And acepta los términos y condiciones
And completa el reCAPTCHA correctamente
And hace click en "Registrarse"
Then el sistema debe crear una cuenta de usuario con suscripción FREE
And enviar un email de verificación a "juan.perez@example.com"
And mostrar el mensaje "Cuenta creada exitosamente. Por favor verifica tu email."
And redirigir al usuario a la página de verificación pendiente
And el usuario debe tener un límite de 100 tareas
```

### Scenario 2: Intento de registro con email existente
```gherkin
Given un visitante en la página de registro
And el email "maria.garcia@example.com" ya existe en el sistema
When el usuario ingresa el email "maria.garcia@example.com"
And completa los demás campos correctamente
And hace click en "Registrarse"
Then el sistema debe mostrar el error "Este email ya está registrado"
And sugerir "¿Olvidaste tu contraseña?" con link a recuperación
And no debe crear una nueva cuenta
And debe mantener los otros campos del formulario (excepto contraseñas)
```

### Scenario 3: Registro con contraseña débil
```gherkin
Given un visitante en la página de registro
When el usuario ingresa una contraseña "simple123"
Then el indicador de fortaleza debe mostrar "Débil" en color rojo
And debe mostrar los requisitos no cumplidos:
  | Requisito faltante |
  | Mayúscula requerida |
  | Carácter especial requerido |
And el botón "Registrarse" debe estar deshabilitado
```

### Scenario 4: Detección de email temporal
```gherkin
Given un visitante en la página de registro
When el usuario ingresa el email "test@tempmail.com"
And el dominio "tempmail.com" está en la lista de dominios temporales
Then el sistema debe mostrar inmediatamente "Por favor usa un email permanente"
And no debe permitir el envío del formulario
```

### Scenario 5: Error en el servicio de email
```gherkin
Given un visitante completa correctamente el formulario de registro
And el servicio de email (SendGrid/SES) no está disponible
When el usuario hace click en "Registrarse"
Then el sistema debe crear la cuenta de usuario
And encolar el email de verificación para reintento
And mostrar "Cuenta creada. El email de verificación se enviará pronto."
And permitir al usuario acceder con funcionalidad limitada
And reintentar el envío cada 5 minutos por las próximas 24 horas
```

## Technical Considerations

### Domain Model Impact
**Entities**:
- User (nueva instancia creada)
- Subscription (FREE plan asociado automáticamente)

**Value Objects**:
- Email (validación de formato y unicidad)
- Password (hash y validación de fortaleza)
- UserPreferences (valores por defecto)

**Aggregates**:
- User Aggregate (User + Subscription + Preferences)

**Business Rules**:
- R1: Un email solo puede estar asociado a una cuenta
- R2: Límite de 100 tareas para plan FREE
- R3: La contraseña debe cumplir política de seguridad

**Domain Events**:
- UserRegistered
- VerificationEmailQueued
- FreeSubscriptionCreated

### Architecture Alignment
**Bounded Context**: User Management
**Service Layer**: UserRegistrationService
**API Endpoints**:
- POST /api/auth/register
- POST /api/auth/verify-email
- GET /api/auth/check-email-availability

**Database Schema**:
```sql
-- user_management schema
users table: id, email, password_hash, full_name, created_at, verified_at
subscriptions table: id, user_id, plan, task_limit, created_at
verification_tokens table: token, user_id, expires_at
```

### Dependencies
- **Blocks**: Ninguno
- **Blocked By**: Infraestructura base debe estar configurada
- **Related**: US-002 (Verificación de email), US-003 (Login)

## Estimated Complexity

- **Story Points**: 5
- **Development Hours**: 7.5
- **Team**: Backend (5h), Frontend (5h), QA (2h)

## Definition of Done

- [ ] Código implementa Clean Architecture patterns
- [ ] Unit tests con cobertura >80%
- [ ] Integration tests para flujo completo de registro
- [ ] E2E tests para los 5 escenarios BDD
- [ ] Validación de seguridad (OWASP top 10)
- [ ] Performance test: 1000 registros concurrentes < 200ms P95
- [ ] Documentación API con OpenAPI/Swagger
- [ ] Code review aprobado por 2 desarrolladores
- [ ] Desplegado en staging y verificado
- [ ] Métricas y logs configurados
- [ ] QA manual completado
- [ ] Accesibilidad WCAG 2.1 AA validada
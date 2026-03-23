# US-002: Verificación de Email

## User Story

**Como** usuario recién registrado
**Quiero** verificar mi dirección de email mediante un enlace enviado a mi correo
**Para** activar mi cuenta y acceder a todas las funcionalidades de la aplicación

## Business Value

La verificación de email es crítica para mantener la calidad de la base de usuarios, reducir el spam y cumplir con mejores prácticas de seguridad. Una base de usuarios verificados mejora la deliverability de emails en un 40% y reduce los costos de infraestructura al evitar cuentas falsas. Además, es un requisito para cumplir con regulaciones como GDPR y para establecer un canal de comunicación confiable con el usuario.

**Value Metrics**:
- Tasa de verificación de email > 80% en las primeras 24 horas
- Tiempo promedio hasta verificación < 30 minutos
- Tasa de rebote de emails de verificación < 5%
- Reducción de cuentas spam/falsas en 90%

## Acceptance Criteria

**Functional Requirements**:
1. [ ] El email de verificación debe enviarse inmediatamente después del registro (< 30 segundos)
2. [ ] El enlace de verificación debe ser único y válido por 24 horas
3. [ ] El email debe incluir: saludo personalizado, propósito claro, botón CTA prominente
4. [ ] Debe existir opción de reenviar email de verificación (máximo 3 veces por hora)
5. [ ] Al hacer click en el enlace, la cuenta debe activarse automáticamente
6. [ ] Los enlaces expirados deben mostrar opción de generar nuevo enlace
7. [ ] El sistema debe prevenir el uso del mismo token más de una vez
8. [ ] Usuarios no verificados pueden acceder con funcionalidad limitada (solo lectura)
9. [ ] Después de 7 días sin verificar, se debe enviar recordatorio automático
10. [ ] La verificación debe funcionar en todos los clientes de email principales

**Non-Functional Requirements**:
- **Performance**: Verificación del token < 100ms
- **Security**: Tokens generados con crypto.randomBytes (32 bytes mínimo)
- **Usability**: Email responsive, compatible con modo oscuro
- **Reliability**: Reintentos automáticos si falla el envío

## BDD Scenarios

### Scenario 1: Verificación exitosa con token válido
```gherkin
Given un usuario "carlos@example.com" registrado hace 2 horas
And tiene un token de verificación válido "abc123xyz789"
When el usuario hace click en el enlace de verificación
  "https://taskmanager.com/verify-email?token=abc123xyz789"
Then el sistema debe marcar el email como verificado
And actualizar verified_at con el timestamp actual
And mostrar "¡Email verificado exitosamente!"
And redirigir al usuario al dashboard principal
And habilitar todas las funcionalidades de la cuenta
And enviar email de bienvenida con tips de inicio
```

### Scenario 2: Intento de verificación con token expirado
```gherkin
Given un usuario "ana@example.com" registrado hace 3 días
And su token de verificación expiró (válido solo 24 horas)
When intenta usar el enlace de verificación expirado
Then el sistema debe mostrar "Este enlace ha expirado"
And mostrar botón "Solicitar nuevo enlace de verificación"
And al hacer click, generar nuevo token
And enviar nuevo email de verificación
And mostrar "Nuevo email enviado a ana@example.com"
```

### Scenario 3: Reenvío de email de verificación
```gherkin
Given un usuario "pedro@example.com" no verificado
And está en la página de "Verificación pendiente"
And no ha solicitado reenvío en la última hora
When hace click en "Reenviar email de verificación"
Then el sistema debe invalidar el token anterior
And generar un nuevo token de verificación
And enviar nuevo email a "pedro@example.com"
And mostrar "Email reenviado. Revisa tu bandeja de entrada."
And incrementar el contador de reenvíos
And si es el 3er reenvío en una hora, deshabilitar el botón por 60 minutos
```

### Scenario 4: Acceso limitado sin verificación
```gherkin
Given un usuario "laura@example.com" registrado pero no verificado
When intenta crear una nueva tarea
Then el sistema debe mostrar banner "Verifica tu email para crear tareas"
And permitir solo ver tareas de ejemplo
And mostrar botón "Ir a verificación" en el banner
And mantener visible el recordatorio en todas las páginas
```

### Scenario 5: Token ya utilizado
```gherkin
Given un usuario "miguel@example.com" ya verificado
And utilizó su token de verificación ayer
When intenta usar el mismo enlace de verificación nuevamente
Then el sistema debe detectar que el token ya fue usado
And mostrar "Tu email ya fue verificado"
And redirigir automáticamente al login
```

## Technical Considerations

### Domain Model Impact
**Entities**:
- User (actualización de estado verified_at)

**Value Objects**:
- VerificationToken (generación y validación)
- EmailTemplate (plantilla de verificación)

**Aggregates**:
- User Aggregate

**Business Rules**:
- R4: Token válido por 24 horas
- R5: Máximo 3 reenvíos por hora
- R6: Usuario no verificado tiene acceso limitado

**Domain Events**:
- EmailVerified
- VerificationEmailResent
- VerificationTokenExpired

### Architecture Alignment
**Bounded Context**: User Management
**Service Layer**: EmailVerificationService
**API Endpoints**:
- GET /api/auth/verify-email?token={token}
- POST /api/auth/resend-verification
- GET /api/auth/verification-status

**Database Schema**:
```sql
-- user_management schema
verification_tokens table:
  token (indexed), user_id, created_at, expires_at, used_at
users table update:
  verified_at timestamp
email_logs table:
  user_id, email_type, sent_at, status
```

### Dependencies
- **Blocks**: US-003 (Login completo requiere verificación)
- **Blocked By**: US-001 (Registro de usuario)
- **Related**: US-004 (OAuth no requiere verificación)

## Estimated Complexity

- **Story Points**: 3
- **Development Hours**: 4.5
- **Team**: Backend (3h), Frontend (2h), QA (1.5h)

## Definition of Done

- [ ] Código sigue Clean Architecture
- [ ] Unit tests >80% cobertura
- [ ] Integration tests para flujo de verificación
- [ ] E2E tests para todos los escenarios BDD
- [ ] Email tested en Litmus (10+ clientes)
- [ ] Tokens seguros con crypto.randomBytes
- [ ] Rate limiting implementado (3 por hora)
- [ ] Documentación API actualizada
- [ ] Code review aprobado
- [ ] Desplegado en staging
- [ ] Métricas de verificación configuradas
- [ ] QA sign-off completo
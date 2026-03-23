# US-005: Recuperación de Contraseña

## User Story

**Como** usuario registrado que olvidó su contraseña
**Quiero** poder recuperar el acceso a mi cuenta mediante mi email
**Para** continuar usando la aplicación sin perder mis datos

## Business Value

La recuperación de contraseña es esencial para la retención de usuarios. El 45% de los usuarios abandonan servicios cuando no pueden recuperar su acceso. Un proceso de recuperación eficiente reduce los tickets de soporte en un 30% y mejora la satisfacción del usuario. Es crítico para mantener la meta de retención del 40% a 6 meses.

**Value Metrics**:
- Tasa de éxito en recuperación > 90%
- Tiempo promedio de recuperación < 5 minutos
- Reducción de tickets de soporte en 30%
- Usuarios que completan el proceso > 85%

## Acceptance Criteria

**Functional Requirements**:
1. [ ] Formulario simple con solo campo de email
2. [ ] Email de recuperación enviado en < 60 segundos
3. [ ] Token de recuperación válido por 1 hora
4. [ ] Link único y de un solo uso
5. [ ] Nueva contraseña debe cumplir política de seguridad
6. [ ] Invalidar todas las sesiones activas tras cambio
7. [ ] Notificar cambio de contraseña a email del usuario
8. [ ] Prevenir enumeración de usuarios (mismo mensaje para email válido/inválido)
9. [ ] Rate limiting: máximo 3 solicitudes por hora por email
10. [ ] Soporte para cuentas con OAuth (informar método de acceso)

**Non-Functional Requirements**:
- **Performance**: Generación de token < 50ms
- **Security**: Tokens con crypto.randomBytes, hash en BD
- **Usability**: Proceso mobile-friendly, instrucciones claras
- **Reliability**: Reintentos automáticos de envío de email

## BDD Scenarios

### Scenario 1: Recuperación exitosa de contraseña
```gherkin
Given un usuario registrado "jorge@example.com" con contraseña olvidada
When ingresa "jorge@example.com" en el formulario de recuperación
And hace click en "Enviar enlace de recuperación"
Then el sistema debe generar token único "xyz789abc123"
And enviar email con asunto "Recupera tu contraseña - Task Manager"
And el email debe contener enlace válido por 1 hora
And mostrar "Si el email existe, recibirás instrucciones"
When el usuario hace click en el enlace del email
And ingresa nueva contraseña "NuevaSecure@123"
And confirma la contraseña "NuevaSecure@123"
Then el sistema debe actualizar la contraseña
And invalidar todas las sesiones activas
And enviar email de confirmación de cambio
And redirigir al login con mensaje "Contraseña actualizada"
```

### Scenario 2: Intento con email no registrado
```gherkin
Given un email "noexiste@example.com" no registrado en el sistema
When alguien ingresa "noexiste@example.com" para recuperación
And hace click en "Enviar enlace"
Then el sistema debe mostrar el mismo mensaje genérico
  "Si el email existe, recibirás instrucciones"
And NO revelar que el email no existe
And registrar el intento en security_log
And NO enviar ningún email
```

### Scenario 3: Token expirado
```gherkin
Given un usuario "elena@example.com" solicitó recuperación hace 2 horas
And el token expiró (válido solo 1 hora)
When intenta usar el enlace expirado
Then el sistema debe mostrar "Este enlace ha expirado"
And ofrecer "Solicitar nuevo enlace"
And al hacer click, volver al formulario de recuperación
And invalidar el token anterior si genera uno nuevo
```

### Scenario 4: Cuenta solo con OAuth
```gherkin
Given un usuario "sofia@example.com" registrado solo con Google
And no tiene contraseña configurada
When solicita recuperación de contraseña
Then el sistema debe detectar que usa OAuth
And enviar email informativo diferente:
  "Tu cuenta usa autenticación con Google.
   Inicia sesión con Google o configura una contraseña."
And incluir enlaces a login con Google
And ofrecer opción de establecer contraseña adicional
```

### Scenario 5: Rate limiting excedido
```gherkin
Given un usuario "luis@example.com" solicitó recuperación 3 veces
And todas en la última hora
When intenta una 4ta solicitud
Then el sistema debe rechazar la solicitud
And mostrar "Has excedido el límite. Intenta en 1 hora"
And NO generar nuevo token
And NO enviar email
And registrar en security_log como posible ataque
```

## Technical Considerations

### Domain Model Impact
**Entities**:
- User (actualización de password_hash)
- PasswordResetToken (nueva entidad temporal)

**Value Objects**:
- Password (nueva contraseña con validación)
- ResetToken (token seguro de recuperación)

**Aggregates**:
- User Aggregate

**Business Rules**:
- R13: Token válido por 1 hora
- R14: Máximo 3 solicitudes por hora
- R15: Invalidar sesiones tras cambio de contraseña

**Domain Events**:
- PasswordResetRequested
- PasswordResetCompleted
- PasswordResetTokenExpired
- AllSessionsInvalidated

### Architecture Alignment
**Bounded Context**: User Management
**Service Layer**: PasswordRecoveryService
**API Endpoints**:
- POST /api/auth/forgot-password
- GET /api/auth/reset-password/validate?token={token}
- POST /api/auth/reset-password
- GET /api/auth/recovery-options

**Database Schema**:
```sql
-- user_management schema
password_reset_tokens table:
  token_hash (indexed), user_id, created_at,
  expires_at, used_at, ip_address

password_history table:
  user_id, password_hash, changed_at

rate_limit_log table:
  identifier, action, count, window_start
```

### Dependencies
- **Blocks**: Ninguno
- **Blocked By**: US-001 (debe existir cuenta)
- **Related**: US-003 (login post-recuperación)

## Estimated Complexity

- **Story Points**: 3
- **Development Hours**: 4.5
- **Team**: Backend (3h), Frontend (2h), QA (1.5h)

## Definition of Done

- [ ] Clean Architecture implementada
- [ ] Unit tests >80% cobertura
- [ ] Integration tests para flujo completo
- [ ] E2E tests para todos los escenarios
- [ ] Tokens seguros con crypto.randomBytes
- [ ] Rate limiting funcional
- [ ] Email templates responsive
- [ ] No information leakage (enumeración)
- [ ] Documentación API actualizada
- [ ] Security review completado
- [ ] Code review aprobado
- [ ] Métricas de recuperación configuradas
- [ ] QA sign-off en staging
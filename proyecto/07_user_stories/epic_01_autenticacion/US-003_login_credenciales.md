# US-003: Login con Credenciales

## User Story

**Como** usuario registrado
**Quiero** iniciar sesión con mi email y contraseña
**Para** acceder a mi cuenta y gestionar mis tareas

## Business Value

El login es la puerta de entrada diaria para usuarios activos. Un proceso de autenticación rápido y confiable es esencial para la retención de usuarios y la productividad. Un login eficiente puede reducir la fricción en un 35% y aumentar el engagement diario. Es crítico para alcanzar la meta de 40% de retención a los 6 meses.

**Value Metrics**:
- Tiempo de login < 2 segundos en el P95
- Tasa de éxito de autenticación > 99.9%
- Usuarios activos diarios (DAU) > 60% de usuarios registrados
- Tiempo promedio hasta primera acción post-login < 10 segundos

## Acceptance Criteria

**Functional Requirements**:
1. [ ] Login con email y contraseña válidos debe generar JWT token
2. [ ] El token debe tener duración de 15 minutos con refresh token de 7 días
3. [ ] Después de 3 intentos fallidos, activar CAPTCHA
4. [ ] Después de 5 intentos fallidos, bloquear cuenta por 15 minutos
5. [ ] Opción "Recordarme" debe mantener sesión por 30 días
6. [ ] Detectar y alertar sobre accesos desde ubicaciones nuevas
7. [ ] Soportar login desde múltiples dispositivos (máximo 10)
8. [ ] Mostrar última fecha/hora de acceso exitoso
9. [ ] Email no verificado permite login con funcionalidad limitada
10. [ ] Cerrar sesiones antiguas si se excede límite de dispositivos

**Non-Functional Requirements**:
- **Performance**: Autenticación < 200ms, generación JWT < 50ms
- **Security**: Bcrypt para verificación, JWT firmado con RS256
- **Usability**: Auto-focus en campo email, validación en tiempo real
- **Availability**: 99.9% uptime del servicio de autenticación

## BDD Scenarios

### Scenario 1: Login exitoso con credenciales válidas
```gherkin
Given un usuario verificado "maria@example.com" con contraseña "SecurePass123!"
And no ha excedido el límite de intentos
When ingresa email "maria@example.com"
And ingresa contraseña "SecurePass123!"
And hace click en "Iniciar sesión"
Then el sistema debe validar las credenciales en < 200ms
And generar un JWT token con expiración de 15 minutos
And crear un refresh token con expiración de 7 días
And registrar el acceso con IP "192.168.1.100" y timestamp
And redirigir al dashboard principal
And mostrar notificación "Bienvenido de vuelta, María"
And sincronizar el estado con todos los dispositivos activos
```

### Scenario 2: Login fallido por contraseña incorrecta
```gherkin
Given un usuario "juan@example.com" con 2 intentos fallidos previos
When ingresa contraseña incorrecta por 3ra vez
Then el sistema debe mostrar "Email o contraseña incorrectos"
And incrementar contador de intentos fallidos a 3
And mostrar CAPTCHA para el siguiente intento
And registrar el intento fallido en audit_log
And NO revelar si el email existe o no
```

### Scenario 3: Cuenta bloqueada por múltiples intentos
```gherkin
Given un usuario "pedro@example.com" con 4 intentos fallidos
When intenta login por 5ta vez con contraseña incorrecta
Then el sistema debe bloquear la cuenta por 15 minutos
And mostrar "Cuenta bloqueada temporalmente. Intenta en 15 minutos"
And enviar email de alerta de seguridad
And registrar evento de seguridad en monitoring
And rechazar intentos de login durante el bloqueo
```

### Scenario 4: Login desde ubicación nueva
```gherkin
Given un usuario "ana@example.com" que siempre accede desde Madrid
And ahora intenta acceder desde París
When realiza login exitoso
Then el sistema debe permitir el acceso
And enviar email de alerta: "Nuevo acceso desde París, Francia"
And mostrar banner: "Accediendo desde nueva ubicación"
And ofrecer opción de "No fui yo" para bloquear cuenta
And agregar París a ubicaciones conocidas si se confirma
```

### Scenario 5: Recordarme activo
```gherkin
Given un usuario "carlos@example.com" que marcó "Recordarme"
And su última sesión fue hace 15 días (< 30 días)
When accede a la aplicación
Then el sistema debe validar el refresh token
And generar nuevo JWT automáticamente
And no solicitar credenciales
And actualizar último acceso
And mantener la opción "Recordarme" activa
```

## Technical Considerations

### Domain Model Impact
**Entities**:
- User (validación y actualización de last_login)
- Session (nueva sesión creada)

**Value Objects**:
- Credentials (email + password)
- JWTToken (access token generado)
- RefreshToken (para renovación)
- DeviceInfo (información del dispositivo)

**Aggregates**:
- User Aggregate
- Session Aggregate

**Business Rules**:
- R7: Máximo 10 dispositivos simultáneos
- R8: Bloqueo después de 5 intentos
- R9: JWT expira en 15 minutos

**Domain Events**:
- UserLoggedIn
- LoginAttemptFailed
- AccountTemporarilyBlocked
- NewLocationDetected

### Architecture Alignment
**Bounded Context**: User Management
**Service Layer**: AuthenticationService
**API Endpoints**:
- POST /api/auth/login
- POST /api/auth/refresh
- POST /api/auth/logout
- GET /api/auth/sessions

**Database Schema**:
```sql
-- user_management schema
sessions table:
  id, user_id, token_hash, device_info, ip_address,
  created_at, last_used_at, expires_at
login_attempts table:
  email, ip_address, attempted_at, success
audit_log table:
  user_id, action, ip_address, user_agent, timestamp
```

### Dependencies
- **Blocks**: Todas las demás funcionalidades requieren autenticación
- **Blocked By**: US-001 (Registro), US-002 (Verificación para funcionalidad completa)
- **Related**: US-004 (OAuth login), US-005 (Password recovery)

## Estimated Complexity

- **Story Points**: 5
- **Development Hours**: 7.5
- **Team**: Backend (5h), Frontend (4h), QA (2h), Security (1h)

## Definition of Done

- [ ] Clean Architecture implementada
- [ ] Unit tests >85% cobertura
- [ ] Integration tests para todos los flujos
- [ ] E2E tests para escenarios BDD
- [ ] Security review completado (OWASP)
- [ ] Load testing: 10K logins concurrentes
- [ ] JWT correctamente implementado (RS256)
- [ ] Rate limiting configurado
- [ ] Documentación API completa
- [ ] Monitoring y alertas configuradas
- [ ] Code review (2 aprobaciones)
- [ ] QA sign-off en staging
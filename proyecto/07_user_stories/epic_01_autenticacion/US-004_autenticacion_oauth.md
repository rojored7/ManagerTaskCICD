# US-004: Autenticación OAuth (Google y Microsoft)

## User Story

**Como** usuario nuevo o existente
**Quiero** poder registrarme e iniciar sesión usando mi cuenta de Google o Microsoft
**Para** acceder rápidamente sin crear otra contraseña más

## Business Value

La autenticación OAuth reduce significativamente la fricción del registro, aumentando la conversión en un 45% según estudios. Elimina la necesidad de recordar otra contraseña, mejora la seguridad al delegar en proveedores confiables, y acelera el onboarding. Para usuarios empresariales, el SSO con Microsoft es frecuentemente un requisito obligatorio.

**Value Metrics**:
- Incremento del 45% en tasa de registro vs solo email/password
- Tiempo de registro < 15 segundos con OAuth
- 60% de nuevos usuarios eligen OAuth sobre email/password
- Reducción del 80% en tickets de soporte por contraseñas olvidadas

## Acceptance Criteria

**Functional Requirements**:
1. [ ] Botones prominentes de "Continuar con Google" y "Continuar con Microsoft"
2. [ ] Flujo OAuth 2.0 completo con PKCE para seguridad adicional
3. [ ] Auto-registro si el email no existe, auto-login si existe
4. [ ] Obtener nombre, email y foto de perfil del proveedor OAuth
5. [ ] Vincular cuenta OAuth a cuenta existente si emails coinciden
6. [ ] Permitir desvincular proveedores OAuth desde configuración
7. [ ] Manejar correctamente cancelación del flujo OAuth
8. [ ] Soportar múltiples proveedores OAuth por cuenta
9. [ ] Email automáticamente verificado con OAuth
10. [ ] Crear suscripción FREE automáticamente en primer registro

**Non-Functional Requirements**:
- **Performance**: Flujo completo OAuth < 3 segundos
- **Security**: Estado CSRF, nonce validation, PKCE implementation
- **Usability**: Flujo sin interrupciones, manejo de popups bloqueados
- **Reliability**: Fallback a login tradicional si OAuth falla

## BDD Scenarios

### Scenario 1: Registro exitoso con Google (usuario nuevo)
```gherkin
Given un visitante sin cuenta en el sistema
When hace click en "Continuar con Google"
And autoriza en la pantalla de Google con "nuevo@gmail.com"
And Google retorna:
  | Campo | Valor |
  | email | nuevo@gmail.com |
  | name | Roberto Nuevo |
  | picture | https://google.com/photo.jpg |
Then el sistema debe crear nueva cuenta de usuario
And establecer email como verificado automáticamente
And crear suscripción FREE con 100 tareas
And almacenar la foto de perfil
And generar JWT token de sesión
And redirigir al onboarding para nuevos usuarios
And mostrar "Bienvenido Roberto, tu cuenta ha sido creada"
```

### Scenario 2: Login con Microsoft (usuario existente)
```gherkin
Given un usuario registrado con email "empleado@empresa.com"
When hace click en "Continuar con Microsoft"
And autoriza con la cuenta corporativa "empleado@empresa.com"
Then el sistema debe detectar que el email ya existe
And vincular la cuenta Microsoft al usuario existente
And mantener todos los datos y suscripción previos
And generar JWT token de sesión
And redirigir al dashboard principal
And mostrar "Cuenta Microsoft vinculada exitosamente"
```

### Scenario 3: Cancelación del flujo OAuth
```gherkin
Given un usuario en la página de login
When hace click en "Continuar con Google"
And cancela en la pantalla de autorización de Google
Then el sistema debe detectar la cancelación
And retornar a la página de login
And mostrar "Autenticación cancelada"
And mantener disponibles todas las opciones de login
```

### Scenario 4: Cuenta OAuth ya vinculada a otro usuario
```gherkin
Given existe usuario A con Google ID "12345" vinculado
When usuario B intenta autenticarse con el mismo Google ID "12345"
Then el sistema debe detectar el conflicto
And denegar la vinculación
And mostrar "Esta cuenta de Google ya está asociada a otro usuario"
And ofrecer opciones: "Iniciar sesión" o "Usar otro método"
```

### Scenario 5: Desvincular proveedor OAuth
```gherkin
Given un usuario "maria@example.com" con Google y password configurados
And está en la página de configuración de cuenta
When hace click en "Desvincular" junto a Google
And confirma "Sí, desvincular Google"
Then el sistema debe remover la asociación con Google
And mantener el acceso por email/password
And mostrar "Google desvinculado exitosamente"
And si no tiene password, forzar creación de uno
```

## Technical Considerations

### Domain Model Impact
**Entities**:
- User (asociación con proveedores OAuth)
- OAuthProvider (nuevo entity para gestionar proveedores)

**Value Objects**:
- OAuthCredentials (token, refresh_token, expires_at)
- ProviderProfile (datos del perfil OAuth)

**Aggregates**:
- User Aggregate (incluye OAuthProviders)

**Business Rules**:
- R10: Un OAuth ID solo puede estar vinculado a un usuario
- R11: Usuario debe tener al menos un método de autenticación
- R12: Email de OAuth se considera pre-verificado

**Domain Events**:
- OAuthAccountLinked
- OAuthAccountUnlinked
- UserRegisteredViaOAuth

### Architecture Alignment
**Bounded Context**: User Management
**Service Layer**: OAuthService
**API Endpoints**:
- GET /api/auth/oauth/{provider}/authorize
- GET /api/auth/oauth/{provider}/callback
- DELETE /api/auth/oauth/{provider}/unlink
- GET /api/auth/oauth/providers

**Database Schema**:
```sql
-- user_management schema
oauth_accounts table:
  id, user_id, provider, provider_user_id,
  access_token, refresh_token, expires_at,
  profile_data (jsonb), linked_at

users table update:
  registration_source (email|google|microsoft)
```

**External Services**:
- Google OAuth 2.0 API
- Microsoft Identity Platform
- Auth0/Cognito as OAuth proxy (optional)

### Dependencies
- **Blocks**: Ninguno (método alternativo de autenticación)
- **Blocked By**: Configuración de apps en Google/Microsoft consoles
- **Related**: US-001 (registro tradicional), US-003 (login tradicional)

## Estimated Complexity

- **Story Points**: 8
- **Development Hours**: 12
- **Team**: Backend (8h), Frontend (6h), QA (3h), DevOps (1h)

## Definition of Done

- [ ] OAuth 2.0 + PKCE implementado correctamente
- [ ] Unit tests >80% cobertura
- [ ] Integration tests con mocks de OAuth
- [ ] E2E tests para flujos completos
- [ ] Seguridad validada (estado CSRF, nonce)
- [ ] Apps configuradas en Google Console y Azure AD
- [ ] Manejo de errores OAuth robusto
- [ ] Documentación de configuración OAuth
- [ ] UI responsive para botones OAuth
- [ ] Logs de auditoría para vincular/desvincular
- [ ] Code review por experto en seguridad
- [ ] QA en staging con cuentas reales
- [ ] Métricas de adopción OAuth configuradas
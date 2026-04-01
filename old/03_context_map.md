# Context Map

## Executive Summary

The Task Manager domain has been decomposed into six primary bounded contexts, each with clear responsibilities and well-defined boundaries. The core domain centers around Task Management, which provides the competitive advantage through intelligent task organization and productivity features. Supporting contexts handle user identity, team collaboration, analytics, notifications, and external integrations. The architecture favors loose coupling through event-driven communication and anti-corruption layers where appropriate, enabling independent evolution of contexts while maintaining system cohesion.

## Bounded Contexts

### Task Management Context
**Responsibility**: Managing the complete lifecycle of tasks, including creation, assignment, prioritization, and completion tracking

**Core Domain Concepts**:
- Task (Aggregate Root)
- Comment
- Tag
- Attachment
- Priority
- RecurrenceRule
- TaskTemplate
- TaskStatus

**Key Business Rules**:
- Tasks must have titles between 1-200 characters
- Due dates must be future (except when editing)
- Subtasks inherit parent project
- Task limits based on subscription plan (100 FREE, 1000 PREMIUM, unlimited BUSINESS)
- Tasks with due date < 24 hours auto-marked as URGENT
- Blocked tasks cannot have URGENT priority

**Protected Invariants**:
- Tasks cannot be their own subtasks
- No circular dependencies between tasks
- Completed tasks cannot have pending subtasks
- Subtask dates must be within parent task range
- Task lifecycle follows defined state machine

**Domain Events Published**:
- TaskCreated
- TaskAssigned
- TaskStatusChanged
- TaskCompleted
- TaskReopened
- TaskDeleted
- TaskPriorityChanged
- SubtaskAdded
- TaskCommented
- TaskDueDateApproaching

**Ubiquitous Language Terms**:
- Task: Unit of work with specific objective
- Subtask: Task that is part of larger task
- Priority: Level of importance/urgency
- Deadline: Maximum date/time to complete
- Assignee: User responsible for completion
- Attachment: File associated with task
- Recurrence: Repetition pattern for periodic tasks

### User Management Context
**Responsibility**: Managing user identity, authentication, preferences, and subscription lifecycle

**Core Domain Concepts**:
- User (Aggregate Root)
- UserPreferences
- NotificationSettings
- Subscription
- DeviceToken
- WorkingHours
- UserRole
- UserStatus

**Key Business Rules**:
- Email must be unique system-wide
- Users cannot exceed plan subscription limits
- Deactivated users cannot perform actions
- Maximum 10 simultaneous devices per account
- Storage limits: 5GB (FREE), 50GB (PREMIUM), 500GB (BUSINESS)

**Protected Invariants**:
- Email uniqueness across system
- Users cannot belong to more than 50 teams
- Storage used cannot exceed plan limit
- User subscription follows defined state machine

**Domain Events Published**:
- UserRegistered
- UserLoggedIn
- UserSubscriptionUpgraded
- UserPreferencesUpdated
- UserDeactivated
- StorageLimitReached

**Ubiquitous Language Terms**:
- User: System account holder
- Subscription: Service plan level
- Preferences: User-specific settings
- Storage: Space for files and data
- Quota: Resource usage limit
- Device Token: Notification endpoint identifier

### Collaboration Context
**Responsibility**: Managing teams, projects, and multi-user collaboration with permission control

**Core Domain Concepts**:
- Team (Aggregate Root)
- Project (Aggregate Root)
- TeamMember
- ProjectSettings
- TeamSettings
- Invitation
- Permission
- TeamRole
- Visibility

**Key Business Rules**:
- Only owner/leader can delete projects
- Members with VIEW permission are read-only
- EDIT permission allows task modification but not configuration
- ADMIN permission has full control except deletion
- Teams must have at least one leader
- Invitations expire after 7 days

**Protected Invariants**:
- Projects must have at least one active member
- Project progress between 0-100%
- End date must be after start date
- Teams have exactly one active leader
- Member count cannot exceed plan limit
- Users cannot have multiple roles in same team

**Domain Events Published**:
- ProjectCreated
- ProjectMemberAdded
- ProjectMemberRemoved
- ProjectArchived
- ProjectCompleted
- TeamCreated
- TeamMemberInvited
- TeamMemberJoined
- TeamLeaderChanged
- ProjectShared
- TaskShared

**Ubiquitous Language Terms**:
- Team: Group collaborating on shared projects
- Project: Container for related tasks
- Member: User belonging to team/project
- Leader: User with administrative permissions
- Owner: User with full control over resource
- Permission: Authorization for specific actions
- Role: Predefined permission set

### Analytics Context
**Responsibility**: Calculating productivity metrics, generating insights, and providing performance analytics

**Core Domain Concepts**:
- ProductivityMetric (Read Model)
- TeamPerformance (Read Model)
- ProjectProgress (Read Model)
- UserInsight (Read Model)
- CompletionRate
- WorkloadDistribution
- VelocityTrend

**Key Business Rules**:
- Metrics calculated based on completed work
- Insights personalized per user patterns
- Team performance aggregated from individual metrics
- Historical data retained for trend analysis

**Protected Invariants**:
- Metrics are read-only projections
- Data consistency eventually guaranteed
- Analytics do not modify source data

**Domain Events Published**:
- (None - Read-only context)

**Domain Events Consumed**:
- TaskCompleted
- TaskStatusChanged
- ProjectCompleted
- UserLoggedIn

**Ubiquitous Language Terms**:
- Productivity: Efficiency measure in task completion
- Workload: Amount of assigned work
- Capacity: Maximum work handling ability
- Progress: Percentage of completion
- Velocity: Rate of task completion
- Dashboard: Consolidated metrics view

### Notification Context
**Responsibility**: Managing notifications, reminders, and alert scheduling based on user preferences and system events

**Core Domain Concepts**:
- Notification (Aggregate Root)
- Reminder
- Alert
- Digest
- NotificationChannel
- DeliverySchedule
- NotificationTemplate

**Key Business Rules**:
- Reminders sent based on user timezone
- Maximum 10 push notifications per hour per user
- Daily digest sent at 8 AM local time
- Notifications respect working hours
- Mentions generate immediate notifications
- Automation rules execute maximum once per minute

**Protected Invariants**:
- Notifications respect user preferences
- Delivery attempts tracked and limited
- No notification loops allowed

**Domain Events Published**:
- NotificationSent
- ReminderScheduled
- DigestGenerated

**Domain Events Consumed**:
- TaskDueDateApproaching
- UserMentioned
- TaskAssigned
- TaskCompleted
- All collaboration events

**Ubiquitous Language Terms**:
- Notification: Alert about relevant event
- Reminder: Scheduled task notification
- Mention: Direct user reference
- Digest: Summary of activities
- Channel: Notification delivery method

### Integration Context
**Responsibility**: Managing connections with external services, data synchronization, and third-party integrations

**Core Domain Concepts**:
- Integration (Aggregate Root)
- ExternalService
- SyncConfiguration
- DataMapping
- WebhookEndpoint
- APICredential
- ImportExportJob

**Key Business Rules**:
- Sync occurs maximum every 2 seconds with active connection
- Offline mode allows 72 hours of local changes
- Conflicts resolved by timestamp (last change wins)
- Export formats support CSV, JSON, and native formats
- API rate limits respected per service

**Protected Invariants**:
- External service credentials encrypted
- Sync conflicts logged and resolvable
- Data mapping integrity maintained

**Domain Events Published**:
- SyncConflictDetected
- DataExported
- IntegrationConfigured
- ExternalDataSynced

**Domain Events Consumed**:
- TaskCreated
- TaskCompleted
- ProjectCreated

**Ubiquitous Language Terms**:
- Integration: External service connection
- Sync: Data update process between systems
- Conflict: Data version discrepancy
- Export: Data extraction to external format
- Webhook: Event-driven HTTP callback

## Context Relationships

### Task Management → User Management
**Pattern**: Customer-Supplier

**Upstream**: User Management
**Downstream**: Task Management

**Integration Points**:
- User identity verification for task operations
- Subscription plan limits enforcement
- Storage quota validation

**Translation Strategy**:
Task Management maintains UserId references and caches essential user data (name, avatar) for display purposes. Subscription limits are queried when needed.

**Rationale**:
User Management provides core identity services that Task Management depends on. The Customer-Supplier pattern allows negotiation of the interface while maintaining User Management's authority over identity.

### Task Management → Collaboration
**Pattern**: Partnership

**Upstream**: Neither (mutual dependency)
**Downstream**: Neither (mutual dependency)

**Integration Points**:
- Task-Project associations
- Permission validation for task operations
- Team member assignments

**Translation Strategy**:
Both contexts maintain references to each other's entities via IDs. Events are used to propagate changes bidirectionally.

**Rationale**:
These contexts must evolve together as changes in one directly impact the other. Tasks need projects for organization, and projects need tasks for content.

### Collaboration → User Management
**Pattern**: Customer-Supplier

**Upstream**: User Management
**Downstream**: Collaboration

**Integration Points**:
- User identity for team/project membership
- Subscription limits for team size
- User status validation

**Translation Strategy**:
Collaboration context maintains UserId references and queries User Management for validation and limits.

**Rationale**:
User Management owns identity and subscription data that Collaboration needs but doesn't control.

### Analytics → Task Management
**Pattern**: Conformist

**Upstream**: Task Management
**Downstream**: Analytics

**Integration Points**:
- Task completion events
- Task status changes
- Task metrics data

**Translation Strategy**:
Analytics directly consumes Task Management events without translation, building read models from the event stream.

**Rationale**:
Analytics is purely derivative and has no influence on Task Management. It conforms to whatever model Task Management provides.

### Analytics → Collaboration
**Pattern**: Conformist

**Upstream**: Collaboration
**Downstream**: Analytics

**Integration Points**:
- Project progress events
- Team activity events

**Translation Strategy**:
Analytics consumes events directly and builds analytical models without requiring translation.

**Rationale**:
Analytics derives value from Collaboration data without needing to influence its model.

### Notification → Task Management
**Pattern**: Open Host Service

**Upstream**: Task Management
**Downstream**: Notification

**Integration Points**:
- Task event stream
- Task data queries for notification content

**Translation Strategy**:
Task Management publishes a well-documented event protocol that Notification consumes. Notification builds its own model of what needs to be communicated.

**Rationale**:
Task Management serves multiple consumers (including Notification) with a standard event protocol, avoiding tight coupling to any specific consumer.

### Notification → User Management
**Pattern**: Anti-Corruption Layer (ACL)

**Upstream**: User Management
**Downstream**: Notification

**Integration Points**:
- User preferences for notification settings
- Device tokens for push notifications
- Working hours and timezone

**Translation Strategy**:
Notification maintains an ACL that translates User Management's complex preference model into simple notification rules. The ACL shields Notification from changes in User Management's preference structure.

**Rationale**:
User preferences can be complex and volatile. The ACL protects Notification from these changes and allows it to maintain its own simplified model.

### Integration → Task Management
**Pattern**: Anti-Corruption Layer (ACL)

**Upstream**: Task Management
**Downstream**: Integration

**Integration Points**:
- Task data for export
- Task creation from imports
- Sync conflict resolution

**Translation Strategy**:
Integration maintains ACLs for each external service, translating between Task Management's model and various external formats. Each integration has its own translation layer.

**Rationale**:
External services have widely varying models. ACLs protect the core domain from external complexity and allow independent evolution.

### Integration → External Services
**Pattern**: Anti-Corruption Layer (ACL)

**Upstream**: External Services (Calendar, Email, Storage providers)
**Downstream**: Integration

**Integration Points**:
- API endpoints
- Webhook receivers
- Data synchronization protocols

**Translation Strategy**:
Each external service has a dedicated adapter with ACL that translates between external and internal models.

**Rationale**:
External services are outside our control and may change without notice. ACLs provide essential protection and flexibility.

## Strategic Domain Map

```
┌─────────────────────────────────────────────────────────────────┐
│                        TASK MANAGER DOMAIN                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────┐        ┌──────────────────┐               │
│  │  USER MANAGEMENT │◄──────►│ TASK MANAGEMENT  │               │
│  │   (Supporting)   │        │  ★ CORE DOMAIN ★ │               │
│  └──────────────────┘        └──────────────────┘               │
│           ▲                           ▲ │                        │
│           │Customer-Supplier          │ │Partnership            │
│           │                           │ ▼                        │
│  ┌──────────────────┐        ┌──────────────────┐               │
│  │  NOTIFICATION    │        │  COLLABORATION   │               │
│  │   (Generic)      │        │   (Supporting)   │               │
│  └──────────────────┘        └──────────────────┘               │
│           ▲                           │                          │
│           │ACL                        │                          │
│           │                           │                          │
│           └───────────────────────────┘                          │
│                                                                   │
│  ┌──────────────────┐        ┌──────────────────┐               │
│  │    ANALYTICS     │◄───────│   INTEGRATION    │               │
│  │   (Supporting)   │        │    (Generic)     │               │
│  └──────────────────┘        └──────────────────┘               │
│                                       │                          │
│                                       ▼                          │
│                              [External Services]                 │
│                         (Calendar, Email, Storage)               │
└─────────────────────────────────────────────────────────────────┘

Legend:
★ Core Domain - Competitive advantage
◄──► Partnership - Mutual dependency
◄─── Customer-Supplier - Negotiated interface
──── Conformist - Downstream accepts upstream model
═══ ACL - Anti-Corruption Layer protection
```

**Core Domain**: Task Management - Provides competitive advantage through intelligent task organization, prioritization, and productivity features

**Supporting Subdomains**:
- User Management - Essential for identity but not differentiating
- Collaboration - Important for team features but not unique
- Analytics - Valuable insights but derivable from core data

**Generic Subdomains**:
- Notification - Could be replaced with third-party service
- Integration - Standard connectivity, could use off-the-shelf solutions

## Context Boundaries Rationale

### Why Task Management is Separate
Task Management represents the core value proposition of the system. Its complex state machine, prioritization logic, and productivity features require dedicated focus and protection from peripheral concerns. The boundary ensures that task-related innovations can proceed without being constrained by user management or collaboration concerns.

### Why User Management is Separate
User identity, authentication, and subscription management have different change drivers than task management. Security updates, subscription model changes, and authentication methods evolve independently from task features. This boundary also facilitates potential federation or SSO integration without affecting core functionality.

### Why Collaboration is Separate
Team and project management involves complex permission models and organizational structures that would complicate the Task Management context. Teams might adopt different collaboration models (Agile, Waterfall, Kanban) without affecting how individual tasks work. This separation allows for future expansion into enterprise collaboration features.

### Why Analytics is Separate
Analytics is purely derivative, building read models from events without modifying source data. Its computational requirements, data retention policies, and query patterns differ significantly from transactional contexts. This boundary enables independent scaling and potential use of specialized analytics infrastructure.

### Why Notification is Separate
Notification delivery involves external dependencies (email servers, push services) and has different reliability requirements. The boundary allows for queue-based processing, retry logic, and provider switching without affecting core domain logic. It could potentially be replaced entirely with a third-party service.

### Why Integration is Separate
Each external service has unique requirements, authentication methods, and data models. Keeping integrations separate protects the core domain from external volatility and allows adding new integrations without modifying core contexts. This boundary is essential for maintaining system stability.

## Integration Guidelines

### Anti-Corruption Layers
**Required ACLs**:
1. **Notification → User Management**: Protects against complex preference model changes
2. **Integration → Task Management**: Shields from external service model variations
3. **Integration → External Services**: Essential protection from uncontrolled external changes

Each ACL should:
- Maintain its own simplified model of upstream data
- Handle translation failures gracefully
- Log transformation issues for debugging
- Cache translated data when appropriate

### Shared Kernels
No shared kernels are recommended for this domain. The contexts are sufficiently distinct that sharing would create unwanted coupling. Even seemingly common concepts like "User" have different meanings in different contexts.

### Event-Driven Integration
**Primary Event Flows**:
1. Task Management → All contexts: Task lifecycle events
2. User Management → Interested contexts: Identity and subscription events
3. Collaboration → Analytics: Team and project events

**Event Guidelines**:
- Events should be immutable and versioned
- Include sufficient data to avoid query-back patterns
- Use correlation IDs for tracing
- Implement idempotent event handlers

## Evolution Considerations

### Potential Context Splits
1. **Task Management** might split into:
   - Personal Task Management (individual productivity)
   - Work Task Management (team assignments)

2. **Analytics** might split into:
   - Real-time Analytics (operational metrics)
   - Historical Analytics (trends and insights)

### Potential Context Mergers
1. **Notification + Integration** could merge if both become primarily queue-based services with similar infrastructure needs

### Future Context Additions
1. **Billing Context**: As subscription models become more complex
2. **Artificial Intelligence Context**: For advanced task predictions and automation
3. **Compliance Context**: For enterprise audit and regulatory requirements
4. **Marketplace Context**: If third-party extensions are introduced

### Migration Strategies
- Start with monolithic deployment, separate contexts at module level
- Extract Generic subdomains first (lower risk)
- Core domain should be extracted last, after boundaries are proven
- Use event sourcing to facilitate future event-driven architecture
- Implement correlation IDs early to enable distributed tracing

---

*Context Map created following Domain-Driven Design strategic patterns. The boundaries respect both technical and organizational concerns, enabling autonomous team development while maintaining system coherence through well-defined integration patterns.*
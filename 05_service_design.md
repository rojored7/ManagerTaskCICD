# Service Design Document - Task Manager

## 1. Overview

This service design document provides the detailed internal architecture for the Task Manager application, applying Clean Architecture and Hexagonal Architecture principles across six bounded contexts identified in the domain model. The design follows a modular monolith approach as decided in the architecture decision document, with clear boundaries and interfaces that enable future evolution to microservices.

### Design Principles Applied

- **Dependency Inversion**: All dependencies point inward toward the domain layer
- **Separation of Concerns**: Each layer has a single, well-defined responsibility
- **Technology Independence**: Domain layer is free from frameworks and infrastructure
- **Testability**: All components designed for isolation testing
- **Interface Segregation**: Small, focused interfaces tailored to specific clients
- **Explicit Boundaries**: Clear separation between bounded contexts with no direct entity sharing

## 2. Service Catalog

| Service/Module | Bounded Context | Type | Responsibility |
|---------------|-----------------|------|----------------|
| Task Management Service | Task Management | Core Domain | Complete task lifecycle management, prioritization, and productivity features |
| User Management Service | User Management | Supporting | Identity, authentication, preferences, and subscription management |
| Collaboration Service | Collaboration | Supporting | Team and project management with permission control |
| Analytics Service | Analytics | Supporting | Productivity metrics, insights, and performance analytics |
| Notification Service | Notification | Generic | Alert scheduling, delivery, and user communication |
| Integration Service | Integration | Generic | External service connections and data synchronization |

## 3. Task Management Design

### 3.1 Domain Layer

#### Entities

```typescript
// Task Entity
export class Task {
  private readonly id: TaskId;
  private title: string;
  private description: string;
  private status: TaskStatus;
  private priority: Priority;
  private dueDate?: Date;
  private completedAt?: Date;
  private estimatedDuration?: Duration;
  private actualDuration?: Duration;
  private createdAt: Date;
  private updatedAt: Date;
  private createdBy: UserId;
  private assignedTo?: UserId;
  private projectId?: ProjectId;
  private parentTaskId?: TaskId;
  private tags: Set<Tag>;
  private attachments: Attachment[];
  private recurrenceRule?: RecurrenceRule;
  private dependencies: Set<TaskId>;
  private customFields: Map<string, any>;
  private comments: Comment[];

  constructor(props: TaskProps) {
    this.validateTitle(props.title);
    this.id = props.id || TaskId.generate();
    // ... initialization
  }

  // Domain behaviors
  public updateDetails(command: UpdateTaskCommand): DomainEvent[] {
    this.validateUpdatePermissions(command.userId);
    this.title = command.title ?? this.title;
    this.description = command.description ?? this.description;
    this.updatedAt = new Date();

    return [new TaskUpdatedEvent(this.id, command.userId, this.updatedAt)];
  }

  public changeStatus(newStatus: TaskStatus, userId: UserId): DomainEvent[] {
    this.validateStatusTransition(newStatus);
    const oldStatus = this.status;
    this.status = newStatus;

    const events: DomainEvent[] = [
      new TaskStatusChangedEvent(this.id, oldStatus, newStatus, userId)
    ];

    if (newStatus === TaskStatus.COMPLETED) {
      this.completedAt = new Date();
      events.push(new TaskCompletedEvent(this.id, userId, this.completedAt));
    }

    return events;
  }

  public assign(userId: UserId, assignedBy: UserId): DomainEvent[] {
    if (this.assignedTo?.equals(userId)) {
      throw new DomainException('Task already assigned to this user');
    }

    this.assignedTo = userId;
    this.updatedAt = new Date();

    return [new TaskAssignedEvent(this.id, userId, assignedBy, this.updatedAt)];
  }

  public addSubtask(subtask: Task): DomainEvent[] {
    this.validateSubtaskAddition(subtask);
    subtask.setParentTask(this.id);

    return [new SubtaskAddedEvent(this.id, subtask.id, new Date())];
  }

  public complete(userId: UserId): DomainEvent[] {
    if (this.hasIncompletSubtasks()) {
      throw new DomainException('Cannot complete task with incomplete subtasks');
    }

    return this.changeStatus(TaskStatus.COMPLETED, userId);
  }

  // Domain validation methods
  private validateTitle(title: string): void {
    if (!title || title.length < 1 || title.length > 200) {
      throw new DomainException('Task title must be between 1 and 200 characters');
    }
  }

  private validateStatusTransition(newStatus: TaskStatus): void {
    const validTransitions = TaskStatus.getValidTransitions(this.status);
    if (!validTransitions.includes(newStatus)) {
      throw new DomainException(`Invalid status transition from ${this.status} to ${newStatus}`);
    }
  }

  private validateSubtaskAddition(subtask: Task): void {
    if (subtask.id.equals(this.id)) {
      throw new DomainException('Task cannot be its own subtask');
    }
    if (this.wouldCreateCircularDependency(subtask)) {
      throw new DomainException('Adding this subtask would create a circular dependency');
    }
  }
}

// Comment Entity
export class Comment {
  private readonly id: CommentId;
  private content: string;
  private authorId: UserId;
  private taskId: TaskId;
  private parentCommentId?: CommentId;
  private mentions: Set<UserId>;
  private createdAt: Date;
  private updatedAt?: Date;
  private isEdited: boolean;

  constructor(props: CommentProps) {
    this.id = props.id || CommentId.generate();
    this.content = props.content;
    this.authorId = props.authorId;
    this.taskId = props.taskId;
    this.mentions = this.extractMentions(props.content);
    this.createdAt = new Date();
    this.isEdited = false;
  }

  public edit(newContent: string, editorId: UserId): DomainEvent[] {
    if (!this.authorId.equals(editorId)) {
      throw new DomainException('Only the author can edit a comment');
    }

    this.content = newContent;
    this.updatedAt = new Date();
    this.isEdited = true;
    this.mentions = this.extractMentions(newContent);

    return [new CommentEditedEvent(this.id, this.taskId, editorId, this.updatedAt)];
  }

  private extractMentions(content: string): Set<UserId> {
    const mentionPattern = /@([a-zA-Z0-9-]+)/g;
    const matches = content.matchAll(mentionPattern);
    const mentions = new Set<UserId>();

    for (const match of matches) {
      mentions.add(new UserId(match[1]));
    }

    return mentions;
  }
}
```

#### Value Objects

```typescript
// Priority Value Object
export class Priority {
  private static readonly PRIORITIES = {
    URGENT: { value: 4, label: 'Urgent', color: '#FF0000' },
    HIGH: { value: 3, label: 'High', color: '#FFA500' },
    MEDIUM: { value: 2, label: 'Medium', color: '#FFFF00' },
    LOW: { value: 1, label: 'Low', color: '#00FF00' },
    NONE: { value: 0, label: 'None', color: '#808080' }
  };

  private constructor(private readonly value: string) {
    if (!Object.keys(Priority.PRIORITIES).includes(value)) {
      throw new DomainException(`Invalid priority: ${value}`);
    }
  }

  public static fromString(value: string): Priority {
    return new Priority(value.toUpperCase());
  }

  public toNumericValue(): number {
    return Priority.PRIORITIES[this.value].value;
  }

  public compare(other: Priority): number {
    return this.toNumericValue() - other.toNumericValue();
  }

  public isHigherThan(other: Priority): boolean {
    return this.compare(other) > 0;
  }

  public equals(other: Priority): boolean {
    return this.value === other.value;
  }
}

// Tag Value Object
export class Tag {
  constructor(
    private readonly name: string,
    private readonly color: string
  ) {
    this.validateName(name);
    this.validateColor(color);
  }

  private validateName(name: string): void {
    if (!name || name.length < 1 || name.length > 30) {
      throw new DomainException('Tag name must be between 1 and 30 characters');
    }
    if (name.trim() !== name) {
      throw new DomainException('Tag name cannot have leading or trailing spaces');
    }
  }

  private validateColor(color: string): void {
    const hexColorRegex = /^#[0-9A-F]{6}$/i;
    if (!hexColorRegex.test(color)) {
      throw new DomainException('Tag color must be a valid hex color');
    }
  }

  public equals(other: Tag): boolean {
    return this.name === other.name && this.color === other.color;
  }
}

// RecurrenceRule Value Object
export class RecurrenceRule {
  constructor(
    private readonly pattern: RecurrencePattern,
    private readonly interval: number,
    private readonly daysOfWeek?: DayOfWeek[],
    private readonly dayOfMonth?: number,
    private readonly endDate?: Date,
    private readonly maxOccurrences?: number
  ) {
    this.validate();
  }

  private validate(): void {
    if (this.interval < 1) {
      throw new DomainException('Interval must be positive');
    }

    if (this.pattern === RecurrencePattern.WEEKLY && !this.daysOfWeek?.length) {
      throw new DomainException('Weekly pattern requires days of week');
    }

    if (this.pattern === RecurrencePattern.MONTHLY &&
        (this.dayOfMonth && (this.dayOfMonth < 1 || this.dayOfMonth > 31))) {
      throw new DomainException('Day of month must be between 1 and 31');
    }
  }

  public getNextOccurrence(fromDate: Date): Date | null {
    if (this.endDate && fromDate > this.endDate) {
      return null;
    }

    // Calculate next occurrence based on pattern
    // Implementation details...
    return new Date();
  }
}

// Attachment Value Object
export class Attachment {
  constructor(
    private readonly fileId: string,
    private readonly fileName: string,
    private readonly fileSize: number,
    private readonly mimeType: string,
    private readonly uploadedAt: Date,
    private readonly uploadedBy: UserId
  ) {
    this.validate();
  }

  private validate(): void {
    if (this.fileSize > this.getMaxFileSize()) {
      throw new DomainException(`File size exceeds maximum allowed`);
    }

    if (!this.isAllowedMimeType()) {
      throw new DomainException(`File type ${this.mimeType} is not allowed`);
    }
  }

  private getMaxFileSize(): number {
    // Would check user's subscription plan
    return 100 * 1024 * 1024; // 100MB default
  }

  private isAllowedMimeType(): boolean {
    const allowedTypes = [
      'image/jpeg', 'image/png', 'image/gif',
      'application/pdf', 'text/plain',
      'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    return allowedTypes.includes(this.mimeType);
  }
}
```

#### Aggregates

```typescript
// Task Aggregate Root
export class TaskAggregate extends AggregateRoot {
  private task: Task;
  private comments: Comment[];
  private version: number;

  constructor(task: Task) {
    super();
    this.task = task;
    this.comments = [];
    this.version = 0;
  }

  // Aggregate methods that maintain invariants
  public createTask(command: CreateTaskCommand): void {
    const task = new Task({
      title: command.title,
      description: command.description,
      priority: Priority.fromString(command.priority || 'MEDIUM'),
      dueDate: command.dueDate,
      createdBy: command.userId,
      projectId: command.projectId,
      tags: new Set(command.tags?.map(t => new Tag(t.name, t.color)) || [])
    });

    const events = task.create();
    events.forEach(event => this.addDomainEvent(event));

    this.task = task;
  }

  public updateTask(command: UpdateTaskCommand): void {
    const events = this.task.updateDetails(command);
    events.forEach(event => this.addDomainEvent(event));
    this.incrementVersion();
  }

  public completeTask(userId: UserId): void {
    // Check all invariants before completing
    if (this.hasIncompleteSubtasks()) {
      throw new DomainException('Cannot complete task with incomplete subtasks');
    }

    if (this.hasBlockedDependencies()) {
      throw new DomainException('Cannot complete task with blocked dependencies');
    }

    const events = this.task.complete(userId);
    events.forEach(event => this.addDomainEvent(event));
    this.incrementVersion();
  }

  public addComment(command: AddCommentCommand): void {
    const comment = new Comment({
      content: command.content,
      authorId: command.userId,
      taskId: this.task.getId(),
      parentCommentId: command.parentCommentId
    });

    this.comments.push(comment);

    // Generate events for mentions
    const mentions = comment.getMentions();
    if (mentions.size > 0) {
      this.addDomainEvent(new UsersMentionedEvent(
        this.task.getId(),
        Array.from(mentions),
        command.userId,
        new Date()
      ));
    }

    this.addDomainEvent(new CommentAddedEvent(
      comment.getId(),
      this.task.getId(),
      command.userId,
      new Date()
    ));

    this.incrementVersion();
  }

  private hasIncompleteSubtasks(): boolean {
    // Check subtasks status
    return false; // Implementation
  }

  private hasBlockedDependencies(): boolean {
    // Check dependencies status
    return false; // Implementation
  }

  private incrementVersion(): void {
    this.version++;
  }
}
```

#### Domain Services

```typescript
// Task Prioritization Service
export class TaskPrioritizationService {
  constructor(
    private readonly taskRepository: ITaskRepository,
    private readonly userPreferencesRepository: IUserPreferencesRepository
  ) {}

  public async calculatePriority(
    task: Task,
    userId: UserId
  ): Promise<Priority> {
    const userPreferences = await this.userPreferencesRepository.findByUserId(userId);
    const userHistory = await this.taskRepository.getUserTaskHistory(userId);

    // Algorithm to calculate priority based on:
    // - Due date proximity
    // - Task keywords
    // - User's historical patterns
    // - Current workload

    const score = this.calculatePriorityScore(task, userPreferences, userHistory);

    if (score > 0.8) return Priority.fromString('URGENT');
    if (score > 0.6) return Priority.fromString('HIGH');
    if (score > 0.4) return Priority.fromString('MEDIUM');
    if (score > 0.2) return Priority.fromString('LOW');
    return Priority.fromString('NONE');
  }

  public async rebalancePriorities(
    tasks: Task[],
    userId: UserId
  ): Promise<Map<TaskId, Priority>> {
    const priorities = new Map<TaskId, Priority>();

    // Sort tasks by multiple factors
    const sortedTasks = this.sortByImportance(tasks);

    // Distribute priorities to maintain balance
    const distribution = this.calculateDistribution(sortedTasks.length);

    sortedTasks.forEach((task, index) => {
      const priority = this.getPriorityByDistribution(index, distribution);
      priorities.set(task.getId(), priority);
    });

    return priorities;
  }

  public detectUrgentTasks(tasks: Task[]): Task[] {
    const now = new Date();
    const urgentThreshold = 24 * 60 * 60 * 1000; // 24 hours

    return tasks.filter(task => {
      if (task.getDueDate()) {
        const timeUntilDue = task.getDueDate().getTime() - now.getTime();
        return timeUntilDue > 0 && timeUntilDue < urgentThreshold;
      }
      return false;
    });
  }

  private calculatePriorityScore(
    task: Task,
    preferences: UserPreferences,
    history: TaskHistory
  ): number {
    let score = 0;

    // Due date weight (40%)
    if (task.getDueDate()) {
      const daysUntilDue = this.getDaysUntilDue(task.getDueDate());
      score += (1 / Math.max(daysUntilDue, 1)) * 0.4;
    }

    // Keywords weight (30%)
    const urgentKeywords = ['urgent', 'asap', 'critical', 'important'];
    const taskText = `${task.getTitle()} ${task.getDescription()}`.toLowerCase();
    const hasUrgentKeywords = urgentKeywords.some(keyword => taskText.includes(keyword));
    if (hasUrgentKeywords) {
      score += 0.3;
    }

    // Historical completion rate weight (20%)
    const completionRate = history.getCompletionRateForSimilarTasks(task);
    score += (1 - completionRate) * 0.2;

    // Current workload weight (10%)
    const workloadFactor = history.getCurrentWorkloadFactor();
    score += workloadFactor * 0.1;

    return Math.min(score, 1);
  }

  private sortByImportance(tasks: Task[]): Task[] {
    return tasks.sort((a, b) => {
      // Multi-factor sorting
      const dueDateComparison = this.compareDueDates(a, b);
      if (dueDateComparison !== 0) return dueDateComparison;

      const priorityComparison = b.getPriority().compare(a.getPriority());
      if (priorityComparison !== 0) return priorityComparison;

      return a.getCreatedAt().getTime() - b.getCreatedAt().getTime();
    });
  }

  private calculateDistribution(taskCount: number): PriorityDistribution {
    return {
      urgent: Math.ceil(taskCount * 0.05),
      high: Math.ceil(taskCount * 0.15),
      medium: Math.ceil(taskCount * 0.30),
      low: Math.ceil(taskCount * 0.30),
      none: taskCount // remainder
    };
  }

  private getDaysUntilDue(dueDate: Date): number {
    const now = new Date();
    const diff = dueDate.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }
}

// Task Recurrence Service
export class TaskRecurrenceService {
  constructor(
    private readonly taskRepository: ITaskRepository,
    private readonly eventBus: IEventBus
  ) {}

  public async createRecurringTask(
    task: Task,
    rule: RecurrenceRule
  ): Promise<Task[]> {
    const tasks: Task[] = [task];
    const occurrences = this.calculateOccurrences(rule, task.getDueDate());

    for (const occurrence of occurrences) {
      const recurringTask = this.cloneTaskForDate(task, occurrence);
      tasks.push(recurringTask);
      await this.taskRepository.save(recurringTask);

      await this.eventBus.publish(new RecurringTaskCreatedEvent(
        recurringTask.getId(),
        task.getId(),
        occurrence
      ));
    }

    return tasks;
  }

  private calculateOccurrences(
    rule: RecurrenceRule,
    startDate: Date
  ): Date[] {
    const occurrences: Date[] = [];
    let currentDate = new Date(startDate);
    let count = 0;

    while (
      (!rule.getEndDate() || currentDate <= rule.getEndDate()) &&
      (!rule.getMaxOccurrences() || count < rule.getMaxOccurrences())
    ) {
      const nextDate = rule.getNextOccurrence(currentDate);
      if (!nextDate) break;

      occurrences.push(nextDate);
      currentDate = nextDate;
      count++;
    }

    return occurrences;
  }

  private cloneTaskForDate(task: Task, date: Date): Task {
    return new Task({
      ...task.toProps(),
      id: TaskId.generate(),
      dueDate: date,
      status: TaskStatus.PENDING,
      createdAt: new Date(),
      parentTaskId: task.getId() // Link to original
    });
  }
}
```

#### Domain Events

```typescript
// Task Domain Events
export class TaskCreatedEvent extends DomainEvent {
  constructor(
    public readonly taskId: TaskId,
    public readonly title: string,
    public readonly createdBy: UserId,
    public readonly projectId?: ProjectId,
    public readonly occurredAt: Date = new Date()
  ) {
    super();
  }
}

export class TaskAssignedEvent extends DomainEvent {
  constructor(
    public readonly taskId: TaskId,
    public readonly assignedTo: UserId,
    public readonly assignedBy: UserId,
    public readonly occurredAt: Date = new Date()
  ) {
    super();
  }
}

export class TaskStatusChangedEvent extends DomainEvent {
  constructor(
    public readonly taskId: TaskId,
    public readonly oldStatus: TaskStatus,
    public readonly newStatus: TaskStatus,
    public readonly changedBy: UserId,
    public readonly occurredAt: Date = new Date()
  ) {
    super();
  }
}

export class TaskCompletedEvent extends DomainEvent {
  constructor(
    public readonly taskId: TaskId,
    public readonly completedBy: UserId,
    public readonly completedAt: Date,
    public readonly occurredAt: Date = new Date()
  ) {
    super();
  }
}

export class TaskDueDateApproachingEvent extends DomainEvent {
  constructor(
    public readonly taskId: TaskId,
    public readonly dueDate: Date,
    public readonly hoursRemaining: number,
    public readonly occurredAt: Date = new Date()
  ) {
    super();
  }
}

export class SubtaskAddedEvent extends DomainEvent {
  constructor(
    public readonly parentTaskId: TaskId,
    public readonly subtaskId: TaskId,
    public readonly addedBy: UserId,
    public readonly occurredAt: Date = new Date()
  ) {
    super();
  }
}

export class CommentAddedEvent extends DomainEvent {
  constructor(
    public readonly commentId: CommentId,
    public readonly taskId: TaskId,
    public readonly authorId: UserId,
    public readonly occurredAt: Date = new Date()
  ) {
    super();
  }
}

export class UsersMentionedEvent extends DomainEvent {
  constructor(
    public readonly taskId: TaskId,
    public readonly mentionedUserIds: UserId[],
    public readonly mentionedBy: UserId,
    public readonly occurredAt: Date = new Date()
  ) {
    super();
  }
}
```

#### Repository Interfaces (Ports)

```typescript
// Task Repository Port
export interface ITaskRepository {
  save(task: Task): Promise<void>;
  findById(id: TaskId): Promise<Task | null>;
  findByUserId(userId: UserId): Promise<Task[]>;
  findByProjectId(projectId: ProjectId): Promise<Task[]>;
  findByFilters(filters: TaskFilters): Promise<Task[]>;
  findSubtasks(parentTaskId: TaskId): Promise<Task[]>;
  getUserTaskHistory(userId: UserId): Promise<TaskHistory>;
  delete(id: TaskId): Promise<void>;
  exists(id: TaskId): Promise<boolean>;
  countActiveTasksByUserId(userId: UserId): Promise<number>;
}

// Comment Repository Port
export interface ICommentRepository {
  save(comment: Comment): Promise<void>;
  findById(id: CommentId): Promise<Comment | null>;
  findByTaskId(taskId: TaskId): Promise<Comment[]>;
  findByAuthorId(authorId: UserId): Promise<Comment[]>;
  delete(id: CommentId): Promise<void>;
}
```

### 3.2 Application Layer

#### Use Cases

```typescript
// Create Task Use Case
export class CreateTaskUseCase {
  constructor(
    private readonly taskRepository: ITaskRepository,
    private readonly userRepository: IUserRepository,
    private readonly projectRepository: IProjectRepository,
    private readonly prioritizationService: TaskPrioritizationService,
    private readonly eventBus: IEventBus
  ) {}

  public async execute(command: CreateTaskCommand): Promise<TaskDTO> {
    // Validate user exists and has permission
    const user = await this.userRepository.findById(command.userId);
    if (!user) {
      throw new ApplicationException('User not found');
    }

    // Check subscription limits
    const activeTaskCount = await this.taskRepository.countActiveTasksByUserId(command.userId);
    if (!user.canCreateMoreTasks(activeTaskCount)) {
      throw new ApplicationException('Task limit reached for your subscription plan');
    }

    // Validate project if provided
    if (command.projectId) {
      const project = await this.projectRepository.findById(command.projectId);
      if (!project || !project.hasMemb(command.userId)) {
        throw new ApplicationException('Invalid project or insufficient permissions');
      }
    }

    // Create task aggregate
    const taskAggregate = new TaskAggregate();
    taskAggregate.createTask(command);

    // Calculate priority if not provided
    if (!command.priority) {
      const task = taskAggregate.getTask();
      const priority = await this.prioritizationService.calculatePriority(task, command.userId);
      task.setPriority(priority);
    }

    // Save task
    await this.taskRepository.save(taskAggregate.getTask());

    // Publish domain events
    const events = taskAggregate.getUncommittedEvents();
    for (const event of events) {
      await this.eventBus.publish(event);
    }

    // Return DTO
    return TaskMapper.toDTO(taskAggregate.getTask());
  }
}

// Update Task Status Use Case
export class UpdateTaskStatusUseCase {
  constructor(
    private readonly taskRepository: ITaskRepository,
    private readonly eventBus: IEventBus,
    private readonly notificationService: INotificationService
  ) {}

  public async execute(command: UpdateTaskStatusCommand): Promise<void> {
    // Load task
    const task = await this.taskRepository.findById(command.taskId);
    if (!task) {
      throw new ApplicationException('Task not found');
    }

    // Check permissions
    if (!task.canBeModifiedBy(command.userId)) {
      throw new ApplicationException('Insufficient permissions to update task');
    }

    // Create aggregate and update status
    const taskAggregate = new TaskAggregate(task);
    taskAggregate.changeStatus(command.newStatus, command.userId);

    // Save changes
    await this.taskRepository.save(taskAggregate.getTask());

    // Publish events
    const events = taskAggregate.getUncommittedEvents();
    for (const event of events) {
      await this.eventBus.publish(event);
    }

    // Send notifications if task completed
    if (command.newStatus === TaskStatus.COMPLETED) {
      await this.notificationService.notifyTaskCompletion(task, command.userId);
    }
  }
}

// Complete Task Use Case
export class CompleteTaskUseCase {
  constructor(
    private readonly taskRepository: ITaskRepository,
    private readonly eventBus: IEventBus,
    private readonly analyticsService: IAnalyticsService
  ) {}

  public async execute(command: CompleteTaskCommand): Promise<void> {
    // Load task with subtasks
    const task = await this.taskRepository.findById(command.taskId);
    if (!task) {
      throw new ApplicationException('Task not found');
    }

    const subtasks = await this.taskRepository.findSubtasks(command.taskId);

    // Validate completion is allowed
    if (subtasks.some(st => !st.isCompleted())) {
      throw new ApplicationException('Cannot complete task with incomplete subtasks');
    }

    // Complete task
    const taskAggregate = new TaskAggregate(task);
    taskAggregate.completeTask(command.userId);

    // Calculate actual duration
    const actualDuration = this.calculateActualDuration(task);
    task.setActualDuration(actualDuration);

    // Save task
    await this.taskRepository.save(taskAggregate.getTask());

    // Update analytics
    await this.analyticsService.recordTaskCompletion(task, command.userId);

    // Publish events
    const events = taskAggregate.getUncommittedEvents();
    for (const event of events) {
      await this.eventBus.publish(event);
    }
  }

  private calculateActualDuration(task: Task): Duration {
    const start = task.getCreatedAt();
    const end = new Date();
    return Duration.between(start, end);
  }
}

// Assign Task Use Case
export class AssignTaskUseCase {
  constructor(
    private readonly taskRepository: ITaskRepository,
    private readonly userRepository: IUserRepository,
    private readonly notificationService: INotificationService,
    private readonly eventBus: IEventBus
  ) {}

  public async execute(command: AssignTaskCommand): Promise<void> {
    // Validate task exists
    const task = await this.taskRepository.findById(command.taskId);
    if (!task) {
      throw new ApplicationException('Task not found');
    }

    // Validate assignee exists
    const assignee = await this.userRepository.findById(command.assigneeId);
    if (!assignee) {
      throw new ApplicationException('Assignee not found');
    }

    // Check if assignee has access to project (if task belongs to project)
    if (task.getProjectId()) {
      // Validate project membership
      // ... validation logic
    }

    // Assign task
    const taskAggregate = new TaskAggregate(task);
    taskAggregate.assign(command.assigneeId, command.assignedBy);

    // Save task
    await this.taskRepository.save(taskAggregate.getTask());

    // Send notification to assignee
    await this.notificationService.notifyTaskAssignment(task, assignee);

    // Publish events
    const events = taskAggregate.getUncommittedEvents();
    for (const event of events) {
      await this.eventBus.publish(event);
    }
  }
}

// Add Comment Use Case
export class AddCommentUseCase {
  constructor(
    private readonly taskRepository: ITaskRepository,
    private readonly commentRepository: ICommentRepository,
    private readonly userRepository: IUserRepository,
    private readonly notificationService: INotificationService,
    private readonly eventBus: IEventBus
  ) {}

  public async execute(command: AddCommentCommand): Promise<CommentDTO> {
    // Load task
    const task = await this.taskRepository.findById(command.taskId);
    if (!task) {
      throw new ApplicationException('Task not found');
    }

    // Validate user has permission to comment
    if (!task.canBeCommentedBy(command.userId)) {
      throw new ApplicationException('Insufficient permissions to comment on task');
    }

    // Add comment to aggregate
    const taskAggregate = new TaskAggregate(task);
    taskAggregate.addComment(command);

    // Extract the new comment
    const comment = taskAggregate.getLastComment();

    // Save comment
    await this.commentRepository.save(comment);

    // Process mentions
    const mentions = comment.getMentions();
    for (const mentionedUserId of mentions) {
      const mentionedUser = await this.userRepository.findById(mentionedUserId);
      if (mentionedUser) {
        await this.notificationService.notifyMention(mentionedUser, task, comment);
      }
    }

    // Publish events
    const events = taskAggregate.getUncommittedEvents();
    for (const event of events) {
      await this.eventBus.publish(event);
    }

    return CommentMapper.toDTO(comment);
  }
}
```

#### Command Handlers

```typescript
// Command Handlers
export class CreateTaskCommandHandler implements ICommandHandler<CreateTaskCommand> {
  constructor(private readonly createTaskUseCase: CreateTaskUseCase) {}

  public async handle(command: CreateTaskCommand): Promise<TaskDTO> {
    // Add command validation
    this.validateCommand(command);

    // Execute use case
    return await this.createTaskUseCase.execute(command);
  }

  private validateCommand(command: CreateTaskCommand): void {
    if (!command.title || command.title.trim().length === 0) {
      throw new ValidationException('Task title is required');
    }

    if (command.dueDate && command.dueDate < new Date()) {
      throw new ValidationException('Due date must be in the future');
    }
  }
}

export class BulkUpdateTasksCommandHandler implements ICommandHandler<BulkUpdateTasksCommand> {
  constructor(
    private readonly taskRepository: ITaskRepository,
    private readonly eventBus: IEventBus,
    private readonly transactionManager: ITransactionManager
  ) {}

  public async handle(command: BulkUpdateTasksCommand): Promise<void> {
    await this.transactionManager.runInTransaction(async () => {
      const tasks = await this.taskRepository.findByIds(command.taskIds);

      for (const task of tasks) {
        if (!task.canBeModifiedBy(command.userId)) {
          throw new ApplicationException(`Insufficient permissions for task ${task.getId()}`);
        }

        // Apply updates
        if (command.updates.status) {
          task.changeStatus(command.updates.status, command.userId);
        }

        if (command.updates.priority) {
          task.setPriority(command.updates.priority);
        }

        if (command.updates.assignee) {
          task.assign(command.updates.assignee, command.userId);
        }

        await this.taskRepository.save(task);
      }

      // Publish bulk update event
      await this.eventBus.publish(new TasksBulkUpdatedEvent(
        command.taskIds,
        command.updates,
        command.userId,
        new Date()
      ));
    });
  }
}
```

#### Query Handlers

```typescript
// Query Handlers
export class GetTaskByIdQueryHandler implements IQueryHandler<GetTaskByIdQuery, TaskDTO> {
  constructor(
    private readonly taskRepository: ITaskRepository,
    private readonly cacheService: ICacheService
  ) {}

  public async handle(query: GetTaskByIdQuery): Promise<TaskDTO> {
    // Check cache first
    const cacheKey = `task:${query.taskId}`;
    const cached = await this.cacheService.get<TaskDTO>(cacheKey);
    if (cached) {
      return cached;
    }

    // Load from repository
    const task = await this.taskRepository.findById(query.taskId);
    if (!task) {
      throw new NotFoundException('Task not found');
    }

    // Check permissions
    if (!task.canBeViewedBy(query.userId)) {
      throw new ForbiddenException('Insufficient permissions to view task');
    }

    // Convert to DTO
    const dto = TaskMapper.toDTO(task);

    // Cache for 60 seconds
    await this.cacheService.set(cacheKey, dto, 60);

    return dto;
  }
}

export class GetUserTasksQueryHandler implements IQueryHandler<GetUserTasksQuery, TaskDTO[]> {
  constructor(
    private readonly taskRepository: ITaskRepository,
    private readonly cacheService: ICacheService
  ) {}

  public async handle(query: GetUserTasksQuery): Promise<TaskDTO[]> {
    // Build filters
    const filters: TaskFilters = {
      userId: query.userId,
      status: query.status,
      priority: query.priority,
      projectId: query.projectId,
      dueDateRange: query.dueDateRange,
      tags: query.tags,
      search: query.search
    };

    // Apply pagination
    const paginatedFilters = {
      ...filters,
      offset: (query.page - 1) * query.pageSize,
      limit: query.pageSize
    };

    // Query tasks
    const tasks = await this.taskRepository.findByFilters(paginatedFilters);

    // Convert to DTOs
    return tasks.map(task => TaskMapper.toDTO(task));
  }
}

export class SearchTasksQueryHandler implements IQueryHandler<SearchTasksQuery, SearchResultDTO> {
  constructor(
    private readonly searchService: ITaskSearchService,
    private readonly taskRepository: ITaskRepository
  ) {}

  public async handle(query: SearchTasksQuery): Promise<SearchResultDTO> {
    // Perform full-text search
    const searchResults = await this.searchService.search({
      query: query.searchTerm,
      userId: query.userId,
      filters: query.filters,
      limit: query.limit,
      offset: query.offset
    });

    // Hydrate with full task data if needed
    const taskIds = searchResults.hits.map(hit => hit.id);
    const tasks = await this.taskRepository.findByIds(taskIds);

    return {
      hits: tasks.map(task => TaskMapper.toDTO(task)),
      totalHits: searchResults.totalHits,
      facets: searchResults.facets
    };
  }
}
```

#### DTOs

```typescript
// Data Transfer Objects
export interface TaskDTO {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  dueDate?: string;
  completedAt?: string;
  estimatedDuration?: number;
  actualDuration?: number;
  createdAt: string;
  updatedAt: string;
  createdBy: UserSummaryDTO;
  assignedTo?: UserSummaryDTO;
  project?: ProjectSummaryDTO;
  parentTaskId?: string;
  tags: TagDTO[];
  attachments: AttachmentDTO[];
  recurrenceRule?: RecurrenceRuleDTO;
  commentCount: number;
  subtaskCount: number;
  completedSubtaskCount: number;
  progress: number;
}

export interface CreateTaskDTO {
  title: string;
  description?: string;
  priority?: string;
  dueDate?: string;
  estimatedDuration?: number;
  projectId?: string;
  parentTaskId?: string;
  tags?: TagDTO[];
  recurrenceRule?: RecurrenceRuleDTO;
  assigneeId?: string;
}

export interface UpdateTaskDTO {
  title?: string;
  description?: string;
  priority?: string;
  dueDate?: string;
  estimatedDuration?: number;
  tags?: TagDTO[];
}

export interface CommentDTO {
  id: string;
  content: string;
  author: UserSummaryDTO;
  taskId: string;
  parentCommentId?: string;
  mentions: string[];
  createdAt: string;
  updatedAt?: string;
  isEdited: boolean;
}

export interface TagDTO {
  name: string;
  color: string;
}

export interface AttachmentDTO {
  fileId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: string;
  uploadedBy: UserSummaryDTO;
  downloadUrl: string;
}

export interface RecurrenceRuleDTO {
  pattern: 'daily' | 'weekly' | 'monthly' | 'yearly';
  interval: number;
  daysOfWeek?: string[];
  dayOfMonth?: number;
  endDate?: string;
  maxOccurrences?: number;
}

export interface UserSummaryDTO {
  id: string;
  username: string;
  fullName: string;
  avatar?: string;
}

export interface ProjectSummaryDTO {
  id: string;
  name: string;
  color: string;
  icon?: string;
}
```

### 3.3 Ports

#### Primary Ports (Driving)

```typescript
// Task Service Port (Primary/Driving)
export interface ITaskService {
  // Commands
  createTask(command: CreateTaskCommand): Promise<TaskDTO>;
  updateTask(command: UpdateTaskCommand): Promise<TaskDTO>;
  deleteTask(command: DeleteTaskCommand): Promise<void>;
  changeTaskStatus(command: UpdateTaskStatusCommand): Promise<void>;
  completeTask(command: CompleteTaskCommand): Promise<void>;
  assignTask(command: AssignTaskCommand): Promise<void>;
  addComment(command: AddCommentCommand): Promise<CommentDTO>;
  addSubtask(command: AddSubtaskCommand): Promise<TaskDTO>;
  addAttachment(command: AddAttachmentCommand): Promise<AttachmentDTO>;

  // Queries
  getTask(query: GetTaskByIdQuery): Promise<TaskDTO>;
  getUserTasks(query: GetUserTasksQuery): Promise<TaskDTO[]>;
  getProjectTasks(query: GetProjectTasksQuery): Promise<TaskDTO[]>;
  searchTasks(query: SearchTasksQuery): Promise<SearchResultDTO>;
  getTaskComments(query: GetTaskCommentsQuery): Promise<CommentDTO[]>;
  getTaskSubtasks(query: GetTaskSubtasksQuery): Promise<TaskDTO[]>;
}

// Task Event Publisher Port (Primary/Driving)
export interface ITaskEventPublisher {
  subscribeToTaskCreated(handler: EventHandler<TaskCreatedEvent>): void;
  subscribeToTaskAssigned(handler: EventHandler<TaskAssignedEvent>): void;
  subscribeToTaskCompleted(handler: EventHandler<TaskCompletedEvent>): void;
  subscribeToTaskStatusChanged(handler: EventHandler<TaskStatusChangedEvent>): void;
  subscribeToCommentAdded(handler: EventHandler<CommentAddedEvent>): void;
}
```

#### Secondary Ports (Driven)

```typescript
// Event Bus Port (Secondary/Driven)
export interface IEventBus {
  publish<T extends DomainEvent>(event: T): Promise<void>;
  subscribe<T extends DomainEvent>(
    eventType: string,
    handler: EventHandler<T>
  ): void;
}

// Cache Service Port (Secondary/Driven)
export interface ICacheService {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
  delete(key: string): Promise<void>;
  deletePattern(pattern: string): Promise<void>;
}

// Search Service Port (Secondary/Driven)
export interface ITaskSearchService {
  index(task: Task): Promise<void>;
  update(task: Task): Promise<void>;
  delete(taskId: TaskId): Promise<void>;
  search(params: SearchParams): Promise<SearchResult>;
  suggest(prefix: string, userId: UserId): Promise<string[]>;
}

// File Storage Port (Secondary/Driven)
export interface IFileStorageService {
  upload(file: File, metadata: FileMetadata): Promise<string>;
  download(fileId: string): Promise<File>;
  delete(fileId: string): Promise<void>;
  generatePresignedUrl(fileId: string, expirySeconds?: number): Promise<string>;
}

// Transaction Manager Port (Secondary/Driven)
export interface ITransactionManager {
  runInTransaction<T>(operation: () => Promise<T>): Promise<T>;
}
```

### 3.4 Adapters

#### Primary Adapters

```typescript
// REST Controller (Primary Adapter)
@Controller('api/tasks')
@UseGuards(AuthGuard)
export class TaskController {
  constructor(
    private readonly taskService: ITaskService,
    private readonly commandBus: ICommandBus,
    private readonly queryBus: IQueryBus
  ) {}

  @Post()
  @HttpCode(201)
  async createTask(
    @Body() createTaskDto: CreateTaskDTO,
    @CurrentUser() user: ICurrentUser
  ): Promise<TaskDTO> {
    const command = new CreateTaskCommand({
      ...createTaskDto,
      userId: new UserId(user.id)
    });

    return await this.commandBus.execute(command);
  }

  @Get(':id')
  async getTask(
    @Param('id') id: string,
    @CurrentUser() user: ICurrentUser
  ): Promise<TaskDTO> {
    const query = new GetTaskByIdQuery(
      new TaskId(id),
      new UserId(user.id)
    );

    return await this.queryBus.execute(query);
  }

  @Put(':id')
  async updateTask(
    @Param('id') id: string,
    @Body() updateTaskDto: UpdateTaskDTO,
    @CurrentUser() user: ICurrentUser
  ): Promise<TaskDTO> {
    const command = new UpdateTaskCommand({
      taskId: new TaskId(id),
      userId: new UserId(user.id),
      ...updateTaskDto
    });

    return await this.commandBus.execute(command);
  }

  @Delete(':id')
  @HttpCode(204)
  async deleteTask(
    @Param('id') id: string,
    @CurrentUser() user: ICurrentUser
  ): Promise<void> {
    const command = new DeleteTaskCommand(
      new TaskId(id),
      new UserId(user.id)
    );

    await this.commandBus.execute(command);
  }

  @Post(':id/complete')
  @HttpCode(200)
  async completeTask(
    @Param('id') id: string,
    @CurrentUser() user: ICurrentUser
  ): Promise<void> {
    const command = new CompleteTaskCommand(
      new TaskId(id),
      new UserId(user.id)
    );

    await this.commandBus.execute(command);
  }

  @Post(':id/assign')
  async assignTask(
    @Param('id') id: string,
    @Body('assigneeId') assigneeId: string,
    @CurrentUser() user: ICurrentUser
  ): Promise<void> {
    const command = new AssignTaskCommand(
      new TaskId(id),
      new UserId(assigneeId),
      new UserId(user.id)
    );

    await this.commandBus.execute(command);
  }

  @Get()
  async getUserTasks(
    @Query() filters: TaskFilterDTO,
    @CurrentUser() user: ICurrentUser
  ): Promise<PaginatedResultDTO<TaskDTO>> {
    const query = new GetUserTasksQuery({
      userId: new UserId(user.id),
      ...filters
    });

    const tasks = await this.queryBus.execute(query);

    return {
      items: tasks,
      total: tasks.length,
      page: filters.page || 1,
      pageSize: filters.pageSize || 20
    };
  }

  @Post(':id/comments')
  async addComment(
    @Param('id') id: string,
    @Body() addCommentDto: AddCommentDTO,
    @CurrentUser() user: ICurrentUser
  ): Promise<CommentDTO> {
    const command = new AddCommentCommand({
      taskId: new TaskId(id),
      userId: new UserId(user.id),
      content: addCommentDto.content,
      parentCommentId: addCommentDto.parentCommentId
        ? new CommentId(addCommentDto.parentCommentId)
        : undefined
    });

    return await this.commandBus.execute(command);
  }

  @Get(':id/comments')
  async getTaskComments(
    @Param('id') id: string,
    @CurrentUser() user: ICurrentUser
  ): Promise<CommentDTO[]> {
    const query = new GetTaskCommentsQuery(
      new TaskId(id),
      new UserId(user.id)
    );

    return await this.queryBus.execute(query);
  }

  @Post(':id/attachments')
  @UseInterceptors(FileInterceptor('file'))
  async uploadAttachment(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @CurrentUser() user: ICurrentUser
  ): Promise<AttachmentDTO> {
    const command = new AddAttachmentCommand({
      taskId: new TaskId(id),
      userId: new UserId(user.id),
      file: {
        buffer: file.buffer,
        originalName: file.originalname,
        mimeType: file.mimetype,
        size: file.size
      }
    });

    return await this.commandBus.execute(command);
  }
}

// GraphQL Resolver (Primary Adapter)
@Resolver(() => Task)
export class TaskResolver {
  constructor(
    private readonly commandBus: ICommandBus,
    private readonly queryBus: IQueryBus
  ) {}

  @Query(() => Task)
  async task(
    @Args('id') id: string,
    @CurrentUser() user: ICurrentUser
  ): Promise<TaskDTO> {
    const query = new GetTaskByIdQuery(
      new TaskId(id),
      new UserId(user.id)
    );

    return await this.queryBus.execute(query);
  }

  @Query(() => [Task])
  async tasks(
    @Args() args: GetTasksArgs,
    @CurrentUser() user: ICurrentUser
  ): Promise<TaskDTO[]> {
    const query = new GetUserTasksQuery({
      userId: new UserId(user.id),
      ...args
    });

    return await this.queryBus.execute(query);
  }

  @Mutation(() => Task)
  async createTask(
    @Args('input') input: CreateTaskInput,
    @CurrentUser() user: ICurrentUser
  ): Promise<TaskDTO> {
    const command = new CreateTaskCommand({
      ...input,
      userId: new UserId(user.id)
    });

    return await this.commandBus.execute(command);
  }

  @Mutation(() => Task)
  async updateTask(
    @Args('id') id: string,
    @Args('input') input: UpdateTaskInput,
    @CurrentUser() user: ICurrentUser
  ): Promise<TaskDTO> {
    const command = new UpdateTaskCommand({
      taskId: new TaskId(id),
      userId: new UserId(user.id),
      ...input
    });

    return await this.commandBus.execute(command);
  }

  @Mutation(() => Boolean)
  async completeTask(
    @Args('id') id: string,
    @CurrentUser() user: ICurrentUser
  ): Promise<boolean> {
    const command = new CompleteTaskCommand(
      new TaskId(id),
      new UserId(user.id)
    );

    await this.commandBus.execute(command);
    return true;
  }

  @ResolveField(() => [Comment])
  async comments(@Parent() task: TaskDTO): Promise<CommentDTO[]> {
    const query = new GetTaskCommentsQuery(
      new TaskId(task.id),
      null // Comments are public within task context
    );

    return await this.queryBus.execute(query);
  }

  @ResolveField(() => [Task])
  async subtasks(@Parent() task: TaskDTO): Promise<TaskDTO[]> {
    const query = new GetTaskSubtasksQuery(new TaskId(task.id));
    return await this.queryBus.execute(query);
  }
}

// WebSocket Handler (Primary Adapter)
@WebSocketGateway({
  namespace: '/tasks',
  cors: { origin: '*' }
})
export class TaskGateway {
  constructor(
    private readonly taskService: ITaskService,
    private readonly eventBus: IEventBus
  ) {
    this.subscribeToEvents();
  }

  @SubscribeMessage('subscribeToTask')
  async handleTaskSubscription(
    @MessageBody() taskId: string,
    @ConnectedSocket() client: Socket
  ): Promise<void> {
    client.join(`task:${taskId}`);
    client.emit('subscribed', { taskId });
  }

  @SubscribeMessage('unsubscribeFromTask')
  async handleTaskUnsubscription(
    @MessageBody() taskId: string,
    @ConnectedSocket() client: Socket
  ): Promise<void> {
    client.leave(`task:${taskId}`);
    client.emit('unsubscribed', { taskId });
  }

  private subscribeToEvents(): void {
    this.eventBus.subscribe(TaskStatusChangedEvent, async (event) => {
      this.server
        .to(`task:${event.taskId}`)
        .emit('taskStatusChanged', {
          taskId: event.taskId,
          oldStatus: event.oldStatus,
          newStatus: event.newStatus
        });
    });

    this.eventBus.subscribe(TaskAssignedEvent, async (event) => {
      this.server
        .to(`task:${event.taskId}`)
        .emit('taskAssigned', {
          taskId: event.taskId,
          assignedTo: event.assignedTo
        });
    });

    this.eventBus.subscribe(CommentAddedEvent, async (event) => {
      this.server
        .to(`task:${event.taskId}`)
        .emit('commentAdded', {
          taskId: event.taskId,
          commentId: event.commentId,
          authorId: event.authorId
        });
    });
  }
}
```

#### Secondary Adapters

```typescript
// PostgreSQL Repository Adapter (Secondary Adapter)
@Injectable()
export class PostgresTaskRepository implements ITaskRepository {
  constructor(
    @InjectRepository(TaskEntity)
    private readonly taskRepo: Repository<TaskEntity>,
    private readonly mapper: TaskMapper
  ) {}

  async save(task: Task): Promise<void> {
    const entity = this.mapper.toPersistence(task);
    await this.taskRepo.save(entity);
  }

  async findById(id: TaskId): Promise<Task | null> {
    const entity = await this.taskRepo.findOne({
      where: { id: id.value },
      relations: ['comments', 'attachments']
    });

    if (!entity) return null;

    return this.mapper.toDomain(entity);
  }

  async findByUserId(userId: UserId): Promise<Task[]> {
    const entities = await this.taskRepo.find({
      where: [
        { createdBy: userId.value },
        { assignedTo: userId.value }
      ],
      order: { createdAt: 'DESC' }
    });

    return entities.map(entity => this.mapper.toDomain(entity));
  }

  async findByProjectId(projectId: ProjectId): Promise<Task[]> {
    const entities = await this.taskRepo.find({
      where: { projectId: projectId.value },
      order: { priority: 'DESC', dueDate: 'ASC' }
    });

    return entities.map(entity => this.mapper.toDomain(entity));
  }

  async findByFilters(filters: TaskFilters): Promise<Task[]> {
    const queryBuilder = this.taskRepo.createQueryBuilder('task');

    if (filters.userId) {
      queryBuilder.andWhere(
        '(task.createdBy = :userId OR task.assignedTo = :userId)',
        { userId: filters.userId.value }
      );
    }

    if (filters.status) {
      queryBuilder.andWhere('task.status = :status', {
        status: filters.status
      });
    }

    if (filters.priority) {
      queryBuilder.andWhere('task.priority = :priority', {
        priority: filters.priority
      });
    }

    if (filters.projectId) {
      queryBuilder.andWhere('task.projectId = :projectId', {
        projectId: filters.projectId.value
      });
    }

    if (filters.dueDateRange) {
      queryBuilder.andWhere('task.dueDate BETWEEN :start AND :end', {
        start: filters.dueDateRange.start,
        end: filters.dueDateRange.end
      });
    }

    if (filters.tags && filters.tags.length > 0) {
      queryBuilder.andWhere('task.tags && :tags', {
        tags: filters.tags
      });
    }

    if (filters.search) {
      queryBuilder.andWhere(
        '(task.title ILIKE :search OR task.description ILIKE :search)',
        { search: `%${filters.search}%` }
      );
    }

    // Apply pagination
    if (filters.offset) {
      queryBuilder.skip(filters.offset);
    }

    if (filters.limit) {
      queryBuilder.take(filters.limit);
    }

    // Apply sorting
    queryBuilder.orderBy('task.priority', 'DESC');
    queryBuilder.addOrderBy('task.dueDate', 'ASC');

    const entities = await queryBuilder.getMany();

    return entities.map(entity => this.mapper.toDomain(entity));
  }

  async countActiveTasksByUserId(userId: UserId): Promise<number> {
    return await this.taskRepo.count({
      where: {
        createdBy: userId.value,
        status: Not(In(['COMPLETED', 'CANCELLED', 'ARCHIVED']))
      }
    });
  }

  async delete(id: TaskId): Promise<void> {
    await this.taskRepo.delete({ id: id.value });
  }

  async exists(id: TaskId): Promise<boolean> {
    const count = await this.taskRepo.count({
      where: { id: id.value }
    });
    return count > 0;
  }
}

// Redis Cache Adapter (Secondary Adapter)
@Injectable()
export class RedisCacheService implements ICacheService {
  private client: Redis;

  constructor(@Inject('REDIS_CLIENT') client: Redis) {
    this.client = client;
  }

  async get<T>(key: string): Promise<T | null> {
    const value = await this.client.get(key);
    if (!value) return null;

    try {
      return JSON.parse(value) as T;
    } catch {
      return value as T;
    }
  }

  async set<T>(key: string, value: T, ttlSeconds: number = 3600): Promise<void> {
    const serialized = typeof value === 'string'
      ? value
      : JSON.stringify(value);

    await this.client.setex(key, ttlSeconds, serialized);
  }

  async delete(key: string): Promise<void> {
    await this.client.del(key);
  }

  async deletePattern(pattern: string): Promise<void> {
    const keys = await this.client.keys(pattern);
    if (keys.length > 0) {
      await this.client.del(...keys);
    }
  }
}

// Event Bus Adapter (Secondary Adapter)
@Injectable()
export class InMemoryEventBus implements IEventBus {
  private handlers: Map<string, EventHandler<any>[]> = new Map();
  private eventStore: DomainEvent[] = [];

  async publish<T extends DomainEvent>(event: T): Promise<void> {
    // Store event for potential replay
    this.eventStore.push(event);

    // Get handlers for this event type
    const eventName = event.constructor.name;
    const handlers = this.handlers.get(eventName) || [];

    // Execute handlers asynchronously
    await Promise.all(
      handlers.map(handler =>
        this.executeHandler(handler, event)
      )
    );
  }

  subscribe<T extends DomainEvent>(
    eventType: string,
    handler: EventHandler<T>
  ): void {
    const handlers = this.handlers.get(eventType) || [];
    handlers.push(handler);
    this.handlers.set(eventType, handlers);
  }

  private async executeHandler<T extends DomainEvent>(
    handler: EventHandler<T>,
    event: T
  ): Promise<void> {
    try {
      await handler(event);
    } catch (error) {
      console.error(`Error handling event ${event.constructor.name}:`, error);
      // Could publish a failure event or retry
    }
  }
}

// File Storage Adapter (Secondary Adapter)
@Injectable()
export class S3FileStorageService implements IFileStorageService {
  private s3: AWS.S3;
  private bucketName: string;

  constructor(@Inject('AWS_CONFIG') config: AWSConfig) {
    this.s3 = new AWS.S3({
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
      region: config.region
    });
    this.bucketName = config.bucketName;
  }

  async upload(file: File, metadata: FileMetadata): Promise<string> {
    const fileId = uuidv4();
    const key = `${metadata.userId}/${metadata.taskId}/${fileId}`;

    const params = {
      Bucket: this.bucketName,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimeType,
      Metadata: {
        originalName: file.originalName,
        uploadedBy: metadata.userId,
        taskId: metadata.taskId
      }
    };

    await this.s3.putObject(params).promise();

    return fileId;
  }

  async download(fileId: string): Promise<File> {
    const params = {
      Bucket: this.bucketName,
      Key: fileId
    };

    const result = await this.s3.getObject(params).promise();

    return {
      buffer: result.Body as Buffer,
      mimeType: result.ContentType,
      originalName: result.Metadata?.originalName || 'unknown',
      size: result.ContentLength
    };
  }

  async delete(fileId: string): Promise<void> {
    const params = {
      Bucket: this.bucketName,
      Key: fileId
    };

    await this.s3.deleteObject(params).promise();
  }

  async generatePresignedUrl(
    fileId: string,
    expirySeconds: number = 3600
  ): Promise<string> {
    const params = {
      Bucket: this.bucketName,
      Key: fileId,
      Expires: expirySeconds
    };

    return await this.s3.getSignedUrlPromise('getObject', params);
  }
}
```

### 3.5 API Contracts

#### REST Endpoints

```yaml
openapi: 3.0.0
info:
  title: Task Management API
  version: 1.0.0

paths:
  /api/tasks:
    post:
      summary: Create a new task
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CreateTaskDTO'
      responses:
        201:
          description: Task created successfully
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/TaskDTO'

    get:
      summary: Get user tasks
      parameters:
        - name: status
          in: query
          schema:
            type: string
            enum: [PENDING, IN_PROGRESS, BLOCKED, COMPLETED, CANCELLED]
        - name: priority
          in: query
          schema:
            type: string
            enum: [URGENT, HIGH, MEDIUM, LOW, NONE]
        - name: projectId
          in: query
          schema:
            type: string
        - name: page
          in: query
          schema:
            type: integer
            default: 1
        - name: pageSize
          in: query
          schema:
            type: integer
            default: 20
      responses:
        200:
          description: List of tasks
          content:
            application/json:
              schema:
                type: object
                properties:
                  items:
                    type: array
                    items:
                      $ref: '#/components/schemas/TaskDTO'
                  total:
                    type: integer
                  page:
                    type: integer
                  pageSize:
                    type: integer

  /api/tasks/{id}:
    get:
      summary: Get task by ID
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      responses:
        200:
          description: Task details
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/TaskDTO'
        404:
          description: Task not found

    put:
      summary: Update task
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/UpdateTaskDTO'
      responses:
        200:
          description: Task updated successfully
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/TaskDTO'

    delete:
      summary: Delete task
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      responses:
        204:
          description: Task deleted successfully

  /api/tasks/{id}/complete:
    post:
      summary: Complete a task
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      responses:
        200:
          description: Task completed successfully

  /api/tasks/{id}/assign:
    post:
      summary: Assign task to user
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                assigneeId:
                  type: string
      responses:
        200:
          description: Task assigned successfully

  /api/tasks/{id}/comments:
    post:
      summary: Add comment to task
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                content:
                  type: string
                parentCommentId:
                  type: string
      responses:
        201:
          description: Comment added successfully
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/CommentDTO'

    get:
      summary: Get task comments
      parameters:
        - name: id
          in: path
          required: true
          schema:
            type: string
      responses:
        200:
          description: List of comments
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/CommentDTO'

components:
  schemas:
    TaskDTO:
      type: object
      properties:
        id:
          type: string
        title:
          type: string
        description:
          type: string
        status:
          type: string
        priority:
          type: string
        dueDate:
          type: string
          format: date-time
        completedAt:
          type: string
          format: date-time
        estimatedDuration:
          type: integer
        actualDuration:
          type: integer
        createdAt:
          type: string
          format: date-time
        updatedAt:
          type: string
          format: date-time
        createdBy:
          $ref: '#/components/schemas/UserSummaryDTO'
        assignedTo:
          $ref: '#/components/schemas/UserSummaryDTO'
        project:
          $ref: '#/components/schemas/ProjectSummaryDTO'
        tags:
          type: array
          items:
            $ref: '#/components/schemas/TagDTO'
        attachments:
          type: array
          items:
            $ref: '#/components/schemas/AttachmentDTO'
        commentCount:
          type: integer
        subtaskCount:
          type: integer
        completedSubtaskCount:
          type: integer
        progress:
          type: number
```

#### Events Published

```typescript
// Task Management Events Published
export const TaskManagementEvents = {
  // Task Lifecycle Events
  TASK_CREATED: {
    name: 'task.created',
    payload: {
      taskId: 'string',
      title: 'string',
      createdBy: 'string',
      projectId: 'string?',
      occurredAt: 'Date'
    }
  },

  TASK_UPDATED: {
    name: 'task.updated',
    payload: {
      taskId: 'string',
      changes: 'object',
      updatedBy: 'string',
      occurredAt: 'Date'
    }
  },

  TASK_DELETED: {
    name: 'task.deleted',
    payload: {
      taskId: 'string',
      deletedBy: 'string',
      occurredAt: 'Date'
    }
  },

  TASK_STATUS_CHANGED: {
    name: 'task.status.changed',
    payload: {
      taskId: 'string',
      oldStatus: 'string',
      newStatus: 'string',
      changedBy: 'string',
      occurredAt: 'Date'
    }
  },

  TASK_COMPLETED: {
    name: 'task.completed',
    payload: {
      taskId: 'string',
      completedBy: 'string',
      completedAt: 'Date',
      actualDuration: 'number?',
      occurredAt: 'Date'
    }
  },

  TASK_REOPENED: {
    name: 'task.reopened',
    payload: {
      taskId: 'string',
      reopenedBy: 'string',
      reason: 'string?',
      occurredAt: 'Date'
    }
  },

  // Assignment Events
  TASK_ASSIGNED: {
    name: 'task.assigned',
    payload: {
      taskId: 'string',
      assignedTo: 'string',
      assignedBy: 'string',
      occurredAt: 'Date'
    }
  },

  TASK_UNASSIGNED: {
    name: 'task.unassigned',
    payload: {
      taskId: 'string',
      unassignedFrom: 'string',
      unassignedBy: 'string',
      occurredAt: 'Date'
    }
  },

  // Priority Events
  TASK_PRIORITY_CHANGED: {
    name: 'task.priority.changed',
    payload: {
      taskId: 'string',
      oldPriority: 'string',
      newPriority: 'string',
      changedBy: 'string',
      occurredAt: 'Date'
    }
  },

  // Collaboration Events
  COMMENT_ADDED: {
    name: 'task.comment.added',
    payload: {
      commentId: 'string',
      taskId: 'string',
      authorId: 'string',
      content: 'string',
      mentions: 'string[]',
      occurredAt: 'Date'
    }
  },

  USERS_MENTIONED: {
    name: 'task.users.mentioned',
    payload: {
      taskId: 'string',
      commentId: 'string',
      mentionedUserIds: 'string[]',
      mentionedBy: 'string',
      occurredAt: 'Date'
    }
  },

  // Attachment Events
  ATTACHMENT_ADDED: {
    name: 'task.attachment.added',
    payload: {
      taskId: 'string',
      attachmentId: 'string',
      fileName: 'string',
      fileSize: 'number',
      uploadedBy: 'string',
      occurredAt: 'Date'
    }
  },

  // Due Date Events
  TASK_DUE_DATE_APPROACHING: {
    name: 'task.duedate.approaching',
    payload: {
      taskId: 'string',
      dueDate: 'Date',
      hoursRemaining: 'number',
      assignedTo: 'string?',
      occurredAt: 'Date'
    }
  },

  TASK_OVERDUE: {
    name: 'task.overdue',
    payload: {
      taskId: 'string',
      dueDate: 'Date',
      hoursOverdue: 'number',
      assignedTo: 'string?',
      occurredAt: 'Date'
    }
  },

  // Subtask Events
  SUBTASK_ADDED: {
    name: 'task.subtask.added',
    payload: {
      parentTaskId: 'string',
      subtaskId: 'string',
      addedBy: 'string',
      occurredAt: 'Date'
    }
  },

  // Recurrence Events
  RECURRING_TASK_CREATED: {
    name: 'task.recurring.created',
    payload: {
      originalTaskId: 'string',
      newTaskId: 'string',
      occurrenceDate: 'Date',
      occurredAt: 'Date'
    }
  }
};
```

#### Events Consumed

```typescript
// Events Consumed from Other Contexts
export const ConsumedEvents = {
  // From User Management
  USER_DELETED: {
    source: 'user-management',
    name: 'user.deleted',
    handler: 'handleUserDeleted',
    action: 'Reassign or archive user tasks'
  },

  USER_SUBSCRIPTION_CHANGED: {
    source: 'user-management',
    name: 'user.subscription.changed',
    handler: 'handleSubscriptionChanged',
    action: 'Update task limits and features'
  },

  // From Collaboration
  PROJECT_DELETED: {
    source: 'collaboration',
    name: 'project.deleted',
    handler: 'handleProjectDeleted',
    action: 'Update or reassign project tasks'
  },

  PROJECT_MEMBER_REMOVED: {
    source: 'collaboration',
    name: 'project.member.removed',
    handler: 'handleProjectMemberRemoved',
    action: 'Unassign tasks from removed member'
  },

  TEAM_MEMBER_REMOVED: {
    source: 'collaboration',
    name: 'team.member.removed',
    handler: 'handleTeamMemberRemoved',
    action: 'Update task assignments'
  }
};
```

### 3.6 Persistence Design

#### Database Schema

```sql
-- Task Management Schema
CREATE SCHEMA task_management;

-- Tasks Table
CREATE TABLE task_management.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING',
    priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    due_date TIMESTAMP,
    completed_at TIMESTAMP,
    estimated_duration INTEGER,
    actual_duration INTEGER,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_by UUID NOT NULL,
    assigned_to UUID,
    project_id UUID,
    parent_task_id UUID,
    tags JSONB DEFAULT '[]',
    attachments JSONB DEFAULT '[]',
    recurrence_rule JSONB,
    dependencies UUID[] DEFAULT '{}',
    custom_fields JSONB DEFAULT '{}',
    version INTEGER NOT NULL DEFAULT 0,

    -- Indexes
    CONSTRAINT fk_parent_task FOREIGN KEY (parent_task_id)
        REFERENCES task_management.tasks(id) ON DELETE CASCADE,
    CONSTRAINT chk_status CHECK (status IN (
        'PENDING', 'IN_PROGRESS', 'BLOCKED',
        'COMPLETED', 'CANCELLED', 'ARCHIVED'
    )),
    CONSTRAINT chk_priority CHECK (priority IN (
        'URGENT', 'HIGH', 'MEDIUM', 'LOW', 'NONE'
    ))
);

-- Indexes for Tasks
CREATE INDEX idx_tasks_created_by ON task_management.tasks(created_by);
CREATE INDEX idx_tasks_assigned_to ON task_management.tasks(assigned_to);
CREATE INDEX idx_tasks_project_id ON task_management.tasks(project_id);
CREATE INDEX idx_tasks_status ON task_management.tasks(status);
CREATE INDEX idx_tasks_priority ON task_management.tasks(priority);
CREATE INDEX idx_tasks_due_date ON task_management.tasks(due_date);
CREATE INDEX idx_tasks_parent_task ON task_management.tasks(parent_task_id);
CREATE INDEX idx_tasks_created_at ON task_management.tasks(created_at);
CREATE INDEX idx_tasks_tags ON task_management.tasks USING GIN (tags);
CREATE INDEX idx_tasks_search ON task_management.tasks
    USING GIN (to_tsvector('english', title || ' ' || COALESCE(description, '')));

-- Comments Table
CREATE TABLE task_management.comments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content TEXT NOT NULL,
    author_id UUID NOT NULL,
    task_id UUID NOT NULL,
    parent_comment_id UUID,
    mentions UUID[] DEFAULT '{}',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    is_edited BOOLEAN DEFAULT FALSE,

    CONSTRAINT fk_task FOREIGN KEY (task_id)
        REFERENCES task_management.tasks(id) ON DELETE CASCADE,
    CONSTRAINT fk_parent_comment FOREIGN KEY (parent_comment_id)
        REFERENCES task_management.comments(id) ON DELETE CASCADE
);

-- Indexes for Comments
CREATE INDEX idx_comments_task_id ON task_management.comments(task_id);
CREATE INDEX idx_comments_author_id ON task_management.comments(author_id);
CREATE INDEX idx_comments_created_at ON task_management.comments(created_at);
CREATE INDEX idx_comments_mentions ON task_management.comments USING GIN (mentions);

-- Task History Table (for audit)
CREATE TABLE task_management.task_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id UUID NOT NULL,
    changed_by UUID NOT NULL,
    changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    change_type VARCHAR(50) NOT NULL,
    old_values JSONB,
    new_values JSONB,

    CONSTRAINT fk_task_history FOREIGN KEY (task_id)
        REFERENCES task_management.tasks(id) ON DELETE CASCADE
);

CREATE INDEX idx_task_history_task_id ON task_management.task_history(task_id);
CREATE INDEX idx_task_history_changed_at ON task_management.task_history(changed_at);

-- Partitioning for high-volume tables
CREATE TABLE task_management.tasks_2024_01 PARTITION OF task_management.tasks
    FOR VALUES FROM ('2024-01-01') TO ('2024-02-01');

CREATE TABLE task_management.tasks_2024_02 PARTITION OF task_management.tasks
    FOR VALUES FROM ('2024-02-01') TO ('2024-03-01');
-- Continue for each month...

-- Functions and Triggers
CREATE OR REPLACE FUNCTION task_management.update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    NEW.version = OLD.version + 1;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_tasks_updated_at
    BEFORE UPDATE ON task_management.tasks
    FOR EACH ROW
    EXECUTE FUNCTION task_management.update_updated_at();

-- Function to validate task dependencies
CREATE OR REPLACE FUNCTION task_management.validate_dependencies()
RETURNS TRIGGER AS $$
DECLARE
    dependency_id UUID;
    has_cycle BOOLEAN;
BEGIN
    -- Check for circular dependencies
    FOREACH dependency_id IN ARRAY NEW.dependencies
    LOOP
        -- Recursive check for cycles
        WITH RECURSIVE dep_chain AS (
            SELECT id, dependencies
            FROM task_management.tasks
            WHERE id = dependency_id

            UNION ALL

            SELECT t.id, t.dependencies
            FROM task_management.tasks t
            JOIN dep_chain dc ON t.id = ANY(dc.dependencies)
        )
        SELECT EXISTS(
            SELECT 1 FROM dep_chain WHERE NEW.id = ANY(dependencies)
        ) INTO has_cycle;

        IF has_cycle THEN
            RAISE EXCEPTION 'Circular dependency detected';
        END IF;
    END LOOP;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER validate_task_dependencies
    BEFORE INSERT OR UPDATE ON task_management.tasks
    FOR EACH ROW
    WHEN (NEW.dependencies IS NOT NULL AND array_length(NEW.dependencies, 1) > 0)
    EXECUTE FUNCTION task_management.validate_dependencies();

-- Materialized view for task statistics
CREATE MATERIALIZED VIEW task_management.user_task_stats AS
SELECT
    created_by as user_id,
    COUNT(*) as total_tasks,
    COUNT(*) FILTER (WHERE status = 'COMPLETED') as completed_tasks,
    COUNT(*) FILTER (WHERE status IN ('PENDING', 'IN_PROGRESS')) as active_tasks,
    COUNT(*) FILTER (WHERE status = 'BLOCKED') as blocked_tasks,
    AVG(EXTRACT(EPOCH FROM (completed_at - created_at))/3600)::INTEGER as avg_completion_hours,
    MAX(created_at) as last_task_created,
    MAX(completed_at) as last_task_completed
FROM task_management.tasks
GROUP BY created_by;

CREATE INDEX idx_user_task_stats_user_id ON task_management.user_task_stats(user_id);

-- Refresh materialized view periodically
CREATE OR REPLACE FUNCTION task_management.refresh_user_stats()
RETURNS void AS $$
BEGIN
    REFRESH MATERIALIZED VIEW CONCURRENTLY task_management.user_task_stats;
END;
$$ LANGUAGE plpgsql;
```

#### Repository Implementations

```typescript
// Task Mapper
@Injectable()
export class TaskMapper {
  toPersistence(task: Task): TaskEntity {
    return {
      id: task.getId().value,
      title: task.getTitle(),
      description: task.getDescription(),
      status: task.getStatus(),
      priority: task.getPriority().toString(),
      dueDate: task.getDueDate(),
      completedAt: task.getCompletedAt(),
      estimatedDuration: task.getEstimatedDuration()?.toMinutes(),
      actualDuration: task.getActualDuration()?.toMinutes(),
      createdAt: task.getCreatedAt(),
      updatedAt: task.getUpdatedAt(),
      createdBy: task.getCreatedBy().value,
      assignedTo: task.getAssignedTo()?.value,
      projectId: task.getProjectId()?.value,
      parentTaskId: task.getParentTaskId()?.value,
      tags: task.getTags().map(tag => ({
        name: tag.getName(),
        color: tag.getColor()
      })),
      attachments: task.getAttachments().map(att => ({
        fileId: att.getFileId(),
        fileName: att.getFileName(),
        fileSize: att.getFileSize(),
        mimeType: att.getMimeType(),
        uploadedAt: att.getUploadedAt(),
        uploadedBy: att.getUploadedBy().value
      })),
      recurrenceRule: task.getRecurrenceRule() ? {
        pattern: task.getRecurrenceRule().getPattern(),
        interval: task.getRecurrenceRule().getInterval(),
        // ... other recurrence fields
      } : null,
      dependencies: task.getDependencies().map(id => id.value),
      customFields: Object.fromEntries(task.getCustomFields()),
      version: task.getVersion()
    };
  }

  toDomain(entity: TaskEntity): Task {
    return Task.reconstitute({
      id: new TaskId(entity.id),
      title: entity.title,
      description: entity.description,
      status: entity.status as TaskStatus,
      priority: Priority.fromString(entity.priority),
      dueDate: entity.dueDate,
      completedAt: entity.completedAt,
      estimatedDuration: entity.estimatedDuration
        ? Duration.fromMinutes(entity.estimatedDuration)
        : undefined,
      actualDuration: entity.actualDuration
        ? Duration.fromMinutes(entity.actualDuration)
        : undefined,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
      createdBy: new UserId(entity.createdBy),
      assignedTo: entity.assignedTo ? new UserId(entity.assignedTo) : undefined,
      projectId: entity.projectId ? new ProjectId(entity.projectId) : undefined,
      parentTaskId: entity.parentTaskId ? new TaskId(entity.parentTaskId) : undefined,
      tags: new Set(entity.tags.map(t => new Tag(t.name, t.color))),
      attachments: entity.attachments.map(a => new Attachment(
        a.fileId,
        a.fileName,
        a.fileSize,
        a.mimeType,
        a.uploadedAt,
        new UserId(a.uploadedBy)
      )),
      recurrenceRule: entity.recurrenceRule
        ? new RecurrenceRule(
            entity.recurrenceRule.pattern,
            entity.recurrenceRule.interval,
            // ... other fields
          )
        : undefined,
      dependencies: new Set(entity.dependencies.map(id => new TaskId(id))),
      customFields: new Map(Object.entries(entity.customFields)),
      version: entity.version
    });
  }

  toDTO(task: Task): TaskDTO {
    return {
      id: task.getId().value,
      title: task.getTitle(),
      description: task.getDescription(),
      status: task.getStatus(),
      priority: task.getPriority().toString(),
      dueDate: task.getDueDate()?.toISOString(),
      completedAt: task.getCompletedAt()?.toISOString(),
      estimatedDuration: task.getEstimatedDuration()?.toMinutes(),
      actualDuration: task.getActualDuration()?.toMinutes(),
      createdAt: task.getCreatedAt().toISOString(),
      updatedAt: task.getUpdatedAt().toISOString(),
      createdBy: {
        id: task.getCreatedBy().value,
        // Other user fields would be populated from user service
      },
      assignedTo: task.getAssignedTo() ? {
        id: task.getAssignedTo().value,
        // Other user fields would be populated from user service
      } : undefined,
      project: task.getProjectId() ? {
        id: task.getProjectId().value,
        // Other project fields would be populated from collaboration service
      } : undefined,
      parentTaskId: task.getParentTaskId()?.value,
      tags: Array.from(task.getTags()).map(tag => ({
        name: tag.getName(),
        color: tag.getColor()
      })),
      attachments: task.getAttachments().map(att => ({
        fileId: att.getFileId(),
        fileName: att.getFileName(),
        fileSize: att.getFileSize(),
        mimeType: att.getMimeType(),
        uploadedAt: att.getUploadedAt().toISOString(),
        uploadedBy: {
          id: att.getUploadedBy().value
        },
        downloadUrl: `/api/tasks/attachments/${att.getFileId()}`
      })),
      recurrenceRule: task.getRecurrenceRule() ? {
        pattern: task.getRecurrenceRule().getPattern(),
        interval: task.getRecurrenceRule().getInterval(),
        // ... other fields
      } : undefined,
      commentCount: 0, // Would be populated from comment repository
      subtaskCount: 0, // Would be populated from task repository
      completedSubtaskCount: 0, // Would be populated from task repository
      progress: task.calculateProgress()
    };
  }
}
```

### 3.7 Integration Points

#### External Dependencies

```typescript
// User Management Service Client
@Injectable()
export class UserManagementClient {
  constructor(
    private readonly httpClient: HttpService,
    private readonly cacheService: ICacheService,
    private readonly circuitBreaker: CircuitBreaker
  ) {}

  async getUser(userId: UserId): Promise<UserDTO | null> {
    const cacheKey = `user:${userId.value}`;

    // Check cache
    const cached = await this.cacheService.get<UserDTO>(cacheKey);
    if (cached) return cached;

    // Call user service with circuit breaker
    return await this.circuitBreaker.execute(async () => {
      const response = await this.httpClient.get(
        `/internal/users/${userId.value}`
      );

      const user = response.data;

      // Cache for 5 minutes
      await this.cacheService.set(cacheKey, user, 300);

      return user;
    });
  }

  async getUserSubscription(userId: UserId): Promise<SubscriptionDTO> {
    return await this.circuitBreaker.execute(async () => {
      const response = await this.httpClient.get(
        `/internal/users/${userId.value}/subscription`
      );
      return response.data;
    });
  }

  async validateUserPermission(
    userId: UserId,
    resource: string,
    action: string
  ): Promise<boolean> {
    return await this.circuitBreaker.execute(async () => {
      const response = await this.httpClient.post(
        '/internal/users/validate-permission',
        { userId: userId.value, resource, action }
      );
      return response.data.allowed;
    });
  }
}

// Collaboration Service Client
@Injectable()
export class CollaborationClient {
  constructor(
    private readonly httpClient: HttpService,
    private readonly cacheService: ICacheService,
    private readonly eventBus: IEventBus
  ) {}

  async getProject(projectId: ProjectId): Promise<ProjectDTO | null> {
    const cacheKey = `project:${projectId.value}`;

    const cached = await this.cacheService.get<ProjectDTO>(cacheKey);
    if (cached) return cached;

    try {
      const response = await this.httpClient.get(
        `/internal/projects/${projectId.value}`
      );

      const project = response.data;

      // Cache for 10 minutes
      await this.cacheService.set(cacheKey, project, 600);

      return project;
    } catch (error) {
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }

  async validateProjectMembership(
    userId: UserId,
    projectId: ProjectId
  ): Promise<boolean> {
    try {
      const response = await this.httpClient.post(
        '/internal/projects/validate-membership',
        { userId: userId.value, projectId: projectId.value }
      );
      return response.data.isMember;
    } catch (error) {
      // Default to false if service is unavailable
      return false;
    }
  }

  async getTeamMembers(teamId: string): Promise<TeamMemberDTO[]> {
    const response = await this.httpClient.get(
      `/internal/teams/${teamId}/members`
    );
    return response.data;
  }
}
```

#### Anti-Corruption Layers

```typescript
// Anti-Corruption Layer for External Calendar Integration
@Injectable()
export class CalendarIntegrationACL {
  constructor(
    private readonly googleCalendarClient: GoogleCalendarClient,
    private readonly outlookCalendarClient: OutlookCalendarClient,
    private readonly taskRepository: ITaskRepository
  ) {}

  async syncTaskToCalendar(
    task: Task,
    calendarType: 'google' | 'outlook',
    credentials: OAuthCredentials
  ): Promise<void> {
    const calendarEvent = this.translateToCalendarEvent(task);

    switch (calendarType) {
      case 'google':
        await this.googleCalendarClient.createEvent(calendarEvent, credentials);
        break;
      case 'outlook':
        await this.outlookCalendarClient.createEvent(calendarEvent, credentials);
        break;
    }
  }

  async importFromCalendar(
    calendarType: 'google' | 'outlook',
    credentials: OAuthCredentials,
    userId: UserId
  ): Promise<Task[]> {
    let externalEvents: any[];

    switch (calendarType) {
      case 'google':
        externalEvents = await this.googleCalendarClient.getEvents(credentials);
        break;
      case 'outlook':
        externalEvents = await this.outlookCalendarClient.getEvents(credentials);
        break;
    }

    return externalEvents.map(event =>
      this.translateFromCalendarEvent(event, userId)
    );
  }

  private translateToCalendarEvent(task: Task): CalendarEvent {
    return {
      id: task.getId().value,
      title: task.getTitle(),
      description: task.getDescription(),
      startTime: task.getDueDate() || new Date(),
      endTime: this.calculateEndTime(task),
      reminders: this.getReminders(task),
      attendees: task.getAssignedTo() ? [task.getAssignedTo().value] : []
    };
  }

  private translateFromCalendarEvent(
    event: any,
    userId: UserId
  ): Task {
    return new Task({
      title: event.summary || 'Imported Event',
      description: event.description || '',
      dueDate: new Date(event.start.dateTime || event.start.date),
      createdBy: userId,
      priority: this.inferPriority(event),
      tags: new Set([new Tag('calendar-import', '#0000FF')])
    });
  }

  private calculateEndTime(task: Task): Date {
    const start = task.getDueDate() || new Date();
    const duration = task.getEstimatedDuration()?.toMinutes() || 60;
    return new Date(start.getTime() + duration * 60 * 1000);
  }

  private getReminders(task: Task): number[] {
    // Return reminder times in minutes before event
    if (task.getPriority().toString() === 'URGENT') {
      return [15, 60, 1440]; // 15 min, 1 hour, 1 day
    }
    return [60]; // 1 hour default
  }

  private inferPriority(event: any): Priority {
    const title = (event.summary || '').toLowerCase();
    if (title.includes('urgent') || title.includes('asap')) {
      return Priority.fromString('URGENT');
    }
    if (title.includes('important')) {
      return Priority.fromString('HIGH');
    }
    return Priority.fromString('MEDIUM');
  }
}
```

### 3.8 Recommended Folder Structure

```
task-management/
├── src/
│   ├── domain/
│   │   ├── entities/
│   │   │   ├── task.entity.ts
│   │   │   ├── comment.entity.ts
│   │   │   └── index.ts
│   │   ├── value-objects/
│   │   │   ├── task-id.vo.ts
│   │   │   ├── priority.vo.ts
│   │   │   ├── tag.vo.ts
│   │   │   ├── attachment.vo.ts
│   │   │   ├── recurrence-rule.vo.ts
│   │   │   └── index.ts
│   │   ├── aggregates/
│   │   │   ├── task.aggregate.ts
│   │   │   └── index.ts
│   │   ├── events/
│   │   │   ├── task-created.event.ts
│   │   │   ├── task-completed.event.ts
│   │   │   ├── task-assigned.event.ts
│   │   │   └── index.ts
│   │   ├── services/
│   │   │   ├── task-prioritization.service.ts
│   │   │   ├── task-recurrence.service.ts
│   │   │   └── index.ts
│   │   ├── repositories/
│   │   │   ├── task.repository.interface.ts
│   │   │   ├── comment.repository.interface.ts
│   │   │   └── index.ts
│   │   └── exceptions/
│   │       ├── domain.exception.ts
│   │       └── index.ts
│   │
│   ├── application/
│   │   ├── use-cases/
│   │   │   ├── create-task/
│   │   │   │   ├── create-task.use-case.ts
│   │   │   │   ├── create-task.command.ts
│   │   │   │   └── create-task.handler.ts
│   │   │   ├── update-task/
│   │   │   ├── complete-task/
│   │   │   ├── assign-task/
│   │   │   ├── add-comment/
│   │   │   └── index.ts
│   │   ├── queries/
│   │   │   ├── get-task-by-id/
│   │   │   │   ├── get-task-by-id.query.ts
│   │   │   │   └── get-task-by-id.handler.ts
│   │   │   ├── get-user-tasks/
│   │   │   ├── search-tasks/
│   │   │   └── index.ts
│   │   ├── dto/
│   │   │   ├── task.dto.ts
│   │   │   ├── create-task.dto.ts
│   │   │   ├── update-task.dto.ts
│   │   │   ├── comment.dto.ts
│   │   │   └── index.ts
│   │   ├── mappers/
│   │   │   ├── task.mapper.ts
│   │   │   ├── comment.mapper.ts
│   │   │   └── index.ts
│   │   ├── ports/
│   │   │   ├── task.service.port.ts
│   │   │   ├── event-bus.port.ts
│   │   │   ├── cache.service.port.ts
│   │   │   └── index.ts
│   │   └── services/
│   │       ├── task.application.service.ts
│   │       └── index.ts
│   │
│   ├── infrastructure/
│   │   ├── adapters/
│   │   │   ├── primary/
│   │   │   │   ├── rest/
│   │   │   │   │   ├── task.controller.ts
│   │   │   │   │   ├── task.routes.ts
│   │   │   │   │   └── validators/
│   │   │   │   ├── graphql/
│   │   │   │   │   ├── task.resolver.ts
│   │   │   │   │   ├── task.schema.graphql
│   │   │   │   │   └── scalars/
│   │   │   │   └── websocket/
│   │   │   │       ├── task.gateway.ts
│   │   │   │       └── task.events.ts
│   │   │   └── secondary/
│   │   │       ├── persistence/
│   │   │       │   ├── postgres/
│   │   │       │   │   ├── repositories/
│   │   │       │   │   │   ├── postgres-task.repository.ts
│   │   │       │   │   │   └── postgres-comment.repository.ts
│   │   │       │   │   ├── entities/
│   │   │       │   │   │   ├── task.entity.ts
│   │   │       │   │   │   └── comment.entity.ts
│   │   │       │   │   └── migrations/
│   │   │       │   └── redis/
│   │   │       │       └── redis-cache.service.ts
│   │   │       ├── messaging/
│   │   │       │   ├── in-memory-event-bus.ts
│   │   │       │   └── redis-event-bus.ts
│   │   │       ├── storage/
│   │   │       │   └── s3-file-storage.service.ts
│   │   │       └── external/
│   │   │           ├── user-management.client.ts
│   │   │           └── collaboration.client.ts
│   │   ├── config/
│   │   │   ├── database.config.ts
│   │   │   ├── cache.config.ts
│   │   │   └── app.config.ts
│   │   └── acl/
│   │       ├── calendar-integration.acl.ts
│   │       └── email-integration.acl.ts
│   │
│   └── shared/
│       ├── domain/
│       │   ├── aggregate-root.ts
│       │   ├── domain-event.ts
│       │   ├── entity.ts
│       │   └── value-object.ts
│       ├── application/
│       │   ├── command-bus.ts
│       │   ├── query-bus.ts
│       │   └── event-handler.ts
│       └── infrastructure/
│           ├── circuit-breaker.ts
│           └── transaction-manager.ts
│
├── test/
│   ├── unit/
│   │   ├── domain/
│   │   ├── application/
│   │   └── infrastructure/
│   ├── integration/
│   │   ├── api/
│   │   ├── database/
│   │   └── messaging/
│   └── e2e/
│       ├── task-lifecycle.e2e-spec.ts
│       └── task-collaboration.e2e-spec.ts
│
├── scripts/
│   ├── migrations/
│   └── seeds/
│
└── task-management.module.ts
```

## 4. Cross-Cutting Concerns

### Logging Strategy

```typescript
// Structured Logging
@Injectable()
export class LoggerService {
  private logger: winston.Logger;

  constructor() {
    this.logger = winston.createLogger({
      format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
      defaultMeta: {
        service: 'task-management',
        environment: process.env.NODE_ENV
      },
      transports: [
        new winston.transports.Console({
          format: winston.format.simple()
        }),
        new winston.transports.File({
          filename: 'error.log',
          level: 'error'
        }),
        new winston.transports.File({
          filename: 'combined.log'
        })
      ]
    });
  }

  logDomainEvent(event: DomainEvent): void {
    this.logger.info('Domain Event', {
      eventType: event.constructor.name,
      eventData: event,
      timestamp: event.occurredAt,
      correlationId: event.correlationId
    });
  }

  logCommand(command: any, result: any, duration: number): void {
    this.logger.info('Command Executed', {
      commandType: command.constructor.name,
      commandData: command,
      result: result ? 'success' : 'failure',
      duration,
      userId: command.userId
    });
  }

  logError(error: Error, context?: any): void {
    this.logger.error('Application Error', {
      error: {
        message: error.message,
        stack: error.stack,
        name: error.name
      },
      context
    });
  }
}
```

### Error Handling

```typescript
// Global Error Handler
@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: LoggerService) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    let status = 500;
    let message = 'Internal server error';
    let code = 'INTERNAL_ERROR';

    if (exception instanceof DomainException) {
      status = 400;
      message = exception.message;
      code = 'DOMAIN_ERROR';
    } else if (exception instanceof ApplicationException) {
      status = 400;
      message = exception.message;
      code = 'APPLICATION_ERROR';
    } else if (exception instanceof NotFoundException) {
      status = 404;
      message = exception.message;
      code = 'NOT_FOUND';
    } else if (exception instanceof ForbiddenException) {
      status = 403;
      message = exception.message;
      code = 'FORBIDDEN';
    } else if (exception instanceof ValidationException) {
      status = 422;
      message = exception.message;
      code = 'VALIDATION_ERROR';
    }

    this.logger.logError(exception as Error, {
      request: {
        method: request.method,
        url: request.url,
        body: request.body,
        user: request.user
      }
    });

    response.status(status).json({
      statusCode: status,
      code,
      message,
      timestamp: new Date().toISOString(),
      path: request.url,
      correlationId: request.correlationId
    });
  }
}
```

### Transaction Management

```typescript
// Transaction Manager Implementation
@Injectable()
export class TypeORMTransactionManager implements ITransactionManager {
  constructor(private readonly dataSource: DataSource) {}

  async runInTransaction<T>(
    operation: (entityManager: EntityManager) => Promise<T>
  ): Promise<T> {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const result = await operation(queryRunner.manager);
      await queryRunner.commitTransaction();
      return result;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
```

## 5. Technology Recommendations

### NestJS Module Structure

```typescript
// Task Management Module
@Module({
  imports: [
    TypeOrmModule.forFeature([TaskEntity, CommentEntity]),
    CacheModule.register({
      store: redisStore,
      host: process.env.REDIS_HOST,
      port: process.env.REDIS_PORT
    }),
    HttpModule,
    EventEmitterModule.forRoot()
  ],
  controllers: [
    TaskController,
    CommentController
  ],
  providers: [
    // Use Cases
    CreateTaskUseCase,
    UpdateTaskUseCase,
    CompleteTaskUseCase,
    AssignTaskUseCase,
    AddCommentUseCase,

    // Command Handlers
    CreateTaskCommandHandler,
    UpdateTaskCommandHandler,
    CompleteTaskCommandHandler,

    // Query Handlers
    GetTaskByIdQueryHandler,
    GetUserTasksQueryHandler,
    SearchTasksQueryHandler,

    // Domain Services
    TaskPrioritizationService,
    TaskRecurrenceService,

    // Infrastructure
    {
      provide: 'ITaskRepository',
      useClass: PostgresTaskRepository
    },
    {
      provide: 'ICommentRepository',
      useClass: PostgresCommentRepository
    },
    {
      provide: 'IEventBus',
      useClass: InMemoryEventBus
    },
    {
      provide: 'ICacheService',
      useClass: RedisCacheService
    },
    {
      provide: 'IFileStorageService',
      useClass: S3FileStorageService
    },

    // External Clients
    UserManagementClient,
    CollaborationClient,

    // ACLs
    CalendarIntegrationACL,

    // Mappers
    TaskMapper,
    CommentMapper
  ],
  exports: [
    'ITaskRepository',
    'IEventBus',
    TaskPrioritizationService
  ]
})
export class TaskManagementModule {}
```

### Dependency Injection Configuration

```typescript
// DI Container Configuration
export const TaskManagementProviders = [
  // Repository Bindings
  {
    provide: TASK_REPOSITORY_TOKEN,
    useFactory: (dataSource: DataSource, mapper: TaskMapper) => {
      return new PostgresTaskRepository(
        dataSource.getRepository(TaskEntity),
        mapper
      );
    },
    inject: [DataSource, TaskMapper]
  },

  // Use Case Bindings with Dependencies
  {
    provide: CreateTaskUseCase,
    useFactory: (
      taskRepo: ITaskRepository,
      userClient: UserManagementClient,
      projectClient: CollaborationClient,
      priorityService: TaskPrioritizationService,
      eventBus: IEventBus
    ) => {
      return new CreateTaskUseCase(
        taskRepo,
        userClient,
        projectClient,
        priorityService,
        eventBus
      );
    },
    inject: [
      TASK_REPOSITORY_TOKEN,
      UserManagementClient,
      CollaborationClient,
      TaskPrioritizationService,
      EVENT_BUS_TOKEN
    ]
  },

  // Circuit Breaker Configuration
  {
    provide: 'CircuitBreaker',
    useFactory: () => {
      return new CircuitBreaker({
        threshold: 5,
        timeout: 30000,
        resetTimeout: 60000
      });
    }
  }
];
```

## 6. Implementation Notes

### Critical Implementation Guidance

1. **Domain Purity**: The domain layer must remain completely free of framework dependencies. Use dependency injection to provide infrastructure services.

2. **Event Ordering**: Ensure domain events are published in the correct order and handled idempotently. Consider using event sourcing for critical aggregates.

3. **Optimistic Locking**: Implement version fields on aggregates to handle concurrent updates safely.

4. **Lazy Loading**: Use lazy loading for aggregate relationships to avoid N+1 query problems.

5. **CQRS Implementation**: Consider separating read and write models for high-traffic queries.

6. **Testing Strategy**:
   - Unit test all domain logic without infrastructure
   - Integration test repository implementations
   - E2E test critical user journeys

7. **Performance Optimization**:
   - Implement database query optimization with proper indexes
   - Use materialized views for complex aggregations
   - Cache frequently accessed data with appropriate TTLs
   - Consider read replicas for query operations

8. **Migration Strategy**:
   - Start with the modular monolith as designed
   - Extract bounded contexts to microservices only when justified by metrics
   - Use feature flags for gradual rollout of new features

### Development Team Quick Start

```bash
# Clone repository
git clone <repository-url>
cd task-manager

# Install dependencies
npm install

# Setup environment
cp .env.example .env
# Edit .env with your configuration

# Run database migrations
npm run migration:run

# Seed development data
npm run seed

# Start development server
npm run dev

# Run tests
npm run test
npm run test:integration
npm run test:e2e

# Generate API documentation
npm run docs:generate
```

## Conclusion

This service design document provides a comprehensive, implementable architecture for the Task Manager application following Clean Architecture and Hexagonal Architecture principles. The design ensures:

- Clear separation of concerns across all layers
- Technology independence in the domain layer
- Testability through dependency injection
- Scalability through modular design
- Maintainability through explicit boundaries
- Evolvability from monolith to microservices

Development teams can use this document to immediately begin implementation with confidence that the architecture will support both current requirements and future growth.
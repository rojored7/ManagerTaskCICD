# CLAUDE.md - Sprint 2: Core Task Management

## Sprint 2 Context

This sprint delivers the **core value proposition** of the Task Manager - the ability to create and manage tasks. Building on Sprint 1's authentication, Sprint 2 enables users to actually use the application for its primary purpose.

## Sprint Goal

**"Deliver a fully functional task management system that allows users to create, organize, and track their work effectively"**

## User Stories in This Sprint

### From Epic 02: Task Management Core
- **US-010**: Create Basic Task (5 points)
- **US-011**: Edit Task (3 points)
- **US-012**: Change Task State (5 points)
- **US-013**: Manage Subtasks (5 points)
- **US-014**: Attach Files (5 points)
- **US-015**: Task Comments (5 points)

### From Epic 07: Search
- **US-070**: Basic Search (5 points)
- **US-071**: Filter Tasks (3 points)
- **US-072**: Sort Tasks (3 points)

### Supporting Stories
- **US-060**: Task Reminders (5 points)
- **US-080**: Task Metrics (5 points)
- **US-100**: Task Templates (8 points)

## What Was Completed in Sprint 1

From Sprint 1, we have:
- ✅ User authentication system with JWT
- ✅ User entity and database setup
- ✅ Frontend auth context and components
- ✅ CI/CD pipeline operational
- ✅ Staging environment ready

## What Will Be Delivered in Sprint 2

### Core Features
- Complete task CRUD operations
- Task state management (Todo → In Progress → Done)
- Subtask hierarchy
- File attachments
- Comments on tasks
- Basic search and filtering

### Technical Deliverables
- Task entity and relationships
- Task service layer
- RESTful task APIs
- Task UI components
- State management for tasks
- File storage integration

## Architecture Alignment

### Domain Model Extensions
- **Task**: Core entity with user association
- **Subtask**: Parent-child relationships
- **Comment**: Task discussions
- **Attachment**: File metadata

### Key Design Decisions
- Soft deletes for task recovery
- Optimistic UI updates
- Pagination from day one
- File size limits (10MB initially)

## Development Agent Instructions

### Backend Agent
1. **Priority**: Task entity and state machine first
2. **Focus**: Clean API design, proper validations
3. **Performance**: Index foreign keys, optimize queries
4. **Security**: Validate user ownership on all operations

### Frontend Agent  
1. **Priority**: Task list and create form first
2. **Focus**: Intuitive UX, smooth interactions
3. **State**: Proper state management setup
4. **Performance**: Virtual scrolling for large lists

### Infrastructure Agent
1. **Priority**: File storage configuration
2. **Focus**: Security and performance
3. **Monitoring**: Track task operation metrics

## Critical Implementation Notes

### Task State Machine
```
TODO → IN_PROGRESS → DONE
  ↓         ↓          ↓
      ARCHIVED (soft delete)
```

### Data Ownership Rules
- Users can only see/edit their own tasks
- Cascade delete for subtasks
- Preserve comments on task deletion
- 30-day retention for deleted tasks

### Performance Requirements
- Task list load < 500ms for 100 tasks
- Create/update operations < 100ms
- File upload progress indicators
- Optimistic UI for better UX

## Quality Gates

- Task CRUD working end-to-end
- State transitions validated
- File uploads secure
- Search returns relevant results
- 80% test coverage maintained

## Handoff to Sprint 3

Sprint 3 (Projects) will need:
- Extensible task model
- Reusable task components
- Task service methods
- Proven performance patterns

---

**Remember**: This sprint delivers core value. Users should be able to use the app productively after Sprint 2.

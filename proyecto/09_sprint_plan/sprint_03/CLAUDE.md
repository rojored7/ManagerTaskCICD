# CLAUDE.md - Sprint 3: Projects & Organization

## Sprint 3 Context

Sprint 3 elevates the task manager to a **project management system**, enabling users to organize tasks into projects with multiple views and tracking capabilities.

## Sprint Goal

**"Transform individual task management into organized project management with multiple views and progress tracking"**

## What Was Completed Previously

### From Sprint 1
- ✅ Authentication system
- ✅ User management
- ✅ Infrastructure setup

### From Sprint 2
- ✅ Task CRUD operations
- ✅ Task state management
- ✅ File attachments
- ✅ Comments system
- ✅ Basic search

## What Will Be Delivered in Sprint 3

### Core Features
- Project creation and management
- Task-to-project assignment
- Multiple view types (Kanban, List, Calendar)
- Project progress tracking
- Project templates

### Technical Components
- Project entity and relationships
- View generation services
- Drag-and-drop functionality
- Project switching UI
- Performance optimizations

## Key Implementation Notes

### Project-Task Relationship
- Many-to-one: Tasks belong to one project
- Nullable: Tasks can exist without projects
- Cascade: Project deletion handles tasks appropriately

### View Types
1. **Kanban**: Cards in columns by status
2. **List**: Grouped and sorted tasks
3. **Calendar**: Time-based visualization

### Performance Considerations
- Lazy load project tasks
- Cache view configurations
- Optimize project switching
- Virtual scrolling for large projects

## Development Priorities

### Backend
1. Project model with proper constraints
2. Efficient view generation
3. Progress calculation algorithms
4. Template system

### Frontend
1. Smooth drag-and-drop UX
2. Fast view switching
3. Responsive project dashboard
4. Intuitive navigation

## Handoff to Sprint 4

Sprint 4 (Teams) will need:
- Project sharing capabilities
- Permission system foundation
- Collaborative features ready

---

**Critical**: Projects are the organizational backbone. Get the model right as changes later will be costly.

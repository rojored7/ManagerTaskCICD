# CLAUDE.md - Sprint 4: Collaboration & Teams

## Sprint 4 Context

Sprint 4 transforms the application into a **collaborative platform** where teams can work together on shared projects with proper permissions and real-time updates.

## Sprint Goal

**"Enable teams to collaborate effectively on shared projects with proper access control and real-time coordination"**

## What Was Completed Previously

### Core Foundation (Sprints 1-3)
- ✅ Authentication and users
- ✅ Task management system  
- ✅ Project organization
- ✅ Multiple view types

## What Will Be Delivered in Sprint 4

### Features
- Team creation and management
- Member invitation system
- Project sharing mechanisms
- Role-based access control
- Activity tracking

### Technical Components
- Team entity and relationships
- Permission service layer
- Invitation email system
- Real-time notifications prep
- Collaborative UI elements

## Critical Implementation Notes

### Permission Hierarchy
```
Owner → Full control
Admin → Manage team and projects
Member → Create and edit assigned work
Viewer → Read-only access
```

### Security Considerations
- Always check permissions before operations
- Audit log sensitive actions
- Secure invitation tokens
- Prevent privilege escalation

## Handoff to Sprint 5

Sprint 5 will build on teams for:
- Advanced notifications
- Real-time sync
- Enhanced search across teams

---

**Warning**: Security is critical in this sprint. Every endpoint must validate permissions.

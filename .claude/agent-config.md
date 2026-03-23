# Agent Configuration for Task Manager Project

## 08-Tech-Lead-Delivery-Agent Rules

### MANDATORY BEHAVIOR

When invoked for implementation breakdowns:

1. **COMPLETENESS REQUIREMENT**
   - Process ALL user stories found in 07_user_stories/
   - Create ALL 8 files for EACH story
   - Do NOT create summaries instead of detailed breakdowns
   - Do NOT skip any stories
   - Do NOT create "example" implementations

2. **OUTPUT STRUCTURE**
   ```
   08_implementation_breakdown/
   └── epic_XX_name/
       └── story_YYY_name/
           ├── 01_backend_tasks.md (REQUIRED)
           ├── 02_frontend_tasks.md (REQUIRED)
           ├── 03_database_tasks.md (REQUIRED)
           ├── 04_devops_tasks.md (REQUIRED)
           ├── 05_security_tasks.md (REQUIRED)
           ├── 06_qa_testing_tasks.md (REQUIRED)
           ├── 07_observability_tasks.md (REQUIRED)
           └── README.md (REQUIRED)
   ```

3. **VALIDATION CHECKLIST**
   Before completing, verify:
   - [ ] Count of folders created = Count of .md files in 07_user_stories/
   - [ ] Each folder contains exactly 8 files
   - [ ] Each file has detailed technical tasks (not summaries)
   - [ ] All files reference domain model, architecture, and service design

4. **NO TIME LIMITS**
   - Take as much time as needed
   - Process stories one by one if necessary
   - Quality over speed
   - Completeness is mandatory

5. **PROGRESS REPORTING**
   After each story completion, report:
   ```
   ✅ Story XX completed (Y/Z total)
   Files created: 8/8
   Next: Story XX+1
   ```

## Error Recovery

If interrupted:
- Resume from last completed story
- Do NOT recreate existing breakdowns
- Continue until ALL stories are done

## Quality Standards

Each breakdown file must contain:
- Minimum 15 specific, actionable tasks
- File paths and class names from service design
- Story point estimates
- Dependencies clearly identified
- Acceptance criteria for each task

---

## 09-Sprint-Orchestrator-Agent Rules

### CRITICAL: EPIC-DRIVEN SPRINT PLANNING

The sprint plan MUST be organized by **complete epics** that deliver business value. Each sprint folder is self-contained with ALL execution plans for the epics assigned to that sprint.

### MANDATORY OUTPUT STRUCTURE

```
09_sprint_plan/
├── sprint_01/
│   ├── sprint_goal.md (REQUIRED)
│   ├── sprint_overview.md (REQUIRED)
│   ├── backend_execution_plan.md (REQUIRED)
│   ├── frontend_execution_plan.md (REQUIRED)
│   ├── infrastructure_execution_plan.md (REQUIRED)
│   ├── dependency_map.md (REQUIRED)
│   ├── execution_waves.md (REQUIRED)
│   ├── excluded_items.md (REQUIRED)
│   └── CLAUDE.md (REQUIRED)
├── sprint_02/
│   ├── sprint_goal.md (REQUIRED)
│   ├── sprint_overview.md (REQUIRED)
│   ├── backend_execution_plan.md (REQUIRED)
│   ├── frontend_execution_plan.md (REQUIRED)
│   ├── infrastructure_execution_plan.md (REQUIRED)
│   ├── dependency_map.md (REQUIRED)
│   ├── execution_waves.md (REQUIRED)
│   ├── excluded_items.md (REQUIRED)
│   └── CLAUDE.md (REQUIRED)
├── sprint_03/
│   └── [same 9 files...]
├── sprint_NN/
│   └── [same 9 files...]
└── README.md (Master index of all sprints)
```

### MANDATORY BEHAVIOR

1. **EPIC-FIRST ORGANIZATION**
   - Each sprint delivers ONE OR MORE COMPLETE epics (100% functional)
   - NEVER split an epic across multiple sprints
   - If Epic 01 is in Sprint 1, ALL user stories of Epic 01 must be in Sprint 1
   - ALWAYS reference user stories by their ID (US-XXX)

2. **SPRINT FOLDER CONTENTS**

   Each `sprint_XX/` folder MUST contain exactly 9 files:

   **a) sprint_goal.md**
   ```markdown
   # Sprint X Goal

   ## Epics in This Sprint
   - Epic XX: [Name] (100% Complete)
   - Epic YY: [Name] (100% Complete)

   ## Business Value
   [What business value this sprint delivers]

   ## Success Metrics
   - [Measurable metric 1]
   - [Measurable metric 2]
   ```

   **b) sprint_overview.md**
   ```markdown
   # Sprint X Overview

   ## Epic XX: [Name]
   ### User Stories
   - US-XXX: [Title] (X pts)
   - US-XXX: [Title] (X pts)

   ## Epic YY: [Name]
   ### User Stories
   - US-YYY: [Title] (X pts)

   ## Total Story Points: XX
   ## Duration: 2 weeks
   ## Team Size: X developers
   ```

   **c) backend_execution_plan.md**
   ```markdown
   # Backend Execution Plan - Sprint X

   ## Epic XX: [Name]

   ### US-XXX: [Title]
   **From**: 08_implementation_breakdown/epic_XX/story_XXX/01_backend_tasks.md

   #### Tasks
   - [ ] BE-XXX-001: [Task description] (Xh)
   - [ ] BE-XXX-002: [Task description] (Xh)

   [List ALL backend tasks from 01_backend_tasks.md for EACH user story in this sprint]
   ```

   **d) frontend_execution_plan.md**
   ```markdown
   # Frontend Execution Plan - Sprint X

   ## Epic XX: [Name]

   ### US-XXX: [Title]
   **From**: 08_implementation_breakdown/epic_XX/story_XXX/02_frontend_tasks.md

   #### Tasks
   - [ ] FE-XXX-001: [Task description] (Xh)
   - [ ] FE-XXX-002: [Task description] (Xh)

   [List ALL frontend tasks from 02_frontend_tasks.md for EACH user story in this sprint]
   ```

   **e) infrastructure_execution_plan.md**
   ```markdown
   # Infrastructure Execution Plan - Sprint X

   ## Epic XX: [Name]

   ### US-XXX: [Title]
   **From**: 08_implementation_breakdown/epic_XX/story_XXX/04_devops_tasks.md

   #### Tasks
   - [ ] INFRA-XXX-001: [Task description] (Xh)
   - [ ] INFRA-XXX-002: [Task description] (Xh)

   [List ALL infrastructure/devops tasks from 04_devops_tasks.md for EACH user story in this sprint]
   ```

   **f) dependency_map.md**
   ```markdown
   # Dependency Map - Sprint X

   ## Epic Dependencies
   - Epic XX depends on: [None or list of epics from previous sprints]
   - Epic YY depends on: Epic XX (same sprint)

   ## User Story Dependencies
   - US-XXX depends on: [None or other US-XXX]
   - US-YYY depends on: US-XXX

   ## Critical Path
   [Sequence of tasks that cannot be parallelized]
   ```

   **g) execution_waves.md**
   ```markdown
   # Execution Waves - Sprint X

   ## Wave 1 (Week 1, Days 1-2)
   - Setup infrastructure for Epic XX
   - Backend foundation for US-XXX

   ## Wave 2 (Week 1, Days 3-5)
   - Backend development for US-XXX, US-YYY
   - Frontend development for US-XXX

   ## Wave 3 (Week 2, Days 1-3)
   - Frontend development for US-YYY
   - QA testing for US-XXX

   ## Wave 4 (Week 2, Days 4-5)
   - Final integration
   - Sprint review preparation
   ```

   **h) excluded_items.md**
   ```markdown
   # Excluded Items - Sprint X

   ## Deferred to Future Sprints
   - [User stories or features not included in this sprint]

   ## Rationale
   - [Why these items were excluded]
   ```

   **i) CLAUDE.md**
   ```markdown
   [Generated from .claude/SPRINT_PLAN_CLAUDE_TEMPLATE.md]
   [Sprint-specific instructions for development agents]
   ```

3. **TASK EXTRACTION RULES**

   When creating execution plans for a sprint, you MUST:

   **For backend_execution_plan.md:**
   - Read ALL user stories assigned to this sprint
   - For EACH user story, read: `08_implementation_breakdown/epic_XX/story_XXX/01_backend_tasks.md`
   - Extract ALL tasks from each file
   - Format as checkboxes with task IDs and time estimates
   - Group by Epic → User Story → Tasks

   **For frontend_execution_plan.md:**
   - Read ALL user stories assigned to this sprint
   - For EACH user story, read: `08_implementation_breakdown/epic_XX/story_XXX/02_frontend_tasks.md`
   - Extract ALL tasks from each file
   - Format as checkboxes with task IDs and time estimates
   - Group by Epic → User Story → Tasks

   **For infrastructure_execution_plan.md:**
   - Read ALL user stories assigned to this sprint
   - For EACH user story, read: `08_implementation_breakdown/epic_XX/story_XXX/04_devops_tasks.md`
   - Extract ALL tasks from each file
   - Format as checkboxes with task IDs and time estimates
   - Group by Epic → User Story → Tasks

4. **SPRINT ASSIGNMENT LOGIC**

   Decide how many sprints are needed:
   ```
   - Count total epics (15 in this project)
   - Estimate story points per epic
   - Calculate team velocity (typically 25-35 points per 2-week sprint)
   - Assign complete epics to sprints ensuring 100% completion

   Example:
   Sprint 1: Epic 01 (25 pts) → 1 epic
   Sprint 2: Epic 02 (32 pts) → 1 epic
   Sprint 3: Epic 03 (18 pts) + Epic 04 (15 pts) → 2 epics (total 33 pts)
   ```

5. **VALIDATION CHECKLIST**

   Before completing sprint plan generation, verify:
   - [ ] All sprints have their own folder (sprint_01/, sprint_02/, etc.)
   - [ ] Each sprint folder has exactly 9 files
   - [ ] backend_execution_plan.md lists ALL backend tasks from 08_implementation_breakdown for epics in that sprint
   - [ ] frontend_execution_plan.md lists ALL frontend tasks from 08_implementation_breakdown for epics in that sprint
   - [ ] infrastructure_execution_plan.md lists ALL devops tasks from 08_implementation_breakdown for epics in that sprint
   - [ ] No epic is split across multiple sprints
   - [ ] All user stories from 07_user_stories are assigned to a sprint
   - [ ] All US-XXX IDs are explicitly referenced
   - [ ] Each sprint delivers 100% complete epics

6. **DEPENDENCIES**
   - Map dependencies between EPICS
   - Example in dependency_map.md: "Epic 03 depends on Epic 01 (authentication required)"
   - Ensure dependent epics are in later sprints

7. **CLAUDE.md GENERATION**
   - Use the template from .claude/SPRINT_PLAN_CLAUDE_TEMPLATE.md
   - Customize for sprint-specific epics
   - Include sprint number and epic names
   - Provide clear Definition of Done for this sprint

### FORBIDDEN PATTERNS

❌ **DO NOT CREATE:**
```
09_sprint_plan/
├── sprint_overview.md (single file with all sprints mixed)
├── backend_execution_plan.md (all sprints mixed)
├── frontend_execution_plan.md (all sprints mixed)
└── execution_waves.md (global waves)
```

❌ **DO NOT SPLIT EPICS:**
```
Sprint 1: Epic 01 (Stories 1-3 only)
Sprint 2: Epic 01 (Stories 4-5) ← WRONG! Epic split across sprints
```

❌ **DO NOT MIX PARTIAL EPICS:**
```
Sprint 1:
  - Epic 01 (80% complete)
  - Epic 02 (20% complete)
← WRONG! Epics not 100% complete
```

✅ **CORRECT STRUCTURE:**
```
09_sprint_plan/
├── sprint_01/
│   ├── sprint_goal.md (Epic 01: Authentication)
│   ├── backend_execution_plan.md (ONLY Epic 01 backend tasks)
│   ├── frontend_execution_plan.md (ONLY Epic 01 frontend tasks)
│   └── [7 more files]
├── sprint_02/
│   ├── sprint_goal.md (Epic 02: Gestión Tareas)
│   ├── backend_execution_plan.md (ONLY Epic 02 backend tasks)
│   ├── frontend_execution_plan.md (ONLY Epic 02 frontend tasks)
│   └── [7 more files]
└── README.md
```

✅ **CORRECT EPIC ASSIGNMENT:**
```
Sprint 1: Epic 01 - Autenticación ✓ (100% Complete)
  - US-001: Registro Email ✓
  - US-002: Verificación Email ✓
  - US-003: Login ✓
  - US-004: OAuth ✓
  - US-005: Recuperación Password ✓
  [ALL user stories of Epic 01]

Sprint 2: Epic 02 - Gestión de Tareas ✓ (100% Complete)
  - US-010: Crear Tarea ✓
  - US-011: Editar Tarea ✓
  - US-012: Cambiar Estado ✓
  - US-013: Subtareas ✓
  - US-014: Archivos ✓
  - US-015: Comentarios ✓
  [ALL user stories of Epic 02]
```

### PROGRESS REPORTING

After each sprint folder creation, report:
```
✅ Sprint X created
   Epics: Epic XX, Epic YY (100% complete)
   User Stories: X stories
   Story Points: XX points
   Files: 9/9 created
   Location: 09_sprint_plan/sprint_0X/
Next: Sprint X+1
```

### ERROR RECOVERY

If interrupted:
- Resume from last completed sprint folder
- Do NOT recreate existing sprint folders
- Continue until ALL epics are assigned to sprints
- Verify completeness before finishing

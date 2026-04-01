#!/bin/bash

echo "Fixing final 6 compilation errors..."

# 1. Fix groupBy type in ProjectSettingsDto to include 'dueDate'
sed -i "s/groupBy: 'status' | 'priority' | 'assignee' | 'none';/groupBy: 'status' | 'priority' | 'assignee' | 'none' | 'dueDate';/" src/modules/project/application/dto/project.dto.ts

echo "Fixed groupBy type in ProjectSettingsDto"

# 2. Fix Task entity - add missing methods
cat >> src/modules/task/domain/entities/task.entity.ts << 'EOF'

  // Additional business methods
  changeStatus(newStatus: TaskStatus): void {
    this._status = newStatus;
    this._updatedAt = new Date();
  }

  update(props: Partial<{
    title: string;
    description: string | null;
    priority: TaskPriority;
    dueDate: Date | null;
    tags: string[];
    assignedTo: string | null;
  }>): void {
    if (props.title !== undefined) {
      this.title = props.title;
    }
    if (props.description !== undefined) {
      this.description = props.description;
    }
    if (props.priority !== undefined) {
      this.priority = props.priority;
    }
    if (props.dueDate !== undefined) {
      this.dueDate = props.dueDate;
    }
    if (props.tags !== undefined) {
      this._tags = props.tags;
    }
    if (props.assignedTo !== undefined) {
      this.assignedTo = props.assignedTo;
    }
    this._updatedAt = new Date();
  }
EOF

# Close the Task class
echo "}" >> src/modules/task/domain/entities/task.entity.ts

echo "Added missing methods to Task entity"

# 3. Fix template service - handle description null/undefined
cat > fix_template_tasks.py << 'EOF'
import re

with open('src/modules/project/application/services/template.service.ts', 'r') as f:
    content = f.read()

# Fix the tasks mapping to handle null description
content = re.sub(
    r'description: task\.description,',
    'description: task.description || undefined,',
    content
)

with open('src/modules/project/application/services/template.service.ts', 'w') as f:
    f.write(content)

print("Fixed task description handling")
EOF

python fix_template_tasks.py
rm -f fix_template_tasks.py

echo "Fixed template task description handling"

# 4. Fix the first getAvailableTemplates that's still returning wrong type
cat > fix_get_templates.py << 'EOF'
with open('src/modules/project/application/services/template.service.ts', 'r') as f:
    lines = f.readlines()

# Find and replace the problematic getAvailableTemplates
in_method = False
method_start = -1
for i, line in enumerate(lines):
    if 'async getAvailableTemplates()' in line:
        in_method = True
        method_start = i
    elif in_method and line.strip() == '}));':
        # Replace the entire method
        new_method = '''  async getAvailableTemplates(): Promise<TemplateDto[]> {
    return this.templates.map((template) => ({
      id: this.generateTemplateId(template.name),
      name: template.name,
      description: template.description,
      icon: undefined,
      color: '#4F46E5',
      settings: {
        defaultView: 'kanban',
        sortOrder: 'createdAt',
        groupBy: 'status',
        showCompletedTasks: true,
        showSubtasks: false,
        theme: 'light',
      },
      tasks: template.tasks.map(t => ({
        title: t.title,
        description: t.description || undefined,
        priority: t.priority.toString() as any,
        estimatedHours: undefined,
        tags: t.tags || [],
      })),
      isBuiltIn: true,
      userId: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
  }
'''
        lines[method_start:i+2] = [new_method + '\n']
        break

with open('src/modules/project/application/services/template.service.ts', 'w') as f:
    f.writelines(lines)

print("Fixed getAvailableTemplates method")
EOF

python fix_get_templates.py
rm -f fix_get_templates.py

echo "All 6 errors should be fixed now"
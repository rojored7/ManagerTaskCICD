#!/bin/bash

echo "Final fix for template service..."

# Create a Python script to fix the template service
cat > fix_template.py << 'EOF'
import re

# Read the file
with open('src/modules/project/application/services/template.service.ts', 'r') as f:
    content = f.read()

# Fix 1: Replace getAvailableTemplates method
old_method = r'async getAvailableTemplates\(\): Promise<TemplateDto\[\]> \{[\s\S]*?return this\.templates\.map[\s\S]*?\}\);\s*\}'
new_method = '''async getAvailableTemplates(): Promise<TemplateDto[]> {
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
        description: t.description,
        priority: t.priority.toString() as any,
        estimatedHours: undefined,
        tags: t.tags || [],
      })),
      isBuiltIn: true,
      userId: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
  }'''

content = re.sub(old_method, new_method, content)

# Fix 2: Remove tags from Project.create
content = re.sub(r'      tags: template\.tags,\n', '', content)

# Fix 3: Fix createFromTemplate return
old_return = r'// Return project DTO[\s\S]*?return \{[\s\S]*?\};'
new_return = '''// Return project DTO
    return {
      id: savedProject.id,
      name: savedProject.name,
      description: savedProject.description,
      color: savedProject.color,
      icon: savedProject.icon,
      userId: savedProject.userId,
      isArchived: savedProject.isArchived,
      settings: {
        defaultView: savedProject.settings.defaultView,
        sortOrder: savedProject.settings.sortOrder,
        groupBy: savedProject.settings.taskGrouping || 'status',
        showCompletedTasks: savedProject.settings.showCompletedTasks,
        showSubtasks: savedProject.settings.showSubtasks ?? false,
        theme: 'light',
      },
      createdAt: savedProject.createdAt,
      updatedAt: savedProject.updatedAt,
    };'''

content = re.sub(old_return, new_return, content, count=1)

# Fix 4: Fix saveAsTemplate method
old_save = r'// Create template DTO from project[\s\S]*?return \{[\s\S]*?\};'
new_save = '''// Create template DTO from project
    return {
      id: this.generateTemplateId(templateName),
      name: templateName,
      description: project.description || '',
      icon: undefined,
      color: project.color,
      settings: {
        defaultView: project.settings?.defaultView || 'kanban',
        sortOrder: project.settings?.sortOrder || 'createdAt',
        groupBy: project.settings?.taskGrouping || 'status',
        showCompletedTasks: project.settings?.showCompletedTasks ?? true,
        showSubtasks: project.settings?.showSubtasks ?? false,
        theme: 'light',
      },
      tasks: tasks.map(task => ({
        title: task.title,
        description: task.description,
        priority: task.priority.toString() as any,
        estimatedHours: undefined,
        tags: task.tags || [],
      })),
      isBuiltIn: false,
      userId: userId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };'''

content = re.sub(old_save, new_save, content, count=1)

# Write the fixed file
with open('src/modules/project/application/services/template.service.ts', 'w') as f:
    f.write(content)

print("Template service fixed")
EOF

python fix_template.py

rm -f fix_template.py

echo "Template service fixes applied"
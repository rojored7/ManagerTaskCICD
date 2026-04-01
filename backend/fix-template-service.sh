#!/bin/bash

echo "Fixing template service compilation errors..."

# Fix the template service to return proper TemplateDto
cat > fix-template.tmp << 'EOF'
  async getAvailableTemplates(): Promise<TemplateDto[]> {
    return this.templates.map((template) => ({
      id: this.generateTemplateId(template.name),
      name: template.name,
      description: template.description,
      icon: template.icon,
      color: template.color,
      settings: {
        defaultView: template.settings.defaultView || 'kanban',
        sortOrder: template.settings.sortOrder || 'createdAt',
        groupBy: template.settings.taskGrouping || 'status',
        showCompletedTasks: template.settings.showCompletedTasks ?? true,
        showSubtasks: template.settings.showSubtasks ?? false,
        theme: 'light',
      },
      tasks: template.tasks,
      isBuiltIn: true,
      userId: undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    }));
  }
EOF

# Replace the getAvailableTemplates method
sed -i '/async getAvailableTemplates/,/^  }$/d' src/modules/project/application/services/template.service.ts
sed -i '193r fix-template.tmp' src/modules/project/application/services/template.service.ts

# Fix the createFromTemplate method - remove tags from Project.create
sed -i '/tags: template.tags,/d' src/modules/project/application/services/template.service.ts

# Fix the createFromTemplate return - update to match ProjectDto
cat > fix-create-template.tmp << 'EOF'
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
    };
EOF

# Replace the return statement in createFromTemplate
sed -i '/return {$/,/^    };$/d' src/modules/project/application/services/template.service.ts
sed -i '242r fix-create-template.tmp' src/modules/project/application/services/template.service.ts

# Fix saveAsTemplate method
cat > fix-save-template.tmp << 'EOF'
    return {
      id: this.generateTemplateId(templateName),
      name: templateName,
      description: project.description || '',
      icon: project.icon,
      color: project.color,
      settings: {
        defaultView: project.settings.defaultView,
        sortOrder: project.settings.sortOrder,
        groupBy: project.settings.taskGrouping || 'status',
        showCompletedTasks: project.settings.showCompletedTasks,
        showSubtasks: project.settings.showSubtasks ?? false,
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
    };
EOF

# Replace the return statement in saveAsTemplate
sed -i '/return {$/,/^    };$/d' src/modules/project/application/services/template.service.ts
sed -i '276r fix-save-template.tmp' src/modules/project/application/services/template.service.ts

# Clean up temp files
rm -f fix-template.tmp fix-create-template.tmp fix-save-template.tmp

echo "Template service fixes applied"
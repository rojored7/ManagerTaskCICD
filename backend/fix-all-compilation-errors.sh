#!/bin/bash

echo "Fixing all compilation errors for Sprint 3 Wave 2..."

# 1. Update ProjectSettings value object to include showSubtasks
cat > src/modules/project/domain/value-objects/project-settings.vo.ts << 'EOF'
export type ViewType = 'kanban' | 'list' | 'calendar';
export type GroupingType = 'status' | 'priority' | 'dueDate' | null;
export type SortOrderType = 'manual' | 'createdAt' | 'dueDate' | 'priority' | 'title';

export interface ProjectSettingsProps {
  defaultView?: ViewType;
  taskGrouping?: GroupingType;
  showCompletedTasks?: boolean;
  showSubtasks?: boolean;
  sortOrder?: SortOrderType;
}

export class ProjectSettings {
  private readonly _defaultView: ViewType;
  private readonly _taskGrouping: GroupingType;
  private readonly _showCompletedTasks: boolean;
  private readonly _showSubtasks: boolean;
  private readonly _sortOrder: SortOrderType;

  private constructor(
    defaultView: ViewType,
    taskGrouping: GroupingType,
    showCompletedTasks: boolean,
    showSubtasks: boolean,
    sortOrder: SortOrderType,
  ) {
    this._defaultView = defaultView;
    this._taskGrouping = taskGrouping;
    this._showCompletedTasks = showCompletedTasks;
    this._showSubtasks = showSubtasks;
    this._sortOrder = sortOrder;

    // Freeze the object to ensure immutability
    Object.freeze(this);
  }

  static create(props: ProjectSettingsProps = {}): ProjectSettings {
    return new ProjectSettings(
      props.defaultView ?? 'kanban',
      props.taskGrouping ?? null,
      props.showCompletedTasks ?? true,
      props.showSubtasks ?? false,
      props.sortOrder ?? 'manual',
    );
  }

  get defaultView(): ViewType {
    return this._defaultView;
  }

  get taskGrouping(): GroupingType {
    return this._taskGrouping;
  }

  get showCompletedTasks(): boolean {
    return this._showCompletedTasks;
  }

  get showSubtasks(): boolean {
    return this._showSubtasks;
  }

  get sortOrder(): SortOrderType {
    return this._sortOrder;
  }

  // Immutable update methods - return new instances
  withDefaultView(defaultView: ViewType): ProjectSettings {
    return new ProjectSettings(
      defaultView,
      this._taskGrouping,
      this._showCompletedTasks,
      this._showSubtasks,
      this._sortOrder,
    );
  }

  withTaskGrouping(taskGrouping: GroupingType): ProjectSettings {
    return new ProjectSettings(
      this._defaultView,
      taskGrouping,
      this._showCompletedTasks,
      this._showSubtasks,
      this._sortOrder,
    );
  }

  withShowCompletedTasks(showCompletedTasks: boolean): ProjectSettings {
    return new ProjectSettings(
      this._defaultView,
      this._taskGrouping,
      showCompletedTasks,
      this._showSubtasks,
      this._sortOrder,
    );
  }

  withShowSubtasks(showSubtasks: boolean): ProjectSettings {
    return new ProjectSettings(
      this._defaultView,
      this._taskGrouping,
      this._showCompletedTasks,
      showSubtasks,
      this._sortOrder,
    );
  }

  withSortOrder(sortOrder: SortOrderType): ProjectSettings {
    return new ProjectSettings(
      this._defaultView,
      this._taskGrouping,
      this._showCompletedTasks,
      this._showSubtasks,
      sortOrder,
    );
  }

  equals(other: ProjectSettings | null | undefined): boolean {
    if (!other) return false;
    if (!(other instanceof ProjectSettings)) return false;

    return (
      this._defaultView === other._defaultView &&
      this._taskGrouping === other._taskGrouping &&
      this._showCompletedTasks === other._showCompletedTasks &&
      this._showSubtasks === other._showSubtasks &&
      this._sortOrder === other._sortOrder
    );
  }

  toJSON(): ProjectSettingsProps {
    return {
      defaultView: this._defaultView,
      taskGrouping: this._taskGrouping,
      showCompletedTasks: this._showCompletedTasks,
      showSubtasks: this._showSubtasks,
      sortOrder: this._sortOrder,
    };
  }

  static fromJSON(json: ProjectSettingsProps): ProjectSettings {
    return ProjectSettings.create(json);
  }
}
EOF

echo "ProjectSettings updated with showSubtasks property"

# 2. Fix the updateSettings method in project-view.service.ts
sed -i 's/project\.updateSettings(mergedSettings);/const newSettings = ProjectSettings.create(mergedSettings);\n    project.updateSettings(newSettings);/' src/modules/project/application/services/project-view.service.ts

echo "Fixed updateSettings method"

# 3. Update the ListViewDto to match SortOrderType
sed -i "s/sortOrder: 'createdAt' | 'priority' | 'dueDate' | 'title';/sortOrder: 'createdAt' | 'priority' | 'dueDate' | 'title' | 'manual';/" src/modules/project/application/dto/list-view.dto.ts

echo "Fixed ListViewDto sortOrder types"

# 4. Update the ProjectDto to match SortOrderType
sed -i "s/'createdAt' | 'priority' | 'dueDate' | 'title'/'createdAt' | 'priority' | 'dueDate' | 'title' | 'manual'/g" src/modules/project/application/dto/project.dto.ts

echo "Fixed ProjectDto sortOrder types"

echo "All fixes applied"
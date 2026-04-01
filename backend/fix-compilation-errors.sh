#!/bin/bash

echo "Fixing Wave 2 compilation errors..."

# Fix 1: Update import types in project-view.service.ts
sed -i "s/import { IProjectRepository }/import type { IProjectRepository }/" src/modules/project/application/services/project-view.service.ts
sed -i "s/import { ITaskRepository }/import type { ITaskRepository }/" src/modules/project/application/services/project-view.service.ts
sed -i "s/project-settings\.value-object/project-settings.vo/" src/modules/project/application/services/project-view.service.ts

# Fix 2: Update import types in project.service.ts
sed -i "s/import { IProjectRepository }/import type { IProjectRepository }/" src/modules/project/application/services/project.service.ts
sed -i "s/import { ITaskRepository }/import type { ITaskRepository }/" src/modules/project/application/services/project.service.ts

# Fix 3: Update import types in progress-calculation.service.ts
sed -i "s/import { IProjectRepository }/import type { IProjectRepository }/" src/modules/project/application/services/progress-calculation.service.ts
sed -i "s/import { ITaskRepository }/import type { ITaskRepository }/" src/modules/project/application/services/progress-calculation.service.ts

# Fix 4: Update import types in template.service.ts
sed -i "s/import { IProjectRepository }/import type { IProjectRepository }/" src/modules/project/application/services/template.service.ts
sed -i "s/import { ITaskRepository }/import type { ITaskRepository }/" src/modules/project/application/services/template.service.ts

echo "All import fixes applied. Now running build to check remaining errors..."
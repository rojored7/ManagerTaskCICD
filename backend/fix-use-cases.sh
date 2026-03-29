#!/bin/bash

# Fix update-task.use-case.ts
sed -i '1s/^import { Injectable }/import { Injectable, Inject }/' src/modules/task/application/use-cases/update-task.use-case.ts
sed -i '/constructor(/a\    @Inject('\''ITaskRepository'\'')' src/modules/task/application/use-cases/update-task.use-case.ts

# Fix change-task-status.use-case.ts
sed -i '1s/^import { Injectable }/import { Injectable, Inject }/' src/modules/task/application/use-cases/change-task-status.use-case.ts
sed -i '/constructor(/a\    @Inject('\''ITaskRepository'\'')' src/modules/task/application/use-cases/change-task-status.use-case.ts

# Fix delete-task.use-case.ts
sed -i '1s/^import { Injectable }/import { Injectable, Inject }/' src/modules/task/application/use-cases/delete-task.use-case.ts
sed -i '/constructor(/a\    @Inject('\''ITaskRepository'\'')' src/modules/task/application/use-cases/delete-task.use-case.ts

# Fix get-task-by-id.use-case.ts
sed -i '1s/^import { Injectable }/import { Injectable, Inject }/' src/modules/task/application/use-cases/get-task-by-id.use-case.ts
sed -i '/constructor(/a\    @Inject('\''ITaskRepository'\'')' src/modules/task/application/use-cases/get-task-by-id.use-case.ts

# Fix get-tasks.use-case.ts
sed -i '1s/^import { Injectable }/import { Injectable, Inject }/' src/modules/task/application/use-cases/get-tasks.use-case.ts
sed -i '/constructor(/a\    @Inject('\''ITaskRepository'\'')' src/modules/task/application/use-cases/get-tasks.use-case.ts

echo "Done!"

@echo off
set NODE_OPTIONS=--max-old-space-size=8192
npx jest src/modules/task/application/use-cases/delete-task.use-case.spec.ts --runInBand --no-coverage --forceExit

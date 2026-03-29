// Simple script to run a single test file
const { execSync } = require('child_process');

try {
  const result = execSync(
    'npx jest delete-task.use-case.spec --runInBand --forceExit --detectOpenHandles',
    {
      cwd: __dirname,
      stdio: 'inherit',
      env: {
        ...process.env,
        NODE_OPTIONS: '--max-old-space-size=8192'
      }
    }
  );
  process.exit(0);
} catch (error) {
  process.exit(error.status || 1);
}

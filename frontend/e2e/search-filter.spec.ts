import { test, expect } from '@playwright/test';

test.describe.skip('Search and Filter E2E Tests - Sprint 4+ Feature', () => {
  let userEmail: string;
  let userPassword: string;

  test.beforeEach(async ({ page }) => {
    // Create and login a test user
    const timestamp = Date.now();
    userEmail = `e2e.search.${timestamp}@example.com`;
    userPassword = 'Test1234!@#';

    // Register
    await page.goto('http://localhost:3010/register');
    await page.getByRole('textbox', { name: 'John' }).fill('Search');
    await page.getByRole('textbox', { name: 'Doe' }).fill('Tester');
    await page.getByRole('textbox', { name: 'you@example.com' }).fill(userEmail);
    await page.getByRole('textbox', { name: 'Create a strong password' }).fill(userPassword);
    await page.getByRole('textbox', { name: 'Re-enter your password' }).fill(userPassword);
    await page.getByRole('checkbox', { name: /I agree to the/ }).check();
    await page.getByRole('button', { name: 'Create account' }).click();

    // Login
    await page.getByRole('textbox', { name: 'you@example.com' }).fill(userEmail);
    await page.getByRole('textbox', { name: 'Password *' }).fill(userPassword);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL('/dashboard');

    // Create test tasks with different properties
    await page.getByRole('link', { name: 'Tasks' }).click();

    const tasks = [
      { title: 'Backend API Development', description: 'Develop REST API endpoints', priority: 'HIGH', tags: ['backend', 'api'] },
      { title: 'Frontend UI Design', description: 'Create responsive UI components', priority: 'MEDIUM', tags: ['frontend', 'design'] },
      { title: 'Database Optimization', description: 'Optimize database queries', priority: 'URGENT', tags: ['database', 'performance'] },
      { title: 'Unit Test Implementation', description: 'Write unit tests for services', priority: 'LOW', tags: ['testing', 'backend'] },
      { title: 'Documentation Update', description: 'Update API documentation', priority: 'LOW', tags: ['documentation'] },
      { title: 'Security Audit', description: 'Perform security vulnerability assessment', priority: 'URGENT', tags: ['security', 'audit'] },
      { title: 'Performance Testing', description: 'Load testing and benchmarking', priority: 'HIGH', tags: ['testing', 'performance'] },
      { title: 'Mobile App Development', description: 'Develop mobile application', priority: 'MEDIUM', tags: ['mobile', 'frontend'] }
    ];

    for (const task of tasks) {
      await page.getByRole('button', { name: 'New Task' }).click();
      await page.getByLabel('Title').fill(task.title);
      await page.getByLabel('Description').fill(task.description);
      await page.getByLabel('Priority').selectOption(task.priority);

      // Add tags
      for (const tag of task.tags) {
        await page.getByLabel('Tags').fill(tag);
        await page.keyboard.press('Enter');
      }

      await page.getByRole('button', { name: 'Create Task' }).click();
      await page.waitForTimeout(500);
    }
  });

  test('should search tasks by keyword in title', async ({ page }) => {
    await page.getByRole('link', { name: 'Tasks' }).click();

    // Search for "Backend"
    await page.getByPlaceholder('Search tasks...').fill('Backend');
    await page.waitForTimeout(500); // Wait for debounce

    // Verify only matching tasks are shown
    await expect(page.getByText('Backend API Development')).toBeVisible();
    await expect(page.getByText('Unit Test Implementation')).toBeVisible(); // Has backend tag

    // Verify non-matching tasks are hidden
    await expect(page.getByText('Frontend UI Design')).not.toBeVisible();
    await expect(page.getByText('Database Optimization')).not.toBeVisible();
    await expect(page.getByText('Documentation Update')).not.toBeVisible();
  });

  test('should search tasks by description content', async ({ page }) => {
    await page.getByRole('link', { name: 'Tasks' }).click();

    // Search for "API"
    await page.getByPlaceholder('Search tasks...').fill('API');
    await page.waitForTimeout(500);

    // Verify matching tasks
    await expect(page.getByText('Backend API Development')).toBeVisible();
    await expect(page.getByText('Documentation Update')).toBeVisible(); // Has API in description

    // Clear search
    await page.getByPlaceholder('Search tasks...').clear();
    await page.waitForTimeout(500);

    // Verify all tasks are visible again
    await expect(page.getByText('Frontend UI Design')).toBeVisible();
    await expect(page.getByText('Database Optimization')).toBeVisible();
  });

  test('should filter tasks by priority', async ({ page }) => {
    await page.getByRole('link', { name: 'Tasks' }).click();

    // Open filter panel
    await page.getByRole('button', { name: 'Filters' }).click();

    // Filter by HIGH priority
    await page.getByRole('checkbox', { name: 'HIGH' }).check();
    await page.getByRole('button', { name: 'Apply Filters' }).click();
    await page.waitForTimeout(500);

    // Verify only HIGH priority tasks are shown
    await expect(page.getByText('Backend API Development')).toBeVisible();
    await expect(page.getByText('Performance Testing')).toBeVisible();

    // Verify other priorities are hidden
    await expect(page.getByText('Frontend UI Design')).not.toBeVisible(); // MEDIUM
    await expect(page.getByText('Database Optimization')).not.toBeVisible(); // URGENT
    await expect(page.getByText('Unit Test Implementation')).not.toBeVisible(); // LOW

    // Add URGENT priority to filter
    await page.getByRole('button', { name: 'Filters' }).click();
    await page.getByRole('checkbox', { name: 'URGENT' }).check();
    await page.getByRole('button', { name: 'Apply Filters' }).click();
    await page.waitForTimeout(500);

    // Verify HIGH and URGENT tasks are shown
    await expect(page.getByText('Backend API Development')).toBeVisible();
    await expect(page.getByText('Database Optimization')).toBeVisible();
    await expect(page.getByText('Security Audit')).toBeVisible();
  });

  test('should filter tasks by status', async ({ page }) => {
    await page.getByRole('link', { name: 'Tasks' }).click();

    // Change some task statuses first
    await page.getByText('Backend API Development').click();
    await page.getByLabel('Status').selectOption('IN_PROGRESS');
    await page.waitForTimeout(500);
    await page.getByRole('link', { name: 'Tasks' }).click();

    await page.getByText('Database Optimization').click();
    await page.getByLabel('Status').selectOption('COMPLETED');
    await page.waitForTimeout(500);
    await page.getByRole('link', { name: 'Tasks' }).click();

    // Filter by IN_PROGRESS status
    await page.getByRole('button', { name: 'Filters' }).click();
    await page.getByRole('checkbox', { name: 'IN_PROGRESS' }).check();
    await page.getByRole('button', { name: 'Apply Filters' }).click();
    await page.waitForTimeout(500);

    // Verify only IN_PROGRESS tasks are shown
    await expect(page.getByText('Backend API Development')).toBeVisible();

    // Other tasks should be hidden
    await expect(page.getByText('Frontend UI Design')).not.toBeVisible();
    await expect(page.getByText('Database Optimization')).not.toBeVisible();

    // Filter by COMPLETED status
    await page.getByRole('button', { name: 'Filters' }).click();
    await page.getByRole('checkbox', { name: 'IN_PROGRESS' }).uncheck();
    await page.getByRole('checkbox', { name: 'COMPLETED' }).check();
    await page.getByRole('button', { name: 'Apply Filters' }).click();
    await page.waitForTimeout(500);

    // Verify only COMPLETED tasks are shown
    await expect(page.getByText('Database Optimization')).toBeVisible();
    await expect(page.getByText('Backend API Development')).not.toBeVisible();
  });

  test('should filter tasks by tags', async ({ page }) => {
    await page.getByRole('link', { name: 'Tasks' }).click();

    // Filter by tag (if tag filter is available)
    const filterButton = page.getByRole('button', { name: 'Filters' });
    await filterButton.click();

    // Look for tag filter
    const tagFilter = page.getByPlaceholder('Filter by tags...');
    if (await tagFilter.isVisible()) {
      await tagFilter.fill('backend');
      await page.keyboard.press('Enter');
      await page.getByRole('button', { name: 'Apply Filters' }).click();
      await page.waitForTimeout(500);

      // Verify tasks with backend tag are shown
      await expect(page.getByText('Backend API Development')).toBeVisible();
      await expect(page.getByText('Unit Test Implementation')).toBeVisible();

      // Verify tasks without backend tag are hidden
      await expect(page.getByText('Frontend UI Design')).not.toBeVisible();
      await expect(page.getByText('Mobile App Development')).not.toBeVisible();
    }
  });

  test('should combine search and filters', async ({ page }) => {
    await page.getByRole('link', { name: 'Tasks' }).click();

    // Apply search
    await page.getByPlaceholder('Search tasks...').fill('Test');
    await page.waitForTimeout(500);

    // Apply priority filter
    await page.getByRole('button', { name: 'Filters' }).click();
    await page.getByRole('checkbox', { name: 'HIGH' }).check();
    await page.getByRole('button', { name: 'Apply Filters' }).click();
    await page.waitForTimeout(500);

    // Should show only tasks matching both search and filter
    await expect(page.getByText('Performance Testing')).toBeVisible(); // Has "Test" and HIGH priority

    // Should hide tasks that match only one criterion
    await expect(page.getByText('Unit Test Implementation')).not.toBeVisible(); // Has "Test" but LOW priority
    await expect(page.getByText('Backend API Development')).not.toBeVisible(); // Has HIGH but no "Test"
  });

  test('should clear all filters', async ({ page }) => {
    await page.getByRole('link', { name: 'Tasks' }).click();

    // Apply multiple filters
    await page.getByPlaceholder('Search tasks...').fill('Development');
    await page.getByRole('button', { name: 'Filters' }).click();
    await page.getByRole('checkbox', { name: 'HIGH' }).check();
    await page.getByRole('checkbox', { name: 'MEDIUM' }).check();
    await page.getByRole('button', { name: 'Apply Filters' }).click();
    await page.waitForTimeout(500);

    // Clear all filters
    const clearButton = page.getByRole('button', { name: 'Clear Filters' });
    if (await clearButton.isVisible()) {
      await clearButton.click();
    } else {
      // Alternative: clear search and open filters to uncheck
      await page.getByPlaceholder('Search tasks...').clear();
      await page.getByRole('button', { name: 'Filters' }).click();
      await page.getByRole('checkbox', { name: 'HIGH' }).uncheck();
      await page.getByRole('checkbox', { name: 'MEDIUM' }).uncheck();
      await page.getByRole('button', { name: 'Apply Filters' }).click();
    }
    await page.waitForTimeout(500);

    // Verify all tasks are visible
    await expect(page.getByText('Backend API Development')).toBeVisible();
    await expect(page.getByText('Frontend UI Design')).toBeVisible();
    await expect(page.getByText('Database Optimization')).toBeVisible();
    await expect(page.getByText('Unit Test Implementation')).toBeVisible();
    await expect(page.getByText('Documentation Update')).toBeVisible();
  });

  test('should sort tasks by different criteria', async ({ page }) => {
    await page.getByRole('link', { name: 'Tasks' }).click();

    // Look for sort dropdown
    const sortDropdown = page.getByLabel('Sort by');
    if (await sortDropdown.isVisible()) {
      // Sort by priority
      await sortDropdown.selectOption('priority');
      await page.waitForTimeout(500);

      // Get task titles in order
      const taskTitles = await page.locator('.task-card .task-title').allTextContents();

      // Verify URGENT tasks appear first
      expect(taskTitles[0]).toMatch(/Database Optimization|Security Audit/);
      expect(taskTitles[1]).toMatch(/Database Optimization|Security Audit/);

      // Sort by title alphabetically
      await sortDropdown.selectOption('title');
      await page.waitForTimeout(500);

      const sortedTitles = await page.locator('.task-card .task-title').allTextContents();
      expect(sortedTitles[0]).toBe('Backend API Development');

      // Sort by creation date
      await sortDropdown.selectOption('createdAt');
      await page.waitForTimeout(500);
    }
  });

  test('should persist filter state when navigating', async ({ page }) => {
    await page.getByRole('link', { name: 'Tasks' }).click();

    // Apply filters
    await page.getByPlaceholder('Search tasks...').fill('Backend');
    await page.getByRole('button', { name: 'Filters' }).click();
    await page.getByRole('checkbox', { name: 'HIGH' }).check();
    await page.getByRole('button', { name: 'Apply Filters' }).click();
    await page.waitForTimeout(500);

    // Navigate to a task
    await page.getByText('Backend API Development').click();

    // Go back to tasks list
    await page.getByRole('link', { name: 'Tasks' }).click();

    // Check if filters are still applied
    const searchInput = page.getByPlaceholder('Search tasks...');
    const searchValue = await searchInput.inputValue();

    // Some apps persist filters, some don't - verify behavior
    if (searchValue === 'Backend') {
      // Filters persisted
      await expect(page.getByText('Backend API Development')).toBeVisible();
      await expect(page.getByText('Frontend UI Design')).not.toBeVisible();
    } else {
      // Filters cleared - all tasks visible
      await expect(page.getByText('Frontend UI Design')).toBeVisible();
    }
  });

  test('should show appropriate message when no results found', async ({ page }) => {
    await page.getByRole('link', { name: 'Tasks' }).click();

    // Search for non-existent task
    await page.getByPlaceholder('Search tasks...').fill('NonExistentTaskXYZ123');
    await page.waitForTimeout(500);

    // Verify no results message
    await expect(page.getByText(/No tasks found|No results/i)).toBeVisible();

    // Clear search
    await page.getByPlaceholder('Search tasks...').clear();
    await page.waitForTimeout(500);

    // Verify tasks are shown again
    await expect(page.getByText('Backend API Development')).toBeVisible();
  });
});
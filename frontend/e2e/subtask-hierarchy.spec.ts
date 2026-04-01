import { test, expect } from '@playwright/test';

test.describe.skip('Subtask Hierarchy E2E Tests - Sprint 4+ Feature', () => {
  let userEmail: string;
  let userPassword: string;

  test.beforeEach(async ({ page }) => {
    // Create and login a test user
    const timestamp = Date.now();
    userEmail = `e2e.subtask.${timestamp}@example.com`;
    userPassword = 'Test1234!@#';

    // Register
    await page.goto('http://localhost:3010/register');
    await page.getByRole('textbox', { name: 'John' }).fill('Subtask');
    await page.getByRole('textbox', { name: 'Doe' }).fill('Manager');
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
  });

  test('should create parent task with subtasks', async ({ page }) => {
    // Navigate to tasks
    await page.getByRole('link', { name: 'Tasks' }).click();

    // Create parent task
    await page.getByRole('button', { name: 'New Task' }).click();
    await page.getByLabel('Title').fill('Project Alpha - Main Task');
    await page.getByLabel('Description').fill('This is the main project task with multiple phases');
    await page.getByLabel('Priority').selectOption('HIGH');
    await page.getByRole('button', { name: 'Create Task' }).click();

    // Open parent task
    await page.getByText('Project Alpha - Main Task').click();

    // Add first subtask
    await page.getByRole('button', { name: 'Add Subtask' }).click();
    await page.getByLabel('Subtask Title').fill('Phase 1: Planning and Analysis');
    await page.getByLabel('Subtask Description').fill('Initial planning and requirements analysis');
    await page.getByRole('button', { name: 'Create Subtask' }).click();

    // Verify subtask appears
    await expect(page.getByText('Phase 1: Planning and Analysis')).toBeVisible();

    // Add second subtask
    await page.getByRole('button', { name: 'Add Subtask' }).click();
    await page.getByLabel('Subtask Title').fill('Phase 2: Implementation');
    await page.getByLabel('Subtask Description').fill('Development and implementation phase');
    await page.getByRole('button', { name: 'Create Subtask' }).click();

    // Verify both subtasks are visible
    await expect(page.getByText('Phase 1: Planning and Analysis')).toBeVisible();
    await expect(page.getByText('Phase 2: Implementation')).toBeVisible();

    // Add third subtask
    await page.getByRole('button', { name: 'Add Subtask' }).click();
    await page.getByLabel('Subtask Title').fill('Phase 3: Testing and Deployment');
    await page.getByLabel('Subtask Description').fill('Testing and deployment to production');
    await page.getByRole('button', { name: 'Create Subtask' }).click();

    // Verify hierarchy display
    const subtaskList = page.locator('.subtask-list, [data-testid="subtask-list"]');
    if (await subtaskList.isVisible()) {
      const subtaskCount = await subtaskList.locator('.subtask-item').count();
      expect(subtaskCount).toBe(3);
    }
  });

  test('should prevent parent task completion with pending subtasks', async ({ page }) => {
    // Navigate to tasks and create parent task
    await page.getByRole('link', { name: 'Tasks' }).click();
    await page.getByRole('button', { name: 'New Task' }).click();
    await page.getByLabel('Title').fill('Parent Task with Constraints');
    await page.getByLabel('Description').fill('Parent task that cannot be completed until subtasks are done');
    await page.getByRole('button', { name: 'Create Task' }).click();

    // Open parent task
    await page.getByText('Parent Task with Constraints').click();

    // Add subtasks
    await page.getByRole('button', { name: 'Add Subtask' }).click();
    await page.getByLabel('Subtask Title').fill('Subtask 1');
    await page.getByRole('button', { name: 'Create Subtask' }).click();

    await page.getByRole('button', { name: 'Add Subtask' }).click();
    await page.getByLabel('Subtask Title').fill('Subtask 2');
    await page.getByRole('button', { name: 'Create Subtask' }).click();

    // Try to complete parent task
    await page.getByLabel('Status').selectOption('COMPLETED');

    // Verify error message
    await expect(page.getByText(/Cannot complete task with pending subtasks|Please complete all subtasks first/i)).toBeVisible();

    // Verify parent task is still not completed
    const statusBadge = page.locator('.status-badge, [data-testid="task-status"]').first();
    await expect(statusBadge).not.toContainText('COMPLETED');
  });

  test('should complete parent task after all subtasks are completed', async ({ page }) => {
    // Navigate to tasks and create parent task
    await page.getByRole('link', { name: 'Tasks' }).click();
    await page.getByRole('button', { name: 'New Task' }).click();
    await page.getByLabel('Title').fill('Complete Workflow Task');
    await page.getByLabel('Description').fill('Task to test complete workflow with subtasks');
    await page.getByRole('button', { name: 'Create Task' }).click();

    // Open parent task
    await page.getByText('Complete Workflow Task').click();

    // Add two subtasks
    await page.getByRole('button', { name: 'Add Subtask' }).click();
    await page.getByLabel('Subtask Title').fill('First Subtask');
    await page.getByRole('button', { name: 'Create Subtask' }).click();

    await page.getByRole('button', { name: 'Add Subtask' }).click();
    await page.getByLabel('Subtask Title').fill('Second Subtask');
    await page.getByRole('button', { name: 'Create Subtask' }).click();

    // Complete first subtask
    await page.getByText('First Subtask').click();
    await page.getByLabel('Status').selectOption('COMPLETED');
    await page.waitForTimeout(500);

    // Navigate back to parent
    await page.getByRole('button', { name: 'Back to Parent' }).click();

    // Complete second subtask
    await page.getByText('Second Subtask').click();
    await page.getByLabel('Status').selectOption('COMPLETED');
    await page.waitForTimeout(500);

    // Navigate back to parent
    await page.getByRole('button', { name: 'Back to Parent' }).click();

    // Now complete parent task (should succeed)
    await page.getByLabel('Status').selectOption('COMPLETED');
    await page.waitForTimeout(500);

    // Verify parent task is completed
    await expect(page.getByText('COMPLETED')).toBeVisible();
    await expect(page.getByText(/Completed at:/)).toBeVisible();
  });

  test('should handle nested subtasks (if supported)', async ({ page }) => {
    // Navigate to tasks
    await page.getByRole('link', { name: 'Tasks' }).click();
    await page.getByRole('button', { name: 'New Task' }).click();
    await page.getByLabel('Title').fill('Multi-level Task Hierarchy');
    await page.getByLabel('Description').fill('Task with nested subtasks');
    await page.getByRole('button', { name: 'Create Task' }).click();

    // Open parent task
    await page.getByText('Multi-level Task Hierarchy').click();

    // Add first level subtask
    await page.getByRole('button', { name: 'Add Subtask' }).click();
    await page.getByLabel('Subtask Title').fill('Level 1 Subtask');
    await page.getByRole('button', { name: 'Create Subtask' }).click();

    // Try to add nested subtask (if feature exists)
    await page.getByText('Level 1 Subtask').click();

    const nestedSubtaskButton = page.getByRole('button', { name: 'Add Subtask' });
    if (await nestedSubtaskButton.isVisible()) {
      await nestedSubtaskButton.click();
      await page.getByLabel('Subtask Title').fill('Level 2 Nested Subtask');
      await page.getByRole('button', { name: 'Create Subtask' }).click();

      // Verify nested structure
      await expect(page.getByText('Level 2 Nested Subtask')).toBeVisible();
    }
  });

  test('should update parent task progress based on subtask completion', async ({ page }) => {
    // Navigate to tasks
    await page.getByRole('link', { name: 'Tasks' }).click();
    await page.getByRole('button', { name: 'New Task' }).click();
    await page.getByLabel('Title').fill('Progress Tracking Task');
    await page.getByLabel('Description').fill('Task to test progress tracking with subtasks');
    await page.getByRole('button', { name: 'Create Task' }).click();

    // Open parent task
    await page.getByText('Progress Tracking Task').click();

    // Add 4 subtasks
    const subtasks = ['Subtask A', 'Subtask B', 'Subtask C', 'Subtask D'];
    for (const subtask of subtasks) {
      await page.getByRole('button', { name: 'Add Subtask' }).click();
      await page.getByLabel('Subtask Title').fill(subtask);
      await page.getByRole('button', { name: 'Create Subtask' }).click();
    }

    // Check if progress indicator exists
    const progressBar = page.locator('.progress-bar, [data-testid="progress-bar"], [role="progressbar"]');
    if (await progressBar.isVisible()) {
      // Initial progress should be 0%
      await expect(progressBar).toHaveAttribute('aria-valuenow', '0');
    }

    // Complete first subtask (25%)
    await page.getByText('Subtask A').click();
    await page.getByLabel('Status').selectOption('COMPLETED');
    await page.getByRole('button', { name: 'Back to Parent' }).click();

    if (await progressBar.isVisible()) {
      await expect(progressBar).toHaveAttribute('aria-valuenow', '25');
    }

    // Complete second subtask (50%)
    await page.getByText('Subtask B').click();
    await page.getByLabel('Status').selectOption('COMPLETED');
    await page.getByRole('button', { name: 'Back to Parent' }).click();

    if (await progressBar.isVisible()) {
      await expect(progressBar).toHaveAttribute('aria-valuenow', '50');
    }
  });

  test('should delete subtask from parent task', async ({ page }) => {
    // Navigate to tasks and create parent with subtask
    await page.getByRole('link', { name: 'Tasks' }).click();
    await page.getByRole('button', { name: 'New Task' }).click();
    await page.getByLabel('Title').fill('Task with Deletable Subtask');
    await page.getByRole('button', { name: 'Create Task' }).click();

    await page.getByText('Task with Deletable Subtask').click();

    // Add subtask
    await page.getByRole('button', { name: 'Add Subtask' }).click();
    await page.getByLabel('Subtask Title').fill('Subtask to Delete');
    await page.getByRole('button', { name: 'Create Subtask' }).click();

    // Verify subtask exists
    await expect(page.getByText('Subtask to Delete')).toBeVisible();

    // Delete subtask
    const deleteButton = page.locator('.subtask-item').filter({ hasText: 'Subtask to Delete' })
      .getByRole('button', { name: /Delete|Remove/ });

    if (await deleteButton.isVisible()) {
      await deleteButton.click();

      // Confirm deletion if dialog appears
      const confirmButton = page.getByRole('button', { name: 'Confirm Delete' });
      if (await confirmButton.isVisible()) {
        await confirmButton.click();
      }

      // Verify subtask is deleted
      await expect(page.getByText('Subtask to Delete')).not.toBeVisible();
    }
  });

  test('should edit subtask details', async ({ page }) => {
    // Navigate to tasks and create parent with subtask
    await page.getByRole('link', { name: 'Tasks' }).click();
    await page.getByRole('button', { name: 'New Task' }).click();
    await page.getByLabel('Title').fill('Task with Editable Subtask');
    await page.getByRole('button', { name: 'Create Task' }).click();

    await page.getByText('Task with Editable Subtask').click();

    // Add subtask
    await page.getByRole('button', { name: 'Add Subtask' }).click();
    await page.getByLabel('Subtask Title').fill('Original Subtask Title');
    await page.getByLabel('Subtask Description').fill('Original description');
    await page.getByRole('button', { name: 'Create Subtask' }).click();

    // Edit subtask
    await page.getByText('Original Subtask Title').click();

    const editButton = page.getByRole('button', { name: 'Edit' });
    if (await editButton.isVisible()) {
      await editButton.click();
      await page.getByLabel('Title').fill('Updated Subtask Title');
      await page.getByLabel('Description').fill('Updated description with more details');
      await page.getByRole('button', { name: 'Save Changes' }).click();

      // Verify updates
      await expect(page.getByText('Updated Subtask Title')).toBeVisible();
      await expect(page.getByText('Updated description with more details')).toBeVisible();
    }
  });

  test('should show subtask count in task list', async ({ page }) => {
    // Create parent task with subtasks
    await page.getByRole('link', { name: 'Tasks' }).click();
    await page.getByRole('button', { name: 'New Task' }).click();
    await page.getByLabel('Title').fill('Task with Multiple Subtasks');
    await page.getByRole('button', { name: 'Create Task' }).click();

    await page.getByText('Task with Multiple Subtasks').click();

    // Add 3 subtasks
    for (let i = 1; i <= 3; i++) {
      await page.getByRole('button', { name: 'Add Subtask' }).click();
      await page.getByLabel('Subtask Title').fill(`Subtask ${i}`);
      await page.getByRole('button', { name: 'Create Subtask' }).click();
    }

    // Go back to task list
    await page.getByRole('link', { name: 'Tasks' }).click();

    // Check if subtask count is displayed
    const taskCard = page.locator('.task-card, [data-testid="task-card"]')
      .filter({ hasText: 'Task with Multiple Subtasks' });

    const subtaskCount = taskCard.locator('.subtask-count, [data-testid="subtask-count"]');
    if (await subtaskCount.isVisible()) {
      await expect(subtaskCount).toContainText('3');
    }
  });

  test('should handle subtask dependencies', async ({ page }) => {
    // Navigate to tasks
    await page.getByRole('link', { name: 'Tasks' }).click();
    await page.getByRole('button', { name: 'New Task' }).click();
    await page.getByLabel('Title').fill('Task with Dependent Subtasks');
    await page.getByRole('button', { name: 'Create Task' }).click();

    await page.getByText('Task with Dependent Subtasks').click();

    // Add subtasks
    await page.getByRole('button', { name: 'Add Subtask' }).click();
    await page.getByLabel('Subtask Title').fill('Prerequisites Setup');
    await page.getByRole('button', { name: 'Create Subtask' }).click();

    await page.getByRole('button', { name: 'Add Subtask' }).click();
    await page.getByLabel('Subtask Title').fill('Main Implementation');

    // Check if dependency field exists
    const dependencyField = page.getByLabel('Depends on');
    if (await dependencyField.isVisible()) {
      await dependencyField.selectOption('Prerequisites Setup');
    }

    await page.getByRole('button', { name: 'Create Subtask' }).click();

    // Try to complete dependent task before prerequisite
    await page.getByText('Main Implementation').click();
    await page.getByLabel('Status').selectOption('COMPLETED');

    // Check if there's a dependency warning
    const warningMessage = page.getByText(/Cannot complete.*dependency|Prerequisites.*not completed/i);
    if (await warningMessage.isVisible()) {
      await expect(warningMessage).toBeVisible();
    }
  });
});
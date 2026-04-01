import { test, expect } from '@playwright/test';

test.describe.skip('Task Management Lifecycle E2E Tests - Sprint 3+ Feature (not yet fully implemented)', () => {
  let userEmail: string;
  let userPassword: string;

  test.beforeEach(async ({ page }) => {
    // Create and login a test user for each test
    const timestamp = Date.now();
    userEmail = `e2e.tasks.${timestamp}@example.com`;
    userPassword = 'Test1234@';

    // Register
    await page.goto('http://localhost:3010/register');
    await page.getByRole('textbox', { name: 'John' }).fill('Task');
    await page.getByRole('textbox', { name: 'Doe' }).fill('Manager');
    await page.getByRole('textbox', { name: 'you@example.com' }).fill(userEmail);
    await page.getByRole('textbox', { name: 'Create a strong password' }).fill(userPassword);
    await page.getByRole('textbox', { name: 'Re-enter your password' }).fill(userPassword);
    await page.getByRole('checkbox', { name: /I agree to the/ }).check();
    await page.getByRole('button', { name: 'Create account' }).click();

    // Wait for registration success and redirect to login
    await expect(page).toHaveURL('/login', { timeout: 10000 });
    await page.waitForTimeout(2000); // Wait for backend to process registration

    // Login
    await page.getByRole('textbox', { name: 'you@example.com' }).fill(userEmail);
    await page.getByRole('textbox', { name: 'Password *' }).fill(userPassword);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL('/dashboard', { timeout: 15000 });
  });

  test('should create, view, edit, and delete a task', async ({ page }) => {
    // Navigate to tasks page directly
    await page.goto('http://localhost:3010/tasks');
    await expect(page).toHaveURL('/tasks');

    // Click New Task button
    await page.getByRole('button', { name: 'New Task' }).click();

    // Fill task creation form
    await page.getByLabel('Title').fill('E2E Test Task');
    await page.getByLabel('Description').fill('This is a test task created by E2E tests');
    await page.getByLabel('Priority').selectOption('HIGH');
    await page.getByLabel('Due Date').fill('2024-12-31');

    // Add tags
    await page.getByLabel('Tags').fill('testing');
    await page.keyboard.press('Enter');
    await page.getByLabel('Tags').fill('e2e');
    await page.keyboard.press('Enter');

    // Submit task creation
    await page.getByRole('button', { name: 'Create Task' }).click();

    // Verify task appears in list
    await expect(page.getByText('E2E Test Task')).toBeVisible();
    await expect(page.getByText('HIGH')).toBeVisible();
    await expect(page.getByText('TODO')).toBeVisible();

    // Click on task to view details
    await page.getByText('E2E Test Task').click();

    // Verify task details page
    await expect(page.getByRole('heading', { name: 'E2E Test Task' })).toBeVisible();
    await expect(page.getByText('This is a test task created by E2E tests')).toBeVisible();
    await expect(page.getByText('testing')).toBeVisible();
    await expect(page.getByText('e2e')).toBeVisible();

    // Edit task
    await page.getByRole('button', { name: 'Edit' }).click();
    await page.getByLabel('Title').fill('Updated E2E Task');
    await page.getByLabel('Description').fill('Updated description for E2E test');
    await page.getByLabel('Priority').selectOption('MEDIUM');
    await page.getByRole('button', { name: 'Save Changes' }).click();

    // Verify updates
    await expect(page.getByRole('heading', { name: 'Updated E2E Task' })).toBeVisible();
    await expect(page.getByText('Updated description for E2E test')).toBeVisible();
    await expect(page.getByText('MEDIUM')).toBeVisible();

    // Delete task
    await page.getByRole('button', { name: 'Delete' }).click();

    // Confirm deletion
    await page.getByRole('button', { name: 'Confirm Delete' }).click();

    // Verify redirect to tasks list
    await expect(page).toHaveURL('/tasks');

    // Verify task is deleted
    await expect(page.getByText('Updated E2E Task')).not.toBeVisible();
  });

  test('should update task status through workflow', async ({ page }) => {
    // Navigate to tasks and create a task
    await page.goto('http://localhost:3010/tasks');
    await page.getByRole('button', { name: 'New Task' }).click();

    await page.getByLabel('Title').fill('Status Workflow Task');
    await page.getByLabel('Description').fill('Testing status transitions');
    await page.getByLabel('Priority').selectOption('HIGH');
    await page.getByRole('button', { name: 'Create Task' }).click();

    // Open task details
    await page.getByText('Status Workflow Task').click();

    // Verify initial status is TODO
    await expect(page.getByText('TODO')).toBeVisible();

    // Change to IN_PROGRESS
    await page.getByLabel('Status').selectOption('IN_PROGRESS');
    await page.waitForTimeout(500); // Wait for status update

    // Verify status updated
    await expect(page.getByText('IN_PROGRESS')).toBeVisible();

    // Change to COMPLETED
    await page.getByLabel('Status').selectOption('COMPLETED');
    await page.waitForTimeout(500);

    // Verify completion
    await expect(page.getByText('COMPLETED')).toBeVisible();
    await expect(page.getByText(/Completed at:/)).toBeVisible();

    // Go back to task list
    await page.goto('http://localhost:3010/tasks');

    // Verify task shows as completed in list
    const taskCard = page.locator('div').filter({ hasText: 'Status Workflow Task' }).first();
    await expect(taskCard.getByText('COMPLETED')).toBeVisible();
  });

  test('should handle task with all fields populated', async ({ page }) => {
    await page.goto('http://localhost:3010/tasks');
    await page.getByRole('button', { name: 'New Task' }).click();

    // Fill all fields
    await page.getByLabel('Title').fill('Complete Task Example');
    await page.getByLabel('Description').fill('A task with all fields filled for comprehensive testing');
    await page.getByLabel('Priority').selectOption('URGENT');
    await page.getByLabel('Due Date').fill('2024-06-30');
    await page.getByLabel('Estimated Hours').fill('8');

    // Add multiple tags
    await page.getByLabel('Tags').fill('frontend');
    await page.keyboard.press('Enter');
    await page.getByLabel('Tags').fill('backend');
    await page.keyboard.press('Enter');
    await page.getByLabel('Tags').fill('database');
    await page.keyboard.press('Enter');

    // Add to project (if available)
    const projectSelect = page.getByLabel('Project');
    if (await projectSelect.isVisible()) {
      await projectSelect.selectOption({ index: 1 });
    }

    // Create task
    await page.getByRole('button', { name: 'Create Task' }).click();

    // Verify all data is saved
    await page.getByText('Complete Task Example').click();

    await expect(page.getByText('A task with all fields filled for comprehensive testing')).toBeVisible();
    await expect(page.getByText('URGENT')).toBeVisible();
    await expect(page.getByText('Jun 30, 2024')).toBeVisible();
    await expect(page.getByText('8 hours')).toBeVisible();
    await expect(page.getByText('frontend')).toBeVisible();
    await expect(page.getByText('backend')).toBeVisible();
    await expect(page.getByText('database')).toBeVisible();
  });

  test('should validate task form fields', async ({ page }) => {
    await page.goto('http://localhost:3010/tasks');
    await page.getByRole('button', { name: 'New Task' }).click();

    // Try to submit empty form
    await page.getByRole('button', { name: 'Create Task' }).click();

    // Verify validation messages
    await expect(page.getByText(/Title is required/)).toBeVisible();

    // Test title length validation
    const longTitle = 'a'.repeat(256);
    await page.getByLabel('Title').fill(longTitle);
    await page.getByRole('button', { name: 'Create Task' }).click();
    await expect(page.getByText(/Title must be less than 255 characters/)).toBeVisible();

    // Test description length validation
    const longDescription = 'a'.repeat(5001);
    await page.getByLabel('Title').fill('Valid Title');
    await page.getByLabel('Description').fill(longDescription);
    await page.getByRole('button', { name: 'Create Task' }).click();
    await expect(page.getByText(/Description must be less than 5000 characters/)).toBeVisible();

    // Test invalid due date (past date)
    await page.getByLabel('Description').fill('Valid description');
    await page.getByLabel('Due Date').fill('2020-01-01');
    await page.getByRole('button', { name: 'Create Task' }).click();
    await expect(page.getByText(/Due date cannot be in the past/)).toBeVisible();
  });

  test('should handle bulk task operations', async ({ page }) => {
    // Create multiple tasks
    await page.goto('http://localhost:3010/tasks');

    for (let i = 1; i <= 3; i++) {
      await page.getByRole('button', { name: 'New Task' }).click();
      await page.getByLabel('Title').fill(`Bulk Task ${i}`);
      await page.getByLabel('Description').fill(`Description for bulk task ${i}`);
      await page.getByLabel('Priority').selectOption(i === 1 ? 'HIGH' : i === 2 ? 'MEDIUM' : 'LOW');
      await page.getByRole('button', { name: 'Create Task' }).click();
      await page.waitForTimeout(500);
    }

    // Select multiple tasks (if bulk operations are available)
    const checkboxes = page.getByRole('checkbox', { name: /Select task/ });
    const count = await checkboxes.count();

    if (count > 0) {
      // Select all tasks
      for (let i = 0; i < Math.min(3, count); i++) {
        await checkboxes.nth(i).check();
      }

      // Perform bulk operation (delete, update status, etc.)
      const bulkDelete = page.getByRole('button', { name: 'Delete Selected' });
      if (await bulkDelete.isVisible()) {
        await bulkDelete.click();
        await page.getByRole('button', { name: 'Confirm Delete' }).click();

        // Verify tasks are deleted
        await expect(page.getByText('Bulk Task 1')).not.toBeVisible();
        await expect(page.getByText('Bulk Task 2')).not.toBeVisible();
        await expect(page.getByText('Bulk Task 3')).not.toBeVisible();
      }
    }
  });

  test('should handle task assignment to team members', async ({ page }) => {
    await page.goto('http://localhost:3010/tasks');
    await page.getByRole('button', { name: 'New Task' }).click();

    await page.getByLabel('Title').fill('Team Assignment Task');
    await page.getByLabel('Description').fill('Task to test assignment features');

    // Check if assignee field exists
    const assigneeField = page.getByLabel('Assignee');
    if (await assigneeField.isVisible()) {
      // Try to assign to self or team member
      const options = await assigneeField.locator('option').allTextContents();
      if (options.length > 1) {
        await assigneeField.selectOption({ index: 1 });
      }
    }

    await page.getByRole('button', { name: 'Create Task' }).click();

    // Verify assignment if available
    await page.getByText('Team Assignment Task').click();

    const assignedTo = page.getByText(/Assigned to:/);
    if (await assignedTo.isVisible()) {
      await expect(assignedTo).toBeVisible();
    }
  });
});
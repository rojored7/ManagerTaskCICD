import { test, expect } from '@playwright/test';

/**
 * Project Management E2E Tests
 * Sprint 3 - Validates complete project management flow
 */

test.describe.skip('Project Management E2E Tests - Sprint 3+ Feature (not yet implemented)', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to app
    await page.goto('http://localhost:3010');

    // Register and login
    const timestamp = Date.now();
    const testEmail = `test-${timestamp}@example.com`;

    // Click Get Started Free to go to register
    await page.getByRole('link', { name: 'Get Started Free' }).click();
    await expect(page).toHaveURL('/register');

    // Fill registration form
    await page.getByRole('textbox', { name: 'John' }).fill('Test');
    await page.getByRole('textbox', { name: 'Doe' }).fill('User');
    await page.getByRole('textbox', { name: 'you@example.com' }).fill(testEmail);
    await page.getByRole('textbox', { name: 'Create a strong password' }).fill('Test1234@');
    await page.getByRole('textbox', { name: 'Re-enter your password' }).fill('Test1234@');
    await page.getByRole('checkbox', { name: /I agree to the/ }).check();
    await page.getByRole('button', { name: 'Create account' }).click();

    // Login after registration
    await expect(page).toHaveURL('/login');
    await page.waitForTimeout(2000); // Wait for backend registration

    // Fill login form
    const emailInput = page.getByRole('textbox', { name: 'you@example.com' });
    await emailInput.clear();
    await emailInput.fill(testEmail);

    const passwordInput = page.getByRole('textbox', { name: 'Password *' });
    await passwordInput.clear();
    await passwordInput.fill('Test1234@');

    await page.getByRole('button', { name: 'Sign in' }).click();

    // Wait for dashboard
    await expect(page).toHaveURL('/dashboard', { timeout: 15000 });
  });

  test('should create a new project', async ({ page }) => {
    // Navigate to projects (if there's a projects link/button)
    const projectsLink = page.locator('text=Projects').or(page.locator('[href*="projects"]')).first();
    if (await projectsLink.isVisible()) {
      await projectsLink.click();
    }

    // Click create project button
    await page.click('button:has-text("New Project"), button:has-text("Create Project"), button:has-text("Add Project")');

    // Fill project form
    await page.fill('input[name="name"]', 'Test Project E2E');
    await page.fill('textarea[name="description"]', 'A test project created via E2E');

    // Submit form
    await page.click('button[type="submit"]:has-text("Create"), button:has-text("Save")');

    // Verify project appears in list
    await expect(page.locator('text=Test Project E2E')).toBeVisible({ timeout: 5000 });
  });

  test('should list projects', async ({ page }) => {
    // Create a project first
    const projectsLink = page.locator('text=Projects').or(page.locator('[href*="projects"]')).first();
    if (await projectsLink.isVisible()) {
      await projectsLink.click();
    }

    await page.click('button:has-text("New Project"), button:has-text("Create Project"), button:has-text("Add Project")');
    await page.fill('input[name="name"]', 'List Test Project');
    await page.click('button[type="submit"]:has-text("Create"), button:has-text("Save")');

    // Verify project in list
    await expect(page.locator('text=List Test Project')).toBeVisible();
  });

  test('should edit project', async ({ page }) => {
    // Create a project
    const projectsLink = page.locator('text=Projects').or(page.locator('[href*="projects"]')).first();
    if (await projectsLink.isVisible()) {
      await projectsLink.click();
    }

    await page.click('button:has-text("New Project"), button:has-text("Create Project"), button:has-text("Add Project")');
    await page.fill('input[name="name"]', 'Edit Test Project');
    await page.click('button[type="submit"]:has-text("Create"), button:has-text("Save")');

    // Click on project to open
    await page.click('text=Edit Test Project');

    // Click edit button
    await page.click('button:has-text("Edit"), [aria-label="Edit project"]');

    // Update name
    await page.fill('input[name="name"]', 'Updated Project Name');
    await page.click('button[type="submit"]:has-text("Save"), button:has-text("Update")');

    // Verify updated name
    await expect(page.locator('text=Updated Project Name')).toBeVisible({ timeout: 5000 });
  });

  test('should delete project', async ({ page }) => {
    // Create a project
    const projectsLink = page.locator('text=Projects').or(page.locator('[href*="projects"]')).first();
    if (await projectsLink.isVisible()) {
      await projectsLink.click();
    }

    await page.click('button:has-text("New Project"), button:has-text("Create Project"), button:has-text("Add Project")');
    await page.fill('input[name="name"]', 'Delete Test Project');
    await page.click('button[type="submit"]:has-text("Create"), button:has-text("Save")');

    // Wait for project to appear
    await page.waitForSelector('text=Delete Test Project');

    // Click delete button (could be in dropdown or direct)
    const deleteButton = page.locator('button:has-text("Delete")').or(page.locator('[aria-label="Delete project"]'));
    await deleteButton.click();

    // Confirm deletion if modal appears
    const confirmButton = page.locator('button:has-text("Confirm"), button:has-text("Delete")').last();
    if (await confirmButton.isVisible({ timeout: 2000 })) {
      await confirmButton.click();
    }

    // Verify project is removed
    await expect(page.locator('text=Delete Test Project')).not.toBeVisible({ timeout: 5000 });
  });

  test('should filter projects', async ({ page }) => {
    // Create multiple projects
    const projectsLink = page.locator('text=Projects').or(page.locator('[href*="projects"]')).first();
    if (await projectsLink.isVisible()) {
      await projectsLink.click();
    }

    // Create project 1
    await page.click('button:has-text("New Project"), button:has-text("Create Project")');
    await page.fill('input[name="name"]', 'Alpha Project');
    await page.click('button[type="submit"]:has-text("Create"), button:has-text("Save")');
    await page.waitForTimeout(500);

    // Create project 2
    await page.click('button:has-text("New Project"), button:has-text("Create Project")');
    await page.fill('input[name="name"]', 'Beta Project');
    await page.click('button[type="submit"]:has-text("Create"), button:has-text("Save")');
    await page.waitForTimeout(500);

    // Filter projects
    const searchInput = page.locator('input[placeholder*="Search"], input[type="search"]');
    if (await searchInput.isVisible()) {
      await searchInput.fill('Alpha');

      // Verify filtered results
      await expect(page.locator('text=Alpha Project')).toBeVisible();
      await expect(page.locator('text=Beta Project')).not.toBeVisible();
    }
  });
});

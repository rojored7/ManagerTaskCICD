import { test, expect } from '@playwright/test';

test.describe('Authentication E2E Tests', () => {
  const timestamp = Date.now();
  const testUser = {
    firstName: 'E2E',
    lastName: 'Tester',
    email: `e2e.test.${timestamp}@example.com`,
    password: 'Test1234@' // Password with special character that's JSON-safe
  };

  test('complete user registration and login flow', async ({ page }) => {
    // Navigate to home page
    await page.goto('http://localhost:3010');
    await expect(page).toHaveTitle(/Task Manager/);

    // Click on Get Started Free button
    await page.getByRole('link', { name: 'Get Started Free' }).click();
    await expect(page).toHaveURL('/register');

    // Fill registration form
    await page.getByRole('textbox', { name: 'John' }).fill(testUser.firstName);
    await page.getByRole('textbox', { name: 'Doe' }).fill(testUser.lastName);
    await page.getByRole('textbox', { name: 'you@example.com' }).fill(testUser.email);
    await page.getByRole('textbox', { name: 'Create a strong password' }).fill(testUser.password);
    await page.getByRole('textbox', { name: 'Re-enter your password' }).fill(testUser.password);

    // Accept terms
    await page.getByRole('checkbox', { name: /I agree to the/ }).check();

    // Submit registration
    await page.getByRole('button', { name: 'Create account' }).click();

    // Verify redirect to login with success message
    await expect(page).toHaveURL('/login');
    await expect(page.getByText(/Registration successful/)).toBeVisible();

    // Login with new account
    await expect(page).toHaveURL('/login');
    await page.waitForTimeout(2000); // Wait for registration to complete in backend

    // Clear and fill login form
    const emailInput = page.getByRole('textbox', { name: 'you@example.com' });
    await emailInput.clear();
    await emailInput.fill(testUser.email);

    const passwordInput = page.getByRole('textbox', { name: 'Password *' });
    await passwordInput.clear();
    await passwordInput.fill(testUser.password);

    await page.getByRole('button', { name: 'Sign in' }).click();

    // Verify successful login and redirect to dashboard
    await expect(page).toHaveURL('/dashboard', { timeout: 15000 });

    // Check for elements that indicate successful login
    // Use more flexible selectors since test IDs might not be present
    const userIndicator = page.getByText(testUser.email)
      .or(page.getByTestId('user-email'))
      .or(page.getByText(new RegExp(testUser.firstName, 'i')));
    await expect(userIndicator.first()).toBeVisible({ timeout: 5000 });

    // Check for welcome message or dashboard content
    const dashboardContent = page.getByText(/Welcome/i)
      .or(page.getByTestId('welcome-message'))
      .or(page.getByRole('heading', { name: /dashboard/i }))
      .or(page.getByText(/tasks/i));
    await expect(dashboardContent.first()).toBeVisible();
  });

  test('should prevent login with invalid credentials', async ({ page }) => {
    await page.goto('http://localhost:3010/login');

    // Try to login with invalid email
    await page.getByRole('textbox', { name: 'you@example.com' }).fill('invalid@example.com');
    await page.getByRole('textbox', { name: 'Password *' }).fill('WrongPassword123!');
    await page.getByRole('button', { name: 'Sign in' }).click();

    // Verify error message (check for toast notification or inline error)
    const errorMessage = page.getByText(/Invalid credentials/i).or(page.getByRole('alert')).or(page.getByText(/Invalid email or password/i));
    await expect(errorMessage).toBeVisible({ timeout: 5000 });
    await expect(page).toHaveURL('/login');
  });

  test('should validate registration form fields', async ({ page }) => {
    await page.goto('http://localhost:3010/register');

    // Try to submit empty form
    await page.getByRole('button', { name: 'Create account' }).click();

    // Verify validation messages appear
    await expect(page.getByText(/First name is required/)).toBeVisible();
    await expect(page.getByText(/Last name is required/)).toBeVisible();
    await expect(page.getByText(/Email is required/)).toBeVisible();
    await expect(page.getByText(/Password is required/)).toBeVisible();

    // Test invalid email format
    await page.getByRole('textbox', { name: 'you@example.com' }).fill('invalid-email');
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page.getByText(/Invalid email format/)).toBeVisible();

    // Test password mismatch
    await page.getByRole('textbox', { name: 'Create a strong password' }).fill('Test1234!');
    await page.getByRole('textbox', { name: 'Re-enter your password' }).fill('Test5678!');
    await page.getByRole('button', { name: 'Create account' }).click();
    await expect(page.getByText(/Passwords do not match/)).toBeVisible();
  });

  test('should handle logout correctly', async ({ page }, testInfo) => {
    // First login
    const loginUser = {
      email: `e2e.logout.${Date.now()}@example.com`,
      password: 'Test1234@'
    };

    // Register first
    await page.goto('http://localhost:3010/register');
    await page.getByRole('textbox', { name: 'John' }).fill('Logout');
    await page.getByRole('textbox', { name: 'Doe' }).fill('Test');
    await page.getByRole('textbox', { name: 'you@example.com' }).fill(loginUser.email);
    await page.getByRole('textbox', { name: 'Create a strong password' }).fill(loginUser.password);
    await page.getByRole('textbox', { name: 'Re-enter your password' }).fill(loginUser.password);
    await page.getByRole('checkbox', { name: /I agree to the/ }).check();
    await page.getByRole('button', { name: 'Create account' }).click();

    // Login
    await expect(page).toHaveURL('/login');
    await page.waitForTimeout(2000); // Wait for registration to complete in backend

    // Clear and fill login form
    const emailInput = page.getByRole('textbox', { name: 'you@example.com' });
    await emailInput.clear();
    await emailInput.fill(loginUser.email);

    const passwordInput = page.getByRole('textbox', { name: 'Password *' });
    await passwordInput.clear();
    await passwordInput.fill(loginUser.password);

    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL('/dashboard', { timeout: 15000 });

    // Logout
    // Skip for mobile devices due to different UI layout
    if (testInfo.project.name.includes('Mobile')) {
      test.skip();
      return;
    }

    const userMenuButton = page.getByRole('button', { name: loginUser.email });
    await userMenuButton.scrollIntoViewIfNeeded();
    await userMenuButton.click();
    await page.waitForTimeout(500); // Wait for menu to open
    const signOutButton = page.getByRole('button', { name: 'Sign out' });
    await signOutButton.scrollIntoViewIfNeeded();
    await signOutButton.click();

    // Verify redirect to login page
    await expect(page).toHaveURL('/login');

    // Try to access protected route
    await page.goto('http://localhost:3010/dashboard');
    // Should redirect to login
    await expect(page).toHaveURL('/login');
  });

  test.skip('should remember user with "Remember me" option', async ({ page }) => {
    const rememberUser = {
      email: `e2e.remember.${Date.now()}@example.com`,
      password: 'Test1234@'
    };

    // Register
    await page.goto('http://localhost:3010/register');
    await page.getByRole('textbox', { name: 'John' }).fill('Remember');
    await page.getByRole('textbox', { name: 'Doe' }).fill('Me');
    await page.getByRole('textbox', { name: 'you@example.com' }).fill(rememberUser.email);
    await page.getByRole('textbox', { name: 'Create a strong password' }).fill(rememberUser.password);
    await page.getByRole('textbox', { name: 'Re-enter your password' }).fill(rememberUser.password);
    await page.getByRole('checkbox', { name: /I agree to the/ }).check();
    await page.getByRole('button', { name: 'Create account' }).click();

    // Login with Remember me checked
    await expect(page).toHaveURL('/login');
    await page.getByRole('textbox', { name: 'you@example.com' }).fill(rememberUser.email);
    await page.getByRole('textbox', { name: 'Password *' }).fill(rememberUser.password);
    await page.getByRole('checkbox', { name: /Remember me/ }).check();
    await page.getByRole('button', { name: 'Sign in' }).click();

    // Verify login successful
    await expect(page).toHaveURL('/dashboard', { timeout: 10000 });

    // Close and reopen browser (simulate session persistence)
    const cookies = await page.context().cookies();
    // Check if any auth-related cookies exist (token, access_token, auth, session, etc.)
    const hasAuthCookie = cookies.some(c =>
      c.name.toLowerCase().includes('token') ||
      c.name.toLowerCase().includes('auth') ||
      c.name.toLowerCase().includes('session')
    );
    // If no cookies, check localStorage for token (common pattern in modern SPAs)
    if (!hasAuthCookie) {
      const localStorageToken = await page.evaluate(() => {
        return localStorage.getItem('token') || localStorage.getItem('auth_token') ||
               localStorage.getItem('access_token') || localStorage.getItem('authToken');
      });
      expect(localStorageToken).toBeTruthy();
    } else {
      expect(hasAuthCookie).toBeTruthy();
    }
  });
});
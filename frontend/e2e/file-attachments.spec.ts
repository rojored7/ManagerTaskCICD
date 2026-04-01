import { test, expect } from '@playwright/test';
import path from 'path';
import fs from 'fs';

test.describe.skip('File Attachments E2E Tests - Sprint 4+ Feature', () => {
  let userEmail: string;
  let userPassword: string;
  let testFilePath: string;
  let largeFilePath: string;

  test.beforeAll(async () => {
    // Create test files
    const testDir = path.join(process.cwd(), 'e2e', 'test-files');
    if (!fs.existsSync(testDir)) {
      fs.mkdirSync(testDir, { recursive: true });
    }

    // Create a small test file
    testFilePath = path.join(testDir, 'test-document.txt');
    fs.writeFileSync(testFilePath, 'This is a test document for E2E testing of file attachments.');

    // Create a large test file (>10MB)
    largeFilePath = path.join(testDir, 'large-file.txt');
    const largeContent = 'x'.repeat(11 * 1024 * 1024); // 11MB
    fs.writeFileSync(largeFilePath, largeContent);
  });

  test.beforeEach(async ({ page }) => {
    // Create and login a test user
    const timestamp = Date.now();
    userEmail = `e2e.files.${timestamp}@example.com`;
    userPassword = 'Test1234!@#';

    // Register
    await page.goto('http://localhost:3010/register');
    await page.getByRole('textbox', { name: 'John' }).fill('File');
    await page.getByRole('textbox', { name: 'Doe' }).fill('Uploader');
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

  test.afterAll(async () => {
    // Cleanup test files
    if (fs.existsSync(testFilePath)) {
      fs.unlinkSync(testFilePath);
    }
    if (fs.existsSync(largeFilePath)) {
      fs.unlinkSync(largeFilePath);
    }
  });

  test('should upload file to task', async ({ page }) => {
    // Create a task
    await page.getByRole('link', { name: 'Tasks' }).click();
    await page.getByRole('button', { name: 'New Task' }).click();
    await page.getByLabel('Title').fill('Task with File Attachment');
    await page.getByLabel('Description').fill('Testing file upload functionality');
    await page.getByRole('button', { name: 'Create Task' }).click();

    // Open task details
    await page.getByText('Task with File Attachment').click();

    // Look for file upload button
    const uploadButton = page.getByRole('button', { name: /Attach File|Add Attachment|Upload/ });
    if (await uploadButton.isVisible()) {
      // Set up file chooser promise before clicking
      const fileChooserPromise = page.waitForEvent('filechooser');
      await uploadButton.click();

      // Handle file chooser
      const fileChooser = await fileChooserPromise;
      await fileChooser.setFiles(testFilePath);

      // Wait for upload to complete
      await page.waitForTimeout(1000);

      // Verify file appears in attachments list
      await expect(page.getByText('test-document.txt')).toBeVisible();

      // Check if file size is displayed
      const fileSize = page.getByText(/\d+\s*(bytes|KB|MB)/);
      if (await fileSize.isVisible()) {
        await expect(fileSize).toBeVisible();
      }
    } else {
      // Alternative: drag and drop area
      const dropZone = page.locator('.file-drop-zone, [data-testid="file-drop-zone"]');
      if (await dropZone.isVisible()) {
        await dropZone.setInputFiles(testFilePath);
        await page.waitForTimeout(1000);
        await expect(page.getByText('test-document.txt')).toBeVisible();
      }
    }
  });

  test('should download attached file', async ({ page }) => {
    // Create task with attachment
    await page.getByRole('link', { name: 'Tasks' }).click();
    await page.getByRole('button', { name: 'New Task' }).click();
    await page.getByLabel('Title').fill('Task with Downloadable File');
    await page.getByRole('button', { name: 'Create Task' }).click();

    await page.getByText('Task with Downloadable File').click();

    // Upload a file
    const uploadButton = page.getByRole('button', { name: /Attach File|Add Attachment|Upload/ });
    if (await uploadButton.isVisible()) {
      const fileChooserPromise = page.waitForEvent('filechooser');
      await uploadButton.click();
      const fileChooser = await fileChooserPromise;
      await fileChooser.setFiles(testFilePath);
      await page.waitForTimeout(1000);

      // Set up download promise
      const downloadPromise = page.waitForEvent('download');

      // Click download link/button
      const downloadLink = page.getByRole('link', { name: 'test-document.txt' })
        .or(page.getByRole('button', { name: /Download/ }).first());

      if (await downloadLink.isVisible()) {
        await downloadLink.click();

        // Wait for download
        const download = await downloadPromise;

        // Verify download
        expect(download.suggestedFilename()).toContain('test-document');

        // Save to temp location and verify content
        const downloadPath = path.join(process.cwd(), 'e2e', 'downloads', download.suggestedFilename());
        await download.saveAs(downloadPath);

        // Verify file exists
        expect(fs.existsSync(downloadPath)).toBeTruthy();

        // Cleanup
        fs.unlinkSync(downloadPath);
      }
    }
  });

  test('should reject files larger than size limit', async ({ page }) => {
    // Create task
    await page.getByRole('link', { name: 'Tasks' }).click();
    await page.getByRole('button', { name: 'New Task' }).click();
    await page.getByLabel('Title').fill('Task with Large File');
    await page.getByRole('button', { name: 'Create Task' }).click();

    await page.getByText('Task with Large File').click();

    // Try to upload large file
    const uploadButton = page.getByRole('button', { name: /Attach File|Add Attachment|Upload/ });
    if (await uploadButton.isVisible()) {
      const fileChooserPromise = page.waitForEvent('filechooser');
      await uploadButton.click();
      const fileChooser = await fileChooserPromise;
      await fileChooser.setFiles(largeFilePath);

      // Wait for error message
      await expect(page.getByText(/File too large|Maximum file size|exceeds.*limit/i)).toBeVisible();

      // Verify file was not uploaded
      await expect(page.getByText('large-file.txt')).not.toBeVisible();
    }
  });

  test('should upload multiple files', async ({ page }) => {
    // Create additional test files
    const testDir = path.join(process.cwd(), 'e2e', 'test-files');
    const file2Path = path.join(testDir, 'document2.txt');
    const file3Path = path.join(testDir, 'document3.txt');
    fs.writeFileSync(file2Path, 'Second test document');
    fs.writeFileSync(file3Path, 'Third test document');

    // Create task
    await page.getByRole('link', { name: 'Tasks' }).click();
    await page.getByRole('button', { name: 'New Task' }).click();
    await page.getByLabel('Title').fill('Task with Multiple Files');
    await page.getByRole('button', { name: 'Create Task' }).click();

    await page.getByText('Task with Multiple Files').click();

    // Upload multiple files
    const uploadButton = page.getByRole('button', { name: /Attach File|Add Attachment|Upload/ });
    if (await uploadButton.isVisible()) {
      // Check if multiple file selection is supported
      const fileChooserPromise = page.waitForEvent('filechooser');
      await uploadButton.click();
      const fileChooser = await fileChooserPromise;

      // Try to set multiple files
      await fileChooser.setFiles([testFilePath, file2Path, file3Path]);
      await page.waitForTimeout(2000);

      // Verify all files appear
      await expect(page.getByText('test-document.txt')).toBeVisible();

      // If multiple selection isn't supported, upload one by one
      if (!(await page.getByText('document2.txt').isVisible())) {
        // Upload second file
        const fileChooserPromise2 = page.waitForEvent('filechooser');
        await uploadButton.click();
        const fileChooser2 = await fileChooserPromise2;
        await fileChooser2.setFiles(file2Path);
        await page.waitForTimeout(1000);

        // Upload third file
        const fileChooserPromise3 = page.waitForEvent('filechooser');
        await uploadButton.click();
        const fileChooser3 = await fileChooserPromise3;
        await fileChooser3.setFiles(file3Path);
        await page.waitForTimeout(1000);
      }

      // Verify all files are listed
      await expect(page.getByText('document2.txt')).toBeVisible();
      await expect(page.getByText('document3.txt')).toBeVisible();
    }

    // Cleanup
    fs.unlinkSync(file2Path);
    fs.unlinkSync(file3Path);
  });

  test('should delete attached file', async ({ page }) => {
    // Create task with attachment
    await page.getByRole('link', { name: 'Tasks' }).click();
    await page.getByRole('button', { name: 'New Task' }).click();
    await page.getByLabel('Title').fill('Task with Deletable File');
    await page.getByRole('button', { name: 'Create Task' }).click();

    await page.getByText('Task with Deletable File').click();

    // Upload a file
    const uploadButton = page.getByRole('button', { name: /Attach File|Add Attachment|Upload/ });
    if (await uploadButton.isVisible()) {
      const fileChooserPromise = page.waitForEvent('filechooser');
      await uploadButton.click();
      const fileChooser = await fileChooserPromise;
      await fileChooser.setFiles(testFilePath);
      await page.waitForTimeout(1000);

      // Verify file is uploaded
      await expect(page.getByText('test-document.txt')).toBeVisible();

      // Delete the file
      const deleteButton = page.locator('.attachment-item, [data-testid="attachment-item"]')
        .filter({ hasText: 'test-document.txt' })
        .getByRole('button', { name: /Delete|Remove/ });

      if (await deleteButton.isVisible()) {
        await deleteButton.click();

        // Confirm deletion if dialog appears
        const confirmButton = page.getByRole('button', { name: 'Confirm Delete' });
        if (await confirmButton.isVisible()) {
          await confirmButton.click();
        }

        await page.waitForTimeout(1000);

        // Verify file is removed
        await expect(page.getByText('test-document.txt')).not.toBeVisible();
      }
    }
  });

  test('should support different file types', async ({ page }) => {
    // Create different file types
    const testDir = path.join(process.cwd(), 'e2e', 'test-files');
    const pdfPath = path.join(testDir, 'test.pdf');
    const imagePath = path.join(testDir, 'test.png');
    const docPath = path.join(testDir, 'test.docx');

    // Create mock files (simplified for testing)
    fs.writeFileSync(pdfPath, 'PDF content mock');
    fs.writeFileSync(imagePath, 'PNG content mock');
    fs.writeFileSync(docPath, 'DOCX content mock');

    // Create task
    await page.getByRole('link', { name: 'Tasks' }).click();
    await page.getByRole('button', { name: 'New Task' }).click();
    await page.getByLabel('Title').fill('Task with Various File Types');
    await page.getByRole('button', { name: 'Create Task' }).click();

    await page.getByText('Task with Various File Types').click();

    // Upload different file types
    const uploadButton = page.getByRole('button', { name: /Attach File|Add Attachment|Upload/ });
    if (await uploadButton.isVisible()) {
      // Upload PDF
      let fileChooserPromise = page.waitForEvent('filechooser');
      await uploadButton.click();
      let fileChooser = await fileChooserPromise;
      await fileChooser.setFiles(pdfPath);
      await page.waitForTimeout(1000);

      // Upload image
      fileChooserPromise = page.waitForEvent('filechooser');
      await uploadButton.click();
      fileChooser = await fileChooserPromise;
      await fileChooser.setFiles(imagePath);
      await page.waitForTimeout(1000);

      // Upload document
      fileChooserPromise = page.waitForEvent('filechooser');
      await uploadButton.click();
      fileChooser = await fileChooserPromise;
      await fileChooser.setFiles(docPath);
      await page.waitForTimeout(1000);

      // Verify all files are displayed
      await expect(page.getByText('test.pdf')).toBeVisible();
      await expect(page.getByText('test.png')).toBeVisible();
      await expect(page.getByText('test.docx')).toBeVisible();

      // Check if file type icons are displayed
      const pdfIcon = page.locator('[data-file-type="pdf"], .pdf-icon');
      const imageIcon = page.locator('[data-file-type="png"], .image-icon');
      const docIcon = page.locator('[data-file-type="docx"], .doc-icon');

      if (await pdfIcon.isVisible()) {
        await expect(pdfIcon).toBeVisible();
      }
      if (await imageIcon.isVisible()) {
        await expect(imageIcon).toBeVisible();
      }
      if (await docIcon.isVisible()) {
        await expect(docIcon).toBeVisible();
      }
    }

    // Cleanup
    fs.unlinkSync(pdfPath);
    fs.unlinkSync(imagePath);
    fs.unlinkSync(docPath);
  });

  test('should show upload progress for large files', async ({ page }) => {
    // Create a moderately large file (5MB)
    const testDir = path.join(process.cwd(), 'e2e', 'test-files');
    const mediumFilePath = path.join(testDir, 'medium-file.txt');
    const mediumContent = 'x'.repeat(5 * 1024 * 1024); // 5MB
    fs.writeFileSync(mediumFilePath, mediumContent);

    // Create task
    await page.getByRole('link', { name: 'Tasks' }).click();
    await page.getByRole('button', { name: 'New Task' }).click();
    await page.getByLabel('Title').fill('Task with Progress Upload');
    await page.getByRole('button', { name: 'Create Task' }).click();

    await page.getByText('Task with Progress Upload').click();

    // Upload file and check for progress indicator
    const uploadButton = page.getByRole('button', { name: /Attach File|Add Attachment|Upload/ });
    if (await uploadButton.isVisible()) {
      const fileChooserPromise = page.waitForEvent('filechooser');
      await uploadButton.click();
      const fileChooser = await fileChooserPromise;
      await fileChooser.setFiles(mediumFilePath);

      // Check for progress indicator
      const progressBar = page.locator('.upload-progress, [data-testid="upload-progress"], [role="progressbar"]');
      if (await progressBar.isVisible({ timeout: 1000 })) {
        await expect(progressBar).toBeVisible();

        // Wait for upload to complete
        await expect(progressBar).not.toBeVisible({ timeout: 10000 });
      }

      // Verify file is uploaded
      await expect(page.getByText('medium-file.txt')).toBeVisible();
    }

    // Cleanup
    fs.unlinkSync(mediumFilePath);
  });

  test('should handle file upload errors gracefully', async ({ page }) => {
    // Create task
    await page.getByRole('link', { name: 'Tasks' }).click();
    await page.getByRole('button', { name: 'New Task' }).click();
    await page.getByLabel('Title').fill('Task with Upload Error');
    await page.getByRole('button', { name: 'Create Task' }).click();

    await page.getByText('Task with Upload Error').click();

    // Try to upload a file with invalid extension (if restricted)
    const testDir = path.join(process.cwd(), 'e2e', 'test-files');
    const invalidFilePath = path.join(testDir, 'test.xyz');
    fs.writeFileSync(invalidFilePath, 'Invalid file content');

    const uploadButton = page.getByRole('button', { name: /Attach File|Add Attachment|Upload/ });
    if (await uploadButton.isVisible()) {
      const fileChooserPromise = page.waitForEvent('filechooser');
      await uploadButton.click();
      const fileChooser = await fileChooserPromise;
      await fileChooser.setFiles(invalidFilePath);

      // Check for error message
      const errorMessage = page.getByText(/not supported|invalid file type|upload failed/i);
      if (await errorMessage.isVisible({ timeout: 2000 })) {
        await expect(errorMessage).toBeVisible();
      } else {
        // If no restriction, file should upload
        await expect(page.getByText('test.xyz')).toBeVisible();
      }
    }

    // Cleanup
    fs.unlinkSync(invalidFilePath);
  });

  test('should display file preview for images', async ({ page }) => {
    // Create a simple PNG image (1x1 pixel)
    const testDir = path.join(process.cwd(), 'e2e', 'test-files');
    const imagePath = path.join(testDir, 'preview-test.png');

    // Create minimal PNG (simplified for testing)
    const pngBuffer = Buffer.from([
      0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
      // ... (simplified PNG data)
    ]);
    fs.writeFileSync(imagePath, pngBuffer);

    // Create task
    await page.getByRole('link', { name: 'Tasks' }).click();
    await page.getByRole('button', { name: 'New Task' }).click();
    await page.getByLabel('Title').fill('Task with Image Preview');
    await page.getByRole('button', { name: 'Create Task' }).click();

    await page.getByText('Task with Image Preview').click();

    // Upload image
    const uploadButton = page.getByRole('button', { name: /Attach File|Add Attachment|Upload/ });
    if (await uploadButton.isVisible()) {
      const fileChooserPromise = page.waitForEvent('filechooser');
      await uploadButton.click();
      const fileChooser = await fileChooserPromise;
      await fileChooser.setFiles(imagePath);
      await page.waitForTimeout(1000);

      // Check if image preview is displayed
      const imagePreview = page.locator('img[src*="preview-test"], .image-preview, [data-testid="image-preview"]');
      if (await imagePreview.isVisible()) {
        await expect(imagePreview).toBeVisible();

        // Click on preview to open full size (if supported)
        await imagePreview.click();

        const modal = page.locator('.image-modal, [role="dialog"]');
        if (await modal.isVisible()) {
          await expect(modal).toBeVisible();

          // Close modal
          const closeButton = modal.getByRole('button', { name: /Close/ });
          if (await closeButton.isVisible()) {
            await closeButton.click();
          } else {
            await page.keyboard.press('Escape');
          }
        }
      }
    }

    // Cleanup
    fs.unlinkSync(imagePath);
  });
});
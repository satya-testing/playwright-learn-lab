import { test, expect } from '@playwright/test';

// Chapter 37 · Screenshots and Videos — complete code
// The sandbox logs screenshots instead of saving images; the calls are exactly what you write in a real project.

test.describe('Ch 37 · Screenshots and videos', () => {
  test('37.1 Page and element screenshots', async ({ page }) => {
    await page.goto('/shop');
    await page.screenshot({ path: 'screenshots/login.png', fullPage: true });
    await page.getByRole('button', { name: 'Login' }).screenshot({ path: 'screenshots/login-button.png' });
    console.log('see the Terminal: both screenshots were taken (simulated in the sandbox)');
  });

  test('37.2 Attach a screenshot to the report', async ({ page }) => {
    await page.goto('/todo');
    const shot = await page.screenshot();
    await test.info().attach('todo page', { body: shot, contentType: 'image/png' });
    console.log('attachments on this test →', test.info().attachments.map(a => a.name));
  });

  test('37.3 Config: screenshots, videos and traces', () => {
    console.log("use: { screenshot: 'only-on-failure', video: 'retain-on-failure', trace: 'on-first-retry' }");
    console.log('Videos and traces are recorded per test and shown in the HTML report.');
  });
});

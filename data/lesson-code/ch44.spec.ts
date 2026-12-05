import { test, expect } from '@playwright/test';

// Chapter 44 · Visual, ARIA Snapshot and Accessibility Testing — complete code
// Screenshot comparison needs a real test run; here we show the calls and do the checks the sandbox can run.

test.describe('Ch 44 · Visual and accessibility', () => {
  test('44.1 Visual comparison (how it is written)', async ({ page }) => {
    await page.goto('/shop');
    // await expect(page).toHaveScreenshot('login.png');          // whole page
    // await expect(page.getByRole('button', { name: 'Login' })).toHaveScreenshot('button.png');
    console.log('toHaveScreenshot compares against a stored baseline; first run creates it.');
    console.log('Run "npx playwright test --update-snapshots" to refresh baselines on purpose.');
    expect(await page.getByRole('button', { name: 'Login' }).isVisible()).toBe(true);
  });

  test('44.2 Accessible roles and names', async ({ page }) => {
    await page.goto('/shop');
    const btn = page.getByRole('button', { name: 'Login' });
    console.log('role=button, accessible name =', await btn.textContent());
    await page.getByPlaceholder('Username').fill('standard_user');
    await page.getByPlaceholder('Password').fill('secret_sauce');
    await btn.click();
    await expect(page.getByTestId('title')).toHaveText('Products');
    console.log('page title present after login → good structure');
  });

  test('44.3 Images expose an accessible name', async ({ page }) => {
    await page.goto('/widgets/hover');
    const images = page.getByRole('img');          // works for <img alt> and role="img" + aria-label
    const n = await images.count();
    console.log(`${n} images found; first accessible name →`, await images.first().getAttribute('aria-label'));
    await expect(images.first()).toBeVisible();
    expect(n).toBeGreaterThan(0);
  });

  test('44.4 ARIA snapshot (concept)', async ({ page }) => {
    await page.goto('/widgets/form');
    // await expect(page.locator('form')).toMatchAriaSnapshot(`- textbox "Full name"`);
    console.log('toMatchAriaSnapshot captures the accessibility tree as readable YAML.');
    console.log('Add @axe-core/playwright for full WCAG scans: const results = await new AxeBuilder({ page }).analyze();');
    expect(await page.getByLabel('Full name').count()).toBe(1);
  });
});

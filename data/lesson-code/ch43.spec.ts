import { test, expect, devices } from '@playwright/test';

// Chapter 43 · Emulation — Devices, Location, Timezone and More — complete code

test.describe('Ch 43 · Emulation', () => {
  test('43.1 Device descriptors', () => {
    const d = devices['iPhone 14 Pro'];
    console.log('iPhone 14 Pro →', { viewport: d.viewport, isMobile: d.isMobile, hasTouch: d.hasTouch });
    console.log('Use it in config: projects: [{ name: "mobile", use: { ...devices["iPhone 14 Pro"] } }]');
    expect(d.isMobile).toBe(true);
  });

  test('43.2 Set the viewport and re-check', async ({ page }) => {
    await page.goto('/shop');
    await page.setViewportSize({ width: 375, height: 812 });
    console.log('viewport now →', page.viewportSize());
    expect(page.viewportSize()).toEqual({ width: 375, height: 812 });
  });

  test('43.3 Geolocation, timezone and locale (config)', () => {
    console.log('use: {');
    console.log("  geolocation: { latitude: 48.85, longitude: 2.35 }, permissions: ['geolocation'],");
    console.log("  timezoneId: 'Europe/Paris', locale: 'fr-FR', colorScheme: 'dark'");
    console.log('}');
    console.log('These are context options; set them in playwright.config or context = await browser.newContext({...}).');
  });

  test('43.4 Responsive check across sizes', async ({ page }) => {
    await page.goto('/shop');
    for (const [w, h] of [[1280, 800], [768, 1024], [375, 667]] as const) {
      await page.setViewportSize({ width: w, height: h });
      console.log(`${w}x${h} → login button visible:`, await page.getByRole('button', { name: 'Login' }).isVisible());
    }
  });
});

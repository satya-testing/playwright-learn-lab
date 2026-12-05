import { test, expect } from '@playwright/test';
import { readFileSync } from 'fs';

// Chapter 25 · playwright.config.ts — Deep Dive — complete code

test.describe('Ch 25 · playwright.config.ts', () => {
  test('25.1 The workspace config', () => {
    const text = readFileSync('playwright.config.ts', 'utf-8');
    console.log(text.split('\n').filter(l => /timeout|retries|baseURL|testIdAttribute|trace|screenshot|reporter/.test(l)).map(l => l.trim()).join('\n'));
  });

  test('25.2 How baseURL works', async ({ page, baseURL }) => {
    console.log('baseURL fixture →', baseURL);
    await page.goto('/todo');                 // baseURL + '/todo'
    console.log("page.goto('/todo') →", page.url());
    await expect(page).toHaveURL(`${baseURL}/todo`);
  });

  test('25.3 Test info: timeout and project', async () => {
    const info = test.info();
    console.log('project:', info.project.name, '| timeout:', info.timeout, 'ms | retry #', info.retry);
  });

  test.describe('25.4 Overriding with test.use()', () => {
    test.use({ testIdAttribute: 'id' });     // only for this describe block
    test('getByTestId now reads the id attribute', async ({ page }) => {
      await page.goto('/shop');
      await expect(page.getByTestId('login-button')).toBeVisible();
      console.log("test.use({ testIdAttribute: 'id' }) → getByTestId('login-button') found #login-button");
    });
  });

  test('25.5 Environment variables', () => {
    const env = process.env.TEST_ENV || 'qa';
    const urls: Record<string, string> = { qa: 'https://practice.qa', staging: 'https://staging.example.test' };
    console.log(`TEST_ENV=${env} → baseURL ${urls[env]} | CI=${process.env.CI || 'false'} → retries ${process.env.CI ? 2 : 0}`);
  });
});

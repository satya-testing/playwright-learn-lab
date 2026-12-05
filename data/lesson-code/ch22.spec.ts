import { test, expect } from '@playwright/test';
import { readFileSync, existsSync } from 'fs';

// Chapter 22 · Installation and Project Setup — complete code

test.describe('Ch 22 · Installation and Project Setup', () => {
  test('22.1 Creating a new project', () => {
    ['npm init playwright@latest', 'npx playwright install --with-deps', 'npx playwright test', 'npx playwright show-report']
      .forEach((c, i) => console.log(`${i + 1}. ${c}`));
  });

  test('22.2 What got installed — this workspace', () => {
    for (const f of ['playwright.config.ts', 'tests/login.spec.ts', 'package.json']) console.log(f.padEnd(24), existsSync(f) ? '✓ present' : '— not in this sandbox');
    expect(existsSync('playwright.config.ts')).toBe(true);
  });

  test('22.3 Reading the config that was generated', () => {
    const config = readFileSync('playwright.config.ts', 'utf-8');
    const baseURL = /baseURL:\s*'([^']+)'/.exec(config)?.[1];
    console.log('baseURL in playwright.config.ts →', baseURL);
    console.log('projects defined →', (config.match(/name: '(\w+)'/g) || []).join(', '));
  });

  test('22.4 Browsers and the VS Code extension', () => {
    console.log('Browsers: chromium, firefox, webkit (installed with npx playwright install)');
    console.log('VS Code: "Playwright Test for VS Code" — run, debug, pick locators, record tests');
  });
});

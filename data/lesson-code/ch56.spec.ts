import { test, expect } from '@playwright/test';

// Chapter 56 · Code Quality — ESLint, Prettier and Husky — complete code

test.describe('Ch 56 · Code quality', () => {
  test('56.1 ESLint for Playwright', () => {
    console.log('npm i -D eslint eslint-plugin-playwright');
    console.log(".eslintrc: extends: ['plugin:playwright/recommended']");
    console.log('Catches: missing await on expect, focused tests (test.only), bad locators.');
  });

  test('56.2 Prettier for consistent formatting', () => {
    console.log('npm i -D prettier');
    console.log('.prettierrc: { "singleQuote": true, "printWidth": 100, "semi": true }');
    console.log('Run: npx prettier --write .');
  });

  test('56.3 Husky + lint-staged pre-commit hook', () => {
    console.log('npx husky init');
    console.log('.husky/pre-commit: npx lint-staged');
    console.log('package.json: "lint-staged": { "*.ts": ["eslint --fix", "prettier --write"] }');
    console.log('So broken or unformatted code never gets committed.');
  });

  test('56.4 Scripts in package.json', () => {
    const scripts = { test: 'playwright test', 'test:ui': 'playwright test --ui', lint: 'eslint .', format: 'prettier --write .' };
    Object.entries(scripts).forEach(([k, v]) => console.log(`"${k}": "${v}"`));
    expect(Object.keys(scripts)).toContain('lint');
  });
});

import { test, expect } from '@playwright/test';

// Chapter 58 · Git Essentials — for Automation Engineers — complete code

test.describe('Ch 58 · Git essentials', () => {
  test('58.1 Everyday commands', () => {
    [['git clone <url>', 'get the repo'], ['git checkout -b feature/login-tests', 'new branch'], ['git add -A && git commit -m "msg"', 'save work'], ['git push -u origin <branch>', 'publish branch'], ['git pull --rebase', 'update with latest'], ['git status / git diff', 'see changes']]
      .forEach(([c, d]) => console.log(c.padEnd(42), '#', d));
  });

  test('58.2 A good branch + PR flow', () => {
    ['Branch off main', 'Commit small, meaningful changes', 'Push and open a Pull Request', 'CI runs the tests', 'Review + merge', 'Delete the branch']
      .forEach((s, i) => console.log(`${i + 1}. ${s}`));
  });

  test('58.3 .gitignore for a Playwright repo', () => {
    ['node_modules/', 'test-results/', 'playwright-report/', 'blob-report/', '.auth/', '.env']
      .forEach(l => console.log(l));
    console.log('Never commit node_modules, reports, auth state or secrets.');
  });

  test('58.4 Commit message style', () => {
    console.log('feat(login): add negative login tests');
    console.log('fix(cart): wait for badge before asserting count');
    console.log('Short type(scope): summary — easy to scan in history.');
    expect(true).toBe(true);
  });
});

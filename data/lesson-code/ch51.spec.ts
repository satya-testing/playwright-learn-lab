import { test, expect } from '@playwright/test';

// Chapter 51 · Framework Architecture and Folder Structure — complete code

const tree = `
my-automation/
├─ tests/            # specs: *.spec.ts
├─ pages/            # Page Objects (or src/locators + src/utils for the wrapper style)
├─ fixtures/         # custom test fixtures
├─ test-data/        # JSON / CSV inputs
├─ utils/            # helpers (api, dates, logger)
├─ playwright.config.ts
├─ package.json
└─ .github/workflows/ci.yml`;

test.describe('Ch 51 · Framework architecture', () => {
  test('51.1 A clean folder structure', () => {
    console.log(tree);
  });

  test('51.2 Layers and their jobs', () => {
    [['Spec', 'what to test — reads like a scenario'], ['Page Object / locators', 'where things are on the page'], ['Wrapper / utils', 'how to do common actions reliably'], ['Fixtures', 'setup handed to tests'], ['Data', 'inputs, kept out of code'], ['Config', 'environments, timeouts, reporters']]
      .forEach(([a, b]) => console.log(a.padEnd(22), '→', b));
  });

  test('51.3 Two styles this course covers', () => {
    console.log('POM: one class per page, methods + locators together (chapters 53–55).');
    console.log('Locators + wrapper: *.pagelocators.ts for selectors, wrapper.ts for actions (chapters 101–106).');
    console.log('Both keep specs short and selectors in one place.');
    expect(true).toBe(true);
  });
});

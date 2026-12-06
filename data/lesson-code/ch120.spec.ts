import { test, expect } from '@playwright/test';

// Chapter 120 · A Complete Cucumber Framework, Reuse and Interview Q&A

test.describe('Ch 120 · Framework', () => {
  test('120.1 A pages factory creates each page object once', async () => {
    let created = 0;
    class LoginPage { constructor() { created++; } }
    class Pages {
      private cache = new Map<string, unknown>();
      private get<T>(k: string, make: () => T): T { if (!this.cache.has(k)) this.cache.set(k, make()); return this.cache.get(k) as T; }
      get login() { return this.get('login', () => new LoginPage()); }
    }
    const pages = new Pages();
    expect(pages.login).toBe(pages.login);
    expect(created).toBe(1);
    console.log('120.1 A pages factory creates each page object once — passed');
  });

  test('120.2 One step definition, many values', async () => {
    const definition = /^I log in as "([^"]*)"$/;
    const lines = ['I log in as "driver"', 'I log in as "store manager"', 'I log in as "sales manager"'];
    const users = lines.map(l => definition.exec(l)![1]);
    expect(users).toEqual(['driver', 'store manager', 'sales manager']);
    console.log('120.2 One step definition, many values — passed');
  });

  test('120.3 Declarative steps survive UI changes', async () => {
    const imperative = ['I type "standard_user" into "#user-name"', 'I click "#login-button"'];
    const declarative = ['I log in as "standard_user"'];
    expect(declarative.length).toBeLessThan(imperative.length);
    expect(declarative.join()).not.toMatch(/#/);   // no selectors in the feature file
    console.log('120.3 Declarative steps survive UI changes — passed');
  });

  test('120.4 The folder structure has a home for everything', async () => {
    const folders = ['features', 'src/steps', 'src/support', 'src/locators', 'src/utils', 'test-data', 'reports'];
    for (const f of ['features', 'src/steps', 'src/support']) expect(folders).toContain(f);
    expect(folders).toHaveLength(7);
    console.log('120.4 The folder structure has a home for everything — passed');
  });
});

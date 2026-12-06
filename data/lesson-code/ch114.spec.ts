import { test, expect } from '@playwright/test';

// Chapter 114 · Cucumber and BDD — The Big Picture

test.describe('Ch 114 · Cucumber big picture', () => {
  test('114.1 A tiny BDD engine: feature line → step definition → Playwright', async ({ page }) => {
    // This is what Cucumber does for you, in 15 lines: match each sentence to code.
    type Step = { re: RegExp; fn: (...a: string[]) => Promise<void> };
    const steps: Step[] = [
      { re: /^I open the shop login page$/, fn: async () => { await page.goto('/shop'); } },
      { re: /^I log in as "([^"]*)"$/, fn: async u => { await page.getByTestId('username').fill(u); await page.getByTestId('password').fill('secret_sauce'); await page.getByTestId('login-button').click(); } },
      { re: /^I should see the products page$/, fn: async () => { await expect(page.getByTestId('title')).toHaveText('Products'); } },
    ];
    const feature = ['I open the shop login page', 'I log in as "standard_user"', 'I should see the products page'];
    for (const line of feature) {
      const hit = steps.find(s => s.re.test(line));
      expect(hit, 'undefined step: ' + line).toBeTruthy();
      await hit!.fn(...(hit!.re.exec(line) as RegExpExecArray).slice(1));
    }
    console.log('114.1 A tiny BDD engine: feature line → step definition → Playwright — passed');
  });

  test('114.2 An undefined step is reported, not skipped', async () => {
    const steps = [/^I open the shop login page$/];
    const line = 'I log in as "standard_user"';
    const matches = steps.filter(re => re.test(line));
    expect(matches).toHaveLength(0);          // Cucumber would print a snippet to paste into your steps file
    console.log("Undefined step. Implement it: When('I log in as {string}', async function (text) { … })");
    console.log('114.2 An undefined step is reported, not skipped — passed');
  });

  test('114.3 Java notes → Cucumber.js options', async () => {
    const map: Record<string, string> = {
      '@RunWith(Cucumber.class)': 'npx cucumber-js',
      '@CucumberOptions(features=…)': "paths: ['features/**/*.feature']",
      '@CucumberOptions(glue=…)': "require: ['src/steps/**/*.ts']",
      '@CucumberOptions(plugin=…)': "format: ['json:reports/cucumber.json']",
      '@CucumberOptions(dryRun=true)': '--dry-run',
      '@Before / @After': 'Before / After from @cucumber/cucumber',
    };
    expect(Object.keys(map)).toHaveLength(6);
    for (const [java, js] of Object.entries(map)) console.log(java.padEnd(34), '→', js);
    console.log('114.3 Java notes → Cucumber.js options — passed');
  });

  test('114.4 The advantages of BDD in one checklist', async () => {
    const advantages = ['Readable', 'Reusable', 'Data-driven', 'Quick to set up', 'Efficient'];
    expect(advantages).toContain('Reusable');
    expect(advantages).not.toContain('Replaces testers');   // negative first: BDD does not replace testers or automate by itself
    console.log('114.4 The advantages of BDD in one checklist — passed');
  });
});

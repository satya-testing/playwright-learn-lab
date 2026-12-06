import { test, expect } from '@playwright/test';

// Chapter 118 · Running, Tags, Dry Run and Rerunning Failures

test.describe('Ch 118 · Running', () => {
  test('118.1 Evaluate tag expressions', async () => {
    const run = (expr: string, tags: string[]) =>
      new Function('t', 'return ' + expr.replace(/@[\w-]+/g, m => `t.includes('${m}')`).replace(/\band\b/g, '&&').replace(/\bor\b/g, '||').replace(/\bnot\b/g, '!'))(tags);
    expect(run('@smoke and not @wip', ['@smoke', '@wip'])).toBe(false);   // negative first
    expect(run('@smoke and not @wip', ['@smoke'])).toBe(true);
    expect(run('@login or @cart', ['@cart'])).toBe(true);
    console.log('118.1 Evaluate tag expressions — passed');
  });

  test('118.2 Read the @rerun.txt file written by the rerun formatter', async () => {
    const rerun = 'features/cart.feature:12\nfeatures/login.feature:7:19';
    const failed = rerun.split('\n').map(l => { const [file, ...lines] = l.split(':'); return { file, lines: lines.map(Number) }; });
    expect(failed).toEqual([{ file: 'features/cart.feature', lines: [12] }, { file: 'features/login.feature', lines: [7, 19] }]);
    console.log('118.2 Read the @rerun.txt file written by the rerun formatter — passed');
  });

  test('118.3 Dry run: find undefined steps without running anything', async () => {
    const defined = [/^I open the shop login page$/, /^I log in as "([^"]*)"$/];
    const feature = ['I open the shop login page', 'I log in as "standard_user"', 'I should see the products page'];
    const undefinedSteps = feature.filter(line => !defined.some(re => re.test(line)));
    expect(undefinedSteps).toEqual(['I should see the products page']);
    console.log('118.3 Dry run: find undefined steps without running anything — passed');
  });

  test('118.4 A cucumber.js config with a default and a "failed" profile', async () => {
    const config = {
      default: { paths: ['features/**/*.feature'], require: ['src/steps/**/*.ts'], format: ['progress', 'rerun:reports/@rerun.txt'] },
      failed: { paths: ['@reports/@rerun.txt'], require: ['src/steps/**/*.ts'], format: ['progress'] },
    };
    expect(config.failed.paths[0]).toBe('@reports/@rerun.txt');
    expect(Object.keys(config)).toEqual(['default', 'failed']);
    console.log('118.4 A cucumber.js config with a default and a "failed" profile — passed');
  });
});

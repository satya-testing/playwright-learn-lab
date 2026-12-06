import { test, expect } from '@playwright/test';

// Chapter 125 · Set Up a Test Repo for Agents

const parseTask = (text: string) => Object.fromEntries(text.split('\n').filter(l => /^[A-Z ]+:/.test(l)).map(l => { const i = l.indexOf(':'); return [l.slice(0, i), l.slice(i + 1).trim()]; }));
const validateTask = (t: Record<string, string>) => ['GOAL', 'DO NOT', 'DONE WHEN'].filter(k => !t[k]);

test.describe('Ch 125 · Set Up a Test Repo for Agents', () => {
  test('125.1 A task with no DONE WHEN line is incomplete', async () => {
    const t = parseTask('GOAL: add tests\nDO: negative first');
    expect(validateTask(t)).toEqual(['DO NOT', 'DONE WHEN']);
    console.log('125.1 A task with no DONE WHEN line is incomplete — passed');
  });

  test('125.2 A complete GOAL / DO NOT / DONE WHEN task is valid', async () => {
    const t = parseTask('GOAL: add tests for forgot password\nDO: negative cases first\nDO NOT: change the config\nDONE WHEN: passes 3 runs in a row');
    expect(validateTask(t)).toEqual([]);
    expect(t['DONE WHEN']).toContain('3 runs');
    console.log('125.2 A complete GOAL / DO NOT / DONE WHEN task is valid — passed');
  });

  test('125.3 Instruction-file rules can be checked mechanically', async () => {
    const forbidden = ['playwright.config.ts', '.env'];
    const changed = ['tests/a.spec.ts', 'playwright.config.ts'];
    expect(changed.filter(f => forbidden.some(x => f.includes(x)))).toEqual(['playwright.config.ts']);
    console.log('125.3 Instruction-file rules can be checked mechanically — passed');
  });
});

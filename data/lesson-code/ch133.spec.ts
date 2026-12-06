import { test, expect } from '@playwright/test';

// Chapter 133 · Interview Q&A, 30-Day Plan and Cheat Sheet


test.describe('Ch 133 · Interview Q&A, 30-Day Plan and Cheat Sheet', () => {
  test('133.1 The GOAL / DO NOT / DONE WHEN format fits on four lines', async () => {
    const task = ['GOAL: add tests for /forgot', 'DO NOT: change the config', 'DONE WHEN: passes 3 runs', 'CONTEXT: see AGENTS.md'];
    expect(task).toHaveLength(4);
    expect(task.some(l => l.startsWith('DONE WHEN'))).toBe(true);
    console.log('133.1 The GOAL / DO NOT / DONE WHEN format fits on four lines — passed');
  });

  test('133.2 The 30-day plan has four weeks', async () => {
    const plan = { 1: 'build the loop', 2: 'agent-written tests with review', 3: 'test doctor', 4: 'test an agentic feature' };
    expect(Object.keys(plan)).toHaveLength(4);
    console.log('133.2 The 30-day plan has four weeks — passed');
  });

  test('133.3 The five failure classes cover the cheat sheet', async () => {
    const classes = ['bug', 'outdated', 'locator', 'timing', 'environment'];
    expect(classes).toContain('environment');
    expect(new Set(classes).size).toBe(5);
    console.log('133.3 The five failure classes cover the cheat sheet — passed');
  });
});

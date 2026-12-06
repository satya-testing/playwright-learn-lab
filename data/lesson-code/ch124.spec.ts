import { test, expect } from '@playwright/test';

// Chapter 124 · Types of Agents, When NOT to Use One

function shouldUseAgent(t: { stepsKnown: boolean; mustBeExact: boolean; reversible: boolean; humanReviews: boolean; runsOften: boolean }) {
  if (t.stepsKnown) return 'workflow';
  if (t.mustBeExact) return 'script';
  if (!t.reversible && !t.humanReviews) return 'no';
  if (t.runsOften) return 'workflow';
  return 'agent';
}
const base = { stepsKnown: false, mustBeExact: false, reversible: true, humanReviews: true, runsOften: false };

test.describe('Ch 124 · Types of Agents, When NOT to Use One', () => {
  test('124.1 Irreversible work with no human review is a no', async () => {
    expect(shouldUseAgent({ ...base, reversible: false, humanReviews: false })).toBe('no');
    console.log('124.1 Irreversible work with no human review is a no — passed');
  });

  test('124.2 Known steps mean a workflow', async () => {
    expect(shouldUseAgent({ ...base, stepsKnown: true })).toBe('workflow');
    console.log('124.2 Known steps mean a workflow — passed');
  });

  test('124.3 Exact results mean a script', async () => {
    expect(shouldUseAgent({ ...base, mustBeExact: true })).toBe('script');
    console.log('124.3 Exact results mean a script — passed');
  });

  test('124.4 Open-ended, reviewed, reversible work suits an agent', async () => {
    expect(shouldUseAgent(base)).toBe('agent');
    console.log('124.4 Open-ended, reviewed, reversible work suits an agent — passed');
  });
});

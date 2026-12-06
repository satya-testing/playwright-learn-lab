import { test, expect } from '@playwright/test';

// Chapter 121 · From Chatbot to Agent

type Reply = { kind: 'text'; text: string } | { kind: 'actions'; steps: string[] };
const chatbot = (q: string): Reply => ({ kind: 'text', text: 'Answer to: ' + q });
const agent = (goal: string): Reply => ({ kind: 'actions', steps: ['plan: ' + goal, 'run tests', 'read failure', 'fix', 'rerun'] });

test.describe('Ch 121 · From Chatbot to Agent', () => {
  test('121.1 A chatbot returns text, never actions', async () => {
    const r = chatbot('why is login red?');
    expect(r.kind).toBe('text');
    expect('steps' in r).toBe(false);
    console.log('121.1 A chatbot returns text, never actions — passed');
  });

  test('121.2 An agent returns a sequence of actions', async () => {
    const r = agent('fix login');
    expect(r.kind).toBe('actions');
    if (r.kind === 'actions') { expect(r.steps.length).toBeGreaterThan(2); expect(r.steps[0]).toContain('plan'); }
    console.log('121.2 An agent returns a sequence of actions — passed');
  });

  test('121.3 Level check: who decides the next step', async () => {
    const decides: Record<string, string> = { assistant: 'you', workflow: 'your script', agent: 'the model' };
    expect(Object.keys(decides)).toHaveLength(3);
    expect(decides.agent).toBe('the model');
    console.log('121.3 Level check: who decides the next step — passed');
  });
});

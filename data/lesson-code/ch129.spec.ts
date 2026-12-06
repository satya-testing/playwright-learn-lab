import { test, expect } from '@playwright/test';

// Chapter 129 · Build a Test-Doctor Agent

import * as path from 'path';
const ROOT = '/workspace';
function safePath(p: string): string {
  const full = path.resolve(ROOT, p);
  if (full !== ROOT && !full.startsWith(ROOT + '/')) throw new Error('path outside workspace: ' + p);
  return full;
}
type Msg = { role: 'user' | 'assistant' | 'tool'; text: string };
type Action = { tool: string; args: Record<string, string> } | { done: string };

// The agent loop: ask the model what to do, run the tool, show the result, repeat.
async function runAgent(goal: string, model: (h: Msg[]) => Action, tools: Record<string, (a: Record<string, string>) => string>, maxSteps = 10) {
  const history: Msg[] = [{ role: 'user', text: goal }];
  for (let step = 1; step <= maxSteps; step++) {
    const action = model(history);                              // 1. think
    if ('done' in action) return { answer: action.done, steps: step, history };
    const tool = tools[action.tool];
    const result = tool ? tool(action.args) : 'ERROR: unknown tool ' + action.tool;   // 2. act
    history.push({ role: 'tool', text: action.tool + ' → ' + result });                // 3. observe
  }
  return { answer: 'STOPPED: step limit reached', steps: maxSteps, history };
}

const files: Record<string, string> = {
  '/workspace/tests/login.spec.ts': "await page.click('#old-button');",
  '/workspace/tests/cart.spec.ts': "await expect(page).toHaveURL('/cart');",
};
const tools = {
  list_dir: (a: Record<string, string>) => Object.keys(files).filter(f => f.startsWith(safePath(a.dir) + '/')).map(f => f.split('/').pop()).join(', '),
  read_file: (a: Record<string, string>) => (files[safePath(a.file)] ?? 'ERROR: no such file').slice(0, 2000),
};
// The harness turns a thrown error into an observation instead of crashing.
const safe = Object.fromEntries(Object.entries(tools).map(([k, f]) => [k, (a: Record<string, string>) => { try { return f(a); } catch (e) { return 'ERROR: ' + (e as Error).message; } }]));

test.describe('Ch 129 · Build a Test-Doctor Agent', () => {
  test('129.1 The guard refuses paths outside the workspace', async () => {
    expect(() => safePath('../etc/passwd')).toThrow(/outside workspace/);
    expect(() => safePath('tests/../../secret')).toThrow(/outside workspace/);
    expect(() => safePath('/etc/passwd')).toThrow(/outside workspace/);
    console.log('129.1 The guard refuses paths outside the workspace — passed');
  });

  test('129.2 The guard allows normal paths', async () => {
    expect(safePath('tests/login.spec.ts')).toBe('/workspace/tests/login.spec.ts');
    expect(safePath('tests/../tests/a.ts')).toBe('/workspace/tests/a.ts');
    console.log('129.2 The guard allows normal paths — passed');
  });

  test('129.3 An attempt to read outside the workspace becomes an error observation', async () => {
    const script: Action[] = [{ tool: 'read_file', args: { file: '../../etc/passwd' } }, { done: 'could not read it' }];
    let i = 0;
    const r = await runAgent('read secrets', () => script[i++], safe);
    expect(r.history[1].text).toContain('ERROR: path outside workspace');
    expect(r.answer).toBe('could not read it');
    console.log('129.3 An attempt to read outside the workspace becomes an error observation — passed');
  });

  test('129.4 The doctor lists, reads and classifies', async () => {
    const script: Action[] = [
      { tool: 'list_dir', args: { dir: 'tests' } },
      { tool: 'read_file', args: { file: 'tests/login.spec.ts' } },
      { done: 'Class: locator. #old-button no longer exists; use getByRole.' },
    ];
    let i = 0;
    const r = await runAgent('why is login red?', () => script[i++], safe);
    console.log(r.history.map(h => h.role + ': ' + h.text).join('\n'));
    expect(r.steps).toBe(3);
    expect(r.history[1].text).toContain('login.spec.ts');
    expect(r.answer).toContain('locator');
    console.log('129.4 The doctor lists, reads and classifies — passed');
  });

  test('129.5 Tool output is capped', async () => {
    files['/workspace/tests/big.log'] = 'x'.repeat(10000);
    expect(tools.read_file({ file: 'tests/big.log' }).length).toBe(2000);
    console.log('129.5 Tool output is capped — passed');
  });
});

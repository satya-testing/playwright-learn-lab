import { test, expect } from '@playwright/test';

// Chapter 122 · How an Agent Works — The Loop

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

test.describe('Ch 122 · How an Agent Works', () => {
  test('122.1 The agent stops at the step limit (negative first)', async () => {
    const stuck = () => ({ tool: 'list_dir', args: { dir: '.' } }) as Action;
    const r = await runAgent('never done', stuck, { list_dir: () => 'a' }, 3);
    expect(r.answer).toContain('STOPPED');
    expect(r.steps).toBe(3);
    console.log('122.1 The agent stops at the step limit (negative first) — passed');
  });

  test('122.2 An unknown tool returns an error and the loop continues', async () => {
    const script: Action[] = [{ tool: 'delete_all', args: {} }, { done: 'gave up safely' }];
    let i = 0;
    const r = await runAgent('x', () => script[i++], {});
    expect(r.history[1].text).toContain('ERROR: unknown tool delete_all');
    expect(r.answer).toBe('gave up safely');
    console.log('122.2 An unknown tool returns an error and the loop continues — passed');
  });

  test('122.3 A scripted model lists, reads and finishes', async () => {
    const script: Action[] = [{ tool: 'list_dir', args: { dir: 'tests' } }, { tool: 'read_file', args: { file: 'tests/login.spec.ts' } }, { done: 'Class: locator' }];
    let i = 0;
    const r = await runAgent('why red?', () => script[i++], { list_dir: () => 'login.spec.ts', read_file: () => 'await page.click("#old")' });
    expect(r.steps).toBe(3);
    expect(r.history.map(h => h.role)).toEqual(['user', 'tool', 'tool']);
    console.log('122.3 A scripted model lists, reads and finishes — passed');
  });
});

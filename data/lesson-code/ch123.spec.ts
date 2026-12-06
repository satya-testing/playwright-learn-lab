import { test, expect } from '@playwright/test';

// Chapter 123 · Building Blocks

type Tool = { name: string; required: string[]; run: (a: Record<string, string>) => string };
const registry = new Map<string, Tool>();
const register = (t: Tool) => registry.set(t.name, t);
function call(name: string, args: Record<string, string>) {
  const t = registry.get(name);
  if (!t) return 'ERROR: unknown tool ' + name;
  const missing = t.required.filter(k => !(k in args));
  if (missing.length) return 'ERROR: missing ' + missing.join(', ');
  return t.run(args);
}
register({ name: 'run_tests', required: ['file'], run: a => 'ran ' + a.file + ': 3 passed' });

test.describe('Ch 123 · Building Blocks', () => {
  test('123.1 A call without a required argument is refused', async () => {
    expect(call('run_tests', {})).toBe('ERROR: missing file');
    console.log('123.1 A call without a required argument is refused — passed');
  });

  test('123.2 An unknown tool is refused', async () => {
    expect(call('format_disk', {})).toContain('unknown tool');
    console.log('123.2 An unknown tool is refused — passed');
  });

  test('123.3 A valid call runs', async () => {
    expect(call('run_tests', { file: 'tests/a.spec.ts' })).toBe('ran tests/a.spec.ts: 3 passed');
    console.log('123.3 A valid call runs — passed');
  });

  test('123.4 A sub-agent returns a short summary, not its whole context', async () => {
    const subAgent = (logs: string[]) => { const g = new Map<string, number>(); for (const l of logs) { const k = l.split(':')[0]; g.set(k, (g.get(k) ?? 0) + 1); } return [...g].map(([k, n]) => k + ' x' + n).join('; '); };
    const logs = Array.from({ length: 20 }, (_, i) => (i < 15 ? 'timeout' : 'locator') + ': detail ' + i);
    const summary = subAgent(logs);
    expect(summary).toBe('timeout x15; locator x5');
    expect(summary.length).toBeLessThan(logs.join('\n').length / 10);
    console.log('123.4 A sub-agent returns a short summary, not its whole context — passed');
  });
});

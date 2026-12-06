import { test, expect } from '@playwright/test';

// Chapter 126 · Agent Workflows 1 — Write, Fix and Triage

function classify(error: string): 'locator' | 'timing' | 'environment' | 'assertion' | 'unknown' {
  if (/ECONNREFUSED|ENOTFOUND|503|net::ERR/i.test(error)) return 'environment';
  if (/strict mode violation|waiting for locator|resolved to 0 elements/i.test(error)) return 'locator';
  if (/Timeout .* exceeded|not visible|detached/i.test(error)) return 'timing';
  if (/expect\(|Expected|Received/i.test(error)) return 'assertion';
  return 'unknown';
}

test.describe('Ch 126 · Agent Workflows 1', () => {
  test('126.1 Unknown errors stay unknown', async () => {
    expect(classify('something odd')).toBe('unknown');
    console.log('126.1 Unknown errors stay unknown — passed');
  });

  test('126.2 Environment is checked first', async () => {
    expect(classify('connect ECONNREFUSED 127.0.0.1:3000 Timeout 5000ms exceeded')).toBe('environment');
    console.log('126.2 Environment is checked first — passed');
  });

  test('126.3 Locator, timing and assertion errors', async () => {
    expect(classify('strict mode violation: resolved to 2 elements')).toBe('locator');
    expect(classify('Timeout 5000ms exceeded. element not visible')).toBe('timing');
    expect(classify('Expected: "A" Received: "B"')).toBe('assertion');
    console.log('126.3 Locator, timing and assertion errors — passed');
  });

  test('126.4 Triage groups many failures by class', async () => {
    const errors = ['ECONNREFUSED a', 'ECONNREFUSED b', 'strict mode violation x', 'ENOTFOUND y'];
    const groups: Record<string, number> = {};
    for (const e of errors) groups[classify(e)] = (groups[classify(e)] ?? 0) + 1;
    expect(groups).toEqual({ environment: 3, locator: 1 });
    console.log('126.4 Triage groups many failures by class — passed');
  });
});

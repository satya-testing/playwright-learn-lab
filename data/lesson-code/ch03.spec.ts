import { test, expect } from '@playwright/test';

// Chapter 3 · Strings, Numbers and Conditionals — complete code

test.describe('Ch 3 · Strings, Numbers and Conditionals', () => {
  test('3.1 Strings and template literals', () => {
    const user = 'standard_user';
    const message = `Logged in as ${user} at ${new Date(2026, 0, 1).getFullYear()}`;
    console.log(message, '| length:', message.length, '| first char:', message[0]);
  });

  test('3.2 String methods used daily in automation', () => {
    const price = '  Total: $32.39  ';
    const clean = price.trim();
    console.log('trim →', clean);
    console.log('includes Total →', clean.includes('Total'));
    console.log('replace → number:', Number(clean.replace('Total: $', '')));
    console.log('split →', 'a,b,c'.split(','), '| toUpperCase →', 'qa'.toUpperCase());
    console.log('startsWith https →', 'https://practice.qa'.startsWith('https'));
    console.log('padStart →', '7'.padStart(3, '0'), '| slice →', 'Playwright'.slice(0, 4));
    expect(Number(clean.replace('Total: $', ''))).toBeCloseTo(32.39);
  });

  test('3.3 Numbers and Math', () => {
    console.log('0.1 + 0.2 =', 0.1 + 0.2, '→ toFixed(2):', (0.1 + 0.2).toFixed(2));
    console.log('Math.round(4.6) =', Math.round(4.6), '| Math.max(3, 9, 1) =', Math.max(3, 9, 1));
    const random = Math.floor(Math.random() * 100);
    console.log('random 0–99:', random, '| Number.isNaN(NaN):', Number.isNaN(NaN));
  });

  test('3.4 if / else if / else', () => {
    const status = 404;
    let verdict: string;
    if (status >= 200 && status < 300) verdict = 'success';
    else if (status >= 400 && status < 500) verdict = 'client error';
    else verdict = 'server error';
    console.log(status, '→', verdict);
    expect(verdict).toBe('client error');
  });

  test('3.5 switch', () => {
    const browserName: string = 'webkit';
    switch (browserName) {
      case 'chromium': console.log('Chrome / Edge engine'); break;
      case 'firefox': console.log('Firefox engine'); break;
      case 'webkit': console.log('Safari engine'); break;
      default: console.log('unknown');
    }
  });

  test('3.6 Conditional patterns in frameworks', () => {
    const env = process.env.TEST_ENV || 'qa';
    const urls: Record<string, string> = { qa: 'https://practice.qa', prod: 'https://example.com' };
    const isCI = !!process.env.CI;
    console.log('env:', env, '| baseURL:', urls[env], '| retries:', isCI ? 2 : 0);
  });
});

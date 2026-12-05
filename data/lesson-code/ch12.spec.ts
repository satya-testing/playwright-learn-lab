import { test, expect } from '@playwright/test';

// Chapter 12 · npm, package.json and the Node Ecosystem — complete code
// The sandbox cannot run npm, so this file models a package.json and explains each part.

const packageJson = {
  name: 'pw-framework',
  version: '1.4.2',
  scripts: {
    test: 'playwright test',
    'test:smoke': 'playwright test --grep @smoke',
    'test:headed': 'playwright test --headed',
    report: 'playwright show-report',
  },
  devDependencies: { '@playwright/test': '^1.65.0', typescript: '~5.9.0', dotenv: '16.4.5' },
};

function semver(range: string) {
  if (range.startsWith('^')) return 'minor and patch updates (same major)';
  if (range.startsWith('~')) return 'patch updates only';
  return 'exact version';
}

test.describe('Ch 12 · npm and package.json', () => {
  test('12.1 Understanding package.json', () => {
    console.log(`${packageJson.name}@${packageJson.version}`);
    for (const [k, v] of Object.entries(packageJson.scripts)) console.log(`npm run ${k.padEnd(12)} → ${v}`);
  });

  test('12.2 npm install vs npm ci', () => {
    console.log('npm install → reads package.json, may update package-lock.json (local work)');
    console.log('npm ci      → installs exactly what package-lock.json says, clean (CI pipelines)');
  });

  test('12.3 Semantic versioning', () => {
    for (const [dep, range] of Object.entries(packageJson.devDependencies)) console.log(dep.padEnd(18), range.padEnd(8), '→', semver(range));
    expect(semver('^1.65.0')).toContain('minor');
  });

  test('12.4 npx and passing arguments', () => {
    console.log('npx playwright test                  → runs the local CLI without a global install');
    console.log('npm run test -- --grep @smoke        → everything after -- goes to the script');
  });

  test('12.5 Environment variables', () => {
    const env = process.env.TEST_ENV ?? 'qa';
    console.log('process.env.TEST_ENV =', env, '| CI =', process.env.CI || '(not set)');
    console.log('Set them: TEST_ENV=staging npx playwright test   (Windows: set TEST_ENV=staging)');
  });
});

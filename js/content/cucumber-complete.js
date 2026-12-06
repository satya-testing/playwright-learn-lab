/* Cucumber, completed — lessons 114–120 (BDD big picture, hooks, background + data tables, outlines + data-driven
   testing, running + rerun, reports + CI + Xray, a complete framework + interview Q&A).
   Written for Cucumber.js with Playwright and TypeScript (the notes this is based on use Java, JUnit and Maven; the
   Java → TypeScript map is in lesson 114). Real runnable features live in features/practice/. */
(() => {
  const C = Lab.content; if (!C || !C.extraChapters) return;
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const P = h => ({ t: 'p', h }), H2 = h => ({ t: 'h2', h }), H3 = h => ({ t: 'h3', h }), CODE = (code, file) => ({ t: 'code', code, file }), UL = items => ({ t: 'ul', items });
  const CALL = (k, label, h) => ({ t: 'call', k, label, h }), TABLE = (head, rows) => ({ t: 'table', head, rows });
  const c = s => `<code>${esc(s)}</code>`;

  /* ---------- real, runnable starter files ---------- */
  const FILES = {
    'features/practice/hooks-demo.feature': `@hooks
Feature: Hooks in action
  Hooks run around every scenario, so set-up and clean-up stay out of the feature file.

  Scenario: A plain scenario only gets the global hooks
    Given I open the shop login page
    Then the scenario has 0 audit entries

  @audit
  Scenario: A tagged scenario also gets the @audit hook
    Given I open the shop login page
    Then the scenario has 1 audit entries
`,
    'src/support/audit-hooks.ts': `import { Before, After, BeforeAll, AfterAll } from '@cucumber/cucumber';

// Runs once, before the first scenario of the whole run (no "this" — there is no scenario yet).
BeforeAll(async function () {
  // e.g. create test users through the API
});

// Tagged hook: only scenarios tagged @audit get it.
Before({ tags: '@audit' }, async function () {
  this.audit = ['audit started'];
});

// Runs after every scenario. Hooks that are defined first run first; After hooks run in reverse order.
After(async function ({ pickle, result }) {
  if (result?.status === 'FAILED') {
    const image = await this.page.screenshot();   // attach evidence to the report
    if (image) this.attach(image, 'image/png');
  }
  this.log('finished: ' + pickle.name + ' → ' + result?.status);
});

AfterAll(async function () {
  // e.g. delete test data
});
`,
    'src/steps/hooks-demo.steps.ts': `import { Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';

Then('the scenario has {int} audit entries', async function (count: number) {
  expect((this.audit ?? []).length).toBe(count);   // this.audit exists only when the @audit hook ran
});
`,
    'features/practice/data-tables.feature': `@tables
Feature: Data tables
  A data table passes a block of data to ONE step instead of repeating the step.

  Scenario: Fill a form from a two-column table (key and value)
    Given I open the text inputs page
    When I fill the form with:
      | Email              | qa@example.com |
      | Quantity (1 to 10) | 7              |
    Then the Email field holds "qa@example.com"

  Scenario: Check several fields from a table with a header row
    Given I open the text inputs page
    When I fill the form with:
      | Email    | tester@example.com |
      | Bio      | Hello there        |
    Then these fields hold:
      | label | value              |
      | Email | tester@example.com |
      | Bio   | Hello there        |
`,
    'src/steps/data-tables.steps.ts': `import { Given, When, Then, DataTable } from '@cucumber/cucumber';
import { expect } from '@playwright/test';

Given('I open the text inputs page', async function () {
  await this.page.goto('/widgets/text-inputs');
});

// Two columns, no header → rowsHash() gives { Email: '...', 'Quantity (1 to 10)': '7' }
When('I fill the form with:', async function (table: DataTable) {
  for (const [label, value] of Object.entries(table.rowsHash())) {
    await this.page.getByLabel(label).fill(value);
  }
});

Then('the Email field holds {string}', async function (expected: string) {
  await expect(this.page.getByLabel('Email')).toHaveValue(expected);
});

// A header row → hashes() gives [{ label: 'Email', value: '...' }, ...]
Then('these fields hold:', async function (table: DataTable) {
  for (const row of table.hashes()) {
    await expect(this.page.getByLabel(row.label)).toHaveValue(row.value);
  }
});
`,
    'features/practice/outline-demo.feature': `@outline
Feature: Scenario Outline with Examples
  The same scenario runs once for every row of the Examples table.

  Scenario Outline: Choosing <option> shows "<shown>"
    Given I open the radio buttons page
    When I choose the option "<option>"
    Then the result line contains "<shown>"

    Examples: Size
      | option | shown    |
      | Small  | Size: s  |
      | Medium | Size: m  |
      | Large  | Size: l  |

    @delivery
    Examples: Delivery and rating
      | option            | shown               |
      | Express (next day) | Delivery: express  |
      | 5 stars           | Rating: 5           |
`,
    'src/steps/outline-demo.steps.ts': `import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';

Given('I open the radio buttons page', async function () {
  await this.page.goto('/widgets/radios');
});

When('I choose the option {string}', async function (option: string) {
  await this.page.getByLabel(option).check();
});

Then('the result line contains {string}', async function (text: string) {
  await expect(this.page.getByTestId('radio-result')).toContainText(text);
});
`,
  };
  Lab.addStarterFiles(FILES);

  const chapters = [
    { n: 114, title: 'Cucumber and BDD — The Big Picture', blocks: [
      P(`Cucumber does <b>not</b> automate your application, and it is not a place to write test cases in the usual sense. It is an <b>execution system</b>: it reads plain-text descriptions of behaviour (Gherkin), finds the code that belongs to each line, and runs it. The automation itself is still Playwright.`),
      P(`In a real project the flow looks like this: every sprint a new story arrives from Jira, you write a <b>feature file</b> for it, then you implement each new line as a <b>step definition</b> that drives the browser. The same suite can later be run as smoke or regression by choosing tags.`),
      CODE(`Feature file  ──►  Step definitions  ──►  Locators / wrapper (or Page Objects)  ──►  Playwright
(what we test)     (how we test it)         (where things are on the page)         (the browser)`, 'THE WORKFLOW'),
      H2('What makes Cucumber distinctive'),
      TABLE(['Piece', 'Job', 'In this course'], [
        ['Gherkin', 'The plain-English language of the files (Feature, Scenario, Given, When, Then…)', 'Lesson 104'],
        ['Feature files', 'One file per feature; each Scenario is one test', 'features/*.feature'],
        ['Step definitions', 'The code behind each step line', 'src/steps/*.ts — lesson 105'],
        ['Runner and options', 'Which features, tags, formats and rules to use for a run', 'cucumber.js — lesson 118'],
        ['Hooks', 'Code that runs before and after scenarios', 'src/support/*.ts — lesson 115'],
        ['Tags', 'Labels to pick which scenarios to run', '@smoke, @regression — lesson 118'],
      ]),
      H2('Advantages of BDD'),
      UL([`<b>Readable.</b> Requirements are written in plain English, so product owners and manual testers can review them.`, `<b>Reusable.</b> A step written once serves every scenario that uses the same sentence.`, `<b>Data-driven.</b> Scenario Outlines and Examples tables run one scenario with many data sets (lesson 117).`, `<b>Fast to set up and run</b>, with reports, tags and parallel runs built in.`]),
      H2('The Java notes, translated to TypeScript'),
      P(`Many interview notes describe Cucumber with Java, JUnit and Maven. The ideas are identical in Playwright and TypeScript — only the names change:`),
      TABLE(['Java / JUnit / Maven', 'Cucumber.js with TypeScript'], [
        [c('@RunWith(Cucumber.class)') + ' runner class', 'No runner class. ' + c('npx cucumber-js') + ' is the runner'],
        [c('@CucumberOptions(...)'), c('cucumber.js') + ' file (a "profile" with ' + c('paths') + ', ' + c('require') + ', ' + c('format') + ', ' + c('tags') + ')'],
        [c('features = "src/test/resources/features"'), c('paths: [\'features/**/*.feature\']')],
        [c('glue = "com/.../step_definitions"'), c('require: [\'src/steps/**/*.ts\', \'src/support/**/*.ts\']')],
        [c('@Before / @After (hooks)'), c('Before / After') + ' imported from ' + c('@cucumber/cucumber')],
        [c('dryRun = true'), c('--dry-run')],
        [c('plugin = "json:target/cucumber.json"'), c('format: [\'json:reports/cucumber.json\']')],
        ['JUnit + Maven + Surefire', 'npm scripts, and your CI job'],
        ['Selenium WebDriver', 'Playwright (' + c('this.page') + ')'],
        ['Apache POI, JDBC, Rest Assured', 'exceljs / xlsx, a DB driver such as pg, Playwright ' + c('request')],
      ]),
      H2('Typical framework toolbox'),
      UL([`Cucumber.js, TypeScript, Playwright (browser and API).`, `Locator files and a wrapper, or Page Objects (lesson 101).`, `HTML and JSON reports with failure screenshots (lesson 119).`, `Git, and a CI server such as Jenkins or GitHub Actions.`, `Test data in the Examples table, JSON, CSV, Excel or a database (lesson 117).`]),
      CALL('tip', 'Try it', `Run ${c('features/login.feature')} and watch the Test steps panel: you can see each Gherkin line and the Playwright actions inside it.`),
      CALL('interview', 'Interview question', `<b>What is Cucumber and what does it NOT do?</b> — It is a BDD execution framework that runs plain-text scenarios by matching each line to code. It does not drive the browser by itself and it is not a test-case management tool; Playwright does the automation.`),
      CALL('interview', 'Interview question', `<b>How do you use Cucumber in your project?</b> — Describe your own flow: stories come from Jira each sprint, I write feature files for them, implement the steps with Playwright, tag the scenarios (smoke, regression), run them in CI and publish the report.`),
    ] },
    { n: 115, title: 'Hooks in Depth — Before, After, Tags and Screenshots', blocks: [
      P(`Hooks are blocks of code that Cucumber runs <b>around</b> your scenarios. They keep set-up and clean-up out of the feature file, so every scenario starts clean without repeating steps. They are the Cucumber version of ${c('beforeEach')} and ${c('afterEach')} in a plain Playwright test.`),
      TABLE(['Hook', 'Runs', 'Has "this" (World)?'], [
        [c('BeforeAll'), 'once, before the first scenario of the run', 'No'],
        [c('Before'), 'before every scenario', 'Yes'],
        [c('BeforeStep / AfterStep'), 'around every step', 'Yes'],
        [c('After'), 'after every scenario, even when it failed', 'Yes'],
        [c('AfterAll'), 'once, after the last scenario', 'No'],
      ]),
      CODE(FILES['src/support/audit-hooks.ts'], 'src/support/audit-hooks.ts'),
      H2('Where do hooks live?'),
      P(`In Cucumber.js any file listed under ${c('require')} is loaded, so put hooks in ${c('src/support/')} and make sure your config requires that folder. In the Java version the hook class had to sit in the glue package — it is the same rule in different clothes.`),
      H2('Run a hook only for some scenarios'),
      CODE(`Before({ tags: '@storemanager' }, async function () { /* only @storemanager scenarios */ });
Before({ tags: '@api and not @slow' }, async function () { /* a tag expression works too */ });`, 'TAGGED HOOKS'),
      H2('Order of hooks'),
      P(`Java Cucumber has an ${c('order=')} option. Cucumber.js does not: <b>Before hooks run in the order they are defined</b>, and <b>After hooks run in reverse order</b>. If one hook depends on another, define it later, or merge them into one hook.`),
      H2('Why have several hooks?'),
      P(`If only one or two features need special set-up — say a database seed — give them their own tagged hook instead of slowing every scenario down. Example: ${c('Before({ tags: \'@db\' }, seedDatabase)')}.`),
      H2('Screenshots of failed scenarios'),
      CODE(`After(async function ({ pickle, result }) {
  if (result?.status === 'FAILED') {
    const image = await this.page.screenshot();
    this.attach(image, 'image/png');           // embeds the picture in the report
  }
});`, 'SCREENSHOT ON FAILURE'),
      P(`The ${c('{ pickle, result }')} argument is the TypeScript counterpart of the ${c('Scenario')} parameter in Java: ${c('pickle.name')} and ${c('pickle.tags')} describe the scenario, and ${c('result.status')} says how it ended.`),
      CALL('warn', 'Do not run hooks in dry-run mode', `With ${c('--dry-run')} Cucumber only checks that every step has a definition; steps and hooks are not executed.`),
      CALL('tip', 'Try it', `Run ${c('features/practice/hooks-demo.feature')}. The second scenario has the ${c('@audit')} tag, so the tagged hook sets ${c('this.audit')}; the first does not. Then remove the tag and watch the second scenario fail.`),
      CALL('interview', 'Interview question', `<b>What are hooks and how do you use them?</b> — Code that runs before or after each scenario. I start the browser context in Before, attach a screenshot in After when a scenario fails, and use tagged hooks for features that need extra set-up such as database data.`),
    ] },
    { n: 116, title: 'Background, Data Tables and Doc Strings', blocks: [
      H2('Background — shared steps for one feature file'),
      UL([`${c('Background:')} holds steps that every scenario in that file needs (for example "I open the login page").`, `It runs before <b>each</b> scenario of the file, after the Before hooks.`, `It must come first in the file, before the scenarios, and it is only for that one feature file.`, `Keep it short. If you need it everywhere, use a hook instead.`]),
      TABLE(['', 'Background', 'Hook'], [
        ['Where', 'In one .feature file', 'In code, global to the run'], ['Visible to readers of the feature', 'Yes — business steps', 'No — technical set-up'],
        ['Good for', '"Given I am logged in as a store manager"', 'Starting a browser context, screenshots, clearing cookies'],
      ]),
      CALL('note', 'Mixing them', `You can use both: hooks run first, then the Background steps. The older advice "never use both" is about keeping a feature easy to read — do not repeat the same set-up in both places.`),
      H2('Data tables — one step, many values'),
      P(`When a step needs a lot of data, a <b>data table</b> keeps it readable and lets you reuse one step definition. Cucumber hands your step a ${c('DataTable')} object. Pick the method that matches the table's shape:`),
      TABLE(['Table shape', 'Method', 'You get'], [
        ['One column', c('table.raw().flat()'), "['TITLE', 'CALENDAR', 'START']"],
        ['Two columns, no header (key | value)', c('table.rowsHash()'), "{ UserName: 'storemanager21', PassWord: '…' }"],
        ['Header row + many rows', c('table.hashes()'), "[{ plate: 'AB12', make: 'BMW' }, { … }]"],
        ['Rows without the header', c('table.rows()'), "[['AB12', 'BMW'], …]"],
        ['The whole grid', c('table.raw()'), "[['plate','make'], ['AB12','BMW'], …]"],
        ['Flip rows and columns', c('table.transpose()'), 'a new DataTable'],
      ]),
      CODE(FILES['features/practice/data-tables.feature'], 'features/practice/data-tables.feature'),
      CODE(FILES['src/steps/data-tables.steps.ts'], 'src/steps/data-tables.steps.ts'),
      CALL('tip', 'Real-life use', `A multi-row table with ${c('hashes()')} lets you create several records in one step, for example two cars with plate, driver, location and colour — with no Scenario Outline needed.`),
      H2('Doc strings — a big block of text'),
      CODE(`When I post the comment
  """
  This product arrived late.
  Please check the delivery.
  """`, 'DOC STRING'),
      P(`The text between the triple quotes arrives as the <b>last argument</b> of the step: ${c('When(\'I post the comment\', async function (text: string) { … })')}. It is ideal for JSON bodies and long messages.`),
      CALL('tip', 'Try it', `Run ${c('features/practice/data-tables.feature')}, then change a value in the table so one check fails and read the error.`),
      CALL('interview', 'Interview question', `<b>What is a DataTable and which shapes do you know?</b> — A grid of data passed to a single step. One column gives a list, two columns without a header give a key-value map (rowsHash), and a header with rows gives a list of objects (hashes).`),
      CALL('interview', 'Interview question', `<b>Background versus Hooks?</b> — Background lives in the feature file for one feature and shows business steps; hooks are code, global, and hold technical set-up and tear-down.`),
    ] },
    { n: 117, title: 'Scenario Outline and Data-Driven Testing', blocks: [
      P(`A <b>Scenario</b> runs once. A <b>Scenario Outline</b> runs once for every row of its ${c('Examples')} table, with ${c('<column>')} replaced by that row's value. Running one test with many inputs is called <b>parameterization</b> or <b>data-driven testing (DDT)</b>.`),
      CODE(FILES['features/practice/outline-demo.feature'], 'features/practice/outline-demo.feature'),
      CODE(FILES['src/steps/outline-demo.steps.ts'], 'src/steps/outline-demo.steps.ts'),
      UL([`Each Examples row becomes its own test, so a failure names the exact row.`, `Give each Examples block a name and its own tags (${c('@delivery')} above) — you can run or skip one block.`, `Put negative rows in their own Examples block, listed first, then the positive ones.`, `Placeholders also work in the scenario title, so the report is readable.`]),
      H2('Scenario Outline versus Data Table'),
      TABLE(['', 'Scenario Outline + Examples', 'Data Table'], [
        ['What repeats', 'The whole scenario, once per row', 'Nothing — one step receives all rows'],
        ['Use when', 'You want one test per data set', 'One test needs a bunch of data'],
        ['Report', 'One result per row', 'One result for the scenario'],
      ]),
      H2('Where can test data come from?'),
      UL([`<b>Examples table</b> — small data sets, visible to everyone.`, `<b>JSON or CSV file</b> read with ${c('fs')} — larger lists kept apart from the code.`, `<b>Excel</b> — read with a library such as ${c('exceljs')} or ${c('xlsx')}.`, `<b>Database</b> — query with a driver (for example ${c('pg')}) when data lives there or you need DB validation.`, `<b>API</b> — create data through the Playwright ${c('request')} fixture, then use it.`]),
      CODE(`import * as fs from 'fs';

// users.json → [{ "user": "standard_user", "expected": "Products" }, …]
const rows = JSON.parse(fs.readFileSync('test-data/users.json', 'utf8'));
for (const row of rows) {
  test('Verify ' + row.user + ' can log in', async ({ page }) => { /* … */ });
}`, 'DATA-DRIVEN WITH A JSON FILE'),
      P(`Data-driven testing lets you build <b>positive and negative cases from one script</b>: the script stays the same; only the table grows.`),
      CALL('warn', 'Watch out', `Keep real passwords and personal data out of Examples tables and test files. Use test accounts, and read secrets from environment variables.`),
      CALL('tip', 'Try it', `Run ${c('features/practice/outline-demo.feature')}. Add a row (for example the "Small" size again) and see a new test appear. Then add a tag to one Examples block and run only that tag: ${c('npx cucumber-js --tags "@delivery"')}.`),
      CALL('interview', 'Interview question', `<b>How do you do data-driven testing in Cucumber?</b> — With a Scenario Outline and an Examples table for small data, or data tables inside a step. For larger data I read JSON, CSV or Excel files, or query the database, keeping data separate from code.`),
    ] },
    { n: 118, title: 'Running Cucumber — Config, Tags, Dry Run and Rerunning Failures', blocks: [
      H2('Run a test the first time — the five steps'),
      UL([`Write the feature file.`, `Tag it (optional, but very useful once you have many scenarios).`, `Generate the missing step definitions (Cucumber prints a snippet for each undefined step) and write the Playwright code.`, `Configure the run in ${c('cucumber.js')}: which features, which steps, which formats, which tags.`, `Run ${c('npx cucumber-js')}.`]),
      H2('The config file (the new @CucumberOptions)'),
      CODE(`// cucumber.js
module.exports = {
  default: {
    paths: ['features/**/*.feature'],                         // which features
    require: ['src/steps/**/*.ts', 'src/support/**/*.ts'],    // where steps and hooks live ("glue")
    requireModule: ['ts-node/register'],
    format: ['progress', 'json:reports/cucumber.json', 'html:reports/cucumber.html', 'rerun:reports/@rerun.txt'],
    tags: '@smoke',                                           // default tags (optional)
    dryRun: false,
  },
  failed: {                                                   // a second profile, used only for reruns
    paths: ['@reports/@rerun.txt'],
    require: ['src/steps/**/*.ts', 'src/support/**/*.ts'],
    requireModule: ['ts-node/register'],
    format: ['progress'],
  },
};`, 'cucumber.js PROFILES'),
      TABLE(['Option', 'Meaning'], [
        [c('paths'), 'Folders or files with features. Pass several to run only "fleet" and "login".'], [c('require'), 'Where Cucumber finds step definitions and hooks'],
        [c('format'), 'Reports to produce (progress, json, html, rerun…)'], [c('tags'), 'A tag expression: @smoke, @smoke and not @slow'], [c('dryRun'), 'Check that every step has a definition without running anything'],
        [c('parallel'), 'Number of parallel workers'], [c('retry'), 'Retry a failed scenario this many times'],
      ]),
      H2('Choose what to run'),
      CODE(`npx cucumber-js                                   # everything the config lists
npx cucumber-js features/fleet                    # one folder
npx cucumber-js --tags "@smoke"                   # only @smoke scenarios
npx cucumber-js --tags "@login or @cart"          # either tag
npx cucumber-js --tags "@regression and not @wip" # combine
npx cucumber-js --dry-run                         # find undefined steps quickly`, 'COMMANDS'),
      P(`With no tags, Cucumber runs <b>every feature that is in ${c('paths')}</b> from top to bottom — and only those.`),
      H2('Run only the failed scenarios'),
      P(`The ${c('rerun')} formatter writes the failed scenarios into a text file. A second profile reads that file, so one command can run the failures again:`),
      CODE(`npx cucumber-js                       # run all, writes reports/@rerun.txt
npx cucumber-js --profile failed      # run only what failed last time

# package.json
"test":        "cucumber-js",
"test:rerun":  "cucumber-js --profile failed",
"test:ci":     "cucumber-js || cucumber-js --profile failed"`, 'RERUN FAILED'),
      CALL('note', 'Retry versus rerun', `${c('--retry 2')} repeats a failed scenario immediately. Use it sparingly: retries can hide flaky tests. A rerun after the whole suite is easier to see in the report.`),
      H2('"100% coverage" through the framework'),
      P(`A feature file cannot hide a step: every line must have a definition, or Cucumber reports <b>Undefined step</b> and fails the scenario. So the written scenarios are always the executed scenarios. That is coverage of your <i>requirements</i>, not of the application code.`),
      CALL('tip', 'Try it', `In the IDE terminal run ${c('npx cucumber-js --tags "@outline"')} and then ${c('--tags "@tables"')}. Break one value and watch which scenario shows in the Testing view.`),
      CALL('interview', 'Interview question', `<b>How do you run only certain tests?</b> — Tags: I tag scenarios (@smoke, @regression) and pass a tag expression on the command line, or choose folders in ${c('paths')}. CI jobs and npm scripts use different tags.`),
      CALL('interview', 'Interview question', `<b>How do you rerun only the failed scenarios?</b> — Add the rerun formatter so failures are written to @rerun.txt, then run a second profile (or command) that uses that file as its paths.`),
    ] },
    { n: 119, title: 'Reports, CI and Jira Xray', blocks: [
      H2('Two kinds of report'),
      TABLE(['', 'Built-in formatters', 'A report generator (third party)'], [
        ['Examples', c('html:reports/cucumber.html') + ', ' + c('json:reports/cucumber.json'), 'multiple-cucumber-html-reporter or cucumber-html-reporter'],
        ['Setup', 'Only the ' + c('format') + ' option', 'Install a package, run a small script after the tests'],
        ['You get', 'Steps, durations, embedded screenshots', 'Dashboards: pass rate, charts, features by tag, browser and OS info'],
        ['Interview answer', 'The default one we always have', 'The richer one I show to the team'],
      ]),
      P(`Java teams use the <i>maven-cucumber-reporting</i> plugin for the second kind. In the JavaScript world the idea is the same: the <b>JSON</b> formatter writes the raw results, and a reporter package turns that JSON into a dashboard.`),
      CODE(`// generate-report.js — run after the tests: node generate-report.js
const report = require('multiple-cucumber-html-reporter');

report.generate({
  jsonDir: 'reports',                    // folder that holds cucumber.json
  reportPath: 'reports/html',
  reportName: 'Shop automation report',
  metadata: { browser: { name: 'chrome', version: 'latest' }, device: 'CI agent', platform: { name: 'linux' } },
});

// package.json
"test:report": "cucumber-js; node generate-report.js"`, 'A DASHBOARD REPORT'),
      CALL('warn', 'Always run through the command line for the dashboard', `The dashboard is created by the script after the run, so start it with the npm script (or your CI job), not only from the IDE's Run button.`),
      H2('Screenshots in the report'),
      P(`Attach the picture in an ${c('After')} hook when the scenario fails (lesson 115). Both the built-in HTML formatter and the dashboard show attached images next to the failed step.`),
      H2('Running in CI'),
      CODE(`# .github/workflows/bdd.yml (excerpt)
- run: npm ci && npx playwright install --with-deps
- run: npm run test:ci          # run all, then rerun failures once
- run: npm run test:report
  if: always()
- uses: actions/upload-artifact@v4
  if: always()
  with: { name: bdd-report, path: reports/ }`, 'CI JOB'),
      UL([`Jenkins, GitHub Actions, GitLab and others work the same way: install, run, publish the report folder.`, `Plugins can also rerun failed tests; in plain Cucumber you do it with the rerun profile from lesson 118.`, `Run smoke tests on every pull request and the full suite nightly, using tags.`]),
      H2('Jira and Xray'),
      P(`Xray is a Jira test-management app. A common setup: Cucumber writes ${c('cucumber.json')}, the CI job uploads that file to Xray's import endpoint (or uses its plugin), and the results appear on the Jira test execution — for example the smoke run every morning. Scenarios are linked to Jira with a tag such as ${c('@PROJ-123')}.`),
      CALL('note', 'Check your own tool', `The exact upload step depends on your Jira, Xray version and permissions. Ask your team for the endpoint and token; keep the token in a CI secret, never in the repository.`),
      CALL('interview', 'Interview question', `<b>What reports do you generate?</b> — The JSON and HTML formatters on every run, plus a dashboard report built from the JSON for the team. Failed scenarios have screenshots attached by an After hook.`),
      CALL('interview', 'Interview question', `<b>How are results sent to Jira?</b> — CI uploads the Cucumber JSON to Xray, so the daily smoke results show up on the test execution in Jira.`),
    ] },
    { n: 120, title: 'A Complete Cucumber Framework, Reuse and Interview Q&A', blocks: [
      P(`This lesson puts the pieces together and gives you ready answers. First, a recommended folder structure for a Cucumber.js + Playwright project:`),
      CODE(`project/
  features/                  # *.feature, grouped by area (login/, cart/, fleet/)
  src/
    steps/                   # step definitions (thin: business meaning)
    support/                 # hooks, World, config helpers
    locators/                # feature.pagelocators.ts (or pages/ for POM)
    utils/                   # wrapper.ts, data readers, API helpers
  test-data/                 # users.json, products.csv
  reports/                   # json, html, @rerun.txt (git-ignored)
  cucumber.js                # profiles
  package.json               # scripts: test, test:smoke, test:rerun, test:report`, 'FOLDERS'),
      H2('A "pages" factory — one object to reach every page'),
      P(`With Page Objects it is tedious to create every page class in every step. The notes' <b>Pages class</b> idea fixes that: one class owns lazily-created page objects. In TypeScript, put it on the World so steps just call ${c('this.pages.login.open()')}.`),
      CODE(`// src/pages/pages.ts
export class Pages {
  private cache = new Map<string, unknown>();
  constructor(private page: import('@playwright/test').Page) {}
  private get<T>(key: string, make: () => T): T {
    if (!this.cache.has(key)) this.cache.set(key, make());     // create once, reuse after
    return this.cache.get(key) as T;
  }
  get login()    { return this.get('login',    () => new LoginPage(this.page)); }
  get vehicles() { return this.get('vehicles', () => new VehiclesPage(this.page)); }
}

// src/support/hooks.ts
Before(async function () { this.pages = new Pages(this.page); });

// a step
Given('user is on the landing page', async function () { await this.pages.login.open(); });`, 'PAGES FACTORY'),
      CALL('tip', 'Style choice', `If your team uses the pagelocators + wrapper style (lessons 101–103), the same idea applies: the Before hook creates ${c('this.wrapper')} once and every step reuses it.`),
      H2('Writing reusable code'),
      UL([`Each distinct step sentence has <b>one</b> definition. Another scenario with the same sentence automatically reuses it.`, `Use ${c('{string}')} and ${c('{int}')} parameters so one definition serves many values.`, `Keep steps thin: business meaning in the step, selectors in locator files, generic actions in the wrapper.`, `Prefer declarative steps ("I log in as a store manager") over clicks ("I click #login").`]),
      H3(`Q1. What is Cucumber?`),
      P(`A BDD framework that executes plain-text Gherkin scenarios by matching each step to code. It runs and organizes tests; it does not automate the browser itself.`),
      H3(`Q2. What are the main parts of a Cucumber framework?`),
      P(`Feature files, step definitions, the config/runner, hooks and tags — plus the tools behind them: Playwright, reports and CI.`),
      H3(`Q3. What is Gherkin?`),
      P(`A business-readable language with keywords such as Feature, Scenario, Given, When, Then, And, But, Background and Scenario Outline.`),
      H3(`Q4. What is the workflow of a Cucumber run?`),
      P(`Cucumber reads a step from the feature file, finds the matching step definition, runs it, and the definition uses locators, a wrapper or page objects to drive Playwright.`),
      H3(`Q5. What is a Background?`),
      P(`Steps shared by every scenario in one feature file. They run before each scenario and must be placed first in the file.`),
      H3(`Q6. What are hooks?`),
      P(`Before and After code that runs around every scenario (plus BeforeAll and AfterAll once per run). Used for start-up, clean-up and failure screenshots; can be limited with tags.`),
      H3(`Q7. How do you run a hook only for specific scenarios?`),
      P(`Pass a tag expression: Before({ tags: '@storemanager' }, fn). Without tags the hook runs for every scenario.`),
      H3(`Q8. Can you change the order of hooks?`),
      P(`In Cucumber.js hooks run in definition order (After in reverse). Java Cucumber offers an order option; in TypeScript you define them in the order you need.`),
      H3(`Q9. What is a DataTable?`),
      P(`A grid under a step that passes many values to one step definition. Use raw, rows, hashes or rowsHash depending on its shape.`),
      H3(`Q10. Scenario versus Scenario Outline?`),
      P(`A Scenario runs once. A Scenario Outline runs once per row of its Examples table, which gives parameterization and data-driven testing.`),
      H3(`Q11. How do you do data-driven testing?`),
      P(`Examples tables or data tables for small data; JSON, CSV, Excel or database data for larger sets, always kept apart from the step code.`),
      H3(`Q12. How do you run only failed scenarios?`),
      P(`The rerun formatter writes failures to a file; a second profile uses that file as its paths. CI runs the full suite first, then that profile.`),
      H3(`Q13. How do you run certain groups of tests?`),
      P(`Tags and tag expressions on the command line (--tags "@smoke and not @wip") or by pointing paths to certain folders.`),
      H3(`Q14. What happens if you run with no tags?`),
      P(`Every feature inside the configured paths runs, from top to bottom.`),
      H3(`Q15. How is the "100% coverage" claim justified?`),
      P(`Every line of a feature must have a step definition or Cucumber reports an undefined step — so every written requirement is executed. It covers requirements, not code.`),
      H3(`Q16. How do you reuse code across the framework?`),
      P(`One step definition per sentence, parameters for variable parts, shared locators and a wrapper, and a pages/World object created once per scenario.`),
      H3(`Q17. Which reports do you create?`),
      P(`JSON and HTML formatters on every run and a richer dashboard generated from the JSON. Failed scenarios carry a screenshot from the After hook.`),
      H3(`Q18. How do results reach Jira?`),
      P(`CI uploads the Cucumber JSON to Xray (or uses its plugin), so each run appears on a Jira test execution.`),
      H3(`Q19. How do you run Cucumber from the command line?`),
      P(`npx cucumber-js, with options such as --tags, --profile, --dry-run, --parallel and --format. Package scripts wrap the common ones.`),
      H3(`Q20. What does your framework contain?`),
      P(`Cucumber.js and TypeScript, Playwright, locator files with a wrapper (or page objects), hooks, reports with screenshots, test-data readers, Git and a CI server.`),
      CALL('tip', 'How to answer in an interview', `Start with the definition in one sentence, then add <b>how you use it in your project</b> — the sprint story, the tags, the reports. Real details make the answer yours.`),
    ] },
  ];

  const iM9 = C.modules.findIndex(m => m.id === 'm9');
  if (iM9 >= 0) C.modules[iM9].chapters.push(114, 115, 116, 117, 118, 119, 120);
  C.extraChapters = (C.extraChapters || []).concat(chapters.map(ch => ({ ...ch, part: 8, page: null, extra: true })));
  Object.assign(C.docs, {
    114: [{ t: 'Cucumber — BDD', u: 'https://cucumber.io/docs/bdd/' }, { t: 'cucumber-js on GitHub', u: 'https://github.com/cucumber/cucumber-js' }],
    115: [{ t: 'cucumber-js — Hooks', u: 'https://github.com/cucumber/cucumber-js/blob/main/docs/support_files/api_reference.md' }, { t: 'Cucumber — Hooks', u: 'https://cucumber.io/docs/cucumber/api/#hooks' }],
    116: [{ t: 'Cucumber — Gherkin: Background and data tables', u: 'https://cucumber.io/docs/gherkin/reference/' }],
    117: [{ t: 'Cucumber — Scenario Outline', u: 'https://cucumber.io/docs/gherkin/reference/#scenario-outline' }],
    118: [{ t: 'cucumber-js — CLI and profiles', u: 'https://github.com/cucumber/cucumber-js/blob/main/docs/cli.md' }, { t: 'Cucumber — Tag expressions', u: 'https://cucumber.io/docs/cucumber/api/#tag-expressions' }],
    119: [{ t: 'cucumber-js — Formatters', u: 'https://github.com/cucumber/cucumber-js/blob/main/docs/formatters.md' }, { t: 'multiple-cucumber-html-reporter', u: 'https://github.com/wswebcreation/multiple-cucumber-html-reporter' }],
    120: [{ t: 'cucumber-js documentation', u: 'https://github.com/cucumber/cucumber-js/tree/main/docs' }],
  });
  Lab.mapChapterPractice({ 115: 'features/practice/hooks-demo.feature', 116: 'features/practice/data-tables.feature', 117: 'features/practice/outline-demo.feature' });

  /* ---------------- challenges ---------------- */
  Lab.addChallenges([
    { id: 'c28', ch: 115, title: 'Write a tagged hook', goal: 'The @c28 scenario expects one challenge-audit entry. Write a Before hook that runs only for @c28 scenarios and sets this.challengeAudit to an array with one item.', needs: [/Before\(\s*\{\s*tags:\s*['"]@c28['"]/], checkFile: 'src/support/challenge-hooks.ts', file: 'features/challenges/c28.feature', hint: "Before({ tags: '@c28' }, async function () { this.challengeAudit = ['started']; });",
      extraFiles: { 'src/support/challenge-hooks.ts': `import { Before, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';

// TODO: add a Before hook that only runs for scenarios tagged @c28
// and gives the World a "challengeAudit" array with one entry: this.challengeAudit = ['started'];

Then('the challenge audit list has {int} entry', async function (count: number) {
  expect((this.challengeAudit ?? []).length).toBe(count);
});
` },
      code: `Feature: My first tagged hook

  Scenario: No tag, no entry
    Given I open the shop login page
    Then the challenge audit list has 0 entry

  @c28
  Scenario: The tag switches the hook on
    Given I open the shop login page
    Then the challenge audit list has 1 entry
` },
    { id: 'c29', ch: 116, title: 'Fill a form from a data table', goal: 'Implement the step "I fill the checkout form with:" so it fills every label in the table using rowsHash().', needs: [/rowsHash\(\)/, /getByLabel/], checkFile: 'src/steps/challenge-table.steps.ts', file: 'features/challenges/c29.feature', hint: "for (const [label, value] of Object.entries(table.rowsHash())) await this.page.getByLabel(label).fill(value);",
      extraFiles: { 'src/steps/challenge-table.steps.ts': `import { When, Then, DataTable } from '@cucumber/cucumber';
import { expect } from '@playwright/test';

// TODO: implement this step. The table has two columns (label | value) and no header row.
When('I fill the checkout form with:', async function (table: DataTable) {
  await this.page.goto('/widgets/text-inputs');
});

Then('the Bio field holds {string}', async function (text: string) {
  await expect(this.page.getByLabel('Bio')).toHaveValue(text);
});
` },
      code: `Feature: Fill a form with a data table

  Scenario: Email and bio from a table
    When I fill the checkout form with:
      | Email | satya@example.com |
      | Bio   | Automation tester |
    Then the Bio field holds "Automation tester"
` },
    { id: 'c30', ch: 117, title: 'Turn it into a Scenario Outline', goal: 'Replace the three nearly identical scenarios with one Scenario Outline and an Examples table.', needs: [/Scenario Outline:/, /Examples:/, /<option>/], file: 'features/challenges/c30.feature', hint: 'Scenario Outline: … When I choose the option "<option>" … Examples: | option | shown |',
      code: `Feature: Radio buttons

  # TODO: replace these three scenarios with ONE Scenario Outline + Examples
  Scenario: Small
    Given I open the radio buttons page
    When I choose the option "Small"
    Then the result line contains "Size: s"

  Scenario: Medium
    Given I open the radio buttons page
    When I choose the option "Medium"
    Then the result line contains "Size: m"

  Scenario: Large
    Given I open the radio buttons page
    When I choose the option "Large"
    Then the result line contains "Size: l"
` },
  ]);

  /* ---------------- typing topics ---------------- */
  C.typing.push(
    { id: 'outline-examples', icon: '📊', title: 'Scenario Outline with Examples', summary: 'Run one scenario for several login users with an Examples table.', level: 'Beginner', file: 'features/practice/my-outline.feature', steps: [
      ['Start with a tag and the feature name.', '# Tag the feature', '@outline-typing\nFeature: Login with several users'],
      ['A Scenario Outline runs once per Examples row.', '  # One outline, many rows', '  Scenario Outline: Login as <user>'],
      ['Open the page first.', '    # Context', '    Given I open the shop login page'],
      ['The placeholder in angle brackets is replaced by each row.', '    # Action', '    When I log in as "<user>" with password "<password>"'],
      ['Check the message for each user.', '    # Outcome', '    Then I should see the error "<message>"'],
      ['Start the Examples table. Name it so the report is readable.', '    # The data', '    Examples: Users that cannot log in'],
      ['The first row of the table holds the column names.', '      # Header', '      | user            | password     | message    |'],
      ['Add a locked user.', '      # Row 1', '      | locked_out_user | secret_sauce | locked out |'],
      ['And a wrong password. Press Run when you finish.', '      # Row 2', '      | standard_user   | wrong        | do not match |'],
    ] },
    { id: 'data-table-step', icon: '🗂', title: 'A step with a data table', summary: 'Receive a DataTable in a step definition and use rowsHash().', level: 'Intermediate', file: 'src/steps/my-table.steps.ts', steps: [
      ['Import the keywords and the DataTable type.', '// Cucumber building blocks', "import { When, DataTable } from '@cucumber/cucumber';"],
      ['Playwright gives us expect for checks.', '// Assertions', "import { expect } from '@playwright/test';"],
      ['A step ending in a colon receives a table as its last argument. Use a normal function so that this works.', '// A step with a table', "When('I enter the profile:', async function (table: DataTable) {"],
      ['Open the page that holds the form.', '  // Open the form', "  await this.page.goto('/widgets/text-inputs');"],
      ['rowsHash turns a two-column table into an object.', '  // key → value', '  const data = table.rowsHash();'],
      ['Loop over the entries.', '  // Each label and value', '  for (const [label, value] of Object.entries(data)) {'],
      ['Fill every field by its label.', '    // Type the value', '    await this.page.getByLabel(label).fill(value);'],
      ['Close the loop, assert one field, and close the step.', '  // Check one field', "  }\n  await expect(this.page.getByLabel('Email')).toHaveValue(data['Email'] ?? '');\n});"],
    ] },
  );

  /* ---------------- flashcards (from the Q&A in lesson 120) ---------------- */
  const installDecks = () => {
    if (!Lab.decks || Lab.decks._cuc) return;
    const prev = Lab.decks;
    Lab.decks = () => {
      const d = prev();
      if (!d.some(x => x.id === 'cucumber-qa')) {
        const ch = C.book && C.book.chapters.find(x => x.n === 120), cards = []; let cur = null;
        if (ch) ch.blocks.forEach(b => { if (b.t === 'h3' && /^Q\d+/.test(b.h)) { cur = { q: b.h.replace(/^Q\d+\.\s*/, ''), a: '' }; cards.push(cur); } else if (cur && b.t === 'p') cur.a += `<p>${b.h}</p>`; else if (b.t === 'call') cur = null; });
        if (cards.length) d.push({ id: 'cucumber-qa', title: 'Cucumber interview questions', ch: 120, cards });
      }
      return d;
    };
    Lab.decks._cuc = true;
  };
  installDecks(); window.addEventListener('DOMContentLoaded', installDecks); window.addEventListener('load', installDecks);

  C.changelog.unshift({ date: '6 Dec 2026', title: 'Cucumber, completed', isNew: true, body: 'Seven new lessons finish the Cucumber track: the big picture, hooks, data tables, outlines and data-driven testing, running and rerunning, reports with CI and Xray, and a full interview Q&A.', bullets: ['Lessons 114–120 with runnable features', '3 new challenges, 2 typing topics, 20 flashcards', 'Java notes translated to Cucumber.js with TypeScript'] });
})();

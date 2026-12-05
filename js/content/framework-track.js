/* ============================================================
   CONTENT PACK — Framework styles: Cucumber + pagelocators + wrapper
   Adds starter files, a roadmap module (lessons 101–106), challenges,
   typing topics and a code explainer. The Page Object Model content
   stays exactly as it is; this pack sits beside it.
   ============================================================ */
(function () {
  if (Lab.site.features.cucumber === false) return;
  const C = Lab.content;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  /* ---------------- starter files ---------------- */
  const FILES = {
'src/locators/login.pagelocators.ts': `// Page locators for the Login feature — one file per feature.
// Only selectors live here: no actions, no assertions.
export const LoginLocators = {
  usernameInput: '[data-test="username"]',
  passwordInput: '[data-test="password"]',
  loginButton: '[data-test="login-button"]',
  errorMessage: '[data-test="error"]',
} as const;
`,
'src/locators/inventory.pagelocators.ts': `// Page locators for the Inventory (products) feature.
export const InventoryLocators = {
  pageTitle: '[data-test="title"]',
  productCard: '[data-test="inventory-item"]',
  productName: '[data-test="inventory-item-name"]',
  productPrice: '[data-test="inventory-item-price"]',
  sortDropdown: '[data-test="product-sort-container"]',
  cartBadge: '[data-test="shopping-cart-badge"]',
  cartLink: '[data-test="shopping-cart-link"]',
  // dynamic locator: one function instead of six near-identical strings
  addToCart: (slug: string) => \`[data-test="add-to-cart-\${slug}"]\`,
} as const;
`,
'src/utils/wrapper.ts': `import { type Page, expect } from '@playwright/test';

/**
 * Shared, reusable actions for every feature.
 * Step definitions and tests call these — never page.* directly —
 * so waits, logging and error messages live in one place.
 */
export class Wrapper {
  constructor(private readonly page: Page) {}

  async navigate(path: string) {
    await this.page.goto(path);
  }

  async click(selector: string) {
    await this.page.locator(selector).click();
  }

  async fill(selector: string, value: string) {
    await this.page.locator(selector).fill(value);
  }

  async selectOption(selector: string, value: string) {
    await this.page.locator(selector).selectOption(value);
  }

  async getText(selector: string): Promise<string> {
    return (await this.page.locator(selector).first().textContent())?.trim() ?? '';
  }

  async verifyVisible(selector: string) {
    await expect(this.page.locator(selector).first()).toBeVisible();
  }

  async verifyText(selector: string, text: string) {
    await expect(this.page.locator(selector)).toHaveText(text);
  }

  async verifyContainsText(selector: string, text: string) {
    await expect(this.page.locator(selector)).toContainText(text);
  }

  async verifyUrl(part: string) {
    await expect(this.page).toHaveURL(new RegExp(part));
  }
}
`,
'src/support/hooks.ts': `import { Before, After, setDefaultTimeout } from '@cucumber/cucumber';
import { Wrapper } from '../utils/wrapper';

setDefaultTimeout(30_000);

// In a real project this hook launches the browser and sets this.page.
// In the sandbox this.page already exists, so we only build the wrapper.
Before(async function () {
  this.wrapper = new Wrapper(this.page);
});

After(async function ({ pickle, result }) {
  this.log(\`\${pickle.name} → \${result?.status}\`);
});
`,
'src/steps/login.steps.ts': `import { Given, When, Then } from '@cucumber/cucumber';
import { LoginLocators as L } from '../locators/login.pagelocators';
import { InventoryLocators as I } from '../locators/inventory.pagelocators';

Given('I open the shop login page', async function () {
  await this.wrapper.navigate('/shop');
});

When('I log in as {string}', async function (user: string) {
  await this.wrapper.fill(L.usernameInput, user);
  await this.wrapper.fill(L.passwordInput, 'secret_sauce');
  await this.wrapper.click(L.loginButton);
});

When('I log in as {string} with password {string}', async function (user: string, pass: string) {
  await this.wrapper.fill(L.usernameInput, user);
  await this.wrapper.fill(L.passwordInput, pass);
  await this.wrapper.click(L.loginButton);
});

Then('I should see the products page', async function () {
  await this.wrapper.verifyUrl('inventory');
  await this.wrapper.verifyText(I.pageTitle, 'Products');
});

Then('I should see the error {string}', async function (message: string) {
  await this.wrapper.verifyContainsText(L.errorMessage, message);
});
`,
'src/steps/cart.steps.ts': `import { When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { InventoryLocators as I } from '../locators/inventory.pagelocators';

When('I add {string} to the cart', async function (slug: string) {
  await this.wrapper.click(I.addToCart(slug));
});

When('I sort products by {string}', async function (option: string) {
  await this.wrapper.selectOption(I.sortDropdown, option);
});

Then('the cart badge shows {int}', async function (count: number) {
  await this.wrapper.verifyText(I.cartBadge, String(count));
});

Then('the first product price is {string}', async function (price: string) {
  expect(await this.wrapper.getText(I.productPrice)).toBe(price);
});
`,
'features/login.feature': `@login
Feature: Login
  As a shopper I want to log in so that I can buy products.

  Background:
    Given I open the shop login page

  @smoke
  Scenario: Valid user lands on the products page
    When I log in as "standard_user"
    Then I should see the products page

  @negative
  Scenario Outline: Login fails for <user>
    When I log in as "<user>" with password "<password>"
    Then I should see the error "<message>"

    Examples:
      | user            | password     | message      |
      | locked_out_user | secret_sauce | locked out   |
      | standard_user   | wrong        | do not match |
`,
'features/cart.feature': `@cart
Feature: Cart and sorting

  Background:
    Given I open the shop login page
    And I log in as "standard_user"

  Scenario: Add two products to the cart
    When I add "trail-backpack" to the cart
    And I add "bike-light" to the cart
    Then the cart badge shows 2

  Scenario: Sort by price, low to high
    When I sort products by "lohi"
    Then the first product price is "$7.99"
`,
'tests/login-wrapper.spec.ts': `import { test } from '@playwright/test';
import { Wrapper } from '../src/utils/wrapper';
import { LoginLocators as L } from '../src/locators/login.pagelocators';
import { InventoryLocators as I } from '../src/locators/inventory.pagelocators';

// The same login test as login-pom.spec.ts — written in the
// pagelocators + wrapper style instead of a Page Object.
test('standard user can log in (pagelocators + wrapper)', async ({ page }) => {
  const w = new Wrapper(page);
  await w.navigate('/shop');
  await w.fill(L.usernameInput, 'standard_user');
  await w.fill(L.passwordInput, 'secret_sauce');
  await w.click(L.loginButton);
  await w.verifyUrl('inventory');
  await w.verifyText(I.pageTitle, 'Products');
});
`,
  };
  Lab.addStarterFiles(FILES);

  /* ---------------- lessons (chapters 101–106) ---------------- */
  const P = h => ({ t: 'p', h }), H2 = h => ({ t: 'h2', h }), CODE = (code, file) => ({ t: 'code', code, file }), UL = items => ({ t: 'ul', items });
  const CALL = (k, label, h) => ({ t: 'call', k, label, h }), TABLE = (head, rows) => ({ t: 'table', head, rows });
  const c = s => `<code>${esc(s)}</code>`;
  const POM_CODE = `// pages/LoginPage.ts — Page Object Model
export class LoginPage {
  constructor(private page: Page) {}
  username = () => this.page.getByPlaceholder('Username');
  password = () => this.page.getByPlaceholder('Password');
  async login(user: string, pass = 'secret_sauce') {
    await this.username().fill(user);
    await this.password().fill(pass);
    await this.page.getByRole('button', { name: 'Login' }).click();
  }
}

// test
const login = new LoginPage(page);
await page.goto('/shop');
await login.login('standard_user');`;
  const WRAP_CODE = `// src/locators/login.pagelocators.ts — selectors only
export const LoginLocators = {
  usernameInput: '[data-test="username"]',
  passwordInput: '[data-test="password"]',
  loginButton: '[data-test="login-button"]',
};

// test (or Cucumber step) — generic wrapper actions + locators
const w = new Wrapper(page);
await w.navigate('/shop');
await w.fill(L.usernameInput, 'standard_user');
await w.fill(L.passwordInput, 'secret_sauce');
await w.click(L.loginButton);`;

  const chapters = [
    { n: 101, title: 'Two Ways to Organise a Framework — Page Objects vs pagelocators + wrapper', blocks: [
      P(`Most Playwright courses teach the <b>Page Object Model</b> (POM). Many real teams — especially Cucumber frameworks — use a flatter style instead: one ${c('*.pagelocators.ts')} file per feature that holds only selectors, and one shared ${c('wrapper.ts')} class with every reusable action. Both are valid. Knowing both lets you join any team and explain the trade-offs in an interview.`),
      H2('The same login, written both ways'),
      CODE(POM_CODE, 'PAGE OBJECT MODEL'),
      CODE(WRAP_CODE, 'PAGELOCATORS + WRAPPER'),
      P(`Both run in this IDE: open ${c('tests/login-pom.spec.ts')} and ${c('tests/login-wrapper.spec.ts')} and run them side by side.`),
      H2('What lives where'),
      TABLE(['Concern', 'Page Object Model', 'pagelocators + wrapper'], [
        ['Selectors', 'Inside each page class', `${c('feature.pagelocators.ts')} — one object per feature`],
        ['Actions', `Page-specific methods such as ${c('login()')}`, `Generic methods: ${c('click')}, ${c('fill')}, ${c('verifyText')}`],
        ['Business flow', 'Page methods', 'Step definitions or the test itself'],
        ['New page or feature', 'A new class', 'A new locators file — the wrapper does not change'],
        ['Logging, waits, retries', 'Per class or a BasePage', 'Once, inside the wrapper'],
      ]),
      H2('When each one fits'),
      UL([`<b>POM</b> — the UI has rich behaviour, you want methods that read like user intent, and tests are plain Playwright specs.`, `<b>pagelocators + wrapper</b> — Cucumber steps already describe the intent, most steps are generic (click, fill, verify), many testers add locators, and you want one place for logging and waits.`, `<b>Hybrid</b> — keep locators in pagelocators files and the wrapper for generic actions, and add a small helper (for example ${c('loginAs(user)')}) only where a flow repeats in many scenarios.`]),
      CALL('tip', 'Pick by team, not by fashion', 'The best structure is the one your whole team can read and extend. Consistency beats cleverness in a test framework.'),
      CALL('warn', 'Watch out', `Do not let the wrapper become a "god class" full of feature flows. Generic actions go in the wrapper; feature-specific sequences belong in step definitions or a small feature helper.`),
      CALL('interview', 'Interview question', `<b>Your framework does not use POM. Is that a problem?</b> — No. The goal of POM is to keep selectors out of tests and avoid duplication. A pagelocators file per feature plus a shared wrapper meets the same goals: selectors live in one place, actions are reused, and a UI change is fixed in one file. With Cucumber, the step definitions already carry the business intent.`),
    ] },
    { n: 102, title: 'pagelocators.ts — One Locator File per Feature', blocks: [
      P(`A pagelocators file is a plain object of selectors for one feature or page. Tests and steps import it, so when the UI changes you fix a single line instead of hunting through every step.`),
      CODE(FILES['src/locators/login.pagelocators.ts'], 'src/locators/login.pagelocators.ts'),
      H2('Naming rules that keep files readable'),
      UL([`One file per feature: ${c('login.pagelocators.ts')}, ${c('checkout.pagelocators.ts')}.`, `Name by what the element <i>is</i>, with its type as a suffix: ${c('usernameInput')}, ${c('loginButton')}, ${c('errorMessage')}.`, `Export one object per file (${c('LoginLocators')}) and import it with a short alias: ${c("import { LoginLocators as L }")}.`, `${c('as const')} makes every value read-only and gives you autocomplete on the keys.`]),
      H2('Dynamic locators'),
      P(`When many elements differ only by an id, use a small function instead of repeating strings:`),
      CODE(`export const InventoryLocators = {
  productCard: '[data-test="inventory-item"]',
  addToCart: (slug: string) => \`[data-test="add-to-cart-\${slug}"]\`,
} as const;

// usage
await w.click(InventoryLocators.addToCart('bike-light'));`, 'DYNAMIC LOCATOR'),
      H2('Strings or Playwright locators?'),
      P(`String selectors work with any wrapper method that takes a selector. If you prefer user-facing locators such as ${c('getByRole')}, store <i>factories</i> that receive the page:`),
      CODE(`import type { Page } from '@playwright/test';

export const loginLocators = (page: Page) => ({
  loginButton: page.getByRole('button', { name: 'Login' }),
  username: page.getByPlaceholder('Username'),
});

// usage
const L = loginLocators(page);
await L.username.fill('standard_user');
await L.loginButton.click();`, 'LOCATOR FACTORY'),
      CALL('tip', 'Prefer stable attributes', `Ask developers for ${c('data-test')} or ${c('data-testid')} attributes. CSS classes and long XPaths break on every redesign.`),
      CALL('avoid', 'Avoid this', 'No clicks, fills or expects inside a pagelocators file. The moment a locator file does work, it is a page object in disguise — and harder to reuse.'),
      CALL('interview', 'Interview question', `<b>How do you handle a locator that changes per row or product?</b> — Make it a function in the pagelocators file, for example ${c('addToCart(slug)')}, or chain a filter: ${c("page.locator(card).filter({ hasText: name })")}.`),
    ] },
    { n: 103, title: 'wrapper.ts — One Place for Every Reusable Action', blocks: [
      P(`The wrapper is a small class that receives the page and exposes generic actions — navigate, click, fill, select, read text and verify. Every test and step goes through it, so you can add logging, retries or better error messages once and every feature benefits.`),
      CODE(FILES['src/utils/wrapper.ts'], 'src/utils/wrapper.ts'),
      H2('What belongs in the wrapper'),
      UL(['Generic actions: click, fill, select, check, hover, upload.', 'Generic checks: visible, text, contains text, URL, count.', 'Cross-cutting behaviour: logging, a screenshot on failure, a friendly step name.', `Nothing feature-specific — no ${c('loginAs()')} or ${c('checkout()')} here.`]),
      H2('Give every action a readable step name'),
      CODE(`import { test } from '@playwright/test';

async click(selector: string, name = selector) {
  await test.step(\`click \${name}\`, async () => {
    await this.page.locator(selector).click();
  });
}

// usage → the report shows "click Login button"
await w.click(L.loginButton, 'Login button');`, 'NAMED STEPS'),
      CALL('warn', 'Do not swallow errors', `A wrapper must never wrap actions in try/catch and carry on. If a click fails, the test must fail with Playwright's own message — that message is what tells you what went wrong.`),
      CALL('avoid', 'Avoid this', `Do not add ${c('waitForTimeout')} inside wrapper methods "to be safe". Playwright already auto-waits for every action and web-first assertion; fixed sleeps only make every test slower.`),
      CALL('interview', 'Interview question', `<b>What goes in a wrapper versus a step definition?</b> — The wrapper holds generic, reusable mechanics (click, fill, verify). The step definition holds business meaning ("I log in as …") and combines locators with wrapper calls.`),
    ] },
    { n: 104, title: 'Cucumber Basics — Features, Scenarios and Gherkin', blocks: [
      P(`Cucumber lets you describe behaviour in plain language (Gherkin) and connect each line to code. Product owners can read the feature files; testers implement the steps with Playwright.`),
      CODE(FILES['features/login.feature'], 'features/login.feature'),
      H2('Gherkin keywords'),
      TABLE(['Keyword', 'What it does'], [
        [c('Feature:'), 'One file = one feature. A short description can follow.'],
        [c('Background:'), 'Steps that run before every scenario in the file.'],
        [c('Scenario:'), 'One example of the behaviour — becomes one test.'],
        [c('Scenario Outline:') + ' + ' + c('Examples:'), 'The same scenario run once per table row; ' + c('<column>') + ' is replaced.'],
        [c('Given / When / Then'), 'Context, action, outcome. ' + c('And') + ' / ' + c('But') + ' continue the previous type.'],
        [c('@tag'), 'Labels for filtering runs: ' + c('@smoke') + ', ' + c('@negative') + '.'],
      ]),
      H2('Write steps that describe behaviour, not clicks'),
      CODE(`# Imperative — breaks when the UI changes
When I type "standard_user" into "#user-name"
And I click "#login-button"

# Declarative — survives UI changes
When I log in as "standard_user"`, 'GOOD VS BAD STEPS'),
      CALL('tip', 'Try it', `Open ${c('features/login.feature')} and press ▶ Run. Each scenario appears in the Testing view, and the Test steps panel shows every Given/When/Then with the Playwright actions inside it.`),
      CALL('interview', 'Interview question', `<b>Background versus a Before hook?</b> — Background is visible Gherkin: business steps the reader should see (open the login page). A Before hook is hidden technical setup (create the wrapper, clear cookies, start tracing).`),
    ] },
    { n: 105, title: 'Step Definitions with Playwright — World, Expressions and Hooks', blocks: [
      P(`A step definition links a Gherkin line to code. Cucumber matches the step text against each definition's pattern and calls the function with the captured values.`),
      CODE(FILES['src/steps/login.steps.ts'], 'src/steps/login.steps.ts'),
      H2('Cucumber expressions'),
      TABLE(['Placeholder', 'Matches', 'Your function receives'], [
        [c('{string}'), c('"standard_user"') + ' or ' + c("'x'"), 'a string (quotes removed)'],
        [c('{int}'), c('2') + ', ' + c('-5'), 'a number'],
        [c('{float}'), c('7.99'), 'a number'],
        [c('{word}'), 'one word with no spaces', 'a string'],
      ]),
      H2('The World — what "this" is'),
      P(`Every scenario gets a fresh <b>World</b> object, available as ${c('this')} in steps and hooks. It carries the page and anything you store on it (such as ${c('this.wrapper')}). That is how steps share state within one scenario — never through global variables.`),
      CODE(FILES['src/support/hooks.ts'], 'src/support/hooks.ts'),
      CALL('warn', 'The arrow-function trap', `Write steps as ${c('async function () { … }')}, never as arrow functions. An arrow function has no ${c('this')}, so ${c('this.page')} and ${c('this.wrapper')} are undefined.`),
      H2('Data tables'),
      CODE(`When I fill the checkout form:
  | firstName | lastName | postalCode |
  | Satya     | K        | 560001     |

When('I fill the checkout form:', async function (table: DataTable) {
  const [row] = table.hashes();   // [{ firstName: 'Satya', ... }]
  await this.wrapper.fill('[data-test="firstName"]', row.firstName);
});`, 'DATA TABLE'),
      CALL('note', 'Sandbox note', `In your real project a ${c('Before')} hook launches the browser (${c('chromium.launch()')}) and creates ${c('this.page')}. In this IDE the page already exists, and ${c('chromium.launch()')} simply returns the sandbox browser, so the same hook code still runs.`),
      CALL('interview', 'Interview question', `<b>How do steps share data inside a scenario?</b> — Through the World (${c('this')}): one step sets ${c('this.orderId')}, a later step reads it. Each scenario gets a new World, so scenarios never leak state into each other.`),
    ] },
    { n: 106, title: 'Running, Tagging and Debugging Cucumber Tests', blocks: [
      P(`This lesson covers the day-to-day: running a subset with tags, reading undefined-step errors, and wiring Cucumber into a real project.`),
      H2('Running in this IDE'),
      UL([`Open a ${c('.feature')} file and press ▶ Run, or run one scenario from the Testing view.`, `Terminal: ${c('npx cucumber-js')} runs every feature; ${c('npx cucumber-js --tags "@smoke"')} runs a tag.`, `Steps are loaded automatically from ${c('src/steps')} and ${c('src/support')}.`]),
      H2('A typical real-project setup'),
      CODE(`// cucumber.js (project root)
module.exports = {
  default: {
    require: ['src/steps/**/*.ts', 'src/support/**/*.ts'],
    requireModule: ['ts-node/register'],
    format: ['progress', 'html:reports/cucumber-report.html'],
    parallel: 2,
  },
};

// package.json scripts
"test:bdd": "cucumber-js",
"test:smoke": "cucumber-js --tags @smoke"`, 'CUCUMBER.JS CONFIG'),
      H2('Tag expressions'),
      TABLE(['Expression', 'Runs'], [[c('@smoke'), 'scenarios tagged @smoke'], [c('@smoke and not @wip'), 'smoke tests that are not work in progress'], [c('@login or @cart'), 'either tag']]),
      H2('Common errors'),
      TABLE(['Message', 'Cause and fix'], [
        ['Undefined step', 'No definition matches the text. Copy the suggested snippet into a steps file; check spelling and quotes.'],
        ['Ambiguous step', 'Two definitions match the same text. Make one pattern more specific.'],
        [c("Cannot read properties of undefined (reading 'fill')"), `The step used an arrow function, or the Before hook did not set ${c('this.wrapper')}.`],
        ['Function timed out', `A step took longer than ${c('setDefaultTimeout')}. Look for a missing ${c('await')} or a locator that never appears.`],
      ]),
      CALL('tip', 'Debugging tip', 'When a step fails, open the Test steps panel: the failing Gherkin line is marked, and the Playwright action inside it shows the exact locator and error.'),
      CALL('interview', 'Interview question', `<b>How do you run only part of a Cucumber suite in CI?</b> — With tag expressions (${c('--tags "@smoke and not @wip"')}) and separate npm scripts or CI jobs per tag; parallel workers via ${c('parallel')} in the config.`),
    ] },
  ];
  C.extraParts = (C.extraParts || []).concat([{ n: 8, title: 'Framework Styles and Cucumber', intro: 'Page Objects, the pagelocators + wrapper style, and Cucumber with Playwright.' }]);
  C.extraChapters = (C.extraChapters || []).concat(chapters.map(ch => ({ ...ch, part: 8, page: null, extra: true })));

  /* ---------------- roadmap module (after Module 6) ---------------- */
  const i6 = C.modules.findIndex(m => m.id === 'm6');
  C.modules.splice(i6 + 1, 0, { id: 'm9', icon: '🥒', title: 'Cucumber and the pagelocators + wrapper style', desc: 'The framework style many teams use: locator files, a shared wrapper and Cucumber features — beside the Page Object Model.', chapters: [101, 102, 103, 104, 105, 106] });

  Object.assign(C.docs, {
    101: [{ t: 'Playwright — Page object models', u: 'https://playwright.dev/docs/pom' }, { t: 'Playwright — Best practices', u: 'https://playwright.dev/docs/best-practices' }],
    102: [{ t: 'Playwright — Locators', u: 'https://playwright.dev/docs/locators' }],
    103: [{ t: 'Playwright — Actions', u: 'https://playwright.dev/docs/input' }, { t: 'Playwright — Auto-waiting', u: 'https://playwright.dev/docs/actionability' }],
    104: [{ t: 'Cucumber — Gherkin reference', u: 'https://cucumber.io/docs/gherkin/reference/' }, { t: 'cucumber-js on GitHub', u: 'https://github.com/cucumber/cucumber-js' }],
    105: [{ t: 'Cucumber — Step definitions', u: 'https://cucumber.io/docs/cucumber/step-definitions/' }, { t: 'Cucumber — Expressions', u: 'https://cucumber.io/docs/cucumber/cucumber-expressions/' }, { t: 'Cucumber — Sharing state (World)', u: 'https://cucumber.io/docs/cucumber/state/' }],
    106: [{ t: 'Cucumber — Tag expressions', u: 'https://cucumber.io/docs/cucumber/api/#tag-expressions' }, { t: 'cucumber-js documentation', u: 'https://github.com/cucumber/cucumber-js/tree/main/docs' }],
  });
  Lab.mapChapterPractice({ 101: 'tests/login-wrapper.spec.ts', 104: 'features/login.feature', 106: 'features/cart.feature' });

  /* ---------------- challenges ---------------- */
  Lab.addChallenges([
    { id: 'c16', ch: 102, title: 'Locators for checkout', goal: 'Fill src/locators/checkout.pagelocators.ts with the checkout selectors, then use them with the wrapper to finish an order and see "Thank you for your order!".', needs: [/CheckoutLocators/], checkFile: 'src/locators/checkout.pagelocators.ts', hint: "firstName: '[data-test=\"firstName\"]', … finish: '[data-test=\"finish\"]'",
      extraFiles: { 'src/locators/checkout.pagelocators.ts': `// TODO: add the checkout selectors (data-test attributes):
// firstName, lastName, postalCode, continueButton, finishButton, completeHeader
export const CheckoutLocators = {
  firstName: '',
} as const;
` },
      code: `import { test } from '@playwright/test';
import { Wrapper } from '../src/utils/wrapper';
import { LoginLocators as L } from '../src/locators/login.pagelocators';
import { InventoryLocators as I } from '../src/locators/inventory.pagelocators';
import { CheckoutLocators as C } from '../src/locators/checkout.pagelocators';

test('checkout with locator files', async ({ page }) => {
  const w = new Wrapper(page);
  await w.navigate('/shop');
  await w.fill(L.usernameInput, 'standard_user');
  await w.fill(L.passwordInput, 'secret_sauce');
  await w.click(L.loginButton);
  await w.click(I.addToCart('bike-light'));
  await w.click(I.cartLink);
  await w.click('[data-test="checkout"]');
  // TODO: use C.firstName, C.lastName, C.postalCode, C.continueButton, C.finishButton
  await w.verifyText(C.completeHeader, 'Thank you for your order!');
});
` },
    { id: 'c17', ch: 103, title: 'A new wrapper method', goal: 'Add verifyCount(selector, count) to src/utils/wrapper.ts and use it to check there are 6 products.', needs: [/verifyCount\s*\(/], checkFile: 'src/utils/wrapper.ts', hint: 'async verifyCount(selector: string, count: number) { await expect(this.page.locator(selector)).toHaveCount(count); }',
      code: `import { test } from '@playwright/test';
import { Wrapper } from '../src/utils/wrapper';
import { LoginLocators as L } from '../src/locators/login.pagelocators';
import { InventoryLocators as I } from '../src/locators/inventory.pagelocators';

test('six products are listed', async ({ page }) => {
  const w = new Wrapper(page);
  await w.navigate('/shop');
  await w.fill(L.usernameInput, 'standard_user');
  await w.fill(L.passwordInput, 'secret_sauce');
  await w.click(L.loginButton);
  // TODO: add verifyCount to the wrapper, then:
  await w.verifyCount(I.productCard, 6);
});
` },
    { id: 'c18', ch: 104, title: 'A Scenario Outline for sorting', goal: 'Turn the sorting check into a Scenario Outline with Examples for lohi ($7.99) and hilo ($49.99).', needs: [/Scenario Outline:/, /Examples:/, /hilo/], file: 'features/challenges/c18.feature', hint: 'When I sort products by "<order>"  /  Then the first product price is "<price>"',
      code: `Feature: Sorting products

  Background:
    Given I open the shop login page
    And I log in as "standard_user"

  # TODO: replace this scenario with a Scenario Outline + Examples table
  Scenario: Sort low to high
    When I sort products by "lohi"
    Then the first product price is "$7.99"
` },
    { id: 'c19', ch: 105, title: 'Write a step definition', goal: 'The feature is ready but its last step is undefined. Implement it in src/steps/challenge.steps.ts.', needs: [/the products page lists \{int\} products/], checkFile: 'src/steps/challenge.steps.ts', file: 'features/challenges/c19.feature', hint: "Then('the products page lists {int} products', async function (n: number) { await expect(this.page.locator(I.productCard)).toHaveCount(n); });",
      extraFiles: { 'src/steps/challenge.steps.ts': `import { Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { InventoryLocators as I } from '../locators/inventory.pagelocators';

// TODO: implement the step "the products page lists {int} products"
// Use a normal function (not an arrow function) so that "this" works.
` },
      code: `Feature: My first step definition

  Scenario: Count the products
    Given I open the shop login page
    When I log in as "standard_user"
    Then the products page lists 6 products
` },
  ]);

  /* ---------------- learn-by-typing topics ---------------- */
  C.typing.push(
    { id: 'gherkin', icon: '🥒', title: 'Your first feature file', summary: 'Write a Cucumber scenario in Gherkin and run it with the existing steps.', level: 'Beginner', file: 'features/practice/my-login.feature', steps: [
      ['A feature file starts with Feature and a short name.', '# One file describes one behaviour', 'Feature: Log in from the shop'],
      ['Each Scenario becomes one test. Indent it under the feature.', '  # One example of that behaviour', '  Scenario: Standard user logs in'],
      ['Given sets the scene. This text must match a step definition exactly.', '    # Context', '    Given I open the shop login page'],
      ['When is the action. The quoted value is passed to the step as a {string}.', '    # Action', '    When I log in as "standard_user"'],
      ['Then is the outcome we check. Press Run when you finish.', '    # Outcome', '    Then I should see the products page'],
    ] },
    { id: 'wrapper-style', icon: '🧰', title: 'Locators + wrapper test', summary: 'The pagelocators + wrapper style in a plain Playwright test.', level: 'Beginner', file: 'tests/practice/wrapper-login.spec.ts', steps: [
      ['Import test from Playwright.', '// Playwright test runner', "import { test } from '@playwright/test';"],
      ['Import the shared wrapper.', '// Reusable actions', "import { Wrapper } from '../../src/utils/wrapper';"],
      ['Import the login locators with a short alias.', '// Selectors for the login feature', "import { LoginLocators as L } from '../../src/locators/login.pagelocators';"],
      ['Declare the test.', '// The test', "test('login with the wrapper', async ({ page }) => {"],
      ['Create one wrapper for this page.', '  // One wrapper per page', '  const w = new Wrapper(page);'],
      ['Navigate through the wrapper.', '  // Open the shop', "  await w.navigate('/shop');"],
      ['Fill fields using locator keys, not raw selectors.', '  // Username', "  await w.fill(L.usernameInput, 'standard_user');"],
      ['Same for the password.', '  // Password', "  await w.fill(L.passwordInput, 'secret_sauce');"],
      ['Click the login button.', '  // Submit', '  await w.click(L.loginButton);'],
      ['Check the URL through the wrapper and close the test.', '  // Verify', "  await w.verifyUrl('inventory');\n});"],
    ] },
  );

  /* ---------------- code explainer ---------------- */
  C.explainers.push({ id: 'step-defs', icon: '🥒', level: 'Intermediate', title: 'Cucumber step definitions with a wrapper', summary: 'How a Gherkin line reaches Playwright through steps, locators and the wrapper.', file: 'src/steps/login.steps.ts', code: FILES['src/steps/login.steps.ts'].trim(),
    notes: { 1: 'Given, When and Then register step definitions. Cucumber matches each Gherkin line against these patterns.', 2: 'Locators come from the feature\'s pagelocators file, imported with a short alias (L).', 5: 'A step definition: the text must match the feature file exactly. Use a normal function so "this" is the World.', 6: 'this.wrapper was created in the Before hook (src/support/hooks.ts). Every step uses the same wrapper.', 9: '{string} captures the quoted value from the step — "standard_user" arrives as user.', 10: 'The wrapper call takes a locator key, not a raw selector — change the selector once, in the locators file.', 21: 'Then steps hold the checks. verifyUrl and verifyText use web-first assertions, so they wait automatically.', 26: 'Another {string}: the error text comes straight from the Examples table of the Scenario Outline.' } });

  C.changelog.unshift({ date: '5 Dec 2026', title: 'Cucumber and the pagelocators + wrapper style', isNew: true, body: 'A new roadmap module next to the Page Object Model: locator files, a shared wrapper, and Cucumber features that run right in the IDE.', bullets: ['6 lessons, 4 challenges, 2 typing topics', 'Run .feature files with ▶ Run or npx cucumber-js', 'Step suggestions while you type Given/When/Then'] });
})();

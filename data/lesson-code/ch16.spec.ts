import { test, expect, type Page, type Locator } from '@playwright/test';

// Chapter 16 · Functions and Classes in TypeScript — complete code

type Logger = (msg: string) => void;
const log: Logger = m => console.log('[log]', m);

async function getTitle(page: Page): Promise<string> { return page.title(); }   // typed async return

abstract class BasePage {
  constructor(protected readonly page: Page) {}                     // parameter property
  abstract readonly path: string;
  async open() { await this.page.goto(this.path); }
}

interface Loginable { login(user: string): Promise<void> }

class LoginPage extends BasePage implements Loginable {
  readonly path = '/shop';
  private readonly username: Locator;
  constructor(page: Page) { super(page); this.username = page.getByPlaceholder('Username'); } // initialise fields in the constructor
  async login(user: string, pass = 'secret_sauce') {
    await this.username.fill(user);
    await this.page.getByPlaceholder('Password').fill(pass);
    await this.page.getByRole('button', { name: 'Login' }).click();
  }
}

class Config {
  private static instance: Config;
  private constructor(readonly baseURL: string) {}
  static get() { return (this.instance ??= new Config('https://practice.qa')); }   // singleton
}

test.describe('Ch 16 · Functions and Classes in TypeScript', () => {
  test('16.1 Typed functions and callbacks', () => {
    const total = (prices: number[], tax = 0.08): number => prices.reduce((a, b) => a + b, 0) * (1 + tax);
    log(`total with tax: ${total([10, 20]).toFixed(2)}`);
  });

  test('16.2 Classes, access modifiers, abstract, implements', async ({ page }) => {
    const login = new LoginPage(page);
    await login.open();
    await login.login('standard_user');
    console.log('title via typed async function →', await getTitle(page));
    await expect(page).toHaveURL(/inventory/);
  });

  test('16.3 Static members and the singleton', () => {
    console.log('same instance?', Config.get() === Config.get(), '| baseURL:', Config.get().baseURL);
    expect(Config.get()).toBe(Config.get());
  });
});

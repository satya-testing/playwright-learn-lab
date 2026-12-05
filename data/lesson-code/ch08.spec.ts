import { test, expect } from '@playwright/test';

// Chapter 8 · Classes and OOP — complete code (the foundation of the Page Object Model)

class BasePage {
  static pagesCreated = 0;
  #secretToken = 'hidden';              // private field
  constructor(protected readonly path: string) { BasePage.pagesCreated++; }
  get url() { return 'https://practice.qa' + this.path; }   // getter
  describe() { return `BasePage at ${this.url}`; }
  hasToken() { return this.#secretToken.length > 0; }
}

class LoginPage extends BasePage {
  constructor() { super('/shop'); }      // super calls the parent constructor
  describe() { return `LoginPage (${super.describe()})`; }   // method overriding
}

class InventoryPage extends BasePage {
  constructor() { super('/shop/inventory'); }
  describe() { return 'InventoryPage — lists 6 products'; }
}

test.describe('Ch 8 · Classes and OOP', () => {
  test('8.1 Class basics', () => {
    const p = new BasePage('/todo');
    console.log(p.describe());
  });

  test('8.2 Getters, setters, static and private fields', () => {
    const login = new LoginPage();
    console.log('getter url →', login.url, '| private field works →', login.hasToken());
    console.log('static counter →', BasePage.pagesCreated);
  });

  test('8.3 Inheritance — extends and super', () => {
    const login = new LoginPage();
    console.log(login.describe());
    expect(login).toBeInstanceOf(BasePage);
  });

  test('8.4 The 4 pillars of OOP — with POM', () => {
    const pages: BasePage[] = [new LoginPage(), new InventoryPage()];
    // Polymorphism: same call, different behaviour
    pages.forEach(p => console.log('polymorphism →', p.describe()));
    console.log('Encapsulation: #secretToken cannot be read from outside');
    console.log('Abstraction: tests call describe() without knowing the details');
    console.log('Inheritance: LoginPage and InventoryPage reuse BasePage.url');
  });
});

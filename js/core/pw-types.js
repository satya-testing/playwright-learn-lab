window.PW_DTS = `
declare module '@playwright/test' {
  type StrOrRe = string | RegExp;
  type Role = 'alert'|'alertdialog'|'application'|'article'|'banner'|'blockquote'|'button'|'caption'|'cell'|'checkbox'|'code'|'columnheader'|'combobox'|'complementary'|'contentinfo'|'definition'|'deletion'|'dialog'|'directory'|'document'|'emphasis'|'feed'|'figure'|'form'|'generic'|'grid'|'gridcell'|'group'|'heading'|'img'|'insertion'|'link'|'list'|'listbox'|'listitem'|'log'|'main'|'marquee'|'math'|'meter'|'menu'|'menubar'|'menuitem'|'menuitemcheckbox'|'menuitemradio'|'navigation'|'none'|'note'|'option'|'paragraph'|'presentation'|'progressbar'|'radio'|'radiogroup'|'region'|'row'|'rowgroup'|'rowheader'|'scrollbar'|'search'|'searchbox'|'separator'|'slider'|'spinbutton'|'status'|'strong'|'subscript'|'superscript'|'switch'|'tab'|'table'|'tablist'|'tabpanel'|'term'|'textbox'|'time'|'timer'|'toolbar'|'tooltip'|'tree'|'treegrid'|'treeitem';
  interface TimeoutOpt { timeout?: number }
  interface ClickOptions extends TimeoutOpt { button?: 'left'|'right'|'middle'; clickCount?: number; force?: boolean; modifiers?: Array<'Alt'|'Control'|'ControlOrMeta'|'Meta'|'Shift'>; position?: { x: number; y: number }; trial?: boolean; delay?: number; noWaitAfter?: boolean }
  interface FilterOptions { has?: Locator; hasNot?: Locator; hasText?: StrOrRe; hasNotText?: StrOrRe; visible?: boolean }
  interface ByRoleOptions { name?: StrOrRe; exact?: boolean; checked?: boolean; disabled?: boolean; expanded?: boolean; includeHidden?: boolean; level?: number; pressed?: boolean; selected?: boolean }
  interface FilePayload { name: string; mimeType: string; buffer: Buffer }

  /** Locators are the central piece of Playwright's auto-waiting and retry-ability. A locator is a *recipe* to find element(s) — it is lazy and is resolved every time an action or assertion runs. */
  export interface Locator {
    /** Finds elements by ARIA role and accessible name — the #1 recommended locator.
     * @example page.getByRole('button', { name: 'Login' }) */
    getByRole(role: Role, options?: ByRoleOptions): Locator;
    /** Finds the element(s) containing the given text. Substring + case-insensitive by default; use { exact: true } for a full match. */
    getByText(text: StrOrRe, options?: { exact?: boolean }): Locator;
    /** Finds an input by its <label> text or aria-label. */
    getByLabel(text: StrOrRe, options?: { exact?: boolean }): Locator;
    /** Finds an input by its placeholder text. */
    getByPlaceholder(text: StrOrRe, options?: { exact?: boolean }): Locator;
    /** Finds an image by its alt text. */
    getByAltText(text: StrOrRe, options?: { exact?: boolean }): Locator;
    /** Finds an element by its title attribute. */
    getByTitle(text: StrOrRe, options?: { exact?: boolean }): Locator;
    /** Finds an element by test id (default attribute data-testid; change it with use.testIdAttribute). */
    getByTestId(testId: StrOrRe): Locator;
    /** CSS or XPath selector (XPath when it starts with // or xpath=). Supports Playwright pseudo-classes :has-text(), :text(), :text-is(), :visible. */
    locator(selectorOrLocator: string | Locator, options?: FilterOptions): Locator;
    /** Narrows the locator by text or by a child locator. @example rows.filter({ hasText: 'Backpack' }) */
    filter(options?: FilterOptions): Locator;
    first(): Locator;
    last(): Locator;
    /** Zero-based index. nth(-1) is the last element. */
    nth(index: number): Locator;
    and(locator: Locator): Locator;
    or(locator: Locator): Locator;
    frameLocator(selector: string): FrameLocator;
    contentFrame(): FrameLocator;
    readonly page: Page;

    /** Waits until the element is visible, enabled and stable, then clicks it. */
    click(options?: ClickOptions): Promise<void>;
    dblclick(options?: ClickOptions): Promise<void>;
    tap(options?: ClickOptions): Promise<void>;
    hover(options?: TimeoutOpt & { force?: boolean }): Promise<void>;
    /** Clears the input and sets a new value in one step (fires input + change events). */
    fill(value: string, options?: TimeoutOpt & { force?: boolean }): Promise<void>;
    clear(options?: TimeoutOpt): Promise<void>;
    /** Types character by character, firing key events for every character. Use for autocomplete-style inputs. */
    pressSequentially(text: string, options?: TimeoutOpt & { delay?: number }): Promise<void>;
    /** @deprecated Use fill() or pressSequentially(). */
    type(text: string, options?: TimeoutOpt & { delay?: number }): Promise<void>;
    /** Presses a key or a shortcut. @example locator.press('Enter'); locator.press('Control+A') */
    press(key: string, options?: TimeoutOpt): Promise<void>;
    check(options?: TimeoutOpt & { force?: boolean }): Promise<void>;
    uncheck(options?: TimeoutOpt & { force?: boolean }): Promise<void>;
    setChecked(checked: boolean, options?: TimeoutOpt): Promise<void>;
    /** Selects options in a <select> by value or label. Returns the selected values. */
    selectOption(values: string | string[] | { value?: string; label?: string; index?: number } | Array<{ value?: string; label?: string; index?: number }>, options?: TimeoutOpt): Promise<string[]>;
    setInputFiles(files: string | string[] | FilePayload | FilePayload[], options?: TimeoutOpt): Promise<void>;
    dragTo(target: Locator, options?: TimeoutOpt): Promise<void>;
    focus(options?: TimeoutOpt): Promise<void>;
    blur(options?: TimeoutOpt): Promise<void>;
    scrollIntoViewIfNeeded(options?: TimeoutOpt): Promise<void>;
    dispatchEvent(type: string, eventInit?: object): Promise<void>;
    selectText(options?: TimeoutOpt): Promise<void>;
    highlight(): Promise<void>;
    screenshot(options?: { path?: string; timeout?: number }): Promise<Buffer>;
    waitFor(options?: { state?: 'attached'|'detached'|'visible'|'hidden'; timeout?: number }): Promise<void>;

    /** Number of matching elements right now (does not wait). */
    count(): Promise<number>;
    /** One Locator per matching element. */
    all(): Promise<Locator[]>;
    textContent(options?: TimeoutOpt): Promise<string | null>;
    innerText(options?: TimeoutOpt): Promise<string>;
    innerHTML(options?: TimeoutOpt): Promise<string>;
    inputValue(options?: TimeoutOpt): Promise<string>;
    getAttribute(name: string, options?: TimeoutOpt): Promise<string | null>;
    allTextContents(): Promise<string[]>;
    allInnerTexts(): Promise<string[]>;
    /** Returns immediately — does NOT wait. Prefer expect(locator).toBeVisible() for checks. */
    isVisible(): Promise<boolean>;
    isHidden(): Promise<boolean>;
    isEnabled(options?: TimeoutOpt): Promise<boolean>;
    isDisabled(options?: TimeoutOpt): Promise<boolean>;
    isEditable(options?: TimeoutOpt): Promise<boolean>;
    isChecked(options?: TimeoutOpt): Promise<boolean>;
    boundingBox(): Promise<{ x: number; y: number; width: number; height: number } | null>;
    evaluate<R, Arg = any>(fn: (el: HTMLElement, arg: Arg) => R | Promise<R>, arg?: Arg): Promise<R>;
    evaluateAll<R, Arg = any>(fn: (els: HTMLElement[], arg: Arg) => R | Promise<R>, arg?: Arg): Promise<R>;
    ariaSnapshot(): Promise<string>;
  }
  export interface FrameLocator {
    getByRole(role: Role, options?: ByRoleOptions): Locator;
    getByText(text: StrOrRe, options?: { exact?: boolean }): Locator;
    getByLabel(text: StrOrRe, options?: { exact?: boolean }): Locator;
    getByPlaceholder(text: StrOrRe, options?: { exact?: boolean }): Locator;
    getByAltText(text: StrOrRe, options?: { exact?: boolean }): Locator;
    getByTitle(text: StrOrRe, options?: { exact?: boolean }): Locator;
    getByTestId(testId: StrOrRe): Locator;
    locator(selector: string, options?: FilterOptions): Locator;
    frameLocator(selector: string): FrameLocator;
    owner(): Locator;
    first(): FrameLocator;
    nth(index: number): FrameLocator;
  }
  export interface Keyboard { press(key: string, options?: { delay?: number }): Promise<void>; type(text: string, options?: { delay?: number }): Promise<void>; insertText(text: string): Promise<void>; down(key: string): Promise<void>; up(key: string): Promise<void> }
  export interface Mouse { click(x: number, y: number): Promise<void>; move(x: number, y: number): Promise<void>; down(): Promise<void>; up(): Promise<void>; wheel(dx: number, dy: number): Promise<void>; dblclick(x: number, y: number): Promise<void> }
  export interface Dialog {
    /** 'alert' | 'confirm' | 'prompt' | 'beforeunload' */
    type(): string; message(): string; defaultValue(): string;
    accept(promptText?: string): Promise<void>; dismiss(): Promise<void>; page(): Page | null;
  }
  export interface Request { url(): string; method(): string; postData(): string | null; postDataJSON(): any; headers(): Record<string, string>; resourceType(): string }
  export interface Response { url(): string; status(): number; statusText(): string; ok(): boolean; headers(): Record<string, string>; json(): Promise<any>; text(): Promise<string>; body(): Promise<Buffer>; request(): Request }
  export interface Route {
    request(): Request;
    /** Responds with a mocked response. @example route.fulfill({ status: 200, json: [] }) */
    fulfill(options?: { status?: number; json?: any; body?: string | Buffer; contentType?: string; headers?: Record<string, string>; response?: APIResponse }): Promise<void>;
    abort(errorCode?: string): Promise<void>;
    continue(options?: { url?: string; method?: string; postData?: string; headers?: Record<string, string> }): Promise<void>;
    fallback(): Promise<void>;
    /** Performs the real request and returns the response, so you can modify it. */
    fetch(): Promise<APIResponse>;
  }
  export interface APIResponse { url(): string; status(): number; statusText(): string; ok(): boolean; headers(): Record<string, string>; json(): Promise<any>; text(): Promise<string>; body(): Promise<Buffer>; dispose(): Promise<void> }
  interface RequestOptions { data?: any; params?: Record<string, string | number | boolean>; headers?: Record<string, string>; form?: Record<string, string | number | boolean>; multipart?: Record<string, any>; failOnStatusCode?: boolean; timeout?: number }
  export interface APIRequestContext {
    get(url: string, options?: RequestOptions): Promise<APIResponse>;
    post(url: string, options?: RequestOptions): Promise<APIResponse>;
    put(url: string, options?: RequestOptions): Promise<APIResponse>;
    patch(url: string, options?: RequestOptions): Promise<APIResponse>;
    delete(url: string, options?: RequestOptions): Promise<APIResponse>;
    head(url: string, options?: RequestOptions): Promise<APIResponse>;
    fetch(url: string, options?: RequestOptions & { method?: string }): Promise<APIResponse>;
    dispose(): Promise<void>;
    storageState(): Promise<any>;
  }
  type URLMatch = string | RegExp | ((url: URL) => boolean);
  export interface Page {
    /** Navigates to a URL. Relative URLs use baseURL from playwright.config.ts. */
    goto(url: string, options?: { waitUntil?: 'load'|'domcontentloaded'|'networkidle'|'commit'; timeout?: number; referer?: string }): Promise<Response | null>;
    reload(options?: TimeoutOpt): Promise<Response | null>;
    goBack(options?: TimeoutOpt): Promise<Response | null>;
    goForward(options?: TimeoutOpt): Promise<Response | null>;
    /** Synchronous — returns the current URL. */
    url(): string;
    /** Async — reads document.title from the browser. */
    title(): Promise<string>;
    content(): Promise<string>;
    getByRole(role: Role, options?: ByRoleOptions): Locator;
    getByText(text: StrOrRe, options?: { exact?: boolean }): Locator;
    getByLabel(text: StrOrRe, options?: { exact?: boolean }): Locator;
    getByPlaceholder(text: StrOrRe, options?: { exact?: boolean }): Locator;
    getByAltText(text: StrOrRe, options?: { exact?: boolean }): Locator;
    getByTitle(text: StrOrRe, options?: { exact?: boolean }): Locator;
    getByTestId(testId: StrOrRe): Locator;
    locator(selector: string, options?: FilterOptions): Locator;
    frameLocator(selector: string): FrameLocator;
    waitForURL(url: URLMatch, options?: TimeoutOpt): Promise<void>;
    waitForLoadState(state?: 'load'|'domcontentloaded'|'networkidle', options?: TimeoutOpt): Promise<void>;
    /** Hard wait — avoid in real tests (flaky + slow). */
    waitForTimeout(ms: number): Promise<void>;
    waitForSelector(selector: string, options?: { state?: 'attached'|'detached'|'visible'|'hidden'; timeout?: number }): Promise<null>;
    waitForResponse(urlOrPredicate: URLMatch | ((r: Response) => boolean | Promise<boolean>), options?: TimeoutOpt): Promise<Response>;
    waitForRequest(urlOrPredicate: URLMatch | ((r: Request) => boolean | Promise<boolean>), options?: TimeoutOpt): Promise<Request>;
    waitForEvent(event: 'dialog', optionsOrPredicate?: ((d: Dialog) => boolean) | { predicate?: (d: Dialog) => boolean; timeout?: number }): Promise<Dialog>;
    waitForEvent(event: 'request', optionsOrPredicate?: ((r: Request) => boolean) | { predicate?: (r: Request) => boolean; timeout?: number }): Promise<Request>;
    waitForEvent(event: 'response', optionsOrPredicate?: ((r: Response) => boolean) | { predicate?: (r: Response) => boolean; timeout?: number }): Promise<Response>;
    waitForEvent(event: string, optionsOrPredicate?: any): Promise<any>;
    /** Listen for alerts/confirms/prompts. Register BEFORE the action that opens the dialog. */
    on(event: 'dialog', listener: (dialog: Dialog) => any): this;
    on(event: 'request' | 'requestfailed', listener: (request: Request) => any): this;
    on(event: 'response', listener: (response: Response) => any): this;
    on(event: string, listener: (arg: any) => any): this;
    once(event: 'dialog', listener: (dialog: Dialog) => any): this;
    once(event: string, listener: (arg: any) => any): this;
    off(event: string, listener: (arg: any) => any): this;
    removeListener(event: string, listener: (arg: any) => any): this;
    /** Intercepts matching network requests. Glob patterns: '**\\/api/users' */
    route(url: URLMatch, handler: (route: Route, request: Request) => any, options?: { times?: number }): Promise<void>;
    unroute(url: URLMatch, handler?: (route: Route, request: Request) => any): Promise<void>;
    unrouteAll(): Promise<void>;
    addInitScript<Arg>(script: ((arg: Arg) => any) | string, arg?: Arg): Promise<void>;
    evaluate<R, Arg = any>(fn: ((arg: Arg) => R | Promise<R>) | string, arg?: Arg): Promise<R>;
    exposeFunction(name: string, fn: Function): Promise<void>;
    setViewportSize(size: { width: number; height: number }): Promise<void>;
    viewportSize(): { width: number; height: number } | null;
    screenshot(options?: { path?: string; fullPage?: boolean; mask?: Locator[] }): Promise<Buffer>;
    pause(): Promise<void>;
    bringToFront(): Promise<void>;
    close(): Promise<void>;
    isClosed(): boolean;
    context(): BrowserContext;
    readonly keyboard: Keyboard;
    readonly mouse: Mouse;
    readonly request: APIRequestContext;
    setExtraHTTPHeaders(headers: Record<string, string>): Promise<void>;
    emulateMedia(options?: { colorScheme?: 'light'|'dark'|'no-preference'; media?: 'screen'|'print' }): Promise<void>;
    /** @deprecated Legacy selector shortcuts — prefer locators. */
    click(selector: string, options?: ClickOptions): Promise<void>;
    /** @deprecated */ fill(selector: string, value: string, options?: TimeoutOpt): Promise<void>;
    /** @deprecated */ dragAndDrop(source: string, target: string, options?: TimeoutOpt): Promise<void>;
  }
  export interface Cookie { name: string; value: string; domain?: string; path?: string; url?: string; expires?: number; httpOnly?: boolean; secure?: boolean; sameSite?: 'Strict'|'Lax'|'None' }
  export interface BrowserContext {
    pages(): Page[]; newPage(): Promise<Page>; cookies(urls?: string | string[]): Promise<Cookie[]>; addCookies(cookies: Cookie[]): Promise<void>; clearCookies(): Promise<void>;
    storageState(options?: { path?: string }): Promise<{ cookies: Cookie[]; origins: any[] }>;
    route(url: URLMatch, handler: (route: Route, request: Request) => any): Promise<void>; unroute(url: URLMatch): Promise<void>;
    addInitScript(script: Function | string, arg?: any): Promise<void>;
    grantPermissions(permissions: string[], options?: { origin?: string }): Promise<void>; clearPermissions(): Promise<void>;
    setGeolocation(geo: { latitude: number; longitude: number } | null): Promise<void>; setOffline(offline: boolean): Promise<void>;
    readonly request: APIRequestContext;
    readonly tracing: { start(o?: any): Promise<void>; stop(o?: any): Promise<void> };
    close(): Promise<void>;
    on(event: string, listener: (arg: any) => any): any;
    waitForEvent(event: string, options?: any): Promise<any>;
  }
  export interface Browser { newContext(options?: any): Promise<BrowserContext>; version(): string }
  export interface TestInfo { workerIndex: number; parallelIndex: number; title: string; titlePath: string[]; status?: 'passed'|'failed'|'timedOut'|'skipped'|'interrupted'; retry: number; project: { name: string }; timeout: number; tags: string[]; annotations: { type: string; description?: string }[]; attach(name: string, options: { body?: string | Buffer; contentType?: string; path?: string }): Promise<void>; outputPath(...segments: string[]): string; skip(condition?: boolean, description?: string): void; fixme(condition?: boolean, description?: string): void; slow(): void; setTimeout(ms: number): void }
  export interface PlaywrightTestArgs { page: Page; context: BrowserContext; request: APIRequestContext }
  export interface PlaywrightWorkerArgs { browser: Browser; browserName: 'chromium'|'firefox'|'webkit'; baseURL: string | undefined; headless: boolean }
  export type Fixtures = PlaywrightTestArgs & PlaywrightWorkerArgs;
  type TestDetails = { tag?: string | string[]; annotation?: { type: string; description?: string } | { type: string; description?: string }[] };
  type TestBody<T> = (args: T, testInfo: TestInfo) => Promise<void> | void;
  type FixtureFn<R, Args> = (args: Args, use: (r: R) => Promise<void>, testInfo: TestInfo) => any;
  type FixtureDefs<T, Base> = { [K in keyof T]: FixtureFn<T[K], Base & T> | [FixtureFn<T[K], Base & T>, { scope?: 'test'|'worker'; auto?: boolean; timeout?: number }] | T[K] };
  export interface TestType<T> {
    /** Declares a test. @example test('login works', async ({ page }) => { ... }) */
    (title: string, body: TestBody<T>): void;
    (title: string, details: TestDetails, body: TestBody<T>): void;
    only(title: string, body: TestBody<T>): void; only(title: string, details: TestDetails, body: TestBody<T>): void;
    skip(title: string, body: TestBody<T>): void; skip(title: string, details: TestDetails, body: TestBody<T>): void; skip(): void; skip(condition: boolean, description?: string): void; skip(callback: (args: T) => boolean, description?: string): void;
    fixme(title: string, body: TestBody<T>): void; fixme(): void; fixme(condition: boolean, description?: string): void;
    fail(title: string, body: TestBody<T>): void; fail(): void;
    slow(): void;
    setTimeout(ms: number): void;
    describe: {
      (title: string, callback: () => void): void; (title: string, details: TestDetails, callback: () => void): void; (callback: () => void): void;
      only(title: string, callback: () => void): void; skip(title: string, callback: () => void): void; fixme(title: string, callback: () => void): void;
      serial: { (title: string, callback: () => void): void; only(title: string, callback: () => void): void };
      parallel(title: string, callback: () => void): void;
      configure(options: { mode?: 'default'|'parallel'|'serial'; retries?: number; timeout?: number }): void;
    };
    beforeEach(body: TestBody<T>): void; beforeEach(title: string, body: TestBody<T>): void;
    afterEach(body: TestBody<T>): void; afterEach(title: string, body: TestBody<T>): void;
    beforeAll(body: (args: PlaywrightWorkerArgs & { request: APIRequestContext }, testInfo: TestInfo) => any): void; beforeAll(title: string, body: (args: any, testInfo: TestInfo) => any): void;
    afterAll(body: (args: PlaywrightWorkerArgs & { request: APIRequestContext }, testInfo: TestInfo) => any): void; afterAll(title: string, body: (args: any, testInfo: TestInfo) => any): void;
    use(options: Partial<PlaywrightTestOptions>): void;
    /** Groups actions into a named step in the report. */
    step<R>(title: string, body: () => R | Promise<R>, options?: { box?: boolean; timeout?: number }): Promise<R>;
    info(): TestInfo;
    /** Creates a new test function with custom fixtures. */
    extend<E extends {}>(fixtures: FixtureDefs<E, T>): TestType<T & E>;
    expect: Expect;
  }
  export const test: TestType<Fixtures>;

  interface GenericMatchers<R> {
    not: GenericMatchers<R>; resolves: GenericMatchers<Promise<R>>; rejects: GenericMatchers<Promise<R>>;
    toBe(expected: any): R; toEqual(expected: any): R; toStrictEqual(expected: any): R;
    toBeTruthy(): R; toBeFalsy(): R; toBeDefined(): R; toBeUndefined(): R; toBeNull(): R; toBeNaN(): R;
    toBeGreaterThan(n: number | bigint): R; toBeGreaterThanOrEqual(n: number | bigint): R; toBeLessThan(n: number | bigint): R; toBeLessThanOrEqual(n: number | bigint): R; toBeCloseTo(n: number, digits?: number): R;
    toContain(item: any): R; toContainEqual(item: any): R; toHaveLength(n: number): R; toMatch(re: StrOrRe): R; toMatchObject(obj: object | any[]): R;
    toHaveProperty(path: string | string[], value?: any): R; toBeInstanceOf(c: Function): R; toThrow(error?: StrOrRe | Function): R; toThrowError(error?: StrOrRe | Function): R;
    /** Retries the whole function until it stops throwing. */ toPass(options?: { timeout?: number; intervals?: number[] }): R;
  }
  interface LocatorAssertions {
    not: LocatorAssertions;
    /** Waits (retrying) until the element is visible. */
    toBeVisible(options?: TimeoutOpt & { visible?: boolean }): Promise<void>;
    toBeHidden(options?: TimeoutOpt): Promise<void>;
    toBeAttached(options?: TimeoutOpt & { attached?: boolean }): Promise<void>;
    toBeEnabled(options?: TimeoutOpt): Promise<void>;
    toBeDisabled(options?: TimeoutOpt): Promise<void>;
    toBeEditable(options?: TimeoutOpt): Promise<void>;
    toBeChecked(options?: TimeoutOpt & { checked?: boolean }): Promise<void>;
    toBeFocused(options?: TimeoutOpt): Promise<void>;
    toBeEmpty(options?: TimeoutOpt): Promise<void>;
    toBeInViewport(options?: TimeoutOpt & { ratio?: number }): Promise<void>;
    /** Full text match (whitespace normalised). Pass an array to check every element in order. */
    toHaveText(expected: StrOrRe | Array<StrOrRe>, options?: TimeoutOpt & { ignoreCase?: boolean; useInnerText?: boolean }): Promise<void>;
    /** Substring match. */
    toContainText(expected: StrOrRe | Array<StrOrRe>, options?: TimeoutOpt & { ignoreCase?: boolean; useInnerText?: boolean }): Promise<void>;
    toHaveValue(value: StrOrRe, options?: TimeoutOpt): Promise<void>;
    toHaveValues(values: Array<StrOrRe>, options?: TimeoutOpt): Promise<void>;
    toHaveAttribute(name: string, value?: StrOrRe, options?: TimeoutOpt): Promise<void>;
    toHaveClass(expected: StrOrRe | Array<StrOrRe>, options?: TimeoutOpt): Promise<void>;
    toContainClass(expected: string, options?: TimeoutOpt): Promise<void>;
    toHaveId(id: StrOrRe, options?: TimeoutOpt): Promise<void>;
    toHaveCSS(name: string, value: StrOrRe, options?: TimeoutOpt): Promise<void>;
    /** Number of matching elements. */
    toHaveCount(count: number, options?: TimeoutOpt): Promise<void>;
    toHaveAccessibleName(name: StrOrRe, options?: TimeoutOpt & { ignoreCase?: boolean }): Promise<void>;
    toHaveRole(role: Role, options?: TimeoutOpt): Promise<void>;
    toMatchAriaSnapshot(expected: string, options?: TimeoutOpt): Promise<void>;
    toHaveScreenshot(name?: string, options?: any): Promise<void>;
  }
  interface PageAssertions { not: PageAssertions; toHaveURL(url: URLMatch, options?: TimeoutOpt): Promise<void>; toHaveTitle(title: StrOrRe, options?: TimeoutOpt): Promise<void>; toHaveScreenshot(name?: string, options?: any): Promise<void> }
  interface APIResponseAssertions { not: APIResponseAssertions; /** Status 200-299 */ toBeOK(): Promise<void> }
  type AsymmetricMatcher = any;
  export interface Expect {
    (actual: Locator, message?: string): LocatorAssertions;
    (actual: Page, message?: string): PageAssertions;
    (actual: APIResponse, message?: string): APIResponseAssertions & GenericMatchers<Promise<void>>;
    <T>(actual: T, message?: string): GenericMatchers<Promise<void>>;
    /** Soft assertion: records the failure and continues the test. */
    soft: Expect;
    poll<T>(fn: () => T | Promise<T>, options?: { message?: string; timeout?: number; intervals?: number[] }): GenericMatchers<Promise<void>>;
    configure(options: { message?: string; timeout?: number; soft?: boolean }): Expect;
    extend(matchers: Record<string, (received: any, ...args: any[]) => any>): Expect;
    any(c: Function): AsymmetricMatcher; anything(): AsymmetricMatcher; stringContaining(s: string): AsymmetricMatcher; stringMatching(r: StrOrRe): AsymmetricMatcher; arrayContaining(a: any[]): AsymmetricMatcher; objectContaining(o: object): AsymmetricMatcher;
  }
  export const expect: Expect;

  export interface PlaywrightTestOptions { baseURL: string; testIdAttribute: string; actionTimeout: number; navigationTimeout: number; viewport: { width: number; height: number } | null; headless: boolean; trace: 'off'|'on'|'retain-on-failure'|'on-first-retry'; screenshot: 'off'|'on'|'only-on-failure'; video: 'off'|'on'|'retain-on-failure'; storageState: string | object; extraHTTPHeaders: Record<string, string>; locale: string; timezoneId: string; colorScheme: 'light'|'dark'; ignoreHTTPSErrors: boolean; userAgent: string; isMobile: boolean; hasTouch: boolean; deviceScaleFactor: number; httpCredentials: { username: string; password: string }; permissions: string[]; geolocation: { latitude: number; longitude: number } }
  export interface PlaywrightTestConfig { testDir?: string; testMatch?: string | RegExp | Array<string | RegExp>; timeout?: number; expect?: { timeout?: number; toHaveScreenshot?: any }; fullyParallel?: boolean; forbidOnly?: boolean; retries?: number; workers?: number | string; reporter?: any; globalSetup?: string; globalTeardown?: string; outputDir?: string; grep?: RegExp | RegExp[]; use?: Partial<PlaywrightTestOptions>; projects?: Array<{ name: string; use?: Partial<PlaywrightTestOptions> & Record<string, any>; testMatch?: any; dependencies?: string[]; testIgnore?: any }>; webServer?: any }
  export function defineConfig(config: PlaywrightTestConfig): PlaywrightTestConfig;
  export const devices: Record<string, Partial<PlaywrightTestOptions> & { defaultBrowserType: string }>;
  export const request: { newContext(options?: { baseURL?: string; extraHTTPHeaders?: Record<string, string>; storageState?: any }): Promise<APIRequestContext> };
  export const selectors: { setTestIdAttribute(attr: string): void };
  export function mergeTests(...tests: TestType<any>[]): TestType<any>;
  export const errors: { TimeoutError: ErrorConstructor };
}
declare class Buffer extends Uint8Array { static from(data: string, encoding?: string): Buffer; toString(encoding?: string): string }
declare const process: { env: Record<string, string | undefined>; platform: string };
`;
window.NODE_DTS = `declare module 'fs' { export function readFileSync(p: string, enc?: string): string; export function writeFileSync(p: string, d: string): void; export function existsSync(p: string): boolean }
declare module 'path' { export function join(...p: string[]): string; export function resolve(...p: string[]): string; export function basename(p: string): string; export function dirname(p: string): string }
declare module 'dotenv' { export function config(o?: any): any }
declare module '@cucumber/cucumber' {
  import type { Page, BrowserContext, APIRequestContext } from '@playwright/test';
  /** The World is 'this' inside every step and hook. In the sandbox it already holds page, context and request. */
  export interface IWorld { page: Page; context: BrowserContext; request: APIRequestContext; parameters: Record<string, any>; attach(data: string, mediaType?: string): void; log(text: string): void; [key: string]: any }
  export class World implements IWorld { constructor(options?: any); page: Page; context: BrowserContext; request: APIRequestContext; parameters: Record<string, any>; attach(data: string, mediaType?: string): void; log(text: string): void; [key: string]: any }
  export class DataTable { raw(): string[][]; rows(): string[][]; hashes(): Record<string, string>[]; rowsHash(): Record<string, string>; transpose(): DataTable }
  type StepFn = (this: IWorld, ...args: any[]) => any;
  type HookFn = (this: IWorld, scenario: { pickle: { name: string; tags: { name: string }[] }; result?: { status: string } }) => any;
  /** Cucumber expression: {string} {int} {float} {word} {} — or a RegExp. */
  export function Given(pattern: string | RegExp, fn: StepFn): void; export function Given(pattern: string | RegExp, options: { timeout?: number }, fn: StepFn): void;
  export function When(pattern: string | RegExp, fn: StepFn): void; export function When(pattern: string | RegExp, options: { timeout?: number }, fn: StepFn): void;
  export function Then(pattern: string | RegExp, fn: StepFn): void; export function Then(pattern: string | RegExp, options: { timeout?: number }, fn: StepFn): void;
  export function defineStep(pattern: string | RegExp, fn: StepFn): void;
  export function Before(fn: HookFn): void; export function Before(tags: string, fn: HookFn): void; export function Before(options: { tags?: string; name?: string; timeout?: number }, fn: HookFn): void;
  export function After(fn: HookFn): void; export function After(tags: string, fn: HookFn): void; export function After(options: { tags?: string; name?: string; timeout?: number }, fn: HookFn): void;
  export function BeforeAll(fn: () => any): void; export function AfterAll(fn: () => any): void;
  export function BeforeStep(fn: (this: IWorld, step: any) => any): void; export function AfterStep(fn: (this: IWorld, step: any) => any): void;
  export function setDefaultTimeout(ms: number): void;
  export function setWorldConstructor(ctor: any): void;
  export const Status: { PASSED: 'PASSED'; FAILED: 'FAILED'; SKIPPED: 'SKIPPED'; PENDING: 'PENDING'; UNDEFINED: 'UNDEFINED' };
}`;

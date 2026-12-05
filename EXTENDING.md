# PW Learn Lab — how to extend it

Author: Satya. Everything is plain HTML, CSS and JavaScript with no build step. New features plug into **registries**, so you never edit the core to add one.

## Folder map

```
index.html                 page shell + script order
css/app.css                all styles (theme tokens at the top)
js/config.js               ★ name, author, feature switches, defaults
js/core/lab.js             registries, events, storage, progress helpers
js/core/practice-apps.js   the practice apps (shop, widgets, todo, users) + mock API
js/core/runtime.js         sandbox Playwright runtime (page, locator, expect, test, fixtures)
js/core/pw-types.js        type definitions → editor IntelliSense
js/core/workspace.js       files, TypeScript compile, module loader, test runs
js/core/cucumber.js        Cucumber runner (.feature files, step definitions, hooks, World)
js/core/ide.js             layout, editor, tabs, panels, practice browser, palette
js/core/sync.js            progress sync to your account + resume
js/core/terminal-commands.js
js/content/core-pack.js    starter workspace files + challenges
js/content/curriculum.js   modules, docs links, code explainers, live coding, typing topics, changelog
js/content/framework-track.js  Cucumber + pagelocators + wrapper module (lessons 101–106, challenges, starter files)
js/views/*.js              sidebar views and page types (each registers itself)
data/book.json             the 71 chapters extracted from the Playwright PDF
```

## Common changes

| I want to… | Do this |
|---|---|
| Rename the site / change the author | Edit `js/config.js` (`name`, `author`, `authorLink`) |
| Turn a feature off | `features` in `js/config.js` (lessons, challenges, flashcards, terminal, locatorTester, elementPicker) |
| Add a lesson module | Push to `Lab.content.modules` in `curriculum.js`: `{ id, icon, title, desc, chapters: [..] }` |
| Add docs links for a chapter | `Lab.content.docs[chapterNumber] = [{ t: 'Title', u: 'https://…' }]` |
| Add a code explainer | Push `{ id, icon, level, title, summary, code, notes: { lineNumber: 'text' } }` to `Lab.content.explainers` |
| Add a live-coding lesson | Push `{ id, title, summary, learn: [..], parts: [[narration, codeChunk], …] }` to `Lab.content.liveCoding` |
| Add a learn-by-typing topic | Push `{ id, icon, title, summary, level, file, steps: [[narration, comment, code], …] }` to `Lab.content.typing` |
| Add a challenge | `Lab.addChallenges([{ id, ch, title, goal, needs: [/regex/], ban: [/regex/], hint, code, file?, checkFile?, extraFiles? }])` — `file` sets the challenge file (default `challenges/<id>.spec.ts`, can be a `.feature`), `checkFile` is also checked by `needs`, `extraFiles` are created on start |
| Add your own lessons (not from the PDF) | Push to `Lab.content.extraChapters` (`{ n: 107, title, part, blocks: [...] }`, numbers 101+) and `Lab.content.extraParts`; add the numbers to a module |
| Add starter files | `Lab.addStarterFiles({ 'tests/new.spec.ts': '…' })` (applies to new visitors or after "Reset workspace") |
| Add a "What's new" entry | Push to `Lab.content.changelog` |
| Add a practice page | `PA.addRoute({ path: '/my-page', title: 'My page', render: url => '<main>…</main>', after?: url => {} })` and optionally `PA.addApp({ path, name, desc })` |
| Add a widget | `PA.addWidget('slug', { name, body: () => '<html>', after?() })` → `/widgets/slug` |
| Add a click action in a practice page | `PA.addAction('name', (el, event) => {…})` and use `data-act="name"` in the HTML |
| Add a mock API endpoint | Extend `API.handle` in `practice-apps.js` |
| Add a sidebar view | `Lab.registerView({ id, title, icon: '<svg path>', order, bottom?, render(el, { actions }) })` or `open: () => …` to open a page instead |
| Add a page (tab) type | `Lab.registerTabType('kind', { title: id => '…', icon: '📄', render(el, id, tab) })`, then `Lab.ide.open('kind', id)` |
| Add a command / shortcut | `Lab.registerCommand('id', { title, key, run })` — appears in Ctrl+P |
| Add a terminal command | `Lab.registerTerminalCommand('name', { help, run(args, term) })` |
| Support a new Playwright API | Implement it in `runtime.js` and declare it in `pw-types.js` |
| Make a new library importable in tests | `Lab.ws.addModule('name', ctx => ({ ... }))` — one instance per run; add types to `pw-types.js` |
| Run a new kind of file | `Lab.ws.addRunner({ match: path => bool, load: async (path, loader) => { /* register tests with loader.pw.test */ } })` — see `cucumber.js` |
| Add starter files for existing users | `Lab.addStarterFiles({...})` — new paths are added once to existing workspaces; files a user deleted stay deleted |

## A new content pack

Create `js/content/my-pack.js`, add one `<script>` line after the other content packs in `index.html`, and register:

```js
Lab.addChallenges([{ id: 'c16', ch: 41, title: 'Delete a booking', goal: '…', needs: [/request\.delete\(/], hint: '…', code: `import { test, expect } from '@playwright/test';\n…` }]);
Lab.content.modules.push({ id: 'm9', icon: '🥒', title: 'Cucumber + Playwright', desc: '…', chapters: [] });
```

## Events

`Lab.on(name, fn)` for: `booted`, `monaco-ready`, `book-loaded`, `files-changed`, `file-edited`, `run-start`, `file-start`, `test-done`, `run-end`, `log`, `console`, `progress`, `settings`, `tab-activated`, `toast`, `sync-restored`.

## Saved data and upgrades

Data lives under the `pwlab.*` keys in browser storage, and syncs to the signed-in person's private cloud record (`data/users/<id>/pwlab`). If you change the shape of saved data, bump `storageVersion` in `config.js` and register an upgrade:

```js
Lab.addMigration(2, () => { const p = Lab.store.get('progress', {}); p.badges = {}; Lab.store.set('progress', p); });
```

## What the sandbox simulates

Real: Cucumber features (Background, Scenario Outline, tags, data tables, doc strings, hooks, World, {string}/{int}/{float}/{word}), locators, actions, auto-waiting, web-first assertions, fixtures and `test.extend`, hooks, `test.step`, tags/grep, dialogs, iframes, uploads, drag and drop, `page.route` mocking, `waitForResponse`, the `request` fixture against the mock API, soft assertions, `expect.poll`.
Simulated or unavailable: other websites, multiple browsers/tabs, screenshots/videos/traces, `toHaveScreenshot` (passes with a note), `browser.newContext`.

/* ============================================================
   SITE CONFIG — the one place to rename, re-brand or switch
   features on and off. Nothing else needs editing for that.
   ============================================================ */
window.SITE = {
  name: 'PW Learn Lab',
  tagline: 'Playwright + TypeScript — learn it, type it, run it.',
  /** Your name. Shown in the footer and About page. Leave '' to hide. */
  author: 'Satya',
  /** Optional link for the author name (LinkedIn, GitHub…). */
  authorLink: 'https://www.linkedin.com/in/satyanarayana-reddy-patil-ba39bb152',
  authorPhoto: 'img/satya.jpg',
  version: '1.10.1',

  /** Browser storage namespace. Bump storageVersion + add a migration in core/lab.js when the saved shape changes. */
  storageKey: 'pwlab',
  storageVersion: 1,

  /** Content sources (relative to index.html). */
  bookUrl: 'data/book.json',

  /** Feature switches — turn a whole area off without touching code. */
  features: {
    lessons: true,
    challenges: true,
    flashcards: true,
    terminal: true,
    locatorTester: true,
    elementPicker: true,
    cucumber: true,
  },

  /** Monaco editor (VS Code's editor) from cdnjs. */
  monacoVersion: '0.52.2',

  /** Defaults for new visitors. */
  defaults: { theme: 'auto', fontSize: 14, slowMo: 250, showPractice: true },
};

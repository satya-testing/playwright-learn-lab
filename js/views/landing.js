/* Welcome landing page — shown on launch before the IDE.
   Extend: Lab.landing.addTile({...}), Lab.landing.addNav({...}), Lab.landing.addQuote(text, who). */
(() => {
  const C = Lab.content, esc = Lab.esc;
  // Each capsule lands on a real page, not just a sidebar.
  const prog = () => (Lab.progress && Lab.progress.get && Lab.progress.get()) || {};
  function openLessons() {
    Lab.store.set('lsQuery', ''); Lab.ide.showView('lessons');
    const last = Lab.store.get('lastLesson', null); let n = last && last.n;
    if (!n) { try { n = Lab.nextLesson && Lab.nextLesson(); } catch (e) { n = null; } }
    if (n) Lab.ide.open('lesson', String(n)); else Lab.ide.open('roadmap', 'home');
  }
  function openTyping() {
    Lab.ide.showView('learn');
    const t = (C.typing || []).find(x => !((prog().typing || {})[x.id] || {}).done) || (C.typing || [])[0];
    if (t) Lab.ide.open('typing', t.id);
  }
  function openChallenges() {
    Lab.store.set('lsQuery', ''); Lab.ide.showView('lessons');
    const done = prog().challenges || {}, list = C.challenges || [];
    const ch = list.find(x => !done[x.id]) || list[0]; if (!ch) return;
    Lab.ide.open('lesson', String(ch.ch));
    setTimeout(() => { const box = document.querySelector('#tabview .try'); if (box) box.scrollIntoView({ block: 'center' }); }, 350);
  }
  const nav = [
    { id: 'lessons', label: 'Lessons', go: openLessons },
    { id: 'learning', label: 'Learning path', go: () => Lab.ide.open('roadmap', 'home') },
    { id: 'agentic', label: 'Agentic AI', go: () => openAgentic() },
    { id: 'cucumber', label: 'Cucumber', go: () => { Lab.ide.showView('lessons'); Lab.ide.open('lesson', '114'); } },
    { id: 'typing', label: 'Learn by typing', go: openTyping },
    { id: 'interview', label: 'Interview prep', go: () => openInterview() },
    { id: 'cheatsheet', label: 'Cheatsheet', go: () => Lab.cheatsheet.open() },
    { id: 'challenges', label: 'Challenges', go: openChallenges },
    { id: 'news', label: "What's new", go: () => Lab.ide.open('news', 'all') },
  ];
  const tiles = [
    { id: 'lessons', icon: '📖', color: '#45ba4b', title: 'Lessons', desc: 'All chapters, from JS/TS basics to Playwright, Cucumber, CI/CD and Agentic AI. Each lesson has code for every topic and one complete file you can run.', stat: () => { const r = Object.keys(Lab.progress.get().read || {}).length, t = (C.book && C.book.chapters.length) || 0; return t ? `${r} / ${t} done` : ''; }, btn: 'Open lessons', go: openLessons },
    { id: 'learning', icon: '🧭', color: '#38bdf8', title: 'Learning', desc: 'Roadmap, learn by typing with a narrator, live coding and code explainers: hands-on ways to practise.', stat: () => `${(C.typing || []).length} typing · ${(C.liveCoding || []).length} live`, btn: 'Start learning', go: () => Lab.ide.open('roadmap', 'home') },
    { id: 'agentic', icon: '🤖', color: '#a78bfa', title: 'Agentic AI for Testers', desc: 'How agents work, safe workflows for test work, Playwright MCP and test agents, building a test-doctor agent, testing agentic products and interview prep. Runs in the sandbox.', badge: 'New', stat: () => '13 lessons · 4 challenges', btn: 'Start the course', go: () => openAgentic() },
    { id: 'cheatsheet', icon: '📋', color: '#f5b400', title: 'Playwright cheatsheet', desc: 'One page with the commands you use every day: locators, actions, assertions, waits, popups, API and more. Search it and click a line to copy.', badge: 'New', stat: () => '15 sections · click to copy', btn: 'Open cheatsheet', go: () => Lab.cheatsheet.open() },
    { id: 'tcgen', icon: '🧪', color: '#ec4899', title: 'AI test case generator', desc: 'Describe a feature or paste a user story and get structured test cases — negative first, then positive — ready to turn into Playwright specs.', badge: 'New', stat: () => 'Powered by Claude', btn: 'Generate', go: () => Lab.ide.open('tcgen', 'main') },
    { id: 'interview', icon: '💼', color: '#e6a23c', title: 'Interview prep', desc: 'Flashcards with the interview questions from the notes, scenario questions, common errors, cheat sheets and a 30-day plan.', stat: () => { const d = Lab.decks ? Lab.decks() : []; const n = d.reduce((a, x) => a + x.cards.length, 0); return n ? `${n} cards` : ''; }, btn: 'Practise', go: () => openInterview() },
  ];
  const quotes = [
    ['Automation does not replace testers. It frees them to think.', 'Satya'],
    ['A flaky test is worse than no test: it teaches the team to ignore red.', 'Testing proverb'],
    ['Test the behaviour your users rely on, not the code you happened to write.', 'Testing proverb'],
    ['If it hurts, do it more often, and automate it.', 'Continuous delivery maxim'],
    ['Good locators read like the page: role, name, label, text.', 'Playwright best practice'],
    ['Never sleep in a test. Wait for something that matters.', 'Playwright best practice'],
    ['Quality is everyone’s job, but the tester makes it visible.', 'QA wisdom'],
    ['Automate the boring checks so humans can explore the interesting bugs.', 'QA wisdom'],
    ['Every bug found in CI is a bug a customer never sees.', 'QA wisdom'],
    ['Write the test you would want to debug at 2 a.m.', 'Satya'],
  ];
  // "by Satya" byline with photo + LinkedIn link (from SITE config).
  const byline = () => `<a class="by" href="${esc(SITE.authorLink || '#')}" target="_blank" rel="noopener noreferrer" title="${esc(SITE.author)} on LinkedIn">${SITE.authorPhoto ? `<img src="${esc(SITE.authorPhoto)}" alt="${esc(SITE.author)}" width="24" height="24">` : ''}<span>by ${esc(SITE.author)}</span>${SITE.authorLink ? '<svg class="by-in" viewBox="0 0 24 24" width="14" height="14" aria-label="LinkedIn"><rect width="24" height="24" rx="4" fill="#0a66c2"/><path fill="#fff" d="M7 9.5h2.6V18H7zM8.3 5.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zM11.2 9.5h2.5v1.2c.4-.7 1.3-1.4 2.6-1.4 2.7 0 3.2 1.8 3.2 4V18h-2.6v-4.1c0-1 0-2.3-1.4-2.3s-1.6 1.1-1.6 2.2V18h-2.7z"/></svg>' : ''}</a>`;
  const E = () => Lab.landingExtras || {}, ex = k => (E()[k] ? E()[k]() : '');
  const openAgentic = () => { try { const o = Lab.store.get('rmOpen', { m1: true }); o.m11 = true; Lab.store.set('rmOpen', o); } catch (e) {} Lab.ide.showView('lessons'); Lab.ide.open('lesson', '121'); };
  const openInterview = () => { Lab.ide.showView('lessons'); const d = Lab.decks ? Lab.decks() : []; if (d.length) Lab.ide.open('cards', d.find(x => x.id === 'ch64') ? 'ch64' : d[0].id); else Lab.ide.open('lesson', '64'); };

  let el, qi = Math.floor(Math.random() * quotes.length), qTimer;
  const resumeCard = () => {
    const last = Lab.store.get('lastLesson', null), s = Lab.store.get('session', null);
    const ch = last && C.book && C.book.chapters.find(c => c.n === last.n);
    if (!ch && !(s && s.tabs && s.tabs.length)) return '';
    const what = ch ? `Lesson ${ch.n} · ${esc(ch.title)}` : 'Your open files and tabs';
    const pct = ch ? Math.max(2, last.pct || 0) : 0;
    return `<button class="ld-resume" data-go="resume"><span class="ld-r-ic">⏯</span><span class="ld-r-txt"><small>Continue where you left off</small><b>${what}</b>${ch ? `<span class="ld-bar"><i style="width:${pct}%"></i></span>` : ''}</span><span class="ld-r-go">Resume →</span></button>`;
  };
  function render() {
    if (!el) return;
    const t = tiles.map(x => { const s = (x.stat && x.stat()) || ''; return `<div class="ld-tile${x.soon ? ' soon' : ''}" style="--tc:${x.color}">
        <div class="ld-t-top"><span class="ld-t-ic">${x.icon}</span><b>${esc(x.title)}</b>${x.badge ? `<span class="ld-badge">${esc(x.badge)}</span>` : ''}</div>
        <p>${esc(x.desc)}</p>
        <div class="ld-t-foot">${s ? `<small>${esc(s)}</small>` : ''}<button class="ld-t-btn" data-tile="${x.id}">${esc(x.btn || x.cta)} <span aria-hidden="true">→</span></button></div></div>`; }).join('');
    el.innerHTML = `
      <header class="ld-top">
        <div class="ld-brand">${document.querySelector('#top .brand svg').outerHTML}<b>${esc(SITE.name)}</b></div>${byline()}
        <nav class="ld-nav" aria-label="Jump to">${nav.map(n => `<button data-nav="${n.id}">${esc(n.label)}</button>`).join('')}</nav>
        <button class="ld-theme" data-go="theme" title="Toggle theme" aria-label="Toggle theme">◐</button>
      </header>
      <main class="ld-main">
        ${ex('tickerHTML')}
        <section class="ld-hero">
          ${Lab.brand ? Lab.brand.stripHTML() : ''}
          <p class="ld-kicker">Playwright + TypeScript · by ${esc(SITE.author)}</p>
          <h1>Learn test automation <span>by doing it.</span></h1>
          <p class="ld-sub">A real editor, a practice browser and a test runner in one tab. Write a test, press Run, and watch it pass, with lessons, narration and challenges along the way.</p>
          <div class="ld-actions"><button class="ld-ide" data-go="ide"><span>▶</span> Open the IDE</button>${resumeCard()}</div>
          ${ex('heroHTML')}
        </section>
        ${ex('statsHTML')}
        <section class="ld-tiles" aria-label="Areas">${t}</section>
        ${ex('dailyHTML')}
      </main>
      <footer class="ld-foot">
        <figure class="ld-quote" aria-live="polite"><blockquote id="ld-q"></blockquote><figcaption id="ld-qw"></figcaption></figure>
        <div class="ld-dots">${quotes.map((_, i) => `<button data-q="${i}" aria-label="Quote ${i + 1}"></button>`).join('')}</div>
        <label class="ld-skip"><input type="checkbox" id="ld-skip" ${Lab.store.get('skipLanding', false) ? 'checked' : ''}> Open the IDE directly next time</label>
      </footer>`;
    showQuote(qi);
    if (E().mount) E().mount(el);
    el.onclick = e => {
      const b = e.target.closest('[data-go],[data-nav],[data-tile],[data-q]'); if (!b) return;
      if (b.dataset.q) { showQuote(+b.dataset.q); return; }
      if (b.dataset.go === 'theme') { Lab.runCommand('theme'); return; }
      if (b.dataset.go === 'resume') { hide(); const last = Lab.store.get('lastLesson', null); if (last) Lab.ide.open('lesson', String(last.n)); return; }
      if (b.dataset.go === 'ide') { hide(); return; }
      const item = b.dataset.nav ? nav.find(n => n.id === b.dataset.nav) : tiles.find(n => n.id === b.dataset.tile);
      if (item && item.soon) { item.go(); return; }
      hide(); if (item) setTimeout(() => { item.go(); if (innerWidth < 820) { const sb = document.getElementById('sidebar'); if (sb) sb.classList.add('hidden'); document.body.classList.remove('sb-open'); } }, 30);
    };
    el.querySelector('#ld-skip').onchange = e => Lab.store.set('skipLanding', e.target.checked);
  }
  function showQuote(i) {
    qi = (i + quotes.length) % quotes.length;
    const q = el && el.querySelector('#ld-q'); if (!q) return;
    q.classList.remove('in'); void q.offsetWidth;
    q.textContent = '“' + quotes[qi][0] + '”'; el.querySelector('#ld-qw').textContent = '— ' + quotes[qi][1]; q.classList.add('in');
    el.querySelectorAll('[data-q]').forEach((d, k) => d.classList.toggle('on', k === qi));
    clearTimeout(qTimer); qTimer = setTimeout(() => showQuote(qi + 1), 7000);
  }
  function show() {
    if (!el) { el = document.createElement('div'); el.id = 'landing'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Welcome'); document.body.appendChild(el); }
    render(); el.hidden = false; document.body.classList.add('on-landing');
    const b = el.querySelector('.ld-ide'); b && b.focus({ preventScroll: true });
  }
  function hide() { if (!el) return; el.hidden = true; clearTimeout(qTimer); if (E().stop) E().stop(); document.body.classList.remove('on-landing'); Lab.emit('landing-closed'); }

  Lab.landing = { show, hide, addTile: t => { tiles.push(t); render(); }, addNav: n => { nav.push(n); render(); }, addQuote: (q, w) => quotes.push([q, w || '']) };
  Lab.registerCommand('home', { title: 'Go to the welcome page', run: show });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && el && !el.hidden) hide(); });
  Lab.on('booted', () => {
    // Home button in the IDE top bar.
    const brand = document.querySelector('#top .brand');
    if (brand && !document.querySelector('#top .by')) brand.insertAdjacentHTML('afterend', byline());
    if (brand) { brand.style.cursor = 'pointer'; brand.title = 'Welcome page'; brand.setAttribute('role', 'button'); brand.tabIndex = 0; brand.onclick = show; brand.onkeydown = e => { if (e.key === 'Enter') show(); }; }
    if (!Lab.store.get('skipLanding', false) && !/[#&]ide\b/.test(location.hash)) show();
  });
  Lab.on('book-loaded', render);
})();

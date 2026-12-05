/* AI Test Case Generator — turns a feature / user story into structured test
   cases (and optionally a Playwright spec), using the `sample` capability.
   Two modes:
     • Focused   — concise manual cases as Markdown.
     • E2E (Kore) — comprehensive end-to-end coverage as structured rows:
       negative → edge → boundary (BVA) → backward compatibility → UI → positive,
       with preconditions, steps, test data and priority — exportable to Excel.
   House rules (both modes): titles start with Verify/Validate/Check; negative
   cases first, then positive; no security / unnecessary cases; expected results
   are numbered, short, single-check points. */
(() => {
  const esc = Lab.esc, WS = Lab.ws;
  const slug = s => (s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'feature').slice(0, 40);

  const RULES = `Rules you must follow exactly:
- Scenario titles start with a verb: Verify, Validate or Check.
- List all NEGATIVE test cases first, then the POSITIVE ones.
- Do NOT include security test cases or any unnecessary/edge cases that add no value.
- Keep each test case focused on a single behaviour.
- Expected results must be short, single-check points, numbered, easy to follow during execution.`;

  const focusedPrompt = f => `You are a senior QA engineer writing manual test cases.
${RULES}
Return GitHub-flavoured Markdown in exactly this shape:
## Negative test cases
### Verify ...
**Preconditions:** ...
**Steps:**
1. ...
**Expected results:**
1. ...
## Positive test cases
### Verify ...
(same structure)

Feature / user story:
"""
${f}
"""`;

  const e2ePrompt = f => `You are a senior QA engineer designing END-TO-END test cases for a user story.
${RULES}
Provide COMPREHENSIVE end-to-end coverage and ORDER the cases by category in this exact sequence:
Negative, Edge, Boundary (BVA), Backward compatibility, UI, Positive.
Also account for the story's impact areas and backward compatibility where relevant.
Return ONLY a JSON array — no prose, no markdown, no code fence. Each element has exactly these keys:
{"id":"TC-01","category":"Negative|Edge|Boundary|Backward compatibility|UI|Positive","title":"Verify ...","preconditions":"...","steps":["step 1","step 2"],"testData":"...","expected":["check 1","check 2"],"priority":"High|Medium|Low"}

Feature / user story:
"""
${f}
"""`;

  const specPrompt = (f, cases) => `Convert these manual test cases into a single Playwright + TypeScript test file.
- Use role-based / getByTestId locators and web-first assertions (await expect).
- Put negative tests first, then positive, inside one test.describe.
- Keep it realistic and runnable in shape.
Return ONLY the code inside one \`\`\`ts code block, no prose.

Feature:
"""${f}"""

Test cases:
${cases}`;

  const promptFor = (mode, f) => (mode === 'e2e' ? e2ePrompt(f) : focusedPrompt(f));

  // Tiny, safe Markdown → HTML (focused mode output).
  function md(src) {
    const inline = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code>$1</code>');
    const lines = String(src).split('\n'); let h = '', list = null;
    const close = () => { if (list) { h += `</${list}>`; list = null; } };
    for (const ln of lines) {
      let m;
      if ((m = /^#{3}\s+(.*)/.exec(ln))) { close(); h += `<h4>${inline(m[1])}</h4>`; }
      else if ((m = /^#{2}\s+(.*)/.exec(ln))) { close(); h += `<h3>${inline(m[1])}</h3>`; }
      else if ((m = /^\s*\d+\.\s+(.*)/.exec(ln))) { if (list !== 'ol') { close(); h += '<ol>'; list = 'ol'; } h += `<li>${inline(m[1])}</li>`; }
      else if ((m = /^\s*[-*]\s+(.*)/.exec(ln))) { if (list !== 'ul') { close(); h += '<ul>'; list = 'ul'; } h += `<li>${inline(m[1])}</li>`; }
      else if (ln.trim() === '') { close(); }
      else { close(); h += `<p>${inline(ln)}</p>`; }
    }
    close(); return h;
  }

  function parseCases(text) {
    const m = /\[[\s\S]*\]/.exec(text); if (!m) return null;
    try { const arr = JSON.parse(m[0]); return Array.isArray(arr) ? arr : null; } catch (e) { return null; }
  }
  const COLS = ['ID', 'Category', 'Scenario', 'Preconditions', 'Steps', 'Test Data', 'Expected Result', 'Priority'];
  const rowOf = c => [c.id || '', c.category || '', c.title || '', c.preconditions || '', (c.steps || []).map((s, i) => `${i + 1}. ${s}`).join('\n'), c.testData || '', (c.expected || []).map((s, i) => `${i + 1}. ${s}`).join('\n'), c.priority || ''];
  function casesTable(cases) {
    const cell = v => `<td>${esc(String(v)).replace(/\n/g, '<br>')}</td>`;
    const head = `<tr>${COLS.map(c => `<th>${esc(c)}</th>`).join('')}</tr>`;
    const body = cases.map(c => `<tr>${rowOf(c).map(cell).join('')}</tr>`).join('');
    return `<div class="tcg-tablewrap"><table class="tcg-table">${head}${body}</table></div>`;
  }
  const csvOf = cases => [COLS, ...cases.map(rowOf)].map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n');

  function loadXLSX() {
    return new Promise((res, rej) => {
      if (window.XLSX) return res(window.XLSX);
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
      s.onload = () => res(window.XLSX); s.onerror = () => rej(new Error('xlsx load failed'));
      document.head.appendChild(s);
    });
  }

  function gen(el) {
    const last = Lab.store.get('tcgenLast', { feature: '', mode: 'focused', text: '' });
    let mode = last.mode || 'focused', feature = last.feature || '', currentText = last.text || '', currentCases = parseCases(currentText) || null, ctrl = null;
    el.innerHTML = `<div class="tcg">
      <div class="tcg-head"><h1>✦ AI test case generator</h1><p class="muted">Describe a feature or paste a user story, then generate structured test cases in your house style — negative first, then positive, with numbered single-check expected results.</p></div>
      <div class="tcg-modes" role="tablist">
        <button class="tcg-mode" data-mode="focused" role="tab">Focused cases</button>
        <button class="tcg-mode" data-mode="e2e" role="tab">E2E for Stories</button>
      </div>
      <p class="muted small" id="tcg-modedesc"></p>
      <textarea id="tcg-in" class="tcg-in" rows="5" placeholder="e.g. As a shopper I can log in with my username and password, see an error for wrong credentials, and reach the products page on success.">${esc(feature)}</textarea>
      <div class="tcg-bar">
        <button class="btn pri" id="tcg-go">✦ Generate test cases</button>
        <button class="btn" id="tcg-copyprompt" title="Copy the prompt to paste into any AI">⧉ Copy prompt</button>
        <button class="btn" id="tcg-excel" disabled>⬇ Export to Excel</button>
        <button class="btn" id="tcg-spec" disabled>⟶ Draft Playwright spec</button>
        <button class="btn ghost" id="tcg-copy" disabled>Copy result</button>
        <button class="btn ghost" id="tcg-save" disabled>Save as .md</button>
        <span class="tcg-st muted small" id="tcg-st"></span>
      </div>
      <p class="muted small" id="tcg-note">“Generate” uses Claude built into this page (sign-in may be required; asks once). No AI here, or prefer your own tool? Use <b>Copy prompt</b> and paste it into ChatGPT, Claude, Gemini or any assistant.</p>
      <div class="tcg-out" id="tcg-out"></div>
    </div>`;
    const inp = el.querySelector('#tcg-in'), out = el.querySelector('#tcg-out'), st = el.querySelector('#tcg-st'), desc = el.querySelector('#tcg-modedesc');
    const bGo = el.querySelector('#tcg-go'), bExcel = el.querySelector('#tcg-excel'), bSpec = el.querySelector('#tcg-spec'), bCopy = el.querySelector('#tcg-copy'), bSave = el.querySelector('#tcg-save');

    const renderOut = () => {
      if (mode === 'e2e' && currentCases) out.innerHTML = `<p class="muted small">${currentCases.length} end-to-end cases, ordered negative → positive.</p>` + casesTable(currentCases);
      else if (mode !== 'e2e' && currentText) out.innerHTML = md(currentText);
      else out.innerHTML = '<p class="muted">Your test cases will appear here.</p>';
    };
    const refreshBtns = () => {
      const has = mode === 'e2e' ? !!currentCases : !!(currentText && currentText.trim());
      bSpec.disabled = bCopy.disabled = bSave.disabled = !has;
      bExcel.disabled = !(mode === 'e2e' && currentCases && currentCases.length);
      bExcel.style.display = mode === 'e2e' ? '' : 'none';
    };
    const applyModeUI = () => {
      el.querySelectorAll('.tcg-mode').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
      desc.textContent = mode === 'e2e'
        ? 'End-to-end coverage for a story: negative, edge, boundary (BVA), backward compatibility, UI and positive — with preconditions, steps, test data and priority. Export the result to Excel.'
        : 'Concise manual cases for a single feature, grouped negative then positive.';
      // (mode id stays "e2e"; label is "E2E for Stories")
      renderOut(); refreshBtns();
    };
    const switchMode = m => { if (m === mode) return; mode = m; currentText = ''; currentCases = null; applyModeUI(); };
    applyModeUI();   // init: keep any restored result
    el.querySelectorAll('.tcg-mode').forEach(b => b.onclick = () => switchMode(b.dataset.mode));

    async function callSample(prompt, onto, { tier } = {}) {
      const sample = await Lab.cap('sample');
      if (!sample) { st.textContent = 'Built-in AI isn’t available here — use “Copy prompt” and paste it into ChatGPT, Claude or any assistant.'; return null; }
      ctrl = new AbortController();
      try { const res = await sample(prompt, { modelTier: tier || 'default', signal: ctrl.signal, onText: ({ text }) => onto && onto(text) }); return res.text; }
      catch (e) {
        if (e && e.code === 'rate_limited') st.textContent = 'Rate limited — wait a moment and try again.';
        else if (e && e.code === 'not_granted') st.textContent = 'AI access was declined — use “Copy prompt” instead.';
        else st.textContent = 'Could not generate right now. Try again, or use “Copy prompt”.';
        return null;
      }
    }

    bGo.onclick = async () => {
      feature = inp.value.trim(); if (!feature) { inp.focus(); st.textContent = 'Type a feature or user story first.'; return; }
      bGo.disabled = true; bGo.textContent = '… generating'; st.textContent = 'Thinking…'; out.innerHTML = '<p class="muted">Thinking…</p>';
      const text = await callSample(promptFor(mode, feature), t => {
        currentText = t;
        if (mode === 'e2e') { const c = parseCases(t); if (c) { currentCases = c; renderOut(); } else out.innerHTML = '<p class="muted">Thinking…</p>'; }
        else out.innerHTML = md(t);
      });
      bGo.disabled = false; bGo.textContent = '✦ Generate test cases';
      if (text != null) {
        currentText = text;
        if (mode === 'e2e') { currentCases = parseCases(text); st.textContent = currentCases ? `Done — ${currentCases.length} cases. Export to Excel or draft a spec.` : 'Generated, but could not read it as a table. Try again.'; }
        else st.textContent = 'Done. Review, copy, or draft a spec.';
        renderOut(); Lab.store.set('tcgenLast', { feature, mode, text });
      }
      refreshBtns();
    };

    el.querySelector('#tcg-copyprompt').onclick = () => {
      const f = inp.value.trim(); if (!f) { inp.focus(); st.textContent = 'Type a feature or user story first.'; return; }
      const text = promptFor(mode, f);
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => { Lab.toast('Prompt copied'); st.textContent = 'Prompt copied. Paste it into ChatGPT, Claude, Gemini or any assistant.'; }, () => {});
    };

    const browserSave = (name, data, mime) => { try { const u = URL.createObjectURL(new Blob([data], { type: mime })); const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); return true; } catch (e) { return false; } };
    const XLSX_MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
    bExcel.onclick = async () => {
      if (!currentCases || !currentCases.length) return;
      st.textContent = 'Building the Excel file…';
      const fname = `${slug(feature)}-testcases.xlsx`;
      try {
        const XLSX = await loadXLSX();
        const ws = XLSX.utils.aoa_to_sheet([COLS, ...currentCases.map(rowOf)]);
        ws['!cols'] = [{ wch: 8 }, { wch: 16 }, { wch: 42 }, { wch: 28 }, { wch: 48 }, { wch: 22 }, { wch: 48 }, { wch: 9 }];
        const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Test Cases');
        const buf = XLSX.write(wb, { type: 'array', bookType: 'xlsx' });
        const dl = await Lab.cap('downloads');
        if (dl) { await dl.save({ filename: fname, data: buf }); st.textContent = 'Excel file saved.'; return; }
        if (browserSave(fname, buf, XLSX_MIME)) { st.textContent = 'Excel file downloaded.'; return; }
        WS.write(`test-cases/${slug(feature)}.csv`, csvOf(currentCases)); Lab.ide.open('file', `test-cases/${slug(feature)}.csv`);
        st.textContent = 'Downloads aren’t available here, so I saved a CSV into your workspace (Excel opens it).';
      } catch (e) {
        if (e && e.code === 'declined') { st.textContent = 'Download cancelled.'; return; }
        const dl = await Lab.cap('downloads');
        if (dl) { try { await dl.save({ filename: `${slug(feature)}-testcases.csv`, data: csvOf(currentCases) }); st.textContent = 'Saved as CSV (Excel opens it).'; return; } catch (e2) {} }
        if (browserSave(`${slug(feature)}-testcases.csv`, csvOf(currentCases), 'text/csv')) { st.textContent = 'Downloaded as CSV (Excel opens it).'; return; }
        WS.write(`test-cases/${slug(feature)}.csv`, csvOf(currentCases)); Lab.ide.open('file', `test-cases/${slug(feature)}.csv`);
        st.textContent = 'Saved a CSV into your workspace (Excel opens it).';
      }
    };

    bSpec.onclick = async () => {
      const casesText = mode === 'e2e' && currentCases ? JSON.stringify(currentCases, null, 2) : currentText;
      if (!casesText) return;
      bSpec.disabled = true; st.textContent = 'Drafting a Playwright spec…';
      const text = await callSample(specPrompt(feature, casesText), null, { tier: 'complex' });
      bSpec.disabled = false;
      if (text == null) return;
      const code = (/```(?:ts|typescript)?\n([\s\S]*?)```/.exec(text) || [null, text])[1].trim();
      const path = `tests/generated/${slug(feature)}.spec.ts`;
      WS.write(path, code + '\n'); st.textContent = 'Spec saved.'; Lab.ide.open('file', path);
    };
    bCopy.onclick = () => { const t = mode === 'e2e' && currentCases ? csvOf(currentCases) : currentText; navigator.clipboard && navigator.clipboard.writeText(t).then(() => Lab.toast('Copied'), () => {}); };
    bSave.onclick = () => { const path = `test-cases/${slug(feature)}.md`; const body = mode === 'e2e' && currentCases ? e2eMarkdown(currentCases) : currentText; WS.write(path, body + '\n'); Lab.ide.open('file', path); Lab.toast('Saved ' + path); };
    gen._abort = () => { if (ctrl) ctrl.abort(); };
  }

  // Markdown table for "Save as .md" in E2E mode.
  function e2eMarkdown(cases) {
    const esc2 = v => String(v).replace(/\n/g, '<br>').replace(/\|/g, '\\|');
    const head = '| ' + COLS.join(' | ') + ' |\n| ' + COLS.map(() => '---').join(' | ') + ' |';
    return '# End-to-end test cases\n\n' + head + '\n' + cases.map(c => '| ' + rowOf(c).map(esc2).join(' | ') + ' |').join('\n');
  }

  // Memoised capability resolver.
  const _caps = {};
  Lab.cap = async name => { if (name in _caps) return _caps[name]; try { _caps[name] = (window.claude && claude.use) ? await claude.use(name) : null; } catch (e) { _caps[name] = null; } return _caps[name]; };

  Lab.registerTabType('tcgen', { title: () => 'AI test case generator', icon: '✦', render: gen, onClose: () => gen._abort && gen._abort() });
  Lab.registerCommand('tcgen', { title: 'AI test case generator', run: () => Lab.ide.open('tcgen', 'main') });
})();

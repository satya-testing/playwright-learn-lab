/* Terminal commands. Add your own with Lab.registerTerminalCommand(name, { help, run(args, term) }). */
(function () {
  const WS = Lab.ws;
  Lab.registerTerminalCommand('help', { help: 'List commands', run: (a, t) => {
    t.print('Commands:', 'head');
    Object.entries(Lab.terminal).forEach(([n, c]) => t.print(`  ${n.padEnd(10)} ${c.help || ''}`));
    t.print('\nExamples:\n  npx playwright test\n  npx playwright test tests/cart.spec.ts\n  npx playwright test --grep @smoke\n  npx playwright test -g "checkout"', 'muted');
  } });
  Lab.registerTerminalCommand('clear', { help: 'Clear the terminal', run: (a, t) => t.clear() });
  Lab.registerTerminalCommand('ls', { help: 'List workspace files', run: (a, t) => WS.list().filter(p => !a[0] || p.startsWith(a[0].replace(/^\.\//, ''))).forEach(p => t.print('  ' + p)) });
  Lab.registerTerminalCommand('cat', { help: 'Print a file', run: (a, t) => { const p = (a[0] || '').replace(/^\.\//, ''); if (!WS.exists(p)) throw new Error(`cat: ${a[0] || ''}: No such file`); t.print(WS.read(p)); } });
  Lab.registerTerminalCommand('code', { help: 'Open a file in the editor', run: a => { const p = (a[0] || '').replace(/^\.\//, ''); if (!WS.exists(p)) throw new Error(`code: ${p}: No such file`); Lab.ide.open('file', p); } });
  Lab.registerTerminalCommand('node', { help: 'node -v', run: (a, t) => t.print(a[0] === '-v' || a[0] === '--version' ? 'v22 (sandbox)' : 'Only node -v is available in the sandbox.') });
  Lab.registerTerminalCommand('echo', { help: 'Print text', run: (a, t) => t.print(a.join(' ')) });
  const cucumberRun = async (a, t) => {
    let tags = null; const files = [];
    for (let i = 0; i < a.length; i++) { if (a[i] === '--tags' || a[i] === '-t') tags = a[++i]; else if (a[i].startsWith('--tags=')) tags = a[i].slice(7); else if (a[i].startsWith('-')) t.print(`(${a[i]} is ignored in the sandbox)`, 'muted'); else files.push(a[i].replace(/^\.\//, '')); }
    let targets = WS.testFiles().filter(p => p.endsWith('.feature') && !/\/(practice|challenges)\//.test(p));
    if (files.length) targets = WS.testFiles().filter(p => p.endsWith('.feature') && files.some(f => p === f || p.includes(f)));
    if (!targets.length) throw new Error('No feature files found');
    const simple = tags && /^@[\w-]+$/.test(tags.trim()) ? tags.trim() : null;
    if (tags && !simple) t.print(`Tag expression "${tags}" → running with the first tag only in the sandbox`, 'muted');
    await WS.run(targets, tags ? { grep: simple || (tags.match(/@[\w-]+/) || [''])[0] } : {});
  };
  Lab.registerTerminalCommand('cucumber-js', { help: 'cucumber-js [feature] [--tags @tag]', run: cucumberRun });
  Lab.registerTerminalCommand('npx', { help: 'npx playwright test [file] [--grep text] [-g text]', run: async (a, t) => {
    if (a[0] === 'cucumber-js') return cucumberRun(a.slice(1), t);
    if (a[0] !== 'playwright') throw new Error('Only "npx playwright ..." and "npx cucumber-js" are available in the sandbox.');
    if (a[1] === '--version' || a[1] === '-V') { t.print('Version 1.5x (sandbox runtime)'); return; }
    if (a[1] === 'install') { t.print('✓ The sandbox browser is built in — nothing to install.'); return; }
    if (a[1] === 'codegen') { t.print('Codegen needs a real browser. Use the element picker (⌖) in the practice browser to generate locators.', 'warn'); return; }
    if (a[1] === 'show-report') { Lab.ide.showPanel('results'); return; }
    if (a[1] !== 'test') throw new Error(`Unknown: npx playwright ${a[1] || ''}`);
    let grep = null; const files = [];
    for (let i = 2; i < a.length; i++) {
      if (a[i] === '--grep' || a[i] === '-g') grep = a[++i];
      else if (a[i].startsWith('--grep=')) grep = a[i].slice(7);
      else if (a[i] === '--headed' || a[i] === '--ui' || a[i] === '--debug' || a[i].startsWith('--project') || a[i].startsWith('--workers') || a[i].startsWith('--reporter')) t.print(`(${a[i]} is ignored in the sandbox)`, 'muted');
      else files.push(a[i].replace(/^\.\//, ''));
    }
    let targets = WS.testFiles().filter(p => p.startsWith('tests/') && !/\/practice\//.test(p));
    if (files.length) targets = WS.testFiles().filter(p => files.some(f => p === f || p.includes(f)));
    if (!targets.length) throw new Error('Error: No tests found');
    await WS.run(targets, grep ? { grep } : {});
  } });
})();

/* Narrator — a warm female voice with natural pauses.
   Voice source, in order of preference (setting "voicePick"):
     'auto'      → the device's best assistant-style voice (Apple Siri/Ava/Samantha etc.),
                   else a Claude artifact voice, else the best female browser voice
     'tts:<id>'  → a Claude artifact voice (airy/buttery/glassy/rounded)
     'browser:<exact name>' → a specific installed device voice
   Apple's Siri voice itself is proprietary, but on Apple devices the browser voices
   ARE Apple's own (Samantha, Ava, and downloaded Siri/enhanced voices), so 'auto'
   sounds Siri-like there automatically.
   API: Lab.speech.speak(text, onend, rate) · stop() · voiceList() · test(pick?) */
(() => {
  const synth = window.speechSynthesis;
  const S = () => (Lab.settings ? Lab.settings() : {});
  let tts = null, ttsTried = false, token = 0, timers = [];

  async function getTTS() {
    if (ttsTried) return tts; ttsTried = true;
    try { if (window.claude && claude.use) tts = await claude.use('tts'); } catch (e) { tts = null; }
    return tts;
  }
  const TTS_VOICES = [['airy', 'Airy — soft, assistant-like'], ['buttery', 'Buttery — warm'], ['glassy', 'Glassy — bright'], ['rounded', 'Rounded — mellow']];

  // Ranking for picking the best device voice automatically. Apple assistant voices first.
  const RANK = [/siri/i, /\bava\b/i, /samantha/i, /\b(zoe|allison|susan|nicky|joelle|serena)\b/i, /google (uk|us) english/i, /natural/i, /neural/i, /\b(aria|jenny|libby|sonia|emma|michelle)\b/i, /female/i, /\b(karen|moira|tessa|fiona|veena|heera|neerja|catherine)\b/i];
  const browserVoices = () => (synth ? synth.getVoices().filter(v => /^en/i.test(v.lang)) : []);
  const isApplePremium = v => /siri|ava|samantha|\bzoe\b|allison/i.test(v.name);
  function bestVoice() {
    const en = browserVoices(), pool = en.length ? en : (synth ? synth.getVoices() : []);
    for (const r of RANK) { const v = pool.find(x => r.test(x.name)); if (v) return v; }
    return pool[0] || null;
  }
  function chosenBrowserVoice() {
    const pick = S().voicePick || 'auto';
    if (pick.startsWith('browser:')) { const want = pick.slice(8); const v = (synth ? synth.getVoices() : []).find(x => x.name === want); if (v) return v; }
    return bestVoice();
  }
  // Decide source for 'auto': an Apple assistant voice beats tts (it's what "Siri-like" means).
  function autoUsesBrowser() { return browserVoices().some(isApplePremium); }

  let cachedBest = null;
  if (synth) { cachedBest = bestVoice(); synth.onvoiceschanged = () => { cachedBest = bestVoice(); Lab.emit && Lab.emit('voices-ready'); }; }

  const chunks = text => String(text).replace(/\s+/g, ' ').trim().split(/(?<=[.!?…:—])\s+|(?<=,)\s+(?=\S{4,})/).filter(Boolean);
  const pauseAfter = c => /[.!?…]$/.test(c) ? 380 : /[:—]$/.test(c) ? 320 : 170;

  function browserSpeak(text, onend, rate, my) {
    const voice = chosenBrowserVoice(), list = chunks(text); let k = 0;
    const next = () => {
      if (my !== token) return;
      if (k >= list.length) { onend && onend(); return; }
      const c = list[k++], u = new SpeechSynthesisUtterance(c);
      if (voice) { u.voice = voice; u.lang = voice.lang; } else u.lang = 'en-US';
      u.rate = Math.min(1.6, (rate || 1) * (S().voiceRate || 1) * 0.97); u.pitch = 1.06;
      u.onend = u.onerror = () => { if (my === token) timers.push(setTimeout(next, pauseAfter(c) / (rate || 1))); };
      synth.speak(u);
    };
    try { synth.cancel(); } catch (e) {}
    next();
  }

  function wantTTSVoice() { const p = S().voicePick || 'auto'; return p.startsWith('tts:') ? p.slice(4) : 'airy'; }
  function sourceIsTTS() { const p = S().voicePick || 'auto'; if (p.startsWith('tts:')) return true; if (p.startsWith('browser:')) return false; return !autoUsesBrowser(); } // auto

  Lab.speech = {
    get ok() { return !!synth || !!tts; },
    speak(text, onend, rate) {
      const my = ++token; timers.forEach(clearTimeout); timers = [];
      if (S().voice === false || !text) { if (onend) timers.push(setTimeout(onend, Math.min(6000, 400 + String(text || '').length * 45 / (rate || 1)))); return; }
      const useBrowserNow = () => (synth ? browserSpeak(text, onend, rate, my) : onend && onend());
      getTTS().then(t => {
        if (my !== token) return;
        if (t && sourceIsTTS()) {
          Promise.resolve(t.speak(chunks(text), { voice: wantTTSVoice(), rate: Math.max(0.7, Math.min(1.5, (rate || 1) * (S().voiceRate || 1))) }))
            .then(() => { if (my === token && onend) onend(); })
            .catch(err => { if (my !== token) return; if (err && err.code === 'not_granted') tts = null; useBrowserNow(); });
        } else useBrowserNow();
      });
    },
    stop() { token++; timers.forEach(clearTimeout); timers = []; try { synth && synth.cancel(); } catch (e) {} try { tts && tts.stop && tts.stop(); } catch (e) {} },
    // For the Settings picker: grouped list of selectable voices.
    voiceList() {
      const out = [{ id: 'auto', label: 'Auto — best available' + (autoUsesBrowser() ? ' (Apple voice on this device)' : ''), group: '' }];
      if (window.claude && claude.use) TTS_VOICES.forEach(([id, label]) => out.push({ id: 'tts:' + id, label, group: 'Claude voices' }));
      const vs = browserVoices().slice();
      vs.sort((a, b) => (isApplePremium(b) ? 1 : 0) - (isApplePremium(a) ? 1 : 0));
      vs.forEach(v => out.push({ id: 'browser:' + v.name, label: v.name + (isApplePremium(v) ? ' — Siri-like' : '') + ` (${v.lang})`, group: 'Device voices' }));
      return out;
    },
    test(pick) { const prev = S().voicePick; if (pick !== undefined) Lab.setSetting && Lab.setSetting('voicePick', pick); Lab.speech.speak('Hi! This is how I will sound as I walk you through each step.', () => { if (pick !== undefined && Lab.setSetting) Lab.setSetting('voicePick', prev); }); },
  };

  const pick = a => a[Math.floor(Math.random() * a.length)];
  Lab.narrate = {
    open: title => pick([`Hi there! Let's dive into ${title}.`, `Okay, welcome back. Today it's ${title}, and I promise it's more fun than it sounds.`, `Alright! Grab a coffee. We're looking at ${title}.`]),
    heading: h => pick([`Okay, next up: ${h}.`, `Now, let's talk about ${h}.`, `Moving on. ${h}.`, `Here's a good one: ${h}.`]),
    code: () => pick(['Take a look at the code here.', 'Have a quick look at this code.', 'Here is the code. Read it once, slowly.']),
    call: k => ({ tip: 'Pro tip!', note: 'Quick note.', new: 'Something new!', warn: 'Heads up!', avoid: 'Careful, this one trips people up.', interview: 'Interview tip! Interviewers love this one.' }[k] || 'One more thing.'),
    close: hasCode => hasCode ? pick(["And that's a wrap! Scroll down to the complete code, hit Run, and watch it all work in the console.", "Nice work! Now run the complete code at the bottom. Seeing it pass is the best part."]) : pick(["And that's a wrap! Mark the lesson as done when you're ready.", 'Great job. Take a short break, then try it yourself.']),
  };
  Lab.on && Lab.on('tab-activated', () => Lab.speech.stop());
})();

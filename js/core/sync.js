/* ============================================================
   SYNC — keeps progress, session, files and settings in the
   signed-in person's private cloud record, so learning resumes
   on any device. Browser storage stays the instant local copy.
   Silently does nothing when the cloud store is unavailable.
   ============================================================ */
(function () {
  const KEYS = ['progress', 'session', 'files', 'settings', 'paUrl', 'layout', 'cards'];
  const S = { db: null, ref: null, status: 'local', lastPush: 0, busy: false, dirty: false };
  Lab.sync = S;

  const setStatus = (st, title) => { S.status = st; const el = document.getElementById('st-sync'); if (el) { el.textContent = st === 'cloud' ? '☁ Progress synced' : st === 'saving' ? '☁ Saving…' : st === 'error' ? '☁ Sync paused' : '💾 Saved in this browser'; el.title = title || (st === 'local' ? 'Sign in to claude.ai to sync progress across devices' : ''); } };

  const localSnapshot = () => { const o = {}; KEYS.forEach(k => { const v = Lab.store.get(k, undefined); if (v !== undefined) o[k] = v; }); return o; };
  const stamp = () => Lab.store.get('savedAt', 0);

  async function push() {
    if (!S.ref || S.busy) { S.dirty = true; return; }
    S.busy = true; S.dirty = false; setStatus('saving');
    try {
      const at = Date.now(); Lab.store.set('savedAt', at);
      await S.ref.set({ v: Lab.site.storageVersion, at, data: JSON.stringify(localSnapshot()) });
      S.lastPush = at; setStatus('cloud');
    } catch (e) { setStatus('error', e.message); }
    finally { S.busy = false; if (S.dirty) setTimeout(push, 1500); }
  }
  const schedule = Lab.debounce(push, 2500);

  async function connect() {
    if (!window.claude || typeof window.claude.use !== 'function') { setStatus('local'); return; }
    try {
      const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
      if (!db || !user) { setStatus('local'); return; }
      const id = await user.id(); if (!id) { setStatus('local'); return; }
      S.db = db; S.ref = db.collection('data/users/' + id).doc('pwlab');
      const timer = new Promise(r => setTimeout(() => r('timeout'), 10000));
      const snap = await Promise.race([S.ref.get(), timer]);
      if (snap === 'timeout') { setStatus('error', 'Cloud store did not answer'); return; }
      const remote = snap && (typeof snap.data === 'function' ? snap.data() : snap);
      if (remote && remote.data && remote.at > stamp()) {
        // cloud copy is newer → take it and restart the UI from it
        const data = JSON.parse(remote.data);
        Object.entries(data).forEach(([k, v]) => Lab.store.set(k, v));
        Lab.store.set('savedAt', remote.at);
        setStatus('cloud');
        Lab.emit('sync-restored');
        Lab.toast('Progress restored from your last session');
        setTimeout(() => location.reload(), 600);
        return;
      }
      setStatus('cloud');
      if (!remote || remote.at < stamp()) push();
    } catch (e) { setStatus('error', e.message); }
  }

  // anything that changes saved state schedules a push
  ['progress', 'session-saved', 'files-changed', 'file-edited', 'settings'].forEach(ev => Lab.on(ev, () => { Lab.store.set('savedAt', Date.now()); if (S.ref) schedule(); }));
  Lab.on('booted', () => { setStatus('local'); connect(); });
  addEventListener('pagehide', () => { if (S.ref && Date.now() - S.lastPush > 3000) push(); });
})();

/* =========================================================
   Sync — connects window.Store to the server data API (server.py).
   - Opened from file:// or without the server → Store keeps using localStorage.
   - With the server → state comes from GET /api/state (filtered by role on the
     server), every Store.save() is turned into small put/del operations by
     diffing against the last synced snapshot, and files go to /api/files.
   ========================================================= */
(function () {
  const SESSION_KEY = 'speakup.session';
  const ENTITY = ['students', 'topics', 'clips', 'readings', 'submissions', 'works'];
  const META = ['settings', 'teachers', 'classes', 'attendance', 'sessionDates'];
  let snapshot = {}, timer = null, busy = false, lastFetch = 0, offlineWarned = false;

  const isEmptyProgress = (p) => !p || (!Object.keys(p.completed || {}).length && !(p.xpLog || []).length && !(p.badges || []).length && !(p.readingLog || []).length && !Object.keys(p.answers || {}).length && !Object.keys(p.selfAssess || {}).length && !(p.buddyCount || 0));

  function snap(st) {
    const m = {};
    ENTITY.forEach((c) => (st[c] || []).forEach((d) => { m['e|' + c + '|' + d.id] = JSON.stringify(d); }));
    Object.keys(st.progress || {}).forEach((sid) => { if (!isEmptyProgress(st.progress[sid])) m['p|' + sid] = JSON.stringify(st.progress[sid]); });
    META.forEach((k) => { if (st[k] !== undefined) m['m|' + k] = JSON.stringify(st[k]); });
    return m;
  }
  function diff(now, before) {
    const ops = [];
    Object.keys(now).forEach((k) => {
      if (now[k] === before[k]) return;
      const [t, a, b] = k.split('|');
      if (t === 'e') ops.push({ op: 'put', coll: a, id: b, data: JSON.parse(now[k]) });
      if (t === 'p') ops.push({ op: 'put', coll: 'progress', id: a, data: JSON.parse(now[k]) });
      if (t === 'm') ops.push({ op: 'put', coll: 'meta', id: a, data: JSON.parse(now[k]) });
    });
    Object.keys(before).forEach((k) => { if (!(k in now) && k[0] === 'e') { const [, a, b] = k.split('|'); ops.push({ op: 'del', coll: a, id: b }); } });
    return ops;
  }

  async function api(path, opts) {
    opts = opts || {};
    const headers = Object.assign({}, opts.headers || {});
    const tk = Sync.token(); if (tk) headers.Authorization = 'Bearer ' + tk;
    if (opts.json !== undefined) { headers['Content-Type'] = 'application/json'; opts.body = JSON.stringify(opts.json); }
    const r = await fetch(path, { method: opts.method || 'GET', headers, body: opts.body, cache: 'no-store' });
    if (r.status === 401 && tk && path !== 'api/login') { localStorage.removeItem(SESSION_KEY); Store.setSession(null); }
    return r;
  }

  const Sync = {
    active: false,
    token() { try { return localStorage.getItem(SESSION_KEY); } catch (e) { return null; } },
    api,

    async init() {
      if (!/^https?:/.test(location.protocol)) return false;
      let h;
      try { h = await (await fetch('api/health', { cache: 'no-store' })).json(); } catch (e) { return false; }
      if (h.storage !== 'server') return false;
      this.active = true;
      if (this.token()) { try { if (await this.load()) return true; } catch (e) { } }
      await this.loadPublic();
      return true;
    },

    async loadPublic() {
      const j = await (await fetch('api/public', { cache: 'no-store' })).json();
      Store.setSession(null);
      Store.replaceState(j.state);
      snapshot = snap(Store.state);
    },

    /** Fetch the role-filtered state for the logged-in user. */
    async load() {
      const r = await api('api/state');
      if (!r.ok) return false;
      const j = await r.json();
      Store.setSession({ role: j.user.role, id: j.user.id });
      if (j.empty && j.user.role === 'teacher') { await this.migrateLocal(j.state); return true; }
      const before = snap(j.state);
      Store.replaceState(j.state); // runs data migrations
      // a teacher's migrations are pushed to the server; a student's are local only
      snapshot = j.user.role === 'teacher' ? before : snap(Store.state);
      lastFetch = Date.now();
      return true;
    },

    /** First teacher login on an empty server: upload this browser's data (or a fresh demo). */
    async migrateLocal(serverState) {
      const local = Store.localState();
      local.teachers = serverState.teachers; // keep the server's teacher PIN
      Store.replaceState(local);
      snapshot = {};
      await this.flush(true);
      // upload recordings / photos that were saved in this browser
      const ids = new Set();
      local.submissions.forEach((s) => { if (s.audioId) ids.add(s.audioId); if (s.feedbackAudioId) ids.add(s.feedbackAudioId); });
      (local.works || []).forEach((w) => (w.imageIds || []).forEach((i) => ids.add(i)));
      for (const id of ids) { try { const b = await AudioDB.localGet(id); if (b) await AudioDB.put(id, b); } catch (e) { } }
      lastFetch = Date.now();
      UI.toast('Өгөгдлийг сервер рүү шилжүүллээ. Одоо бүх төхөөрөмж нэг өгөгдлийг хуваалцана. ☁️', 'ok', 5000);
    },

    async login(role, id, pin) {
      const r = await api('api/login', { method: 'POST', json: { role, id, pin } });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'Нэвтрэх үед алдаа гарлаа');
      localStorage.setItem(SESSION_KEY, j.token);
      await this.load();
    },

    async logout() {
      await this.flush(true);
      try { await api('api/logout', { method: 'POST' }); } catch (e) { }
      localStorage.removeItem(SESSION_KEY);
      await this.loadPublic();
    },

    schedule() {
      if (!this.active || !this.token()) return;
      clearTimeout(timer);
      timer = setTimeout(() => this.flush(), 350);
    },

    pending() { return this.active && this.token() && diff(snap(Store.state), snapshot).length > 0; },

    async flush(force) {
      if (!this.active || !this.token()) return;
      if (busy) { if (!force) { this.schedule(); return; } while (busy) await new Promise((r) => setTimeout(r, 60)); }
      const now = snap(Store.state);
      const ops = diff(now, snapshot);
      if (!ops.length) return;
      busy = true;
      try {
        const r = await api('api/ops', { method: 'POST', json: { ops } });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        snapshot = now; offlineWarned = false;
      } catch (e) {
        if (!offlineWarned) { UI.toast('Сервертэй холбогдож чадсангүй — өөрчлөлтийг дахин илгээх болно.', 'err', 5000); offlineWarned = true; }
        setTimeout(() => this.flush(), 5000);
      } finally { busy = false; }
    },

    /** Called before each route change: pull fresh data (other devices) when nothing is pending. */
    async beforeRoute() {
      if (!this.active || !this.token() || Date.now() - lastFetch < 15000) return;
      await this.flush(true);
      if (this.pending()) return;
      try { await this.load(); } catch (e) { }
    },
  };

  window.Sync = Sync;
  window.addEventListener('beforeunload', () => { if (Sync.pending()) Sync.flush(true); });
})();

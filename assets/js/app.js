/* =========================================================
   App shell + hash router
   ========================================================= */
(function () {
  const { esc } = UI;
  const V = window.Views;

  const ROUTES = [
    ['/', 'landing', null], ['/login', 'login', null], ['/program', 'program', null],
    ['/s/home', 'sHome', 'student'], ['/s/tasks', 'sTasks', 'student'], ['/s/topic/:id', 'sTopic', 'student'],
    ['/s/lab', 'sLab', 'student'], ['/s/buddy', 'sBuddy', 'student'], ['/s/movies', 'sMovies', 'student'], ['/s/movie/:id', 'sMovie', 'student'],
    ['/s/achievements', 'sAchievements', 'student'], ['/s/progress', 'sProgress', 'student'],
    ['/s/reading', 'sReading', 'student'], ['/s/read/:id', 'sRead', 'student'], ['/s/works', 'sWorks', 'student'],
    ['/t/reading', 'tReadings', 'teacher'], ['/t/reading/new', 'tReadingEditor', 'teacher'], ['/t/reading/:id/edit', 'tReadingEditor', 'teacher'], ['/t/works', 'tWorks', 'teacher'],
    ['/t/dashboard', 'tDashboard', 'teacher'], ['/t/topics', 'tTopics', 'teacher'], ['/t/topic/new', 'tEditor', 'teacher'],
    ['/t/topic/:id/edit', 'tEditor', 'teacher'], ['/t/topic/:id/preview', 'tPreview', 'teacher'],
    ['/t/clips', 'tClips', 'teacher'], ['/t/clip/new', 'tClipEditor', 'teacher'], ['/t/clip/:id/edit', 'tClipEditor', 'teacher'],
    ['/t/reviews', 'tReviews', 'teacher'], ['/t/review/:id', 'tReview', 'teacher'],
    ['/t/students', 'tStudents', 'teacher'], ['/t/student/:id', 'tStudent', 'teacher'],
    ['/t/reports', 'tReports', 'teacher'], ['/t/settings', 'tSettings', 'teacher'], ['/t/sessions', 'tSessions', 'teacher'],
  ];

  const NAV = {
    student: [
      ['/s/home', 'home', 'Миний нүүр'], ['/s/tasks', 'target', 'Ярианы даалгавар'], ['/s/lab', 'mic', 'Speaking Lab'],
      ['/s/buddy', 'bot', 'AI Speaking Buddy'], ['/s/reading', 'book', 'Уншлагын булан'], ['/s/movies', 'film', 'Кино ба Shadowing'], ['/s/works', 'image', 'Бүтээлийн хэсэг'],
      ['/s/achievements', 'trophy', 'Оноо ба амжилт'], ['/s/progress', 'chart', 'Миний ахиц дэвшил'],
    ],
    teacher: [
      ['/t/dashboard', 'home', 'Удирдлагын самбар'], ['/t/sessions', 'calendar', '30 уулзалт · төлөвлөгөө'], ['/t/topics', 'layers', 'Сэдвүүд'], ['/t/topic/new', 'plus', 'Шинэ сэдэв үүсгэх'],
      ['/t/reading', 'book', 'Уншлагын булан'], ['/t/clips', 'film', 'Кино ба Shadowing'], ['/t/works', 'image', 'Бүтээлийн галерей'], ['/t/reviews', 'inbox', 'Ажил хянах'], ['/t/students', 'users', 'Сурагчид'],
      ['/t/reports', 'chart', 'Тайлан'], ['/t/settings', 'settings', 'Тохиргоо'],
    ],
  };
  const MOBILE = {
    student: [['/s/home', 'home', 'Нүүр'], ['/s/tasks', 'target', 'Даалгавар'], ['/s/lab', 'mic', 'Lab'], ['/s/buddy', 'bot', 'Buddy'], ['/s/achievements', 'trophy', 'Амжилт']],
    teacher: [['/t/dashboard', 'home', 'Самбар'], ['/t/topics', 'layers', 'Сэдэв'], ['/t/sessions', 'calendar', 'Уулзалт'], ['/t/reviews', 'inbox', 'Хянах'], ['/t/students', 'users', 'Сурагч']],
  };

  let current = null; // { view, cleanup }

  function parse() {
    const h = location.hash.replace(/^#/, '') || '/';
    const [path, qs] = h.split('?');
    const query = Object.fromEntries(new URLSearchParams(qs || ''));
    for (const [pat, view, role] of ROUTES) {
      const keys = []; const re = new RegExp('^' + pat.replace(/:(\w+)/g, (m, k) => { keys.push(k); return '([^/]+)'; }) + '/?$');
      const m = path.match(re);
      if (m) { const params = {}; keys.forEach((k, i) => (params[k] = decodeURIComponent(m[i + 1]))); return { path, view, role, params, query }; }
    }
    return { path: '/', view: 'landing', role: null, params: {}, query: {} };
  }

  function user() {
    const s = Store.session(); if (!s) return null;
    if (s.role === 'teacher') { const t = Store.teacher(s.id); return t ? { role: 'teacher', id: t.id, person: t } : null; }
    const st = Store.student(s.id); return st ? { role: 'student', id: st.id, person: st } : null;
  }

  function go(path) { if (location.hash === '#' + path) render(); else location.hash = path; }

  function render() {
    if (current && current.cleanup) { try { current.cleanup(); } catch (e) { } }
    if (window.speechSynthesis) speechSynthesis.cancel();
    const r = parse();
    const u = user();
    if (r.role && (!u || u.role !== r.role)) {
      location.replace('#/login?role=' + r.role + '&next=' + encodeURIComponent(r.path));
      return;
    }
    const view = V[r.view];
    const ctx = { params: r.params, query: r.query, path: r.path, user: u };
    const root = document.getElementById('app');
    let html;
    try { html = view.render(ctx); } catch (e) { console.error(e); html = '<div class="card"><h3>Алдаа гарлаа</h3><p class="muted">' + esc(e.message) + '</p><a class="btn" href="#/">Нүүр хуудас</a></div>'; }
    if (!r.role) {
      root.innerHTML = publicShell(html, r.view);
    } else {
      root.innerHTML = appShell(html, r, u, view);
    }
    document.title = (view.title ? (typeof view.title === 'function' ? view.title(ctx) : view.title) + ' · ' : '') + 'SPEAK UP! — English Speaking Club';
    window.scrollTo(0, 0);
    const content = document.getElementById('view');
    current = { cleanup: null };
    if (view.mount) {
      try { current.cleanup = view.mount(content, ctx) || null; } catch (e) { console.error(e); UI.toast('Алдаа: ' + e.message, 'err'); }
    }
    bindChrome(root);
  }

  function publicShell(inner, viewName) {
    return '<header class="site-header"><div class="inner">' + '<a href="#/" class="school-link" title="' + esc(Store.BRAND.school) + '">' + UI.schoolLogo(46) + '</a><span class="brand-sep" aria-hidden="true"></span>' + UI.brand() +
      '<nav class="site-nav" aria-label="Үндсэн цэс">' +
      (viewName === 'landing' ? '<a class="nl" href="#features" data-scroll="features">Боломжууд</a><a class="nl" href="#/program">Хөтөлбөр</a><a class="nl" href="#teacher" data-scroll="teacher">Багш</a><a class="nl" href="#topics" data-scroll="topics">Сэдвүүд</a>' : '<a class="nl" href="#/">Нүүр хуудас</a><a class="nl" href="#/program">Хөтөлбөр</a>') +
      headerAuth() + '</nav></div></header>' +
      '<main id="view">' + inner + '</main>' + footer();
  }

  function headerAuth() {
    const u = user();
    if (!u) return '<a class="btn btn-sm btn-ghost" href="#/login?role=teacher" aria-label="Багш нэвтрэх">' + icon('lock') + '<span class="hide-sm">Багш</span></a><a class="btn btn-sm btn-purple" href="#/login?role=student">' + icon('user') + '<span><span class="hide-sm">Сурагч </span>нэвтрэх</span></a>';
    return '<a class="btn btn-sm btn-purple" href="#' + (u.role === 'teacher' ? '/t/dashboard' : '/s/home') + '">' + icon('home') + (u.role === 'teacher' ? 'Багшийн самбар' : 'Миний хуудас') + '</a>';
  }

  function footer() {
    const B = Store.BRAND;
    return '<footer class="site-footer"><div class="container"><div class="fgrid">' +
      '<div><div class="row mb-2">' + UI.schoolLogo(64, 'on-dark') + UI.logoMark() + '<div><div class="brand-name" style="color:#fff">SPEAK <span>UP!</span></div><div class="small">English Speaking Club</div></div></div>' +
      '<p class="small">' + esc(B.mn) + '</p><p class="small" style="color:var(--gold-2);font-weight:800">“' + esc(B.mottoMn) + '”<br><i>' + esc(B.mottoEn) + '</i></p></div>' +
      '<div><h4>Клуб</h4><p class="small">' + esc(B.school) + '<br>Хичээлийн жил: ' + B.year + '<br>' + esc(Store.PLAN.className) + ' анги · 7 хоногт 1 удаа · 30 уулзалт<br><a href="#/program">Клубын хөтөлбөр ба сэдэвчилсэн төлөвлөгөө</a></p></div>' +
      '<div><h4>Багш</h4><p class="small">' + esc(B.teacher) + '<br>Англи хэлний багш ' + esc(B.teacherMn) + '<br>Хөтөлбөр хэрэгжүүлэгч</p></div>' +
      '</div><div class="copy"><span>© ' + new Date().getFullYear() + ' ' + esc(B.upper) + ' · ' + esc(B.school) + '</span><span>' + esc(B.teacher) + '</span></div></div></footer>';
  }

  function appShell(inner, r, u, view) {
    const B = Store.BRAND;
    const nav = NAV[u.role];
    const pending = Store.submissions({ status: 'submitted' }).length;
    const PARENT = [[/^\/s\/topic\//, '/s/tasks'], [/^\/s\/movie\//, '/s/movies'], [/^\/s\/read\//, '/s/reading'], [/^\/t\/reading\//, '/t/reading'], [/^\/t\/topic\/new/, '/t/topic/new'], [/^\/t\/topic\//, '/t/topics'],
      [/^\/t\/clip\//, '/t/clips'], [/^\/t\/review\//, '/t/reviews'], [/^\/t\/student\//, '/t/students']];
    const activePath = (PARENT.find(([re]) => re.test(r.path)) || [null, r.path])[1];
    const isActive = (p) => p === activePath;
    const side = '<aside class="sidebar" aria-label="Цэс">' + UI.brand() +
      '<div class="nav-sect">' + (u.role === 'teacher' ? 'Багшийн хэсэг' : 'Сурагчийн хэсэг') + '</div>' +
      nav.map(([p, ic, l]) => '<a class="nav-link ' + (isActive(p) ? 'active' : '') + '" href="#' + p + '">' + icon(ic) + '<span>' + l + '</span>' + (p === '/t/reviews' && pending ? '<span class="count">' + pending + '</span>' : '') + (p === '/t/works' && Store.works({ status: 'pending' }).length ? '<span class="count">' + Store.works({ status: 'pending' }).length + '</span>' : '') + '</a>').join('') +
      '<div class="nav-sect">Хичээлийн холбоос</div>' + Store.links().map((l) => l.url
        ? '<a class="nav-link" href="' + esc(l.url) + '" target="_blank" rel="noopener" title="' + esc(l.sub) + ' — шинэ цонхонд нээгдэнэ">' + icon('link') + '<span>' + esc(l.title) + ' ↗</span></a>'
        : '<div class="nav-link" style="cursor:default;opacity:.85" title="' + esc(l.sub) + '">' + icon('book') + '<span>' + esc(l.title) + '<br><small style="opacity:.75">' + esc(l.sub) + '</small></span></div>').join('') +
      '<div class="nav-sect">Ерөнхий</div><a class="nav-link" href="#/program">' + icon('file') + '<span>Клубын хөтөлбөр</span></a><a class="nav-link" href="#/">' + icon('globe') + '<span>Нүүр хуудас</span></a>' +
      '<a class="nav-link" href="#" data-logout>' + icon('logout') + '<span>Гарах</span></a>' +
      '<div class="sidebar-foot"><div class="row mb-1" style="flex-wrap:nowrap">' + UI.schoolLogo(44, 'on-dark') + '<b style="color:#fff">' + esc(B.upper) + '</b></div>' + esc(B.school) + '<br>' + esc(B.teacher) + '</div></aside>';
    const title = typeof view.title === 'function' ? view.title({ params: r.params, user: u }) : (view.title || '');
    const top = '<header class="topbar"><button class="btn btn-ghost btn-icon menu-btn" data-menu aria-label="Цэс нээх">' + icon('menu') + '</button>' +
      '<div class="grow"><div class="crumbs">' + (u.role === 'teacher' ? 'Багш · ' + esc(B.teacher) : esc((Store.cls(u.person.classId) || {}).name || '') + ' · ' + esc(B.name)) + '</div><h2 class="page-title">' + esc(title) + '</h2></div>' +
      (u.role === 'student' ? '<a class="xp-pill" href="#/s/achievements" data-xp>' + icon('star') + '<span>' + Store.xpTotal(u.id) + ' XP</span></a>' : '') +
      '<div class="user-chip">' + (u.role === 'teacher' ? teacherAvatar() : UI.avatar(u.person)) + '<span class="uname">' + esc(u.role === 'teacher' ? 'Anna Baasansuren' : u.person.short) + '</span></div></header>';
    const mob = '<nav class="mobile-nav" aria-label="Гар утасны цэс">' + MOBILE[u.role].map(([p, ic, l]) => '<a href="#' + p + '" class="' + (isActive(p) ? 'active' : '') + '">' + icon(ic) + l + '</a>').join('') + '</nav>';
    return '<div class="app">' + side + '<div class="scrim" data-menu></div><div class="main">' + top + '<main class="content" id="view">' + inner + '</main></div>' + mob + '</div>';
  }

  function teacherAvatar(cls) {
    return '<span class="avatar ' + (cls || '') + '" style="background:var(--grad-purple);position:relative">AB<img src="' + UI.teacherPhotoSrc() + '" alt="Anna Baasansuren" onerror="this.remove()" style="position:absolute;inset:0"></span>';
  }

  function bindChrome(root) {
    root.querySelectorAll('[data-menu]').forEach((b) => b.addEventListener('click', () => root.querySelector('.app').classList.toggle('nav-open')));
    const lo = root.querySelector('[data-logout]');
    if (lo) lo.addEventListener('click', async (e) => {
      e.preventDefault();
      if (window.Sync && Sync.active) await Sync.logout(); else Store.setSession(null);
      UI.toast('Системээс гарлаа.'); go('/');
    });
    root.querySelectorAll('[data-scroll]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); const t = document.getElementById(a.dataset.scroll); t && t.scrollIntoView({ behavior: 'smooth' }); }));
  }

  function refreshChrome() {
    const u = user(); if (!u) return;
    const x = document.querySelector('[data-xp] span'); if (x && u.role === 'student') x.textContent = Store.xpTotal(u.id) + ' XP';
    const c = document.querySelector('.nav-link[href="#/t/reviews"] .count'); const n = Store.submissions({ status: 'submitted' }).length;
    if (c) { if (n) c.textContent = n; else c.remove(); }
  }

  window.App = { go, render, user, refreshChrome, teacherAvatar };

  // Boot: use the server data API when available (server.py), otherwise this browser's storage
  (async () => {
    document.getElementById('app').innerHTML = '<div class="center" style="padding:5rem 1rem">' + icon('mic', 'icon-lg') + '<p class="muted">SPEAK UP! ачаалж байна…</p></div>';
    let server = false;
    try { server = await Sync.init(); } catch (e) { server = false; }
    if (!server) Store.load();
    window.addEventListener('hashchange', async () => { await Sync.beforeRoute(); render(); });
    render();
  })();
})();

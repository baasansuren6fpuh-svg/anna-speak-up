/* =========================================================
   Public views: Landing page + Login
   ========================================================= */
window.Views = window.Views || {};
(function () {
  const V = window.Views;
  const { esc } = UI;

  const heroArt = `
<svg viewBox="0 0 480 440" role="img" aria-label="Микрофон, ярианы бөмбөлөг, ном, чихэвч, од, цомын дүрслэл">
  <defs>
    <linearGradient id="gMic" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#dfe6ff"/></linearGradient>
    <linearGradient id="gGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe07a"/><stop offset="1" stop-color="#f6b400"/></linearGradient>
    <linearGradient id="gPur" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9b6bff"/><stop offset="1" stop-color="#5a22c2"/></linearGradient>
    <linearGradient id="gTeal" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34e0cf"/><stop offset="1" stop-color="#0f8fb5"/></linearGradient>
  </defs>
  <circle cx="240" cy="230" r="170" fill="rgba(255,255,255,.08)"/>
  <circle cx="240" cy="230" r="120" fill="rgba(255,255,255,.08)"/>
  <!-- microphone -->
  <g class="float">
    <rect x="190" y="90" width="100" height="170" rx="50" fill="url(#gMic)"/>
    <g stroke="#b8c4f2" stroke-width="5" stroke-linecap="round">
      <path d="M205 140h70M205 165h70M205 190h70M205 215h70"/>
    </g>
    <rect x="190" y="90" width="100" height="170" rx="50" fill="none" stroke="#fff" stroke-width="4"/>
    <path d="M165 210a75 75 0 0 0 150 0" fill="none" stroke="#ffd34d" stroke-width="12" stroke-linecap="round"/>
    <path d="M240 285v50" stroke="#ffd34d" stroke-width="12" stroke-linecap="round"/>
    <rect x="195" y="330" width="90" height="16" rx="8" fill="#ffd34d"/>
  </g>
  <!-- speech bubble 1 -->
  <g class="float-2">
    <path d="M40 70h140a20 20 0 0 1 20 20v50a20 20 0 0 1-20 20h-90l-28 24 6-24H40a20 20 0 0 1-20-20V90a20 20 0 0 1 20-20Z" fill="url(#gPur)"/>
    <text x="110" y="124" text-anchor="middle" font-family="Montserrat,Nunito,sans-serif" font-weight="900" font-size="26" fill="#fff">Hello!</text>
  </g>
  <!-- speech bubble 2 -->
  <g class="float">
    <path d="M318 150h136a18 18 0 0 1 18 18v46a18 18 0 0 1-18 18h-30l6 22-26-22h-86a18 18 0 0 1-18-18v-46a18 18 0 0 1 18-18Z" fill="url(#gTeal)"/>
    <text x="386" y="198" text-anchor="middle" font-family="Montserrat,Nunito,sans-serif" font-weight="900" font-size="21" fill="#fff">Let's talk!</text>
  </g>
  <!-- headphones -->
  <g class="float-2"><g transform="translate(330 40)">
    <path d="M10 60V45a40 40 0 0 1 80 0v15" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round"/>
    <rect x="0" y="52" width="24" height="38" rx="10" fill="#ff7a1a"/>
    <rect x="76" y="52" width="24" height="38" rx="10" fill="#ff7a1a"/>
  </g></g>
  <!-- book -->
  <g class="float"><g transform="translate(36 290)">
    <path d="M0 20 70 6v90L0 110Z" fill="#fff"/>
    <path d="M140 20 70 6v90l70 14Z" fill="#e8eeff"/>
    <path d="M70 6v90" stroke="#2f55e4" stroke-width="4"/>
    <path d="M16 40l40-8M16 58l40-8M16 76l40-8M84 32l40 8M84 50l40 8M84 68l40 8" stroke="#b8c4f2" stroke-width="4" stroke-linecap="round"/>
    <text x="70" y="140" text-anchor="middle" font-family="Montserrat,sans-serif" font-weight="800" font-size="16" fill="#cfd8ff">ABC</text>
  </g></g>
  <!-- trophy -->
  <g class="float-2"><g transform="translate(352 290)">
    <path d="M20 0h60v40a30 30 0 0 1-60 0Z" fill="url(#gGold)"/>
    <path d="M20 10H4a18 18 0 0 0 18 24M80 10h16a18 18 0 0 1-18 24" fill="none" stroke="#ffd34d" stroke-width="7"/>
    <rect x="42" y="68" width="16" height="22" fill="#f6b400"/>
    <rect x="24" y="88" width="52" height="14" rx="5" fill="#ffd34d"/>
    <path d="M50 18l5 10 11 1.5-8 7.5 2 11-10-5.5-10 5.5 2-11-8-7.5 11-1.5Z" fill="#fff"/>
  </g></g>
  <!-- stars -->
  <g fill="#ffd34d">
    <path class="twinkle" d="M300 70l5 11 12 2-9 8 2 12-10-6-10 6 2-12-9-8 12-2Z"/>
    <path class="twinkle" style="animation-delay:.8s" d="M60 230l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1Z"/>
    <path class="twinkle" style="animation-delay:1.4s" d="M440 270l4 8 9 1-7 6 2 9-8-4-8 4 2-9-7-6 9-1Z"/>
    <circle class="twinkle" style="animation-delay:.4s" cx="170" cy="40" r="5"/>
    <circle class="twinkle" style="animation-delay:1.1s" cx="460" cy="120" r="4"/>
  </g>
</svg>`;

  V.landing = {
    title: 'Нүүр хуудас',
    render() {
      const B = Store.BRAND;
      const st = Store.state;
      const topics = st.topics.filter((t) => t.status === 'published');
      const ph = Store.settings().teacherPhoto;
      const bio = Store.settings().teacherBio;
      const features = [
        ['target', '', 'Ярианы даалгавар', 'Багшийн нийтэлсэн сэдэв бүрээр шинэ үг, асуулт, тоглоом, хосын болон дүрд тоглох дасгал.'],
        ['mic', 'ib-orange', 'Speaking Lab', 'Микрофоноор бичлэг хийж, сонсож, дахин бичээд багшдаа илгээнэ.'],
        ['bot', 'ib-teal', 'AI Speaking Buddy', 'Хиймэл оюунтай англиар ярилцаж, өгүүлбэрээ зөөлөн засуулж, шинэ үг сурна.'],
        ['film', 'ib-navy', 'Кино ба Shadowing клуб', 'Богино бичлэг сонсож, дагаж хэлж, үйл явдлыг өөрийн үгээр ярина.'],
        ['trophy', 'ib-gold', 'XP оноо ба тэмдэг', 'Даалгавар бүрээр XP цуглуулж, Brave Speaker зэрэг амжилтын тэмдэг авна.'],
        ['chart', 'ib-green', 'Ахиц дэвшил', 'Сурагч өөрийн ахицыг, багш ангийн гүйцэтгэлийг тодорхой харна.'],
      ];
      return `
<section class="hero">
  <div class="container">
    <div>
      <span class="hero-kicker">${UI.schoolLogo(30, 'on-dark')} ${esc(B.school)}</span>
      <h1>SPEAK <span>UP!</span></h1>
      <div class="h1-sub">ENGLISH SPEAKING CLUB</div>
      <p class="lead"><b>${esc(B.mn)}.</b></p>
      <div class="motto">“${esc(B.mottoMn)}”</div>
      <div class="motto-en">${esc(B.mottoEn)}</div>
      <p class="lead">${esc(B.teacher)}-ийн удирдлага дор сурагчид англи хэлээр ярьж дадлага хийх, шинэ үг сурах, тоглоом тоглох, хиймэл оюунтай харилцах боломжтой.</p>
      <div class="hero-actions mt-3">
        <a class="btn btn-gold btn-lg" href="#/s/lab">${icon('mic')}Ярианы дасгал эхлүүлэх</a>
        <a class="btn btn-white btn-lg" href="#/s/home">${icon('calendar')}Өнөөдрийн даалгавар</a>
        <a class="btn btn-glass btn-lg" href="#/s/tasks">${icon('sparkles')}Сонирхолтой сэдвүүд</a>
        <a class="btn btn-glass btn-lg" href="#/s/achievements">${icon('trophy')}Миний амжилт</a>
      </div>
    </div>
    <div class="hero-art">${heroArt}</div>
  </div>
</section>
<svg class="wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V30C240 0 480 0 720 22s480 30 720 0v38Z" fill="#f4f7ff"/></svg>

<section class="section" style="padding-top:2rem">
  <div class="container">
    <div class="grid grid-4">
      ${[['layers', topics.length, 'Нийтлэгдсэн сэдэв', ''], ['users', Store.PLAN.className + ' анги', 'Англи хэлний төрөлжсөн анги', 'ib-teal'], ['award', Store.BADGES.length, 'Амжилтын тэмдэг', 'ib-gold'], ['sparkles', 'AI', 'Хиймэл оюуны туслах', 'ib-orange']]
          .map(([ic, v, l, c]) => `<div class="card stat"><div class="icon-badge ${c}">${icon(ic)}</div><div><div class="stat-val">${v}</div><div class="stat-lbl">${l}</div></div></div>`).join('')}
    </div>
  </div>
</section>

<section class="teacher-hero" id="teacher">
  <div class="container teacher-grid">
    <div class="t-portrait-wrap">
      <div class="t-portrait">
        <div class="t-ph"><span>AB</span><small>English Teacher<br><b>Anna Baasansuren</b></small></div>
        <img src="${UI.teacherPhotoSrc()}" alt="English Teacher Anna Baasansuren — Англи хэлний багш ${esc(B.teacherMn)}" onerror="this.remove()">
      </div>
      <div class="t-float t-f1">${icon('mic')} Клубын удирдагч багш</div>
      <div class="t-float t-f2">${UI.schoolLogo(40)}<span>${esc(Store.cls('c-6v') ? Store.cls('c-6v').name : '6В анги')}<br><small>Анги даасан багш</small></span></div>
      <div class="t-float t-f3">⭐ SPEAK UP!</div>
    </div>
    <div class="t-text">
      <span class="eyebrow">Клубыг удирдан явуулах багш</span>
      <h2 class="t-name">Anna <span>Baasansuren</span></h2>
      <div class="t-role">English Teacher · Англи хэлний багш <b>${esc(B.teacherMn)}</b></div>
      <blockquote class="t-quote">“Your voice. Your confidence. Your future.”<cite>— ${esc(B.mottoMn)}</cite></blockquote>
      <p class="t-bio">${bio ? esc(bio).replace(/\n/g, '<br>') : 'English Teacher Anna Baasansuren нь SPEAK UP! англи хэлний ярианы клубыг удирдан явуулдаг.'}</p>
      <div class="row mb-2"><span class="chip chip-purple">${icon('school')} Англи хэлний төрөлжсөн анги</span><span class="chip chip-gold">${icon('calendar')} ${B.year} хичээлийн жил</span><span class="chip chip-teal">${icon('flag')} 30 уулзалт · 7 хоногт 1</span></div>
      <div class="row"><a class="btn btn-purple btn-lg" href="#/program">${icon('file')}Клубын хөтөлбөр</a><a class="btn btn-ghost btn-lg" href="#/login?role=student">${icon('user')}Клубт нэгдэх</a></div>
    </div>
  </div>
</section>

<section class="section" id="features" style="padding-top:1rem">
  <div class="container">
    <div class="section-head"><span class="eyebrow">Платформын боломжууд</span><h2>Англиар ярих зоригоо нэг дор хөгжүүл</h2>
      <p class="muted">Энэ бол зүгээр нэг мэдээллийн хуудас биш — сурагч бүр өөрийн хурдаар ярьж, тоглож, ахицаа харах цахим клуб.</p></div>
    <div class="grid grid-3">
      ${features.map(([ic, c, h, p]) => `<div class="card card-hover feature"><div class="icon-badge ${c}">${icon(ic)}</div><h3>${h}</h3><p>${p}</p></div>`).join('')}
    </div>
  </div>
</section>

<section class="section" style="background:#fff">
  <div class="container">
    <div class="section-head"><span class="eyebrow">Хэрхэн ажилладаг вэ?</span><h2>Багшаас сурагч хүртэл — 4 алхам</h2></div>
    <div class="grid grid-4 steps">
      ${[['Багш сэдэв үүсгэнэ', 'Сэдвийн нэр, зорилго, түвшин, хугацаа, оноог тохируулна.'],
          ['AI даалгавар боловсруулна', 'Шинэ үг, асуулт, тоглоом, дүрд тоглох, shadowing дасгалын төсөл гаргана.'],
          ['Багш хянаж нийтэлнэ', 'Материалыг засаж, сурагчийн харагдацаар урьдчилан үзээд нийтэлнэ.'],
          ['Сурагч ярьж, XP цуглуулна', 'Даалгавар гүйцэтгэж, бичлэгээ илгээж, багшаас санал хүсэлт авна.']]
          .map(([h, p], i) => `<div class="step"><div class="step-num">${i + 1}</div><h3>${h}</h3><p class="muted">${p}</p></div>`).join('')}
    </div>
  </div>
</section>

<section class="section" id="program">
  <div class="container">
    <div class="card pad-lg" style="background:linear-gradient(135deg,#fff,#f3edff)">
      <div class="grid grid-2" style="align-items:center">
        <div><span class="eyebrow">Клубын хөтөлбөр · ${esc(Store.PROGRAM.year)}</span><h2>${esc(Store.PROGRAM.title)}</h2>
          <p class="muted">${esc(Store.PROGRAM.goal)}</p>
          <a class="btn btn-purple" href="#/program">${icon('file')}Хөтөлбөрийг бүтнээр унших</a></div>
        <div class="grid grid-2">
          ${[['school', Store.PLAN.className + ' анги', 'Хамрах хүрээ'], ['calendar', UI.fmtDate(Store.sessionDate(1)), 'Эхлэх өдөр'], ['flag', '30 уулзалт', '4 улирал · 7 хоногт 1'], ['user', esc(Store.BRAND.teacherMn), 'Хэрэгжүүлэгч']]
          .map(([ic, v, l]) => `<div class="card stat" style="padding:1rem"><div class="icon-badge ib-gold" style="width:38px;height:38px">${icon(ic)}</div><div><b>${v}</b><div class="stat-lbl">${l}</div></div></div>`).join('')}
        </div>
      </div>
    </div>
    <div class="grid grid-4 mt-3">
      ${Store.PLAN.quarters.map((q, i) => { const cur = Store.currentSession(); const active = cur >= q.from && cur <= q.to; return `<div class="card ${active ? 'q-active' : ''}"><div class="row between mb-1"><b>${esc(q.name)}</b><span class="chip ${active ? 'chip-gold' : 'chip-gray'}">${q.weeks} 7 хоног</span></div>
        <ol class="q-list" start="${q.from}">${Store.PLAN.topics.slice(q.from - 1, q.to).map((p) => `<li class="${p.n === cur ? 'cur' : ''}">${esc(p.en)}</li>`).join('')}</ol></div>`; }).join('')}
    </div>
    <p class="center mt-2"><a href="#/program" class="btn btn-ghost">${icon('calendar')}Сэдэвчилсэн төлөвлөгөөг бүтнээр харах</a></p>
  </div>
</section>

<section class="section" id="topics" style="padding-top:1rem">
  <div class="container">
    <div class="section-head"><span class="eyebrow">Сонирхолтой сэдвүүд</span><h2>Энэ долоо хоногт юу ярих вэ?</h2><p class="muted">Багш Anna Baasansuren-ийн нийтэлсэн сэдвүүд. Нэвтэрч ороод даалгавраа эхлүүлээрэй.</p></div>
    ${topics.length ? `<div class="grid grid-auto">${topics.map(topicCard).join('')}</div>` : '<div class="card empty">Одоогоор нийтлэгдсэн сэдэв алга.</div>'}
  </div>
</section>

<section class="section" style="background:#fff">
  <div class="container">
    <div class="section-head"><span class="eyebrow">Амжилтын тэмдэг</span><h2>Цуглуулах тэмдгүүд</h2></div>
    <div class="grid grid-3">
      ${Store.BADGES.map((b) => `<div class="card badge-tile card-hover"><div class="badge-medal" style="background:${b.bg}">${b.emoji}</div><h4>${esc(b.name)}</h4><p><b>${esc(b.mn)}</b> — ${esc(b.desc)}</p></div>`).join('')}
    </div>
  </div>
</section>

<section class="section">
  <div class="container">
    <div class="welcome" style="text-align:left">
      <div><h2>Бэлэн үү? Let's SPEAK UP! 🎤</h2><p class="mb-0">Сурагч нэвтэрч өнөөдрийн даалгавраа эхлүүл, эсвэл багш шинэ сэдэв үүсгэ.</p></div>
      <div class="row" style="position:relative;z-index:1"><a class="btn btn-gold btn-lg" href="#/login?role=student">${icon('user')}Сурагч нэвтрэх</a><a class="btn btn-glass btn-lg" href="#/login?role=teacher">${icon('lock')}Багш нэвтрэх</a></div>
    </div>
  </div>
</section>`;
    },
  };

  /* ---------------- Club programme ---------------- */
  /** Thematic plan table (Хавсралт 1), grouped by quarter. opts.teacher adds teacher columns/actions. */
  function planTable(opts) {
    opts = opts || {};
    const PL = Store.PLAN, cur = Store.currentSession(), today = Store.dayKey();
    const studs = Store.students().length;
    return PL.quarters.map((q) => `
      <div class="q-head"><span class="chip chip-purple">${esc(q.name)}</span><span class="small muted">${q.weeks} долоо хоног · ${q.from}–${q.to}-р уулзалт</span></div>
      <div class="table-wrap mb-2"><table class="tbl plan"><thead><tr><th style="width:44px">№</th><th style="width:110px">Огноо</th><th>Сэдэв (англи хэлээр)</th><th>Сэдэв (монгол хэлээр)</th><th>${opts.teacher ? 'Платформ дээрх сэдэв' : 'Төлөв'}</th>${opts.teacher ? '<th>Оролцоо</th><th></th>' : ''}</tr></thead><tbody>
      ${PL.topics.slice(q.from - 1, q.to).map((p) => {
        const n = p.n, d = Store.sessionDate(n), dk = Store.dayKey(d);
        const ts = Store.sessionTopics(n);
        const pub = ts.filter((t) => t.status === 'published');
        const state = n === cur ? '<span class="chip chip-gold">Дараагийн уулзалт</span>' : dk < today ? '<span class="chip chip-gray">Болсон</span>' : '<span class="chip chip-teal">Удахгүй</span>';
        const att = Store.attendance(n).length;
        const link = opts.teacher
          ? (ts.length ? ts.map((t) => `<a href="#/t/topic/${t.id}/edit">${esc(t.title)}</a> ${UI.statusChip(t.status)}`).join('<br>') : '<span class="muted small">Үүсгээгүй</span>')
          : (pub.length ? state + ' <span class="chip chip-green">' + icon('check') + ' Даалгавар нийтлэгдсэн</span>' : state);
        return `<tr class="${n === cur ? 'row-now' : ''}"><td><b>${n}</b></td><td class="nowrap small">${opts.teacher ? `<input type="date" data-sdate="${n}" value="${dk}" style="padding:.3rem .4rem;font-size:.82rem;width:135px">` : UI.fmtDate(d)}</td><td><b>${esc(p.en)}</b></td><td>${esc(p.mn)}</td><td>${link}</td>
          ${opts.teacher ? `<td class="nowrap">${att ? `<b>${att}</b>/${studs}` : '<span class="muted">—</span>'}</td><td class="nowrap"><div class="row" style="flex-wrap:nowrap;gap:.3rem">${ts.length ? '' : `<a class="btn btn-purple btn-sm" href="#/t/topic/new?session=${n}">${icon('sparkles')}Сэдэв үүсгэх</a>`}<button class="btn btn-ghost btn-sm" data-att="${n}">${icon('users')}Оролцоо</button></div></td>` : ''}</tr>`;
      }).join('')}</tbody></table></div>`).join('');
  }
  V.planTable = planTable;

  V.program = {
    title: 'Клубын хөтөлбөр',
    render() {
      const P = Store.PROGRAM;
      const sec = (no, title, body, ic) => `<section class="card pad-lg mb-2 prog-sec"><div class="card-title"><div class="icon-badge">${icon(ic)}</div><div><span class="eyebrow" style="margin:0">${no}</span><h2 class="mb-0">${title}</h2></div></div>${body}</section>`;
      return `
<section class="hero" style="padding:3rem 0 4rem"><div class="container" style="display:block">
  <div class="row" style="gap:1rem;flex-wrap:nowrap">${UI.schoolLogo(88, 'on-dark')}<span class="hero-kicker">${esc(P.school)}</span></div>
  <h1 style="font-size:clamp(2rem,5vw,3.2rem);margin-top:1rem">${esc(P.title)}</h1>
  <div class="motto-en" style="font-size:1.1rem">${esc(P.year)} · ${esc(P.club)} · SPEAK UP!</div>
  <div class="row"><a class="btn btn-gold" href="#sched" data-scroll="sched">${icon('calendar')}30 уулзалтын хуваарь</a><button class="btn btn-glass" data-print>${icon('print')}Хэвлэх / PDF</button></div>
</div></section>
<svg class="wave" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60V30C240 0 480 0 720 22s480 30 720 0v38Z" fill="#f4f7ff"/></svg>
<div class="container" style="padding:1.5rem 1.2rem 3rem">
  <div class="grid grid-auto mb-3" style="grid-template-columns:repeat(auto-fill,minmax(200px,1fr))">
    ${[['users', 'Хамрах хүрээ', P.scope + ' (' + Store.PLAN.className + ' анги)', ''], ['calendar', 'Хэрэгжих хугацаа', P.startText, 'ib-teal'], ['repeat', 'Давтамж', P.frequency, 'ib-orange'], ['flag', 'Нийт уулзалт', P.sessions + ' удаа', 'ib-gold'], ['user', 'Хөтөлбөр хэрэгжүүлэгч', P.author, 'ib-green']]
      .map(([ic, l, v, c]) => `<div class="card stat"><div class="icon-badge ${c}">${icon(ic)}</div><div><div class="stat-lbl">${l}</div><b>${esc(v)}</b></div></div>`).join('')}
  </div>
  ${sec('Нэг', 'Хөтөлбөрийн үндэслэл', `<p>${esc(P.rationale)}</p>`, 'file')}
  ${sec('Хоёр', 'Хөтөлбөрийн зорилго', `<p style="font-size:1.1rem;font-weight:700;color:var(--navy)">${esc(P.goal)}</p>`, 'target')}
  ${sec('Гурав', 'Хөтөлбөрийн зорилт', `<div class="grid grid-2">${P.objectives.map(([o, ic, how], i) => `<div class="line-item" style="align-items:flex-start"><span class="step-num" style="width:34px;height:34px;font-size:.95rem;margin:0;flex:none">${i + 1}</span><span class="txt">${esc(o)}<br><span class="small muted" style="font-weight:600">${icon(ic)} Платформ дээр: ${esc(how)}</span></span></div>`).join('')}</div>`, 'list')}
  ${sec('Дөрөв', 'Хамрах хүрээ, зохион байгуулалт', `<ul class="prog-ul"><li><b>Хамрагдах сурагчид:</b> ${esc(P.scope)}</li><li><b>Хэрэгжих хугацаа:</b> ${esc(P.year)}, ${esc(P.startText)}</li><li><b>Давтамж:</b> долоо хоногт нэг удаа, нийт ${P.sessions} уулзалт</li><li><b>Үйл ажиллагааны хэлбэр:</b></li></ul><div class="row">${P.formats.map((f) => `<span class="chip chip-purple" style="font-size:.88rem;padding:.45rem .9rem">${esc(f)}</span>`).join('')}</div>`, 'users')}
  ${sec('Тав', 'Хэрэгжүүлэх арга зүй', `<p>${esc(P.method)}</p>`, 'bulb')}
  ${sec('Зургаа', 'Хүлээгдэж буй үр дүн', P.outcomes.map((o) => `<div class="line-item"><span style="color:var(--green)">${icon('checkCircle')}</span><span class="txt">${esc(o)}</span></div>`).join(''), 'trophy')}
  ${sec('Долоо', 'Үнэлгээ', `<p>${esc(P.assessment)}</p><div class="notice notice-info">${icon('chart')}<span>Платформ дээр багш дараах шалгууруудаар ахицыг ажиглаж, бичгээр болон <b>дуут (аман) санал хүсэлт</b> өгнө: ${Store.RUBRIC.map((r) => esc(r.label)).join(', ')}, мөн сурагчийн <b>өөрийн үнэлгээ</b>. Сурагчдыг хооронд нь эрэмбэлж харьцуулахгүй.</span></div>`, 'award')}
  ${sec('Найм', 'Дүгнэлт', `<p>${esc(P.conclusion)}</p><p class="mt-2" style="text-align:right"><span class="muted">Хөтөлбөр боловсруулсан:</span> <b>${esc(Store.BRAND.teacherMn)}</b></p>`, 'flag')}
  <section class="card pad-lg" id="sched"><div class="card-title"><div class="icon-badge ib-gold">${icon('calendar')}</div><div class="grow"><span class="eyebrow" style="margin:0">Хавсралт 1</span><h2 class="mb-0">Англи хэлний ярианы клубын сэдэвчилсэн төлөвлөгөө</h2>
      <div class="small muted">Анги: <b>${esc(Store.PLAN.className)}</b> · Эхлэх огноо: <b>${UI.fmtDate(Store.sessionDate(1))}</b> · Давтамж: <b>7 хоногт 1 удаа</b>. Уулзалтын огноо төлөвлөгөөт бөгөөд амралт, сургуулийн арга хэмжээнээс шалтгаалан багш өөрчилж болно.</div></div></div>
    ${planTable()}
    <h3 class="mt-2">Төлөвлөгөө хэрэгжүүлэх тайлбар</h3>
    <ol class="prog-ul">${Store.PLAN.notes.map((n) => '<li>' + esc(n) + '</li>').join('')}</ol>
    <div class="sign mt-3"><div>Хөтөлбөр хэрэгжүүлэгч: <b>Англи хэлний багш ${esc(Store.BRAND.teacherMn)}</b></div>
      <div>Хянасан / зөвшөөрсөн: Нийгмийн ажилтан: <span class="sign-line"></span></div>
      <div>Гарын үсэг: <span class="sign-line short"></span> &nbsp; Огноо: <span class="sign-line short"></span></div></div>
  </section>
</div>`;
    },
    mount(el) { el.addEventListener('click', (e) => { if (e.target.closest('[data-print]')) window.print(); }); },
  };

  function topicCard(t) {
    return `<a class="card card-hover topic-card" href="#/s/topic/${t.id}" style="text-decoration:none;color:inherit">
      <div class="topic-cover cv-${t.cover || 0}"><span class="emoji">${t.emoji || '💬'}</span><h3>${esc(t.title)}</h3></div>
      <div class="topic-body"><div class="row"><span class="chip chip-purple">${esc(t.level)}</span><span class="chip chip-gray">${icon('calendar')} ${UI.fmtDate(t.lessonDate)}</span></div>
      <p>${esc(t.description || t.goal)}</p><span class="small muted mt-1">${icon('user')} ${esc(Store.BRAND.teacher)}</span></div></a>`;
  }
  V.topicCard = topicCard;

  /* ---------------- Login ---------------- */
  V.login = {
    title: 'Нэвтрэх',
    render(ctx) {
      const role = ctx.query.role === 'teacher' ? 'teacher' : 'student';
      const B = Store.BRAND;
      return `<div class="login-wrap"><div class="login-card">
        <div class="login-side">
          <div class="row">${UI.schoolLogo(72)}${UI.logoMark(64)}</div>
          <h2 class="mt-2">SPEAK UP!</h2>
          <p class="muted" style="font-weight:700">${esc(B.full)}<br>${esc(B.school)}</p>
          <p style="font-weight:800;color:var(--purple)">“${esc(B.mottoMn)}”</p>
          <div class="notice notice-info mt-2">${icon('shield')}<span>Demo хувилбар: зөвхөн зохиомол (demo) сурагчдын нэр ашигласан. Бодит сурагчдын хувийн мэдээлэл агуулаагүй.</span></div>
        </div>
        <div class="login-main">
          <div class="role-switch" role="tablist">
            <button data-role="student" class="${role === 'student' ? 'active' : ''}">${icon('user')}Сурагч</button>
            <button data-role="teacher" class="${role === 'teacher' ? 'active' : ''}">${icon('lock')}Багш</button>
          </div>
          <div id="loginForm"></div>
        </div></div></div>`;
    },
    mount(el, ctx) {
      let role = ctx.query.role === 'teacher' ? 'teacher' : 'student';
      let cls = (Store.classes()[0] || {}).id, sel = null;
      const next = ctx.query.next;
      const form = el.querySelector('#loginForm');
      function draw() {
        if (role === 'teacher') {
          form.innerHTML = `<h3>Багшийн нэвтрэх хэсэг</h3>
            <div class="field"><label class="lbl">Багш</label><div class="row" style="padding:.6rem;border:1.5px solid var(--line-2);border-radius:12px">${App.teacherAvatar()}<b>${esc(Store.BRAND.teacher)}</b></div></div>
            <div class="field"><label class="lbl" for="pin">ПИН код</label><input id="pin" type="password" inputmode="numeric" maxlength="8" placeholder="••••" autocomplete="current-password"><div class="hint">Demo ПИН: <b>5757</b></div></div>
            <button class="btn btn-purple btn-block btn-lg" data-go>${icon('lock')}Нэвтрэх</button>`;
        } else {
          const list = Store.students(cls);
          form.innerHTML = `<h3>Сурагчийн нэвтрэх хэсэг</h3>
            <div class="field"><label class="lbl" for="cls">Анги</label><select id="cls">${Store.classes().map((c) => `<option value="${c.id}" ${c.id === cls ? 'selected' : ''}>${esc(c.name)} — ${esc(Store.BRAND.teacherName)}</option>`).join('')}</select></div>
            <label class="lbl">Нэрээ сонго</label>
            <div class="student-pick mb-2">${list.slice().sort((a, b) => a.name.localeCompare(b.name)).map((s) => `<button data-st="${s.id}" class="${sel === s.id ? 'sel' : ''}">${UI.avatar(s)}<span>${esc(s.short)}${/\(demo\)/.test(s.name) ? '<br><span class="muted small">demo</span>' : ''}</span></button>`).join('') || '<p class="muted">Багш сурагч бүртгээгүй байна.</p>'}</div>
            <div class="field"><label class="lbl" for="pin">Нууц код</label><input id="pin" type="password" inputmode="numeric" maxlength="8" placeholder="••••"><div class="hint">Кодоо багшаасаа авна. Demo сурагчдын код: <b>1234</b></div></div>
            <button class="btn btn-purple btn-block btn-lg" data-go>${icon('arrowRight')}Клубт нэвтрэх</button>`;
          form.querySelector('#cls').addEventListener('change', (e) => { cls = e.target.value; sel = null; draw(); });
        }
      }
      draw();
      el.querySelectorAll('[data-role]').forEach((b) => b.addEventListener('click', () => {
        role = b.dataset.role; el.querySelectorAll('[data-role]').forEach((x) => x.classList.toggle('active', x === b)); draw();
      }));
      form.addEventListener('click', (e) => {
        const s = e.target.closest('[data-st]');
        if (s) { sel = s.dataset.st; form.querySelectorAll('[data-st]').forEach((x) => x.classList.toggle('sel', x === s)); form.querySelector('#pin').focus(); }
        if (e.target.closest('[data-go]')) submit();
      });
      form.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'pin') submit(); });
      async function submit() {
        const pin = form.querySelector('#pin').value.trim();
        if (role === 'student' && !sel) return UI.toast('Нэрээ сонгоно уу.', 'err');
        if (window.Sync && Sync.active) { // server checks the PIN; the browser never receives PINs
          const btn = form.querySelector('[data-go]'); btn.disabled = true;
          try { await Sync.login(role, role === 'student' ? sel : null, pin); }
          catch (e) { btn.disabled = false; return UI.toast(e.message, 'err'); }
        }
        if (role === 'teacher') {
          if (!(window.Sync && Sync.active)) { if (pin !== Store.teacher().pin) return UI.toast('ПИН код буруу байна.', 'err'); Store.setSession({ role: 'teacher', id: 't-anna' }); }
          UI.toast('Тавтай морил, Anna багш! 👋', 'ok');
          App.go(next && next.startsWith('/t/') ? next : '/t/dashboard');
        } else {
          const st = Store.student(sel);
          if (!(window.Sync && Sync.active)) { if (pin !== st.pin) return UI.toast('Код буруу байна. Дахин оролдоорой.', 'err'); Store.setSession({ role: 'student', id: st.id }); }
          UI.toast('Сайн уу, ' + st.short + '! Let\'s speak up! 🎤', 'ok');
          App.go(next && next.startsWith('/s/') ? next : '/s/home');
        }
      }
    },
  };
})();

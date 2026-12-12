/* =========================================================
   Student views
   ========================================================= */
window.Views = window.Views || {};
(function () {
  const V = window.Views;
  const { esc } = UI;
  const T = () => Store.TASKS;

  /* ---------- shared bits ---------- */
  function levelCard(sid) {
    const xp = Store.xpTotal(sid), lv = Store.levelOf(xp);
    return `<div class="card"><div class="row between"><div class="stat"><div class="icon-badge ib-gold">${icon('star')}</div><div><div class="stat-val">${xp} XP</div><div class="stat-lbl">Түвшин ${lv.n} · ${lv.name}</div></div></div>
      <span class="chip chip-purple">${lv.next ? (lv.next - xp) + ' XP дутуу' : 'Дээд түвшин!'}</span></div>
      <div class="progress gold lg mt-2"><span style="width:${lv.pct}%"></span></div>
      <div class="small muted mt-1">Дараагийн түвшин: ${lv.next ? Store.LEVELS[lv.n].name + ' (' + lv.next + ' XP)' : '—'}</div>
      <div class="mt-2"><b class="small">Миний тэмдгүүд</b><div class="row mt-1" style="gap:.4rem">${Store.BADGES.map((b) => { const g = Store.progress(sid).badges.some((x) => x.id === b.id); return `<span title="${esc(b.name)}${g ? '' : ' (түгжээтэй)'}" style="width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-size:1.2rem;background:${g ? b.bg : 'var(--sky)'};${g ? '' : 'filter:grayscale(1);opacity:.45'}">${b.emoji}</span>`; }).join('')}</div>
      <a class="small mt-1" style="display:inline-block" href="#/s/achievements">Бүх амжилт →</a></div></div>`;
  }

  function weekChart(data, title) {
    const max = Math.max(1, ...data.map((d) => d.value));
    return `<div class="card"><div class="card-title"><div class="icon-badge ib-teal">${icon('chart')}</div><div><h3>${esc(title || 'Долоо хоногийн оролцоо')}</h3><div class="small muted">Сүүлийн 7 хоногт гүйцэтгэсэн үйлдлийн тоо</div></div></div>
      <div class="bars" role="img" aria-label="${esc(data.map((d) => d.label + ': ' + d.value).join(', '))}">${data.map((d) => `<div class="bar-col" title="${d.key}: ${d.value} үйлдэл"><span class="bar-val">${d.value || ''}</span><div class="bar" style="height:${Math.round((d.value / max) * 100)}%"></div></div>`).join('')}</div>
      <div class="bar-x">${data.map((d) => `<span>${d.label}</span>`).join('')}</div>
      <details class="mt-2"><summary class="small muted" style="cursor:pointer">Хүснэгтээр харах</summary><table class="tbl mt-1"><tr><th>Өдөр</th><th>Үйлдэл</th></tr>${data.map((d) => `<tr><td>${d.key}</td><td>${d.value}</td></tr>`).join('')}</table></details></div>`;
  }
  V.weekChart = weekChart;

  /** Main lessons (Pearson English) + specialised textbook (Spark 1) */
  function learningLinks() {
    const L = Store.links(); if (!L.length) return '';
    return `<div class="card mb-3"><div class="card-title"><div class="icon-badge ib-navy">${icon('book')}</div><div><h3 class="mb-0">Миний англи хэлний хичээлүүд</h3><div class="small muted">Клуб нь үндсэн болон төрөлжсөн хичээлээ нэмэлтээр дэмжинэ</div></div></div>
      <div class="grid grid-2">${L.map((l) => `<div class="line-item" style="padding:1rem"><span class="icon-badge ${l.id === 'pearson' ? 'ib-teal' : 'ib-orange'}" style="width:40px;height:40px">${icon(l.url ? 'globe' : 'book')}</span><span class="txt">${esc(l.title)}<br><span class="small muted" style="font-weight:600">${esc(l.sub)}</span></span>
        ${l.url ? `<a class="btn btn-purple btn-sm" href="${esc(l.url)}" target="_blank" rel="noopener">Нэвтрэх ${icon('arrowRight')}</a>` : '<span class="chip chip-gray">Сурах бичиг</span>'}</div>`).join('')}</div></div>`;
  }
  V.learningLinks = learningLinks;

  function topicListCard(t, sid) {
    const p = Store.topicProgress(sid, t);
    const overdue = t.dueDate && t.dueDate < Store.dayKey() && p.pct < 100;
    return `<a class="card card-hover topic-card" href="#/s/topic/${t.id}" style="text-decoration:none;color:inherit">
      <div class="topic-cover cv-${t.cover || 0}"><span class="emoji">${t.emoji || '💬'}</span><h3>${esc(t.title)}</h3></div>
      <div class="topic-body">
        <div class="row"><span class="chip chip-purple">${esc(t.level)}</span>${p.pct === 100 ? '<span class="chip chip-green">' + icon('check') + ' Дууссан</span>' : overdue ? '<span class="chip chip-red">Хугацаа хэтэрсэн</span>' : '<span class="chip chip-gold">' + icon('clock') + ' ' + UI.fmtDate(t.dueDate) + ' хүртэл</span>'}</div>
        <p>${esc(t.description || t.goal)}</p>
        <div><div class="row between small"><b>${p.done}/${p.total} даалгавар</b><b>${p.pct}%</b></div><div class="progress mt-1"><span style="width:${p.pct}%"></span></div></div>
      </div></a>`;
  }

  /* =========================================================
     Home
     ========================================================= */
  V.sHome = {
    title: 'Миний нүүр хуудас',
    render(ctx) {
      const s = ctx.user.person, sid = s.id;
      const topics = Store.visibleTopics(s);
      const today = Store.dayKey();
      // current meeting's topic first, then the nearest open task, then anything unfinished
      const open = topics.filter((t) => Store.topicProgress(sid, t).pct < 100);
      const byDate = open.slice().sort((a, b) => (a.lessonDate || '').localeCompare(b.lessonDate || ''));
      const todayTask = open.find((t) => t.session === Store.currentSession()) || byDate.find((t) => (t.dueDate || '9') >= today) || byDate[0];
      const fb = Store.submissions({ studentId: sid }).filter((x) => x.status !== 'submitted' && x.feedback).slice(0, 2);
      const prog = Store.progress(sid);
      const p = todayTask ? Store.topicProgress(sid, todayTask) : null;
      const nextKind = p ? p.kinds.find((k) => !p.doneKinds.includes(k)) : null;
      return `
      <div class="welcome mb-3">
        <div style="position:relative;z-index:1">
          <span class="chip chip-gold mb-1">${esc(Store.cls(s.classId).name)} · ${esc(Store.BRAND.teacher)}</span>
          <h1 class="mt-1">Hello, ${esc(s.short)}! 👋</h1>
          <p>“${esc(Store.BRAND.mottoMn)}” — Өнөөдөр англиар ярих бас нэг боломж!</p>
          <div class="row"><a class="btn btn-gold" href="#/s/lab">${icon('mic')}Ярианы дасгал эхлүүлэх</a><a class="btn btn-glass" href="#/s/buddy">${icon('bot')}AI Buddy-тэй ярих</a></div>
        </div>
        <div class="wl-art" style="font-size:5.5rem;position:relative;z-index:1">🎤</div>
      </div>
      <div class="grid grid-3 mb-3">
        <div style="grid-column:span 2" class="card">
          <div class="card-title"><div class="icon-badge">${icon('calendar')}</div><div class="grow"><h3>Өнөөдрийн даалгавар</h3><div class="small muted">Багшийн нийтэлсэн хамгийн сүүлийн сэдэв</div></div></div>
          ${todayTask ? `<div class="today">
              <div class="topic-cover cv-${todayTask.cover || 0}" style="width:120px;height:120px;border-radius:18px;justify-content:center;align-items:center"><span style="font-size:3.2rem">${todayTask.emoji || '💬'}</span></div>
              <div><h2 class="mb-1">${esc(todayTask.title)}</h2><p class="muted mb-1">${esc(todayTask.goal)}</p>
              <div class="row small mb-1"><span class="chip chip-purple">${esc(todayTask.level)}</span><span class="chip chip-gold">${icon('clock')} ${UI.fmtDate(todayTask.dueDate)} хүртэл</span>${nextKind ? '<span class="chip chip-teal">Дараагийн алхам: ' + T()[nextKind].label + '</span>' : ''}</div>
              <div class="progress mb-2"><span style="width:${p.pct}%"></span></div>
              <a class="btn btn-purple" href="#/s/topic/${todayTask.id}${nextKind ? '?tab=' + nextKind : ''}">${icon('play')}${p.done ? 'Үргэлжлүүлэх' : 'Эхлүүлэх'}</a></div></div>`
          : `<div class="empty">${icon('checkCircle')}<p>Бүх даалгавраа хийж дууссан байна! Гайхалтай! 🎉<br>Шинэ сэдэв нийтлэгдэхэд энд харагдана.</p></div>`}
        </div>
        ${levelCard(sid)}
      </div>
      ${(() => { const n = Store.currentSession(), pt = Store.planTopic(n), tp = Store.sessionTopics(n).find((x) => x.status === 'published' && x.classIds.includes(s.classId)); return `<div class="card mb-3 row" style="background:linear-gradient(90deg,#fff8de,#fff);flex-wrap:wrap"><div class="icon-badge ib-gold">${icon('calendar')}</div><div class="grow"><span class="small muted">Клубын дараагийн уулзалт · ${n}/30 · ${esc(Store.quarterOf(n).name)} · ${UI.fmtDate(Store.sessionDate(n))}</span><h3 class="mb-0">${esc(pt.en)} <span class="muted" style="font-weight:600;font-size:.95rem">— ${esc(pt.mn)}</span></h3></div>${tp ? `<a class="btn btn-purple btn-sm" href="#/s/topic/${tp.id}">${icon('play')}Бэлтгэх</a>` : '<span class="chip chip-gray">Даалгавар удахгүй нийтлэгдэнэ</span>'}<span class="chip chip-green">${icon('users')} ${Store.attendedCount(sid)} уулзалтад оролцсон</span></div>`; })()}
      <div class="grid grid-4 mb-3">
        ${[['/s/tasks', 'target', 'Ярианы даалгавар', topics.length + ' сэдэв', ''], ['/s/buddy', 'bot', 'AI Speaking Buddy', 'Англиар ярилцах', 'ib-teal'], ['/s/reading', 'book', 'Уншлагын булан', Store.visibleReadings(s).length + ' уншлага', 'ib-navy'], ['/s/works', 'image', 'Бүтээлийн хэсэг', Store.works({ studentId: sid }).length + ' бүтээл', 'ib-orange'], ['/s/achievements', 'trophy', 'Миний амжилт', prog.badges.length + ' тэмдэг', 'ib-gold']]
          .map(([h, ic, l, sub, c]) => `<a class="card card-hover stat" href="#${h}" style="text-decoration:none;color:inherit"><div class="icon-badge ${c}">${icon(ic)}</div><div><b>${l}</b><div class="small muted">${sub}</div></div></a>`).join('')}
      </div>
      ${learningLinks()}
      <div class="grid grid-2">
        ${weekChart(Store.weekly(sid))}
        <div class="card"><div class="card-title"><div class="icon-badge ib-orange">${icon('chat')}</div><h3>Багшийн санал хүсэлт</h3></div>
          ${fb.length ? fb.map((f) => `<div class="notice notice-ok mb-1">${icon('star')}<div><b>${esc((Store.subTarget(f)).title || '')}</b><br>${esc(f.feedback)}</div></div>`).join('') + '<a href="#/s/progress" class="small">Бүгдийг харах →</a>' : '<p class="muted">Багш таны ажлыг хянаад санал хүсэлт бичихэд энд харагдана. Зөвхөн та л харна. 🔒</p>'}
        </div>
      </div>`;
    },
  };

  /* =========================================================
     Tasks list
     ========================================================= */
  V.sTasks = {
    title: 'Ярианы даалгавар',
    render(ctx) {
      const s = ctx.user.person;
      const f = ctx.query.f || 'all';
      let list = Store.visibleTopics(s);
      if (f === 'todo') list = list.filter((t) => Store.topicProgress(s.id, t).pct < 100);
      if (f === 'done') list = list.filter((t) => Store.topicProgress(s.id, t).pct === 100);
      return `<div class="page-head"><div><h1>Ярианы даалгавар</h1><p>${esc(Store.BRAND.teacher)}-ийн ${esc(Store.cls(s.classId).name)}-д нийтэлсэн сэдвүүд</p></div>
        <div class="row">${[['all', 'Бүгд'], ['todo', 'Хийгдэж буй'], ['done', 'Дууссан']].map(([k, l]) => `<a class="chip ${f === k ? 'active' : ''}" href="#/s/tasks?f=${k}">${l}</a>`).join('')}</div></div>
        ${list.length ? `<div class="grid grid-auto">${list.map((t) => topicListCard(t, s.id)).join('')}</div>` : `<div class="card empty">${icon('inbox')}<p>Энд харуулах сэдэв алга.</p></div>`}`;
    },
  };

  /* =========================================================
     Topic player (also used for teacher preview)
     ========================================================= */
  const TABS = [['intro', 'Танилцуулга', 'info'], ['vocab', 'Шинэ үг', 'book'], ['questions', 'Ярианы асуулт', 'chat'], ['game', 'Тоглоом', 'game'], ['pair', 'Хосын ажил', 'users'], ['roleplay', 'Дүрд тоглох', 'theater'], ['shadowing', 'Shadowing', 'headphones'], ['creative', 'Бүтээлч даалгавар', 'bulb'], ['speaking', 'Бичлэг илгээх', 'mic'], ['reflect', 'Өөрийн үнэлгээ', 'smile']];

  function topicHeader(t) {
    const kinds = Object.keys(Store.TASKS).filter((k) => Store.hasSection(t, k));
    const total = kinds.reduce((a, k) => a + Store.topicXP(t, k), 0);
    return `<div class="card mb-2" style="padding:0;overflow:hidden">
      <div class="topic-cover cv-${t.cover || 0}" style="height:auto;padding:1.5rem 1.5rem 1.3rem;display:block">
        <span class="emoji" style="font-size:4rem">${t.emoji || '💬'}</span>
        <div class="row mb-1">${t.session ? `<span class="chip chip-gold">${icon('flag')} ${t.session}-р уулзалт · ${esc(Store.quarterOf(t.session).name)}</span>` : ''}<span class="chip" style="background:rgba(255,255,255,.2);color:#fff">${esc(t.level)}</span><span class="chip" style="background:rgba(255,255,255,.2);color:#fff">${icon('calendar')} ${UI.fmtDate(t.lessonDate)}</span><span class="chip" style="background:rgba(255,255,255,.2);color:#fff">${icon('clock')} Дуусах: ${UI.fmtDate(t.dueDate)}</span><span class="chip chip-gold">${icon('star')} ${total} XP</span></div>
        <h1 style="color:#fff;margin:.3rem 0">${esc(t.title)}</h1>
        <p style="color:#eef1ff;margin:0;max-width:760px">${esc(t.goal)}</p>
      </div>
      <div style="padding:.8rem 1.5rem" class="row small muted"><span>${icon('user')} ${esc(Store.BRAND.teacher)}</span><span>${icon('clock')} ${t.duration || 40} минут</span></div></div>`;
  }

  function doneBtn(done, xp, enabled, label) {
    if (done) return `<div class="notice notice-ok mt-2">${icon('checkCircle')}<span>Дууссан! Энэ даалгаврын оноог авсан. Хүсвэл дахин давтаж болно.</span></div>`;
    return `<button class="btn btn-green mt-2" data-finish ${enabled ? '' : 'disabled'}>${icon('check')}${label || 'Дууссан гэж тэмдэглэх'} · +${xp} XP</button>`;
  }

  function sectionHTML(t, tab, sid, preview, st) {
    const key = 'topic:' + t.id + ':' + tab;
    const done = !preview && Store.isDone(sid, key);
    const xp = Store.topicXP(t, tab);
    const sp = (txt) => `<button class="btn btn-ghost btn-icon btn-sm" data-say="${esc(txt)}" aria-label="Сонсох" title="Сонсох">${icon('volume')}</button>`;
    switch (tab) {
      case 'intro':
        return `<div class="grid grid-2"><div class="card"><div class="card-title"><div class="icon-badge">${icon('sparkles')}</div><h3 class="grow">Сэдвийн танилцуулга</h3>${sp(t.intro)}</div>
            <p style="font-size:1.08rem">${esc(t.intro)}</p>${t.description ? '<p class="muted">' + esc(t.description) + '</p>' : ''}
            ${(t.media || []).filter((m) => m.url).map((m) => '<div class="mt-2"><b class="small">' + esc(m.title || 'Медиа') + '</b><div class="mt-1">' + UI.mediaEmbed(m.url) + '</div></div>').join('')}</div>
          <div class="stack"><div class="card"><div class="card-title"><div class="icon-badge ib-teal">${icon('list')}</div><h3>Сурагчийн заавар</h3></div><p style="white-space:pre-line">${esc(t.instructions)}</p></div>
          <div class="card"><div class="card-title"><div class="icon-badge ib-gold">${icon('target')}</div><h3>Амжилтын шалгуур</h3></div>${(t.criteria || []).map((c) => `<div class="line-item"><span class="kbd-dot" style="background:var(--gold)"></span><span class="txt">${esc(c)}</span></div>`).join('') || '<p class="muted">—</p>'}</div></div></div>`;
      case 'vocab':
        return `<div class="card"><div class="card-title"><div class="icon-badge">${icon('book')}</div><div class="grow"><h3>Шинэ үг, хэллэг</h3><div class="small muted">Карт дээр дарж эргүүлээд утгыг нь хар. 🔊 дарж дуудлагыг сонс. Бүх картыг үзсэний дараа даалгавар дуусна.</div></div><span class="chip chip-purple">${st.seen.size}/${t.vocab.length}</span></div>
          <div class="grid grid-auto">${t.vocab.map((v, i) => `<div class="flash ${st.seen.has(i) ? 'seen' : ''}" data-flip="${i}" tabindex="0" role="button" aria-label="${esc(v.word)} — эргүүлэх"><div class="flash-inner"><div class="flash-face flash-front"><div class="w">${esc(v.word)}</div><div class="small muted mt-1">${esc(v.def || '')}</div><div class="mt-1">${sp(v.word + '. ' + (v.example || ''))}</div></div><div class="flash-face flash-back"><div class="mn">${esc(v.mn)}</div><div class="ex">“${esc(v.example)}”</div></div></div></div>`).join('')}</div>
          ${doneBtn(done, xp, st.seen.size >= t.vocab.length, 'Бүх үгийг судаллаа')}</div>`;
      case 'questions': {
        const ans = (i) => (!preview && Store.answer(sid, 'q:' + t.id + ':' + i)) || '';
        const filled = t.questions.filter((q, i) => ans(i).trim().length > 3).length;
        const need = Math.min(3, t.questions.length);
        return `<div class="grid grid-3"><div class="card" style="grid-column:span 2"><div class="card-title"><div class="icon-badge">${icon('chat')}</div><div class="grow"><h3>Ярианы асуултууд</h3><div class="small muted">Хариултаа англиар товч бичиж бэлдээд, чангаар хэлж дадлага хий. Дор хаяж ${need} асуултад хариулна.</div></div><span class="chip chip-purple">${filled}/${t.questions.length}</span></div>
            ${t.questions.map((q, i) => `<div class="field"><div class="row mb-1"><b class="grow">${i + 1}. ${esc(q)}</b>${sp(q)}<a class="btn btn-ghost btn-sm" href="#/s/lab?topic=${t.id}&q=${i}" title="Speaking Lab-д бичлэг хийх">${icon('mic')}Бичлэг</a></div><textarea data-ans="${i}" rows="2" placeholder="My answer: …">${esc(ans(i))}</textarea></div>`).join('')}
            ${doneBtn(done, xp, filled >= need, 'Бэлтгэл дууслаа')}</div>
          <div class="card"><div class="card-title"><div class="icon-badge ib-gold">${icon('pen')}</div><h3>Өгүүлбэр эхлүүлэх загвар</h3></div><p class="small muted">Дарахад сүүлд сонгосон хариултын талбарт нэмэгдэнэ.</p>
            <div class="stack">${t.starters.map((s) => `<button class="chip chip-gold" style="justify-content:flex-start;padding:.6rem .8rem;font-size:.9rem" data-starter="${esc(s)}">${esc(s)}</button>`).join('')}</div></div></div>`;
      }
      case 'game': {
        const items = t.game.items;
        if (st.qi >= items.length) {
          const pct = Math.round((st.score / items.length) * 100);
          const pass = pct >= 60;
          return `<div class="card center pad-lg"><div style="font-size:4rem">${pass ? '🏆' : '💪'}</div><h2>${st.score}/${items.length} зөв!</h2><p class="muted">${pass ? 'Гайхалтай! Та тоглоомыг амжилттай давлаа.' : 'Бараг боллоо! 60%-аас дээш оноо авбал даалгавар дуусна. Дахин оролдоорой.'}</p>
            <div class="row" style="justify-content:center"><button class="btn btn-ghost" data-replay>${icon('refresh')}Дахин тоглох</button></div>
            ${pass ? doneBtn(done, xp, true, 'Оноогоо авах') : ''}</div>`;
        }
        const it = items[st.qi];
        return `<div class="card" style="max-width:720px;margin:0 auto"><div class="card-title"><div class="icon-badge ib-orange">${icon('game')}</div><div class="grow"><h3>${esc(t.game.title || 'Game')}</h3><div class="small muted">${esc(t.game.instructions)}</div></div><span class="chip chip-orange">${st.qi + 1}/${items.length}</span></div>
          <div class="progress mb-2"><span style="width:${(st.qi / items.length) * 100}%"></span></div>
          <h2 class="mb-2">${esc(it.q)}</h2>
          ${it.options.map((o, i) => `<button class="quiz-opt ${st.picked != null ? (i === it.answer ? 'right' : i === st.picked ? 'wrong' : '') : ''}" data-opt="${i}" ${st.picked != null ? 'disabled' : ''}>${String.fromCharCode(65 + i)}. ${esc(o)}</button>`).join('')}
          ${st.picked != null ? `<div class="row between mt-2"><b style="color:${st.picked === it.answer ? 'var(--green)' : 'var(--red)'}">${st.picked === it.answer ? '✓ Зөв! Great!' : '✗ Зөв хариулт: ' + esc(it.options[it.answer])}</b><button class="btn btn-purple" data-nextq>${st.qi + 1 < items.length ? 'Дараагийн асуулт' : 'Үр дүн харах'}${icon('arrowRight')}</button></div>` : ''}
          <div class="small muted mt-2">Оноо: ${st.score}</div></div>`;
      }
      case 'pair':
        return `<div class="grid grid-3"><div class="card" style="grid-column:span 2"><div class="card-title"><div class="icon-badge ib-green">${icon('users')}</div><div class="grow"><h3>${esc(t.pairWork.title || 'Pair work')}</h3><div class="small muted">${esc(t.pairWork.instructions)}</div></div><button class="btn btn-ghost btn-sm" data-sayall="pair">${icon('play')}Бүгдийг сонсох</button></div>
            ${t.pairWork.lines.map((l) => `<div class="line-item"><span class="avatar" style="background:${l.speaker === 'A' ? 'var(--purple)' : 'var(--teal)'}">${esc(l.speaker)}</span><span class="txt">${esc(l.text)}</span>${sp(l.text)}</div>`).join('')}</div>
          <div class="card"><h3>Хамтрагчтайгаа</h3><div class="field"><label class="lbl" for="partner">Хамтрагчийн нэр</label><input id="partner" type="text" placeholder="Жишээ: Сарнай"></div>
            <label class="check mb-1"><input type="checkbox" id="pc1"> Бид дүрээ сольж хоёр удаа ярилцсан</label>
            <label class="check"><input type="checkbox" id="pc2"> Би өөрийн санааг нэмж өөрчилсөн</label>
            ${doneBtn(done, xp, false, 'Хосын ажил дууслаа')}</div></div>`;
      case 'roleplay':
        return `<div class="grid grid-3"><div class="card" style="grid-column:span 2"><div class="card-title"><div class="icon-badge ib-purple">${icon('theater')}</div><h3>${esc(t.rolePlay.title || 'Role play')}</h3></div>
            <div class="notice notice-info mb-2">${icon('info')}<span>${esc(t.rolePlay.scenario)}</span></div>
            <div class="grid grid-2">${(t.rolePlay.roles || []).map((r, i) => `<label class="card" style="cursor:pointer;border:2px solid ${st.role === i ? 'var(--purple)' : 'var(--line)'}"><input type="radio" name="role" value="${i}" ${st.role === i ? 'checked' : ''} style="accent-color:var(--purple)"> <b>${esc(r.name)}</b><p class="small muted mb-0 mt-1">${esc(r.task)}</p></label>`).join('')}</div>
            <h4 class="mt-2">Хэрэгтэй хэллэгүүд</h4><div class="row">${(t.rolePlay.phrases || []).map((p) => `<button class="chip chip-purple" data-say="${esc(p)}">${icon('volume')} ${esc(p)}</button>`).join('')}</div></div>
          <div class="card"><h3>Шалгах хуудас</h3><label class="check mb-1"><input type="checkbox" id="rc1"> Би дүрээ сонгож бэлдсэн</label><label class="check mb-1"><input type="checkbox" id="rc2"> Бид дүрд тоглох яриагаа хийсэн</label><label class="check"><input type="checkbox" id="rc3"> Би 2+ хэрэгтэй хэллэг ашигласан</label>
            ${doneBtn(done, xp, false, 'Дүрд тоглолт дууслаа')}</div></div>`;
      case 'shadowing': {
        const lines = t.shadowing.lines;
        return `<div class="grid grid-3"><div class="card" style="grid-column:span 2"><div class="card-title"><div class="icon-badge ib-teal">${icon('headphones')}</div><div class="grow"><h3>Shadowing — сонсож дагаж хэлэх</h3><div class="small muted">${esc(t.shadowing.instructions)}</div></div></div>
            ${t.shadowing.mediaUrl ? '<div class="mb-2">' + UI.mediaEmbed(t.shadowing.mediaUrl) + '</div>' : ''}
            <div class="row mb-2"><span class="small muted">Хурд:</span>${[['.7', 'Удаан'], ['.9', 'Хэвийн'], ['1.05', 'Хурдан']].map(([r, l]) => `<button class="chip ${st.rate === r ? 'active' : ''}" data-rate="${r}">${l}</button>`).join('')}</div>
            ${lines.map((l, i) => `<div class="line-item ${st.said.has(i) ? 'done' : ''}"><button class="btn btn-ghost btn-icon btn-sm" data-shadow="${i}" aria-label="Сонсох">${icon('volume')}</button><span class="txt">${esc(l)}</span><button class="btn btn-sm ${st.said.has(i) ? 'btn-green' : 'btn-ghost'}" data-said="${i}">${icon('check')}${st.said.has(i) ? 'Хэлсэн' : 'Би хэлсэн'}</button></div>`).join('')}
            ${doneBtn(done, xp, st.said.size >= lines.length, 'Shadowing дууслаа')}</div>
          <div class="card"><h3>Өөрийгөө шалгах бичлэг</h3><p class="small muted">Бүх өгүүлбэрийг уншаад бичлэг хийж, загвартай харьцуулж сонс. Энэ бичлэг зөвхөн таны төхөөрөмж дээр байна.</p><div id="selfRec"></div></div></div>`;
      }
      case 'creative': {
        const mySubs = preview ? [] : Store.submissions({ studentId: sid, topicId: t.id }).filter((x) => x.kind === 'creative');
        return `<div class="grid grid-2"><div class="card"><div class="card-title"><div class="icon-badge ib-orange">${icon('bulb')}</div><h3>${esc(t.creative.title || 'Creative task')}</h3></div>
            <p>${esc(t.creative.instructions)}</p>
            <div class="field"><label class="lbl" for="ctext">Миний бүтээл (англиар)</label><textarea id="ctext" rows="6" placeholder="Write here…">${esc((!preview && Store.answer(sid, 'c:' + t.id)) || '')}</textarea><div class="hint" id="wc"></div></div>
            ${mySubs.length ? '<div class="notice notice-ok">' + icon('checkCircle') + '<span>Та ' + mySubs.length + ' удаа илгээсэн. Төлөв: ' + UI.statusChip(mySubs[0].status) + '</span></div>' : ''}</div>
          <div class="card"><h3>Бичлэг (заавал биш)</h3><p class="small muted">Бүтээлээ чангаар уншиж бичлэг хийвэл багш сонсох боломжтой.</p><div id="cRec"></div>
            <label class="check mt-2"><input type="checkbox" id="cConsent"> Миний бичлэг болон бүтээлийг зөвхөн багш Anna Baasansuren үзнэ гэдгийг ойлгосон.</label>
            <button class="btn btn-purple mt-2" data-csubmit>${icon('send')}Багшид илгээх · +${xp} XP</button></div></div>`;
      }
      case 'speaking': {
        const mySubs = preview ? [] : Store.submissions({ studentId: sid, topicId: t.id }).filter((x) => x.kind === 'speaking');
        return `<div class="grid grid-2"><div class="card center pad-lg"><div class="icon-badge ib-orange" style="margin:0 auto;width:80px;height:80px;border-radius:50%">${icon('mic', 'icon-lg')}</div>
            <h2 class="mt-2">Speaking Lab</h2><p class="muted">Асуултаа сонгож, бэлтгээд, микрофоноор бичлэг хийж багшдаа илгээ.</p>
            <a class="btn btn-gold btn-lg" href="#/s/lab?topic=${t.id}">${icon('mic')}Бичлэг хийх · +${xp} XP</a></div>
          <div class="card"><h3>Миний илгээсэн бичлэгүүд</h3>${mySubs.length ? mySubs.map(subRow).join('') : '<p class="muted">Одоогоор илгээгээгүй байна.</p>'}</div></div>`;
      }
      case 'reflect': {
        const prev = preview ? null : Store.selfAssess(sid, t.id);
        if (!st.levels) st.levels = prev && prev.levels ? prev.levels.slice() : [];
        const all = t.criteria.every((c, i) => st.levels[i] != null);
        return `<div class="grid grid-3"><div class="card" style="grid-column:span 2"><div class="card-title"><div class="icon-badge ib-teal">${icon('smile')}</div><div class="grow"><h3>Өөрийгөө үнэлэх</h3><div class="small muted">Амжилтын шалгуур бүрээр өөрийгөө үнэнчээр үнэл. Энэ бол шалгалт биш — зөвхөн чи болон багш харна. 🔒</div></div></div>
            ${t.criteria.map((c, i) => `<div class="self-row"><b>${esc(c)}</b><div class="row" style="gap:.35rem">${Store.SELF_LEVELS.map(([em, l], lv) => `<button class="self-btn ${st.levels[i] === lv ? 'on' : ''}" data-self="${i}" data-lv="${lv}" title="${esc(l)}">${em}<span>${esc(l)}</span></button>`).join('')}</div></div>`).join('')}
            <div class="grid grid-2 mt-2"><div class="field"><label class="lbl" for="rLearn">💡 Өнөөдөр би юу сурсан бэ? (англиар эсвэл монголоор)</label><textarea id="rLearn" rows="3" placeholder="Today I learned…">${esc((prev && prev.learned) || '')}</textarea></div>
              <div class="field"><label class="lbl" for="rHard">🧩 Юу хэцүү байсан бэ? Дараа юуг сайжруулах вэ?</label><textarea id="rHard" rows="3" placeholder="Next time I will…">${esc((prev && prev.difficult) || '')}</textarea></div></div>
            ${prev ? `<div class="notice notice-ok mb-1">${icon('checkCircle')}<span>Сүүлд ${UI.fmtDate(prev.at)}-нд хадгалсан. Шинэчилж болно.</span></div>` : ''}
            <button class="btn btn-green" data-savereflect ${all ? '' : 'disabled'}>${icon('save')}Өөрийн үнэлгээг хадгалах${done ? '' : ' · +' + xp + ' XP'}</button></div>
          <div class="card"><h3>Яагаад өөрийгөө үнэлэх вэ?</h3><p class="small muted">Клубын хөтөлбөрийн дагуу сурагч бүрийн ахицыг <b>өөрийн үнэлгээ</b>, оролцоо, ярианы чадварт тулгуурлан ажиглана. Бусадтай харьцуулахгүй — өчигдрийн өөрөөсөө илүү байх нь л чухал! 🌱</p></div></div>`;
      }
    }
    return '';
  }

  function subRow(x) {
    const t = Store.subTarget(x);
    return `<div class="line-item" style="align-items:flex-start;flex-direction:column;gap:.4rem"><div class="row" style="width:100%"><b class="grow">${esc(t.title || '')} · ${esc(x.question || T()[x.kind]?.label || x.kind)}</b>${UI.statusChip(x.status)}</div>
      <span class="small muted">${UI.fmtDate(x.createdAt, true)}${x.duration ? ' · ' + UI.fmtTime(x.duration) : ''}</span>
      ${x.audioId ? `<button class="btn btn-ghost btn-sm" data-play="${x.audioId}">${icon('play')}Бичлэг сонсох</button>` : ''}
      ${x.feedback && x.status !== 'submitted' ? `<div class="notice notice-ok" style="width:100%">${icon('chat')}<span><b>Багшийн санал:</b> ${esc(x.feedback)}${x.bonusXP ? ' <span class="chip chip-gold">+' + x.bonusXP + ' XP</span>' : ''}</span></div>` : ''}
      ${x.feedbackAudioId && x.status !== 'submitted' ? `<button class="btn btn-purple btn-sm" data-play="${x.feedbackAudioId}">${icon('volume')}Багшийн дуут санал хүсэлт сонсох</button>` : ''}
      ${x.rubric && x.status !== 'submitted' && Object.values(x.rubric).some(Boolean) ? `<div class="row small">${Store.RUBRIC.filter((r) => x.rubric[r.id]).map((r) => `<span class="chip chip-teal">${esc(r.label)}: ${Store.RUBRIC_LEVELS[x.rubric[r.id]]}</span>`).join('')}</div>` : ''}</div>`;
  }
  V.subRow = subRow;

  async function playAudio(id) {
    try {
      const b = await AudioDB.get(id);
      if (!b) return UI.toast('Бичлэг энэ төхөөрөмж дээр олдсонгүй (demo хадгалалт).', 'err');
      const a = new Audio(URL.createObjectURL(b)); a.play();
    } catch (e) { UI.toast('Бичлэг тоглуулах боломжгүй.', 'err'); }
  }
  V.playAudio = playAudio;

  function topicPlayer(el, t, opts) {
    const preview = !!opts.preview, sid = opts.sid;
    const tabs = TABS.filter(([k]) => k === 'intro' || Store.hasSection(t, k));
    let tab = tabs.some(([k]) => k === opts.tab) ? opts.tab : 'intro';
    const st = { seen: new Set(), qi: 0, score: 0, picked: null, role: null, said: new Set(), rate: '.9', lastAns: null, levels: null };
    let rec = null;
    const host = el.querySelector('#player');

    function draw() {
      if (rec) { rec.destroy(); rec = null; }
      host.innerHTML = `<div class="tabs" role="tablist">${tabs.map(([k, l, ic]) => {
        const d = !preview && k !== 'intro' && Store.isDone(sid, 'topic:' + t.id + ':' + k);
        return `<button class="tab ${k === tab ? 'active' : ''}" data-tab="${k}" role="tab" aria-selected="${k === tab}">${d ? '<span class="done-dot">' + icon('check') + '</span>' : icon(ic)}${l}</button>`;
      }).join('')}</div><div id="sect">${sectionHTML(t, tab, sid, preview, st)}</div>`;
      const sr = host.querySelector('#selfRec'); if (sr) rec = UI.recorder(sr, { maxSec: 90 });
      const cr = host.querySelector('#cRec'); if (cr) rec = UI.recorder(cr, { maxSec: 180 });
      const ct = host.querySelector('#ctext');
      if (ct) { const wc = () => (host.querySelector('#wc').textContent = ct.value.trim().split(/\s+/).filter(Boolean).length + ' үг'); wc(); ct.addEventListener('input', () => { wc(); if (!preview) Store.saveAnswer(sid, 'c:' + t.id, ct.value); }); }
      host.querySelectorAll('[data-ans]').forEach((ta) => {
        ta.addEventListener('focus', () => (st.lastAns = ta));
        ta.addEventListener('input', () => { if (preview) return; Store.saveAnswer(sid, 'q:' + t.id + ':' + ta.dataset.ans, ta.value); refreshDoneState(); });
      });
      // checkbox-gated completion (pair / roleplay)
      const boxes = host.querySelectorAll('#pc1,#pc2,#rc1,#rc2,#rc3');
      boxes.forEach((b) => b.addEventListener('change', () => { const fb = host.querySelector('[data-finish]'); if (fb) fb.disabled = !Array.from(boxes).every((x) => x.checked); }));
      host.querySelectorAll('input[name=role]').forEach((r) => r.addEventListener('change', () => { st.role = +r.value; draw(); }));
    }
    function refreshDoneState() {
      const filled = Array.from(host.querySelectorAll('[data-ans]')).filter((x) => x.value.trim().length > 3).length;
      const fb = host.querySelector('[data-finish]'); if (fb) fb.disabled = filled < Math.min(3, t.questions.length);
      const chip = host.querySelector('.card-title .chip-purple'); if (chip) chip.textContent = filled + '/' + t.questions.length;
    }

    function finish() {
      if (preview) return UI.toast('Урьдчилан харах горим — сурагч энд оноо авна.', '');
      const res = Store.complete(sid, 'topic:' + t.id + ':' + tab, Store.topicXP(t, tab), T()[tab].label + ' — ' + t.title);
      UI.reward(res, T()[tab].label);
      draw();
    }

    async function creativeSubmit() {
      if (preview) return UI.toast('Урьдчилан харах горим — илгээх үйлдэл сурагчид идэвхтэй.', '');
      const text = host.querySelector('#ctext').value.trim();
      if (text.split(/\s+/).filter(Boolean).length < 5 && !(rec && rec.blob)) return UI.toast('Дор хаяж 5 үгтэй бүтээл бичих эсвэл бичлэг хийнэ үү.', 'err');
      if (!host.querySelector('#cConsent').checked) return UI.toast('Илгээхийн өмнө зөвшөөрлийн хэсгийг тэмдэглэнэ үү.', 'err');
      const sub = { studentId: sid, topicId: t.id, clipId: null, kind: 'creative', question: t.creative.title, text, audioId: null, duration: rec && rec.blob ? rec.duration : 0, consent: true };
      const s = Store.addSubmission(sub);
      if (rec && rec.blob) { try { await AudioDB.put(s.id, rec.blob); s.audioId = s.id; Store.save(); } catch (e) { UI.toast('Бичлэг хадгалахад алдаа гарлаа.', 'err'); } }
      const res = Store.complete(sid, 'topic:' + t.id + ':creative', Store.topicXP(t, 'creative'), 'Бүтээлч даалгавар — ' + t.title);
      UI.toast('Багшид амжилттай илгээлээ! 📨', 'ok');
      UI.reward(res, 'Бүтээлч даалгавар');
      draw();
    }

    host.addEventListener('click', (e) => {
      const g = (s) => e.target.closest(s);
      let b;
      if ((b = g('[data-tab]'))) { tab = b.dataset.tab; draw(); return; }
      if ((b = g('[data-say]'))) { e.stopPropagation(); UI.speak(b.dataset.say); return; }
      if ((b = g('[data-flip]'))) { const i = +b.dataset.flip; b.classList.toggle('flipped'); if (!st.seen.has(i)) { st.seen.add(i); b.classList.add('seen'); const c = host.querySelector('.card-title .chip-purple'); if (c) c.textContent = st.seen.size + '/' + t.vocab.length; const fb = host.querySelector('[data-finish]'); if (fb) fb.disabled = st.seen.size < t.vocab.length; } return; }
      if ((b = g('[data-starter]'))) { const ta = st.lastAns || host.querySelector('[data-ans]'); if (ta) { ta.value = (ta.value ? ta.value.trimEnd() + ' ' : '') + b.dataset.starter.replace(/…/g, '').trim() + ' '; ta.focus(); ta.dispatchEvent(new Event('input')); } return; }
      if ((b = g('[data-opt]'))) { const i = +b.dataset.opt; st.picked = i; if (i === t.game.items[st.qi].answer) st.score++; draw(); return; }
      if (g('[data-nextq]')) { st.qi++; st.picked = null; draw(); return; }
      if (g('[data-replay]')) { st.qi = 0; st.score = 0; st.picked = null; draw(); return; }
      if ((b = g('[data-rate]'))) { st.rate = b.dataset.rate; draw(); return; }
      if ((b = g('[data-shadow]'))) { UI.speak(t.shadowing.lines[+b.dataset.shadow], +st.rate); return; }
      if ((b = g('[data-said]'))) { const i = +b.dataset.said; st.said.has(i) ? st.said.delete(i) : st.said.add(i); draw(); return; }
      if ((b = g('[data-sayall]'))) { UI.speak(t.pairWork.lines.map((l) => l.text).join(' ... ')); return; }
      if ((b = g('[data-play]'))) { playAudio(b.dataset.play); return; }
      if ((b = g('[data-self]'))) { st.levels[+b.dataset.self] = +b.dataset.lv; draw(); return; }
      if (g('[data-savereflect]')) {
        if (preview) return UI.toast('Урьдчилан харах горим — сурагч энд өөрийгөө үнэлнэ.', '');
        Store.saveSelfAssess(sid, t.id, { levels: st.levels.slice(), learned: host.querySelector('#rLearn').value.trim(), difficult: host.querySelector('#rHard').value.trim() });
        const res = Store.complete(sid, 'topic:' + t.id + ':reflect', Store.topicXP(t, 'reflect'), 'Өөрийн үнэлгээ — ' + t.title);
        UI.toast('Өөрийн үнэлгээг хадгаллаа. Баярлалаа! 🌱', 'ok'); UI.reward(res, 'Өөрийн үнэлгээ'); draw(); return;
      }
      if (g('[data-finish]')) { finish(); return; }
      if (g('[data-csubmit]')) { creativeSubmit(); return; }
    });
    host.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-flip]')) { e.preventDefault(); e.target.click(); } });
    draw();
    return () => { if (rec) rec.destroy(); };
  }
  V.topicPlayer = topicPlayer;
  V.topicHeader = topicHeader;

  V.sTopic = {
    title: (ctx) => { const t = Store.topic(ctx.params.id); return t ? t.title : 'Сэдэв'; },
    render(ctx) {
      const t = Store.topic(ctx.params.id), s = ctx.user.person;
      if (!t || !Store.visibleTopics(s).some((x) => x.id === t.id)) return `<div class="card empty">${icon('lock')}<h3>Энэ сэдэв танд нээгдээгүй байна</h3><p>Зөвхөн багшийн таны ангид нийтэлсэн сэдвүүд харагдана.</p><a class="btn" href="#/s/tasks">Даалгаврууд руу буцах</a></div>`;
      return `<a href="#/s/tasks" class="small">${icon('left')} Бүх даалгавар</a><div class="mt-1">${topicHeader(t)}</div><div id="player"></div>`;
    },
    mount(el, ctx) {
      const t = Store.topic(ctx.params.id);
      if (!t || !el.querySelector('#player')) return;
      return topicPlayer(el, t, { sid: ctx.user.id, tab: ctx.query.tab });
    },
  };

  /* =========================================================
     Speaking Lab
     ========================================================= */
  V.sLab = {
    title: 'Speaking Lab',
    render(ctx) {
      const s = ctx.user.person;
      const topics = Store.visibleTopics(s).filter((t) => t.questions.length);
      const mine = Store.submissions({ studentId: s.id }).filter((x) => x.kind === 'speaking');
      return `<div class="page-head"><div><h1>Speaking Lab 🎙️</h1><p>Сэдвээ сонго → бэлтгэ → бичлэг хий → сонс → багшдаа илгээ</p></div></div>
      ${topics.length ? `<div class="grid grid-3">
        <div class="card" style="grid-column:span 2">
          <div class="grid grid-2">
            <div class="field"><label class="lbl" for="labTopic">1. Сэдэв сонгох</label><select id="labTopic">${topics.map((t) => `<option value="${t.id}">${esc(t.emoji || '')} ${esc(t.title)}</option>`).join('')}</select></div>
            <div class="field"><label class="lbl" for="labQ">2. Асуулт сонгох</label><select id="labQ"></select></div>
          </div>
          <div class="notice notice-info mb-2" id="labQText"></div>
          <div class="field"><label class="lbl" for="labNotes">3. Өгүүлбэрээ бэлтгэх (тэмдэглэл)</label><textarea id="labNotes" rows="4" placeholder="Write 3–5 sentences you want to say…"></textarea>
            <div class="row mt-1" id="labStarters"></div></div>
          <label class="lbl">4. Бичлэг хийх</label>
          <div id="labRec"></div>
          <div class="card mt-2" style="background:var(--bg)">
            <label class="lbl">5. Илгээх</label>
            <label class="check mb-2"><input type="checkbox" id="labConsent"><span>Би энэ бичлэгийг багш <b>Anna Baasansuren</b>-д илгээхийг зөвшөөрч байна. Бичлэгийг зөвхөн багш сонсох ба бусад сурагч харахгүй.</span></label>
            <button class="btn btn-gold btn-lg" id="labSend" disabled>${icon('send')}Даалгавар илгээх</button>
            <div class="hint">${icon('shield')} Demo хувилбарт бичлэг энэ төхөөрөмжийн хөтөч дотор (IndexedDB) хадгалагдана; интернэтэд илгээгдэхгүй.</div>
          </div>
        </div>
        <div class="stack">
          <div class="card"><div class="card-title"><div class="icon-badge ib-teal">${icon('bulb')}</div><h3>Зөвлөгөө</h3></div>
            <div class="line-item">🗣️ <span class="txt small">Чанга, тод, удаанаар ярь.</span></div><div class="line-item">⏱️ <span class="txt small">30–90 секунд ярихыг зорь.</span></div>
            <div class="line-item">💡 <span class="txt small">"because"-аар шалтгаанаа хэл.</span></div><div class="line-item">🔁 <span class="txt small">Сонсоод, сэтгэлд хүрэхгүй бол дахин бич.</span></div></div>
          <div class="card"><h3>Миний бичлэгүүд</h3><div id="labMine">${mine.length ? mine.slice(0, 6).map(subRow).join('') : '<p class="muted">Одоогоор бичлэг илгээгээгүй байна.</p>'}</div></div>
        </div></div>` : `<div class="card empty">${icon('inbox')}<p>Бичлэг хийх сэдэв одоогоор нийтлэгдээгүй байна.</p></div>`}`;
    },
    mount(el, ctx) {
      const sel = el.querySelector('#labTopic'); if (!sel) return;
      const sid = ctx.user.id;
      const qSel = el.querySelector('#labQ'), send = el.querySelector('#labSend'), consent = el.querySelector('#labConsent');
      if (ctx.query.topic && Array.from(sel.options).some((o) => o.value === ctx.query.topic)) sel.value = ctx.query.topic;
      const topic = () => Store.topic(sel.value);
      function fillQ(qi) {
        const t = topic();
        qSel.innerHTML = t.questions.map((q, i) => `<option value="${i}">${i + 1}. ${esc(q)}</option>`).join('');
        if (qi != null && t.questions[qi]) qSel.value = qi;
        el.querySelector('#labStarters').innerHTML = t.starters.map((s) => `<button class="chip chip-gold" data-st="${esc(s)}">${esc(s)}</button>`).join('');
        showQ();
      }
      function showQ() {
        const t = topic(), q = t.questions[+qSel.value];
        el.querySelector('#labQText').innerHTML = icon('chat') + `<span class="grow"><b>${esc(q)}</b></span><button class="btn btn-ghost btn-sm" data-sayq>${icon('volume')}Сонсох</button>`;
        el.querySelector('#labNotes').value = Store.answer(sid, 'q:' + t.id + ':' + qSel.value) || '';
      }
      fillQ(ctx.query.q != null ? +ctx.query.q : null);
      sel.addEventListener('change', () => fillQ());
      qSel.addEventListener('change', showQ);
      el.querySelector('#labNotes').addEventListener('input', (e) => Store.saveAnswer(sid, 'q:' + topic().id + ':' + qSel.value, e.target.value));
      const upd = () => (send.disabled = !(rec.blob && consent.checked));
      const rec = UI.recorder(el.querySelector('#labRec'), { maxSec: 120, onChange: upd });
      consent.addEventListener('change', upd);
      el.addEventListener('click', (e) => {
        const st = e.target.closest('[data-st]');
        if (st) { const n = el.querySelector('#labNotes'); n.value = (n.value ? n.value.trimEnd() + ' ' : '') + st.dataset.st.replace(/…/g, '').trim() + ' '; n.focus(); n.dispatchEvent(new Event('input')); }
        if (e.target.closest('[data-sayq]')) UI.speak(topic().questions[+qSel.value]);
        const p = e.target.closest('[data-play]'); if (p) playAudio(p.dataset.play);
      });
      send.addEventListener('click', async () => {
        if (!rec.blob) return UI.toast('Эхлээд бичлэг хийнэ үү.', 'err');
        if (!consent.checked) return UI.toast('Зөвшөөрлийн хэсгийг тэмдэглэнэ үү.', 'err');
        send.disabled = true;
        const t = topic();
        const s = Store.addSubmission({ studentId: sid, topicId: t.id, clipId: null, kind: 'speaking', question: t.questions[+qSel.value], text: el.querySelector('#labNotes').value.trim(), audioId: null, duration: rec.duration, consent: true });
        try { await AudioDB.put(s.id, rec.blob); s.audioId = s.id; Store.save(); }
        catch (e) { UI.toast('Бичлэг хадгалахад алдаа гарлаа: ' + e.message, 'err'); }
        const res = Store.complete(sid, 'topic:' + t.id + ':speaking', Store.topicXP(t, 'speaking'), 'Ярианы бичлэг — ' + t.title);
        UI.toast('Бичлэгээ багшдаа амжилттай илгээлээ! 📨', 'ok');
        UI.reward(res, 'Ярианы бичлэг');
        rec.reset(); consent.checked = false;
        el.querySelector('#labMine').innerHTML = Store.submissions({ studentId: sid }).filter((x) => x.kind === 'speaking').slice(0, 6).map(subRow).join('');
      });
      return () => rec.destroy();
    },
  };

  /* =========================================================
     AI Speaking Buddy
     ========================================================= */
  V.sBuddy = {
    title: 'AI Speaking Buddy',
    render(ctx) {
      const s = ctx.user.person;
      const topics = Store.visibleTopics(s);
      return `<div class="page-head"><div><h1>AI Speaking Buddy 🤖</h1><p>Англиар чөлөөтэй ярилц. Алдаа гаргахаас бүү ай — Buddy зөөлөн засаж, урамшуулна!</p></div><div id="aiStatus"></div></div>
      <div class="grid grid-3">
        <div class="card chat" style="grid-column:span 2">
          <div class="row" style="padding:.8rem 1rem;border-bottom:1px solid var(--line)"><div class="bot-av avatar" style="background:var(--grad-teal)">${icon('bot')}</div><div class="grow"><b>Buddy</b><div class="small muted">Your friendly English partner</div></div>
            <select id="bTopic" style="width:auto;max-width:220px"><option value="">Ерөнхий яриа</option>${topics.map((t) => `<option value="${t.id}">${esc(t.title)}</option>`).join('')}</select>
            <button class="btn btn-ghost btn-icon" id="bVoice" title="Buddy-ийн хариуг чангаар унших" aria-pressed="false">${icon('volume')}</button></div>
          <div class="chat-log" id="bLog" aria-live="polite"></div>
          <form class="chat-input" id="bForm"><button type="button" class="btn btn-ghost btn-icon" id="bMic" title="Дуугаар бичих (Chrome/Edge)">${icon('mic')}</button><input id="bIn" type="text" autocomplete="off" placeholder="Type in English… (e.g. My favourite hobby is …)" aria-label="Мессеж"><button class="btn btn-purple" type="submit">${icon('send')}<span class="hide-sm">Илгээх</span></button></form>
        </div>
        <div class="stack">
          <div class="card"><div class="card-title"><div class="icon-badge ib-gold">${icon('star')}</div><h3>Buddy юу хийдэг вэ?</h3></div>
            <div class="line-item small">❓ Энгийн асуулт асууна</div><div class="line-item small">🔁 Таны хариултад тохирсон дараагийн асуулт тавина</div>
            <div class="line-item small">✏️ Өгүүлбэрийг зөөлөн засна</div><div class="line-item small">📚 Шинэ үг санал болгоно</div><div class="line-item small">🌟 Урамшуулна</div></div>
          <div class="card"><h3>Хэлж үзээрэй</h3><div class="stack" id="bIdeas"></div></div>
          <div class="notice notice-info">${icon('shield')}<span class="small">Хувийн мэдээлэл (утас, хаяг, нууц үг) бүү бич. Ярилцлага хадгалагдахгүй.</span></div>
        </div></div>`;
    },
    mount(el, ctx) {
      const s = ctx.user.person, sid = s.id;
      const log = el.querySelector('#bLog'), inp = el.querySelector('#bIn'), tSel = el.querySelector('#bTopic');
      let voice = false, engine, history = [], live = false, busy = false;
      AI.status().then((st) => {
        live = st.connected;
        el.querySelector('#aiStatus').innerHTML = live
          ? `<span class="chip chip-green">${icon('sparkles')} Claude AI холбогдсон</span>`
          : `<span class="chip chip-orange" title="Бодит AI холбогдоогүй үед дүрэмд суурилсан загварчилсан хариулт өгнө">${icon('info')} Demo горим — загварчилсан хариулт</span>`;
        start();
      });
      function topic() { return tSel.value ? Store.topic(tSel.value) : null; }
      function ideas() {
        const t = topic();
        el.querySelector('#bIdeas').innerHTML = (t ? t.starters : ['My name is …', 'I like … because …', 'Yesterday I …']).slice(0, 4).map((x) => `<button class="chip chip-purple" style="justify-content:flex-start;padding:.5rem .8rem" data-idea="${esc(x)}">${esc(x)}</button>`).join('');
      }
      function add(role, data) {
        const d = document.createElement('div');
        d.className = 'msg ' + (role === 'me' ? 'me' : 'bot');
        if (role === 'me') d.innerHTML = `<div class="bubble">${esc(data)}</div>`;
        else {
          d.innerHTML = `<span class="bot-av">${icon('bot')}</span><div class="bubble">${esc(data.reply).replace(/\n/g, '<br>')}
            ${data.correction ? `<div class="fix"><b>✏️ Илүү зөв хэлбэл:</b><br><del>${esc(data.correction.original)}</del><br><ins>${esc(data.correction.improved)}</ins>${data.correction.note ? '<div class="small muted mt-1">' + esc(data.correction.note) + '</div>' : ''}</div>` : ''}
            ${data.newWord ? `<div class="newword"><b>📚 Шинэ үг:</b> <b>${esc(data.newWord.word)}</b> — ${esc(data.newWord.meaning)} <button class="btn btn-ghost btn-icon btn-sm" data-say="${esc(data.newWord.word)}" aria-label="Сонсох">${icon('volume')}</button></div>` : ''}
            ${data.source === 'demo' ? '<div class="small muted mt-1" style="font-size:.72rem">demo хариулт</div>' : ''}</div>`;
          if (voice) UI.speak(data.reply);
        }
        log.appendChild(d); log.scrollTop = log.scrollHeight;
      }
      function typing(on) {
        let t = log.querySelector('.typing-row');
        if (on && !t) { t = document.createElement('div'); t.className = 'msg bot typing-row'; t.innerHTML = `<span class="bot-av">${icon('bot')}</span><div class="bubble typing"><span></span><span></span><span></span></div>`; log.appendChild(t); log.scrollTop = log.scrollHeight; }
        if (!on && t) t.remove();
      }
      async function start() {
        log.innerHTML = ''; history = []; ideas();
        engine = AI.createDemoBuddy(topic(), s.short);
        if (live) {
          typing(true);
          try { const r = await AI.buddyReply({ topic: topicCtx(), studentName: s.short, history: [], message: null }); typing(false); add('bot', r); history.push({ role: 'assistant', content: r.reply }); return; }
          catch (e) { typing(false); live = false; UI.toast('AI холболт амжилтгүй — demo горимд шилжлээ.', 'err'); el.querySelector('#aiStatus').innerHTML = `<span class="chip chip-orange">${icon('info')} Demo горим — загварчилсан хариулт</span>`; }
        }
        const g = engine.greet(); g.source = 'demo'; add('bot', g);
      }
      function topicCtx() { const t = topic(); return t ? { title: t.title, level: t.level, questions: t.questions, vocab: t.vocab.map((v) => v.word) } : null; }
      async function send(text) {
        if (!text.trim() || busy) return;
        busy = true; add('me', text); inp.value = '';
        typing(true);
        let r = null;
        if (live) {
          try { r = await AI.buddyReply({ topic: topicCtx(), studentName: s.short, history: history.slice(-12), message: text }); }
          catch (e) { live = false; UI.toast('AI холболт тасарлаа — demo горимд шилжлээ.', 'err'); el.querySelector('#aiStatus').innerHTML = `<span class="chip chip-orange">${icon('info')} Demo горим — загварчилсан хариулт</span>`; }
        }
        if (!r) { await new Promise((ok) => setTimeout(ok, 700 + Math.random() * 500)); r = engine.respond(text); r.source = 'demo'; }
        typing(false); add('bot', r);
        history.push({ role: 'user', content: text }, { role: 'assistant', content: r.reply });
        if (!/[Ѐ-ӿ]/.test(text)) { const res = Store.buddyTick(sid); if (res.awarded || (res.badges && res.badges.length)) UI.reward(res, 'AI Buddy-тэй ярилцсан'); }
        busy = false;
      }
      el.querySelector('#bForm').addEventListener('submit', (e) => { e.preventDefault(); send(inp.value); });
      tSel.addEventListener('change', start);
      el.addEventListener('click', (e) => {
        const i = e.target.closest('[data-idea]'); if (i) { inp.value = i.dataset.idea.replace(/…/g, '').trim() + ' '; inp.focus(); }
        const sy = e.target.closest('[data-say]'); if (sy) UI.speak(sy.dataset.say);
      });
      const vb = el.querySelector('#bVoice');
      vb.addEventListener('click', () => { voice = !voice; vb.setAttribute('aria-pressed', voice); vb.classList.toggle('btn-purple', voice); vb.classList.toggle('btn-ghost', !voice); UI.toast(voice ? 'Buddy хариугаа чангаар уншина 🔊' : 'Дуут уншлага унтарлаа'); });
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      const mb = el.querySelector('#bMic');
      let recog = null;
      mb.addEventListener('click', () => {
        if (!SR) return UI.toast('Энэ хөтөч дуу → текст хөрвүүлэлт дэмжихгүй. Chrome эсвэл Edge ашиглана уу.', 'err');
        if (recog) { recog.stop(); return; }
        recog = new SR(); recog.lang = 'en-US'; recog.interimResults = true;
        mb.classList.add('btn-red'); mb.classList.remove('btn-ghost');
        recog.onresult = (ev) => { inp.value = Array.from(ev.results).map((r) => r[0].transcript).join(' '); };
        recog.onerror = (ev) => UI.toast(ev.error === 'not-allowed' ? 'Микрофоны зөвшөөрөл олгоно уу.' : 'Дуу таних алдаа: ' + ev.error, 'err');
        recog.onend = () => { mb.classList.remove('btn-red'); mb.classList.add('btn-ghost'); recog = null; if (inp.value.trim()) inp.focus(); };
        recog.start();
      });
      return () => { if (recog) recog.stop(); };
    },
  };

  /* =========================================================
     Movie & Shadowing club
     ========================================================= */
  V.sMovies = {
    title: 'Кино ба Shadowing клуб',
    render(ctx) {
      const s = ctx.user.person;
      const list = Store.visibleClips(s);
      return `<div class="page-head"><div><h1>Кино ба Shadowing клуб 🎬</h1><p>Багшийн сонгосон богино бичлэгийг сонсож, дагаж хэлж, асуултад хариул.</p></div></div>
        ${list.length ? `<div class="grid grid-auto">${list.map((c, i) => {
          const done = Store.isDone(s.id, 'clip:' + c.id);
          return `<a class="card card-hover topic-card" href="#/s/movie/${c.id}" style="text-decoration:none;color:inherit"><div class="topic-cover cv-${(i + 4) % 6}"><span class="emoji">${c.emoji || '🎬'}</span><h3>${esc(c.title)}</h3></div>
            <div class="topic-body"><p>${esc(c.description)}</p><div class="row">${done ? '<span class="chip chip-green">' + icon('check') + ' Дууссан</span>' : '<span class="chip chip-gold">' + icon('star') + ' ' + c.xp + ' XP</span>'}<span class="chip chip-teal">${c.shadowLines.length} мөр shadowing</span></div></div></a>`;
        }).join('')}</div>` : `<div class="card empty">${icon('film')}<p>Одоогоор нийтлэгдсэн бичлэг алга.</p></div>`}`;
    },
  };

  V.sMovie = {
    title: (ctx) => (Store.clip(ctx.params.id) || {}).title || 'Бичлэг',
    render(ctx) {
      const c = Store.clip(ctx.params.id), s = ctx.user.person;
      if (!c || !Store.visibleClips(s).some((x) => x.id === c.id)) return `<div class="card empty">${icon('lock')}<h3>Энэ бичлэг танд нээгдээгүй байна</h3><a class="btn" href="#/s/movies">Буцах</a></div>`;
      const done = Store.isDone(s.id, 'clip:' + c.id);
      return `<a href="#/s/movies" class="small">${icon('left')} Кино клуб</a>
      <div class="page-head mt-1"><div><h1>${esc(c.emoji || '🎬')} ${esc(c.title)}</h1><p>${esc(c.description)}</p></div><span class="chip chip-gold">${icon('star')} ${c.xp} XP</span></div>
      <div class="grid grid-3">
        <div class="stack" style="grid-column:span 2">
          <div class="card"><div class="card-title"><div class="icon-badge ib-navy">${icon('film')}</div><h3 class="grow">1. Бичлэг сонсох</h3></div>
            ${c.url ? UI.mediaEmbed(c.url) : `<div class="notice notice-warn mb-2">${icon('info')}<span>Багш энэ хэсэгт видео/аудио холбоос хараахан нэмээгүй. Доорх яриаг дуут уншлагаар сонсоорой.</span></div>`}
            <div class="row mt-2"><button class="btn btn-ghost btn-sm" data-transcript>${icon('volume')}Яриаг сонсох</button><button class="btn btn-ghost btn-sm" data-showtr>${icon('file')}Текстийг харах/нуух</button></div>
            <pre id="tr" class="hidden" style="white-space:pre-wrap;font:600 .95rem var(--font);background:var(--bg);padding:1rem;border-radius:12px;margin-top:1rem">${esc(c.transcript || '')}</pre>
            ${c.license ? '<div class="hint">' + icon('shield') + ' ' + esc(c.license) + '</div>' : ''}</div>
          <div class="card"><div class="card-title"><div class="icon-badge">${icon('book')}</div><h3>2. Шинэ үг, хэллэг</h3></div>
            ${c.vocab.map((v) => `<div class="line-item"><button class="btn btn-ghost btn-icon btn-sm" data-say="${esc(v.word)}">${icon('volume')}</button><span class="txt">${esc(v.word)} <span class="muted">— ${esc(v.mn)}</span><br><span class="small muted"><i>${esc(v.example || '')}</i></span></span></div>`).join('')}</div>
          <div class="card"><div class="card-title"><div class="icon-badge ib-teal">${icon('headphones')}</div><h3>3. Дагаж хэлэх (Shadowing)</h3></div>
            ${c.shadowLines.map((l, i) => `<div class="line-item" data-line="${i}"><button class="btn btn-ghost btn-icon btn-sm" data-say="${esc(l)}">${icon('volume')}</button><span class="txt">${esc(l)}</span><button class="btn btn-ghost btn-sm" data-tick="${i}">${icon('check')}Хэлсэн</button></div>`).join('')}</div>
          <div class="card"><div class="card-title"><div class="icon-badge ib-orange">${icon('chat')}</div><h3>4. Асуултад хариулах</h3></div>
            ${c.questions.map((q, i) => `<div class="field"><label class="lbl">${i + 1}. ${esc(q)}</label><textarea rows="2" data-mq="${i}">${esc(Store.answer(s.id, 'm:' + c.id + ':' + i) || '')}</textarea></div>`).join('')}</div>
        </div>
        <div class="stack">
          <div class="card"><h3>5. Өөрийн үгээр ярих</h3><p class="small muted">Үйл явдлыг өөрийн үгээр тайлбарлаж бичлэг хий (заавал биш).</p><div id="mRec"></div></div>
          <div class="card"><label class="check mb-2"><input type="checkbox" id="mConsent"> Хариулт, бичлэгээ зөвхөн багш Anna Baasansuren-д илгээхийг зөвшөөрч байна.</label>
            <button class="btn btn-gold btn-block" data-msubmit>${icon('send')}Багшид илгээх${done ? '' : ' · +' + c.xp + ' XP'}</button>
            ${done ? '<div class="notice notice-ok mt-2">' + icon('checkCircle') + '<span>Та энэ дасгалыг гүйцэтгэсэн. Дахин илгээж болно.</span></div>' : ''}</div>
        </div></div>`;
    },
    mount(el, ctx) {
      const c = Store.clip(ctx.params.id); if (!c || !el.querySelector('#mRec')) return;
      const sid = ctx.user.id;
      const rec = UI.recorder(el.querySelector('#mRec'), { maxSec: 120 });
      const ticked = new Set();
      el.querySelectorAll('[data-mq]').forEach((ta) => ta.addEventListener('input', () => Store.saveAnswer(sid, 'm:' + c.id + ':' + ta.dataset.mq, ta.value)));
      el.addEventListener('click', async (e) => {
        const g = (x) => e.target.closest(x); let b;
        if ((b = g('[data-say]'))) return UI.speak(b.dataset.say);
        if (g('[data-transcript]')) return UI.speak((c.transcript || '').replace(/^[^:\n]+:\s*/gm, ''));
        if (g('[data-showtr]')) return el.querySelector('#tr').classList.toggle('hidden');
        if ((b = g('[data-tick]'))) { const i = +b.dataset.tick; ticked.has(i) ? ticked.delete(i) : ticked.add(i); b.closest('.line-item').classList.toggle('done', ticked.has(i)); b.classList.toggle('btn-green', ticked.has(i)); return; }
        if (g('[data-msubmit]')) {
          const answers = c.questions.map((q, i) => ({ q, a: (el.querySelector('[data-mq="' + i + '"]').value || '').trim() }));
          const filled = answers.filter((x) => x.a.length > 2).length;
          if (filled < Math.ceil(c.questions.length / 2) && !rec.blob) return UI.toast('Асуултын дор хаяж талд нь хариулна уу.', 'err');
          if (ticked.size < c.shadowLines.length) return UI.toast('Shadowing-ийн бүх мөрийг дагаж хэлээд "Хэлсэн" дарна уу.', 'err');
          if (!el.querySelector('#mConsent').checked) return UI.toast('Зөвшөөрлийн хэсгийг тэмдэглэнэ үү.', 'err');
          const s = Store.addSubmission({ studentId: sid, topicId: null, clipId: c.id, kind: 'movie', question: c.title, text: answers.map((x, i) => (i + 1) + '. ' + x.q + '\n→ ' + (x.a || '—')).join('\n\n'), audioId: null, duration: rec.blob ? rec.duration : 0, consent: true });
          if (rec.blob) { try { await AudioDB.put(s.id, rec.blob); s.audioId = s.id; Store.save(); } catch (er) { } }
          const res = Store.complete(sid, 'clip:' + c.id, c.xp, 'Кино клуб — ' + c.title);
          UI.toast('Багшид илгээлээ! 📨', 'ok'); UI.reward(res, 'Кино ба Shadowing');
          App.render();
        }
      });
      return () => rec.destroy();
    },
  };

  /* =========================================================
     Achievements
     ========================================================= */
  V.sAchievements = {
    title: 'Миний оноо ба амжилт',
    render(ctx) {
      const sid = ctx.user.id, p = Store.progress(sid);
      const got = (id) => p.badges.find((b) => b.id === id);
      const log = p.xpLog.slice().sort((a, b) => b.at.localeCompare(a.at));
      return `<div class="page-head"><div><h1>Миний оноо ба амжилт 🏆</h1><p>Даалгавар бүр XP өгнө. Нэг даалгаврын оноог зөвхөн нэг удаа авна.</p></div></div>
        <div class="grid grid-3 mb-3"><div style="grid-column:span 2">${levelCard(sid)}</div>
          <div class="card stat"><div class="icon-badge ib-purple">${icon('award')}</div><div><div class="stat-val">${p.badges.length}/${Store.BADGES.length}</div><div class="stat-lbl">Амжилтын тэмдэг</div></div></div></div>
        <h2>Амжилтын тэмдгүүд</h2>
        <div class="grid grid-3 mb-3">${Store.BADGES.map((b) => { const g = got(b.id); return `<div class="card badge-tile ${g ? '' : 'locked'}"><div class="badge-medal" style="background:${b.bg}">${g ? b.emoji : '🔒'}</div><h4>${esc(b.name)}</h4><p><b>${esc(b.mn)}</b><br>${esc(b.desc)}</p>${g ? '<span class="chip chip-green mt-1">' + UI.fmtDate(g.at) + (g.by === 'teacher' ? ' · багш олгосон' : '') + '</span>' : ''}</div>`; }).join('')}</div>
        <h2>XP түүх</h2>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>Огноо</th><th>Үйлдэл</th><th>XP</th></tr></thead><tbody>${log.length ? log.map((l) => `<tr><td class="nowrap">${UI.fmtDate(l.at, true)}</td><td>${esc(l.reason)}</td><td><b style="color:#7a5600">+${l.amount}</b></td></tr>`).join('') : '<tr><td colspan="3" class="muted center">Одоогоор оноо алга. Эхний даалгавраа хийгээрэй!</td></tr>'}</tbody></table></div>`;
    },
  };

  /* =========================================================
     Progress
     ========================================================= */
  V.sProgress = {
    title: 'Миний ахиц дэвшил',
    render(ctx) {
      const s = ctx.user.person, sid = s.id;
      const topics = Store.visibleTopics(s);
      const subs = Store.submissions({ studentId: sid });
      const p = Store.progress(sid);
      const doneCount = Object.keys(p.completed).length;
      const words = Object.keys(p.completed).filter((k) => k.endsWith(':vocab')).reduce((a, k) => { const t = Store.topic(k.split(':')[1]); return a + (t ? t.vocab.length : 0); }, 0);
      return `<div class="page-head"><div><h1>Миний ахиц дэвшил 📈</h1><p>Таны хувийн мэдээлэл — зөвхөн та болон багш харна.</p></div></div>
        <div class="grid grid-4 mb-3">
          ${[['checkCircle', doneCount, 'Гүйцэтгэсэн даалгавар', 'ib-green'], ['mic', subs.filter((x) => x.kind === 'speaking').length, 'Ярианы бичлэг', 'ib-orange'], ['book', words, 'Судалсан шинэ үг', ''], ['users', Store.attendedCount(sid), 'Клубын уулзалтад оролцсон', 'ib-gold']]
          .map(([ic, v, l, c]) => `<div class="card stat"><div class="icon-badge ${c}">${icon(ic)}</div><div><div class="stat-val">${v}</div><div class="stat-lbl">${l}</div></div></div>`).join('')}
        </div>
        <div class="grid grid-2 mb-3">${weekChart(Store.weekly(sid))}
          <div class="card"><div class="card-title"><div class="icon-badge">${icon('layers')}</div><h3>Сэдэв тус бүрийн ахиц</h3></div>
            ${topics.map((t) => { const tp = Store.topicProgress(sid, t); return `<div class="mb-2"><div class="row between small"><a href="#/s/topic/${t.id}"><b>${esc(t.emoji || '')} ${esc(t.title)}</b></a><b>${tp.done}/${tp.total}</b></div><div class="progress mt-1 ${tp.pct === 100 ? 'green' : ''}"><span style="width:${tp.pct}%"></span></div>
              <div class="row mt-1">${tp.kinds.map((k) => `<span class="chip ${tp.doneKinds.includes(k) ? 'chip-green' : 'chip-gray'}" style="font-size:.7rem">${tp.doneKinds.includes(k) ? '✓ ' : ''}${T()[k].label}</span>`).join('')}</div></div>`; }).join('') || '<p class="muted">Сэдэв алга.</p>'}</div></div>
        <div class="card"><div class="card-title"><div class="icon-badge ib-teal">${icon('inbox')}</div><h3>Миний илгээсэн ажлууд ба багшийн санал</h3></div>
          ${subs.length ? subs.map(subRow).join('') : '<p class="muted">Одоогоор илгээсэн ажил алга.</p>'}</div>`;
    },
    mount(el) { el.addEventListener('click', (e) => { const p = e.target.closest('[data-play]'); if (p) playAudio(p.dataset.play); }); },
  };
})();

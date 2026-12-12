/* =========================================================
   Teacher views — English Teacher Anna Baasansuren
   ========================================================= */
window.Views = window.Views || {};
(function () {
  const V = window.Views;
  const { esc } = UI;
  const LEVELS = ['Pre-A1', 'A1', 'A1+', 'A2', 'A2+', 'B1'];
  const EMOJIS = ['💬', '🏫', '🎨', '🤝', '🎬', '🚀', '⚽', '🍔', '🌍', '🐶', '🎵', '📱', '🏕️', '🎉', '📚', '🧪'];

  const getPath = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  function setPath(o, p, v) { const ks = p.split('.'); let x = o; for (let i = 0; i < ks.length - 1; i++) x = x[ks[i]]; x[ks[ks.length - 1]] = v; }
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const lastActive = (sid) => { const a = Object.keys(Store.progress(sid).activity).sort(); return a.length ? a[a.length - 1] : null; };
  const className = (ids) => (ids || []).map((id) => (Store.cls(id) || {}).name).filter(Boolean).join(', ');

  function topicStats(t) {
    const studs = Store.state.students.filter((s) => t.classIds.includes(s.classId));
    const pcts = studs.map((s) => Store.topicProgress(s.id, t).pct);
    const avg = pcts.length ? Math.round(pcts.reduce((a, b) => a + b, 0) / pcts.length) : 0;
    const started = pcts.filter((p) => p > 0).length;
    const subs = Store.submissions({ topicId: t.id });
    return { students: studs.length, avg, started, finished: pcts.filter((p) => p === 100).length, subs: subs.length, pending: subs.filter((x) => x.status === 'submitted').length };
  }

  /* =========================================================
     Dashboard
     ========================================================= */
  V.tDashboard = {
    title: 'Багшийн удирдлагын самбар',
    render() {
      const st = Store.state;
      const pub = st.topics.filter((t) => t.status === 'published');
      const drafts = st.topics.filter((t) => t.status === 'draft');
      const subs = Store.submissions();
      const pending = subs.filter((s) => s.status === 'submitted');
      const reviewed = subs.filter((s) => s.status !== 'submitted');
      const submitters = new Set(subs.map((s) => s.studentId)).size;
      const cur = Store.currentSession(), curPlan = Store.planTopic(cur), curTopics = Store.sessionTopics(cur);
      return `
      <div class="welcome mb-3"><div style="position:relative;z-index:1">
        <span class="chip chip-gold mb-1">${esc(Store.BRAND.upper)}</span>
        <h1 class="mt-1">Сайн байна уу, Anna багш! 👋</h1>
        <p>${esc(Store.BRAND.teacher)} (${esc(Store.BRAND.teacherMn)}) · ${esc(Store.BRAND.school)} · ${Store.BRAND.year} · ${st.classes.map((c) => esc(c.name)).join(', ')}, ${st.students.length} сурагч (demo) · ${cur}/30 уулзалт</p>
        <div class="row">${curTopics.length ? `<a class="btn btn-gold" href="#/t/topic/new">${icon('plus')}Шинэ сэдэв үүсгэх</a>` : `<a class="btn btn-gold" href="#/t/topic/new?session=${cur}">${icon('plus')}${cur}-р уулзалтын сэдэв бэлтгэх</a>`}<a class="btn btn-glass" href="#/t/topic/new?ai=1">${icon('sparkles')}AI-аар даалгавар боловсруулах</a><a class="btn btn-glass" href="#/t/reviews">${icon('inbox')}Ажил хянах (${pending.length})</a>${Store.links().filter((l) => l.url).map((l) => `<a class="btn btn-glass" href="${esc(l.url)}" target="_blank" rel="noopener">${icon('link')}${esc(l.title)} ↗</a>`).join('')}</div>
      </div><div class="wl-art" style="font-size:5rem;position:relative;z-index:1">🧑‍🏫</div></div>

      <div class="grid grid-4 mb-3">
        ${[['/t/topics?f=published', 'layers', pub.length, 'Нийтэлсэн сэдэв', 'ib-green'], ['/t/topics?f=draft', 'file', drafts.length, 'Ноорог сэдэв', ''], ['/t/reviews?f=submitted', 'inbox', pending.length, 'Хянаагүй ажил', 'ib-orange'], ['/t/reviews?f=reviewed', 'checkCircle', reviewed.length, 'Хянасан ажил', 'ib-teal']]
          .map(([h, ic, v, l, c]) => `<a class="card card-hover stat" href="#${h}" style="text-decoration:none;color:inherit"><div class="icon-badge ${c}">${icon(ic)}</div><div><div class="stat-val">${v}</div><div class="stat-lbl">${l}</div></div></a>`).join('')}
      </div>

      <div class="grid grid-3 mb-3">
        <div class="card" style="grid-column:span 2"><div class="card-title"><div class="icon-badge ib-orange">${icon('inbox')}</div><div class="grow"><h3>Хянах шаардлагатай ажил</h3><div class="small muted">Даалгавар илгээсэн сурагч: ${submitters}</div></div><a class="btn btn-ghost btn-sm" href="#/t/reviews">Бүгд</a></div>
          ${pending.length ? pending.slice(0, 5).map(reviewRow).join('') : '<div class="empty">' + icon('checkCircle') + '<p>Бүх ажлыг хянасан байна! 🎉</p></div>'}</div>
        ${V.weekChart(Store.weekly(null), 'Ангийн долоо хоногийн оролцоо')}
      </div>

      <div class="grid grid-2">
        <div class="card"><div class="card-title"><div class="icon-badge">${icon('chart')}</div><h3 class="grow">Сэдэв тус бүрийн гүйцэтгэл</h3><a class="btn btn-ghost btn-sm" href="#/t/reports">Тайлан</a></div>
          ${pub.length ? pub.map((t) => { const s = topicStats(t); return `<div class="mb-2"><div class="row between small"><a href="#/t/topic/${t.id}/edit"><b>${esc(t.emoji || '')} ${esc(t.title)}</b></a><span class="muted">${s.started}/${s.students} эхэлсэн · ${s.subs} ажил</span></div><div class="row"><div class="progress grow"><span style="width:${s.avg}%"></span></div><b class="small">${s.avg}%</b></div></div>`; }).join('') : '<p class="muted">Нийтэлсэн сэдэв алга.</p>'}</div>
        <div class="card"><div class="card-title"><div class="icon-badge ib-gold">${icon('calendar')}</div><div class="grow"><span class="small muted">Дараагийн уулзалт · ${esc(Store.quarterOf(cur).name)}</span><h3 class="mb-0">${cur}. ${esc(curPlan.en)}</h3><div class="small muted">${esc(curPlan.mn)} · ${UI.fmtDate(Store.sessionDate(cur))}</div></div><a class="btn btn-ghost btn-sm" href="#/t/sessions">Төлөвлөгөө</a></div>
          <div class="row mb-2">${curTopics.length ? curTopics.map((t) => `<a class="btn btn-ghost btn-sm" href="#/t/topic/${t.id}/edit">${icon('edit')}${esc(t.title)}</a>${UI.statusChip(t.status)}`).join('') : `<a class="btn btn-purple btn-sm" href="#/t/topic/new?session=${cur}">${icon('sparkles')}Сэдвийг AI-аар бэлтгэх</a>`}<button class="btn btn-ghost btn-sm" data-att="${cur}">${icon('users')}Оролцоо бүртгэх</button></div>
          <div class="small muted mb-1">Сурагчдын оролцоо (нийт ${Object.keys(st.attendance).length} уулзалтаас)</div>
          ${st.students.slice().sort((a, b) => a.short.localeCompare(b.short)).slice(0, 7).map((s) => `<a class="line-item" href="#/t/student/${s.id}" style="text-decoration:none;color:inherit;padding:.5rem .8rem">${UI.avatar(s)}<span class="txt">${esc(s.short)}</span><span class="small muted">${Store.attendedCount(s.id)} уулзалт · ${Object.keys(Store.progress(s.id).completed).length} даалгавар</span></a>`).join('')}
          <a class="small" href="#/t/students">Бүх сурагчийн ахиц →</a>
          <div class="hint mt-1">${icon('info')} Хөтөлбөрийн дагуу сурагчдыг хооронд нь эрэмбэлэхгүй — сурагч бүрийн өөрийн ахицыг дэмжинэ.</div></div>
      </div>`;
    },
    mount(el) { el.addEventListener('click', (e) => { const a = e.target.closest('[data-att]'); if (a) attendanceModal(+a.dataset.att, () => App.render()); }); },
  };

  function reviewRow(x) {
    const s = Store.student(x.studentId) || {};
    const t = Store.subTarget(x);
    return `<a class="line-item" href="#/t/review/${x.id}" style="text-decoration:none;color:inherit">${UI.avatar(s)}<span class="txt">${esc(s.short)} <span class="small muted">· ${esc((Store.cls(s.classId) || {}).name || '')}</span><br><span class="small muted">${esc(t.title || '')} — ${esc(Store.kindLabel(x.kind))}${x.audioId ? ' · 🎙️ ' + UI.fmtTime(x.duration) : ''}</span></span><span class="small muted nowrap">${UI.ago(x.createdAt)}</span>${UI.statusChip(x.status)}</a>`;
  }

  /* =========================================================
     Sessions (30 meetings) & attendance — Хавсралт 1
     ========================================================= */
  function attendanceModal(n, after) {
    const p = Store.planTopic(n);
    const sel = new Set(Store.attendance(n));
    const studs = Store.students();
    UI.modal({
      title: n + '-р уулзалтын оролцоо', wide: true,
      body: `<p class="muted mb-1"><b>${esc(p.en)}</b> — ${esc(p.mn)} · ${UI.fmtDate(Store.sessionDate(n))}</p>
        <div class="notice notice-info mb-2">${icon('info')}<span>Хөтөлбөрийн үнэлгээний эхний шалгуур нь <b>үйл ажиллагааны оролцоо</b>. Анх удаа тэмдэглэгдсэн сурагчид +10 XP авна.</span></div>
        <div class="row mb-2"><button class="btn btn-ghost btn-sm" data-all>${icon('checkCircle')}Бүгдийг сонгох</button><button class="btn btn-ghost btn-sm" data-none>${icon('x')}Цэвэрлэх</button><span class="grow"></span><b id="attN"></b></div>
        <div class="student-pick" style="max-height:none">${studs.map((s) => `<button data-sid="${s.id}" class="${sel.has(s.id) ? 'sel' : ''}">${UI.avatar(s)}<span>${esc(s.short)}</span></button>`).join('')}</div>`,
      mount: (m) => {
        const upd = () => { m.querySelector('#attN').textContent = sel.size + ' / ' + studs.length + ' оролцсон'; m.querySelectorAll('[data-sid]').forEach((b) => b.classList.toggle('sel', sel.has(b.dataset.sid))); };
        m.addEventListener('click', (e) => {
          const b = e.target.closest('[data-sid]'); if (b) { sel.has(b.dataset.sid) ? sel.delete(b.dataset.sid) : sel.add(b.dataset.sid); upd(); }
          if (e.target.closest('[data-all]')) { studs.forEach((s) => sel.add(s.id)); upd(); }
          if (e.target.closest('[data-none]')) { sel.clear(); upd(); }
        });
        upd();
      },
      actions: [{ label: 'Болих', close: true }, { label: 'Оролцоог хадгалах', cls: 'btn-green', icon: 'save', onClick: () => { Store.setAttendance(n, Array.from(sel)); UI.toast(n + '-р уулзалтын оролцоог хадгаллаа.', 'ok'); after && after(); } }],
    });
  }
  V.attendanceModal = attendanceModal;

  V.tSessions = {
    title: '30 уулзалт · сэдэвчилсэн төлөвлөгөө',
    render() {
      const cur = Store.currentSession(), p = Store.planTopic(cur), ts = Store.sessionTopics(cur);
      const created = Store.PLAN.topics.filter((x) => Store.sessionTopics(x.n).length).length;
      const held = Object.keys(Store.state.attendance).length;
      return `<div class="page-head"><div><h1>Сэдэвчилсэн төлөвлөгөө</h1><p>Хавсралт 1 · ${esc(Store.PLAN.className)} анги · эхлэх ${UI.fmtDate(Store.sessionDate(1))} · 7 хоногт 1 удаа · 30 уулзалт</p></div>
        <div class="row"><a class="btn btn-ghost" href="#/program">${icon('file')}Хөтөлбөр</a><button class="btn btn-ghost" data-print>${icon('print')}Хэвлэх</button></div></div>
        <div class="grid grid-3 mb-3">
          <div class="card" style="grid-column:span 2;background:linear-gradient(135deg,#fff8de,#fff)"><div class="card-title"><div class="icon-badge ib-gold">${icon('calendar')}</div><div class="grow"><span class="small muted">Дараагийн уулзалт · ${esc(Store.quarterOf(cur).name)}</span><h2 class="mb-0">${cur}. ${esc(p.en)}</h2><div class="muted">${esc(p.mn)} · ${UI.fmtDate(Store.sessionDate(cur))}</div></div></div>
            <div class="row">${ts.length ? ts.map((t) => `<a class="btn btn-ghost" href="#/t/topic/${t.id}/edit">${icon('edit')}${esc(t.title)}</a>${UI.statusChip(t.status)}`).join('') : `<a class="btn btn-purple" href="#/t/topic/new?session=${cur}">${icon('sparkles')}Энэ уулзалтын сэдвийг AI-аар бэлтгэх</a>`}<button class="btn btn-ghost" data-att="${cur}">${icon('users')}Оролцоо бүртгэх</button></div></div>
          <div class="card"><div class="stat mb-2"><div class="icon-badge">${icon('layers')}</div><div><div class="stat-val">${created}/30</div><div class="stat-lbl">Платформ дээр бэлтгэсэн сэдэв</div></div></div>
            <div class="stat"><div class="icon-badge ib-green">${icon('users')}</div><div><div class="stat-val">${held}/30</div><div class="stat-lbl">Оролцоо бүртгэсэн уулзалт</div></div></div></div>
        </div>
        <div class="notice notice-info mb-2 no-print">${icon('info')}<span>Огноог өөрчилж болно (амралт, арга хэмжээ). "Сэдэв үүсгэх" дарахад төлөвлөгөөний сэдэв, огноо автоматаар бөглөгдөж, AI-аар материал боловсруулахад бэлэн болно.</span></div>
        ${V.planTable({ teacher: true })}
        <div class="card"><h3>Төлөвлөгөө хэрэгжүүлэх тайлбар</h3><ol class="prog-ul">${Store.PLAN.notes.map((n) => '<li>' + esc(n) + '</li>').join('')}</ol></div>`;
    },
    mount(el) {
      el.addEventListener('change', (e) => {
        const d = e.target.closest('[data-sdate]'); if (!d) return;
        const n = +d.dataset.sdate;
        const def = new Date((Store.settings().clubStart || Store.PLAN.start) + 'T00:00:00'); def.setDate(def.getDate() + 7 * (n - 1));
        Store.setSessionDate(n, d.value && d.value !== Store.dayKey(def) ? d.value : null);
        UI.toast(n + '-р уулзалтын огноог шинэчиллээ.', 'ok');
      });
      el.addEventListener('click', (e) => {
        const a = e.target.closest('[data-att]'); if (a) attendanceModal(+a.dataset.att, () => App.render());
        if (e.target.closest('[data-print]')) window.print();
      });
    },
  };

  /* =========================================================
     Topics list
     ========================================================= */
  V.tTopics = {
    title: 'Сэдвүүд',
    render(ctx) {
      const f = ctx.query.f || 'all';
      const q = (ctx.query.q || '').toLowerCase();
      const all = Store.topics();
      const counts = { all: all.length }; ['draft', 'published', 'unpublished', 'archived'].forEach((s) => (counts[s] = all.filter((t) => t.status === s).length));
      let list = f === 'all' ? all.filter((t) => t.status !== 'archived') : all.filter((t) => t.status === f);
      if (q) list = list.filter((t) => t.title.toLowerCase().includes(q));
      return `<div class="page-head"><div><h1>Сэдвүүд</h1><p>Сэдэв бүр тусдаа хадгалагдана — засварлах, хуулбарлаж дахин ашиглах боломжтой.</p></div>
        <a class="btn btn-purple" href="#/t/topic/new">${icon('plus')}Шинэ сэдэв</a></div>
        <div class="row between mb-2"><div class="row">${[['all', 'Идэвхтэй'], ['published', 'Нийтлэгдсэн'], ['draft', 'Ноорог'], ['unpublished', 'Буцаасан'], ['archived', 'Архив']].map(([k, l]) => `<a class="chip ${f === k ? 'active' : ''}" href="#/t/topics?f=${k}">${l} · ${k === 'all' ? all.length - counts.archived : counts[k]}</a>`).join('')}</div>
          <input type="search" id="tq" placeholder="Сэдэв хайх…" value="${esc(ctx.query.q || '')}" style="max-width:260px"></div>
        ${list.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>№</th><th>Сэдэв</th><th>Анги</th><th>Түвшин</th><th>Хугацаа</th><th>Төлөв</th><th>Гүйцэтгэл</th><th></th></tr></thead><tbody>
          ${list.sort((a, b) => (a.session || 99) - (b.session || 99)).map((t) => { const s = topicStats(t); return `<tr><td>${t.session ? '<span class="chip chip-gold">' + t.session + '</span>' : '<span class="muted small">—</span>'}</td><td><a href="#/t/topic/${t.id}/edit"><b>${esc(t.emoji || '')} ${esc(t.title || '(нэргүй)')}</b></a>${t.aiGenerated ? `<br><span class="chip ${t.aiReviewed ? 'chip-teal' : 'chip-orange'}" style="font-size:.68rem">${icon('sparkles')} AI ${t.aiReviewed ? 'хянасан' : 'хянаагүй'}</span>` : ''}</td>
            <td class="small">${esc(className(t.classIds))}</td><td><span class="chip chip-purple">${esc(t.level)}</span></td><td class="small nowrap">${UI.fmtDate(t.lessonDate)} → ${UI.fmtDate(t.dueDate)}</td><td>${UI.statusChip(t.status)}</td>
            <td style="min-width:120px">${t.status === 'published' ? `<div class="progress"><span style="width:${s.avg}%"></span></div><span class="small muted">${s.avg}% · ${s.subs} ажил</span>` : '<span class="muted small">—</span>'}</td>
            <td class="nowrap"><div class="row" style="gap:.3rem;flex-wrap:nowrap">
              <a class="btn btn-ghost btn-icon btn-sm" href="#/t/topic/${t.id}/edit" title="Засварлах">${icon('edit')}</a>
              <a class="btn btn-ghost btn-icon btn-sm" href="#/t/topic/${t.id}/preview" title="Сурагчийн харагдацаар үзэх">${icon('eye')}</a>
              ${t.status === 'published' ? `<button class="btn btn-ghost btn-icon btn-sm" data-act="unpublish" data-id="${t.id}" title="Нийтлэлээс буцаах">${icon('eyeOff')}</button>` : t.status !== 'archived' ? `<button class="btn btn-ghost btn-icon btn-sm" data-act="publish" data-id="${t.id}" title="Нийтлэх">${icon('send')}</button>` : `<button class="btn btn-ghost btn-icon btn-sm" data-act="restore" data-id="${t.id}" title="Архиваас сэргээх">${icon('refresh')}</button>`}
              <button class="btn btn-ghost btn-icon btn-sm" data-act="duplicate" data-id="${t.id}" title="Хуулбарлаж дахин ашиглах">${icon('copy')}</button>
              ${t.status !== 'archived' ? `<button class="btn btn-ghost btn-icon btn-sm" data-act="archive" data-id="${t.id}" title="Архивлах">${icon('archive')}</button>` : ''}
              <button class="btn btn-ghost btn-icon btn-sm" data-act="delete" data-id="${t.id}" title="Устгах" style="color:var(--red)">${icon('trash')}</button></div></td></tr>`; }).join('')}
          </tbody></table></div>` : `<div class="card empty">${icon('layers')}<p>Энэ ангилалд сэдэв алга.</p><a class="btn btn-purple" href="#/t/topic/new">${icon('plus')}Шинэ сэдэв үүсгэх</a></div>`}`;
    },
    mount(el, ctx) {
      const q = el.querySelector('#tq');
      if (q) q.addEventListener('change', () => App.go('/t/topics?f=' + (ctx.query.f || 'all') + '&q=' + encodeURIComponent(q.value)));
      el.addEventListener('click', async (e) => {
        const b = e.target.closest('[data-act]'); if (!b) return;
        const id = b.dataset.id, t = Store.topic(id);
        await topicAction(b.dataset.act, t);
        App.render();
      });
    },
  };

  async function topicAction(act, t) {
    if (act === 'publish') {
      const err = publishCheck(t); if (err) { UI.toast(err, 'err'); return false; }
      Store.setTopicStatus(t.id, 'published'); UI.toast('"' + t.title + '" нийтлэгдлээ — сурагчдад харагдана. ✅', 'ok');
    }
    if (act === 'unpublish') { Store.setTopicStatus(t.id, 'unpublished'); UI.toast('Нийтлэлээс буцаалаа — сурагчдад харагдахаа больсон.', ''); }
    if (act === 'archive') { if (!(await UI.confirm('Архивлах уу?', '"' + t.title + '" сэдвийг архивлавал сурагчдад харагдахгүй. Дараа сэргээж болно.', 'Архивлах', 'btn-purple'))) return false; Store.setTopicStatus(t.id, 'archived'); UI.toast('Архивласан.'); }
    if (act === 'restore') { Store.setTopicStatus(t.id, 'draft'); UI.toast('Архиваас сэргээж ноорог болголоо.'); }
    if (act === 'duplicate') { const c = Store.duplicateTopic(t.id); UI.toast('Хуулбар ноорог үүслээ: ' + c.title, 'ok'); }
    if (act === 'delete') {
      const subs = Store.submissions({ topicId: t.id }).length;
      if (!(await UI.confirm('Устгах уу?', '"' + t.title + '" сэдвийг бүр мөсөн устгана.' + (subs ? ' Энэ сэдэвт ' + subs + ' ажил илгээгдсэн (ажлууд хадгалагдана).' : '') + ' Архивлах нь илүү аюулгүй.', 'Устгах'))) return false;
      Store.deleteTopic(t.id); UI.toast('Устгалаа.');
    }
    return true;
  }

  function publishCheck(t) {
    if (!t.title || !t.title.trim()) return 'Сэдвийн нэрийг оруулна уу.';
    if (!t.classIds || !t.classIds.length) return 'Дор хаяж нэг анги сонгоно уу.';
    if (!t.intro && !t.questions.length && !t.vocab.length) return 'Танилцуулга, шинэ үг эсвэл асуултын аль нэгийг оруулна уу.';
    if (t.aiGenerated && !t.aiReviewed) return 'AI-ийн боловсруулсан материалыг хянаж баталгаажуулсны дараа нийтэлнэ (засварлах хэсэгт тэмдэглэнэ үү).';
    if (t.dueDate && t.lessonDate && t.dueDate < t.lessonDate) return 'Дуусах хугацаа хичээлийн өдрөөс өмнө байж болохгүй.';
    return null;
  }

  /* =========================================================
     Topic editor
     ========================================================= */
  const LIST_TPL = {
    vocab: () => ({ word: '', mn: '', def: '', example: '' }),
    questions: () => '', starters: () => '', criteria: () => '', 'rolePlay.phrases': () => '', 'shadowing.lines': () => '',
    'game.items': () => ({ q: '', options: ['', '', '', ''], answer: 0 }),
    'pairWork.lines': () => ({ speaker: 'A', text: '' }),
    'rolePlay.roles': () => ({ name: '', task: '' }),
    media: () => ({ title: '', url: '' }),
  };

  function field(d, path, label, opts) {
    opts = opts || {};
    const v = getPath(d, path) ?? '';
    const id = 'f-' + path.replace(/\./g, '-');
    const ctl = opts.area
      ? `<textarea id="${id}" data-k="${path}" rows="${opts.rows || 3}" placeholder="${esc(opts.ph || '')}">${esc(v)}</textarea>`
      : opts.select ? `<select id="${id}" data-k="${path}">${opts.select.map((o) => `<option ${o === v ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`
        : `<input id="${id}" type="${opts.type || 'text'}" data-k="${path}" ${opts.num ? 'data-num min="0" max="200"' : ''} value="${esc(v)}" placeholder="${esc(opts.ph || '')}">`;
    return `<div class="field">${label ? `<label class="lbl" for="${id}">${label}</label>` : ''}${ctl}${opts.hint ? `<div class="hint">${opts.hint}</div>` : ''}</div>`;
  }
  function strList(d, path, ph, addLabel) {
    const arr = getPath(d, path) || [];
    return arr.map((s, i) => `<div class="row mb-1" style="flex-wrap:nowrap"><span class="chip chip-gray">${i + 1}</span><input type="text" data-k="${path}.${i}" value="${esc(s)}" placeholder="${esc(ph)}"><button class="btn btn-ghost btn-icon btn-sm" data-del="${path}.${i}" aria-label="Устгах">${icon('trash')}</button></div>`).join('') +
      `<button class="btn btn-ghost btn-sm" data-add="${path}">${icon('plus')}${addLabel}</button>`;
  }
  function sect(id, ic, title, count, body, open) {
    return `<details class="card sect" data-sect="${id}" ${open ? 'open' : ''}><summary><span class="icon-badge" style="width:36px;height:36px;border-radius:11px">${icon(ic)}</span>${title}${count != null ? ` <span class="chip chip-gray sect-count">${count}</span>` : ''}<span class="chev">${icon('right')}</span></summary><div class="sect-body">${body}</div></details>`;
  }

  function editorBody(d, open) {
    const o = (k) => open.has(k);
    const classes = Store.classes('t-anna');
    return `
    ${d.aiGenerated && !d.aiReviewed ? `<div class="notice notice-ai mb-2">${icon('sparkles')}<div class="grow"><b>${d.aiSource === 'claude' ? 'Claude AI' : 'Загварчилсан (demo) AI жишээ'}-ээр боловсруулсан материал.</b> Нийтлэхээс өмнө бүх хэсгийг уншиж, шаардлагатай бол засаад баталгаажуулна уу.
      <label class="check mt-1"><input type="checkbox" data-review> Би материалыг хянаж, зассан. Нийтлэхийг зөвшөөрч байна.</label></div></div>` : ''}
    ${d.aiGenerated && d.aiReviewed ? `<div class="notice notice-ok mb-2">${icon('checkCircle')}<span>AI материалыг багш хянаж баталгаажуулсан.</span></div>` : ''}

    ${sect('basic', 'info', 'Үндсэн мэдээлэл', null, `
      <div class="field"><label class="lbl" for="f-session">Уулзалт (сэдэвчилсэн төлөвлөгөө)</label><select id="f-session" data-session>
        <option value="">— Төлөвлөгөөнөөс гадуур / нэмэлт сэдэв —</option>
        ${Store.PLAN.quarters.map((q) => `<optgroup label="${esc(q.name)}">${Store.PLAN.topics.slice(q.from - 1, q.to).map((p) => `<option value="${p.n}" ${d.session === p.n ? 'selected' : ''}>${p.n}. ${esc(p.en)} — ${esc(p.mn)} (${UI.fmtDate(Store.sessionDate(p.n))})</option>`).join('')}</optgroup>`).join('')}
      </select><div class="hint">Уулзалт сонгоход сэдвийн нэр, хичээлийн өдөр, дуусах хугацаа автоматаар бөглөгдөнө.</div></div>
      ${field(d, 'title', 'Сэдвийн нэр *', { ph: 'Жишээ: All About Me' })}
      ${d.session && Store.planTopic(d.session).en !== d.title ? `<div class="row mb-2" style="margin-top:-.5rem"><span class="small muted">Төлөвлөгөөний сэдэв:</span><button class="chip" data-example="${esc(Store.planTopic(d.session).en)}">${esc(Store.planTopic(d.session).en)}</button></div>` : ''}
      ${field(d, 'goal', 'Сэдвийн зорилго', { area: true, rows: 2, ph: 'Students can …' })}
      ${field(d, 'description', 'Тайлбар (монголоор)', { area: true, rows: 2 })}
      <div class="grid grid-3">${field(d, 'level', 'Англи хэлний түвшин', { select: LEVELS })}${field(d, 'lessonDate', 'Хичээлийн өдөр', { type: 'date' })}${field(d, 'dueDate', 'Дуусах хугацаа', { type: 'date' })}</div>
      <div class="grid grid-2">${field(d, 'duration', 'Хичээлийн хугацаа (мин)', { type: 'number', num: true })}
        <div class="field"><span class="lbl">Анги (нийтлэх хүрээ) *</span><div class="stack" style="gap:.4rem">${classes.map((c) => `<label class="check"><input type="checkbox" data-cls="${c.id}" ${d.classIds.includes(c.id) ? 'checked' : ''}> ${esc(c.name)} (${Store.students(c.id).length})</label>`).join('')}</div></div></div>
        <div class="field"><span class="lbl">Дүрс ба өнгө</span><div class="row" style="gap:.25rem">${EMOJIS.map((e) => `<button class="btn btn-icon btn-sm ${d.emoji === e ? 'btn-purple' : 'btn-ghost'}" data-emoji="${e}" style="font-size:1.1rem;padding:0">${e}</button>`).join('')}</div>
          <div class="row mt-1" style="gap:.3rem">${[0, 1, 2, 3, 4, 5].map((i) => `<button class="cv-${i}" data-cover="${i}" aria-label="Өнгө ${i + 1}" style="width:30px;height:30px;border-radius:50%;border:3px solid ${d.cover === i ? 'var(--ink)' : '#fff'};cursor:pointer;box-shadow:var(--shadow-sm)"></button>`).join('')}</div></div>
      <div class="card mt-1" style="background:linear-gradient(90deg,#f5efff,#eef3ff);border-color:#e1d4ff">
        <div class="row"><div class="icon-badge">${icon('sparkles')}</div><div class="grow"><b>AI-аар даалгавар боловсруулах</b><div class="small muted">Сэдвийн нэр, зорилго, түвшинд тулгуурлан танилцуулга, шинэ үг, 5–8 асуулт, тоглоом, хосын ажил, дүрд тоглох, shadowing, бүтээлч даалгавар, заавар, шалгуурыг үүсгэнэ. Та бүгдийг засаж, хянана.</div></div></div>
        ${field(d, '_aiNotes', 'AI-д өгөх нэмэлт заавар (заавал биш)', { ph: 'Жишээ: хоол хүнсний үг оруул, тоглоомыг багаар тоглох хэлбэртэй болго' })}
        <div class="row"><button class="btn btn-purple" data-ai>${icon('sparkles')}AI-аар даалгавар боловсруулах</button><span id="aiMode" class="small"></span></div>
      </div>`, true)}

    ${sect('intro', 'sparkles', 'Сэдвийн танилцуулга', null, field(d, 'intro', 'Сонирхолтой танилцуулга (англиар)', { area: true, rows: 4 }), o('intro'))}

    ${sect('vocab', 'book', 'Шинэ үг, хэллэг', d.vocab.length, d.vocab.map((v, i) => `<div class="list-row" style="grid-template-columns:1fr 1fr 1.2fr 1.6fr auto">
        <input type="text" data-k="vocab.${i}.word" value="${esc(v.word)}" placeholder="word" aria-label="Үг"><input type="text" data-k="vocab.${i}.mn" value="${esc(v.mn)}" placeholder="монгол утга" aria-label="Утга">
        <input type="text" data-k="vocab.${i}.def" value="${esc(v.def || '')}" placeholder="simple definition" aria-label="Тайлбар"><input type="text" data-k="vocab.${i}.example" value="${esc(v.example || '')}" placeholder="Example sentence." aria-label="Жишээ өгүүлбэр">
        <button class="btn btn-ghost btn-icon" data-del="vocab.${i}" aria-label="Устгах">${icon('trash')}</button></div>`).join('') + `<button class="btn btn-ghost btn-sm" data-add="vocab">${icon('plus')}Үг нэмэх</button>`, o('vocab'))}

    ${sect('questions', 'chat', 'Ярианы асуулт ба өгүүлбэр эхлүүлэх загвар', d.questions.length, `<div class="grid grid-2"><div><h4>Ярианы асуултууд (5–8)</h4>${strList(d, 'questions', 'What is your …?', 'Асуулт нэмэх')}</div><div><h4>Өгүүлбэр эхлүүлэх загвар</h4>${strList(d, 'starters', 'I think … because …', 'Загвар нэмэх')}</div></div>`, o('questions'))}

    ${sect('game', 'game', 'Тоглоомын даалгавар', d.game.items.length, `<div class="grid grid-2">${field(d, 'game.title', 'Тоглоомын нэр')}${field(d, 'game.instructions', 'Заавар')}</div>
      ${d.game.items.map((it, i) => `<div class="list-row"><div class="row" style="flex-wrap:nowrap"><span class="chip chip-orange">${i + 1}</span><input type="text" data-k="game.items.${i}.q" value="${esc(it.q)}" placeholder="Асуулт"><button class="btn btn-ghost btn-icon" data-del="game.items.${i}" aria-label="Устгах">${icon('trash')}</button></div>
        <div class="grid grid-4" style="gap:.4rem">${it.options.map((op, j) => `<label class="row" style="flex-wrap:nowrap;gap:.3rem"><input type="radio" name="ans-${i}" data-k="game.items.${i}.answer" data-num value="${j}" ${it.answer === j ? 'checked' : ''} title="Зөв хариулт" style="accent-color:var(--green);width:18px;height:18px"><input type="text" data-k="game.items.${i}.options.${j}" value="${esc(op)}" placeholder="${String.fromCharCode(65 + j)}"></label>`).join('')}</div><div class="hint">Ногоон товчоор зөв хариултыг тэмдэглэнэ.</div></div>`).join('')}
      <button class="btn btn-ghost btn-sm" data-add="game.items">${icon('plus')}Асуулт нэмэх</button>`, o('game'))}

    ${sect('pair', 'users', 'Хосын ажил', d.pairWork.lines.length, `<div class="grid grid-2">${field(d, 'pairWork.title', 'Нэр')}${field(d, 'pairWork.instructions', 'Заавар')}</div>
      ${d.pairWork.lines.map((l, i) => `<div class="row mb-1" style="flex-wrap:nowrap"><select data-k="pairWork.lines.${i}.speaker" style="width:70px"><option ${l.speaker === 'A' ? 'selected' : ''}>A</option><option ${l.speaker === 'B' ? 'selected' : ''}>B</option></select><input type="text" data-k="pairWork.lines.${i}.text" value="${esc(l.text)}" placeholder="Line"><button class="btn btn-ghost btn-icon btn-sm" data-del="pairWork.lines.${i}" aria-label="Устгах">${icon('trash')}</button></div>`).join('')}
      <button class="btn btn-ghost btn-sm" data-add="pairWork.lines">${icon('plus')}Мөр нэмэх</button>`, o('pair'))}

    ${sect('roleplay', 'theater', 'Дүрд тоглох дасгал', d.rolePlay.roles.length, `${field(d, 'rolePlay.title', 'Нэр')}${field(d, 'rolePlay.scenario', 'Нөхцөл байдал', { area: true, rows: 2 })}
      <h4>Дүрүүд</h4>${d.rolePlay.roles.map((r, i) => `<div class="list-row" style="grid-template-columns:1fr 2fr auto"><input type="text" data-k="rolePlay.roles.${i}.name" value="${esc(r.name)}" placeholder="Дүрийн нэр"><input type="text" data-k="rolePlay.roles.${i}.task" value="${esc(r.task)}" placeholder="Даалгавар"><button class="btn btn-ghost btn-icon" data-del="rolePlay.roles.${i}" aria-label="Устгах">${icon('trash')}</button></div>`).join('')}
      <button class="btn btn-ghost btn-sm mb-2" data-add="rolePlay.roles">${icon('plus')}Дүр нэмэх</button><h4>Хэрэгтэй хэллэгүүд</h4>${strList(d, 'rolePlay.phrases', 'Useful phrase', 'Хэллэг нэмэх')}`, o('roleplay'))}

    ${sect('shadowing', 'headphones', 'Shadowing дасгал', d.shadowing.lines.length, `${field(d, 'shadowing.instructions', 'Заавар')}${field(d, 'shadowing.mediaUrl', 'Аудио/видео холбоос (заавал биш)', { type: 'url', ph: 'https://…', hint: 'YouTube, Vimeo, .mp3/.mp4 холбоос. Холбоос байхгүй бол өгүүлбэрийг хөтчийн дуут уншлагаар сонсоно. Зөвхөн зөвшөөрөлтэй, сургалтад ашиглаж болох контент оруулна уу.' })}
      <h4>Дагаж хэлэх өгүүлбэрүүд</h4>${strList(d, 'shadowing.lines', 'Sentence to repeat.', 'Өгүүлбэр нэмэх')}`, o('shadowing'))}

    ${sect('media', 'video', 'Аудио ба видео холбоос', d.media.length, d.media.map((m, i) => `<div class="list-row" style="grid-template-columns:1fr 2fr auto"><input type="text" data-k="media.${i}.title" value="${esc(m.title)}" placeholder="Гарчиг"><input type="url" data-k="media.${i}.url" value="${esc(m.url)}" placeholder="https://…"><button class="btn btn-ghost btn-icon" data-del="media.${i}" aria-label="Устгах">${icon('trash')}</button></div>`).join('') +
      `<button class="btn btn-ghost btn-sm" data-add="media">${icon('plus')}Холбоос нэмэх</button><div class="hint">${icon('shield')} Зохиогчийн эрхийн зөвшөөрөлтэй, сургалтад ашиглах боломжтой контент ашиглана уу.</div>`, o('media'))}

    ${sect('creative', 'bulb', 'Бүтээлч даалгавар', null, field(d, 'creative.title', 'Нэр') + field(d, 'creative.instructions', 'Заавар', { area: true, rows: 3 }), o('creative'))}

    ${sect('instr', 'list', 'Сурагчийн заавар ба амжилтын шалгуур', d.criteria.length, field(d, 'instructions', 'Сурагчийн ойлгомжтой заавар', { area: true, rows: 3 }) + '<h4>Амжилтын шалгуур</h4>' + strList(d, 'criteria', 'I can …', 'Шалгуур нэмэх'), o('instr'))}

    ${sect('xp', 'star', 'Оноо (XP) тохируулах', null, `<div class="grid grid-4">${Object.keys(Store.TASKS).map((k) => field(d, 'xp.' + k, Store.TASKS[k].label, { type: 'number', num: true })).join('')}</div>
      <div class="hint">Давхар оноо олгохоос сэргийлэх тохиргоо: ${Store.settings().preventDuplicateXP ? '<b>идэвхтэй</b>' : '<b>идэвхгүй</b>'} (Тохиргоо хэсэгт өөрчилнө).</div>`, o('xp'))}`;
  }

  function editorSide(d, dirty) {
    const kinds = Object.keys(Store.TASKS);
    return `<div class="card"><div class="row between mb-2"><b>Төлөв</b>${UI.statusChip(d.status)}</div>
        <div class="small muted mb-2">${d.id ? 'Сүүлд хадгалсан: ' + UI.fmtDate(d.updatedAt, true) : 'Шинэ сэдэв — хадгалаагүй'}${dirty ? '<br><b style="color:var(--orange)">● Хадгалаагүй өөрчлөлт байна</b>' : ''}</div>
        <div class="stack">
          <button class="btn btn-ghost" data-save>${icon('save')}Ноорог болгон хадгалах</button>
          <button class="btn btn-ghost" data-preview>${icon('eye')}Сурагчийн харагдацаар үзэх</button>
          ${d.status === 'published' ? `<button class="btn btn-green" data-publish>${icon('save')}Хадгалж шинэчлэх</button><button class="btn btn-ghost" data-unpublish>${icon('eyeOff')}Нийтлэлээс буцаах</button>` : `<button class="btn btn-gold" data-publish>${icon('send')}Нийтлэх</button>`}
          ${d.id ? `<button class="btn btn-ghost btn-sm" data-dup>${icon('copy')}Хуулбарлаж дахин ашиглах</button>${d.status !== 'archived' ? `<button class="btn btn-ghost btn-sm" data-archive>${icon('archive')}Архивлах</button>` : ''}` : ''}
        </div></div>
      <div class="card"><h4>Агуулгын бүрдэл</h4>${kinds.map((k) => `<div class="row small mb-1"><span style="color:${Store.hasSection(d, k) ? 'var(--green)' : 'var(--line-2)'}">${icon(Store.hasSection(d, k) ? 'checkCircle' : 'x')}</span><span class="grow">${Store.TASKS[k].label}</span><span class="muted">${Store.topicXP(d, k)} XP</span></div>`).join('')}</div>
      <div class="card small muted">${icon('user')} ${esc(Store.BRAND.teacher)}<br>${esc(Store.BRAND.school)}</div>`;
  }

  V.tEditor = {
    title: (ctx) => (ctx.params.id ? 'Сэдэв засварлах' : 'Шинэ сэдэв үүсгэх'),
    render(ctx) {
      if (ctx.params.id && !Store.topic(ctx.params.id)) return `<div class="card empty"><h3>Сэдэв олдсонгүй</h3><a class="btn" href="#/t/topics">Буцах</a></div>`;
      return `<div class="page-head"><div><a href="#/t/topics" class="small">${icon('left')} Сэдвүүд</a><h1 id="edTitle">${ctx.params.id ? esc(Store.topic(ctx.params.id).title) : 'Шинэ сэдэв үүсгэх'}</h1><p>Сэдвийн мэдээлэл, даалгавар, хугацаа, оноог тохируулна. AI туслахыг ашиглаж болно.</p></div></div>
        <div class="editor-layout"><div id="edMain"></div><aside class="editor-side" id="edSide"></aside></div>`;
    },
    mount(el, ctx) {
      const main = el.querySelector('#edMain'); if (!main) return;
      const side = el.querySelector('#edSide');
      let d = ctx.params.id ? clone(Store.topic(ctx.params.id)) : Store.blankTopic();
      d.xp = Object.assign({}, Store.settings().xp, d.xp || {});
      d._aiNotes = '';
      let dirty = false;
      const open = new Set(ctx.params.id ? [] : ['intro']);
      function applySession(n) {
        const prev = d.session ? Store.planTopic(d.session) : null;
        d.session = n;
        if (!n) return;
        const p = Store.planTopic(n);
        if (!d.title.trim() || (prev && d.title === prev.en)) { d.title = p.en; el.querySelector('#edTitle').textContent = p.en; }
        if (!d.description.trim() || (prev && d.description === prev.mn)) d.description = p.mn;
        const sd = Store.sessionDate(n); d.lessonDate = Store.dayKey(sd);
        const due = new Date(sd); due.setDate(due.getDate() + 6); d.dueDate = Store.dayKey(due);
      }
      if (!ctx.params.id && ctx.query.session) { applySession(+ctx.query.session); dirty = true; }

      function draw() {
        main.querySelectorAll('details[data-sect]').forEach((x) => { if (x.open) open.add(x.dataset.sect); else open.delete(x.dataset.sect); });
        const y = window.scrollY;
        main.innerHTML = editorBody(d, open);
        drawSide();
        window.scrollTo(0, y);
        AI.status().then((s) => { const m = main.querySelector('#aiMode'); if (m) m.innerHTML = s.connected ? `<span class="chip chip-green">${icon('sparkles')} Claude AI холбогдсон</span>` : `<span class="chip chip-orange" title="Бодит AI холбогдоогүй тул загварчилсан жишээ ашиглана">${icon('info')} Demo горим — загварчилсан жишээ</span>`; });
      }
      function drawSide() { side.innerHTML = editorSide(d, dirty); }
      function touch() { if (!dirty) { dirty = true; drawSide(); } }
      function clean() { const c = clone(d); delete c._aiNotes; return c; }

      main.addEventListener('input', onEdit); main.addEventListener('change', onEdit);
      function onEdit(e) {
        const x = e.target;
        if (x.matches('[data-review]')) { d.aiReviewed = x.checked; touch(); if (x.checked) { UI.toast('Баталгаажууллаа. Одоо нийтлэх боломжтой.', 'ok'); draw(); } return; }
        if (x.matches('[data-cls]')) { const id = x.dataset.cls; d.classIds = x.checked ? Array.from(new Set(d.classIds.concat(id))) : d.classIds.filter((c) => c !== id); touch(); return; }
        if (x.matches('[data-session]')) { if (e.type === 'change') { applySession(x.value ? +x.value : null); touch(); draw(); } return; }
        if (!x.dataset.k) return;
        if (x.type === 'radio' && !x.checked) return;
        const v = x.dataset.num !== undefined ? Number(x.value) : x.value;
        setPath(d, x.dataset.k, v);
        if (x.dataset.k === 'title') el.querySelector('#edTitle').textContent = x.value || 'Шинэ сэдэв үүсгэх';
        if (x.dataset.k !== '_aiNotes') touch();
        if (e.type === 'change' && /^(vocab|questions|game|pairWork|rolePlay|shadowing|creative|xp)/.test(x.dataset.k)) drawSide();
      }

      main.addEventListener('click', (e) => {
        const g = (s) => e.target.closest(s); let b;
        if ((b = g('[data-add]'))) { e.preventDefault(); const p = b.dataset.add; getPath(d, p).push(LIST_TPL[p]()); touch(); draw(); const ins = main.querySelectorAll('[data-k^="' + p + '."]'); if (ins.length) ins[ins.length - (p === 'game.items' ? 5 : p === 'vocab' ? 4 : 1)].focus(); return; }
        if ((b = g('[data-del]'))) { e.preventDefault(); const ks = b.dataset.del.split('.'); const i = +ks.pop(); getPath(d, ks.join('.')).splice(i, 1); touch(); draw(); return; }
        if ((b = g('[data-emoji]'))) { d.emoji = b.dataset.emoji; touch(); draw(); return; }
        if ((b = g('[data-cover]'))) { d.cover = +b.dataset.cover; touch(); draw(); return; }
        if ((b = g('[data-example]'))) { d.title = b.dataset.example; el.querySelector('#edTitle').textContent = d.title; touch(); draw(); return; }
        if (g('[data-ai]')) { runAI(); return; }
      });

      async function runAI() {
        if (!d.title.trim()) { UI.toast('Эхлээд сэдвийн нэрийг оруулна уу.', 'err'); main.querySelector('[data-k=title]').focus(); return; }
        const hasContent = d.vocab.length || d.questions.length || d.intro;
        const m = UI.modal({ title: 'AI даалгавар боловсруулж байна…', body: `<div class="center pad-lg"><div class="icon-badge" style="margin:0 auto;width:70px;height:70px;border-radius:50%;animation:pulse 1.4s infinite">${icon('sparkles', 'icon-lg')}</div><p class="mt-2"><b>"${esc(d.title)}"</b> сэдэвт ${esc(d.level)} түвшний материал бэлтгэж байна…</p><p class="small muted" id="aiWait"></p></div>` });
        AI.status().then((s) => { const w = m.el.querySelector('#aiWait'); if (w) w.textContent = s.connected ? 'Claude AI ажиллаж байна. Ихэвчлэн 15–60 секунд үргэлжилнэ.' : 'Demo горим: бодит AI холбогдоогүй тул загварчилсан жишээ бэлтгэж байна.'; });
        let res;
        try { res = await AI.generateTopic({ title: d.title, goal: d.goal, level: d.level, description: d.description, notes: d._aiNotes, grade: 6 }); }
        catch (err) { m.close(); UI.toast('AI алдаа: ' + err.message + '. Дахин оролдох эсвэл Тохиргоонд demo горим сонгоно уу.', 'err', 6000); return; }
        m.close();
        const g = res.data;
        const summary = [['Шинэ үг', (g.vocab || []).length], ['Ярианы асуулт', (g.questions || []).length], ['Өгүүлбэр эхлүүлэх загвар', (g.starters || []).length], ['Тоглоомын асуулт', ((g.game || {}).items || []).length], ['Хосын ярилцлагын мөр', ((g.pairWork || {}).lines || []).length], ['Дүр', ((g.rolePlay || {}).roles || []).length], ['Shadowing өгүүлбэр', ((g.shadowing || {}).lines || []).length], ['Амжилтын шалгуур', (g.criteria || []).length]];
        UI.modal({
          title: 'AI-ийн боловсруулсан материал', wide: true,
          body: `${res.source === 'claude' ? `<div class="notice notice-ok mb-2">${icon('sparkles')}<span>Claude AI (${esc(res.model || '')}) боловсруулсан. Нийтлэхээс өмнө заавал хянана уу.</span></div>`
            : `<div class="notice notice-warn mb-2">${icon('info')}<span><b>Demo горим:</b> бодит AI холбогдоогүй тул ${res.matched ? 'урьдчилан бэлтгэсэн загварчилсан жишээ' : 'ерөнхий загвар дээр суурилсан жишээ'} ашиглалаа. Бодит AI-г идэвхжүүлэх заавар README файлд бий.</span></div>`}
            <h3>${esc(g.emoji || '')} ${esc(d.title)}</h3><p class="muted">${esc(g.intro || '')}</p>
            <div class="grid grid-4 mb-2">${summary.map(([l, n]) => `<div class="card" style="padding:.8rem"><div class="stat-val" style="font-size:1.3rem">${n}</div><div class="stat-lbl">${l}</div></div>`).join('')}</div>
            <h4>Шинэ үгс</h4><div class="row mb-2">${(g.vocab || []).map((v) => `<span class="chip chip-purple">${esc(v.word)} — ${esc(v.mn)}</span>`).join('')}</div>
            <h4>Ярианы асуултууд</h4><ol>${(g.questions || []).map((q) => '<li>' + esc(q) + '</li>').join('')}</ol>
            ${hasContent ? `<div class="notice notice-warn">${icon('alert')}<span>Энэ сэдэвт агуулга аль хэдийн байна. "Оруулах" дарвал нэр, анги, огноо, онооноос бусад агуулгыг шинэ материалаар солино.</span></div>` : ''}`,
          actions: [{ label: 'Болих', close: true }, {
            label: 'Засварлагчид оруулах', cls: 'btn-purple', icon: 'check', onClick: () => {
              ['intro', 'vocab', 'questions', 'starters', 'game', 'pairWork', 'rolePlay', 'shadowing', 'creative', 'instructions', 'criteria'].forEach((k) => { if (g[k] != null) d[k] = clone(g[k]); });
              if (!d.goal && g.goal) d.goal = g.goal; if (!d.description && g.description) d.description = g.description;
              if (g.emoji) d.emoji = g.emoji; if (g.cover != null) d.cover = g.cover;
              d.shadowing.mediaUrl = d.shadowing.mediaUrl || '';
              d.aiGenerated = true; d.aiReviewed = false; d.aiSource = res.source;
              ['intro', 'vocab', 'questions'].forEach((k) => open.add(k));
              touch(); draw();
              UI.toast('Материалыг оруулав. Хянаж засаад баталгаажуулна уу. ✏️', 'ok', 4500);
            },
          }],
        });
      }

      function persist(status) {
        const c = clean();
        if (status) c.status = status;
        if (status === 'published') c.publishedAt = new Date().toISOString();
        const isNew = !c.id;
        const saved = Store.saveTopic(c);
        d = clone(saved); d._aiNotes = ''; dirty = false;
        if (isNew) history.replaceState(null, '', '#/t/topic/' + saved.id + '/edit');
        return saved;
      }

      side.addEventListener('click', async (e) => {
        const g = (s) => e.target.closest(s);
        if (g('[data-save]')) {
          if (!d.title.trim()) return UI.toast('Сэдвийн нэрийг оруулна уу.', 'err');
          const keep = d.status === 'published' ? null : (d.status === 'archived' ? 'archived' : (d.status === 'unpublished' ? 'unpublished' : 'draft'));
          if (d.status === 'published' && !(await UI.confirm('Нийтлэгдсэн сэдэв', 'Энэ сэдэв нийтлэгдсэн байна. Ноорог болгон хадгалвал сурагчдад харагдахаа болино. Үргэлжлүүлэх үү?', 'Ноорог болгох', 'btn-purple'))) return;
          persist(keep || 'draft'); UI.toast('Ноорог болгон хадгаллаа. 💾', 'ok'); draw();
        }
        if (g('[data-publish]')) {
          const err = publishCheck(d); if (err) return UI.toast(err, 'err', 5000);
          const was = d.status; persist('published');
          UI.toast(was === 'published' ? 'Шинэчлэгдлээ — сурагчид шинэ хувилбарыг харна.' : '"' + d.title + '" нийтлэгдлээ! Сурагчдын хэсэгт харагдана. 🚀', 'ok', 4500); draw();
        }
        if (g('[data-unpublish]')) { persist('unpublished'); UI.toast('Нийтлэлээс буцаалаа.'); draw(); }
        if (g('[data-archive]')) { if (dirty) persist(); if (await topicAction('archive', Store.topic(d.id))) App.go('/t/topics?f=archived'); }
        if (g('[data-dup]')) { if (dirty) persist(); const c = Store.duplicateTopic(d.id); UI.toast('Хуулбар үүслээ.', 'ok'); App.go('/t/topic/' + c.id + '/edit'); }
        if (g('[data-preview]')) previewModal(clean());
      });
      draw();
      if (ctx.query.ai && !ctx.params.id) setTimeout(() => { const t = main.querySelector('[data-k=title]'); t && t.focus(); UI.toast('Сэдвийн нэрээ бичээд "AI-аар даалгавар боловсруулах" товч дарна уу.', '', 4500); }, 200);
      const warn = (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } };
      window.addEventListener('beforeunload', warn);
      return () => window.removeEventListener('beforeunload', warn);
    },
  };

  function previewModal(t) {
    let cleanup = null;
    UI.modal({
      title: 'Сурагчийн харагдацаар урьдчилан үзэх', wide: true,
      body: `<div class="preview-bar">${icon('eye')} Урьдчилан харах горим — сурагчид яг ингэж харна. Энд оноо бүртгэгдэхгүй.</div>${V.topicHeader(t)}<div id="player"></div>`,
      mount: (m) => { cleanup = V.topicPlayer(m, t, { preview: true }); },
      onClose: () => cleanup && cleanup(),
    });
  }

  V.tPreview = {
    title: 'Урьдчилан үзэх',
    render(ctx) {
      const t = Store.topic(ctx.params.id);
      if (!t) return '<div class="card empty">Сэдэв олдсонгүй</div>';
      return `<div class="preview-bar">${icon('eye')} Сурагчийн харагдацаар урьдчилан үзэж байна · ${UI.statusChip(t.status)} · Анги: ${esc(className(t.classIds))}<span class="grow"></span><a class="btn btn-sm btn-purple" href="#/t/topic/${t.id}/edit">${icon('edit')}Засварлах</a></div>${V.topicHeader(t)}<div id="player"></div>`;
    },
    mount(el, ctx) { const t = Store.topic(ctx.params.id); if (t) return V.topicPlayer(el, t, { preview: true, tab: ctx.query.tab }); },
  };

  /* =========================================================
     Clips (Movie & Shadowing club)
     ========================================================= */
  V.tClips = {
    title: 'Кино ба Shadowing клуб',
    render() {
      const list = Store.clips();
      return `<div class="page-head"><div><h1>Кино ба Shadowing клуб</h1><p>Богино бичлэг, аудио, видео холбоос болон асуултуудыг нэмнэ.</p></div><a class="btn btn-purple" href="#/t/clip/new">${icon('plus')}Шинэ бичлэг нэмэх</a></div>
        <div class="notice notice-info mb-2">${icon('shield')}<span>Зөвхөн зохиогчийн эрхийн зөвшөөрөлтэй, сургалтад ашиглах боломжтой контент (жишээ нь өөрийн бичлэг, Creative Commons, сургалтын зориулалттай суваг) оруулна уу.</span></div>
        ${list.length ? `<div class="grid grid-auto">${list.map((c, i) => `<div class="card topic-card"><div class="topic-cover cv-${(i + 4) % 6}"><span class="emoji">${c.emoji || '🎬'}</span><h3>${esc(c.title)}</h3></div>
          <div class="topic-body"><div class="row">${UI.statusChip(c.status)}<span class="chip chip-gray">${esc(className(c.classIds))}</span></div><p>${esc(c.description)}</p>
          <div class="row small muted">${c.url ? icon('link') + ' холбоостой' : icon('volume') + ' текст + дуут уншлага'} · ${Store.submissions().filter((s) => s.clipId === c.id).length} ажил</div>
          <div class="row"><a class="btn btn-ghost btn-sm" href="#/t/clip/${c.id}/edit">${icon('edit')}Засах</a><button class="btn btn-ghost btn-sm" data-toggle="${c.id}">${icon(c.status === 'published' ? 'eyeOff' : 'send')}${c.status === 'published' ? 'Буцаах' : 'Нийтлэх'}</button><button class="btn btn-ghost btn-icon btn-sm" data-delclip="${c.id}" style="color:var(--red)" aria-label="Устгах">${icon('trash')}</button></div></div></div>`).join('')}</div>` : `<div class="card empty">${icon('film')}<p>Бичлэг алга.</p></div>`}`;
    },
    mount(el) {
      el.addEventListener('click', async (e) => {
        const t = e.target.closest('[data-toggle]');
        if (t) { const c = Store.clip(t.dataset.toggle); c.status = c.status === 'published' ? 'unpublished' : 'published'; Store.saveClip(c); UI.toast(c.status === 'published' ? 'Нийтэллээ.' : 'Нийтлэлээс буцаалаа.', 'ok'); App.render(); }
        const d = e.target.closest('[data-delclip]');
        if (d && (await UI.confirm('Устгах уу?', 'Энэ бичлэгийг устгана.', 'Устгах'))) { Store.deleteClip(d.dataset.delclip); App.render(); }
      });
    },
  };

  V.tClipEditor = {
    title: (ctx) => (ctx.params.id ? 'Бичлэг засварлах' : 'Шинэ бичлэг нэмэх'),
    render(ctx) { return `<div class="page-head"><div><a href="#/t/clips" class="small">${icon('left')} Кино клуб</a><h1>${ctx.params.id ? 'Бичлэг засварлах' : 'Шинэ бичлэг нэмэх'}</h1></div></div><div class="editor-layout"><div id="cMain"></div><aside class="editor-side" id="cSide"></aside></div>`; },
    mount(el, ctx) {
      let d = ctx.params.id ? clone(Store.clip(ctx.params.id) || {}) : { id: null, classIds: Store.classes().map((c) => c.id), status: 'draft', title: '', emoji: '🎬', url: '', license: '', description: '', transcript: '', vocab: [], shadowLines: [], questions: [], xp: Store.settings().xp.movie, teacherId: 't-anna' };
      const main = el.querySelector('#cMain'), side = el.querySelector('#cSide');
      function draw() {
        main.innerHTML = `<div class="card mb-2">${field(d, 'title', 'Гарчиг *')}<div class="grid grid-3">${field(d, 'emoji', 'Дүрс (emoji)')}${field(d, 'xp', 'XP оноо', { type: 'number', num: true })}<div class="field"><span class="lbl">Анги</span>${Store.classes('t-anna').map((c) => `<label class="check"><input type="checkbox" data-cls="${c.id}" ${d.classIds.includes(c.id) ? 'checked' : ''}> ${esc(c.name)}</label>`).join('')}</div></div>
            ${field(d, 'url', 'Аудио / видео холбоос', { type: 'url', ph: 'https://www.youtube.com/watch?v=…  эсвэл  https://…/audio.mp3' })}<div id="emb" class="mb-2">${UI.mediaEmbed(d.url)}</div>
            ${field(d, 'license', 'Эх сурвалж ба зөвшөөрөл', { ph: 'Жишээ: Багшийн өөрийн бичлэг / CC BY 4.0 …' })}
            ${field(d, 'description', 'Тайлбар', { area: true, rows: 2 })}${field(d, 'transcript', 'Яриа / транскрипт', { area: true, rows: 6, hint: 'Холбоос байхгүй үед сурагч энэ текстийг дуут уншлагаар сонсоно.' })}</div>
          <div class="card mb-2"><h3>Шинэ үг, хэллэг</h3>${d.vocab.map((v, i) => `<div class="list-row" style="grid-template-columns:1fr 1fr 1.5fr auto"><input type="text" data-k="vocab.${i}.word" value="${esc(v.word)}" placeholder="word / phrase"><input type="text" data-k="vocab.${i}.mn" value="${esc(v.mn)}" placeholder="утга"><input type="text" data-k="vocab.${i}.example" value="${esc(v.example || '')}" placeholder="example"><button class="btn btn-ghost btn-icon" data-del="vocab.${i}">${icon('trash')}</button></div>`).join('')}<button class="btn btn-ghost btn-sm" data-add="vocab">${icon('plus')}Үг нэмэх</button></div>
          <div class="grid grid-2"><div class="card"><h3>Shadowing мөрүүд</h3>${strList(d, 'shadowLines', 'Line to shadow', 'Мөр нэмэх')}</div><div class="card"><h3>Асуултууд</h3>${strList(d, 'questions', 'Question', 'Асуулт нэмэх')}</div></div>`;
        side.innerHTML = `<div class="card"><div class="row between mb-2"><b>Төлөв</b>${UI.statusChip(d.status)}</div><div class="stack"><button class="btn btn-ghost" data-s="draft">${icon('save')}Ноорог хадгалах</button><button class="btn btn-gold" data-s="published">${icon('send')}${d.status === 'published' ? 'Хадгалж шинэчлэх' : 'Нийтлэх'}</button></div></div>`;
      }
      main.addEventListener('input', (e) => {
        const x = e.target;
        if (x.matches('[data-cls]')) { d.classIds = x.checked ? Array.from(new Set(d.classIds.concat(x.dataset.cls))) : d.classIds.filter((c) => c !== x.dataset.cls); return; }
        if (!x.dataset.k) return; setPath(d, x.dataset.k, x.dataset.num !== undefined ? Number(x.value) : x.value);
        if (x.dataset.k === 'url') main.querySelector('#emb').innerHTML = UI.mediaEmbed(x.value);
      });
      main.addEventListener('change', (e) => { if (e.target.matches('[data-cls]')) main.dispatchEvent(new Event('input')); });
      main.addEventListener('click', (e) => {
        const a = e.target.closest('[data-add]'); if (a) { const arr = getPath(d, a.dataset.add); arr.push(a.dataset.add === 'vocab' ? { word: '', mn: '', example: '' } : ''); draw(); }
        const r = e.target.closest('[data-del]'); if (r) { const ks = r.dataset.del.split('.'); const i = +ks.pop(); getPath(d, ks.join('.')).splice(i, 1); draw(); }
      });
      side.addEventListener('click', (e) => {
        const b = e.target.closest('[data-s]'); if (!b) return;
        if (!d.title.trim()) return UI.toast('Гарчиг оруулна уу.', 'err');
        if (b.dataset.s === 'published') {
          if (!d.classIds.length) return UI.toast('Анги сонгоно уу.', 'err');
          if (!d.shadowLines.filter((x) => x.trim()).length || !d.questions.filter((x) => x.trim()).length) return UI.toast('Дор хаяж нэг shadowing мөр болон асуулт оруулна уу.', 'err');
        }
        d.status = b.dataset.s; d.shadowLines = d.shadowLines.filter((x) => x.trim()); d.questions = d.questions.filter((x) => x.trim());
        const s = Store.saveClip(d); d = clone(s);
        UI.toast(d.status === 'published' ? 'Нийтэллээ — сурагчдын Кино клубт харагдана.' : 'Хадгаллаа.', 'ok');
        App.go('/t/clips');
      });
      draw();
    },
  };

  /* =========================================================
     Reviews
     ========================================================= */
  V.tReviews = {
    title: 'Ажил хянах',
    render(ctx) {
      const f = ctx.query.f || 'submitted', cls = ctx.query.c || '', tp = ctx.query.t || '';
      let list = Store.submissions(f === 'all' ? {} : { status: f });
      if (cls) list = list.filter((s) => (Store.student(s.studentId) || {}).classId === cls);
      if (tp) list = list.filter((s) => s.topicId === tp || s.clipId === tp);
      const all = Store.submissions();
      const n = (s) => all.filter((x) => x.status === s).length;
      const q = (k, v) => { const o = Object.assign({ f, c: cls, t: tp }, { [k]: v }); return '#/t/reviews?' + new URLSearchParams(o).toString(); };
      return `<div class="page-head"><div><h1>Ажил хянах</h1><p>Бичлэг сонсож, санал хүсэлт өгч, төлөвийг өөрчилнө. Санал хүсэлт зөвхөн тухайн сурагчид харагдана.</p></div></div>
        <div class="row between mb-2"><div class="row">${[['submitted', 'Хянаагүй', n('submitted')], ['reviewed', 'Хянасан', n('reviewed')], ['redo', 'Дахин хийх', n('redo')], ['all', 'Бүгд', all.length]].map(([k, l, c]) => `<a class="chip ${f === k ? 'active' : ''}" href="${q('f', k)}">${l} · ${c}</a>`).join('')}</div>
          <div class="row"><select id="rc" style="width:auto"><option value="">Бүх анги</option>${Store.classes().map((c) => `<option value="${c.id}" ${cls === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>
          <select id="rt" style="width:auto;max-width:220px"><option value="">Бүх сэдэв</option>${Store.topics().concat(Store.clips()).map((t) => `<option value="${t.id}" ${tp === t.id ? 'selected' : ''}>${esc(t.title)}</option>`).join('')}</select></div></div>
        <div class="card">${list.length ? list.map(reviewRow).join('') : `<div class="empty">${icon('inbox')}<p>Энд харуулах ажил алга.</p></div>`}</div>`;
    },
    mount(el, ctx) {
      const go = () => App.go('/t/reviews?' + new URLSearchParams({ f: ctx.query.f || 'submitted', c: el.querySelector('#rc').value, t: el.querySelector('#rt').value }).toString());
      el.querySelector('#rc').addEventListener('change', go); el.querySelector('#rt').addEventListener('change', go);
    },
  };

  V.tReview = {
    title: 'Ажил хянах',
    render(ctx) {
      const x = Store.submission(ctx.params.id);
      if (!x) return '<div class="card empty">Ажил олдсонгүй</div>';
      const s = Store.student(x.studentId) || {}, t = Store.subTarget(x);
      const p = Store.progress(s.id);
      const bonusGiven = !!p.completed['bonus:' + x.id];
      const QUICK = ['Great job! Clear voice. 🌟', 'Good ideas! Try to use more new words.', 'Nice! Remember to give a reason with "because".', 'Speak a little slower and louder next time.', 'Excellent pronunciation! 👏', 'Please record again — answer all parts of the question.'];
      const pending = Store.submissions({ status: 'submitted' }).filter((y) => y.id !== x.id);
      return `<div class="page-head"><div><a href="#/t/reviews" class="small">${icon('left')} Ажлын жагсаалт</a><h1>${esc(s.short)} — ${esc(t.title || '')}</h1><p>${esc(Store.kindLabel(x.kind))} · ${UI.fmtDate(x.createdAt, true)} · ${UI.statusChip(x.status)}</p></div>
        ${pending.length ? `<a class="btn btn-ghost" href="#/t/review/${pending[0].id}">Дараагийн хянаагүй ажил ${icon('arrowRight')}</a>` : ''}</div>
      <div class="grid grid-3">
        <div class="stack" style="grid-column:span 2">
          <div class="card"><div class="row mb-2">${UI.avatar(s, 'avatar-lg')}<div><h3 class="mb-0">${esc(s.name)}</h3><div class="small muted">${esc((Store.cls(s.classId) || {}).name || '')} · ${Store.xpTotal(s.id)} XP</div></div></div>
            <div class="notice notice-info mb-2">${icon('chat')}<span><b>Асуулт / даалгавар:</b> ${esc(x.question || '')}</span></div>
            ${x.audioId ? `<label class="lbl">🎙️ Бичлэг (${UI.fmtTime(x.duration)})</label><div id="aud" class="mb-2"><button class="btn btn-purple" data-load>${icon('play')}Бичлэг сонсох</button></div>` : `<div class="notice notice-warn mb-2">${icon('info')}<span>${x.demo ? 'Demo жишээ ажил — аудио бичлэггүй.' : 'Энэ ажилд аудио бичлэг хавсаргаагүй.'}</span></div>`}
            ${x.text ? `<label class="lbl">Сурагчийн бичсэн текст</label><div style="white-space:pre-wrap;background:var(--bg);padding:1rem;border-radius:12px">${esc(x.text)}</div>` : ''}
            ${x.text ? `<div class="mt-2" id="autoFix"></div>` : ''}</div>
          <div class="card"><h3>Санал хүсэлт</h3>
            <div class="row mb-1">${QUICK.map((q) => `<button class="chip chip-purple" data-quick="${esc(q)}">${esc(q)}</button>`).join('')}</div>
            <textarea id="fb" rows="4" placeholder="Сурагчид өгөх санал хүсэлт…">${esc(x.feedback || '')}</textarea>
            <h4 class="mt-2">Ахицын ажиглалт <span class="small muted" style="font-weight:600">(хөтөлбөрийн үнэлгээний шалгуур · заавал биш)</span></h4>
            <div class="rubric">${Store.RUBRIC.map((r) => `<div class="rub-row"><span class="rub-l">${esc(r.label)}</span><div class="row" style="gap:.3rem">${[1, 2, 3, 4].map((lv) => `<button class="chip ${(x.rubric || {})[r.id] === lv ? 'active' : ''}" data-rub="${r.id}" data-lv="${lv}">${Store.RUBRIC_LEVELS[lv]}</button>`).join('')}</div></div>`).join('')}</div>
            <div class="hint">Сурагчдыг хооронд нь харьцуулахгүй — тухайн сурагчийн өөрийн ахицыг тэмдэглэнэ.</div>
            <h4 class="mt-2">🎙️ Аман (дуут) санал хүсэлт</h4>
            ${x.feedbackAudioId ? `<div class="notice notice-ok mb-1">${icon('checkCircle')}<span>Дуут санал хүсэлт хадгалагдсан. Шинээр бичвэл солигдоно.</span><button class="btn btn-ghost btn-sm" data-playfb>${icon('play')}Сонсох</button></div>` : ''}
            <div id="fbRec"></div>
            <div class="grid grid-3 mt-2">
              <div class="field"><label class="lbl" for="stt">Төлөв</label><select id="stt"><option value="reviewed" ${x.status !== 'redo' ? 'selected' : ''}>Хянасан</option><option value="redo" ${x.status === 'redo' ? 'selected' : ''}>Дахин хийлгэх</option><option value="submitted" ${x.status === 'submitted' ? '' : ''}>Хянаагүй хэвээр</option></select></div>
              <div class="field"><label class="lbl" for="bxp">Нэмэлт XP (0–20)</label><input id="bxp" type="number" min="0" max="20" value="${bonusGiven ? x.bonusXP : 0}" ${bonusGiven ? 'disabled' : ''}><div class="hint">${bonusGiven ? 'Нэмэлт оноо аль хэдийн олгосон (давхардуулахгүй).' : 'Нэг ажилд зөвхөн нэг удаа.'}</div></div>
              <div class="field"><label class="lbl" for="bdg">Амжилтын тэмдэг олгох</label><select id="bdg"><option value="">—</option>${Store.BADGES.filter((b) => !p.badges.some((y) => y.id === b.id)).map((b) => `<option value="${b.id}">${b.emoji} ${esc(b.name)}</option>`).join('')}</select></div>
            </div>
            <button class="btn btn-green" data-savefb>${icon('save')}Хадгалах</button>
            <div class="hint mt-1">${icon('lock')} Энэ санал хүсэлт болон бичлэгийг зөвхөн тухайн сурагч болон багш харна.</div></div>
        </div>
        <div class="stack"><div class="card"><h3>${esc(s.short)}-ийн бусад ажил</h3>${Store.submissions({ studentId: s.id }).filter((y) => y.id !== x.id).slice(0, 6).map((y) => `<a class="line-item small" href="#/t/review/${y.id}" style="text-decoration:none;color:inherit"><span class="txt">${esc((Store.subTarget(y)).title || '')}<br><span class="muted">${UI.fmtDate(y.createdAt)}</span></span>${UI.statusChip(y.status)}</a>`).join('') || '<p class="muted small">Өөр ажил алга.</p>'}</div>
          <a class="btn btn-ghost" href="#/t/student/${s.id}">${icon('user')}Сурагчийн ахиц харах</a></div>
      </div>`;
    },
    mount(el, ctx) {
      const x = Store.submission(ctx.params.id); if (!x) return;
      const rubric = Object.assign({}, x.rubric || {});
      const fbRec = UI.recorder(el.querySelector('#fbRec'), { maxSec: 90 });
      const af = el.querySelector('#autoFix');
      if (af) { const c = AI.correct(x.text.split('\n')[0]); if (c) af.innerHTML = `<div class="fix"><b>Санал болгох засвар (автомат шалгалт):</b><br><del>${esc(c.original)}</del><br><ins>${esc(c.improved)}</ins><div class="small muted mt-1">${esc(c.note)}</div></div>`; }
      el.addEventListener('click', async (e) => {
        if (e.target.closest('[data-load]')) {
          const b = await AudioDB.get(x.audioId).catch(() => null);
          el.querySelector('#aud').innerHTML = b ? `<audio controls autoplay src="${URL.createObjectURL(b)}" style="width:100%"></audio>` : `<div class="notice notice-err">${icon('alert')}<span>Бичлэг энэ төхөөрөмж дээр олдсонгүй. Demo хувилбарт бичлэг зөвхөн бичсэн хөтөч дотор хадгалагдана.</span></div>`;
        }
        const q = e.target.closest('[data-quick]'); if (q) { const f = el.querySelector('#fb'); f.value = (f.value ? f.value.trimEnd() + ' ' : '') + q.dataset.quick; f.focus(); }
        const rb = e.target.closest('[data-rub]');
        if (rb) { const id = rb.dataset.rub, lv = +rb.dataset.lv; rubric[id] = rubric[id] === lv ? 0 : lv; el.querySelectorAll(`[data-rub="${id}"]`).forEach((b) => b.classList.toggle('active', +b.dataset.lv === rubric[id])); }
        if (e.target.closest('[data-playfb]')) V.playAudio(x.feedbackAudioId);
        if (e.target.closest('[data-savefb]')) {
          const status = el.querySelector('#stt').value;
          const fb = el.querySelector('#fb').value.trim();
          if (status !== 'submitted' && !fb && !fbRec.blob) return UI.toast('Бичгээр эсвэл дуут санал хүсэлт өгнө үү.', 'err');
          if (fbRec.blob) { try { await AudioDB.put('fb-' + x.id, fbRec.blob); x.feedbackAudioId = 'fb-' + x.id; x.feedbackAudioDur = fbRec.duration; } catch (er) { UI.toast('Дуут санал хүсэлт хадгалахад алдаа гарлаа.', 'err'); } }
          x.rubric = rubric;
          const bxpEl = el.querySelector('#bxp');
          const bonus = bxpEl.disabled ? 0 : Math.min(20, Math.max(0, Number(bxpEl.value) || 0));
          const res = Store.reviewSubmission(x.id, Object.assign({ status, feedback: fb }, bonus ? { bonusXP: bonus } : {}));
          const bd = el.querySelector('#bdg').value;
          if (bd && Store.awardBadge(x.studentId, bd)) UI.toast('Амжилтын тэмдэг олголоо 🏅', 'ok');
          UI.toast('Хадгаллаа' + (res && res.awarded ? ' · +' + res.awarded + ' XP олголоо' : '') + '. ✅', 'ok');
          const next = Store.submissions({ status: 'submitted' })[0];
          App.go(next ? '/t/review/' + next.id : '/t/reviews?f=reviewed');
        }
      });
      return () => fbRec.destroy();
    },
  };

  /* =========================================================
     Students
     ========================================================= */
  V.tStudents = {
    title: 'Сурагчид ба анги / бүлэг',
    render(ctx) {
      const cf = ctx.query.c || '';
      const classes = Store.classes();
      const list = Store.students(cf || undefined).slice().sort((x, y) => x.name.localeCompare(y.name));
      const showPin = ctx.query.pin === '1';
      const qs = (o) => '#/t/students?' + new URLSearchParams(Object.assign({ c: cf, pin: showPin ? '1' : '' }, o)).toString();
      return `<div class="page-head"><div><h1>Сурагчид ба анги / бүлэг</h1><p>Анги даасан багш: ${esc(Store.BRAND.teacher)} (${esc(Store.BRAND.teacherMn)}) · ${classes.length} анги / бүлэг · ${Store.students().length} сурагч</p></div>
        <div class="row"><button class="btn btn-purple" data-addst>${icon('plus')}Сурагч нэмэх</button><button class="btn btn-ghost" data-bulk>${icon('list')}Жагсаалтаар нэмэх</button></div></div>

        <div class="card mb-3"><div class="card-title"><div class="icon-badge ib-teal">${icon('school')}</div><div class="grow"><h3 class="mb-0">Анги / бүлгүүд</h3><div class="small muted">Сэдэв, уншлага, бичлэгийг анги эсвэл бүлэг тус бүрд нийтэлж болно. Жишээ: "6В анги", "Ахисан түвшний бүлэг", "Debate team".</div></div><button class="btn btn-ghost btn-sm" data-addcls>${icon('plus')}Анги / бүлэг нэмэх</button></div>
          <div class="grid grid-auto" style="grid-template-columns:repeat(auto-fill,minmax(320px,1fr))">${classes.map((c) => { const n = Store.students(c.id).length; return `<div class="line-item" style="align-items:flex-start;${cf === c.id ? 'outline:2px solid var(--purple)' : ''}"><span class="icon-badge" style="width:38px;height:38px">${icon('users')}</span><span class="txt"><a href="${qs({ c: c.id })}">${esc(c.name)}</a><br><span class="small muted" style="font-weight:600">${esc(c.note || '—')} · ${n} сурагч</span></span>
            <button class="btn btn-ghost btn-icon btn-sm" data-editcls="${c.id}" title="Засах">${icon('edit')}</button>${classes.length > 1 ? `<button class="btn btn-ghost btn-icon btn-sm" data-delcls="${c.id}" title="Устгах" style="color:var(--red)">${icon('trash')}</button>` : ''}</div>`; }).join('')}</div></div>

        <div class="notice notice-info mb-2">${icon('shield')}<span>Сурагч бүр өөрийн <b>нууц кодоор</b> нэвтэрнэ. Кодыг сурагчид ганцаарчлан өгнө үү. "(demo)" тэмдэгтэй нь жишээ сурагчид — бодит сурагчдаа нэмсний дараа устгаж болно.</span></div>
        <div class="row between mb-1"><div class="row">${[['', 'Бүгд']].concat(classes.map((c) => [c.id, c.name])).map(([k, l]) => `<a class="chip ${cf === k ? 'active' : ''}" href="${qs({ c: k })}">${esc(l)}</a>`).join('')}</div>
          <a class="chip ${showPin ? 'active' : ''}" href="${qs({ pin: showPin ? '' : '1' })}">${icon(showPin ? 'eyeOff' : 'eye')} Кодыг ${showPin ? 'нуух' : 'харуулах'}</a></div>
        ${list.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Сурагч</th><th>Анги / бүлэг</th><th>Нууц код</th><th>Уулзалт</th><th>XP</th><th>Тэмдэг</th><th>Гүйцэтгэсэн</th><th>Ажил</th><th>Сүүлд идэвхтэй</th><th></th></tr></thead><tbody>
        ${list.map((s) => { const xp = Store.xpTotal(s.id), p = Store.progress(s.id), la = lastActive(s.id); return `<tr><td><a class="row" href="#/t/student/${s.id}" style="flex-wrap:nowrap">${UI.avatar(s)}<b>${esc(s.name)}</b></a></td>
          <td><select data-move="${s.id}" style="padding:.35rem .5rem;font-size:.85rem;min-width:120px" aria-label="Анги / бүлэг солих">${classes.map((c) => `<option value="${c.id}" ${s.classId === c.id ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select></td>
          <td><code>${showPin ? esc(s.pin) : '••••'}</code></td><td>${Store.attendedCount(s.id)}</td><td><b style="color:#7a5600">${xp}</b> <span class="small muted">Lv ${Store.levelOf(xp).n}</span></td>
          <td>${p.badges.map((b) => (Store.BADGES.find((x) => x.id === b.id) || {}).emoji).join(' ') || '—'}</td><td>${Object.keys(p.completed).length}</td><td>${Store.submissions({ studentId: s.id }).length}</td><td class="small">${la ? UI.fmtDate(la) : '—'}</td>
          <td class="nowrap"><button class="btn btn-ghost btn-icon btn-sm" data-editst="${s.id}" title="Засах">${icon('edit')}</button><button class="btn btn-ghost btn-icon btn-sm" data-delst="${s.id}" title="Хасах" style="color:var(--red)">${icon('trash')}</button></td></tr>`; }).join('')}
        </tbody></table></div>` : `<div class="card empty">${icon('users')}<p>Энэ анги / бүлэгт сурагч бүртгэгдээгүй байна.</p><button class="btn btn-purple" data-addst>${icon('plus')}Сурагч нэмэх</button></div>`}`;
    },
    mount(el, ctx) {
      const cf = ctx.query.c || '';
      const clsSelect = (sel) => `<select id="stCls">${Store.classes().map((c) => `<option value="${c.id}" ${c.id === sel ? 'selected' : ''}>${esc(c.name)}</option>`).join('')}</select>`;
      function form(st) {
        UI.modal({
          title: st ? 'Сурагчийн мэдээлэл засах' : 'Шинэ сурагч бүртгэх',
          body: `<div class="field"><label class="lbl" for="stName">Овог, нэр *</label><input id="stName" type="text" value="${esc(st ? st.name : '')}" placeholder="Жишээ: Б. Тэмүүлэн"></div>
            <div class="field"><label class="lbl" for="stPin">Нууц код (4–8 орон)</label><input id="stPin" type="text" inputmode="numeric" maxlength="8" value="${esc(st ? st.pin : String(Math.floor(1000 + Math.random() * 9000)))}"><div class="hint">Сурагч энэ кодоор нэвтэрнэ. Автоматаар санал болгосон кодыг өөрчилж болно.</div></div>
            <div class="field"><label class="lbl" for="stCls">Анги / бүлэг</label>${clsSelect(st ? st.classId : (cf || Store.classes()[0].id))}</div>`,
          actions: [{ label: 'Болих', close: true }, {
            label: st ? 'Хадгалах' : 'Бүртгэх', cls: 'btn-purple', icon: 'save', onClick: (m) => {
              const name = m.querySelector('#stName').value.trim(), pin = m.querySelector('#stPin').value.trim(), classId = m.querySelector('#stCls').value;
              if (!name) { UI.toast('Нэр оруулна уу.', 'err'); return false; }
              if (!/^\d{4,8}$/.test(pin)) { UI.toast('Код 4–8 оронтой тоо байна.', 'err'); return false; }
              if (st) { Store.updateStudent(st.id, { name, pin, classId }); UI.toast('Хадгаллаа.', 'ok'); }
              else { Store.addStudent(name, pin, classId); UI.toast(name + ' бүртгэгдлээ. Нууц код: ' + pin, 'ok', 5000); }
              App.render();
            },
          }],
        });
      }
      function classForm(c) {
        UI.modal({
          title: c ? 'Анги / бүлэг засах' : 'Шинэ анги / бүлэг',
          body: `<div class="field"><label class="lbl" for="cName">Нэр *</label><input id="cName" type="text" value="${esc(c ? c.name : '')}" placeholder="Жишээ: 6В анги, Ахисан түвшний бүлэг"></div>
            <div class="field"><label class="lbl" for="cNote">Тайлбар</label><input id="cNote" type="text" value="${esc(c ? c.note || '' : '')}" placeholder="Жишээ: Англи хэлний төрөлжсөн анги"></div>`,
          actions: [{ label: 'Болих', close: true }, {
            label: c ? 'Хадгалах' : 'Нэмэх', cls: 'btn-purple', icon: 'save', onClick: (m) => {
              const name = m.querySelector('#cName').value.trim(), note = m.querySelector('#cNote').value.trim();
              if (!name) { UI.toast('Нэр оруулна уу.', 'err'); return false; }
              if (c) Store.updateClass(c.id, { name, note }); else Store.addClass(name, note);
              UI.toast(c ? 'Хадгаллаа.' : '"' + name + '" нэмэгдлээ. Сурагч нэмэх эсвэл шилжүүлэх боломжтой.', 'ok', 4500); App.render();
            },
          }],
        });
      }
      el.addEventListener('change', (e) => {
        const mv = e.target.closest('[data-move]'); if (!mv) return;
        Store.updateStudent(mv.dataset.move, { classId: mv.value }); UI.toast('Шилжүүллээ: ' + Store.cls(mv.value).name, 'ok'); App.render();
      });
      el.addEventListener('click', async (e) => {
        if (e.target.closest('[data-addst]')) form(null);
        const ed = e.target.closest('[data-editst]'); if (ed) form(Store.student(ed.dataset.editst));
        if (e.target.closest('[data-addcls]')) classForm(null);
        const ec = e.target.closest('[data-editcls]'); if (ec) classForm(Store.cls(ec.dataset.editcls));
        const dc = e.target.closest('[data-delcls]');
        if (dc && (await UI.confirm('Анги / бүлэг устгах уу?', '"' + Store.cls(dc.dataset.delcls).name + '"-г устгана. Сэдэв, уншлагууд энэ ангид нийтлэгдэхээ болино.', 'Устгах'))) {
          try { Store.deleteClass(dc.dataset.delcls); UI.toast('Устгалаа.'); App.go('/t/students'); } catch (er) { UI.toast(er.message, 'err', 5000); }
        }
        const dl = e.target.closest('[data-delst]');
        if (dl) {
          const st = Store.student(dl.dataset.delst);
          if (await UI.confirm('Сурагчийг хасах уу?', st.name + ' болон түүний оноо, илгээсэн ажил, бичлэг, бүтээлүүд бүр мөсөн устна.', 'Хасах')) { Store.removeStudent(st.id); UI.toast('Хаслаа.'); App.render(); }
        }
        if (e.target.closest('[data-bulk]')) {
          UI.modal({
            title: 'Жагсаалтаар сурагч нэмэх',
            body: `<div class="field"><label class="lbl" for="stCls">Анги / бүлэг</label>${clsSelect(cf || Store.classes()[0].id)}</div>
              <p class="muted">Нэг мөрөнд нэг сурагч. Excel-ээс хуулж болно. Хүсвэл таслалын дараа код бичнэ (жишээ: <code>Б. Тэмүүлэн, 4821</code>). Код бичээгүй бол автоматаар үүснэ.</p><textarea id="bulk" rows="10" placeholder="Б. Тэмүүлэн&#10;Д. Номин, 5307&#10;…"></textarea>`,
            actions: [{ label: 'Болих', close: true }, {
              label: 'Нэмэх', cls: 'btn-purple', icon: 'plus', onClick: (m) => {
                const classId = m.querySelector('#stCls').value;
                const rows = m.querySelector('#bulk').value.split(/\r?\n/).map((r) => r.trim()).filter(Boolean);
                if (!rows.length) { UI.toast('Жагсаалт хоосон байна.', 'err'); return false; }
                const added = rows.map((r) => { const [n, pin] = r.split(/[,;\t]/).map((x) => (x || '').trim()); return Store.addStudent(n, /^\d{4,8}$/.test(pin || '') ? pin : null, classId); });
                UI.toast(added.length + ' сурагч нэмэгдлээ. "Кодыг харуулах" дарж кодуудыг харна уу.', 'ok', 5000);
                App.go('/t/students?c=' + classId + '&pin=1');
              },
            }],
          });
        }
      });
    },
  };

  V.tStudent = {
    title: 'Сурагчийн ахиц',
    render(ctx) {
      const s = Store.student(ctx.params.id); if (!s) return '<div class="card empty">Олдсонгүй</div>';
      const p = Store.progress(s.id), xp = Store.xpTotal(s.id), lv = Store.levelOf(xp);
      const topics = Store.visibleTopics(s);
      return `<div class="page-head"><div class="row">${UI.avatar(s, 'avatar-lg')}<div><a href="#/t/students" class="small">${icon('left')} Сурагчид</a><h1>${esc(s.name)}</h1><p>${esc(Store.cls(s.classId).name)} · ${xp} XP · Түвшин ${lv.n} (${lv.name})</p></div></div></div>
        <div class="grid grid-2 mb-3">${V.weekChart(Store.weekly(s.id))}
          <div class="card"><h3>Сэдвийн ахиц</h3>${topics.map((t) => { const tp = Store.topicProgress(s.id, t); return `<div class="mb-2"><div class="row between small"><b>${esc(t.title)}</b><b>${tp.pct}%</b></div><div class="progress mt-1"><span style="width:${tp.pct}%"></span></div><div class="row mt-1">${tp.kinds.map((k) => `<span class="chip ${tp.doneKinds.includes(k) ? 'chip-green' : 'chip-gray'}" style="font-size:.68rem">${Store.TASKS[k].label}</span>`).join('')}</div></div>`; }).join('') || '<p class="muted">—</p>'}</div></div>
        <div class="grid grid-2"><div class="card"><h3>Амжилтын тэмдэг</h3>
            ${Store.BADGES.map((b) => { const g = p.badges.find((x) => x.id === b.id); return `<div class="line-item"><span style="font-size:1.5rem;${g ? '' : 'filter:grayscale(1);opacity:.4'}">${b.emoji}</span><span class="txt">${esc(b.name)}<br><span class="small muted">${g ? UI.fmtDate(g.at) + (g.by === 'teacher' ? ' · багш олгосон' : ' · автомат') : esc(b.desc)}</span></span>${g ? `<button class="btn btn-ghost btn-sm" data-unbadge="${b.id}">Хасах</button>` : `<button class="btn btn-ghost btn-sm" data-badge="${b.id}">${icon('award')}Олгох</button>`}</div>`; }).join('')}</div>
          <div class="card"><h3>Илгээсэн ажил</h3>${Store.submissions({ studentId: s.id }).map(reviewRow).join('') || '<p class="muted">Ажил алга.</p>'}</div></div>
        <div class="grid grid-2 mt-3">
          <div class="card"><div class="card-title"><div class="icon-badge ib-gold">${icon('book')}</div><h3>Номын тэмдэглэл</h3></div>${Store.readingLog(s.id).map((l) => `<div class="line-item small"><span class="txt">📕 ${esc(l.title)} <span class="muted">· ${UI.fmtDate(l.at)} · ${l.minutes || 0} мин</span><br><span style="font-weight:600">${esc(l.summary)}</span></span></div>`).join('') || '<p class="muted small">Тэмдэглэл алга.</p>'}</div>
          <div class="card"><div class="card-title"><div class="icon-badge ib-orange">${icon('image')}</div><h3 class="grow">Бүтээлүүд</h3><a class="btn btn-ghost btn-sm" href="#/t/works?f=all">Галерей</a></div><div class="grid grid-2">${Store.works({ studentId: s.id }).map((w) => V.workCard(w, { showStatus: true })).join('') || '<p class="muted small">Бүтээл алга.</p>'}</div></div>
        </div>
        <div class="grid grid-2 mt-3">
          <div class="card"><div class="card-title"><div class="icon-badge ib-green">${icon('users')}</div><h3>Клубын оролцоо</h3></div>
            <p><b style="font-size:1.4rem">${Store.attendedCount(s.id)}</b> уулзалтад оролцсон (бүртгэсэн ${Object.keys(Store.state.attendance).length} уулзалтаас)</p>
            <div class="att-dots">${Store.PLAN.topics.map((pt) => { const a = Store.state.attendance[String(pt.n)]; const cls = !a ? '' : a.present.includes(s.id) ? 'yes' : 'no'; return `<span class="att-dot ${cls}" title="${pt.n}. ${esc(pt.en)}${!a ? ' — бүртгээгүй' : cls === 'yes' ? ' — оролцсон' : ' — оролцоогүй'}">${pt.n}</span>`; }).join('')}</div></div>
          <div class="card"><div class="card-title"><div class="icon-badge">${icon('smile')}</div><h3>Өөрийн үнэлгээ ба ахицын ажиглалт</h3></div>
            ${Object.entries(p.selfAssess || {}).map(([tid, a]) => { const t = Store.topic(tid); if (!t) return ''; return `<div class="line-item" style="flex-direction:column;align-items:flex-start"><b>${esc(t.title)}</b><div class="row small">${(t.criteria || []).map((c, i) => `<span title="${esc(c)}">${a.levels && a.levels[i] != null ? Store.SELF_LEVELS[a.levels[i]][0] : '·'}</span>`).join(' ')}</div>${a.learned ? `<span class="small">💡 ${esc(a.learned)}</span>` : ''}${a.difficult ? `<span class="small muted">🧩 ${esc(a.difficult)}</span>` : ''}</div>`; }).join('') || '<p class="muted small">Өөрийн үнэлгээ хийгээгүй байна.</p>'}
            ${(() => { const rs = Store.submissions({ studentId: s.id }).filter((x) => x.rubric && Object.values(x.rubric).some(Boolean)); return rs.length ? '<h4 class="mt-2">Багшийн ажиглалт</h4>' + rs.map((x) => `<div class="small mb-1"><b>${UI.fmtDate(x.createdAt)}</b> · ${Store.RUBRIC.filter((r) => x.rubric[r.id]).map((r) => esc(r.label) + ': <b>' + Store.RUBRIC_LEVELS[x.rubric[r.id]] + '</b>').join(' · ')}</div>`).join('') : ''; })()}</div>
        </div>`;
    },
    mount(el, ctx) {
      if (V.workHydrate) V.workHydrate(el);
      el.addEventListener('click', (e) => {
        const a = e.target.closest('[data-badge]'); if (a) { Store.awardBadge(ctx.params.id, a.dataset.badge); UI.toast('Тэмдэг олголоо 🏅', 'ok'); App.render(); }
        const r = e.target.closest('[data-unbadge]'); if (r) { Store.removeBadge(ctx.params.id, r.dataset.unbadge); UI.toast('Тэмдгийг хаслаа.'); App.render(); }
      });
    },
  };

  /* =========================================================
     Reports
     ========================================================= */
  V.tReports = {
    title: 'Тайлан',
    render(ctx) {
      const c = ctx.query.c || '';
      const studs = Store.students(c || undefined);
      const topics = Store.topics({ status: 'published' }).filter((t) => !c || t.classIds.includes(c));
      const subs = Store.submissions().filter((x) => studs.some((s) => s.id === x.studentId));
      const totalXP = studs.reduce((a, s) => a + Store.xpTotal(s.id), 0);
      const active = studs.filter((s) => Store.weekly(s.id).some((d) => d.value > 0)).length;
      return `<div class="page-head"><div><h1>Тайлан</h1><p>${esc(Store.BRAND.full)} · ${esc(Store.BRAND.teacher)} · ${UI.fmtDate(new Date())}</p></div>
        <div class="row no-print"><select id="rcls" style="width:auto"><option value="">Бүх анги</option>${Store.classes().map((x) => `<option value="${x.id}" ${c === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
          <button class="btn btn-ghost" data-csv="students">${icon('download')}Сурагчид CSV</button><button class="btn btn-ghost" data-csv="subs">${icon('download')}Ажил CSV</button><button class="btn btn-purple" data-print>${icon('print')}Хэвлэх / PDF</button></div></div>
        <div class="grid grid-4 mb-3">${[['users', studs.length, 'Сурагч'], ['zap', active, 'Энэ 7 хоногт идэвхтэй'], ['inbox', subs.length, 'Илгээсэн ажил'], ['star', totalXP, 'Нийт XP']].map(([ic, v, l]) => `<div class="card stat"><div class="icon-badge">${icon(ic)}</div><div><div class="stat-val">${v}</div><div class="stat-lbl">${l}</div></div></div>`).join('')}</div>
        <h2>Сэдэв тус бүрийн гүйцэтгэл</h2>
        <div class="table-wrap mb-3"><table class="tbl"><thead><tr><th>Сэдэв</th><th>Анги</th><th>Эхэлсэн</th><th>Бүрэн дуусгасан</th><th>Дундаж гүйцэтгэл</th><th>Ажил</th><th>Хянаагүй</th></tr></thead><tbody>
          ${topics.map((t) => { const s = topicStats(t); return `<tr><td><b>${esc(t.title)}</b></td><td class="small">${esc(className(t.classIds))}</td><td>${s.started}/${s.students}</td><td>${s.finished}</td><td style="min-width:140px"><div class="row" style="flex-wrap:nowrap"><div class="progress grow"><span style="width:${s.avg}%"></span></div><b class="small">${s.avg}%</b></div></td><td>${s.subs}</td><td>${s.pending}</td></tr>`; }).join('') || '<tr><td colspan="7" class="muted">—</td></tr>'}</tbody></table></div>
        <h2>Сурагч бүрийн ахиц</h2>
        <div class="table-wrap"><table class="tbl"><thead><tr><th>Сурагч</th><th>Анги</th><th>Уулзалтад оролцсон</th><th>XP</th><th>Түвшин</th><th>Гүйцэтгэсэн даалгавар</th><th>Ярианы бичлэг</th><th>Тэмдэг</th><th>7 хоногийн идэвх</th></tr></thead><tbody>
          ${studs.map((s) => { const p = Store.progress(s.id), xp = Store.xpTotal(s.id); return `<tr><td>${esc(s.short)}</td><td>${esc(Store.cls(s.classId).name)}</td><td>${Store.attendedCount(s.id)}/${Object.keys(Store.state.attendance).length}</td><td>${xp}</td><td>${Store.levelOf(xp).name}</td><td>${Object.keys(p.completed).length}</td><td>${Store.submissions({ studentId: s.id }).filter((x) => x.kind === 'speaking').length}</td><td>${p.badges.length}</td><td>${Store.weekly(s.id).reduce((a, d) => a + d.value, 0)}</td></tr>`; }).join('')}</tbody></table></div>`;
    },
    mount(el, ctx) {
      const c = ctx.query.c || '';
      el.querySelector('#rcls').addEventListener('change', (e) => App.go('/t/reports?c=' + e.target.value));
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-print]')) window.print();
        const b = e.target.closest('[data-csv]'); if (!b) return;
        const q = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
        const studs = Store.students(c || undefined);
        let rows;
        if (b.dataset.csv === 'students') {
          rows = [['Сурагч', 'Анги', 'Уулзалтад оролцсон', 'XP', 'Түвшин', 'Гүйцэтгэсэн', 'Ярианы бичлэг', 'Тэмдэг', '7 хоногийн идэвх']].concat(studs.map((s) => { const p = Store.progress(s.id), xp = Store.xpTotal(s.id); return [s.name, Store.cls(s.classId).name, Store.attendedCount(s.id), xp, Store.levelOf(xp).name, Object.keys(p.completed).length, Store.submissions({ studentId: s.id }).filter((x) => x.kind === 'speaking').length, p.badges.map((x) => x.id).join(' '), Store.weekly(s.id).reduce((a, d) => a + d.value, 0)]; }));
        } else {
          rows = [['Огноо', 'Сурагч', 'Анги', 'Сэдэв', 'Төрөл', 'Асуулт', 'Төлөв', 'Нэмэлт XP']].concat(Store.submissions().filter((x) => studs.some((s) => s.id === x.studentId)).map((x) => { const s = Store.student(x.studentId); return [UI.fmtDate(x.createdAt, true), s.name, Store.cls(s.classId).name, (Store.subTarget(x)).title, x.kind, x.question, x.status, x.bonusXP || 0]; }));
        }
        UI.download('speakup-' + b.dataset.csv + '-' + Store.dayKey() + '.csv', '﻿' + rows.map((r) => r.map(q).join(',')).join('\n'), 'text/csv;charset=utf-8');
        UI.toast('CSV файл татлаа.', 'ok');
      });
    },
  };

  /* =========================================================
     Settings
     ========================================================= */
  V.tSettings = {
    title: 'Тохиргоо',
    render() {
      const s = Store.settings();
      return `<div class="page-head"><div><h1>Тохиргоо</h1><p>Багшийн танилцуулга, лого, оноо, AI холболт, өгөгдөл.</p></div></div>
      <div class="grid grid-2">
        <div class="card"><div class="card-title"><div class="icon-badge">${icon('user')}</div><h3>Багшийн танилцуулга</h3></div>
          <div class="row mb-2"><div class="teacher-photo" style="width:140px;aspect-ratio:4/5;font-size:2rem;border-radius:20px">AB<img src="${UI.teacherPhotoSrc()}" alt="Багшийн зураг" onerror="this.remove()" style="position:absolute;inset:0"></div>
            <div class="stack"><label class="btn btn-ghost btn-sm">${icon('upload')}Зураг оруулах<input type="file" accept="image/*" id="photo" hidden></label>${s.teacherPhoto ? `<button class="btn btn-ghost btn-sm" data-rmphoto>${icon('trash')}Зураг устгах</button>` : ''}</div></div>
          <div class="field"><label class="lbl">Нэр</label><input type="text" value="${esc(Store.BRAND.teacher)}" disabled></div>
          <div class="field"><label class="lbl" for="bio">Танилцуулга (нүүр хуудсанд харагдана)</label><textarea id="bio" rows="5" placeholder="Багшийн танилцуулгыг энд бичнэ. Зөвхөн баталгаатай мэдээлэл оруулна уу.">${esc(s.teacherBio)}</textarea></div>
          <button class="btn btn-purple" data-savebio>${icon('save')}Хадгалах</button></div>
        <div class="stack">
          <div class="card"><div class="card-title"><div class="icon-badge ib-gold">${icon('star')}</div><h3>Сайтын лого</h3></div>
            <div class="row">${UI.logoMark(64)}<label class="btn btn-ghost btn-sm">${icon('upload')}Лого оруулах<input type="file" accept="image/*" id="logo" hidden></label>${s.logo ? `<button class="btn btn-ghost btn-sm" data-rmlogo>${icon('trash')}Устгах</button>` : ''}</div></div>
          <div class="card"><div class="card-title"><div class="icon-badge ib-teal">${icon('sparkles')}</div><h3>AI холболт</h3></div>
            <div id="aiInfo" class="mb-2 small muted">Шалгаж байна…</div>
            <div class="field"><label class="lbl" for="aimode">Горим</label><select id="aimode"><option value="auto" ${s.aiMode !== 'demo' ? 'selected' : ''}>Автомат — сервер холбогдвол Claude AI, үгүй бол demo</option><option value="demo" ${s.aiMode === 'demo' ? 'selected' : ''}>Зөвхөн demo (загварчилсан жишээ)</option></select></div>
            <div class="hint">API түлхүүр зөвхөн сервер дээр (ANTHROPIC_API_KEY) хадгалагдана — хөтчид ил гарахгүй. Заавар: README.md</div></div>
          <div class="card"><div class="card-title"><div class="icon-badge ib-navy">${icon('link')}</div><h3>Хичээлийн холбоосууд</h3></div>
            <p class="small muted">Сурагч, багшийн цэс болон сурагчийн нүүр хуудсанд харагдана (шинэ цонхонд нээгдэнэ).</p>
            ${(s.links || []).map((l, i) => `<div class="list-row" style="grid-template-columns:1fr"><div class="grid grid-2" style="gap:.4rem"><input type="text" data-link="${i}" data-f="title" value="${esc(l.title)}" placeholder="Нэр"><input type="text" data-link="${i}" data-f="sub" value="${esc(l.sub)}" placeholder="Тайлбар"></div><input type="url" data-link="${i}" data-f="url" value="${esc(l.url)}" placeholder="https://… (хоосон бол зөвхөн мэдээлэл)"></div>`).join('')}
            <button class="btn btn-ghost btn-sm" data-addlink>${icon('plus')}Холбоос нэмэх</button> <button class="btn btn-purple btn-sm" data-savelinks>${icon('save')}Хадгалах</button></div>
          <div class="card"><div class="card-title"><div class="icon-badge ib-gold">${icon('calendar')}</div><h3>Клубын эхлэх огноо</h3></div>
            <div class="row" style="flex-wrap:nowrap"><input type="date" id="cstart" value="${esc(s.clubStart || Store.PLAN.start)}"><button class="btn btn-ghost" data-cstart>Хадгалах</button></div>
            <div class="hint">Сэдэвчилсэн төлөвлөгөө (Хавсралт 1): ${UI.fmtDate(Store.PLAN.start)}. Хөтөлбөрт: 2026.10.16. 30 уулзалтын огноо үүнээс 7 хоног тутам тооцогдоно.</div></div>
          <div class="card"><div class="card-title"><div class="icon-badge ib-orange">${icon('lock')}</div><h3>Багшийн ПИН</h3></div>
            <div class="row" style="flex-wrap:nowrap"><input type="password" id="pin" placeholder="Шинэ ПИН (4–8 орон)" maxlength="8" inputmode="numeric"><button class="btn btn-ghost" data-pin>Солих</button></div></div>
        </div>
        <div class="card"><div class="card-title"><div class="icon-badge ib-gold">${icon('trophy')}</div><h3>Оноо (XP) — анхдагч утга</h3></div>
          <div class="grid grid-2">${Object.keys(s.xp).map((k) => `<div class="field"><label class="lbl" for="xp-${k}">${Store.TASKS[k] ? Store.TASKS[k].label : k === 'movie' ? 'Кино клуб' : 'AI Buddy (өдөрт)'}</label><input type="number" min="0" max="200" id="xp-${k}" data-xp="${k}" value="${s.xp[k]}"></div>`).join('')}</div>
          <label class="check mb-2"><input type="checkbox" id="dup" ${s.preventDuplicateXP ? 'checked' : ''}> Давхар оноо олгохоос сэргийлэх (нэг даалгаварт нэг удаа)</label>
          <div class="hint mb-2">Шинэ сэдэв үүсгэхэд эдгээр утга ашиглагдана. Сэдэв тус бүрд тусад нь өөрчилж болно.</div>
          <button class="btn btn-purple" data-savexp>${icon('save')}Хадгалах</button></div>
        <div class="card"><div class="card-title"><div class="icon-badge ib-navy">${icon('layers')}</div><h3>Өгөгдөл</h3></div>
          ${window.Sync && Sync.active
            ? `<div class="notice notice-ok mb-2">${icon('globe')}<span><b>Сервер (API · SQLite)</b> — өгөгдөл, бичлэг, зураг серверт хадгалагдаж бүх төхөөрөмж хуваалцана.</span></div>`
            : `<div class="notice notice-warn mb-2">${icon('info')}<span><b>Энэ хөтөч</b> — сервергүй нээсэн тул өгөгдөл зөвхөн энэ төхөөрөмжид байна. Олон төхөөрөмжөөр ашиглахын тулд <code>python server.py</code>-аар ажиллуулна уу.</span></div>`}
          <p class="small muted">Нөөц файл татаж авах, сэргээх боломжтой.</p>
          <div class="stack"><button class="btn btn-ghost" data-export>${icon('download')}Нөөц файл (JSON) татах</button>
            <label class="btn btn-ghost">${icon('upload')}Нөөц файлаас сэргээх<input type="file" accept="application/json" id="imp" hidden></label>
            <button class="btn btn-red" data-reset>${icon('refresh')}Demo өгөгдлийг анхны байдалд оруулах</button></div></div>
      </div>`;
    },
    mount(el) {
      AI.status(true).then((st) => {
        el.querySelector('#aiInfo').innerHTML = st.connected ? `<span class="chip chip-green">${icon('sparkles')} Claude AI холбогдсон</span> <span class="muted">Загвар: ${esc(st.model || '')}</span>`
          : `<span class="chip chip-orange">${icon('info')} Demo горим</span> <span>${{ 'forced-demo': 'Тохиргоогоор demo горим сонгосон.', file: 'Сайтыг файлаас шууд нээсэн тул сервергүй. "python server.py"-аар ажиллуулна уу.', 'no-server': 'AI сервер олдсонгүй.', 'no-key': 'Сервер дээр ANTHROPIC_API_KEY тохируулаагүй.', 'no-sdk': 'Сервер дээр "anthropic" сан суулгаагүй (pip install anthropic).' }[st.reason] || ''}</span>`;
      });
      const file = (id, cb) => { const f = el.querySelector('#' + id); f && f.addEventListener('change', async () => { if (f.files[0]) { try { await cb(f.files[0]); } catch (e) { UI.toast('Файл уншиж чадсангүй.', 'err'); } } }); };
      file('photo', async (f) => { Store.updateSettings({ teacherPhoto: await UI.imageToDataURL(f, 1000) }); UI.toast('Зургийг хадгаллаа.', 'ok'); App.render(); });
      file('logo', async (f) => { Store.updateSettings({ logo: await UI.imageToDataURL(f, 160) }); UI.toast('Лого хадгаллаа.', 'ok'); App.render(); });
      file('imp', async (f) => { const txt = await f.text(); try { Store.importJSON(txt); UI.toast('Өгөгдлийг сэргээлээ.', 'ok'); App.render(); } catch (e) { UI.toast('Буруу файл: ' + e.message, 'err'); } });
      el.querySelector('#aimode').addEventListener('change', (e) => { Store.updateSettings({ aiMode: e.target.value }); UI.toast('AI горим шинэчлэгдлээ.', 'ok'); App.render(); });
      el.addEventListener('click', async (e) => {
        const g = (s) => e.target.closest(s);
        if (g('[data-addlink]')) { const links = (Store.settings().links || []).concat([{ id: Store.uid('ln'), title: 'Шинэ холбоос', sub: '', url: '' }]); Store.updateSettings({ links }); App.render(); }
        if (g('[data-savelinks]')) {
          const links = (Store.settings().links || []).map((l) => Object.assign({}, l));
          el.querySelectorAll('[data-link]').forEach((i) => { links[+i.dataset.link][i.dataset.f] = i.value.trim(); });
          if (links.some((l) => l.url && !/^https?:\/\//i.test(l.url))) return UI.toast('Холбоос https://-ээр эхэлнэ.', 'err');
          Store.updateSettings({ links: links.filter((l) => l.title) }); UI.toast('Холбоосуудыг хадгаллаа.', 'ok'); App.render();
        }
        if (g('[data-cstart]')) { const v = el.querySelector('#cstart').value; if (!v) return UI.toast('Огноо сонгоно уу.', 'err'); Store.updateSettings({ clubStart: v }); UI.toast('Эхлэх огноог хадгаллаа. 30 уулзалтын огноо шинэчлэгдлээ.', 'ok'); }
        if (g('[data-savebio]')) { Store.updateSettings({ teacherBio: el.querySelector('#bio').value.trim() }); UI.toast('Танилцуулгыг хадгаллаа.', 'ok'); }
        if (g('[data-rmphoto]')) { Store.updateSettings({ teacherPhoto: null }); App.render(); }
        if (g('[data-rmlogo]')) { Store.updateSettings({ logo: null }); App.render(); }
        if (g('[data-pin]')) { const p = el.querySelector('#pin').value.trim(); if (!/^\d{4,8}$/.test(p)) return UI.toast('ПИН 4–8 оронтой тоо байна.', 'err'); Store.teacher().pin = p; Store.save(); el.querySelector('#pin').value = ''; UI.toast('ПИН солигдлоо.', 'ok'); }
        if (g('[data-savexp]')) { const xp = {}; el.querySelectorAll('[data-xp]').forEach((i) => (xp[i.dataset.xp] = Math.max(0, Number(i.value) || 0))); Store.updateSettings({ xp, preventDuplicateXP: el.querySelector('#dup').checked }); UI.toast('Онооны тохиргоог хадгаллаа.', 'ok'); }
        if (g('[data-export]')) UI.download('speakup-backup-' + Store.dayKey() + '.json', Store.exportJSON(), 'application/json');
        if (g('[data-reset]') && (await UI.confirm('Анхны байдалд оруулах уу?', 'Бүх сэдэв, ажил, оноо, бичлэг устаж demo өгөгдөл дахин үүснэ.', 'Тийм, шинэчлэх'))) { Store.reset(); Store.setSession({ role: 'teacher', id: 't-anna' }); UI.toast('Demo өгөгдлийг шинэчиллээ.', 'ok'); App.render(); }
      });
    },
  };
})();

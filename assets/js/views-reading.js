/* =========================================================
   Reading Corner — Уншлагын булан (students + teacher)
   ========================================================= */
window.Views = window.Views || {};
(function () {
  const V = window.Views;
  const { esc } = UI;
  const KIND = { picturebook: 'Зурагт ном', story: 'Уншлагын эх', book: 'Ном (гадуур унших)' };
  const coverArt = (r) => r.coverArt || (r.pages && r.pages[0] && r.pages[0].art) || null;
  const pageTexts = (r) => (r.pages && r.pages.length ? r.pages.map((p) => p.text || '') : (r.text || '').split(/\n\s*\n/)).filter((p) => p.trim());

  function freeLibraries() {
    return `<div class="card"><div class="card-title"><div class="icon-badge ib-green">${icon('globe')}</div><div><h3 class="mb-0">Үнэгүй онлайн номын сангууд</h3><div class="small muted">A1–A2 түвшинд тохирох зурагт ном, өгүүллэг · шинэ цонхонд нээгдэнэ</div></div></div>
      ${(window.FREE_LIBRARIES || []).map((l) => `<a class="line-item" href="${esc(l.url)}" target="_blank" rel="noopener" style="text-decoration:none;color:inherit"><span style="font-size:1.4rem">📚</span><span class="txt">${esc(l.title)} ↗<br><span class="small muted" style="font-weight:600">${esc(l.note)}</span></span></a>`).join('')}
      <div class="hint">Уншсан номоо "Миний номын тэмдэглэл"-д бичээрэй!</div></div>`;
  }
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const getPath = (o, p) => p.split('.').reduce((a, k) => (a == null ? a : a[k]), o);
  function setPath(o, p, v) { const ks = p.split('.'); let x = o; for (let i = 0; i < ks.length - 1; i++) x = x[ks[i]]; x[ks[ks.length - 1]] = v; }
  const stars = (n) => '★'.repeat(n || 0) + '☆'.repeat(5 - (n || 0));

  function readingCard(r, sid, href) {
    const done = sid && Store.isDone(sid, 'reading:' + r.id);
    return `<a class="card card-hover topic-card" href="${href}" style="text-decoration:none;color:inherit">
      ${coverArt(r) ? `<div class="book-cover">${StoryArt.scene(coverArt(r), r.title)}<h3>${esc(r.title)}</h3></div>` : `<div class="topic-cover cv-${r.cover || 0}"><span class="emoji">${r.emoji || '📖'}</span><h3>${esc(r.title)}</h3></div>`}
      <div class="topic-body"><div class="row"><span class="chip chip-purple">${esc(r.level)}</span><span class="chip chip-gray">${esc(KIND[r.kind] || KIND.story)}</span>${sid ? (done ? '<span class="chip chip-green">' + icon('check') + ' Уншсан</span>' : '<span class="chip chip-gold">' + icon('star') + ' ' + r.xp + ' XP</span>') : UI.statusChip(r.status)}</div>
      <p>${esc(r.intro || '')}</p><span class="small muted">${icon('pen')} ${esc(r.author || '')}</span></div></a>`;
  }

  /* ---------------- Student: list + reading log ---------------- */
  V.sReading = {
    title: 'Уншлагын булан',
    render(ctx) {
      const s = ctx.user.person;
      const list = Store.visibleReadings(s);
      const log = Store.readingLog(s.id);
      return `<div class="page-head"><div><h1>Уншлагын булан 📖</h1><p>Уншаад, чангаар сонсож, үгийн утгыг олоод, асуултад хариул. Уншсан номоо тэмдэглэ!</p></div></div>
        ${(() => {
          const books = list.filter((r) => r.kind === 'picturebook'), other = list.filter((r) => r.kind !== 'picturebook');
          const lv = ctx.query.lv || '';
          const shown = books.filter((r) => !lv || r.level.startsWith(lv));
          return (books.length ? `<div class="row between mb-1"><h2 class="mb-0">📚 Зурагт номын сан <span class="small muted" style="font-weight:600">A1–A2 · үнэгүй</span></h2><div class="row">${[['', 'Бүгд'], ['A1', 'A1'], ['A2', 'A2']].map(([k, l]) => `<a class="chip ${lv === k ? 'active' : ''}" href="#/s/reading${k ? '?lv=' + k : ''}">${l}</a>`).join('')}</div></div>
            <div class="grid grid-auto mb-3">${shown.map((r) => readingCard(r, s.id, '#/s/read/' + r.id)).join('')}</div>` : '')
            + (other.length ? `<h2>Багшийн уншлагууд</h2><div class="grid grid-auto mb-3">${other.map((r) => readingCard(r, s.id, '#/s/read/' + r.id)).join('')}</div>` : '')
            + (!list.length ? `<div class="card empty mb-3">${icon('book')}<p>Багш одоогоор уншлага нийтлээгүй байна.</p></div>` : '');
        })()}
        <div class="mb-3">${freeLibraries()}</div>
        <div class="grid grid-2">
          <div class="card"><div class="card-title"><div class="icon-badge ib-gold">${icon('pen')}</div><div><h3 class="mb-0">Миний номын тэмдэглэл</h3><div class="small muted">Гэртээ уншсан ном, өгүүллэгээ тэмдэглэ · өдөрт +${Store.settings().xp.readlog} XP</div></div></div>
            <div class="grid grid-2"><div class="field"><label class="lbl" for="lgTitle">Номын нэр *</label><input id="lgTitle" type="text" placeholder="e.g. Charlotte's Web"></div><div class="field"><label class="lbl" for="lgAuthor">Зохиолч</label><input id="lgAuthor" type="text"></div></div>
            <div class="grid grid-2"><div class="field"><label class="lbl" for="lgMin">Уншсан хугацаа (мин)</label><input id="lgMin" type="number" min="1" max="600" value="15"></div><div class="field"><label class="lbl" for="lgPages">Хуудас</label><input id="lgPages" type="number" min="0" max="2000" placeholder="10"></div></div>
            <div class="field"><label class="lbl" for="lgSum">Товч агуулга англиар (2–3 өгүүлбэр) *</label><textarea id="lgSum" rows="3" placeholder="This book is about … My favourite part is …"></textarea></div>
            <div class="field"><span class="lbl">Үнэлгээ</span><div class="row" id="lgStars" style="gap:.2rem">${[1, 2, 3, 4, 5].map((n) => `<button class="btn btn-ghost btn-icon btn-sm" data-star="${n}" aria-label="${n} од" style="font-size:1.2rem;color:var(--gold)">☆</button>`).join('')}</div></div>
            <button class="btn btn-purple" data-addlog>${icon('plus')}Тэмдэглэл нэмэх</button></div>
          <div class="card"><div class="card-title"><div class="icon-badge ib-teal">${icon('book')}</div><h3 class="grow">Миний уншсан номууд</h3><span class="chip chip-teal">${log.length} ном · ${log.reduce((a, l) => a + (+l.minutes || 0), 0)} мин</span></div>
            ${log.length ? log.map((l) => `<div class="line-item" style="align-items:flex-start"><span style="font-size:1.6rem">📕</span><span class="txt">${esc(l.title)}${l.author ? ' <span class="muted small">— ' + esc(l.author) + '</span>' : ''}<br><span class="small" style="color:var(--gold)">${stars(l.rating)}</span> <span class="small muted">${UI.fmtDate(l.at)} · ${l.minutes || 0} мин${l.pages ? ' · ' + l.pages + ' хуудас' : ''}</span><br><span class="small" style="font-weight:600">${esc(l.summary)}</span></span><button class="btn btn-ghost btn-icon btn-sm" data-dellog="${l.id}" aria-label="Устгах">${icon('trash')}</button></div>`).join('') : '<p class="muted">Одоогоор тэмдэглэл алга. Эхний номоо нэмээрэй! 📚</p>'}</div>
        </div>`;
    },
    mount(el, ctx) {
      const sid = ctx.user.id; let rating = 0;
      el.addEventListener('click', async (e) => {
        const st = e.target.closest('[data-star]');
        if (st) { rating = +st.dataset.star; el.querySelectorAll('[data-star]').forEach((b) => (b.textContent = +b.dataset.star <= rating ? '★' : '☆')); }
        if (e.target.closest('[data-addlog]')) {
          const title = el.querySelector('#lgTitle').value.trim(), summary = el.querySelector('#lgSum').value.trim();
          if (!title) return UI.toast('Номын нэрээ бичнэ үү.', 'err');
          if (summary.split(/\s+/).filter(Boolean).length < 5) return UI.toast('Товч агуулгаа дор хаяж 5 үгээр англиар бичнэ үү.', 'err');
          const res = Store.addReadingLog(sid, { title, author: el.querySelector('#lgAuthor').value.trim(), minutes: Math.max(0, +el.querySelector('#lgMin').value || 0), pages: Math.max(0, +el.querySelector('#lgPages').value || 0), summary, rating });
          UI.toast('Тэмдэглэл нэмэгдлээ! 📚', 'ok'); UI.reward(res, 'Номын тэмдэглэл'); App.render();
        }
        const d = e.target.closest('[data-dellog]');
        if (d && (await UI.confirm('Устгах уу?', 'Энэ тэмдэглэлийг устгана.', 'Устгах'))) { Store.deleteReadingLog(sid, d.dataset.dellog); App.render(); }
      });
    },
  };

  /* ---------------- Reading player (student + teacher preview) ---------------- */
  function textHTML(r) {
    const gl = (r.vocab || []).filter((v) => v.word).sort((a, b) => b.word.length - a.word.length);
    const reEsc = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return pageTexts(r).map((p, i) => {
      let h = esc(p.trim());
      if (gl.length) {
        const re = new RegExp('\\b(' + gl.map((v) => reEsc(esc(v.word))).join('|') + ')\\b', 'gi');
        h = h.replace(re, (m) => { const v = gl.find((x) => x.word.toLowerCase() === m.toLowerCase()); return `<mark class="gloss" data-gloss="${esc(v.word)}" title="${esc(v.mn)}">${m}</mark>`; });
      }
      const para = `<p class="rd-p"><button class="btn btn-ghost btn-icon btn-sm rd-say" data-para="${i}" aria-label="Сонсох">${icon('volume')}</button>${h}</p>`;
      if (!(r.pages && r.pages.length)) return para;
      const pg = r.pages[i];
      return `<div class="pb-page ${i === 0 ? 'on' : ''}" data-page="${i}"><div class="pb-art">${pg.art ? StoryArt.scene(pg.art, p) : ''}</div>${para}</div>`;
    }).join('');
  }

  function readingBody(r, preview, sid) {
    const done = !preview && Store.isDone(sid, 'reading:' + r.id);
    const paras = pageTexts(r).length;
    const isBook = !!(r.pages && r.pages.length);
    return `<div class="page-head"><div><h1>${esc(r.emoji || '📖')} ${esc(r.title)}</h1><p>${esc(r.intro || '')}</p><div class="row small"><span class="chip chip-purple">${esc(r.level)}</span><span class="chip chip-gray">${esc(KIND[r.kind] || KIND.story)}</span><span class="muted">${icon('pen')} ${esc(r.author || '')}</span></div></div><span class="chip chip-gold">${icon('star')} ${r.xp} XP</span></div>
      <div class="grid grid-3">
        <div class="stack" style="grid-column:span 2">
          <div class="card">
            <div class="row mb-2 no-print"><b class="grow">1. Унших</b>
              ${paras ? `<button class="btn btn-ghost btn-sm" data-readall>${icon('play')}Бүгдийг сонсох</button><button class="btn btn-ghost btn-sm" data-stop>${icon('stop')}Зогсоох</button>` : ''}
              <button class="btn btn-ghost btn-icon btn-sm" data-font="-1" aria-label="Үсэг жижигрүүлэх">A-</button><button class="btn btn-ghost btn-icon btn-sm" data-font="1" aria-label="Үсэг томруулах">A+</button></div>
            ${r.audioUrl ? '<div class="mb-2">' + UI.mediaEmbed(r.audioUrl) + '</div>' : ''}
            ${paras ? `<div class="rd-text ${isBook ? 'pbook' : ''}" id="rdText">${textHTML(r)}</div>
              ${isBook ? `<div class="pb-nav no-print"><button class="btn btn-ghost" data-pg="-1">${icon('left')}Өмнөх</button><div class="pb-dots">${r.pages.map((p, i) => `<button class="pb-dot ${i === 0 ? 'on' : ''}" data-goto="${i}" aria-label="${i + 1}-р хуудас"></button>`).join('')}</div><b class="small" id="pbNum">1 / ${r.pages.length}</b><button class="btn btn-purple" data-pg="1">Дараах${icon('right')}</button></div>` : ''}
              <div class="hint">${icon('info')} <mark class="gloss">Тодруулсан</mark> үг дээр дарвал утга нь гарна. Бусад үг дээр дарвал дуудлагыг сонсоно.</div>`
              : `<div class="notice notice-info">${icon('book')}<span>Энэ номыг багшийн зааврын дагуу уншаад доорх асуултад хариулна уу.</span></div>`}
          </div>
          ${(r.quiz || []).length ? `<div class="card"><h3>2. Ойлголтоо шалгах</h3>${r.quiz.map((q, i) => `<div class="mb-2"><b>${i + 1}. ${esc(q.q)}</b><div class="grid grid-2 mt-1" style="gap:.4rem">${q.options.map((o, j) => `<label class="quiz-opt" data-qopt="${i}-${j}" style="margin:0"><input type="radio" name="rq${i}" value="${j}" style="accent-color:var(--purple)"> ${esc(o)}</label>`).join('')}</div></div>`).join('')}
            <div class="row"><button class="btn btn-purple" data-check>${icon('check')}Шалгах</button><b id="qScore"></b></div></div>` : ''}
          ${(r.questions || []).length ? `<div class="card"><h3>3. Бодоод хариулах</h3>${r.questions.map((q, i) => `<div class="field"><label class="lbl">${i + 1}. ${esc(q)}</label><textarea rows="2" data-oq="${i}" placeholder="I think …">${esc((!preview && Store.answer(sid, 'r:' + r.id + ':' + i)) || '')}</textarea></div>`).join('')}</div>` : ''}
        </div>
        <div class="stack">
          ${(r.vocab || []).length ? `<div class="card"><div class="card-title"><div class="icon-badge">${icon('book')}</div><h3>Үгийн жагсаалт</h3></div>${r.vocab.map((v) => `<div class="line-item"><button class="btn btn-ghost btn-icon btn-sm" data-say="${esc(v.word)}">${icon('volume')}</button><span class="txt">${esc(v.word)} <span class="muted">— ${esc(v.mn)}</span></span></div>`).join('')}</div>` : ''}
          <div class="card"><h3>4. Чангаар уншиж бичих</h3><p class="small muted">Нэг догол мөрийг чангаар уншиж бичлэг хий (заавал биш). Багш таны уншлагыг сонсоно.</p><div id="rdRec"></div></div>
          <div class="card"><label class="check mb-2"><input type="checkbox" id="rdConsent"><span>Хариулт, бичлэгээ зөвхөн багш Anna Baasansuren-д илгээхийг зөвшөөрч байна.</span></label>
            <button class="btn btn-gold btn-block" data-rsubmit>${icon('send')}Багшид илгээх${done ? '' : ' · +' + r.xp + ' XP'}</button>
            ${done ? `<div class="notice notice-ok mt-2">${icon('checkCircle')}<span>Та энэ уншлагыг гүйцэтгэсэн. Дахин уншиж илгээж болно.</span></div>` : ''}</div>
        </div></div>`;
  }

  function readingPlayer(el, r, opts) {
    const preview = !!opts.preview, sid = opts.sid;
    const rec = UI.recorder(el.querySelector('#rdRec'), { maxSec: 180 });
    let font = 1.15, checked = null, pop = null;
    const textEl = el.querySelector('#rdText');
    const paras = pageTexts(r);
    let page = 0;
    const pages = el.querySelectorAll('.pb-page');
    function showPage(n) {
      if (!pages.length) return;
      page = Math.max(0, Math.min(pages.length - 1, n));
      pages.forEach((p, i) => p.classList.toggle('on', i === page));
      el.querySelectorAll('.pb-dot').forEach((d, i) => d.classList.toggle('on', i === page));
      const num = el.querySelector('#pbNum'); if (num) num.textContent = (page + 1) + ' / ' + pages.length;
      const next = el.querySelector('[data-pg="1"]'); if (next) next.innerHTML = page === pages.length - 1 ? 'Дууслаа 🎉' : 'Дараах' + icon('right');
      if (window.speechSynthesis) speechSynthesis.cancel();
    }
    const closePop = () => { if (pop) { pop.remove(); pop = null; } };
    el.querySelectorAll('[data-oq]').forEach((ta) => ta.addEventListener('input', () => { if (!preview) Store.saveAnswer(sid, 'r:' + r.id + ':' + ta.dataset.oq, ta.value); }));
    el.addEventListener('click', async (e) => {
      const g = (s) => e.target.closest(s); let b;
      if ((b = g('[data-say]'))) return UI.speak(b.dataset.say);
      if ((b = g('[data-para]'))) return UI.speak(paras[+b.dataset.para], .85);
      if (g('[data-readall]')) return UI.speak(pages.length ? paras[page] : paras.join(' '), .85);
      if ((b = g('[data-pg]'))) { if (+b.dataset.pg > 0 && page === pages.length - 1) { const q = el.querySelector('[data-check]') || el.querySelector('[data-oq]'); if (q) q.scrollIntoView({ behavior: 'smooth', block: 'center' }); return; } return showPage(page + (+b.dataset.pg)); }
      if ((b = g('[data-goto]'))) return showPage(+b.dataset.goto);
      if (g('[data-stop]')) { if (window.speechSynthesis) speechSynthesis.cancel(); return; }
      if ((b = g('[data-font]'))) { font = Math.min(1.7, Math.max(.95, font + (+b.dataset.font) * .1)); if (textEl) textEl.style.fontSize = font + 'rem'; return; }
      if ((b = g('mark.gloss[data-gloss]'))) {
        closePop();
        const v = r.vocab.find((x) => x.word.toLowerCase() === b.dataset.gloss.toLowerCase());
        pop = document.createElement('div'); pop.className = 'gloss-pop';
        pop.innerHTML = `<b>${esc(v.word)}</b> — ${esc(v.mn)} <button class="btn btn-ghost btn-icon btn-sm" data-say="${esc(v.word)}">${icon('volume')}</button>`;
        b.after(pop); UI.speak(v.word); return;
      }
      closePop();
      if (textEl && textEl.contains(e.target) && e.target.closest('.rd-p') && !g('button')) {
        const sel = window.getSelection(); let word = '';
        if (sel && sel.isCollapsed && sel.anchorNode && sel.anchorNode.nodeType === 3) {
          const t = sel.anchorNode.textContent, i = sel.anchorOffset;
          const L = t.slice(0, i).match(/[A-Za-z'’-]*$/)[0], R = t.slice(i).match(/^[A-Za-z'’-]*/)[0];
          word = (L + R).replace(/^['’-]+|['’-]+$/g, '');
        }
        if (word) UI.speak(word);
        return;
      }
      if (g('[data-check]')) {
        let score = 0;
        r.quiz.forEach((q, i) => {
          const sel = el.querySelector(`input[name=rq${i}]:checked`);
          el.querySelectorAll(`[data-qopt^="${i}-"]`).forEach((lb) => { const j = +lb.dataset.qopt.split('-')[1]; lb.classList.toggle('right', j === q.answer); lb.classList.toggle('wrong', !!sel && +sel.value === j && j !== q.answer); });
          if (sel && +sel.value === q.answer) score++;
        });
        checked = score;
        el.querySelector('#qScore').textContent = score + '/' + r.quiz.length + ' зөв ' + (score === r.quiz.length ? '🎉' : '👍');
        return;
      }
      if (g('[data-rsubmit]')) {
        if (preview) return UI.toast('Урьдчилан харах горим — илгээх үйлдэл сурагчид идэвхтэй.', '');
        if ((r.quiz || []).length && checked == null) return UI.toast('Эхлээд "Шалгах" товч дарж ойлголтоо шалгана уу.', 'err');
        const answers = (r.questions || []).map((q, i) => ({ q, a: (el.querySelector(`[data-oq="${i}"]`).value || '').trim() }));
        if (answers.length && !answers.some((x) => x.a.length > 3) && !rec.blob) return UI.toast('Дор хаяж нэг асуултад хариулах эсвэл чангаар уншсан бичлэг хийнэ үү.', 'err');
        if (!el.querySelector('#rdConsent').checked) return UI.toast('Зөвшөөрлийн хэсгийг тэмдэглэнэ үү.', 'err');
        const text = ((r.quiz || []).length ? 'Ойлголтын шалгалт: ' + checked + '/' + r.quiz.length + ' зөв\n\n' : '') + answers.map((x, i) => (i + 1) + '. ' + x.q + '\n→ ' + (x.a || '—')).join('\n\n');
        const s = Store.addSubmission({ studentId: sid, topicId: null, clipId: null, readingId: r.id, kind: 'reading', question: r.title, text, audioId: null, duration: rec.blob ? rec.duration : 0, consent: true, quizScore: checked });
        if (rec.blob) { try { await AudioDB.put(s.id, rec.blob); s.audioId = s.id; Store.save(); } catch (er) { } }
        const res = Store.complete(sid, 'reading:' + r.id, r.xp, 'Уншлага — ' + r.title);
        UI.toast('Багшид илгээлээ! 📨', 'ok'); UI.reward(res, 'Уншлага');
        App.render();
      }
    });
    return () => { rec.destroy(); if (window.speechSynthesis) speechSynthesis.cancel(); };
  }

  V.sRead = {
    title: (ctx) => (Store.reading(ctx.params.id) || {}).title || 'Уншлага',
    render(ctx) {
      const r = Store.reading(ctx.params.id), s = ctx.user.person;
      if (!r || !Store.visibleReadings(s).some((x) => x.id === r.id)) return `<div class="card empty">${icon('lock')}<h3>Энэ уншлага танд нээгдээгүй байна</h3><a class="btn" href="#/s/reading">Буцах</a></div>`;
      return `<a href="#/s/reading" class="small">${icon('left')} Уншлагын булан</a>` + readingBody(r, false, s.id);
    },
    mount(el, ctx) { const r = Store.reading(ctx.params.id); if (r && el.querySelector('#rdRec')) return readingPlayer(el, r, { sid: ctx.user.id }); },
  };

  /* ---------------- Teacher: list + student logs ---------------- */
  V.tReadings = {
    title: 'Уншлагын булан',
    render() {
      const list = Store.readings();
      const logs = [];
      Store.students().forEach((s) => Store.readingLog(s.id).forEach((l) => logs.push(Object.assign({ s }, l))));
      logs.sort((a, b) => b.at.localeCompare(a.at));
      return `<div class="page-head"><div><h1>Уншлагын булан</h1><p>Уншлагын эх, ном оруулж, асуулт нэмнэ. Сурагчдын номын тэмдэглэлийг хянана.</p></div><a class="btn btn-purple" href="#/t/reading/new">${icon('plus')}Шинэ уншлага</a></div>
        ${list.length ? `<div class="grid grid-auto mb-3">${list.map((r) => `<div>${readingCard(r, null, '#/t/reading/' + r.id + '/edit')}
          <div class="row mt-1"><a class="btn btn-ghost btn-sm" href="#/t/reading/${r.id}/edit">${icon('edit')}Засах</a><button class="btn btn-ghost btn-sm" data-rtoggle="${r.id}">${icon(r.status === 'published' ? 'eyeOff' : 'send')}${r.status === 'published' ? 'Буцаах' : 'Нийтлэх'}</button><button class="btn btn-ghost btn-icon btn-sm" data-rdel="${r.id}" style="color:var(--red)" aria-label="Устгах">${icon('trash')}</button><span class="small muted">${Store.submissions().filter((x) => x.readingId === r.id).length} ажил</span></div></div>`).join('')}</div>` : `<div class="card empty mb-3">${icon('book')}<p>Уншлага алга.</p></div>`}
        <div class="mb-3">${freeLibraries()}</div>
        <div class="card"><div class="card-title"><div class="icon-badge ib-gold">${icon('pen')}</div><h3 class="grow">Сурагчдын номын тэмдэглэл</h3><span class="chip chip-teal">${logs.length} тэмдэглэл · ${logs.reduce((a, l) => a + (+l.minutes || 0), 0)} мин</span></div>
          ${logs.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Огноо</th><th>Сурагч</th><th>Ном</th><th>Мин</th><th>Үнэлгээ</th><th>Товч агуулга</th></tr></thead><tbody>${logs.map((l) => `<tr><td class="nowrap small">${UI.fmtDate(l.at)}</td><td class="nowrap">${esc(l.s.short)}</td><td><b>${esc(l.title)}</b>${l.author ? '<br><span class="small muted">' + esc(l.author) + '</span>' : ''}</td><td>${l.minutes || 0}</td><td style="color:var(--gold)" class="nowrap">${stars(l.rating)}</td><td class="small">${esc(l.summary)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Сурагчид номын тэмдэглэл хөтлөөгүй байна.</p>'}</div>`;
    },
    mount(el) {
      el.addEventListener('click', async (e) => {
        const t = e.target.closest('[data-rtoggle]');
        if (t) { const r = Store.reading(t.dataset.rtoggle); r.status = r.status === 'published' ? 'unpublished' : 'published'; Store.saveReading(r); UI.toast(r.status === 'published' ? 'Нийтэллээ.' : 'Нийтлэлээс буцаалаа.', 'ok'); App.render(); }
        const d = e.target.closest('[data-rdel]');
        if (d && (await UI.confirm('Устгах уу?', 'Энэ уншлагыг устгана.', 'Устгах'))) { Store.deleteReading(d.dataset.rdel); App.render(); }
      });
    },
  };

  /* ---------------- Teacher: editor ---------------- */
  V.tReadingEditor = {
    title: (ctx) => (ctx.params.id ? 'Уншлага засварлах' : 'Шинэ уншлага'),
    render(ctx) { return `<div class="page-head"><div><a href="#/t/reading" class="small">${icon('left')} Уншлагын булан</a><h1>${ctx.params.id ? 'Уншлага засварлах' : 'Шинэ уншлага'}</h1><p>Өөрийн бичсэн эх эсвэл зөвшөөрөлтэй, сургалтад ашиглаж болох эх оруулна уу.</p></div></div><div class="editor-layout"><div id="rMain"></div><aside class="editor-side" id="rSide"></aside></div>`; },
    mount(el, ctx) {
      let d = ctx.params.id ? clone(Store.reading(ctx.params.id) || {}) : { id: null, classIds: Store.classes().map((c) => c.id), status: 'draft', kind: 'story', title: '', author: '', emoji: '📖', cover: 0, level: 'A2', intro: '', text: '', audioUrl: '', vocab: [], quiz: [], questions: [], xp: Store.settings().xp.reading, teacherId: 't-anna' };
      const main = el.querySelector('#rMain'), side = el.querySelector('#rSide');
      const inp = (path, label, o) => { o = o || {}; const v = getPath(d, path) ?? ''; return `<div class="field"><label class="lbl">${label}</label>${o.area ? `<textarea data-k="${path}" rows="${o.rows || 3}" placeholder="${esc(o.ph || '')}">${esc(v)}</textarea>` : `<input type="${o.type || 'text'}" data-k="${path}" ${o.num ? 'data-num' : ''} value="${esc(v)}" placeholder="${esc(o.ph || '')}">`}${o.hint ? `<div class="hint">${o.hint}</div>` : ''}</div>`; };
      function draw() {
        const y = window.scrollY;
        main.innerHTML = `<div class="card mb-2">${inp('title', 'Гарчиг *', { ph: 'e.g. The New Student' })}
            <div class="grid grid-3"><div class="field"><label class="lbl">Төрөл</label><select data-k="kind">${Object.keys(KIND).map((k) => `<option value="${k}" ${d.kind === k ? 'selected' : ''}>${KIND[k]}</option>`).join('')}</select></div>
              <div class="field"><label class="lbl">Түвшин</label><select data-k="level">${['Pre-A1', 'A1', 'A1+', 'A2', 'A2+', 'B1'].map((l) => `<option ${d.level === l ? 'selected' : ''}>${l}</option>`).join('')}</select></div>${inp('xp', 'XP', { type: 'number', num: true })}</div>
            <div class="grid grid-2">${inp('author', 'Зохиолч / эх сурвалж')}${inp('emoji', 'Дүрс (emoji)')}</div>
            <div class="field"><span class="lbl">Анги / бүлэг</span><div class="row">${Store.classes().map((c) => `<label class="check"><input type="checkbox" data-cls="${c.id}" ${d.classIds.includes(c.id) ? 'checked' : ''}> ${esc(c.name)}</label>`).join('')}</div></div>
            ${inp('intro', 'Товч танилцуулга', { area: true, rows: 2 })}
            ${d.pages && d.pages.length ? `<div class="field"><span class="lbl">Зурагт номын хуудсууд</span>${d.pages.map((pg, i) => `<div class="list-row" style="grid-template-columns:120px 1fr"><div class="pb-thumb">${pg.art ? StoryArt.scene(pg.art) : ''}</div><textarea data-k="pages.${i}.text" rows="3">${esc(pg.text)}</textarea></div>`).join('')}<div class="hint">Хуудасны текстийг засаж болно. Зургууд номын санд бэлэн байгаа.</div></div>`
              : inp('text', d.kind === 'book' ? 'Багшийн заавар / ишлэл (заавал биш)' : 'Уншлагын эх (англиар) *', { area: true, rows: 12, hint: 'Догол мөрүүдийг хоосон мөрөөр тусгаарлана. Үгийн жагсаалтын үгс эх дээр автоматаар тодорно.' })}
            ${inp('audioUrl', 'Аудио / видео холбоос (заавал биш)', { type: 'url', ph: 'https://…' })}</div>
          <div class="card mb-2"><h3>Үгийн жагсаалт</h3>${d.vocab.map((v, i) => `<div class="list-row" style="grid-template-columns:1fr 1fr auto"><input type="text" data-k="vocab.${i}.word" value="${esc(v.word)}" placeholder="word"><input type="text" data-k="vocab.${i}.mn" value="${esc(v.mn)}" placeholder="монгол утга"><button class="btn btn-ghost btn-icon" data-del="vocab.${i}">${icon('trash')}</button></div>`).join('')}<button class="btn btn-ghost btn-sm" data-add="vocab">${icon('plus')}Үг нэмэх</button></div>
          <div class="card mb-2"><h3>Ойлголтын асуулт (сонголттой)</h3>${d.quiz.map((q, i) => `<div class="list-row"><div class="row" style="flex-wrap:nowrap"><span class="chip chip-orange">${i + 1}</span><input type="text" data-k="quiz.${i}.q" value="${esc(q.q)}" placeholder="Question"><button class="btn btn-ghost btn-icon" data-del="quiz.${i}">${icon('trash')}</button></div>
            <div class="grid grid-4" style="gap:.4rem">${q.options.map((o, j) => `<label class="row" style="flex-wrap:nowrap;gap:.3rem"><input type="radio" name="qa${i}" data-k="quiz.${i}.answer" data-num value="${j}" ${q.answer === j ? 'checked' : ''} style="accent-color:var(--green);width:18px;height:18px"><input type="text" data-k="quiz.${i}.options.${j}" value="${esc(o)}" placeholder="${String.fromCharCode(65 + j)}"></label>`).join('')}</div></div>`).join('')}<button class="btn btn-ghost btn-sm" data-add="quiz">${icon('plus')}Асуулт нэмэх</button></div>
          <div class="card"><h3>Бодоод хариулах асуулт</h3>${d.questions.map((q, i) => `<div class="row mb-1" style="flex-wrap:nowrap"><input type="text" data-k="questions.${i}" value="${esc(q)}" placeholder="Open question"><button class="btn btn-ghost btn-icon btn-sm" data-del="questions.${i}">${icon('trash')}</button></div>`).join('')}<button class="btn btn-ghost btn-sm" data-add="questions">${icon('plus')}Асуулт нэмэх</button></div>`;
        side.innerHTML = `<div class="card"><div class="row between mb-2"><b>Төлөв</b>${UI.statusChip(d.status)}</div><div class="stack">
          <button class="btn btn-ghost" data-s="draft">${icon('save')}Ноорог хадгалах</button><button class="btn btn-ghost" data-prev>${icon('eye')}Сурагчийн харагдацаар үзэх</button>
          <button class="btn btn-gold" data-s="published">${icon('send')}${d.status === 'published' ? 'Хадгалж шинэчлэх' : 'Нийтлэх'}</button></div></div>
          <div class="card small muted">${icon('shield')} Зохиогчийн эрхтэй номын бүтэн текстийг хуулж оруулахгүй. Өөрийн бичсэн, эсвэл сургалтад ашиглах зөвшөөрөлтэй эх ашиглана уу. Сурах бичгийн (Spark 1 г.м.) уншлагыг "Ном (гадуур унших)" төрлөөр асуулттай нь оноож болно.</div>`;
        window.scrollTo(0, y);
      }
      const onEdit = (e) => {
        const x = e.target;
        if (x.matches('[data-cls]')) { d.classIds = x.checked ? Array.from(new Set(d.classIds.concat(x.dataset.cls))) : d.classIds.filter((c) => c !== x.dataset.cls); return; }
        if (!x.dataset.k || (x.type === 'radio' && !x.checked)) return;
        setPath(d, x.dataset.k, x.dataset.num !== undefined ? Number(x.value) : x.value);
        if (x.dataset.k === 'kind' && e.type === 'change') draw();
      };
      main.addEventListener('input', onEdit); main.addEventListener('change', onEdit);
      main.addEventListener('click', (e) => {
        const a = e.target.closest('[data-add]');
        if (a) { const k = a.dataset.add; d[k].push(k === 'vocab' ? { word: '', mn: '' } : k === 'quiz' ? { q: '', options: ['', '', '', ''], answer: 0 } : ''); draw(); }
        const r = e.target.closest('[data-del]'); if (r) { const ks = r.dataset.del.split('.'); const i = +ks.pop(); getPath(d, ks.join('.')).splice(i, 1); draw(); }
      });
      const clean = () => { const c = clone(d); c.vocab = c.vocab.filter((v) => v.word.trim()); c.quiz = c.quiz.filter((q) => q.q.trim() && q.options.filter((o) => o.trim()).length >= 2); c.questions = c.questions.filter((q) => q.trim()); return c; };
      side.addEventListener('click', (e) => {
        if (e.target.closest('[data-prev]')) {
          const r = clean(); let cleanup = null;
          UI.modal({ title: 'Сурагчийн харагдацаар урьдчилан үзэх', wide: true, body: `<div class="preview-bar">${icon('eye')} Урьдчилан харах горим</div>` + readingBody(r, true), mount: (m) => { cleanup = readingPlayer(m, r, { preview: true }); }, onClose: () => cleanup && cleanup() });
          return;
        }
        const b = e.target.closest('[data-s]'); if (!b) return;
        if (!d.title.trim()) return UI.toast('Гарчиг оруулна уу.', 'err');
        const c = clean();
        if (b.dataset.s === 'published') {
          if (!c.classIds.length) return UI.toast('Анги / бүлэг сонгоно уу.', 'err');
          if (c.kind === 'story' && !c.text.trim() && !(c.pages && c.pages.length)) return UI.toast('Уншлагын эхийг оруулна уу.', 'err');
          if (!c.quiz.length && !c.questions.length) return UI.toast('Дор хаяж нэг асуулт нэмнэ үү.', 'err');
        }
        c.status = b.dataset.s;
        Store.saveReading(c);
        UI.toast(c.status === 'published' ? 'Нийтэллээ — сурагчдын Уншлагын буланд харагдана. 📖' : 'Хадгаллаа.', 'ok');
        App.go('/t/reading');
      });
      draw();
    },
  };

  V.readingCard = readingCard;
})();

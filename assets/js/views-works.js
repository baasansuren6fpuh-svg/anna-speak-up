/* =========================================================
   Student works — Бүтээлийн хэсэг (photos of class work)
   Images are resized in the browser and stored in IndexedDB.
   A work appears in the class gallery only after the teacher approves it.
   ========================================================= */
window.Views = window.Views || {};
(function () {
  const V = window.Views;
  const { esc } = UI;
  const MAX_FILES = 4;
  const ST = { pending: ['Багш хянаж байна', 'chip-orange'], approved: ['Ангийн галерейд', 'chip-green'], private: ['Зөвхөн багш харна', 'chip-gray'] };
  const chip = (s) => `<span class="chip ${ST[s][1]}">${ST[s][0]}</span>`;

  /** Resize an image file to a JPEG blob (max side px) */
  function toBlob(file, max) {
    return new Promise((res, rej) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, (max || 1280) / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        c.toBlob((b) => (b ? res(b) : rej(new Error('Зураг хөрвүүлж чадсангүй'))), 'image/jpeg', .82);
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Зураг уншиж чадсангүй')); };
      img.src = url;
    });
  }

  const urls = [];
  /** Load <img data-img="id"> sources from IndexedDB */
  async function hydrate(root) {
    for (const im of root.querySelectorAll('img[data-img]')) {
      try { const b = await AudioDB.get(im.dataset.img); if (b) { const u = URL.createObjectURL(b); urls.push(u); im.src = u; im.classList.add('ok'); } else im.alt = 'Зураг энэ төхөөрөмж дээр олдсонгүй'; } catch (e) { }
    }
  }
  function revoke() { while (urls.length) URL.revokeObjectURL(urls.pop()); }

  function lightbox(src, caption) {
    UI.modal({ title: caption || 'Бүтээл', wide: true, body: `<img src="${src}" alt="${esc(caption || '')}" style="width:100%;border-radius:14px">` });
  }

  function workCard(w, opts) {
    const s = Store.student(w.studentId) || {}, t = Store.topic(w.topicId);
    const me = opts.sid;
    return `<div class="card work-card">
      <div class="work-imgs n${Math.min(w.imageIds.length, 4)}">${w.imageIds.map((id) => `<img data-img="${id}" alt="${esc(w.title)}" data-zoom="${esc(w.title)}">`).join('')}</div>
      <div class="work-body">
        <div class="row between"><b>${esc(w.title)}</b>${opts.showStatus ? chip(w.status) : ''}</div>
        ${w.description ? `<p class="small mb-0">${esc(w.description)}</p>` : ''}
        <div class="row small muted">${opts.showAuthor ? UI.avatar(s) + ' ' + esc(s.short || '') + ' ·' : ''} ${UI.fmtDate(w.createdAt)}${t ? ' · ' + esc(t.title) : ''}</div>
        ${w.feedback && (opts.showStatus || opts.teacher) ? `<div class="notice notice-ok small">${icon('chat')}<span><b>Багш:</b> ${esc(w.feedback)}</span></div>` : ''}
        ${opts.gallery ? `<button class="btn btn-ghost btn-sm ${me && (w.likes || []).includes(me) ? 'liked' : ''}" data-like="${w.id}">👏 <span>${(w.likes || []).length}</span></button>` : ''}
        ${opts.teacher ? `<textarea rows="2" data-wfb="${w.id}" placeholder="Сэтгэгдэл / санал (сурагчид харагдана)">${esc(w.feedback || '')}</textarea>
          <div class="row"><button class="btn btn-green btn-sm" data-wset="${w.id}" data-st="approved">${icon('checkCircle')}Галерейд нийтлэх</button><button class="btn btn-ghost btn-sm" data-wset="${w.id}" data-st="private">${icon('lock')}Зөвхөн надад</button><button class="btn btn-ghost btn-icon btn-sm" data-wdel="${w.id}" style="color:var(--red)" aria-label="Устгах">${icon('trash')}</button></div>` : ''}
        ${opts.own && w.status !== 'approved' ? `<button class="btn btn-ghost btn-sm" data-wdel="${w.id}">${icon('trash')}Устгах</button>` : ''}
      </div></div>`;
  }

  /* ---------------- Student ---------------- */
  V.sWorks = {
    title: 'Миний бүтээл',
    render(ctx) {
      const s = ctx.user.person;
      const mine = Store.works({ studentId: s.id });
      const gallery = Store.works({ classId: s.classId, status: 'approved' });
      return `<div class="page-head"><div><h1>Бүтээлийн хэсэг 🎨</h1><p>Анги дээр хийсэн постер, зураг, бичвэр, төслөө зураг авч оруул. Багш баталсны дараа ангийн галерейд гарна.</p></div></div>
        <div class="grid grid-3 mb-3">
          <div class="card" style="grid-column:span 2"><div class="card-title"><div class="icon-badge ib-orange">${icon('upload')}</div><div><h3 class="mb-0">Бүтээл оруулах</h3><div class="small muted">Өдөрт эхний бүтээлд +${Store.settings().xp.work} XP</div></div></div>
            <label class="drop" id="drop"><input type="file" id="wFiles" accept="image/*" capture="environment" multiple hidden>
              ${icon('upload', 'icon-lg')}<b>Зураг авах эсвэл сонгох</b><span class="small muted">Утсанд камер нээгдэнэ · ${MAX_FILES} хүртэл зураг</span></label>
            <div class="row mt-1" id="wPrev"></div>
            <div class="grid grid-2 mt-2"><div class="field"><label class="lbl" for="wTitle">Бүтээлийн нэр *</label><input id="wTitle" type="text" placeholder="e.g. My Dream School poster"></div>
              <div class="field"><label class="lbl" for="wTopic">Холбогдох сэдэв</label><select id="wTopic"><option value="">—</option>${Store.visibleTopics(s).map((t) => `<option value="${t.id}">${esc(t.title)}</option>`).join('')}</select></div></div>
            <div class="field"><label class="lbl" for="wDesc">Тайлбар (англиар)</label><textarea id="wDesc" rows="2" placeholder="This is my poster about … I used …"></textarea></div>
            <label class="check mb-1"><input type="checkbox" id="wSafe"><span>Зурагт хүний нүүр царай, бүтэн нэр, хаяг зэрэг хувийн мэдээлэл <b>байхгүй</b>.</span></label>
            <label class="check mb-2"><input type="checkbox" id="wOk"><span>Багш баталсны дараа миний бүтээл <b>ангийн галерейд</b> ангийнхандаа харагдахыг зөвшөөрч байна.</span></label>
            <button class="btn btn-gold" data-wsend>${icon('send')}Бүтээл илгээх</button></div>
          <div class="card"><div class="card-title"><div class="icon-badge ib-teal">${icon('shield')}</div><h3>Санамж</h3></div>
            <div class="line-item small">📸 Гэрэлтэй газар, бүтээлээ бүтнээр нь ав</div><div class="line-item small">🙈 Хүний нүүр зураг бүү оруул</div><div class="line-item small">✍️ Бүтээлээ англиар 1–2 өгүүлбэрээр тайлбарла</div><div class="line-item small">👀 Галерей зөвхөн манай ангийнханд харагдана</div></div>
        </div>
        <h2>Миний бүтээлүүд</h2>
        ${mine.length ? `<div class="grid grid-auto mb-3">${mine.map((w) => workCard(w, { showStatus: true, own: true })).join('')}</div>` : '<div class="card empty mb-3">' + icon('inbox') + '<p>Одоогоор бүтээл оруулаагүй байна.</p></div>'}
        <h2>Ангийн галерей</h2>
        ${gallery.length ? `<div class="grid grid-auto">${gallery.map((w) => workCard(w, { gallery: true, showAuthor: true, sid: s.id })).join('')}</div>` : '<div class="card empty">' + icon('star') + '<p>Галерей хоосон байна. Багш баталсан бүтээлүүд энд харагдана.</p></div>'}`;
    },
    mount(el, ctx) {
      const sid = ctx.user.id, s = ctx.user.person;
      let files = [];
      const prev = el.querySelector('#wPrev'), inp = el.querySelector('#wFiles');
      function drawPrev() {
        prev.innerHTML = files.map((f, i) => `<div class="thumb"><img src="${f.url}" alt=""><button class="btn btn-red btn-icon btn-sm" data-rm="${i}" aria-label="Хасах">${icon('x')}</button></div>`).join('');
      }
      inp.addEventListener('change', () => {
        const add = Array.from(inp.files || []).filter((f) => /^image\//.test(f.type));
        if (files.length + add.length > MAX_FILES) UI.toast('Хамгийн ихдээ ' + MAX_FILES + ' зураг.', 'err');
        add.slice(0, MAX_FILES - files.length).forEach((f) => files.push({ file: f, url: URL.createObjectURL(f) }));
        inp.value = ''; drawPrev();
      });
      el.addEventListener('click', async (e) => {
        const g = (x) => e.target.closest(x); let b;
        if ((b = g('[data-rm]'))) { e.preventDefault(); URL.revokeObjectURL(files[+b.dataset.rm].url); files.splice(+b.dataset.rm, 1); drawPrev(); return; }
        if ((b = g('[data-zoom]')) && b.src) return lightbox(b.src, b.dataset.zoom);
        if ((b = g('[data-like]'))) { const w = Store.toggleLike(b.dataset.like, sid); b.classList.toggle('liked', w.likes.includes(sid)); b.querySelector('span').textContent = w.likes.length; return; }
        if ((b = g('[data-wdel]'))) { if (await UI.confirm('Устгах уу?', 'Энэ бүтээлийг устгана.', 'Устгах')) { Store.deleteWork(b.dataset.wdel); App.render(); } return; }
        if (g('[data-wsend]')) {
          const title = el.querySelector('#wTitle').value.trim();
          if (!files.length) return UI.toast('Дор хаяж нэг зураг оруулна уу.', 'err');
          if (!title) return UI.toast('Бүтээлийн нэрийг бичнэ үү.', 'err');
          if (!el.querySelector('#wSafe').checked || !el.querySelector('#wOk').checked) return UI.toast('Хоёр баталгаажуулалтыг тэмдэглэнэ үү.', 'err');
          const btn = g('[data-wsend]'); btn.disabled = true;
          try {
            const imageIds = [];
            for (const f of files) { const blob = await toBlob(f.file, 1280); const id = Store.uid('img'); await AudioDB.put(id, blob); imageIds.push(id); }
            const { res } = Store.addWork({ studentId: sid, classId: s.classId, title, description: el.querySelector('#wDesc').value.trim(), topicId: el.querySelector('#wTopic').value || null, imageIds });
            files.forEach((f) => URL.revokeObjectURL(f.url)); files = [];
            UI.toast('Бүтээл илгээгдлээ! Багш хянасны дараа галерейд гарна. 🎨', 'ok'); UI.reward(res, 'Бүтээл оруулсан');
            App.render();
          } catch (er) { btn.disabled = false; UI.toast('Алдаа: ' + er.message, 'err'); }
        }
      });
      hydrate(el);
      return () => { revoke(); files.forEach((f) => URL.revokeObjectURL(f.url)); };
    },
  };

  /* ---------------- Teacher ---------------- */
  V.tWorks = {
    title: 'Бүтээлийн галерей',
    render(ctx) {
      const f = ctx.query.f || 'pending', c = ctx.query.c || '';
      const all = Store.works(c ? { classId: c } : {});
      const list = f === 'all' ? all : all.filter((w) => w.status === f);
      const n = (k) => all.filter((w) => w.status === k).length;
      const q = (k, v) => '#/t/works?' + new URLSearchParams(Object.assign({ f, c }, { [k]: v })).toString();
      return `<div class="page-head"><div><h1>Бүтээлийн галерей</h1><p>Сурагчдын оруулсан бүтээлийг хянаж, ангийн галерейд нийтэлнэ. Галерей зөвхөн тухайн ангийн нэвтэрсэн сурагчдад харагдана.</p></div>
        <select style="width:auto" onchange="location.hash='${q('c', '')}'.replace('c=','c='+this.value)"><option value="">Бүх анги / бүлэг</option>${Store.classes().map((x) => `<option value="${x.id}" ${c === x.id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
        <div class="row mb-2">${[['pending', 'Хянах', n('pending')], ['approved', 'Галерейд', n('approved')], ['private', 'Зөвхөн багш', n('private')], ['all', 'Бүгд', all.length]].map(([k, l, cnt]) => `<a class="chip ${f === k ? 'active' : ''}" href="${q('f', k)}">${l} · ${cnt}</a>`).join('')}</div>
        ${list.length ? `<div class="grid grid-auto">${list.map((w) => workCard(w, { teacher: true, showStatus: true, showAuthor: true })).join('')}</div>` : `<div class="card empty">${icon('inbox')}<p>Энд харуулах бүтээл алга.</p></div>`}`;
    },
    mount(el) {
      el.addEventListener('click', async (e) => {
        const g = (x) => e.target.closest(x); let b;
        if ((b = g('[data-zoom]')) && b.src) return lightbox(b.src, b.dataset.zoom);
        if ((b = g('[data-wset]'))) {
          const id = b.dataset.wset, fb = el.querySelector(`[data-wfb="${id}"]`).value.trim();
          Store.updateWork(id, { status: b.dataset.st, feedback: fb, reviewedAt: new Date().toISOString() });
          UI.toast(b.dataset.st === 'approved' ? 'Ангийн галерейд нийтэллээ. 🎉' : 'Зөвхөн багш харахаар хадгаллаа.', 'ok'); App.render(); return;
        }
        if ((b = g('[data-wdel]')) && (await UI.confirm('Устгах уу?', 'Энэ бүтээл болон зургийг устгана.', 'Устгах'))) { Store.deleteWork(b.dataset.wdel); App.render(); }
      });
      hydrate(el);
      return revoke;
    },
  };

  V.workHydrate = hydrate;
  V.workCard = workCard;
})();

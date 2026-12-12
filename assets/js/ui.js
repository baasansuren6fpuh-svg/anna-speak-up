/* =========================================================
   UI helpers: escaping, toasts, modals, TTS, recorder, media
   ========================================================= */
(function () {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function toast(msg, kind, ms) {
    let box = $('.toasts'); if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('role', 'status'); document.body.appendChild(box); }
    const t = document.createElement('div');
    t.className = 'toast ' + (kind || '');
    t.innerHTML = icon(kind === 'err' ? 'alert' : kind === 'xp' ? 'star' : 'checkCircle') + '<span>' + esc(msg) + '</span>';
    box.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transition = 'opacity .3s'; setTimeout(() => t.remove(), 300); }, ms || 3200);
  }

  function burst(xp, label) {
    const b = document.createElement('div');
    b.className = 'burst';
    b.innerHTML = '<div class="b-xp">+' + xp + ' XP</div><div class="b-lbl">' + esc(label || 'Сайн байна!') + '</div>';
    document.body.appendChild(b);
    setTimeout(() => b.remove(), 1700);
  }

  /** Celebrate XP and new badges after Store.complete() */
  function reward(res, label) {
    if (!res) return;
    if (res.awarded > 0) { burst(res.awarded, label); toast('+' + res.awarded + ' XP — ' + (label || 'оноо нэмэгдлээ'), 'xp'); }
    else if (res.already) toast('Энэ даалгаврын оноог өмнө нь авсан байна. Давтан дасгал хийсэн нь сайн! 👍', '');
    (res.badges || []).forEach((id, i) => {
      const b = Store.BADGES.find((x) => x.id === id);
      if (b) setTimeout(() => modal({
        title: 'Шинэ амжилтын тэмдэг!',
        body: '<div class="center"><div class="badge-medal" style="background:' + b.bg + ';width:110px;height:110px;font-size:3rem">' + b.emoji + '</div><h2>' + esc(b.name) + '</h2><p class="muted">' + esc(b.mn) + ' — ' + esc(b.desc) + '</p></div>',
        actions: [{ label: 'Гайхалтай!', cls: 'btn-gold', close: true }],
      }), 900 + i * 400);
    });
    if (window.App) App.refreshChrome();
  }

  function modal(opts) {
    const back = document.createElement('div');
    back.className = 'modal-back';
    back.innerHTML = '<div class="modal ' + (opts.wide ? 'wide' : '') + '" role="dialog" aria-modal="true" aria-label="' + esc(opts.title || '') + '">' +
      '<div class="modal-head"><h3 class="grow">' + esc(opts.title || '') + '</h3><button class="btn btn-ghost btn-icon" data-x aria-label="Хаах">' + icon('x') + '</button></div>' +
      '<div class="modal-body">' + (opts.body || '') + '</div>' +
      (opts.actions && opts.actions.length ? '<div class="modal-foot">' + opts.actions.map((a, i) => '<button class="btn ' + (a.cls || 'btn-ghost') + '" data-a="' + i + '">' + (a.icon ? icon(a.icon) : '') + esc(a.label) + '</button>').join('') + '</div>' : '') +
      '</div>';
    const close = () => { back.remove(); document.removeEventListener('keydown', onKey); opts.onClose && opts.onClose(); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    back.addEventListener('click', (e) => {
      if (e.target === back || e.target.closest('[data-x]')) return close();
      const a = e.target.closest('[data-a]');
      if (a) { const act = opts.actions[+a.dataset.a]; const r = act.onClick ? act.onClick(back) : null; if (act.close !== false && r !== false) close(); }
    });
    document.body.appendChild(back);
    opts.mount && opts.mount(back.querySelector('.modal'), close);
    const f = back.querySelector('input,textarea,select'); if (f) setTimeout(() => f.focus(), 50);
    return { el: back, close };
  }

  function confirmBox(title, text, okLabel, cls) {
    return new Promise((res) => modal({
      title, body: '<p>' + esc(text) + '</p>',
      actions: [{ label: 'Болих', close: true, onClick: () => res(false) }, { label: okLabel || 'Тийм', cls: cls || 'btn-red', onClick: () => res(true) }],
      onClose: () => res(false),
    }));
  }

  /* ---------------- Text-to-speech ---------------- */
  let voices = [];
  function loadVoices() { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; }
  if (window.speechSynthesis) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }
  function speak(text, rate) {
    if (!window.speechSynthesis) { toast('Энэ хөтөч дуут уншлагыг дэмжихгүй байна.', 'err'); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(String(text).replace(/[…_]+/g, ' '));
    u.lang = 'en-US'; u.rate = rate || .9;
    const v = voices.find((v) => /en-(US|GB)/i.test(v.lang) && /female|samantha|google|zira|aria|jenny/i.test(v.name)) || voices.find((v) => /^en/i.test(v.lang));
    if (v) u.voice = v;
    speechSynthesis.speak(u);
  }

  /* ---------------- Recorder widget ---------------- */
  function fmtTime(s) { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }

  function recorder(el, opts) {
    opts = opts || {};
    const max = opts.maxSec || 120;
    const st = { state: 'idle', blob: null, url: null, dur: 0, stream: null, mr: null, chunks: [], t0: 0, timer: null, raf: null, ctx: null };
    const supported = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
    const insecure = !window.isSecureContext;

    function render() {
      const s = st.state;
      const label = {
        idle: 'Бэлэн. Микрофон дээр дарж бичлэгээ эхлүүлээрэй.',
        asking: 'Микрофоны зөвшөөрөл хүлээж байна… Хөтчийн цонхонд "Allow / Зөвшөөрөх" дарна уу.',
        recording: '● Бичиж байна… Ярьж дуусаад зогсоох товч дарна уу.',
        recorded: '✓ Бичлэг бэлэн. Сонсоод, хэрэгтэй бол дахин бичээрэй.',
        denied: 'Микрофоны зөвшөөрөл олгогдоогүй байна. Хөтчийн хаягийн мөрөн дэх 🔒 / 🎤 тэмдэг дээр дарж микрофоныг зөвшөөрнө үү.',
        unsupported: insecure ? 'Микрофон ашиглахын тулд сайтыг https эсвэл http://localhost-оор нээнэ үү (README-г үзнэ үү).' : 'Энэ хөтөч бичлэг хийхийг дэмжихгүй байна. Chrome, Edge эсвэл Safari-н сүүлийн хувилбарыг ашиглана уу.',
        error: 'Микрофон олдсонгүй эсвэл алдаа гарлаа. Микрофоноо шалгаад дахин оролдоно уу.',
      }[s];
      const color = { recording: 'var(--orange)', recorded: 'var(--green)', denied: 'var(--red)', unsupported: 'var(--red)', error: 'var(--red)' }[s] || 'var(--muted)';
      el.innerHTML = '<div class="recorder">' +
        (s === 'recorded'
          ? '<div class="icon-badge ib-green" style="margin:0 auto;width:70px;height:70px;border-radius:50%">' + icon('checkCircle', 'icon-lg') + '</div>'
          : '<button class="mic-btn ' + (s === 'recording' ? 'recording' : '') + '" data-r="toggle" aria-label="' + (s === 'recording' ? 'Бичлэг зогсоох' : 'Бичлэг эхлүүлэх') + '" ' + (s === 'unsupported' || s === 'asking' ? 'disabled' : '') + '>' + icon(s === 'recording' ? 'stop' : 'mic') + '</button>') +
        '<div class="rec-time">' + fmtTime(s === 'recording' ? (Date.now() - st.t0) / 1000 : st.dur) + ' <span class="muted small">/ ' + fmtTime(max) + '</span></div>' +
        (s === 'recording' ? '<div class="meter">' + '<i></i>'.repeat(18) + '</div>' : '') +
        '<div class="rec-state" style="color:' + color + '" aria-live="polite">' + label + '</div>' +
        (s === 'recorded' ? '<audio controls src="' + st.url + '" style="width:100%;margin-top:1rem"></audio>' : '') +
        '<div class="row mt-2" style="justify-content:center">' +
        (s === 'idle' || s === 'denied' || s === 'error' ? '<button class="btn btn-purple" data-r="start">' + icon('mic') + 'Бичлэг эхлүүлэх</button>' : '') +
        (s === 'recording' ? '<button class="btn btn-red" data-r="stop">' + icon('stop') + 'Бичлэг зогсоох</button>' : '') +
        (s === 'recorded' ? '<button class="btn btn-ghost" data-r="play">' + icon('play') + 'Бичлэг сонсох</button><button class="btn btn-ghost" data-r="redo">' + icon('refresh') + 'Дахин бичих</button>' : '') +
        '</div></div>';
    }

    async function start() {
      if (!supported) { st.state = 'unsupported'; return render(); }
      st.state = 'asking'; render();
      try {
        st.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      } catch (e) {
        st.state = (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) ? 'denied' : 'error'; render(); return;
      }
      st.chunks = [];
      const mime = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find((m) => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m));
      st.mr = new MediaRecorder(st.stream, mime ? { mimeType: mime } : undefined);
      st.mr.ondataavailable = (e) => { if (e.data && e.data.size) st.chunks.push(e.data); };
      st.mr.onstop = () => {
        st.blob = new Blob(st.chunks, { type: st.mr.mimeType || 'audio/webm' });
        if (st.url) URL.revokeObjectURL(st.url);
        st.url = URL.createObjectURL(st.blob);
        st.dur = (Date.now() - st.t0) / 1000;
        cleanup(); st.state = 'recorded'; render();
        opts.onChange && opts.onChange(api);
      };
      st.mr.start(250); st.t0 = Date.now(); st.state = 'recording'; render();
      st.timer = setInterval(() => {
        const t = (Date.now() - st.t0) / 1000;
        const tEl = el.querySelector('.rec-time'); if (tEl) tEl.firstChild.nodeValue = fmtTime(t) + ' ';
        if (t >= max) stop();
      }, 250);
      try {
        st.ctx = new (window.AudioContext || window.webkitAudioContext)();
        const an = st.ctx.createAnalyser(); an.fftSize = 64;
        st.ctx.createMediaStreamSource(st.stream).connect(an);
        const data = new Uint8Array(an.frequencyBinCount);
        const loop = () => {
          an.getByteFrequencyData(data);
          el.querySelectorAll('.meter i').forEach((b, i) => { b.style.height = Math.max(4, (data[i + 2] || 0) / 255 * 36) + 'px'; });
          st.raf = requestAnimationFrame(loop);
        };
        loop();
      } catch (e) { }
    }
    function stop() { if (st.mr && st.mr.state !== 'inactive') st.mr.stop(); }
    function cleanup() {
      clearInterval(st.timer); cancelAnimationFrame(st.raf);
      if (st.stream) st.stream.getTracks().forEach((t) => t.stop());
      if (st.ctx) st.ctx.close().catch(() => { });
      st.stream = null; st.ctx = null;
    }
    function reset() { if (st.url) URL.revokeObjectURL(st.url); st.blob = null; st.url = null; st.dur = 0; st.state = 'idle'; render(); opts.onChange && opts.onChange(api); }

    el.addEventListener('click', (e) => {
      const b = e.target.closest('[data-r]'); if (!b) return;
      const a = b.dataset.r;
      if (a === 'toggle') st.state === 'recording' ? stop() : start();
      if (a === 'start') start();
      if (a === 'stop') stop();
      if (a === 'redo') reset();
      if (a === 'play') { const au = el.querySelector('audio'); au && au.play(); }
    });
    if (!supported) st.state = 'unsupported';
    render();
    const api = { get blob() { return st.blob; }, get duration() { return st.dur; }, get state() { return st.state; }, reset, destroy() { stop(); cleanup(); } };
    return api;
  }

  /* ---------------- Media embed ---------------- */
  function mediaEmbed(url) {
    if (!url) return '';
    const u = String(url).trim();
    const yt = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
    if (yt) return '<div class="media-embed"><iframe src="https://www.youtube-nocookie.com/embed/' + yt[1] + '" title="Video" allow="accelerometer; encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>';
    const vm = u.match(/vimeo\.com\/(\d+)/);
    if (vm) return '<div class="media-embed"><iframe src="https://player.vimeo.com/video/' + vm[1] + '" title="Video" allowfullscreen loading="lazy"></iframe></div>';
    if (/\.(mp3|wav|ogg|m4a|aac)(\?|$)/i.test(u)) return '<audio controls preload="none" src="' + esc(u) + '" style="width:100%"></audio>';
    if (/\.(mp4|webm|mov)(\?|$)/i.test(u)) return '<div class="media-embed"><video controls preload="metadata" src="' + esc(u) + '"></video></div>';
    if (/^https?:\/\//i.test(u)) return '<a class="btn btn-ghost" href="' + esc(u) + '" target="_blank" rel="noopener">' + icon('link') + 'Холбоосыг нээх</a>';
    return '';
  }

  function avatar(person, cls) {
    if (!person) return '';
    const n = person.short || person.name || '?';
    return '<span class="avatar ' + (cls || '') + '" style="background:' + (person.color || 'var(--purple)') + '">' + esc(n.charAt(0)) + '</span>';
  }

  function fmtDate(d, withTime) {
    if (!d) return '—';
    const x = new Date(d); if (isNaN(x)) return d;
    const s = x.getFullYear() + '.' + String(x.getMonth() + 1).padStart(2, '0') + '.' + String(x.getDate()).padStart(2, '0');
    return withTime ? s + ' ' + String(x.getHours()).padStart(2, '0') + ':' + String(x.getMinutes()).padStart(2, '0') : s;
  }
  function ago(d) {
    const s = (Date.now() - new Date(d)) / 1000;
    if (s < 60) return 'дөнгөж сая'; if (s < 3600) return Math.floor(s / 60) + ' мин өмнө';
    if (s < 86400) return Math.floor(s / 3600) + ' цагийн өмнө'; return Math.floor(s / 86400) + ' өдрийн өмнө';
  }

  const STATUS = {
    draft: ['Ноорог', 'chip-gray'], published: ['Нийтлэгдсэн', 'chip-green'], unpublished: ['Нийтлэлээс буцаасан', 'chip-orange'], archived: ['Архивласан', 'chip-purple'],
    submitted: ['Хянаагүй', 'chip-orange'], reviewed: ['Хянасан', 'chip-green'], redo: ['Дахин хийх', 'chip-red'],
  };
  const statusChip = (s) => { const x = STATUS[s] || [s, 'chip-gray']; return '<span class="chip ' + x[1] + '">' + x[0] + '</span>'; };

  function logoMark(size) {
    const logo = Store.settings().logo;
    return '<span class="brand-logo" style="' + (size ? 'width:' + size + 'px;height:' + size + 'px' : '') + '">' + (logo ? '<img src="' + logo + '" alt="SPEAK UP! лого">' : icon('mic')) + '</span>';
  }
  /** Official school emblem — Нийслэлийн 57 дугаар сургууль */
  function schoolLogo(size, cls) {
    return '<img class="school-logo ' + (cls || '') + '" src="assets/img/school-57-logo.jpg" width="' + (size || 44) + '" height="' + (size || 44) + '" alt="Нийслэлийн 57 дугаар сургуулийн лого">';
  }
  /** Teacher photo: uploaded in Settings, otherwise the file assets/img/teacher.jpg */
  function teacherPhotoSrc() { return (Store.settings() && Store.settings().teacherPhoto) || 'assets/img/teacher.jpg'; }
  function brand(dark) {
    return '<a class="brand" href="#/">' + logoMark() + '<span><span class="brand-name">SPEAK <span>UP!</span></span><br><span class="brand-sub">English Speaking Club</span></span></a>';
  }

  /** Resize an image file to a data URL (keeps localStorage small) */
  function imageToDataURL(file, max) {
    return new Promise((res, rej) => {
      const fr = new FileReader();
      fr.onload = () => {
        const img = new Image();
        img.onload = () => {
          const k = Math.min(1, (max || 480) / Math.max(img.width, img.height));
          const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL('image/jpeg', .85));
        };
        img.onerror = rej; img.src = fr.result;
      };
      fr.onerror = rej; fr.readAsDataURL(file);
    });
  }

  function download(name, text, type) {
    const blob = new Blob([text], { type: type || 'text/plain' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  window.UI = { esc, $, $$, toast, burst, reward, modal, confirm: confirmBox, speak, recorder, mediaEmbed, avatar, fmtDate, ago, fmtTime, statusChip, logoMark, brand, schoolLogo, teacherPhotoSrc, imageToDataURL, download };
})();

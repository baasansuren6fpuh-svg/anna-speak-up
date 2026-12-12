/* =========================================================
   AI service
   - "claude": real AI through the local server (server.py → Claude API).
     The API key stays on the server, never in the browser.
   - "demo":   simulated content from templates / rules.
     Always labelled as demo in the UI — never shown as real AI.
   ========================================================= */
(function () {
  let health = null;

  async function status(force) {
    if (Store.settings().aiMode === 'demo') return { connected: false, reason: 'forced-demo' };
    if (health && !force) return health;
    if (!/^https?:/.test(location.protocol)) { health = { connected: false, reason: 'file' }; return health; }
    try {
      const r = await fetch('api/health', { cache: 'no-store' });
      const j = await r.json();
      health = { connected: !!j.ai, model: j.model || null, reason: j.ai ? 'ok' : (j.reason || 'no-key') };
    } catch (e) { health = { connected: false, reason: 'no-server' }; }
    return health;
  }

  async function post(path, body) {
    const headers = { 'Content-Type': 'application/json' };
    const tk = window.Sync && Sync.token(); if (tk) headers.Authorization = 'Bearer ' + tk;
    const r = await fetch(path, { method: 'POST', headers, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) throw new Error(j.error || ('HTTP ' + r.status));
    return j;
  }

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------------- Topic generation ---------------- */
  async function generateTopic(input) {
    const st = await status();
    if (st.connected) {
      const j = await post('api/ai/topic', input);
      return { source: 'claude', model: st.model, data: j.topic };
    }
    await wait(1100);
    return { source: 'demo', data: AITemplates.get(input.title, input.level), matched: AITemplates.has(input.title) };
  }

  /* ---------------- Speaking Buddy ---------------- */
  const PRAISE = ['Great answer! 🌟', 'Nice job! 👏', 'Well done! 😊', 'Wonderful! 🎉', 'Super! 💪', 'I like your answer! ✨', 'Good thinking! 🧠'];
  const FOLLOW = ['Can you tell me more about that?', 'Why do you think so?', 'That\'s interesting! What else?', 'How do you feel about it?', 'Can you give me an example?'];
  const GENERAL_Q = ['What did you do last weekend?', 'What is your favourite food?', 'What do you like doing after school?', 'Who is your favourite person? Why?', 'What is the weather like today?', 'What would you like to learn this year?'];
  const GENERAL_WORDS = [
    { word: 'awesome', mn: 'гайхалтай' }, { word: 'actually', mn: 'үнэндээ' }, { word: 'especially', mn: 'ялангуяа' },
    { word: 'usually', mn: 'ихэвчлэн' }, { word: 'delicious', mn: 'амттай' }, { word: 'excited', mn: 'догдолсон, баяртай' },
  ];
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // Gentle grammar corrections for common A1–A2 mistakes
  const RULES = [
    [/\bi\b/g, 'I', '"I" үргэлж томоор бичигдэнэ.'],
    [/\bI am (go|play|like|watch|read|eat|study|swim|draw|live|want|have)\b/gi, (m, v) => 'I ' + v, '"I am + үйл үг" биш, "I + үйл үг" эсвэл "I am + -ing".'],
    [/\b(he|she|it|my friend|my mother|my father|my sister|my brother)\s+(like|want|play|go|watch|read|live|love|eat|need)\b/gi, (m, s, v) => s + ' ' + (v.toLowerCase() === 'go' ? 'goes' : v + 's'), 'He / she / it-ийн дараа үйл үгэнд -s нэмнэ.'],
    [/\b(he|she|it)\s+have\b/gi, (m, s) => s + ' has', 'He / she / it → has.'],
    [/\b(he|she|it)\s+do\b/gi, (m, s) => s + ' does', 'He / she / it → does.'],
    [/\b(I|you|we|they)\s+has\b/g, (m, s) => s + ' have', 'I / you / we / they → have.'],
    [/\b(like|love|enjoy|hate)\s+(play|read|draw|swim|watch|cook|sing|dance|run|ride|write|listen)\b(?!ing)/gi, (m, a, v) => a + ' ' + ing(v), 'like / love / enjoy-ийн дараа -ing хэлбэр сайхан сонсогдоно.'],
    [/\bwant (go|play|be|eat|watch|learn|study|see|visit|buy)\b/gi, (m, v) => 'want to ' + v, '"want to + үйл үг".'],
    [/\bcan to\b/gi, 'can', '"can"-ий дараа "to" хэрэггүй.'],
    [/\bmore better\b/gi, 'better', '"more better" биш, зөвхөн "better".'],
    [/\bvery like\b/gi, 'really like', '"very like" биш, "really like" эсвэл "like … very much".'],
    [/\bI am agree\b/gi, 'I agree', '"I am agree" биш, "I agree".'],
    [/\bdidn'?t (went|saw|ate|played|watched|did)\b/gi, (m, v) => 'didn\'t ' + base(v), '"didn\'t"-ийн дараа үйл үгийн үндсэн хэлбэр.'],
    [/\bpeoples\b/gi, 'people', '"people" аль хэдийн олон тоо.'],
    [/\ba (apple|orange|egg|elephant|interesting|amazing|old|hour|umbrella|idea)\b/gi, (m, w) => 'an ' + w, 'Эгшгээр эхэлсэн үгийн өмнө "an".'],
    [/\bmy friend name\b/gi, 'my friend\'s name', 'Хамаарлыг "\'s"-ээр илэрхийлнэ.'],
    [/\bin (monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/gi, (m, d) => 'on ' + cap(d), 'Гарагийн өмнө "on".'],
  ];
  function ing(v) { v = v.toLowerCase(); if (v === 'swim') return 'swimming'; if (v === 'run') return 'running'; if (v.endsWith('e') && v !== 'see') return v.slice(0, -1) + 'ing'; return v + 'ing'; }
  function base(v) { return ({ went: 'go', saw: 'see', ate: 'eat', played: 'play', watched: 'watch', did: 'do' })[v.toLowerCase()] || v; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase(); }

  function correct(text) {
    let out = text.trim();
    const notes = [];
    RULES.forEach(([re, rep, note]) => {
      const before = out;
      out = out.replace(re, rep);
      if (out !== before && !notes.includes(note)) notes.push(note);
    });
    const days = /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|mongolia|ulaanbaatar|english)\b/g;
    const bd = out; out = out.replace(days, (d) => cap(d)); if (out !== bd) notes.push('Гараг, улс, хэлний нэр томоор эхэлнэ.');
    if (/^[a-z]/.test(out)) { out = out.charAt(0).toUpperCase() + out.slice(1); notes.push('Өгүүлбэр том үсгээр эхэлнэ.'); }
    if (!/[.!?]$/.test(out)) { out += '.'; if (out.split(/\s+/).length > 2) notes.push('Өгүүлбэрийн төгсгөлд цэг тавина.'); }
    const changed = norm(out) !== norm(text) || notes.length > 1;
    return changed && notes.length ? { original: text.trim(), improved: out, note: notes.join(' ') } : null;
  }
  function norm(s) { return s.trim().replace(/[.!?]+$/, ''); }

  function createDemoBuddy(topic, studentName) {
    const qs = topic ? (topic.questions || []).slice() : GENERAL_Q.slice();
    const vocab = topic && topic.vocab && topic.vocab.length ? topic.vocab.map((v) => ({ word: v.word, mn: v.mn })) : GENERAL_WORDS;
    const starters = topic && topic.starters && topic.starters.length ? topic.starters : ['I think …', 'I like … because …', 'My favourite … is …'];
    let qi = 0, wi = 0, followed = false;
    const nextQ = () => {
      if (!followed && qi > 0 && Math.random() < .35) { followed = true; return pick(FOLLOW); }
      followed = false;
      const q = qs[qi % qs.length]; qi++; return q;
    };
    return {
      greet() {
        const t = topic ? 'Today let\'s talk about "' + topic.title + '". ' : 'Let\'s have a friendly chat in English. ';
        return { reply: 'Hi ' + (studentName || 'there') + '! 👋 I\'m Buddy, your English speaking friend. ' + t + 'Don\'t worry about mistakes — we learn by speaking!\n\n' + nextQ(), correction: null, newWord: null };
      },
      respond(msg) {
        const text = String(msg || '').trim();
        if (/[Ѐ-ӿ]/.test(text)) {
          return { reply: 'Let\'s try it in English! 😊 You can do it. Start like this: "' + pick(starters) + '"', correction: null, newWord: null };
        }
        const words = text.split(/\s+/).filter(Boolean);
        const correction = correct(text);
        if (words.length < 3) {
          return { reply: 'Good start! 👍 Can you say a full sentence? Try: "' + pick(starters) + '"', correction, newWord: null };
        }
        let reaction = pick(PRAISE);
        if (/\bbecause\b/i.test(text)) reaction += ' You gave a reason — that\'s excellent!';
        else if (/\b(like|love|enjoy)\b/i.test(text)) reaction += ' That sounds fun!';
        else if (words.length >= 12) reaction += ' What a long, detailed answer!';
        let newWord = null;
        for (let k = 0; k < vocab.length; k++) {
          const w = vocab[(wi + k) % vocab.length];
          if (!new RegExp('\\b' + w.word.split(' ')[0].replace(/[^a-z']/gi, '') + '\\b', 'i').test(text)) { newWord = w; wi = (wi + k + 1) % vocab.length; break; }
        }
        return { reply: reaction + '\n\n' + nextQ(), correction, newWord: newWord ? { word: newWord.word, meaning: newWord.mn } : null };
      },
    };
  }

  async function buddyReply(ctx) {
    const st = await status();
    if (st.connected) {
      const j = await post('api/ai/buddy', ctx);
      return Object.assign({ source: 'claude' }, j);
    }
    return null; // caller uses demo engine
  }

  window.AI = { status, generateTopic, createDemoBuddy, buddyReply, correct };
})();

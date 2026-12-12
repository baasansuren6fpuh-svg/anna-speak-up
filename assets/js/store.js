/* =========================================================
   Data layer — localStorage (JSON) + IndexedDB (audio blobs)
   All access goes through window.Store so a real backend
   (REST/Firebase/Supabase) can replace it later.
   ========================================================= */
(function () {
  const KEY = 'speakup.v1';
  const SESSION = 'speakup.session';
  const uid = (p) => (p || 'id') + '-' + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-3);
  const now = () => new Date().toISOString();
  const dayKey = (d) => { const x = d ? new Date(d) : new Date(); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d; };

  const BRAND = {
    name: 'SPEAK UP!',
    full: 'SPEAK UP! — English Speaking Club',
    upper: 'SPEAK UP! — ENGLISH SPEAKING CLUB',
    mn: '57-р сургуулийн англи хэлний ярианы клубын цахим платформ',
    school: 'Нийслэлийн Ерөнхий боловсролын 57-р сургууль',
    mottoMn: 'Англиар ярь. Өөртөө итгэ. Боломжоо нээ.',
    mottoEn: 'Your voice. Your confidence. Your future.',
    teacher: 'English Teacher Anna Baasansuren',
    teacherName: 'Anna Baasansuren',
    teacherMn: 'О. Баасансүрэн',
    year: '2026–2027',
  };

  /* Club programme — "Англи хэлний ярианы клубын хөтөлбөр", О. Баасансүрэн */
  const PROGRAM = {
    title: 'Англи хэлний ярианы клубын хөтөлбөр',
    year: '2026–2027 оны хичээлийн жил',
    school: 'Нийслэлийн Ерөнхий боловсролын 57 дугаар сургууль',
    club: 'English Speaking Club',
    scope: '6-р ангийн сурагчид',
    start: '2026-10-16',
    startText: '2026 оны 10 дугаар сарын 16-наас',
    frequency: 'Долоо хоногт 1 удаа',
    sessions: 30,
    author: 'Англи хэлний багш О. Баасансүрэн',
    rationale: 'Сурагчдын англи хэлээр харилцах чадварыг хөгжүүлэх, сурсан мэдлэгээ бодит амьдралд хэрэглэх боломжийг нэмэгдүүлэх, өөрийн санаа бодол, хүсэл сонирхлоо чөлөөтэй илэрхийлэх чадварыг төлөвшүүлэх хэрэгцээнд үндэслэн энэхүү хөтөлбөрийг боловсруулав. Клубын үйл ажиллагаа нь сурагчдад сонирхолтой, идэвхтэй, хамтын оролцоонд тулгуурласан орчинд англи хэлээр харилцах дадлага хийх боломж олгоно.',
    goal: '6-р ангийн сурагчдын англи хэлээр сонсох, ярих чадварыг хөгжүүлж, өдөр тутмын болон нийгэм, соёлын олон талт сэдвээр өөрийн санаа бодлыг ойлгомжтой илэрхийлэх, бусадтай англи хэлээр харилцах итгэл, чадварыг нэмэгдүүлэх.',
    objectives: [
      ['Сурагчдын англи хэлээр ярих идэвх, оролцоог нэмэгдүүлэх.', 'mic', 'Speaking Lab, XP оноо, оролцооны бүртгэл'],
      ['Өдөр тутмын харилцаанд хэрэглэгдэх үг хэллэгийн санг баяжуулах.', 'book', 'Шинэ үгийн карт, дуудлага, тоглоом'],
      ['Асуулт асуух, хариулах, үзэл бодлоо илэрхийлэх чадварыг хөгжүүлэх.', 'chat', 'Ярианы асуулт, AI Speaking Buddy'],
      ['Хосоор болон багаар ажиллах, бусдыг сонсох, хамтран ажиллах чадварыг төлөвшүүлэх.', 'users', 'Хосын ажил, Helpful Teammate тэмдэг'],
      ['Илтгэх, дүрд тоглох, хэлэлцүүлэг өрнүүлэх замаар харилцааны чадварыг хөгжүүлэх.', 'theater', 'Дүрд тоглох, бүтээлч даалгавар, илтгэл'],
      ['Англи хэл сурах сонирхол, эерэг хандлага, бие даан суралцах хүсэл эрмэлзлийг дэмжих.', 'star', 'Тэмдэг, өөрийн үнэлгээ, Кино клуб'],
    ],
    formats: ['Хосын яриа', 'Багийн хэлэлцүүлэг', 'Дүрд тоглох', 'Асуулт-хариулт', 'Тоглоом', 'Богино илтгэл', 'Чөлөөт ярилцлага'],
    method: 'Клубын үйл ажиллагааг сурагч төвтэй, оролцоонд суурилсан, харилцааны арга зүйгээр зохион байгуулна. Сэдвийг сурагчдын нас, хэлний түвшин, сонирхолд нийцүүлэн сонгож, бодит амьдралтай холбон ярилцана. Тогтсон нэг сурах бичгээр хязгаарлахгүй бөгөөд сурагчдын хэрэгцээнд нийцүүлэн сэдэв, даалгавар, үйл ажиллагааг уян хатан өөрчилж болно.',
    outcomes: [
      'Өдөр тутмын сэдвээр англи хэлээр харилцах оролдлого, идэвхээ нэмэгдүүлнэ.',
      'Өөрийн хүсэл сонирхол, үзэл бодлыг энгийн өгүүлбэрээр илэрхийлэх чадвараа хөгжүүлнэ.',
      'Асуулт асуух, хариулах, харилцан ярианд оролцох дадал эзэмшинэ.',
      'Бусдыг сонсох, хамтран ажиллах, санаагаа хүндэтгэлтэй илэрхийлэх чадвараа хөгжүүлнэ.',
      'Англи хэл сурах эерэг хандлага, өөртөө итгэх итгэлээ нэмэгдүүлнэ.',
    ],
    assessment: 'Сурагчдын ахиц дэвшлийг үйл ажиллагааны оролцоо, харилцан ярианд оролцох байдал, үг хэллэгийн хэрэглээ, санаагаа илэрхийлэх чадвар болон өөрийн үнэлгээнд тулгуурлан ажиглаж, аман санал хүсэлт өгнө. Үнэлгээ нь сурагчдыг хооронд нь харьцуулах бус, сурагч бүрийн оролцоо, ахиц дэвшлийг дэмжихэд чиглэнэ.',
    conclusion: 'Англи хэлний ярианы клуб нь 6-р ангийн сурагчдын англи хэлээр харилцах чадварыг хөгжүүлэхийн зэрэгцээ өөртөө итгэх итгэл, бүтээлч сэтгэлгээ, хамтын ажиллагаа, нийгэмших чадварыг дэмжихэд чиглэнэ.',
  };
  /* ХАВСРАЛТ 1 — Сэдэвчилсэн төлөвлөгөө (6В анги) */
  const PLAN = {
    className: '6В',
    start: '2026-10-15',
    quarters: [
      { name: 'I улирал', weeks: 4, from: 1, to: 4 },
      { name: 'II улирал', weeks: 7, from: 5, to: 11 },
      { name: 'III улирал', weeks: 9, from: 12, to: 20 },
      { name: 'IV улирал', weeks: 10, from: 21, to: 30 },
    ],
    topics: [
      ['Getting to Know Each Other', 'Бие биетэйгээ танилцах'], ['All About Me', 'Миний тухай'], ['My Family and Friends', 'Миний гэр бүл, найз нөхөд'], ['My Hobbies and Interests', 'Миний хобби, сонирхол'],
      ['My Daily Routine', 'Миний өдөр тутмын амьдрал'], ['My School Life', 'Миний сургуулийн амьдрал'], ['My Favourite Things', 'Миний дуртай зүйлс'], ['Food and Drinks', 'Хоол, ундаа'],
      ['Healthy Habits', 'Эрүүл дадал хэвшил'], ['Shopping and Money', 'Дэлгүүр хэсэх, мөнгө'], ['Travel and Holidays', 'Аялал, амралт'],
      ['Places in My Town', 'Миний амьдардаг газрын онцлог'], ['Festivals Around the World', 'Дэлхийн улс орнуудын баяр ёслол'], ['Mongolian Culture and Traditions', 'Монголын соёл, уламжлал'],
      ['My Favourite Season', 'Миний дуртай улирал'], ['Books, Movies and Music', 'Ном, кино, хөгжим'], ['The Power of Friendship', 'Найз нөхөрлөлийн үнэ цэн'], ['Feelings and Emotions', 'Мэдрэмж, сэтгэл хөдлөл'],
      ['Problem-Solving Together', 'Асуудлыг хамтдаа шийдвэрлэх'], ['Technology in Our Lives', 'Бидний амьдрал дахь технологи'],
      ['Social Media: Good or Bad?', 'Сошиал медиа: сайн уу, муу юу?'], ['Protecting Our Environment', 'Байгаль орчноо хамгаалах'], ['If I Could Change One Thing…', 'Хэрэв би нэг зүйлийг өөрчилж чадвал…'],
      ['My Future Dreams', 'Миний ирээдүйн мөрөөдөл'], ['Jobs and Careers', 'Мэргэжил, ажил хөдөлмөр'], ['If I Were a Teacher…', 'Хэрэв би багш байсан бол…'], ['A Day Without the Internet', 'Интернэтгүй нэг өдөр'],
      ['Would You Rather…?', 'Аль нэгийг нь сонговол?'], ['Let’s Debate!', 'Санал бодлоо хамгаалцгаая'], ['My English Journey', 'Миний англи хэл сурсан аялал'],
    ].map(([en, mn], i) => ({ n: i + 1, en, mn })),
    notes: [
      'Долоо хоног бүр нэг удаа клубын үйл ажиллагааг зохион байгуулна.',
      'Сэдэв бүрийг хосын яриа, багийн хэлэлцүүлэг, дүрд тоглох, асуулт-хариулт, тоглоом, богино илтгэл зэрэг хэлбэрээр хэрэгжүүлнэ.',
      'Сурагчдын нас, хэлний түвшин, сонирхол, хэрэгцээнд нийцүүлэн үйл ажиллагааг уян хатан өөрчилж болно.',
      'Сурагчдын оролцоо, харилцааны чадвар, ахиц дэвшлийг ажиглан үнэлнэ.',
    ],
  };
  // Learning links: main lessons on Pearson English, specialised lessons with Spark 1 (Express Publishing)
  const PEARSON_URL = 'https://english-dashboard.pearson.com/login?redirectUrl=https:%2F%2Fenglish-dashboard.pearson.com%2F';
  const DEFAULT_LINKS = [
    { id: 'pearson', title: 'Pearson English', sub: 'Англи хэлний үндсэн хичээл', url: PEARSON_URL },
    { id: 'spark', title: 'Spark 1 — Express Publishing', sub: 'Төрөлжсөн сургалтын сурах бичиг', url: '' },
  ];
  const AVATAR_COLORS = ['#7a3ee6', '#2f55e4', '#0fb5a5', '#ff7a1a', '#1fae6b', '#e5484d', '#f6b400', '#13236b', '#9b6bff', '#0f9f6e', '#ff5f6d', '#2f8be4'];
  const quarterOf = (n) => PLAN.quarters.find((q) => n >= q.from && n <= q.to) || PLAN.quarters[0];

  // Growth-focused rubric from the programme's assessment section (no comparison between students)
  const RUBRIC = [
    { id: 'participation', label: 'Үйл ажиллагааны оролцоо' },
    { id: 'interaction', label: 'Харилцан ярианд оролцох байдал' },
    { id: 'vocabulary', label: 'Үг хэллэгийн хэрэглээ' },
    { id: 'expression', label: 'Санаагаа илэрхийлэх чадвар' },
  ];
  const RUBRIC_LEVELS = ['', 'Эхэлж байна', 'Хөгжиж байна', 'Сайн', 'Маш сайн'];
  const SELF_LEVELS = [['😟', 'Одоохондоо хэцүү'], ['🙂', 'Бага зэрэг чадна'], ['😃', 'Чадна'], ['🤩', 'Итгэлтэй чадна']];

  // Planned meeting dates: weekly from the start date; the teacher can override single dates (holidays, events)
  function sessionDate(n) {
    const ov = state && state.sessionDates && state.sessionDates[String(n)];
    if (ov) return new Date(ov + 'T00:00:00');
    const start = (state && state.settings && state.settings.clubStart) || PLAN.start;
    const d = new Date(start + 'T00:00:00'); d.setDate(d.getDate() + 7 * (n - 1)); return d;
  }
  function currentSession() {
    const today = new Date(); today.setHours(0, 0, 0, 0);
    for (let n = 1; n <= PROGRAM.sessions; n++) if (sessionDate(n) >= today) return n;
    return PROGRAM.sessions;
  }
  const BIO_EN = 'English Teacher Anna Baasansuren (O. Baasansuren) is the homeroom teacher of Class 6V, an English-specialised class at General Education School No. 57 in Ulaanbaatar.\n\nIn the 2026–2027 school year, she designed and is leading the "English Speaking Club" programme to help students communicate in English freely and with confidence. The English Speaking Club meets once a week for 30 sessions and focuses on developing students’ speaking and listening skills, vocabulary, pronunciation and everyday communication in English.';
  function seedBio() { return BIO_EN; }

  const TASKS = {
    vocab: { label: 'Шинэ үг', en: 'Vocabulary', icon: 'book' },
    questions: { label: 'Ярианы асуулт', en: 'Speaking questions', icon: 'chat' },
    game: { label: 'Тоглоом', en: 'Game', icon: 'game' },
    pair: { label: 'Хосын ажил', en: 'Pair work', icon: 'users' },
    roleplay: { label: 'Дүрд тоглох', en: 'Role play', icon: 'theater' },
    shadowing: { label: 'Shadowing', en: 'Shadowing', icon: 'headphones' },
    creative: { label: 'Бүтээлч даалгавар', en: 'Creative task', icon: 'bulb' },
    speaking: { label: 'Ярианы бичлэг', en: 'Speaking Lab', icon: 'mic' },
    reflect: { label: 'Өөрийн үнэлгээ', en: 'Self-assessment', icon: 'smile' },
  };
  const DEFAULT_XP = { vocab: 10, questions: 15, game: 20, pair: 15, roleplay: 15, shadowing: 20, creative: 25, speaking: 30, reflect: 10, movie: 25, buddy: 10, reading: 25, readlog: 10, work: 15 };

  const BADGES = [
    { id: 'brave', emoji: '🎤', name: 'Brave Speaker', mn: 'Зоригтой яригч', desc: 'Анхны ярианы бичлэгээ багшдаа илгээсэн', bg: 'linear-gradient(135deg,#ffd34d,#ff9a3d)' },
    { id: 'vocab', emoji: '📚', name: 'Vocabulary Explorer', mn: 'Үгийн сан судлаач', desc: '2 сэдвийн шинэ үгсийг бүрэн судалсан', bg: 'linear-gradient(135deg,#7a3ee6,#2f55e4)' },
    { id: 'shadow', emoji: '🎧', name: 'Shadowing Star', mn: 'Дагаж хэлэх од', desc: '2 удаа shadowing дасгал гүйцэтгэсэн', bg: 'linear-gradient(135deg,#0fb5a5,#2f8be4)' },
    { id: 'creative', emoji: '💡', name: 'Creative Thinker', mn: 'Бүтээлч сэтгэгч', desc: 'Бүтээлч даалгавар илгээсэн', bg: 'linear-gradient(135deg,#ff9a3d,#ff5f6d)' },
    { id: 'teammate', emoji: '🤝', name: 'Helpful Teammate', mn: 'Сайн хамтрагч', desc: '2 хосын / дүрийн дасгал хийсэн эсвэл багш олгосон', bg: 'linear-gradient(135deg,#34d399,#0f9f6e)' },
    { id: 'bookworm', emoji: '📖', name: 'Book Worm', mn: 'Номын хорхойтон', desc: 'Уншлагын буланд 3 уншлага / номын тэмдэглэл хийсэн', bg: 'linear-gradient(135deg,#f6b400,#0fb5a5)' },
    { id: 'chatter', emoji: '🤖', name: 'Chat Champion', mn: 'Харилцааны аварга', desc: 'AI Speaking Buddy-тэй 10 удаа англиар бичсэн', bg: 'linear-gradient(135deg,#13236b,#7a3ee6)' },
  ];
  const LEVELS = [
    { min: 0, name: 'Starter' }, { min: 100, name: 'Explorer' }, { min: 250, name: 'Speaker' },
    { min: 450, name: 'Communicator' }, { min: 700, name: 'Presenter' }, { min: 1000, name: 'Star Speaker' }, { min: 1500, name: 'Legend' },
  ];

  function blankTopic() {
    return {
      id: null, session: null, classIds: ['c-6v'], title: '', emoji: '💬', cover: 0, goal: '', description: '', level: 'A2',
      intro: '', vocab: [], questions: [], starters: [],
      game: { title: '', instructions: '', items: [] },
      pairWork: { title: '', instructions: '', lines: [] },
      rolePlay: { title: '', scenario: '', roles: [], phrases: [] },
      shadowing: { instructions: '', lines: [], mediaUrl: '' },
      media: [], creative: { title: '', instructions: '' },
      instructions: '', criteria: [],
      lessonDate: dayKey(), dueDate: dayKey(addDays(7)), duration: 40,
      xp: Object.assign({}, DEFAULT_XP),
      status: 'draft', aiGenerated: false, aiReviewed: false, aiSource: null,
      createdAt: now(), updatedAt: now(), publishedAt: null, archivedAt: null, teacherId: 't-anna',
    };
  }

  function fromTemplate(title, extra) {
    const t = Object.assign(blankTopic(), window.AITemplates.get(title), { title }, extra || {});
    t.id = uid('tp');
    return t;
  }

  function seed() {
    const s = {
      version: 2,
      settings: {
        xp: Object.assign({}, DEFAULT_XP),
        preventDuplicateXP: true,
        teacherBio: seedBio(),
        teacherPhoto: null,
        logo: null,
        aiMode: 'auto', // auto | demo
        links: DEFAULT_LINKS.map((l) => Object.assign({}, l)),
      },
      teachers: [{ id: 't-anna', name: 'Anna Baasansuren', title: 'English Teacher', pin: '5757' }],
      // 2026–2027: only class 6В. More classes / teachers can be added later with the same structure.
      classes: [
        { id: 'c-6v', name: '6В анги', grade: 6, teacherId: 't-anna', year: BRAND.year, note: 'Англи хэлний төрөлжсөн анги', homeroom: true },
      ],
      sessionDates: {},
      // DEMO students — fictional, not real pupils
      students: [
        ['Номин', 'c-6v', '#7a3ee6'], ['Тэмүүжин', 'c-6v', '#2f55e4'], ['Анужин', 'c-6v', '#0fb5a5'], ['Билгүүн', 'c-6v', '#ff7a1a'],
        ['Хулан', 'c-6v', '#1fae6b'], ['Мөнх-Эрдэнэ', 'c-6v', '#e5484d'], ['Сарнай', 'c-6v', '#f6b400'], ['Төгөлдөр', 'c-6v', '#13236b'],
        ['Ариунзаяа', 'c-6v', '#9b6bff'], ['Даваасүрэн', 'c-6v', '#0f9f6e'], ['Мишээл', 'c-6v', '#ff5f6d'], ['Энхжин', 'c-6v', '#2f8be4'],
      ].map((r, i) => ({ id: 'st-' + (i + 1), name: r[0] + ' (demo)', short: r[0], classId: r[1], color: r[2], pin: '1234' })),
      topics: [],
      clips: [],
      attendance: {},
      progress: {},
      submissions: [],
    };

    const sd = (n, plus) => { const d = sessionDate(n); d.setDate(d.getDate() + (plus || 0)); return dayKey(d); };
    const C = ['c-6v'];
    const hobbies = fromTemplate('Getting to Know Each Other', { session: 1, classIds: C, status: 'published', level: 'A1+', lessonDate: sd(1), dueDate: sd(1, 6), publishedAt: sessionDate(1).toISOString(), aiGenerated: true, aiReviewed: true, aiSource: 'demo' });
    const school = fromTemplate('All About Me', { session: 2, classIds: C, status: 'published', level: 'A2', lessonDate: sd(2), dueDate: sd(2, 6), publishedAt: now(), aiGenerated: true, aiReviewed: true, aiSource: 'demo' });
    const friend = fromTemplate('My Family and Friends', { session: 3, classIds: C, status: 'draft', level: 'A2', lessonDate: sd(3), dueDate: sd(3, 6), aiGenerated: true, aiReviewed: false, aiSource: 'demo' });
    const future = fromTemplate('My Hobbies and Interests', { session: 4, classIds: C, status: 'draft', level: 'A2', lessonDate: sd(4), dueDate: sd(4, 6) });
    s.topics.push(school, hobbies, friend, future);

    s.clips.push({
      id: uid('cl'), classIds: ['c-6v'], status: 'published', title: 'At the Café — Ordering Food',
      emoji: '☕', url: '', license: 'Багшийн бэлтгэсэн текст. Бичлэгийн холбоосыг багш дараа нэмнэ (зөвшөөрөлтэй контент).',
      description: 'A short everyday scene: two friends order drinks and snacks at a café. Listen, learn the phrases and shadow the lines.',
      transcript: 'Waiter: Hi! What would you like?\nMia: Can I have a hot chocolate, please?\nLeo: And I\'d like an orange juice.\nWaiter: Anything to eat?\nMia: Yes, a chocolate muffin, please.\nWaiter: That\'s eight thousand tugriks.\nLeo: Here you are. Thank you!',
      vocab: [
        { word: 'What would you like?', mn: 'Юу авах вэ?', example: 'Hi! What would you like?' },
        { word: 'Can I have …, please?', mn: '… авч болох уу?', example: 'Can I have a hot chocolate, please?' },
        { word: 'I\'d like …', mn: 'Би … авмаар байна', example: 'I\'d like an orange juice.' },
        { word: 'Here you are.', mn: 'Энэ байна, аваарай.', example: 'Here you are. Thank you!' },
      ],
      shadowLines: ['Hi! What would you like?', 'Can I have a hot chocolate, please?', 'And I\'d like an orange juice.', 'Here you are. Thank you!'],
      questions: ['What does Mia order?', 'What does Leo drink?', 'What do you usually order at a café?', 'Retell the scene in your own words.'],
      xp: 25, createdAt: now(), updatedAt: now(), teacherId: 't-anna',
    });

    s.readings = seedReadings(['c-6v']);
    s.works = [];

    // Demo activity so the teacher dashboard is not empty (fictional students, text only)
    const demoDone = [
      ['st-1', hobbies.id, ['vocab', 'questions', 'game', 'pair', 'shadowing']],
      ['st-2', hobbies.id, ['vocab', 'game']],
      ['st-3', hobbies.id, ['vocab', 'questions', 'game', 'roleplay']],
      ['st-5', hobbies.id, ['vocab']],
      ['st-9', hobbies.id, ['vocab', 'questions', 'pair']],
      ['st-1', school.id, ['vocab']],
    ];
    demoDone.forEach(([sid, tid, keys], i) => {
      const p = ensureProgress(s, sid);
      keys.forEach((k, j) => {
        const at = addDays(-(3 - (j % 3))).toISOString();
        const xp = DEFAULT_XP[k];
        p.completed['topic:' + tid + ':' + k] = { at, xp };
        p.xpLog.push({ at, amount: xp, reason: TASKS[k].label + ' — ' + (tid === hobbies.id ? hobbies.title : school.title), key: 'topic:' + tid + ':' + k });
        p.activity[dayKey(at)] = (p.activity[dayKey(at)] || 0) + 1;
      });
    });
    const sub = (sid, tid, kind, q, text, status, fb, daysAgo) => {
      const at = addDays(-daysAgo).toISOString();
      s.submissions.push({ id: uid('sb'), studentId: sid, topicId: tid, clipId: null, kind, question: q, text, audioId: null, duration: 0, createdAt: at, status, feedback: fb || '', bonusXP: 0, reviewedAt: status === 'reviewed' ? at : null, consent: true, demo: true });
      const p = ensureProgress(s, sid);
      const key = 'topic:' + tid + ':' + kind;
      p.completed[key] = { at, xp: DEFAULT_XP[kind] };
      p.xpLog.push({ at, amount: DEFAULT_XP[kind], reason: TASKS[kind].label + ' — ' + hobbies.title, key });
      p.activity[dayKey(at)] = (p.activity[dayKey(at)] || 0) + 1;
    };
    sub('st-1', hobbies.id, 'speaking', 'Can you introduce yourself in three sentences?', 'Hello! My name is Nomin. I am eleven years old. I like drawing animals.', 'reviewed', 'Great job, Номин! Clear voice and a friendly introduction. Next time, add one more fact about your family. ⭐', 2);
    sub('st-3', hobbies.id, 'speaking', 'What do you like doing in your free time?', 'I like play chess because it is interesting.', 'submitted', '', 1);
    sub('st-9', hobbies.id, 'creative', 'Me in 5 objects', 'This is my football. I play football with my team on Saturdays. I am a goalkeeper.', 'submitted', '', 0);
    // demo attendance for session 1 (fictional students)
    s.attendance['1'] = { present: ['st-1', 'st-2', 'st-3', 'st-4', 'st-5', 'st-7', 'st-9', 'st-10', 'st-12'], at: now() };
    s.progress['st-1'].badges.push({ id: 'brave', at: addDays(-2).toISOString(), by: 'auto' });
    s.progress['st-3'].badges.push({ id: 'brave', at: addDays(-1).toISOString(), by: 'auto' });
    return s;
  }

  function seedReadings(classIds) {
    const base = { classIds, status: 'published', author: 'SPEAK UP! — багшийн бэлтгэсэн эх', audioUrl: '', createdAt: now(), updatedAt: now(), teacherId: 't-anna', kind: 'story' };
    return [
      Object.assign({}, base, {
        id: uid('rd'), title: 'The New Student', emoji: '🏫', cover: 1, level: 'A1+', xp: 25,
        intro: 'A short story about a shy new student and her first day at a new school.',
        text: 'It is Monday morning. A new student walks into the classroom. Her name is Saruul. She is from Darkhan, and she is a little shy.\n\nThe teacher smiles and says, "Welcome, Saruul! Please tell us about yourself." Saruul stands up. "Hello, everyone. I am eleven years old. I like reading and drawing horses," she says quietly.\n\nAt break time, a boy called Temuulen comes to her desk. "Do you like comics?" he asks. "I love comics!" says Saruul. Temuulen shows her his favourite comic about a space cat. They laugh together.\n\nAfter school, Saruul writes in her diary: "Today was a good day. I have a new friend. I am not shy anymore!"',
        vocab: [{ word: 'shy', mn: 'ичимхий' }, { word: 'quietly', mn: 'чимээгүйхэн, аяархан' }, { word: 'break time', mn: 'завсарлага' }, { word: 'desk', mn: 'ширээ' }, { word: 'diary', mn: 'өдрийн тэмдэглэл' }, { word: 'anymore', mn: 'одоо бол … биш болсон' }],
        quiz: [
          { q: 'Where is Saruul from?', options: ['Darkhan', 'Erdenet', 'Ulaanbaatar', 'Khovd'], answer: 0 },
          { q: 'What does Saruul like?', options: ['Singing and dancing', 'Reading and drawing horses', 'Playing football', 'Cooking'], answer: 1 },
          { q: "What is Temuulen's comic about?", options: ['A space cat', 'A dragon', 'A robot dog', 'A superhero'], answer: 0 },
          { q: 'How does Saruul feel at the end of the day?', options: ['Sad', 'Angry', 'Happy', 'Tired'], answer: 2 },
        ],
        questions: ['Were you ever a new student? How did you feel?', 'What can you do to help a new classmate?'],
      }),
      Object.assign({}, base, {
        id: uid('rd'), title: 'Naadam Day', emoji: '🏹', cover: 2, level: 'A2', xp: 25,
        intro: "Bilguun's family spends a summer day at the Naadam festival.",
        text: 'Every summer, Mongolian people celebrate Naadam. It is a big festival with three traditional sports: wrestling, horse racing and archery. People call them the "Three Manly Games", but today girls and women also take part in archery and horse racing.\n\nBilguun and his family go to the stadium early in the morning. The opening ceremony is colourful, with music, dancers and flags. Bilguun\'s favourite part is the wrestling. The wrestlers wear special clothes and do the eagle dance before and after each match.\n\nIn the afternoon, they eat khuushuur, a fried pastry with meat. "This is the best khuushuur in the world!" Bilguun says. In the evening, he tells his grandfather, "Next year, I want to try archery!"',
        vocab: [{ word: 'celebrate', mn: 'тэмдэглэх, баярлах' }, { word: 'festival', mn: 'наадам, баяр' }, { word: 'wrestling', mn: 'бөх' }, { word: 'archery', mn: 'сур харваа' }, { word: 'take part', mn: 'оролцох' }, { word: 'ceremony', mn: 'ёслол' }, { word: 'pastry', mn: 'гурилан зууш' }],
        quiz: [
          { q: 'How many traditional sports are there at Naadam?', options: ['Two', 'Three', 'Four', 'Five'], answer: 1 },
          { q: "What is Bilguun's favourite part?", options: ['Archery', 'Horse racing', 'Wrestling', 'Dancing'], answer: 2 },
          { q: 'What is khuushuur?', options: ['A drink', 'A fried pastry with meat', 'A sport', 'A song'], answer: 1 },
          { q: 'What does Bilguun want to try next year?', options: ['Wrestling', 'Archery', 'Horse racing', 'Singing'], answer: 1 },
        ],
        questions: ['What is your favourite part of Naadam? Why?', 'Tell a foreign friend about Naadam in 3 sentences.'],
      }),
    ];
  }

  function ensureProgress(s, sid) {
    if (!s.progress[sid]) s.progress[sid] = { completed: {}, xpLog: [], badges: [], activity: {}, buddyCount: 0, answers: {}, selfAssess: {} };
    const p = s.progress[sid];
    p.answers = p.answers || {}; p.selfAssess = p.selfAssess || {}; p.readingLog = p.readingLog || []; p.activity = p.activity || {}; p.buddyCount = p.buddyCount || 0;
    return p;
  }

  let state;
  function load() {
    try { state = JSON.parse(localStorage.getItem(KEY)); } catch (e) { state = null; }
    if (!state || state.version !== 2) { state = seed(); save(); }
    migrate();
    return state;
  }
  // Upgrade data saved by earlier builds without losing the teacher's work
  function migrate() {
    let ch = false;
    if (!state.attendance) { state.attendance = {}; ch = true; }
    if (!state.sessionDates) { state.sessionDates = {}; ch = true; }
    if (!state.works) { state.works = []; ch = true; }
    // picture-book library: added once; a student's browser never adds it on its own
    const sess = session();
    if (!state.settings.libraryVersion && window.LIBRARY_BOOKS && (!(window.Sync && Sync.active) || (sess && sess.role === 'teacher'))) {
      state.readings = state.readings || [];
      const cls = state.classes.map((c) => c.id);
      LIBRARY_BOOKS.forEach((b) => { if (!state.readings.some((r) => r.id === b.id)) state.readings.push(Object.assign(JSON.parse(JSON.stringify(b)), { classIds: cls, createdAt: now(), updatedAt: now() })); });
      state.settings.libraryVersion = 1; ch = true;
    }
    if (!state.readings) { state.readings = seedReadings(state.classes.map((c) => c.id)); ch = true; }
    if (!state.settings.links) { state.settings.links = DEFAULT_LINKS.map((l) => Object.assign({}, l)); ch = true; }
    Object.keys(DEFAULT_XP).forEach((k) => { if (state.settings.xp[k] == null) { state.settings.xp[k] = DEFAULT_XP[k]; ch = true; } });
    // replace the earlier generated Mongolian bio with the teacher's English bio (a bio the teacher wrote is kept)
    if (!state.settings.teacherBio || /^Англи хэлний багш О\. Баасансүрэн \(English Teacher Anna Baasansuren\) нь/.test(state.settings.teacherBio)) { state.settings.teacherBio = seedBio(); ch = true; }
    state.topics.forEach((t) => { if (t.session === undefined) { t.session = null; ch = true; } });
    if (ch) save();
  }
  let saveTimer = null;
  function save() {
    if (window.Sync && Sync.active) { Sync.schedule(); return; } // server API mode
    try { localStorage.setItem(KEY, JSON.stringify(state)); }
    catch (e) { console.error(e); window.UI && UI.toast('Хадгалах зай дүүрсэн байна. Зургийн хэмжээг багасгана уу.', 'err'); }
  }

  /* ---------------- Session ---------------- */
  function session() { try { return JSON.parse(localStorage.getItem(SESSION)); } catch (e) { return null; } }
  function setSession(s) { if (s) localStorage.setItem(SESSION, JSON.stringify(s)); else localStorage.removeItem(SESSION); }

  /* ---------------- Badges / XP ---------------- */
  function badgeCheck(sid) {
    const p = ensureProgress(state, sid);
    const has = (id) => p.badges.some((b) => b.id === id);
    const keys = Object.keys(p.completed);
    const subs = state.submissions.filter((x) => x.studentId === sid);
    const rules = {
      brave: subs.some((x) => x.kind === 'speaking'),
      vocab: keys.filter((k) => k.endsWith(':vocab')).length >= 2,
      shadow: keys.filter((k) => k.endsWith(':shadowing') || k.startsWith('clip:')).length >= 2,
      creative: subs.some((x) => x.kind === 'creative'),
      teammate: keys.filter((k) => k.endsWith(':pair') || k.endsWith(':roleplay')).length >= 2,
      chatter: p.buddyCount >= 10,
      bookworm: keys.filter((k) => k.startsWith('reading:')).length + (p.readingLog || []).length >= 3,
    };
    const fresh = [];
    Object.keys(rules).forEach((id) => { if (rules[id] && !has(id)) { p.badges.push({ id, at: now(), by: 'auto' }); fresh.push(id); } });
    return fresh;
  }

  function xpTotal(sid) { const p = ensureProgress(state, sid); return p.xpLog.reduce((a, b) => a + (b.amount || 0), 0); }
  function levelOf(xp) {
    let i = 0; LEVELS.forEach((l, idx) => { if (xp >= l.min) i = idx; });
    const cur = LEVELS[i], next = LEVELS[i + 1];
    return { n: i + 1, name: cur.name, min: cur.min, next: next ? next.min : null, pct: next ? Math.round(((xp - cur.min) / (next.min - cur.min)) * 100) : 100 };
  }
  function topicXP(topic, kind) { return Number((topic && topic.xp && topic.xp[kind]) ?? state.settings.xp[kind] ?? 0); }

  /** Mark a task complete and award XP once (duplicate prevention). */
  function complete(sid, key, amount, reason) {
    const p = ensureProgress(state, sid);
    const already = !!p.completed[key];
    let awarded = 0;
    if (!already || !state.settings.preventDuplicateXP) {
      awarded = Math.max(0, Number(amount) || 0);
      if (awarded) p.xpLog.push({ at: now(), amount: awarded, reason, key });
    }
    if (!already) p.completed[key] = { at: now(), xp: awarded };
    p.activity[dayKey()] = (p.activity[dayKey()] || 0) + 1;
    const badges = badgeCheck(sid);
    save();
    return { awarded, already, badges };
  }

  const Store = {
    BRAND, PROGRAM, PLAN, quarterOf, RUBRIC, RUBRIC_LEVELS, SELF_LEVELS, TASKS, BADGES, LEVELS, DEFAULT_XP, uid, now, dayKey, addDays, sessionDate, currentSession,
    get state() { return state; },
    load, save,
    reset() {
      const teachers = state && state.teachers;
      if (!(window.Sync && Sync.active)) localStorage.removeItem(KEY);
      state = null; state = seed();
      if (window.Sync && Sync.active && teachers) state.teachers = teachers; // keep the server PIN
      save(); AudioDB.clear();
    },
    /** Replace the whole state (data loaded from the server API). */
    replaceState(s) { state = s; migrate(); },
    /** Data saved in this browser (used once to move it to the server). */
    localState() {
      let s = null; try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
      const prev = state;
      state = s && s.version === 2 ? s : seed(); migrate();
      const out = state; state = prev; return out;
    },
    exportJSON() { return JSON.stringify(state, null, 2); },
    importJSON(txt) { const o = JSON.parse(txt); if (!o || o.version !== 2 || !Array.isArray(o.topics)) throw new Error('Буруу файл'); state = o; save(); },
    session, setSession,
    settings() { return state.settings; },
    updateSettings(patch) { Object.assign(state.settings, patch); save(); },

    // people
    teacher(id) { return state.teachers.find((t) => t.id === (id || 't-anna')); },
    classes(teacherId) { return state.classes.filter((c) => !teacherId || c.teacherId === teacherId); },
    cls(id) { return state.classes.find((c) => c.id === id); },
    students(classId) { return state.students.filter((s) => !classId || s.classId === classId); },
    student(id) { return state.students.find((s) => s.id === id); },
    // Teacher registers students (roster). Demo students are marked "(demo)".
    addStudent(name, pin, classId) {
      const nm = String(name || '').trim(); if (!nm) throw new Error('Нэр оруулна уу');
      const st = { id: uid('st'), name: nm, short: nm.split(/\s+/).slice(-1)[0], classId: classId || state.classes[0].id, color: AVATAR_COLORS[state.students.length % AVATAR_COLORS.length], pin: String(pin || Math.floor(1000 + Math.random() * 9000)), createdAt: now() };
      state.students.push(st); save(); return st;
    },
    updateStudent(id, patch) { const st = this.student(id); if (!st) return; Object.assign(st, patch); if (patch.name) st.short = String(patch.name).trim().split(/\s+/).slice(-1)[0]; save(); return st; },
    removeStudent(id) {
      state.students = state.students.filter((s) => s.id !== id);
      const subs = state.submissions.filter((x) => x.studentId === id);
      subs.forEach((x) => { if (x.audioId) AudioDB.del(x.audioId).catch(() => { }); if (x.feedbackAudioId) AudioDB.del(x.feedbackAudioId).catch(() => { }); });
      state.submissions = state.submissions.filter((x) => x.studentId !== id);
      delete state.progress[id];
      Object.values(state.attendance).forEach((a) => { a.present = a.present.filter((x) => x !== id); });
      state.works.filter((w) => w.studentId === id).forEach((w) => (w.imageIds || []).forEach((i) => AudioDB.del(i).catch(() => { })));
      state.works = state.works.filter((w) => w.studentId !== id);
      save();
    },
    links() { return (state.settings.links || []).filter((l) => l.title); },

    // classes / groups (анги, бүлэг)
    addClass(name, note) {
      const nm = String(name || '').trim(); if (!nm) throw new Error('Нэр оруулна уу');
      const c = { id: uid('c'), name: nm, note: String(note || '').trim(), grade: 6, teacherId: 't-anna', year: BRAND.year, createdAt: now() };
      state.classes.push(c); save(); return c;
    },
    updateClass(id, patch) { const c = this.cls(id); if (c) { Object.assign(c, patch); save(); } return c; },
    deleteClass(id) {
      if (state.students.some((st) => st.classId === id)) throw new Error('Энэ ангид сурагч байна. Эхлээд сурагчдыг өөр анги руу шилжүүлнэ үү.');
      if (state.classes.length <= 1) throw new Error('Дор хаяж нэг анги үлдэх ёстой.');
      state.classes = state.classes.filter((c) => c.id !== id);
      [].concat(state.topics, state.clips, state.readings).forEach((x) => { x.classIds = (x.classIds || []).filter((c) => c !== id); });
      save();
    },

    // reading corner (уншлагын булан)
    readings() { return state.readings.slice().sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')); },
    reading(id) { return state.readings.find((r) => r.id === id); },
    saveReading(r) {
      r.updatedAt = now();
      if (!r.id) { r.id = uid('rd'); r.createdAt = now(); state.readings.push(r); }
      else { const i = state.readings.findIndex((x) => x.id === r.id); if (i >= 0) state.readings[i] = r; else state.readings.push(r); }
      save(); return r;
    },
    deleteReading(id) { state.readings = state.readings.filter((r) => r.id !== id); save(); },
    visibleReadings(student) { return state.readings.filter((r) => r.status === 'published' && r.classIds.includes(student.classId)); },
    readingLog(sid) { return ensureProgress(state, sid).readingLog.slice().sort((a, b) => b.at.localeCompare(a.at)); },
    addReadingLog(sid, entry) {
      const p = ensureProgress(state, sid);
      p.readingLog.push(Object.assign({ id: uid('rl'), at: now() }, entry));
      return complete(sid, 'readlog:' + dayKey(), state.settings.xp.readlog, 'Номын тэмдэглэл — ' + entry.title);
    },
    deleteReadingLog(sid, id) { const p = ensureProgress(state, sid); p.readingLog = p.readingLog.filter((x) => x.id !== id); p._removedLogs = (p._removedLogs || []).concat(id); save(); },

    // student works gallery (бүтээлийн хэсэг): images live in IndexedDB, metadata here
    works(filter) {
      let l = state.works.slice();
      if (filter) {
        if (filter.studentId) l = l.filter((w) => w.studentId === filter.studentId);
        if (filter.status) l = l.filter((w) => w.status === filter.status);
        if (filter.classId) l = l.filter((w) => w.classId === filter.classId);
      }
      return l.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    work(id) { return state.works.find((w) => w.id === id); },
    addWork(w) {
      const x = Object.assign({ id: uid('wk'), createdAt: now(), status: 'pending', feedback: '', reviewedAt: null, likes: [] }, w);
      state.works.push(x);
      const res = complete(w.studentId, 'work:' + dayKey(), state.settings.xp.work, 'Бүтээл оруулсан — ' + w.title);
      return { work: x, res };
    },
    updateWork(id, patch) { const w = this.work(id); if (w) { Object.assign(w, patch); save(); } return w; },
    deleteWork(id) { const w = this.work(id); if (!w) return; (w.imageIds || []).forEach((i) => AudioDB.del(i).catch(() => { })); state.works = state.works.filter((x) => x.id !== id); save(); },
    toggleLike(id, sid) { const w = this.work(id); if (!w) return; w.likes = w.likes || []; w.likes = w.likes.includes(sid) ? w.likes.filter((x) => x !== sid) : w.likes.concat(sid); save(); return w; },

    // submission helpers
    subTarget(x) { return (x && (this.topic(x.topicId) || this.clip(x.clipId) || this.reading(x.readingId))) || {}; },
    kindLabel(k) { return TASKS[k] ? TASKS[k].label : ({ movie: 'Кино ба Shadowing', reading: 'Уншлага' })[k] || k; },

    // topics
    blankTopic,
    topics(filter) { let l = state.topics.slice(); if (filter && filter.status) l = l.filter((t) => t.status === filter.status); return l.sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')); },
    topic(id) { return state.topics.find((t) => t.id === id); },
    saveTopic(t) {
      t.updatedAt = now();
      if (!t.id) { t.id = uid('tp'); t.createdAt = now(); state.topics.push(t); }
      else { const i = state.topics.findIndex((x) => x.id === t.id); if (i >= 0) state.topics[i] = t; else state.topics.push(t); }
      save(); return t;
    },
    setTopicStatus(id, status) {
      const t = this.topic(id); if (!t) return;
      t.status = status; t.updatedAt = now();
      if (status === 'published') t.publishedAt = now();
      if (status === 'archived') t.archivedAt = now();
      save(); return t;
    },
    duplicateTopic(id) {
      const t = JSON.parse(JSON.stringify(this.topic(id)));
      t.id = uid('tp'); t.title = t.title + ' (хуулбар)'; t.status = 'draft'; t.publishedAt = null; t.archivedAt = null; t.createdAt = now(); t.updatedAt = now();
      state.topics.push(t); save(); return t;
    },
    deleteTopic(id) { state.topics = state.topics.filter((t) => t.id !== id); save(); },
    visibleTopics(student) {
      const c = this.cls(student.classId);
      return state.topics.filter((t) => t.status === 'published' && t.classIds.includes(student.classId) && c && t.teacherId === c.teacherId)
        .sort((a, b) => (b.lessonDate || '').localeCompare(a.lessonDate || ''));
    },

    // clips (Movie & Shadowing club)
    clips() { return state.clips.slice().sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || '')); },
    clip(id) { return state.clips.find((c) => c.id === id); },
    saveClip(c) {
      c.updatedAt = now();
      if (!c.id) { c.id = uid('cl'); c.createdAt = now(); state.clips.push(c); }
      else { const i = state.clips.findIndex((x) => x.id === c.id); state.clips[i] = c; }
      save(); return c;
    },
    deleteClip(id) { state.clips = state.clips.filter((c) => c.id !== id); save(); },
    visibleClips(student) { return state.clips.filter((c) => c.status === 'published' && c.classIds.includes(student.classId)); },

    // progress
    progress(sid) { return ensureProgress(state, sid); },
    isDone(sid, key) { return !!ensureProgress(state, sid).completed[key]; },
    complete, xpTotal, levelOf, topicXP, badgeCheck,
    saveAnswer(sid, key, val) { ensureProgress(state, sid).answers[key] = val; save(); },
    answer(sid, key) { return ensureProgress(state, sid).answers[key]; },
    buddyTick(sid) {
      const p = ensureProgress(state, sid); p.buddyCount++;
      p.activity[dayKey()] = (p.activity[dayKey()] || 0) + 1;
      let res = { awarded: 0, badges: [] };
      // XP for Buddy once per day, after 3 messages
      const key = 'buddy:' + dayKey();
      if (p.buddyCount % 3 === 0 && !p.completed[key]) res = complete(sid, key, state.settings.xp.buddy, 'AI Speaking Buddy-тэй ярилцсан');
      else { res.badges = badgeCheck(sid); save(); }
      return res;
    },
    awardBadge(sid, id) { const p = ensureProgress(state, sid); p._removedBadges = (p._removedBadges || []).filter((x) => x !== id); if (!p.badges.some((b) => b.id === id)) { p.badges.push({ id, at: now(), by: 'teacher' }); save(); return true; } return false; },
    removeBadge(sid, id) { const p = ensureProgress(state, sid); p.badges = p.badges.filter((b) => b.id !== id); p._removedBadges = Array.from(new Set((p._removedBadges || []).concat(id))); save(); },
    weekly(sid) {
      const out = [];
      for (let i = 6; i >= 0; i--) {
        const d = addDays(-i); const k = dayKey(d);
        const v = sid ? (ensureProgress(state, sid).activity[k] || 0) : state.students.reduce((a, s) => a + (ensureProgress(state, s.id).activity[k] || 0), 0);
        out.push({ key: k, label: ['Ня', 'Да', 'Мя', 'Лх', 'Пү', 'Ба', 'Бя'][d.getDay()], value: v });
      }
      return out;
    },
    topicProgress(sid, topic) {
      const kinds = Object.keys(TASKS).filter((k) => hasSection(topic, k));
      const done = kinds.filter((k) => this.isDone(sid, 'topic:' + topic.id + ':' + k));
      return { total: kinds.length, done: done.length, pct: kinds.length ? Math.round((done.length / kinds.length) * 100) : 0, kinds, doneKinds: done };
    },

    // sessions & attendance (programme: 30 weekly meetings)
    planTopic(n) { return PLAN.topics[n - 1]; },
    setSessionDate(n, date) { if (date) state.sessionDates[String(n)] = date; else delete state.sessionDates[String(n)]; save(); },
    sessionTopics(n) { return state.topics.filter((t) => t.session === n && t.status !== 'archived'); },
    attendance(n) { return (state.attendance[String(n)] || { present: [] }).present; },
    setAttendance(n, present) {
      const prev = new Set(this.attendance(n));
      state.attendance[String(n)] = { present, at: now() };
      // participation XP for newly marked students (once per session)
      present.filter((sid) => !prev.has(sid)).forEach((sid) => complete(sid, 'session:' + n, 10, 'Клубын ' + n + '-р уулзалтад оролцсон'));
      save();
    },
    attendedCount(sid) { return Object.values(state.attendance).filter((a) => a.present.includes(sid)).length; },
    saveSelfAssess(sid, topicId, data) { ensureProgress(state, sid).selfAssess[topicId] = Object.assign({ at: now() }, data); save(); },
    selfAssess(sid, topicId) { return ensureProgress(state, sid).selfAssess[topicId] || null; },

    // submissions
    submissions(filter) {
      let l = state.submissions.slice();
      if (filter) {
        if (filter.studentId) l = l.filter((s) => s.studentId === filter.studentId);
        if (filter.status) l = l.filter((s) => s.status === filter.status);
        if (filter.topicId) l = l.filter((s) => s.topicId === filter.topicId);
      }
      return l.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    },
    submission(id) { return state.submissions.find((s) => s.id === id); },
    addSubmission(sub) {
      const s = Object.assign({ id: uid('sb'), createdAt: now(), status: 'submitted', feedback: '', bonusXP: 0, reviewedAt: null }, sub);
      state.submissions.push(s); save(); return s;
    },
    reviewSubmission(id, patch) {
      const s = this.submission(id); if (!s) return;
      Object.assign(s, patch, { reviewedAt: now() });
      let res = null;
      if (patch.bonusXP > 0) res = complete(s.studentId, 'bonus:' + s.id, patch.bonusXP, 'Багшийн нэмэлт оноо');
      save(); return res;
    },
  };

  function hasSection(t, k) {
    switch (k) {
      case 'vocab': return t.vocab && t.vocab.length > 0;
      case 'questions': return t.questions && t.questions.length > 0;
      case 'game': return t.game && t.game.items && t.game.items.length > 0;
      case 'pair': return t.pairWork && t.pairWork.lines && t.pairWork.lines.length > 0;
      case 'roleplay': return t.rolePlay && (t.rolePlay.scenario || (t.rolePlay.roles || []).length);
      case 'shadowing': return t.shadowing && t.shadowing.lines && t.shadowing.lines.length > 0;
      case 'creative': return t.creative && (t.creative.instructions || t.creative.title);
      case 'speaking': return t.questions && t.questions.length > 0;
      case 'reflect': return t.criteria && t.criteria.length > 0;
    }
    return false;
  }
  Store.hasSection = hasSection;

  /* ---------------- Audio storage (IndexedDB) ---------------- */
  const AudioDB = {
    _db: null,
    open() {
      if (this._db) return Promise.resolve(this._db);
      return new Promise((res, rej) => {
        if (!window.indexedDB) return rej(new Error('IndexedDB not supported'));
        const r = indexedDB.open('speakup-audio', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('clips');
        r.onsuccess = () => { this._db = r.result; res(this._db); };
        r.onerror = () => rej(r.error);
      });
    },
    async put(id, blob) {
      if (window.Sync && Sync.active) {
        const r = await Sync.api('api/files/' + encodeURIComponent(id), { method: 'POST', headers: { 'Content-Type': blob.type || 'application/octet-stream' }, body: blob });
        if (!r.ok) throw new Error('Файл серверт хадгалагдсангүй (' + r.status + ')');
        return id;
      }
      const db = await this.open(); return new Promise((res, rej) => { const tx = db.transaction('clips', 'readwrite'); tx.objectStore('clips').put(blob, id); tx.oncomplete = () => res(id); tx.onerror = () => rej(tx.error); }); },
    async get(id) {
      if (window.Sync && Sync.active) { const r = await Sync.api('api/files/' + encodeURIComponent(id)); return r.ok ? await r.blob() : null; }
      return this.localGet(id);
    },
    async localGet(id) { const db = await this.open(); return new Promise((res, rej) => { const r = db.transaction('clips').objectStore('clips').get(id); r.onsuccess = () => res(r.result || null); r.onerror = () => rej(r.error); }); },
    async del(id) {
      if (window.Sync && Sync.active) { await Sync.api('api/files/' + encodeURIComponent(id), { method: 'DELETE' }); return; }
      const db = await this.open(); return new Promise((res) => { const tx = db.transaction('clips', 'readwrite'); tx.objectStore('clips').delete(id); tx.oncomplete = () => res(); }); },
    async clear() { if (window.Sync && Sync.active) return; try { const db = await this.open(); db.transaction('clips', 'readwrite').objectStore('clips').clear(); } catch (e) { } },
  };

  window.Store = Store;
  window.AudioDB = AudioDB;
})();

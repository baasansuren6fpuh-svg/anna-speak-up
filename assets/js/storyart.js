/* =========================================================
   StoryArt — a tiny kit of cute SVG illustrations for picture books.
   A page picture is described as data:
     { bg: 'meadow', items: [['dog', x, y, scale, {mood:'happy'}], ...] }
   (x, y) is the bottom-centre of a character. Canvas: 400 × 260.
   ========================================================= */
(function () {
  let uid = 0;
  const g = (x, y, s, inner, flip) => `<g transform="translate(${x} ${y}) scale(${(flip ? -1 : 1) * (s || 1)} ${s || 1})">${inner}</g>`;
  const eyes = (lx, rx, y, r, closed) => closed
    ? `<path d="M${lx - r} ${y} q${r} ${r} ${2 * r} 0M${rx - r} ${y} q${r} ${r} ${2 * r} 0" stroke="#2b2b3a" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
    : `<circle cx="${lx}" cy="${y}" r="${r}" fill="#2b2b3a"/><circle cx="${rx}" cy="${y}" r="${r}" fill="#2b2b3a"/><circle cx="${lx + r * .35}" cy="${y - r * .35}" r="${r * .35}" fill="#fff"/><circle cx="${rx + r * .35}" cy="${y - r * .35}" r="${r * .35}" fill="#fff"/>`;
  const cheeks = (lx, rx, y) => `<circle cx="${lx}" cy="${y}" r="3.2" fill="#ff9aa8" opacity=".7"/><circle cx="${rx}" cy="${y}" r="3.2" fill="#ff9aa8" opacity=".7"/>`;
  const mouth = (x, y, mood, w) => mood === 'sad'
    ? `<path d="M${x - (w || 4)} ${y + 2} q${w || 4} -4 ${2 * (w || 4)} 0" stroke="#2b2b3a" stroke-width="2" fill="none" stroke-linecap="round"/>`
    : mood === 'wow' ? `<ellipse cx="${x}" cy="${y + 1}" rx="2.6" ry="3.2" fill="#2b2b3a"/>`
      : `<path d="M${x - (w || 4)} ${y} q${w || 4} 5 ${2 * (w || 4)} 0" stroke="#2b2b3a" stroke-width="2" fill="none" stroke-linecap="round"/>`;

  /* ---------------- characters & props ---------------- */
  const C = {
    dog(o) {
      return `<ellipse cx="0" cy="-4" rx="34" ry="5" fill="#000" opacity=".08"/>
        <path d="M24 -28 q16 -14 10 -26" stroke="#b07440" stroke-width="7" fill="none" stroke-linecap="round"/>
        <ellipse cx="4" cy="-24" rx="28" ry="18" fill="#c98b4f"/>
        <ellipse cx="6" cy="-20" rx="14" ry="9" fill="#e8b88a"/>
        <rect x="-16" y="-14" width="8" height="14" rx="4" fill="#b07440"/><rect x="18" y="-14" width="8" height="14" rx="4" fill="#b07440"/>
        <circle cx="-22" cy="-44" r="20" fill="#c98b4f"/>
        <path d="M-40 -56 q-10 18 2 28 q8 -10 6 -26z" fill="#8a5a2b"/><path d="M-6 -58 q12 16 0 28 q-8 -10 -6 -26z" fill="#8a5a2b"/>
        <ellipse cx="-26" cy="-36" rx="10" ry="7" fill="#e8b88a"/>
        ${eyes(-30, -15, -48, 3.2)}<ellipse cx="-27" cy="-39" rx="4" ry="3" fill="#2b2b3a"/>
        ${mouth(-27, -33, o.mood, 3)}${o.mood === 'sad' ? '<path d="M-33 -43 q-2 5 0 7 q2 -2 0 -7z" fill="#7cc6ff"/>' : ''}
        <path d="M-30 -27 h16" stroke="#e5484d" stroke-width="4" stroke-linecap="round"/><circle cx="-22" cy="-24" r="3" fill="#f6b400"/>`;
    },
    ball(o) { const c = o.color || '#e5484d'; return `<circle cx="0" cy="-11" r="11" fill="${c}"/><path d="M-11 -11 q11 -8 22 0" stroke="#fff" stroke-width="3" fill="none"/><circle cx="-4" cy="-16" r="2.5" fill="#fff" opacity=".7"/>`; },
    tree() { return `<rect x="-7" y="-60" width="14" height="60" rx="4" fill="#9a6a3c"/><circle cx="0" cy="-78" r="34" fill="#6cc46a"/><circle cx="-24" cy="-62" r="22" fill="#5ab558"/><circle cx="24" cy="-64" r="22" fill="#7fd27c"/><circle cx="10" cy="-92" r="4" fill="#ff7a8a"/><circle cx="-14" cy="-74" r="4" fill="#ff7a8a"/>`; },
    flower(o) { const c = o.color || '#ff8ab8'; return `<path d="M0 0 v-26" stroke="#4caf50" stroke-width="3"/><path d="M0 -12 q8 -6 12 -2 q-6 6 -12 2z" fill="#4caf50"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-35" rx="5" ry="8" fill="${c}" transform="rotate(${a} 0 -28)"/>`).join('')}<circle cx="0" cy="-28" r="4.5" fill="#ffd34d"/>`; },
    bird(o) { return `<ellipse cx="0" cy="-10" rx="12" ry="10" fill="${o.color || '#5aa9ff'}"/><circle cx="8" cy="-17" r="7" fill="${o.color || '#5aa9ff'}"/><path d="M14 -18 l7 2 l-7 2z" fill="#ffb020"/><circle cx="10" cy="-19" r="1.7" fill="#2b2b3a"/><path d="M-4 -12 q-10 -10 -14 2 q8 2 14 -2z" fill="#3d8ae0"/>`; },
    bed() { return `<rect x="-60" y="-34" width="120" height="26" rx="6" fill="#7a3ee6"/><rect x="-66" y="-56" width="14" height="56" rx="5" fill="#9a6a3c"/><rect x="52" y="-40" width="14" height="40" rx="5" fill="#9a6a3c"/><rect x="-50" y="-46" width="28" height="14" rx="6" fill="#fff"/><path d="M-20 -34 h76 v14 h-76z" fill="#9b6bff"/><circle cx="10" cy="-27" r="2.5" fill="#ffd34d"/><circle cx="34" cy="-27" r="2.5" fill="#ffd34d"/>`; },
    kid(o) {
      const skin = '#ffd9b8', hair = '#2b2233', cloth = o.color || '#ff7a8a';
      const hairTop = o.boy ? `<path d="M-17 -96 q17 -20 34 0 q-4 -8 -17 -9 q-13 1 -17 9z" fill="${hair}"/><path d="M-17 -95 q-2 -12 8 -15 M8 -110 q12 2 9 15" fill="${hair}"/>`
        : `<circle cx="-17" cy="-108" r="7" fill="${hair}"/><circle cx="17" cy="-108" r="7" fill="${hair}"/><path d="M-18 -92 q2 -20 18 -20 q16 0 18 20 q-8 -9 -18 -9 q-10 0 -18 9z" fill="${hair}"/>`;
      const arms = o.wave ? `<path d="M14 -58 q14 -12 16 -30" stroke="${skin}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-14 -58 q-10 10 -12 22" stroke="${skin}" stroke-width="6" fill="none" stroke-linecap="round"/>`
        : `<path d="M14 -58 q10 10 12 22" stroke="${skin}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M-14 -58 q-10 10 -12 22" stroke="${skin}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
      return `<ellipse cx="0" cy="-3" rx="20" ry="4" fill="#000" opacity=".08"/>
        <rect x="-10" y="-30" width="7" height="28" rx="3" fill="#3b4a7a"/><rect x="3" y="-30" width="7" height="28" rx="3" fill="#3b4a7a"/>
        <ellipse cx="-7" cy="-2" rx="6" ry="3.5" fill="#2b2233"/><ellipse cx="7" cy="-2" rx="6" ry="3.5" fill="#2b2233"/>
        ${arms}
        <path d="M-16 -66 q16 -8 32 0 l6 40 q-22 6 -44 0z" fill="${cloth}"/>${o.boy ? '' : `<path d="M-16 -42 h32" stroke="#fff" stroke-width="3" opacity=".6"/>`}
        <circle cx="0" cy="-86" r="20" fill="${skin}"/>${hairTop}
        ${eyes(-7, 7, -86, 2.6, o.closed)}${cheeks(-11, 11, -79)}${mouth(0, -77, o.mood, 3.5)}`;
    },
    grandma(o) {
      const skin = '#f5cfa8';
      return `<ellipse cx="0" cy="-3" rx="24" ry="4" fill="#000" opacity=".08"/>
        <path d="M-22 -64 q22 -10 44 0 l8 62 h-60z" fill="${o.color || '#2f6fd6'}"/><path d="M-22 -40 h44" stroke="#f6b400" stroke-width="6"/>
        <path d="M-20 -64 q20 14 40 0" stroke="#7fd2ff" stroke-width="4" fill="none"/>
        <path d="M20 -58 q12 10 12 24" stroke="${o.color || '#2f6fd6'}" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-20 -58 q-12 10 -12 24" stroke="${o.color || '#2f6fd6'}" stroke-width="9" fill="none" stroke-linecap="round"/>
        <circle cx="0" cy="-84" r="19" fill="${skin}"/><path d="M-19 -86 q0 -20 19 -20 q19 0 19 20 q-6 -10 -19 -10 q-13 0 -19 10z" fill="#e3e3ea"/><circle cx="0" cy="-106" r="8" fill="#e3e3ea"/>
        ${eyes(-7, 7, -84, 2.2, true)}${cheeks(-11, 11, -78)}${mouth(0, -76, o.mood, 4)}
        <circle cx="-7" cy="-84" r="5" fill="none" stroke="#7a5a3a" stroke-width="1.5"/><circle cx="7" cy="-84" r="5" fill="none" stroke="#7a5a3a" stroke-width="1.5"/><path d="M-2 -84 h4" stroke="#7a5a3a" stroke-width="1.5"/>`;
    },
    camel(o) {
      const c = o.color || '#d9a066';
      return `<ellipse cx="0" cy="-3" rx="44" ry="5" fill="#000" opacity=".08"/>
        ${[-28, -14, 14, 28].map((x) => `<rect x="${x - 4}" y="-40" width="8" height="40" rx="4" fill="#c48a52"/>`).join('')}
        <ellipse cx="0" cy="-46" rx="40" ry="20" fill="${c}"/>
        <ellipse cx="-12" cy="-64" rx="12" ry="14" fill="${c}"/><ellipse cx="14" cy="-64" rx="12" ry="14" fill="${c}"/>
        <path d="M-36 -50 q-14 -10 -14 -40" stroke="${c}" stroke-width="13" fill="none" stroke-linecap="round"/>
        <ellipse cx="-56" cy="-94" rx="16" ry="11" fill="${c}"/><ellipse cx="-68" cy="-91" rx="7" ry="6" fill="#e8bf8f"/>
        <ellipse cx="-48" cy="-104" rx="4" ry="6" fill="#c48a52"/>
        ${eyes(-58, -51, -97, 2.3)}${mouth(-66, -88, o.mood, 3)}
        <path d="M40 -52 q8 6 6 16" stroke="#c48a52" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    },
    sheep() {
      return `<ellipse cx="0" cy="-3" rx="26" ry="4" fill="#000" opacity=".08"/>
        ${[-14, -5, 6, 15].map((x) => `<rect x="${x - 3}" y="-20" width="6" height="20" rx="3" fill="#3b3b4a"/>`).join('')}
        ${[[-16, -28], [-4, -34], [10, -32], [18, -24], [-6, -22], [6, -22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="13" fill="#fff" stroke="#e7e7ef"/>`).join('')}
        <ellipse cx="-28" cy="-30" rx="10" ry="12" fill="#3b3b4a"/>${eyes(-32, -24, -32, 1.8)}<ellipse cx="-38" cy="-30" rx="5" ry="3" fill="#3b3b4a"/>`;
    },
    leopard(o) {
      const fur = '#d7dee6', spot = '#5b6573';
      const spots = [[-10, -36], [4, -40], [16, -32], [-20, -28], [8, -26], [26, -38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="none" stroke="${spot}" stroke-width="2"/>`).join('');
      if (o.pose === 'sleep') {
        return `<ellipse cx="0" cy="-3" rx="46" ry="5" fill="#000" opacity=".1"/>
          <path d="M30 -10 q30 -2 22 -28 q-6 -14 -20 -8" stroke="${fur}" stroke-width="14" fill="none" stroke-linecap="round"/>
          <ellipse cx="0" cy="-22" rx="40" ry="20" fill="${fur}"/>${spots}
          <circle cx="-30" cy="-22" r="16" fill="${fur}"/><circle cx="-40" cy="-36" r="5" fill="${fur}"/><circle cx="-22" cy="-37" r="5" fill="${fur}"/>
          ${eyes(-36, -25, -24, 2.6, true)}<path d="M-31 -17 l-2 2 h4z" fill="#ff8a9a"/>${mouth(-31, -14, 'happy', 2.5)}`;
      }
      return `<ellipse cx="0" cy="-3" rx="44" ry="5" fill="#000" opacity=".1"/>
        <path d="M34 -36 q34 -2 30 -34 q-2 -12 -12 -10" stroke="${fur}" stroke-width="12" fill="none" stroke-linecap="round"/>
        ${[-26, -12, 14, 28].map((x) => `<rect x="${x - 5}" y="-30" width="10" height="30" rx="5" fill="${fur}"/>`).join('')}
        <ellipse cx="0" cy="-38" rx="40" ry="18" fill="${fur}"/>${spots}
        <circle cx="-40" cy="-54" r="18" fill="${fur}"/><circle cx="-52" cy="-68" r="6" fill="${fur}"/><circle cx="-30" cy="-70" r="6" fill="${fur}"/>
        <circle cx="-52" cy="-68" r="3" fill="#ffb3c0"/><circle cx="-30" cy="-70" r="3" fill="#ffb3c0"/>
        <circle cx="-46" cy="-58" r="3.2" fill="#3fa36b"/><circle cx="-34" cy="-58" r="3.2" fill="#3fa36b"/><circle cx="-45" cy="-59" r="1.2" fill="#fff"/><circle cx="-33" cy="-59" r="1.2" fill="#fff"/>
        <path d="M-40 -51 l-3 3 h6z" fill="#ff8a9a"/>${mouth(-40, -47, o.mood, 3)}`;
    },
    robot(o) {
      return `<ellipse cx="0" cy="-3" rx="24" ry="4" fill="#000" opacity=".1"/>
        <rect x="-14" y="-24" width="10" height="22" rx="4" fill="#7d8fb8"/><rect x="4" y="-24" width="10" height="22" rx="4" fill="#7d8fb8"/>
        <rect x="-24" y="-66" width="48" height="44" rx="12" fill="#a9bde6"/><circle cx="0" cy="-44" r="8" fill="#ffd34d"/><circle cx="0" cy="-44" r="4" fill="#ff7a1a"/>
        <path d="M-24 -58 q-16 6 -14 22" stroke="#7d8fb8" stroke-width="7" fill="none" stroke-linecap="round"/>
        <path d="M24 -58 q16 ${o.wave ? '-20 12 -36' : '6 14 22'}" stroke="#7d8fb8" stroke-width="7" fill="none" stroke-linecap="round"/>
        <rect x="-22" y="-104" width="44" height="36" rx="12" fill="#c5d4f2"/><rect x="-16" y="-98" width="32" height="24" rx="8" fill="#20305e"/>
        <circle cx="-7" cy="-88" r="4" fill="#5ff0d0"/><circle cx="7" cy="-88" r="4" fill="#5ff0d0"/>
        ${o.mood === 'sad' ? '<path d="M-6 -78 q6 -4 12 0" stroke="#5ff0d0" stroke-width="2" fill="none"/>' : o.mood === 'wow' ? '<ellipse cx="0" cy="-79" rx="3" ry="2.5" fill="#5ff0d0"/>' : '<path d="M-6 -80 q6 5 12 0" stroke="#5ff0d0" stroke-width="2" fill="none"/>'}
        <path d="M0 -104 v-12" stroke="#7d8fb8" stroke-width="3"/><circle cx="0" cy="-118" r="5" fill="#e5484d"/>`;
    },
    ger() {
      return `<ellipse cx="0" cy="-2" rx="66" ry="6" fill="#000" opacity=".08"/>
        <rect x="-56" y="-46" width="112" height="44" rx="4" fill="#fbfbff" stroke="#d8dce8"/>
        <path d="M-62 -44 q62 -46 124 0z" fill="#fff" stroke="#d8dce8"/>
        <path d="M-56 -30 h112" stroke="#2f55e4" stroke-width="4"/><path d="M-60 -46 q60 -14 120 0" stroke="#2f55e4" stroke-width="3" fill="none"/>
        <circle cx="0" cy="-74" r="6" fill="#f6b400"/>
        <rect x="-12" y="-36" width="24" height="34" rx="2" fill="#ff7a1a"/><path d="M-12 -24 h24 M0 -36 v34" stroke="#ffd34d" stroke-width="2"/>`;
    },
    stove() { return `<rect x="-20" y="-34" width="40" height="34" rx="4" fill="#3b3b4a"/><rect x="-12" y="-24" width="24" height="12" rx="3" fill="#ff7a1a"/><path d="M-6 -24 q6 -10 12 0" fill="#ffd34d"/><rect x="-4" y="-120" width="8" height="86" fill="#55556a"/>`; },
    bowl() { return `<path d="M-16 -16 h32 q0 16 -16 16 q-16 0 -16 -16z" fill="#2f8be4"/><path d="M-16 -16 h32" stroke="#fff" stroke-width="2"/><path d="M-5 -22 q-4 -6 0 -12 M5 -22 q-4 -6 0 -12" stroke="#c7cfdc" stroke-width="2" fill="none" stroke-linecap="round"/>`; },
    book() { return `<path d="M0 -6 q-16 -6 -30 0 v-26 q14 -6 30 0z" fill="#fff" stroke="#c9d3ec"/><path d="M0 -6 q16 -6 30 0 v-26 q-14 -6 -30 0z" fill="#f4f7ff" stroke="#c9d3ec"/><path d="M-24 -24 h16 M-24 -18 h16 M8 -24 h16 M8 -18 h16" stroke="#b8c4f2" stroke-width="2"/>`; },
    clock() { return `<circle cx="0" cy="-22" r="22" fill="#fff" stroke="#7a3ee6" stroke-width="4"/><path d="M0 -22 v-13 M0 -22 h9" stroke="#2b2b3a" stroke-width="3" stroke-linecap="round"/><circle cx="0" cy="-22" r="2.5" fill="#e5484d"/>`; },
    notes(o) { const c = o.color || '#7a3ee6'; return `<path d="M0 -10 v-30 l16 -5 v28" stroke="${c}" stroke-width="3" fill="none"/><ellipse cx="-4" cy="-10" rx="6" ry="4.5" fill="${c}"/><ellipse cx="12" cy="-17" rx="6" ry="4.5" fill="${c}"/><path d="M30 -30 v-20" stroke="${c}" stroke-width="3"/><ellipse cx="26" cy="-30" rx="5" ry="4" fill="${c}"/>`; },
    heart(o) { return `<path d="M0 0 q-16 -12 -16 -22 q0 -10 9 -10 q5 0 7 6 q2 -6 7 -6 q9 0 9 10 q0 10 -16 22z" fill="${o.color || '#ff5f8a'}"/>`; },
    star(o) { return `<path d="M0 -20 l5 10 11 1.5 -8 7.5 2 11 -10 -5.5 -10 5.5 2 -11 -8 -7.5 11 -1.5z" fill="${o.color || '#ffd34d'}"/>`; },
  };

  /* ---------------- backgrounds ---------------- */
  function bg(name, id) {
    const sky = (a, b) => `<defs><linearGradient id="s${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="400" height="260" fill="url(#s${id})"/>`;
    const sun = (x, y) => `<g opacity=".95"><circle cx="${x}" cy="${y}" r="26" fill="#ffd34d"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M${x} ${y - 34} v-10" stroke="#ffd34d" stroke-width="4" stroke-linecap="round" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g>`;
    const cloud = (x, y) => `<g fill="#fff" opacity=".95"><ellipse cx="${x}" cy="${y}" rx="26" ry="12"/><ellipse cx="${x + 18}" cy="${y - 6}" rx="18" ry="12"/><ellipse cx="${x - 16}" cy="${y - 4}" rx="14" ry="10"/></g>`;
    const stars = (n) => Array.from({ length: n }, (_, i) => `<circle cx="${(i * 73 + 31) % 400}" cy="${(i * 37 + 17) % 120}" r="${1 + (i % 3) * .6}" fill="#fff" opacity="${.5 + (i % 4) * .12}"/>`).join('');
    const moon = `<circle cx="330" cy="52" r="24" fill="#fff6c8"/><circle cx="342" cy="44" r="22" fill="url(#s${id})" opacity="0"/><circle cx="322" cy="46" r="4" fill="#efe3a8"/><circle cx="336" cy="62" r="3" fill="#efe3a8"/>`;
    const flakes = Array.from({ length: 22 }, (_, i) => `<circle cx="${(i * 61 + 13) % 400}" cy="${(i * 29 + 9) % 200}" r="${1.5 + (i % 3)}" fill="#fff" opacity=".9"/>`).join('');
    switch (name) {
      case 'night': return sky('#1b2559', '#3d3f94') + stars(26) + moon + `<path d="M0 205 q100 -40 200 0 t200 0 v55 h-400z" fill="#2c3a6e"/><path d="M0 225 q120 -26 240 0 t160 0 v35 h-400z" fill="#25305c"/>`;
      case 'gobi': return sky('#ffd9a0', '#fff4dc') + sun(330, 56) + `<path d="M0 190 q90 -50 180 -10 t220 -10 v90 h-400z" fill="#f2c27b"/><path d="M0 215 q120 -30 240 0 t160 -6 v51 h-400z" fill="#e6a95c"/>`;
      case 'gobinight': return sky('#1b2559', '#5a4a8f') + stars(26) + moon + `<path d="M0 190 q90 -50 180 -10 t220 -10 v90 h-400z" fill="#8a6a4a"/><path d="M0 215 q120 -30 240 0 t160 -6 v51 h-400z" fill="#6d523a"/>`;
      case 'snow': return sky('#cfe6ff', '#f2f8ff') + `<path d="M-10 200 l90 -130 l50 60 l60 -90 l90 120 l60 -70 l70 110z" fill="#8ea6c8"/><path d="M80 70 l-20 30 l20 -6 l14 10 z M190 40 l-24 34 l24 -8 l18 12z M340 110 l-18 26 l18 -4 l12 8z" fill="#fff"/><rect y="200" width="400" height="60" fill="#fff"/><path d="M0 200 q100 -14 200 0 t200 0" fill="#eef4ff"/>` + flakes;
      case 'snownight': return sky('#1b2559', '#3d4f94') + stars(24) + moon + `<path d="M-10 200 l90 -130 l50 60 l60 -90 l90 120 l60 -70 l70 110z" fill="#4e6290"/><path d="M80 70 l-20 30 l20 -6 l14 10 z M190 40 l-24 34 l24 -8 l18 12z" fill="#dfe8ff"/><rect y="200" width="400" height="60" fill="#dfe8ff"/>`;
      case 'room': return `<rect width="400" height="260" fill="#fff1e0"/><rect y="196" width="400" height="64" fill="#e8c9a0"/><path d="M0 196 h400" stroke="#d4b080" stroke-width="4"/><rect x="250" y="40" width="96" height="78" rx="6" fill="#bfe6ff" stroke="#fff" stroke-width="6"/><path d="M298 40 v78 M250 79 h96" stroke="#fff" stroke-width="5"/>${cloud(296, 70)}<rect x="60" y="54" width="54" height="40" rx="4" fill="#ffd34d" stroke="#fff" stroke-width="4"/><path d="M70 86 l12 -14 l10 10 l8 -6 l10 10z" fill="#6cc46a"/>`;
      case 'school': return `<rect width="400" height="260" fill="#e9f3ff"/><rect y="200" width="400" height="60" fill="#cfd9ee"/><rect x="90" y="36" width="220" height="100" rx="8" fill="#2f6b52" stroke="#9a6a3c" stroke-width="7"/><text x="200" y="98" text-anchor="middle" font-family="Montserrat,Nunito,sans-serif" font-weight="900" font-size="38" fill="#fff" opacity=".9">ABC</text><path d="M120 120 h50" stroke="#fff" stroke-width="3" opacity=".7"/><circle cx="350" cy="60" r="18" fill="#fff" stroke="#7a3ee6" stroke-width="4"/><path d="M350 60 v-10 M350 60 h7" stroke="#2b2b3a" stroke-width="2.5"/>`;
      case 'stage': return `<rect width="400" height="260" fill="#2a1f55"/><path d="M130 0 L60 200 h280 L270 0z" fill="#fff6c8" opacity=".18"/><rect y="200" width="400" height="60" fill="#b9824e"/><path d="M0 200 h400" stroke="#8a5a2b" stroke-width="5"/><path d="M0 0 h70 q-10 100 10 210 h-80z" fill="#c2185b"/><path d="M400 0 h-70 q10 100 -10 210 h80z" fill="#c2185b"/><path d="M0 0 h400 v24 q-50 14 -100 0 t-100 0 t-100 0 t-100 0z" fill="#e5487a"/>`;
      case 'gerin': return `<rect width="400" height="260" fill="#ffe2b8"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 36} 60 l36 60 M${i * 36 + 36} 60 l-36 60" stroke="#e08a3a" stroke-width="3" opacity=".55"/>`).join('')}<path d="M0 60 h400 M0 120 h400" stroke="#c96f22" stroke-width="5"/><rect y="200" width="400" height="60" fill="#c9443a"/>${Array.from({ length: 10 }, (_, i) => `<path d="M${i * 44 + 8} 228 h28 v12 h-28z" fill="none" stroke="#ffd34d" stroke-width="2"/>`).join('')}<path d="M0 0 h400 v30 q-200 26 -400 0z" fill="#f5c78a"/>`;
      case 'steppe': return sky('#aee0ff', '#e8f6ff') + sun(60, 50) + cloud(300, 46) + `<path d="M0 180 q100 -50 200 -10 t200 -16 v106 h-400z" fill="#a6e07f"/><path d="M0 210 q140 -30 280 0 t120 -4 v54 h-400z" fill="#86cf5f"/>`;
      case 'park': return sky('#bfe6ff', '#eaf7ff') + sun(345, 48) + cloud(120, 44) + `<path d="M0 185 q100 -36 200 -6 t200 -8 v89 h-400z" fill="#8fda72"/><path d="M150 260 q30 -50 80 -76 q40 10 30 76z" fill="#f2deb0"/>`;
      default: // meadow
        return sky('#bfe6ff', '#eaf7ff') + sun(340, 50) + cloud(110, 50) + cloud(230, 34) + `<path d="M0 185 q100 -44 200 -8 t200 -12 v95 h-400z" fill="#9be07a"/><path d="M0 212 q140 -28 280 0 t120 -6 v54 h-400z" fill="#7ccf63"/>`;
    }
  }

  function scene(spec, label) {
    if (!spec) return '';
    const id = ++uid;
    const items = (spec.items || []).map(([name, x, y, s, o]) => { const f = C[name]; return f ? g(x, y, s, f(o || {}), o && o.flip) : ''; }).join('');
    return `<svg class="story-art" viewBox="0 0 400 260" role="img" aria-label="${(label || '').replace(/"/g, '&quot;')}" preserveAspectRatio="xMidYMid slice">${bg(spec.bg, id)}${items}</svg>`;
  }

  window.StoryArt = { scene, components: Object.keys(C), backgrounds: ['meadow', 'park', 'night', 'gobi', 'gobinight', 'snow', 'snownight', 'room', 'school', 'stage', 'gerin', 'steppe'] };
})();

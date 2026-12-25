// 登場人物と舞台の絵。どの関数も引数だけから SVG の文字列を返す。
const INK = '#15201D', SIG = '#FF4A1C', BG = '#E4EAE6', YEL = '#FFD23F', IMP = '#6B42C4', IMPL = '#9B78EA', LIME = '#DDFB62', SKIN = '#F4CBA8', WOOD = '#C98F54';

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const out = p => 1 - Math.pow(1 - p, 3);
const inout = p => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const lin = p => p;
const back = p => 1 + 2.7 * Math.pow(p - 1, 3) + 1.7 * Math.pow(p - 1, 2);
const k = (t, a, d = .4, e = out) => e(clamp((t - a) / d));
const lerp = (a, b, p) => a + (b - a) * p;
const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const n1 = v => +v.toFixed(1);
const rect = (x, y, w, h, f, r = 0, e = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(Math.max(0, w))}" height="${n1(Math.max(0, h))}" rx="${r}" fill="${f}" ${e}/>`;
const circ = (x, y, r, f, e = '') => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(Math.max(0, r))}" fill="${f}" ${e}/>`;
const ell = (x, y, a, b, f, e = '') => `<ellipse cx="${n1(x)}" cy="${n1(y)}" rx="${n1(a)}" ry="${n1(b)}" fill="${f}" ${e}/>`;
const path = (d, f, e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const line = (d, c, w, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`;
const g = (tr, c, op = 1) => `<g transform="${tr}"${op < 1 ? ` opacity="${n1(op * 100) / 100}"` : ''}>${c}</g>`;
const at = (x, y, c, s = 1, r = 0, op = 1) => g(`translate(${n1(x)} ${n1(y)}) rotate(${n1(r)}) scale(${s.toFixed(3)})`, c, op);
const glyph = (x, y, s, size, c) => `<text x="${x}" y="${y}" font-size="${size}" fill="${c}" text-anchor="middle">${s}</text>`;
let clipId = 0;
const clip = (x, y, w, h, c, r = 0) => { const id = 'c' + clipId++; return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/></clipPath><g clip-path="url(#${id})">${c}</g>`; };
const glow = (x, y, r, c, op) => { const id = 'c' + clipId++; return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${op}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>` + circ(x, y, r, `url(#${id})`); };
// 記号がぽんと出る
const pop = (t, a, x, y, s, size, c = INK) => t < a ? '' : at(x, y, glyph(0, size * .35, s, size, c), k(t, a, .3, back), Math.sin(t * 6) * 4);

// ---- ヤツ。原点は足元 ----
// o: walk=歩く位相, look=-1..1, mood=sly|laugh|oops|mad|whistle, arm=sneak|up|hips|rub|swing, tool, shut
function imp(t, o = {}) {
  const w = o.walk, m = o.mood || 'sly', lx = (o.look ?? .6) * 7;
  const bob = w == null ? Math.sin(t * 5) * 2 : -Math.abs(Math.sin(w)) * 12;
  const laugh = m == 'laugh' ? Math.abs(Math.sin(t * 22)) * 7 : 0;
  const leg = (x, ph) => {
    const fx = w == null ? x : x + Math.cos(ph) * 26, fy = w == null ? 0 : -Math.max(0, Math.sin(ph)) * 34;
    return line(`M${x} -52Q${x + 10} ${-28 + fy / 2} ${n1(fx)} ${n1(fy - 8)}`, IMP, 12) + path(`M${n1(fx - 14)} ${n1(fy)}q2 -18 16 -16q24 2 32 16z`, '#33205F');
  };
  const wig = Math.sin(t * 7) * 6;
  let c = line(`M-40 -70C-90 -60 -84 -${n1(110 + wig)} -112 -${n1(118 + wig)}`, IMP, 9) + path(`M-112 -${n1(140 + wig)}l-24 26l34 4z`, IMP);
  c += leg(-20, (w ?? 0) + Math.PI) + leg(20, w ?? 0);
  let b = line(`M-12 -150Q-22 -190 ${n1(-52 + wig)} -204`, IMP, 8) + circ(-52 + wig, -204, 11, LIME)
    + line(`M22 -150Q30 -192 ${n1(62 + wig)} -200`, IMP, 8) + circ(62 + wig, -200, 11, LIME);
  b += path('M-60 -88C-62 -140 -34 -166 6 -166C48 -166 72 -138 70 -92C69 -56 44 -34 4 -34C-38 -34 -59 -54 -60 -88Z', IMP)
    + path('M-60 -88C-62 -140 -34 -166 6 -166C-20 -156 -40 -130 -38 -88C-37 -60 -20 -42 4 -34C-38 -34 -59 -54 -60 -88Z', '#55329F');
  const ex = [4, 44];
  if (o.shut || m == 'laugh') b += ex.map(x => line(`M${x - 14} -106q14 -18 28 0`, LIME, 7)).join('');
  else ex.forEach((x, i) => {
    const r = m == 'oops' ? 21 : 17;
    b += ell(x, -110, r, r + 4, LIME) + ell(x + lx, -108, 6, m == 'oops' ? 6 : 11, INK);
    if (m == 'sly' || m == 'mad' || m == 'whistle') b += path(i ? `M${x - 22} -112L${x + 24} -${m == 'whistle' ? 124 : 134}V-140H${x - 22}Z` : `M${x + 22} -112L${x - 24} -${m == 'whistle' ? 124 : 134}V-140H${x + 22}Z`, IMP);
  });
  b += { sly: path('M-8 -78Q26 -58 62 -82Q50 -48 24 -50Q0 -52 -8 -78Z', INK) + path('M2 -72l9 12l8 -7l9 8l9 -9l8 5l8 -12Q30 -62 2 -72Z', '#fff'),
    laugh: path('M-8 -82H60Q56 -44 26 -44Q-4 -44 -8 -82Z', INK) + path('M0 -82l10 12l10 -12l10 12l10 -12l10 12l6 -12Z', '#fff'),
    oops: ell(26, -66, 10, 13, INK), mad: line('M0 -58l12 -10l12 10l12 -10l12 10', INK, 7), whistle: circ(40, -68, 8, INK) }[m];
  const A = (a, b2, c2) => line(`M${a}Q${b2} ${c2}`, IMPL, 11) + circ(...c2.split(' ').map(Number), 9, IMPL);
  const s = Math.sin(t * 9) * 4;
  b += { sneak: A('30 -76', '60 -56', `84 ${n1(-92 + s)}`) + A('-30 -76', '20 -30', `60 ${n1(-50 - s)}`),
    up: A('-34 -90', '-60 -140', '-20 -206') + A('48 -90', '72 -150', `34 ${n1(-216 + s * 2)}`),
    hips: A('-44 -84', '-84 -70', '-46 -50') + A('56 -84', '96 -70', '58 -50'),
    rub: A('-40 -90', '-80 -130', `${n1(-10 + s * 2)} -170`) + A('52 -84', '80 -60', '58 -44'),
    shrug: A('-44 -84', '-84 -70', '-98 -112') + A('56 -84', '96 -70', '110 -112'),
    swing: A('-34 -80', '-56 -60', `${n1(-40 + s * 5)} -40`) + A('46 -80', '70 -60', `${n1(60 - s * 5)} -42`) }[o.arm || 'sneak'];
  if (o.tool) b += at(34, -220 + s * 2, line('M0 10V-34', '#B9C6C9', 11) + path('M-18 -34q-4 -26 8 -34v18h20v-18q12 8 8 34q-18 14 -36 0Z', '#B9C6C9'), 1, Math.sin(t * 13) * 24);
  c += g(`translate(0 ${n1(bob - laugh)})`, b);
  return o.flip ? g('scale(-1 1)', c) : c;
}
// 暗闇に浮かぶ目だけ
const impEyes = t => (t % 1.6 > 1.45 ? '' : [4, 44].map(x => ell(x, -110, 17, 21, LIME) + ell(x + 4, -108, 6, 11, INK)).join(''));

// ---- 開発者。原点は腰 ----
// o: eye=open|happy|closed|wide|worry|star, mouth, arm=type|up|head|cup|rest|fist, tired=0..3, lean, headY, tilt, sweat
function face(t, o) {
  const e = o.eye || 'open', td = o.tired || 0;
  let c = path('M-84 14C-100 -60 -70 -104 -4 -104C52 -106 88 -70 82 -22L70 20Z', INK) + rect(-70, -74, 146, 148, SKIN, 58) + ell(-66, 12, 15, 19, SKIN) + ell(-66, 13, 7, 10, '#DFA984');
  c += path('M-78 -14C-86 -80 -50 -108 -2 -106C54 -110 88 -76 80 -34C66 -36 58 -48 54 -60C42 -42 14 -36 2 -38C10 -44 14 -52 14 -58C-8 -34 -44 -34 -52 -30C-52 -12 -58 -2 -66 0Z', '#2B2A33');
  c += line(`M-30 -100q${-14 - td * 5} ${-20 - td * 4} -30 -14`, '#2B2A33', 12) + line(`M4 -104q4 ${-22 - td * 6} 22 -${22 + td * 4}`, '#2B2A33', 12);
  if (td) for (const x of [12, 60]) c += line(`M${x - 13} 30q13 ${6 + td * 3} 26 0`, '#A97C93', 3 + td * 1.6);
  for (const x of [12, 60]) {
    c += circ(x, 6, 25, e == 'star' ? '#FFF6C9' : '#fff', `stroke="${INK}" stroke-width="6"`);
    c += e == 'happy' ? line(`M${x - 11} 10q11 -15 22 0`, INK, 7) : e == 'closed' ? line(`M${x - 11} 6q11 10 22 0`, INK, 6)
      : e == 'star' ? at(x, 6, path('M0 -18L5 -5L18 0L5 5L0 18L-5 5L-18 0L-5 -5Z', SIG), 1 + Math.sin(t * 9) * .15)
        : circ(x + (o.look ?? 5), 6 + (o.lookY || 0), e == 'wide' ? 6 : 10, INK) + (td > 1 || e == 'worry' ? path(`M${x - 22} ${td > 1 ? 2 + td : -4}a22 22 0 0 1 44 0Z`, SKIN) : '');
  }
  c += line('M37 4q0 -4 -2 0', INK, 5);
  c += { smile: line('M24 46q16 14 32 -2', INK, 6), grin: path('M18 40h42q-4 26 -22 26q-18 0 -20 -26Z', INK) + path('M28 58q12 -8 22 0q-10 12 -22 0Z', '#F0766B'), o: ell(40, 52, 10, 13, INK), flat: line('M26 50h26', INK, 6), frown: line('M24 54q14 -14 30 0', INK, 6), wavy: line('M20 50q7 -8 13 0t13 0t13 0', INK, 5) }[o.mouth || 'smile'];
  if (o.sweat) c += path(`M96 ${-30 + (t * 60) % 40}q14 22 0 28q-14 -6 0 -28Z`, '#7CC7E8');
  return c;
}
function dev(t, o = {}) {
  const T = Math.sin(t * 26), T2 = Math.sin(t * 31 + 1), br = Math.sin(t * 2.4) * 2;
  const A = (a, b, h) => line(`M${a}Q${b} ${h}`, '#EDB92C', 42) + circ(...h.split(' ').map(Number), 23, SKIN);
  const arms = { type: [A('-20 -120', '20 -40', `${n1(168)} ${n1(-88 + T * 7)}`), A('30 -118', '80 -30', `${n1(206)} ${n1(-86 + T2 * 7)}`)],
    up: [A('-40 -120', '-120 -190', `-96 ${n1(-330 + T * 6)}`), A('50 -120', '150 -190', `132 ${n1(-330 + T2 * 6)}`)],
    head: [A('-40 -110', '-130 -170', '-66 -262'), A('50 -110', '170 -170', '104 -262')],
    cup: [A('-30 -110', '10 -30', '70 -60'), A('30 -118', '110 -40', '104 -140') + rect(94, -186, 44, 50, '#fff', 8) + line('M140 -174q18 12 0 26', '#fff', 7)],
    rest: [A('-20 -110', '10 -30', '90 -56'), A('30 -118', '80 -30', '170 -84')],
    fist: [A('-20 -110', '10 -30', '90 -56'), A('30 -118', '140 -90', `128 ${n1(-190 + T * 3)}`)],
    slump: [A('-10 -100', '60 -60', '170 -90'), A('30 -100', '120 -60', '230 -90')] }[o.arm || 'type'];
  let c = rect(-92, -170, 26, 180, '#3C4A55', 13) + rect(-90, 4, 170, 26, '#3C4A55', 13) + rect(-14, 24, 20, 90, '#3C4A55') + line('M-70 124H64', '#3C4A55', 18);
  c += line('M0 -14H104V112', '#46628A', 54) + rect(76, 104, 88, 32, '#fff', 14);
  c += arms[0] + path(`M-78 4C-90 -90 -74 ${-160 + br} -6 ${-164 + br}C60 ${-164 + br} 80 -90 74 4Z`, YEL) + path(`M-60 ${-136 + br}Q-4 ${-100 + br} 52 ${-138 + br}Q30 -176 -8 -176Q-50 -174 -60 ${-136 + br}Z`, '#EDB92C');
  c += at(8 + (o.lean || 0), -232 + (o.headY || 0) + br, face(t, o), 1, o.tilt || 0) + arms[1];
  return c;
}

// ---- 主人公のブロック（リリースしたゲームの中の人）。原点は足元 ----
function hero(o = {}) {
  const e = o.scared ? circ(6, -66, 13, '#fff') + circ(40, -66, 13, '#fff') + circ(8, -64, 6, INK) + circ(42, -64, 6, INK) + ell(24, -30, 9, 12, INK)
    : o.happy ? line('M-4 -62q10 -14 20 0M30 -62q10 -14 20 0', INK, 7) + path('M8 -40h30q-3 18 -15 18t-15 -18Z', INK) : rect(4, -78, 12, 28, INK, 6) + rect(34, -78, 12, 28, INK, 6);
  return rect(-55, -110, 110, 110, YEL, 22) + rect(-55, -28, 110, 28, '#EDB92C', 14) + e;
}
const flag = (x, y) => rect(x, y - 230, 12, 230, '#fff', 6) + path(`M${x + 12} ${y - 226}l96 34l-96 34Z`, '#3E9C92');
const confetti = (t, x, y, n = 40) => t < 0 ? '' : Array.from({ length: n }, (_, i) => {
  const a = -Math.PI * rnd(i), v = 350 + 500 * rnd(i + 50);
  return at(x + Math.cos(a) * v * t, y + Math.sin(a) * v * t + 520 * t * t, rect(-9, -5, 18, 10, [YEL, '#3E9C92', '#fff', '#F0766B', '#7CC7E8'][i % 5], 2), 1, t * 400 * (rnd(i + 9) - .5) * 2, clamp(2.4 - t));
}).join('');

// ---- 部屋 ----
const hills = (w, y, c, sc = 0) => { let d = ''; for (let i = -1; i < w / 420 + 1; i++) { const x = i * 420 - (sc % 420); d += `M${n1(x)} ${y}l210 ${i % 2 ? -240 : -180}l210 ${i % 2 ? 240 : 180}Z`; } return path(d, c); };
// day: 1=昼 0=夜。scr=画面の中身(560x340), who=人物, win=窓の外に足すもの
function room(t, day, o) {
  const sky = day > .5 ? '#BFE3EC' : '#1C2350';
  let c = rect(-400, -300, 2720, 1700, '#EFDDC0') + rect(-400, 900, 2720, 600, '#A9764F') + rect(-400, 900, 2720, 16, '#8C5E3D');
  c += rect(588, 158, 284, 324, '#fff', 14) + clip(606, 176, 248, 288, rect(606, 176, 248, 288, sky)
    + (day > .5 ? circ(790, 240, 34, '#FFF1B0') + ell(680, 300, 46, 16, '#fff') + ell(712, 288, 34, 18, '#fff') : circ(790, 246, 34, '#FFF3C4') + [0, 1, 2, 3, 4, 5].map(i => circ(620 + rnd(i) * 220, 190 + rnd(i + 7) * 160, 3, '#fff')).join(''))
    + path('M600 464l80 -70l70 40l60 -50l60 80Z', day > .5 ? '#8DC3A7' : '#141A3C') + (o.win || '')) + rect(724, 176, 10, 288, '#fff') + rect(606, 312, 248, 10, '#fff');
  // 棚とポスター
  c += rect(110, 380, 300, 16, WOOD, 4) + [0, 1, 2, 3, 4].map(i => rect(130 + i * 38, 380 - 90 - rnd(i) * 30, 30, 90 + rnd(i) * 30, ['#3E9C92', '#F0766B', '#46628A', YEL, '#7CC7E8'][i], 3)).join('') + at(366, 380, hero(), .5);
  c += rect(50, 690, 24, 220, WOOD, 8) + rect(50, 800, 520, 70, WOOD, 10) + rect(544, 770, 24, 140, WOOD, 8) + rect(70, 760, 480, 60, '#fff', 20) + rect(80, 726, 130, 54, '#fff', 24);
  c += o.bed ? '' : path('M220 760H550V826H250Q210 800 220 760Z', '#46628A');
  if (o.bed) {
    const br = Math.sin(t * 1.8) * 6;
    c += at(170, 712, face(t, { eye: 'closed', mouth: 'smile', ...o.bed }), .72, -78) + path(`M216 ${770}C216 ${n1(690 - br)} 380 ${n1(680 - br)} 552 ${n1(730 - br / 2)}V830H230Q210 800 216 770Z`, '#46628A') + path(`M216 770C216 ${n1(690 - br)} 250 ${n1(686 - br)} 280 ${n1(684 - br)}Q262 750 276 830H230Q210 800 216 770Z`, '#fff');
  }
  // 机と画面
  c += rect(1080, 716, 30, 190, '#8C5E3D') + rect(1790, 716, 30, 190, '#8C5E3D') + (o.behind || '');
  c += rect(1480, 640, 60, 60, '#2A3338') + rect(1410, 682, 200, 14, '#2A3338', 7) + rect(1212, 262, 596, 390, '#2A3338', 24) + clip(1230, 280, 560, 340, g('translate(1230 280)', o.scr || rect(0, 0, 560, 340, '#101820')), 10) + circ(1510, 636, 5, '#7CC7E8');
  c += (o.dev ? at(900, 772, o.dev) : at(900, 772, rect(-92, -170, 26, 180, '#3C4A55', 13) + rect(-90, 4, 170, 26, '#3C4A55', 13) + rect(-14, 24, 20, 90, '#3C4A55') + line('M-70 124H64', '#3C4A55', 18)));
  c += rect(1050, 694, 800, 30, WOOD, 8) + rect(1070, 678, 210, 16, '#fff', 6) + rect(1690, 640, 46, 54, '#F0766B', 8) + line('M1738 652q18 12 0 28', '#F0766B', 7);
  if (day < 1) c += rect(-400, -300, 2720, 1700, '#121746', 0, `opacity="${n1((1 - day) * 62) / 100}"`) + (o.lit ? glow(1510, 450, 620, '#BFE9FF', .34 * o.lit) + clip(1230, 280, 560, 340, g('translate(1230 280)', o.scr || ''), 10) : '');
  return c + (o.over || '');
}
// 画面の中の小さなゲーム(560x340)
function mini(t, o = {}) {
  let c = rect(0, 0, 560, 340, '#C9DFE0') + g('scale(.4)', hills(1400, 680, '#AFCDCB', o.scroll || 0)) + rect(0, 272, 560, 70, '#2E5A50');
  for (let i = 0; i < 9; i++) c += rect(i * 70 - ((o.scroll || 0) * .4) % 70, 272, 35, 9, '#4C8272');
  return c + (o.in || '');
}
// 報告の吹き出し。伝わってくるのは「困った顔」と、かすれた線と「?」だけ
function report(t, a, x, y, s = 1) {
  if (t < a) return '';
  let c = path('M-170 -92Q-170 -120 -142 -120H142Q170 -120 170 -92V56Q170 84 142 84H96L128 134L36 84H-142Q-170 84 -170 56Z', '#fff', `stroke="${INK}" stroke-width="7"`);
  c += at(-92, -18, userFace(t, 'sad'), .62) + line('M-20 -62q10 -12 20 0t20 0t20 0t20 0M-20 -24q10 -12 20 0t20 0', '#A9B5B0', 8) + glyph(102, 40, '?', 100, '#A9B5B0');
  return at(x, y, c, s * k(t, a, .35, back), Math.sin(clamp(t - a, 0, .5) * 50) * 5 * (1 - clamp((t - a) * 2)));
}

// ---- ユーザー ----
function userFace(t, m) {
  let c = ell(0, -22, 86, 84, '#7A4B2E') + rect(-66, -62, 132, 130, '#EDBE98', 56) + path('M-74 -10C-80 -84 -40 -98 0 -98S80 -84 74 -10C50 -20 30 -36 20 -54C0 -30 -40 -20 -74 -10Z', '#7A4B2E');
  for (const x of [-28, 28]) c += m == 'happy' ? line(`M${x - 12} 12q12 -16 24 0`, INK, 7) : m == 'sad' ? circ(x, 12, 8, INK) + line(`M${x - 14 * Math.sign(x) - 2} -14l${Math.sign(x) * 24} 8`, INK, 6) : circ(x, 8, 15, '#fff') + circ(x, 8, 7, INK);
  return c + { happy: path('M-20 34h40q-4 24 -20 24t-20 -24Z', INK), sad: line('M-18 50q18 -18 36 0', INK, 6), wide: ell(0, 46, 13, 16, INK) }[m];
}
function userRoom(t, m, o = {}) {
  const s = m == 'happy' ? Math.sin(t * 8) * 5 : 0, j = m == 'wide' ? -40 * Math.exp(-6 * t) * Math.abs(Math.cos(t * 9)) : 0;
  let c = rect(0, 0, 1920, 1080, '#CFE0D2') + rect(0, 900, 1920, 180, '#8FAE97') + rect(180, 150, 260, 320, '#fff', 12) + rect(200, 170, 220, 280, '#BFE3EC') + line('M310 170V450M200 310H420', '#fff', 10);
  c += rect(1500, 420, 14, 480, INK) + path('M1430 430h154l-40 -130h-74Z', YEL);
  c += rect(520, 470, 880, 330, '#C76B5E', 60) + rect(440, 600, 170, 290, '#B55A4E', 50) + rect(1310, 600, 170, 290, '#B55A4E', 50) + rect(560, 730, 800, 150, '#D67D70', 30);
  c += g(`translate(0 ${n1(j)})`, line('M880 820L820 930M1040 820L1100 930', '#46628A', 80) + path('M810 830Q800 600 960 590Q1120 600 1110 830Z', '#3E9C92') + at(960, 470, userFace(t, m), 1.5, s * .5)
    + line('M830 660Q770 760 850 775M1090 660Q1150 760 1070 775', '#358A81', 56) + g(`translate(0 ${n1(s)})`, rect(820, 700, 280, 160, INK, 34) + at(960, 780, circ(0, 0, 26, '#33413D'), 1) + circ(830, 780, 28, '#EDBE98') + circ(1090, 780, 28, '#EDBE98')));
  if (m == 'wide') c += pop(t, .15, 1190, 330, '!?', 190, INK);
  else if (m == 'happy') c += pop(t, .1, 1200, 380, '♪', 130, INK);
  return c;
}

// ---- アプリの内側。上が遊ぶ人に見える舞台、下が舞台裏 ----
const DOORS = [360, 690, 1230, 1560], TILE = 960, FLOOR = 900, DECK = 590;
function door(i, o) {
  const x = DOORS[i], dark = '#0B1016', fr = o.dim ? '#33403F' : '#6E8583';
  let c = [
    path(`M${x - 84} ${FLOOR}V770Q${x - 84} 688 ${x} 688T${x + 84} 770V${FLOOR}Z`, fr) + path(`M${x - 66} ${FLOOR}V772Q${x - 66} 706 ${x} 706T${x + 66} 772V${FLOOR}Z`, dark),
    circ(x, 800, 104, fr) + circ(x, 800, 84, dark) + rect(x - 104, FLOOR, 208, 10, '#1B2427'),
    rect(x - 92, 700, 184, 200, fr, 10) + rect(x - 74, 718, 148, 182, dark) + [0, 1].map(j => line(`M${x - 74} ${738 + j * 20}H${x + 74}`, fr, 6)).join(''),
    path(`M${x - 96} ${FLOOR}L${x - 66} 696H${x + 66}L${x + 96} ${FLOOR}Z`, fr) + path(`M${x - 74} ${FLOOR}L${x - 52} 714H${x + 52}L${x + 74} ${FLOOR}Z`, dark)][i];
  return c;
}
// ワイヤー。state: 0..1=張られていく, trip=掛かってからの秒数(未発火は null)
function tripwire(x, p, t, trip, tau) {
  if (p <= 0) return '';
  const Y = 838, a = x - 104, b = x + 104, on = trip != null, q = k(p, 0, .4, back), c0 = on ? SIG : BG;
  let c = rect(a - 8, FLOOR - 44 * q, 16, 44 * q, BG) + rect(b - 8, FLOOR - 44 * q, 16, 44 * q, BG);
  if (p > .5) {
    const e = b - (1 - k(p, .5, .5)) * (b - a);
    if (on) { const d = 34 + 26 * Math.exp(-5 * trip) * Math.cos(trip * 40); c += line(`M${a} ${Y}L${x} ${n1(Y + d)}L${b} ${Y}`, SIG, 8); }
    else { const A = 14 * Math.exp(-4 * tau) * Math.cos(tau * 65); c += line(`M${a} ${Y}Q${x} ${n1(Y + A * 2)} ${n1(e)} ${Y}`, SIG, 7); }
  }
  c += circ(a, Y, 13 * q, c0) + circ(b, Y, 13 * q, c0);
  if (on) c += circ(x, Y + 12, 17 * k(trip, .1, .3, back), SIG) + [0, 1].map(i => { const u = (trip * .8 + i * .5) % 1; return circ(a, Y, 13 + u * 40, 'none', `stroke="${SIG}" stroke-width="5" opacity="${n1((1 - u) * 10) / 10}"`) + circ(b, Y, 13 + u * 40, 'none', `stroke="${SIG}" stroke-width="5" opacity="${n1((1 - u) * 10) / 10}"`); }).join('');
  return c;
}
// o: night(0..1), heroX/heroY/heroO, tile={dy,rot,loose}, planks, back=舞台裏の人(扉の前), front, wires[], steps, plate, dimDoors
function app(t, o = {}) {
  const nt = o.night || 0, sky = nt > .5 ? '#171D47' : '#A9D3DD';
  let c = rect(-200, -200, 2320, 1480, sky);
  c += nt > .5 ? circ(110, 120, 52, '#FFF3C4') + Array.from({ length: 24 }, (_, i) => circ(rnd(i) * 1920, i % 2 ? rnd(i + 30) * 60 : 1030 + rnd(i) * 50, 3, '#fff')).join('') : circ(110, 120, 60, '#FFF1B0');
  c += rect(150, 40, 1620, 1000, '#26312F', 70) + rect(150, 40, 1620, 960, '#3A4946', 70);
  // 舞台
  let s = rect(210, 90, 1500, 500, '#C9DFE0') + g('translate(210 0)', hills(1500, DECK, '#AFCDCB', o.scroll || 0)) + ell(520, 200, 90, 26, '#fff') + ell(590, 180, 60, 30, '#fff') + ell(1330, 240, 110, 26, '#fff') + flag(1600, DECK);
  c += clip(210, 90, 1500, 870, s + rect(210, 640, 1500, 320, '#25302F') + (() => {
    let b = ''; for (let i = 0; i < 8; i++) b += rect(210 + i * 200, 640, 6, 260, '#1E2827');
    b += line('M210 672H820V640M1710 672H1100V640', '#4C605D', 16);
    for (const [x, y, r, v] of [[520, 720, 44, 1], [1395, 730, 50, -1], [960, 780, 60, 1]]) b += at(x, y, circ(0, 0, r, '#364543') + [0, 1, 2, 3].map(j => g(`rotate(${j * 45})`, rect(-r - 10, -9, 2 * r + 20, 18, '#364543', 4))).join('') + circ(0, 0, r * .4, '#25302F'), 1, t * 30 * v);
    return b;
  })() + DOORS.map((_, i) => door(i, { dim: nt > .5 && !o.showDoors })).join('') + (o.plate || '') + rect(210, FLOOR, 1500, 60, '#4C605D') + rect(210, FLOOR, 1500, 10, '#6E8583')
    + (nt > .5 ? rect(210, 90, 1500, 870, '#0A0E30', 0, `opacity="${.62 * nt}"`) : '')
    + (o.back || '') + (o.wires ? o.wires.map((w, i) => tripwire(DOORS[i], w.p, t, w.trip, w.tau ?? 9)).join('') : '')
    + (o.mid || '')
    // 床板
    + (() => { let b = ''; const T = o.tile || {}, col = i => (i % 2 ? '#2E5A50' : '#35665B');
      for (let i = 0; i < 13; i++) { const x = 240 + i * 120 - 60; if (x + 60 == TILE) continue; b += rect(x, DECK, 120, 50, col(i)) + rect(x, DECK, 120, 12, '#4C8272'); }
      const tl = rect(-59, 0, 118, 50, T.fresh ? '#3E9C92' : col(1)) + rect(-59, 0, 118, 12, T.fresh ? '#8FE0CF' : '#4C8272') + (T.loose ? '' : circ(-40, 32, 9, '#D7E0DD') + circ(40, 32, 9, '#D7E0DD'));
      return b + at(TILE, DECK + (T.dy || 0), tl, 1, T.rot || 0); })()
    + (o.planks ?? []).map((p, i) => plank(p, i)).join('')
    + (o.heroX != null ? at(o.heroX, DECK + (o.heroY || 0), hero(o.heroO), 1, o.heroR || 0) : '') + (o.front || ''), 34);
  if (nt > .5) c += rect(-200, -200, 2320, 1480, '#0A0E30', 0, 'opacity=".22"');
  return c + (o.over || '');
}
// 応急処置の板
const plank = (p, i) => at(TILE + (p.x || 0) + (rnd(i) - .5) * 30, DECK - 8 - i * 17 + (p.y || 0), rect(-115, -14, 230, 26, i % 2 ? '#B57C44' : WOOD, 5) + line('M-80 -4h70M10 4h60', '#99683A', 4) + circ(-98, -1, 6, INK) + circ(98, -1, 6, INK), 1, (rnd(i + 3) - .5) * 12 + (p.r || 0), p.op ?? 1);
// 開発者の手(アプリの外から入ってくる)。原点は指先
const hand = (x, y, item = '') => at(x, y, item + line('M52 -52L420 -1100', '#EDB92C', 76) + line('M52 -52L74 -116', YEL, 92) + circ(40, -40, 50, SKIN) + line('M20 -30L0 -4M48 -16L22 6M6 -62L-18 -34', SKIN, 26));

// ---- 夜の街 ----
function town(t, o = {}) {
  let c = rect(0, 0, 1920, 1080, '#171D47') + glow(1480, 240, 420, '#FFF3C4', .28) + circ(1480, 240, 96, '#FFF3C4') + circ(1450, 215, 14, '#EBDDA8') + circ(1510, 270, 22, '#EBDDA8');
  for (let i = 0; i < 50; i++) c += circ(rnd(i) * 1920, rnd(i + 60) * 560, 2 + rnd(i + 5) * 2, '#fff', `opacity="${n1(4 + 5 * Math.abs(Math.sin(t * 1.5 + i))) / 10}"`);
  c += g('translate(0 0)', hills(1920, 900, '#1E2759', 100));
  const H = (x, w, h, col, win) => { const y = 1080 - h; return path(`M${x - 26} ${y}H${x + w + 26}L${x + w - 40} ${y - 110}H${x + 40}Z`, '#10142F') + rect(x, y, w, h, col) + win.map(([a, b, l]) => rect(x + a, y + b, 84, 92, l ? '#FFE08A' : '#141A3C', 6) + line(`M${x + a + 42} ${y + b}v92`, col, 6)).join(''); };
  c += H(60, 430, 330, '#232C63', [[60, 80, 0], [250, 80, 1]]) + H(1420, 460, 360, '#232C63', [[60, 90, 1], [290, 90, 0]]);
  c += rect(1060, 520, 84, 150, '#2B3574') + rect(1048, 508, 108, 26, '#36428A') + H(640, 620, 400, '#2B3574', [[80, 100, 0], [440, 100, 0]]);
  // まんなかの家で、アプリが光っている
  c += glow(950, 830, 260, '#9FEBDD', .5) + rect(860, 760, 180, 140, '#9FEBDD', 14) + at(950, 880, hero(), .62);
  return c + (o.in || '');
}

// ---- ロゴ（docs/branding/logo.svg と同じ形） ----
const LETTERS = ['<path d="M20 62V165A25 25 0 0 0 45 190H60M0 110H60"/>', '<path d="M92 200V100M92 150A40 40 0 0 1 132 110H142"/>', null, '<path d="M214 248V100"/><circle cx="254" cy="150" r="40"/>', '<path d="M328 100V154A28 36 0 0 0 384 154V112M384 154A28 36 0 0 0 440 154V100"/>', null, '<path d="M524 200V100M524 150A40 40 0 0 1 564 110H574"/>', '<path d="M596 153H666M676 153H666V150A40 40 0 1 0 654.3 178.3"/>'];
function logo(t, x, y, s, ink) {
  let c = '';
  const p = k(t, .6, .4, inout), tau = t - 1;
  if (p > 0) c += `<path d="M172 62Q${172 + 155 * p} ${n1(62 + (tau > 0 ? 30 * Math.exp(-3.2 * tau) * Math.cos(tau * 69) : 0))} ${172 + 310 * p} 62" fill="none" stroke="${SIG}" stroke-width="7"/>`;
  for (const px of [172, 482]) c += `<path d="M${px} 200V${200 - 100 * k(t, 0, .4)}" stroke="${ink}" stroke-width="20" fill="none"/>` + (t > .3 ? circ(px, 62, 14 * k(t, .3, .35, back), ink) : '');
  LETTERS.forEach((l, i) => { const q = l && k(t, 1 + Math.abs(i - 3.5) * .07, .5); if (q) c += `<g fill="none" stroke="${ink}" stroke-width="20" transform="translate(0 ${n1((1 - q) * 40)})" opacity="${q}">${l}</g>`; });
  return g(`translate(${x} ${y}) scale(${s})`, c);
}

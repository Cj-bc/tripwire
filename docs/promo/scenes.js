// 場面ごとの演技。引数 t はその場面が始まってからの秒数、D は場面の長さ。
// 台詞も字幕もなし。文字が出るのは最後のロゴと URL だけ。
const cam = (x, y, z, c) => g(`translate(960 540) scale(${z.toFixed(4)}) translate(${n1(-x)} ${n1(-y)})`, c);
const walk = t => t * 13;

// 画面（開発者のモニター）の中身
const mHero = (x, y = 272, r = 0, o) => at(x, y, hero(o), .5, r);
const mFlag = at(500, 272, flag(0, 0), .5);
const codeScr = (t, v = 60) => rect(0, 0, 560, 340, '#1B2430') + Array.from({ length: 26 }, (_, i) => {
  const y = 20 + i * 30 - (t * v) % 30, j = i + Math.floor(t * v / 30), a = 24 + Math.floor(rnd(j) * 4) * 32;
  return y > 340 ? '' : rect(a, y, 50 + rnd(j + 1) * 90, 13, '#9B78EA', 6) + rect(a + 160, y, 40 + rnd(j + 2) * 150, 13, rnd(j + 5) > .5 ? '#7CC7E8' : '#8FE0CF', 6);
}).join('');

const V = {};

// ---- 1. 開発の日々 ----
V.build = t => {
  let c = '';
  for (let i = 0; i < 6; i++) { const a = .5 + i * .5; if (t > a) c += at(290 + i * 42, 272 - (i % 3) * 42 - (1 - k(t, a, .25)) * 60, rect(-20, -40, 40, 40, i % 2 ? '#3E9C92' : '#F0766B', 6)); }
  return cam(lerp(860, 1180, inout(clamp(t / 3.4))), lerp(540, 500, clamp(t / 3.4)), lerp(1, 1.25, inout(clamp(t / 3.4))), room(t, 1, { dev: dev(t, { arm: 'type' }), scr: mini(t, { in: mHero(110) + c }) }));
};
// モニターの裏から、悔しそうなヤツがちらり
const peek = (t, a, d) => at(1640, 520 - 185 * k(t, a, .3, back) * (1 - k(t, a + d, .25)), imp(t, { mood: 'mad', look: -1 }));
V.bug1 = t => {
  const fx = k(t, 2.4, .4, back), bad = t < 2.4;
  return cam(1180, 480, 1.25, room(t, 1, { behind: peek(t, 3, .8),
    dev: dev(t, { arm: t < .5 ? 'type' : t < 1.1 ? 'fist' : t < 2.7 ? 'type' : 'fist', eye: t < .5 ? 'open' : t < 1.1 ? 'wide' : bad ? 'open' : 'happy', mouth: t < .5 ? 'smile' : bad ? 'flat' : 'grin' }),
    scr: mini(t, { scroll: 0, in: mHero(200, 272 - 55 * Math.sin(Math.PI * fx) - (bad && t > .4 ? 110 : 0) * 0 - (t > .4 ? 55 * (1 - fx) : 0), t > .4 ? 180 * (1 - fx) : 0, bad ? {} : { happy: 1 }) }),
    over: t < 1.4 ? pop(t, .5, 930, 340, '!', 130) : '' }));
};
V.bug2 = t => {
  const bad = t > .4 && t < 1.9;
  return cam(1180, 480, 1.25, room(t, 1, { behind: peek(t, 2.5, .7),
    dev: dev(t, { arm: t < .9 && bad ? 'fist' : t < 2 ? 'type' : 'fist', eye: bad && t < .9 ? 'wide' : t < 1.9 ? 'open' : 'happy', mouth: t < 1.9 ? 'flat' : 'grin' }),
    scr: mini(t, { in: (bad ? [0, 1, 2, 3].map(i => at(200 + i * 62 + Math.sin(t * 40 + i) * 5, 272 - i * 34, hero(), .5 + i * .12, Math.sin(t * 30 + i) * 8, .85)).join('') : mHero(200, 272, 0, t > 1.9 ? { happy: 1 } : {})) }),
    over: t < 1.2 ? pop(t, .5, 930, 340, '!', 130) : '' }));
};
V.clear = t => cam(1180, 480, 1.25, room(t, 1, {
  dev: dev(t, { arm: t > 1.7 ? 'up' : 'rest', eye: t > 1.7 ? 'happy' : 'wide', mouth: t > 1.7 ? 'grin' : 'flat' }),
  scr: mini(t, { scroll: Math.min(t, 1.7) * 300, in: at(560 - 90 * k(t, .7, 1, lin), 272, flag(0, 0), .5) + mHero(120 + 330 * k(t, .3, 1.4, lin), 272 - Math.abs(Math.sin(t * 7)) * 34, 0, t > 1.7 ? { happy: 1 } : {}) }),
  over: confetti(t - 1.7, 1510, 420, 50) }));
// リリース。窓の外へ飛んでいく
const pack = (s, r = 0) => at(0, 0, rect(-70, -70, 140, 140, '#9FEBDD', 20, 'stroke="#15201D" stroke-width="7"') + at(0, 44, hero({ happy: 1 }), .8), s, r);
V.release = t => {
  const p = clamp((t - 1) / 1.7), e = inout(p), x = lerp(1510, 735, e), y = lerp(430, 320, e) - Math.sin(Math.PI * e) * 230, d = clamp((t - 2.6) / 1.2);
  return cam(lerp(1180, 900, inout(clamp(t / 2))), lerp(480, 500, clamp(t / 2)), lerp(1.25, 1.1, clamp(t / 2)), room(t, 1 - d * .55, {
    dev: dev(t, { arm: t < .6 ? 'fist' : t < .9 ? 'rest' : 'up', eye: 'happy', mouth: 'grin', look: t > 1.4 ? -8 : 5 }), scr: rect(0, 0, 560, 340, '#26312F') + (t < 1 ? g('translate(280 170)', pack(1 + .1 * Math.sin(t * 18))) : ''),
    over: t >= 1 && p < 1 ? Array.from({ length: 6 }, (_, i) => { const q = inout(clamp(p - .04 * (i + 1))); return circ(lerp(1510, 735, q), lerp(430, 320, q) - Math.sin(Math.PI * q) * 230, 16 - i * 2, '#fff', 'opacity=".7"'); }).join('') + at(x, y, pack(lerp(1.1, .3, e), e * 360)) : '' }));
};
const zzz = t => [0, 1, 2].map(i => { const u = (t * .45 + i / 3) % 1; return at(250 + u * 90 + Math.sin(u * 9) * 14, 640 - u * 210, glyph(0, 0, 'z', 40 + u * 44, '#fff'), 1, 0, Math.min(u * 4, 1 - u)); }).join('');
V.sleep = t => cam(lerp(700, 560, inout(clamp(t / 4))), 520, lerp(1.1, 1.5, inout(clamp(t / 4))), room(t, 0, { bed: {}, over: zzz(t) + clip(606, 176, 248, 288, at(690, 640 - 150 * k(t, 2.5, .7), impEyes(t), .95)),
  win: at(690, 640 - 150 * k(t, 2.5, .7), imp(t, { mood: 'sly', look: -1 }), .95) }));

// ---- 2. ヤツ ----
V.night = (t, D) => {
  // 左の屋根 → まんなかの屋根 → 煙突へ
  let x, y, o = { walk: walk(t) };
  const jump = (a, d, x0, y0, x1, y1, h) => { const p = clamp((t - a) / d); x = lerp(x0, x1, p); y = lerp(y0, y1, p) - Math.sin(Math.PI * p) * h; o = { arm: 'up' }; };
  if (t < 1.5) { x = lerp(120, 420, t / 1.5); y = 640; }
  else if (t < 2.1) jump(1.5, .6, 420, 640, 720, 570, 150);
  else if (t < 3.1) { x = lerp(720, 920, t - 2.1); y = 570; }
  else if (t < 4.5) { x = 920; y = 570; o = { look: t < 3.6 ? -1 : t < 4 ? 1 : .1, mood: t < 4 ? 'sly' : 'laugh', arm: 'sneak' }; }
  else if (t < 5) jump(4.5, .5, 920, 570, 1102, 508, 130);
  else { x = 1102; y = 508 + 260 * Math.pow(clamp((t - 5) / .4), 2); o = { arm: 'up', mood: 'laugh' }; }
  const f = at(x, y, imp(t, o)), chim = rect(1060, 534, 84, 36, '#2B3574') + rect(1048, 508, 108, 26, '#36428A');
  const z = 1 + .45 * k(t, 2.2, 1.2, inout);
  return cam(lerp(960, 960, 1), lerp(540, 500, (z - 1) / .45), z, town(t, { in: t < 5 ? f : clip(0, 0, 1920, 508, f) + chim }));
};
// 舞台裏でのいたずら。どこから入ったかは、まだ見せない
function prank(t, D, n, intro) {
  const T = (t - intro) / (D - intro), show = intro ? k(t, intro, .5, lin) : 1, gone = clamp((T - .86) / .12), done = T > .55;
  const w = T < .55 ? T / .55 : 1, lift = i => clamp((T - .3 - i * .05) / .14);
  const planks = Array.from({ length: n }, (_, i) => { const p = lift(n - 1 - i); return { x: p * (i % 2 ? 260 : -260), y: -Math.sin(Math.PI * p) * 230 + p * p * 10, r: p * 300 * (i % 2 ? 1 : -1), op: 1 - clamp((p - .7) / .3) }; });
  const x = T > .8 ? TILE - (T - .8) * 900 : TILE;
  const bolt = T > .5 && T < .8 ? at(TILE + 60, 660 + 160 * k(T, .5, .12, p => p * p), circ(0, 0, 11, '#D7E0DD')) : '';
  const body = T < 0 ? '' : at(x, FLOOR, imp(t, { arm: done ? (T > .8 ? 'sneak' : 'rub') : 'up', tool: !done, mood: done ? 'laugh' : 'sly', walk: T > .8 ? walk(t) : null, flip: T > .8, look: .3 }), 1, 0, show * (1 - gone));
  const eyes = t < intro + .3 ? at(TILE, FLOOR, impEyes(t + .3), 1, 0, k(t, .5, .2)) : '';
  const z = intro ? 1.15 + .35 * k(t, .3, 1.8, inout) : 1.35;
  return cam(960, 540 + (z - 1) * 420, z, app(t, { night: 1, planks, tile: { loose: done, rot: done ? 4 + Math.sin(t * 30) * 2 * clamp(.8 - T) : Math.sin(t * 40) * w * 1.2 }, front: bolt + eyes + body }));
}
V.prank1 = (t, D) => prank(t, D, 0, 1.6);
V.prank2 = (t, D) => prank(t, D, 1, 0); V.prank3 = (t, D) => prank(t, D, 2, 0); V.prank4 = (t, D) => prank(t, D, 3, 0);
V.play = t => userRoom(t, 'happy');
V.shock1 = V.shock2 = t => cam(960, 540, 1 + .12 * k(t, 0, .25), userRoom(t, 'wide'));

function fall(t, D) {
  const tf = D * .42, f = Math.max(0, t - tf), x = lerp(TILE - 520 * Math.min(1, D / 2.2), TILE, clamp(t / tf));
  const hang = .16, ff = Math.max(0, f - hang);
  return cam(960, 540, 1.04, app(t, { tile: { loose: 1, dy: f ? 1500 * f * f : 0, rot: f ? 260 * f : 3 },
    heroX: x, heroY: f ? 1500 * ff * ff : -Math.abs(Math.sin(t * 8)) * 40, heroR: ff * 160, heroO: f ? { scared: 1 } : { happy: 1 } }));
}
for (const n of [1, 2, 3, 4, 5]) V['fall' + n] = fall;

// ---- 3. 原因がわからない ----
V.report = t => {
  const s = t > 1.2, z = 1.2 + .35 * k(t, 1.3, .3);
  return cam(lerp(1080, 1030, k(t, 1.3)), lerp(480, 395, k(t, 1.3)), z, room(t, 1, { dev: dev(t, { arm: s ? 'head' : 'cup', eye: s ? 'wide' : 'happy', mouth: s ? 'o' : 'smile', sweat: s }), scr: mini(t, { in: mHero(200, 272, 0, { happy: 1 }) }), over: report(t, 1.2, 1120, 190) }));
};
// 手元では再現しない
V.norepro = t => {
  const r = u => mini(u, { scroll: u * 260, in: mFlag + mHero(60 + 400 * clamp(u / 1.3), 272 - Math.abs(Math.sin(u * 8)) * 30, 0, { happy: 1 }) });
  return cam(1200, 470, 1.35, room(t, 1, { dev: dev(t, { arm: t % 1.5 < .3 ? 'type' : 'rest', eye: 'worry', mouth: 'flat', tilt: t > 1.5 ? 12 : 0 }), scr: r(t % 1.5), over: pop(t, 1.5, 960, 320, '?', 130) + pop(t, 2.8, 1070, 260, '?', 100) }));
};
V.code = t => cam(1160, 470, 1.35 + t * .03, room(t, 1, { dev: dev(t, { arm: t > 2.6 ? 'head' : 'type', eye: 'worry', look: 5 + Math.sin(t * 7) * 6, lookY: Math.sin(t * 3) * 4, mouth: t > 2.6 ? 'wavy' : 'flat', sweat: t > 1.6 }), scr: codeScr(t, 260),
  over: [[1, 940, 320, 120], [1.6, 830, 400, 90], [2.2, 1060, 260, 100], [2.8, 760, 300, 120], [3.2, 960, 200, 90]].map(a => pop(t, a[0], a[1], a[2], '?', a[3])).join('') }));

// 応急処置。板を打ちつけるだけ
function patch(t, D, n) {
  const T = t / D, on = T > .3, hit = T > .38 ? Math.abs(Math.sin((T - .38) * Math.PI * 3 / .5)) : 0, y = DECK - 8 - (n - 1) * 17;
  const planks = Array.from({ length: n - 1 }, () => ({}));
  if (on) planks.push({});
  const hx = TILE + 60, hammer = line('M0 0L-60 -90', WOOD, 18) + at(-60, -90, rect(-46, -24, 92, 48, '#B9C6C9', 8), 1, -34);
  const h = T < .3 ? hand(TILE + 100, lerp(-100, y, out(T / .3)), rect(-215, -14, 230, 26, WOOD, 5)) : T < .92 ? hand(hx + 50, y - 20 - hit * 110, hammer) : hand(hx + 50, y - 20 - 900 * (T - .92) / .08);
  const im = T > .38 && T < .9 && hit < .25 ? [-1, 0, 1].map(i => line(`M${TILE + i * 90} ${y - 50}l${i * 30} -44`, '#fff', 10)).join('') : '';
  return cam(960, 520, 1.25, app(t, { planks, tile: { rot: 3, loose: 1 }, over: im + h }));
}
for (const n of [1, 2, 3, 4]) V['patch' + n] = (t, D) => patch(t, D, n);
V.relief = t => cam(1000, 500, 1.4, room(t, 1, { dev: dev(t, { arm: 'rest', eye: 'closed', mouth: 'smile', headY: 8 * k(t, .4), tired: 1 }), scr: mini(t, { in: mHero(200, 272, 0, { happy: 1 }) }), over: t > .5 ? at(1050 + t * 40, 590, circ(0, 0, 18, '#fff') + circ(26, -10, 24, '#fff') + circ(56, 2, 16, '#fff'), .8 + t * .3, 0, clamp(2 - t)) : '' }));
// 繰り返すたびに、報告が増えて開発者がやつれていく
const tired = n => t => cam(1010, 402, 1.4 + n * .1, room(t, 1 - n * .12, { dev: dev(t, { arm: 'head', eye: n > 1 ? 'worry' : 'wide', mouth: n > 2 ? 'wavy' : 'o', tired: n, sweat: 1, tilt: n * 4 }), scr: codeScr(t, 0),
  over: Array.from({ length: n }, (_, i) => report(t, .15 + i * .18, 1120 - i * 230 * (n > 1), 200 + (i % 2) * 40, n > 1 ? .72 : 1)).join('') }));
V.tired1 = tired(1); V.tired2 = tired(2); V.tired3 = tired(3);

// ---- 4. ワイヤーを張る ----
V.slump = t => {
  const up = k(t, 3.4, .5, back), star = t > 4.2;
  const scr = t < 1.9 ? codeScr(0, 0) : rect(0, 0, 560, 340, BG) + logo(t - 1.9, 45, 76, .7, INK);
  return cam(lerp(1050, 1180, k(t, 1.9, 1.2, inout)), 500, lerp(1.3, 1.45, k(t, 1.9, 1.2, inout)), room(t, 0, { lit: t < 1.9 ? .3 : 1, scr,
    dev: dev(t, { arm: up > .3 ? 'rest' : 'slump', lean: 130 * (1 - up), headY: 92 * (1 - up), tilt: 70 * (1 - up), tired: 3, eye: star ? 'star' : t > 3.2 ? 'wide' : 'closed', mouth: star ? 'grin' : t > 3.2 ? 'o' : 'flat' }),
    over: (t < 1.8 ? at(1180, 600 - t * 30, circ(0, 0, 14, '#fff') + circ(22, -8, 18, '#fff'), .7 + t * .3, 0, .6 * clamp(1.8 - t)) : '') }));
};
const SET = [.5, 1.8, 3.1, 4.4];
const four = Array(4).fill({});
V.set = t => {
  const i = Math.max(0, SET.filter(a => t >= a - .5).length - 1), u = t - SET[i], x = DOORS[i];
  const hx = u < 0 ? lerp(i ? DOORS[i - 1] + 104 : x + 300, x - 104, inout(clamp((u + .5) / .5))) : lerp(x - 104, x + 104, inout(clamp((u - .3) / .4)));
  const away = t > 5.4 ? -1100 * k(t, 5.4, .5, p => p * p) : 0;
  return cam(lerp(960, 960, 1), 720, 1.3, app(t, { showDoors: 1, planks: four, wires: SET.map(a => ({ p: clamp((t - a) / .75), tau: t - a - .75 })), over: hand(hx, 826 + (i && u < 0 ? -90 * Math.sin(Math.PI * clamp((u + .5) / .5)) : 0) + away) }));
};
// 掛かったのに、本人は気づかない。いたずらを済ませて上機嫌で帰る
const TRIPT = 2.6, X3 = DOORS[2];
V.trip = t => {
  let x = X3, o = {}, s = 1, y = FLOOR;
  const inside = t < 1.8 || t > 8.9;
  if (t < 1.8) { s = .8; y = FLOOR - 6; }
  else if (t < TRIPT) { const p = clamp((t - 1.8) / .8); s = lerp(.8, 1, p); y = lerp(FLOOR - 6, FLOOR + 20, p); o = { walk: walk(t) * .7 }; }
  else if (t < 3.8) { x = X3 - 170 * inout((t - TRIPT) / 1.2); y = FLOOR + 20; o = { walk: walk(t) * .6, mood: 'whistle', arm: 'swing', flip: 1 }; }
  else if (t < 4.7) { x = lerp(X3 - 170, TILE, (t - 3.8) / .9); y = lerp(FLOOR + 20, FLOOR, (t - 3.8) / .9); o = { walk: walk(t), flip: 1 }; }
  else if (t < 6.7) { x = TILE; o = { arm: 'up', tool: 1, look: .3 }; }
  else if (t < 7.6) { x = TILE; o = { mood: 'laugh', arm: 'rub' }; }
  else if (t < 8.9) { x = lerp(TILE, X3, (t - 7.6) / 1.3); o = { walk: walk(t), mood: 'whistle', arm: 'swing' }; }
  else { s = lerp(1, .8, k(t, 8.9, .6)); o = { walk: walk(t), mood: 'whistle', arm: 'swing' }; }
  const vis = t < 1.8 ? 0 : t > 8.9 ? 1 - k(t, 9.1, .5) : k(t, 1.8, .3);
  const body = at(x, y, imp(t, o), s, 0, vis) + (t > .7 && t < 1.9 ? at(X3, FLOOR - 6, impEyes(t), .8, 0, k(t, .7, .2)) : '');
  const zi = k(t, .9, 1.3, inout) * (1 - k(t, 4, .9, inout)), T = (t - 4.7) / 2, done = t > 6.3;
  const planks = four.map((_, i) => { const p = clamp((T - .25 - (3 - i) * .12) / .25); return { x: p * (i % 2 ? 260 : -260), y: -Math.sin(Math.PI * p) * 230, r: p * 300 * (i % 2 ? 1 : -1), op: 1 - clamp((p - .7) / .3) }; });
  const wires = [0, 1, 2, 3].map(i => ({ p: 1, trip: i == 2 && t >= TRIPT ? t - TRIPT : null }));
  const front = !inside && t > 2.7;
  return cam(lerp(1040, X3 - 60 * k(t, 2.6, .8, inout), zi), lerp(730, 770, zi), lerp(1.3, 2.1, zi), app(t, { night: 1, showDoors: 1, planks, wires, tile: { loose: done, rot: done ? 4 : 0 },
    back: (t >= TRIPT ? glow(X3, 850, 260, SIG, .45) : '') + (front ? '' : body), mid: front ? body : '' }));
};

// ---- 5. 痕跡をたどる ----
V.calm = t => {
  const s = t > .5, scr = rect(0, 0, 560, 340, '#1B2430') + [0, 1, 2, 3].map(i => t > 1.3 + i * .15 ? at(100 + i * 120, 180, rect(-42, -4, 10, 44, BG) + rect(32, -4, 10, 44, BG) + line('M-37 -22H37', SIG, 5) + circ(-37, -22, 10, BG) + circ(37, -22, 10, BG), k(t, 1.3 + i * .15, .3, back)) : '').join('');
  return cam(lerp(1080, 1230, k(t, 1.3, 1, inout)), 460, lerp(1.35, 1.5, k(t, 1.3, 1, inout)), room(t, 1, { scr, dev: dev(t, { arm: t > 1 ? 'type' : 'rest', eye: 'open', mouth: t > 1 ? 'smile' : 'flat', tired: 1, lean: 26 * k(t, 1.1) }), over: t < 1.5 ? report(t, .4, 1120, 190) : '' }));
};
const paw = (x, y, op) => at(x, y, ell(0, 0, 17, 8, '#9B78EA') + circ(16, -8, 4, '#9B78EA') + circ(20, 0, 4, '#9B78EA') + circ(-16, 7, 0, IMP), 1, 0, op);
const LOOK = [.5, 2.5, 4.6];
V.inspect = t => {
  // 1 つ目、2 つ目は何も起きていない → この道は違う。3 つ目に跡がある
  const i = t < 2.1 ? 0 : t < 4.2 ? 1 : 2, mv = i ? inout(clamp((t - [0, 2.1, 4.2][i]) / .5)) : 1;
  let x = i ? lerp(DOORS[i - 1], DOORS[i], mv) : DOORS[0];
  const tr = k(t, 6.6, 1.6, inout), found = t > 4.8, sx = lerp(x, (X3 + TILE) / 2, tr), r = lerp(190, 330, tr) + (found ? 0 : Math.sin(t * 3) * 4), sy = lerp(810, 780, tr);
  let steps = ''; for (let j = 0; j < 7; j++) steps += t > 6.5 + j * .25 ? paw(X3 - 24 - j * 40, FLOOR + 14 + (j % 2) * 16, k(t, 6.5 + j * .25, .2)) : '';
  const mark = a => t > a ? k(t, a, .3, back) : 0;
  const ok = [1.4, 3.5].map((a, j) => mark(a) ? at(DOORS[j], 780, circ(0, 0, 44, BG) + line('M-20 2l14 16l28 -34', '#3E9C92', 12), mark(a)) : '').join('');
  const dark = path(`M-200 -200H2120V1280H-200ZM${n1(sx - r)} ${n1(sy)}a${n1(r)} ${n1(r)} 0 1 0 ${n1(2 * r)} 0a${n1(r)} ${n1(r)} 0 1 0 ${n1(-2 * r)} 0Z`, '#0A0E30', `fill-rule="evenodd" opacity=".88"`);
  const touch = i < 2 || !found, hx = x + 104, hy = 826 + (mv < 1 ? -80 * Math.sin(Math.PI * mv) : 0);
  return cam(lerp(960, sx, .45), 740, 1.35, app(t, { showDoors: 1, tile: { loose: 1, rot: 4 }, front: steps,
    wires: [0, 1, 2, 3].map(j => ({ p: 1, trip: j == 2 ? t + 1 : null, tau: j < 2 ? t - LOOK[j] - .3 > 0 ? t - LOOK[j] - .3 : 9 : 9 })), over: dark + ok + (touch ? hand(hx, hy) : hand(hx + 40 * k(t, 4.8), hy - 30 * k(t, 4.8) - 1000 * k(t, 5.6, .6, p => p * p))) + (found && t < 6.6 ? at(X3 - 10, 600, glyph(0, 50, '!', 170, SIG), k(t, 4.8, .3, back)) : '') }));
};
V.aha = t => cam(970, 470, 1.6 + .1 * k(t, 0, .3), room(t, 1, { dev: dev(t, { arm: t > .7 ? 'fist' : 'rest', eye: t < .6 ? 'wide' : 'star', mouth: t < .6 ? 'o' : 'grin', tired: 1 }), scr: codeScr(t, 0), over: pop(t, .1, 1060, 330, '!', 150, SIG) }));
const BOLT = [[-88, 712], [88, 712], [-88, 876], [88, 876]];
const plate = (n, dy = 0, sc = 1, shake = 0) => at(X3 + shake, 795 + dy, rect(-112, -112, 224, 218, '#B9C6C9', 14) + rect(-112, -112, 224, 20, '#DCE5E6', 10) + line('M-60 -40L60 60M60 -40L-60 60', '#98A8AB', 14) + BOLT.slice(0, n).map(([x, y]) => circ(x, y - 795, 13, '#4C605D') + line(`M${x - 6} ${y - 795}h12`, '#DCE5E6', 4)).join(''), sc);
V.plug = t => {
  const p = k(t, .4, .5, x => x * x * x), n = [1.3, 1.65, 2, 2.35].filter(a => t > a).length, fr = t > 3.6;
  const pl = t < .9 ? plate(0, lerp(-760, 0, p), 1) : plate(n, 0, 1 + .05 * Math.exp(-9 * (t - .9)));
  const b = BOLT[Math.min(3, n)], hy = t < .9 ? lerp(-60, 700, p) : 0;
  const h = t < 1 ? hand(X3 + 60, hy) : t < 2.7 ? hand(X3 + b[0], b[1] - 16 - Math.abs(Math.sin((t - 1.3) * Math.PI / .35)) * 60) : t < 4 ? hand(lerp(X3, TILE, k(t, 2.7, .5)), fr ? DECK + 5 : lerp(400, DECK, k(t, 3, .6, x => x * x)), t > 3 && !fr ? at(0, 6, rect(-59, 0, 118, 50, '#3E9C92') + rect(-59, 0, 118, 12, '#8FE0CF')) : '') : hand(TILE, DECK - 1100 * k(t, 4.1, .5, x => x * x));
  const sp = t > 3.6 ? [0, 1, 2, 3, 4].map(i => at(TILE + (i - 2) * 60, DECK - 60 - (i % 2) * 40 - 30 * k(t, 3.6, .6), path('M0 -18L5 -5L18 0L5 5L0 18L-5 5L-18 0L-5 -5Z', YEL), k(t, 3.6 + i * .08, .3, back) * (1 - k(t, 4.4, .4)))).join('') : '';
  return cam(lerp(X3 - 60, 1040, k(t, 2.7, .7, inout)), 730, lerp(1.55, 1.35, k(t, 2.7, .7, inout)), app(t, { showDoors: 1, plate: t >= .9 ? pl : '', tile: fr ? { fresh: 1 } : { loose: 1, rot: 4, dy: t > 3.1 ? 900 * (t - 3.1) ** 2 : 0 }, wires: [0, 1, 2, 3].map(i => ({ p: i == 2 && t >= .9 ? 0 : 1, trip: i == 2 ? t + 2 : null })), over: (t < .9 ? pl : '') + sp + h }));
};

// ---- 6. もう入れない。でも、ヤツは捕まらない ----
const BONK = [.6, 1.2, 2];
V.bonk = t => {
  const a = BONK.filter(b => t >= b).pop(), e = a == null ? 9 : t - a, sh = 10 * Math.exp(-9 * e) * Math.sin(e * 90);
  const lines = e < .25 ? [-1, 1].map(i => line(`M${X3 + i * 140} 740l${i * 44} -24M${X3 + i * 146} 800h${i * 50}`, '#fff', 10)).join('') : '';
  return cam(X3 - 60 + sh * .4, 760, 1.6, app(t, { night: 1, showDoors: 1, plate: plate(4, 0, 1, sh), tile: { fresh: 1 }, wires: [0, 1, 2, 3].map(i => ({ p: i == 2 ? 0 : 1 })), mid: lines }));
};
V.leave = t => {
  let x = 1102, y = 508, o;
  if (t < .5) { y = 508 + 190 * (1 - k(t, 0, .4, back)); o = { mood: 'oops', arm: 'up' }; }
  else if (t < 1.3) o = { mood: 'oops', arm: 'rub', look: -.5 };
  else if (t < 2.1) { y = 508 - Math.abs(Math.sin(t * 14)) * 20; o = { mood: 'mad', arm: 'hips' }; }
  else if (t < 2.9) o = { mood: 'whistle', arm: 'shrug', look: 1 };
  else if (t < 3.5) { const p = (t - 2.9) / .6; x = lerp(1102, 1480, p); y = lerp(508, 610, p) - Math.sin(Math.PI * p) * 150; o = { arm: 'up', mood: 'whistle' }; }
  else { x = 1480 + (t - 3.5) * 230; y = t < 5 ? 610 : 610 + 500 * (t - 5) ** 2; o = { mood: 'whistle', arm: 'swing', walk: walk(t) }; }
  const f = at(x, y, imp(t, o)), chim = rect(1060, 534, 84, 36, '#2B3574') + rect(1048, 508, 108, 26, '#36428A');
  const notes = t > 3.6 ? [0, 1].map(i => { const u = ((t - 3.6) * .8 + i / 2) % 1; return at(x + 60 + u * 60, y - 190 - u * 90, glyph(0, 0, '♪', 60, LIME), 1, 0, Math.min(1, 3 * (1 - u))); }).join('') : '';
  const z = lerp(1.5, 1, k(t, 2.9, .8, inout));
  return cam(lerp(1040, 960, k(t, 2.9, .8, inout)), lerp(460, 540, k(t, 2.9, .8, inout)), z, town(t, { in: t < .4 ? clip(0, 0, 1920, 508, f) + chim : f + notes }));
};
V.goal = t => {
  const p = clamp(t / 2), x = lerp(330, 1560, p), h = t > 2 ? Math.abs(Math.sin((t - 2) * 8)) * 60 : Math.abs(Math.sin(t * 8)) * 40;
  return cam(960, 540, 1.04, app(t, { tile: { fresh: 1 }, plate: plate(4), wires: [0, 1, 2, 3].map(i => ({ p: i == 2 ? 0 : 1 })), showDoors: 1, heroX: x, heroY: -h, heroO: { happy: 1 }, over: confetti(t - 2, 1500, 480, 60) }));
};
V.sleep2 = t => cam(560, 520, lerp(1.5, 1.35, clamp(t / 4)), room(t, 0, { bed: { mouth: 'grin' }, over: zzz(t) + clip(606, 326, 248, 138, at(620 + t * 55, 452 - Math.abs(Math.sin(t * 6)) * 4, imp(t, { walk: walk(t), mood: 'whistle', arm: 'swing' }), .36)) }));
V.end = t => rect(0, 0, 1920, 1080, INK) + logo(t - .3, 278, 190, 2, BG) + (t > 2 ? at(960, 860, glyph(0, 0, 'github.com/Cj-bc/tripwire', 60, BG), 1, 0, k(t, 2, .6)) : '');

// 昼夜や場所が大きく変わるところは、ゲームらしく円で閉じて開く
const IRIS = { sleep: [560, 640], night: [300, 560], prank1: [960, 800], play: [960, 560], report: [900, 560], prank2: [960, 800], slump: [1000, 640], set: [960, 700], trip: [1200, 780], fall5: [960, 540], bonk: [1300, 780], goal: [500, 500], sleep2: [560, 560], end: [960, 440] };
const CUTS = [];
{ let a = 0; TIMELINE.forEach(([name, d]) => { CUTS.push([name, a, d]); a += d; }); }
const DURATION = CUTS.reduce((s, c) => s + c[2], 0);
function iris(p, [x, y]) {
  const r = 1500 * p;
  return p >= 1 ? '' : path(`M0 0H1920V1080H0ZM${n1(x - r)} ${y}a${n1(r)} ${n1(r)} 0 1 0 ${n1(2 * r)} 0a${n1(r)} ${n1(r)} 0 1 0 ${n1(-2 * r)} 0Z`, '#0B1016', 'fill-rule="evenodd"');
}
function frame(t) {
  clipId = 0;
  let i = CUTS.findIndex(c => t < c[1] + c[2] - 1e-6); if (i < 0) i = CUTS.length - 1;
  const [name, a, d] = CUTS[i], u = t - a, next = CUTS[i + 1];
  let c = V[name](u, d);
  if (IRIS[name] && u < .4) c += iris(inout(u / .4), IRIS[name]);
  if (next && IRIS[next[0]] && d - u < .35) c += iris(inout((d - u) / .35), IRIS[next[0]]);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">${c}</svg>`;
}

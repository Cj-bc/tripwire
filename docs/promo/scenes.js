// 時刻 t（秒）だけから 1 フレーム分の SVG を作る。状態を持たないので、どのフレームからでも描ける。
const DURATION = 84;
const INK = '#15201D', SIG = '#FF4A1C', BG = '#E4EAE6', MID = '#6F7F79', YEL = '#FFD23F';

// ---- 道具 ----
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const out = p => 1 - Math.pow(1 - p, 4);
const inout = p => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
const back = p => 1 + 2.2 * Math.pow(p - 1, 3) + 1.2 * Math.pow(p - 1, 2);
const k = (t, a, d = .5, e = out) => e(clamp((t - a) / d));
const lerp = (a, b, p) => a + (b - a) * p;
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const rect = (x, y, w, h, f, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;
const circ = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${Math.max(0, r)}" fill="${f}"/>`;
const g = (tr, c, op = 1) => `<g transform="${tr}" opacity="${op}">${c}</g>`;

function tx(x, y, s, size, o = {}) {
  return `<text x="${x}" y="${y}" font-size="${size}" fill="${o.fill || INK}" text-anchor="${o.a || 'start'}" opacity="${o.op ?? 1}"`
    + ` ${o.m ? 'class="m"' : `style="font-weight:${o.w || 800}"`}>${o.raw ? s : esc(s)}</text>`;
}
let clipId = 0;
const clip = (x, y, w, h, c, rx = 0) => {
  const id = 'c' + clipId++;
  return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath><g clip-path="url(#${id})">${c}</g>`;
};
// 見出し: 行の下から持ち上がって出る
function head(t, at, x, y, s, size, o = {}) {
  if (t < at) return '';
  const p = k(t, at, .55);
  return clip(0, y - size * 1.05, 1920, size * 1.4, tx(x, y + (1 - p) * size * 1.3, s, size, o));
}
// ワイヤー: pull があればその点で引っ張られ、なければ tau 秒前に弾かれた弦として揺れる
function wire(x1, x2, y, o = {}) {
  const c = o.c || SIG, w = o.w || 9;
  let d = `M${x1} ${y}`;
  if (o.pull && o.pull.d > .5) d += `L${o.pull.x} ${y + o.pull.d}L${x2} ${y}`;
  else {
    const tau = o.tau ?? 9, A = tau >= 0 && tau < 3 ? (o.amp ?? 26) * Math.exp(-3.2 * tau) * Math.cos(2 * Math.PI * 11 * tau) : 0;
    for (let i = 1; i <= 48; i++) { const u = i / 48; d += `L${lerp(x1, x2, u).toFixed(1)} ${(y + A * Math.sin(Math.PI * u)).toFixed(1)}`; }
  }
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
}

// ---- ロゴ（docs/branding/logo.svg と同じ形） ----
const LETTERS = [
  '<path d="M20 62V165A25 25 0 0 0 45 190H60M0 110H60"/>',
  '<path d="M92 200V100M92 150A40 40 0 0 1 132 110H142"/>',
  null,
  '<path d="M214 248V100"/><circle cx="254" cy="150" r="40"/>',
  '<path d="M328 100V154A28 36 0 0 0 384 154V112M384 154A28 36 0 0 0 440 154V100"/>',
  null,
  '<path d="M524 200V100M524 150A40 40 0 0 1 564 110H574"/>',
  '<path d="M596 153H666M676 153H666V150A40 40 0 1 0 654.3 178.3"/>',
];
// 支柱（i の縦棒）→ 点 → ワイヤー → 残りの文字、の順に組み上がる
function logo(t, at, x, y, s, ink) {
  let c = '';
  for (const px of [172, 482]) {
    c += `<path d="M${px} 200V${200 - 100 * k(t, at, .4)}" stroke="${ink}" stroke-width="20" fill="none"/>`;
    if (t > at + .3) c += circ(px, 62, 14 * k(t, at + .3, .35, back), ink);
  }
  const p = k(t, at + .6, .4, inout);
  if (p > 0) c = wire(172, 172 + 310 * p, 62, { w: 7, tau: t - at - 1, amp: 16 }) + c;
  LETTERS.forEach((l, i) => {
    if (!l) return;
    const q = k(t, at + 1 + Math.abs(i - 3.5) * .07, .5);
    if (q > 0) c += `<g fill="none" stroke="${ink}" stroke-width="20" transform="translate(0 ${(1 - q) * 40})" opacity="${q}">${l}</g>`;
  });
  return g(`translate(${x} ${y}) scale(${s})`, c);
}

// ---- ミニゲーム（1920x1080 の座標で描く） ----
const GROUND = 800;
function hero(x, y, sq = 0) {
  return g(`translate(${x} ${y}) scale(${1 + sq} ${1 - sq})`,
    rect(-55, -110, 110, 110, YEL, 'rx="22"') + rect(4, -78, 12, 28, INK, 'rx="6"') + rect(32, -78, 12, 28, INK, 'rx="6"'));
}
function world(scroll) {
  let c = rect(0, 0, 1920, 1080, '#C9DFE0');
  for (let i = -1; i < 7; i++) {
    const x = i * 420 - ((scroll * .3) % 420);
    c += `<path d="M${x} ${GROUND}L${x + 210} ${560 + ((i + 9) % 2) * 60}L${x + 420} ${GROUND}Z" fill="#AFCDCB"/>`;
  }
  c += rect(0, GROUND, 1920, 280, '#2E5A50');
  for (let i = -1; i < 14; i++) c += rect(i * 160 - (scroll % 160), GROUND, 80, 22, '#4C8272');
  return c;
}
const hop = lt => { const u = (lt % 1) / .6; return u < 1 ? 4 * u * (1 - u) * 120 : 0; };
const hud = (y, score, bad) => tx(80, y, 'SCORE', 44, { fill: INK }) + tx(268, y, score, 64, { fill: bad ? SIG : INK });

// 地面をすり抜けて落ちる
function gFall(lt, tf, hy = 120) {
  const s = Math.min(lt, tf), f = Math.max(0, lt - tf);
  return world(s * 420) + hero(620, GROUND - hop(s) * (f ? 0 : 1) + f * f * 900) + hud(hy, 120);
}
// トゲに当たってスコアが負になる
function gScore(lt, th, hy = 120) {
  const s = Math.min(lt, th), hit = lt >= th, sx = 675 + (th - s) * 420, e = lt - th;
  const pop = hit ? 1 + .5 * Math.exp(-6 * e) : 1;
  return world(s * 420)
    + `<path d="M${sx} ${GROUND}l40 -90l40 90l40 -90l40 90Z" fill="${INK}"/>`
    + hero(620 - (hit ? 70 * k(lt, th, .4) : 0), GROUND, hit ? .18 * Math.exp(-5 * e) : 0)
    + tx(80, hy, 'SCORE', 44) + g(`translate(268 ${hy}) scale(${pop})`, tx(0, 0, hit ? '-10' : '40', 64, { fill: hit ? SIG : INK }));
}
// タイトル画面に一瞬プレイヤーが映る
function gTitle(lt, tv, dur = .22) {
  const on = (lt >= tv && lt < tv + dur) || (lt >= tv + dur + .12 && lt < tv + dur + .24);
  return world(0) + tx(960, 480, 'BLOCK RUN', 170, { a: 'middle' })
    + (Math.floor(lt * 2) % 2 ? '' : tx(960, 610, 'PRESS START', 52, { a: 'middle', w: 700 }))
    + (on ? hero(1480, GROUND) : '');
}
// ゲーム画面を横長の窓に切り出す
const panel = (c, y0 = 170) => clip(90, 70, 1740, 620, g(`translate(90 70) scale(.90625) translate(0 ${-y0})`, c), 24);

// ---- 場面 ----
const S = [];
const scene = (a, b, f) => S.push([a, b, f]);

scene(0, 6, t => gFall(t + .2, 3.2)
  + (t < 3 ? head(t, .4, 80, 340, 'いつものテストプレイ。', 120) : '')
  + head(t, 4.2, 80, 340, '……いま、落ちた？', 150));

const missed = [
  [6, 8.6, 'なかなか再現しないバグ', lt => gFall(lt, 1, 270)],
  [8.6, 11.2, '直したはずの不具合', lt => gScore(lt + .2, 1.2, 270)],
  [11.2, 14, '気のせいかもしれない違和感', lt => gTitle(lt, 1)],
];
missed.forEach(([a, b, s, f], i) => scene(a, b, t => rect(0, 0, 1920, 1080, BG)
  + panel(f(t - a), i == 2 ? 240 : 170) + head(t, a + .1, 90, 880, s, 128)));

scene(14, 18, t => {
  const lt = t - 14;
  let c = rect(0, 0, 1920, 1080, BG);
  [gFall(lt, 1.2), gScore(lt, 2), gTitle(lt, 2.8)].forEach((x, i) => {
    c += clip(90 + i * 590, 560, 560, 315, g(`translate(${90 + i * 590} 560) scale(${560 / 1920})`, x), 16);
  });
  return c + head(t, 14.1, 90, 260, '見ていない時にも、それは起きる。', 112)
    + head(t, 15.2, 90, 400, 'ずっと画面を見張っているわけにはいかない。', 56, { w: 400 });
});

scene(18, 26, t => {
  // 60fps × 4 秒 = 240 フレーム、3 条件で 720 回
  const n = Math.floor(clamp((t - 20) / 4) * 240);
  let c = rect(0, 0, 1920, 1080, BG) + head(t, 18.1, 90, 210, 'Update() に条件を書き足す？', 112);
  ['落下していない？', 'スコアは負じゃない？', 'タイトルに映ってない？'].forEach((s, r) => {
    const y = 330 + r * 145;
    if (t > 19.2 + r * .15) c += tx(90, y, s, 40, { op: k(t, 19.2 + r * .15) });
    let d = '';
    for (let i = 0; i < n; i++) d += `M${90 + (i >> 1) * 14.5} ${y + 22 + (i & 1) * 28}h10v22h-10z`;
    c += `<path d="${d}" fill="${INK}"/>`;
  });
  if (t > 20) c += tx(90, 1000, `確認 ${n * 3} 回`, 72) + tx(560, 1000, '3 条件 × 60fps × 4 秒', 40, { w: 400 });
  return c + head(t, 22.4, 90, 870, '関係ない場面でも、毎フレーム全部を確かめ続ける。', 72);
});

scene(26, 32, t => {
  let c = rect(0, 0, 1920, 1080, BG);
  if (t < 28.4) return c + head(t, 26.2, 90, 500, '起きてほしくないことに、', 144) + head(t, 27.1, 90, 700, 'ワイヤーを張る。', 144);
  return c + logo(t, 28.4, 278, 190, 2, INK) + head(t, 30.1, 960, 850, 'Unity のための、異常を知らせるパッケージ', 60, { a: 'middle' });
});

// 仕組み: リポジトリの EventTripwire のサンプルを短くしたもの
const CODE = [
  [0, 'sealed class ScoreNeverNegative : EventTripwire<int>'],
  [0, '{'],
  [1, '    public override string Id => "score.negative";'],
  [1, '    public override TripwireKind Kind => TripwireKind.RegressionWatch;'],
  [1, '    public override string Description => "スコアが負になっている";'],
  [0, ''],
  [2, '    protected override void Subscribe(Action<int> h) => _score.Changed += h;'],
  [2, '    protected override void Unsubscribe(Action<int> h) => _score.Changed -= h;'],
  [0, ''],
  [3, '    protected override void OnNext(int value) => Set(value < 0, $"score={value}");'],
  [0, '}'],
];
scene(32, 44, t => {
  const step = t < 34.4 ? 0 : t < 37.4 ? 1 : t < 40.4 ? 2 : 3;
  let c = rect(0, 0, 1920, 1080, INK) + head(t, 32.1, 90, 170, '見張りたい異常ごとに、クラスを 1 つ。', 88, { fill: BG });
  CODE.forEach(([gr, s], i) => {
    const on = step == 0 || gr == step, y = 290 + i * 52;
    const hl = esc(s).replace(/(\$?"[^"]*")/g, `<tspan fill="${on ? YEL : ''}">$1</tspan>`).replace('value &lt; 0', `<tspan fill="${on ? SIG : ''}">value &lt; 0</tspan>`);
    c += tx(90, y, on ? hl : esc(s), 36, { m: 1, raw: 1, fill: BG, op: k(t, 32.6 + i * .06, .3) * (on ? 1 : .32) });
  });
  c += tx(1830, 830, '※ フィールドとコンストラクタは省略', 28, { a: 'end', fill: BG, w: 400, op: .7 * k(t, 33.4) });
  const note = ['', '何が異常なのかを、言葉で残す', '値の変化を知らせるイベントにつなぐ', '異常の条件を書く。これで完成'][step];
  if (step) c += head(t, 34.4 + (step - 1) * 3, 90, 985, note, 84, { fill: BG });
  return c;
});

// デモ: スコア 0 の高さにワイヤーが張ってある
const PUSH = [[45.4, 30], [46.6, 50], [47.8, 20], [49.4, -10], [50.9, -25], [52.4, 20]];
const TRIP = 49.4, CLEAR = 52.4;
const logLine = (ev, id, desc, kind, fr, msg) => `[Tripwire:${ev}] [${id}] ${desc} (kind=${kind}, frame=${fr}) — ${msg}`;
scene(44, 54, t => {
  const tripped = t >= TRIP && t < CLEAR, Y0 = 520, yOf = v => Y0 - 30 - v * 4.6;
  let i = -1; while (i + 1 < PUSH.length && t >= PUSH[i + 1][0]) i++;
  const xs = j => 330 + j * 252;
  let c = rect(0, 0, 1920, 1080, tripped ? SIG : BG), y = null, x = 0, v = 0;
  // 届くまでの .35 秒で次の値へ動く
  if (t > 45) {
    const j = clamp(PUSH.findIndex(p => t < p[0]), -1, 9), n = j < 0 ? PUSH.length - 1 : j;
    const [pt, pv] = PUSH[n], p = clamp((t - pt + .35) / .35);
    const from = n ? [xs(n - 1), PUSH[n - 1][1]] : [xs(0) - 200, 30], e = inout(p);
    x = lerp(from[0], xs(n), e); v = lerp(from[1], pv, e); y = yOf(v) - Math.sin(Math.PI * e) * 40;
  }
  const c1 = tripped ? BG : SIG, d = y == null ? 0 : Math.max(0, y + 30 - Y0);
  // 支柱とワイヤー
  c += rect(147, Y0 + 40, 26, 160, INK) + rect(1747, Y0 + 40, 26, 160, INK);
  c += wire(160, 160 + 1600 * k(t, 44.3, .5, inout), Y0, { c: c1, w: 10, pull: { x, d }, tau: t > CLEAR - .3 ? t - (CLEAR - .3) : t - 44.8 });
  c += circ(160, Y0, 22, INK) + (t > 44.8 ? circ(1760, Y0, 22, INK) : '');
  c += tx(200, Y0 + 60, 'score = 0', 34, { m: 1 });
  PUSH.slice(0, i + 1).forEach((p, j) => { if (j < i) c += circ(xs(j), yOf(p[1]), 9, INK); });
  if (y != null) c += circ(x, y, 30, INK) + (i >= 0 && v === PUSH[i][1] ? (v < 0 ? tx(x, y - 52, PUSH[i][1], 64, { a: 'middle' }) : tx(x + 48, y + 20, PUSH[i][1], 64)) : '');
  const h = t < TRIP ? [44.2, '値が変わった時だけ、条件を見る。'] : t < 50.9 ? [TRIP, '越えた瞬間に、知らせる。'] : t < CLEAR ? [50.9, '異常が続いても、同じ記録は増えない。'] : [CLEAR, '正常に戻ったことも、残る。'];
  c += head(t, h[0], 90, 170, h[1], 92);
  // ログ
  c += rect(0, 790, 1920, 290, INK) + tx(90, 860, 'wire.OnTripwireActivated += r => Debug.Log(r);', 32, { m: 1, fill: BG, op: .7 });
  const L = (at, ...a) => t >= at ? tx(90 - 30 * (1 - k(t, at, .3)), a[0], logLine(...a.slice(1)), 32, { m: 1, fill: a[1] == 'Tripped' ? '#FF8A66' : BG }) : '';
  return c + L(TRIP, 935, 'Tripped', 'score.negative', 'スコアが負になっている', 'RegressionWatch', 2964, 'score=-10')
    + L(CLEAR, 1005, 'Cleared', 'score.negative', 'スコアが負になっている', 'RegressionWatch', 3144, 'score=20');
});

// フェーズごとの Arm / Disarm
scene(54, 62, t => {
  const X = [640, 1000, 1540, 1830], T0 = 55.6, T1 = 60.4, ph = lerp(X[0], X[3], clamp((t - T0) / (T1 - T0))), tOf = x => T0 + (x - X[0]) / (X[3] - X[0]) * (T1 - T0);
  let c = rect(0, 0, 1920, 1080, BG) + head(t, 54.1, 90, 210, '関係のある場面だけ、張っておく。', 112);
  ['タイトル', 'プレイ', '結果'].forEach((s, i) => {
    const on = ph >= X[i] && ph < X[i + 1] && t > T0;
    c += rect(X[i] + 3, 310, X[i + 1] - X[i] - 6, 76, on ? INK : '#C8D2CC') + tx(X[i] + 26, 363, s, 40, { fill: on ? BG : INK });
  });
  [['タイトルに映り込み', 0, [.3, .75]], ['ワールド外へ落下', 1, [.15, .3, .5, .66, .85]], ['スコアが負', 1, [.22, .58, .8]]].forEach(([s, p, pushes], r) => {
    const y = 510 + r * 135, a = X[p] + 30, b = X[p + 1] - 30, on = tOf(X[p]), off = tOf(X[p + 1]);
    c += tx(90, y + 14, s, 46);
    const armed = t >= on && t < off, col = armed ? INK : '#B3C0B9';
    c += rect(a - 9, y + 26, 18, 44, col) + rect(b - 9, y + 26, 18, 44, col);
    const last = pushes.map(q => tOf(lerp(a, b, q))).filter(q => q <= t).pop() ?? on;
    if (armed) c += wire(a, lerp(a, b, k(t, on, .3, inout)), y, { tau: t - Math.max(last, on + .25), amp: 12 });
    pushes.forEach(q => { const x = lerp(a, b, q); if (armed && t >= tOf(x)) c += circ(x, y - 34, 11 * k(t, tOf(x), .25, back), INK); });
    c += circ(a, y, 14, col) + circ(b, y, 14, col);
  });
  if (t > T0 && t < T1 + .4) c += rect(ph - 3, 300, 6, 580, INK);
  return c + head(t, 57.2, 90, 985, 'Arm() で張り、Disarm() で外す。毎フレームの巡回はなし。', 60);
});

scene(62, 64, t => rect(0, 0, 1920, 1080, BG) + head(t, 62.1, 90, 610, 'こんな時に、張ってください。', 128));

const caught = [
  [64, 'なかなか再現しないバグの、待ち伏せに。', 'KnownIssue', lt => gFall(lt, 1, 270), 170, 1.55, 652,
    ['player.fell', 'プレイヤーがワールド外に落下している', 1482, 'y=-10.4']],
  [68, '直したはずの不具合の、再発検知に。', 'RegressionWatch', lt => gScore(lt, 1.4, 270), 170, 1.4, 380,
    ['score.negative', 'スコアが負になっている', 5210, 'score=-10']],
  [72, '気のせいかもしれない違和感の、確認に。', 'Unconfirmed', lt => gTitle(lt, 1.4), 240, 1.4, 1431,
    ['title.player-visible', 'タイトル画面にプレイヤーが表示されている', 96, 'visible=true']],
];
caught.forEach(([a, s, kind, f, y0, tt, px, rec]) => scene(a, a + 4, t => {
  const lt = t - a, on = lt >= tt, e = lt - tt;
  let c = rect(0, 0, 1920, 1080, on ? SIG : BG) + panel(f(lt), y0);
  const d = on ? 58 * k(lt, tt, .12) * (1 - k(lt, tt + .25, .12)) : 0;
  c += rect(80, 762, 20, 50, INK) + rect(1820, 762, 20, 50, INK)
    + wire(90, 1830, 735, { c: on ? BG : SIG, w: 10, pull: { x: px, d }, tau: on ? e - .37 : lt, amp: on ? 24 : 8 })
    + circ(90, 735, 18, INK) + circ(1830, 735, 18, INK);
  c += head(t, a + .1, 130, 890, s, 82);
  if (on) c += logLine('Tripped', rec[0], rec[1], kind, rec[2], rec[3]).split(/ (?=\(kind)/)
    .map((l, i) => tx(130, 972 + i * 54, l, 40, { m: 1, op: k(lt, tt + i * .06, .25) })).join('');
  return c;
}));

scene(76, 84, t => {
  const c = rect(0, 0, 1920, 1080, INK);
  if (t < 78.2) return c + head(t, 76.1, 90, 610, '見張りは、ワイヤーに任せて。', 128, { fill: BG });
  return c + logo(t, 78.2, 278, 150, 2, BG)
    + head(t, 79.8, 960, 810, 'github.com/Cj-bc/tripwire', 68, { a: 'middle', fill: BG })
    + head(t, 80.2, 960, 910, 'Unity パッケージ ／ R3 拡張あり ／ v0.0.1 開発中', 42, { a: 'middle', fill: BG, w: 400 });
});

function frame(t) {
  clipId = 0;
  const s = S.find(([a, b]) => t >= a && t < b) || S[S.length - 1];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1920 1080">${s[2](t)}</svg>`;
}

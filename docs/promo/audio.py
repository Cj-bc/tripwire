"""動画の音（劇伴と効果音）を合成して WAV に書き出す。使い方: python3 audio.py out.wav

場面の長さは timeline.js から読む。音は scenes.js の動きに、場面の先頭からの秒数で合わせてある。
"""
import json, pathlib, re, sys, wave
import numpy as np

SR = 48000
src = pathlib.Path(__file__).with_name('timeline.js').read_text(encoding='utf-8')
CUTS = json.loads(re.search(r'=\s*(\[.*\]);', src, re.S).group(1))
AT, LEN, a = {}, {}, 0.0
for name, d in CUTS:
    AT[name], LEN[name] = a, d
    a += d
DUR = a
rng = np.random.default_rng(7)
mix = np.zeros((int(SR * (DUR + 6)), 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda dur: np.arange(int(dur * SR)) / SR


def add(t, x, vol=1.0, pan=0.0):
    i = int(max(0, t) * SR)
    x = x[:len(mix) - i]
    mix[i:i + len(x)] += x[:, None] * vol * np.array([np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)])


# ---- 楽器 ----
_cache = {}
def pluck(m, dur=1.5, damp=0.996, bright=0.5):
    """張った弦（Karplus-Strong 法）。ワイヤーとヤツの足音はこれ。"""
    key = (m, dur, damp, bright)
    if key not in _cache:
        n = int(SR / hz(m)); buf = rng.uniform(-1, 1, n)
        for _ in range(int((1 - bright) * 8)): buf = (buf + np.roll(buf, 1)) / 2
        buf /= np.abs(buf).max(); rows = []
        for _ in range(int(dur * SR / n) + 1):
            rows.append(buf); buf = damp * (0.5 * buf + 0.5 * np.roll(buf, 1))
        x = np.concatenate(rows)[:int(dur * SR)]
        _cache[key] = x * np.minimum(1, np.linspace(1, 0, len(x)) * 6)
    return _cache[key]


soft = lambda p: np.tanh(2.2 * np.sin(p)) * 0.7
def tone(m, dur, shape=np.sin, decay=6.0, a=0.005):
    t = T(dur)
    return shape(2 * np.pi * hz(m) * t) * np.minimum(1, t / a) * np.exp(-decay * t) * np.minimum(1, (dur - t) / 0.02)
def bell(m, dur=1.2):
    t = T(dur)
    return (np.sin(2 * np.pi * hz(m) * t) + .4 * np.sin(2 * np.pi * hz(m) * 3 * t) * np.exp(-9 * t)) * np.exp(-4 * t) * np.minimum(1, t / .003)
def clar(m, dur):
    """ヤツの旋律。くぐもった木管ふう"""
    t = T(dur); f = 2 * np.pi * hz(m) * t + .05 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t * 4)
    return (np.sin(f) + .38 * np.sin(3 * f) + .14 * np.sin(5 * f)) * np.minimum(1, t / .025) * np.minimum(1, (dur - t) / .05) * .6
def pad(ms, dur, at=.5):
    t = T(dur)
    return sum(np.sin(2 * np.pi * hz(m) * t) + .5 * np.sin(2 * np.pi * hz(m) * 1.004 * t) for m in ms) / len(ms) * np.clip(t / at, 0, 1) * np.clip((dur - t) / at, 0, 1)
def sweep(f0, f1, dur, decay=3.0):
    t = T(dur); f = f0 * (f1 / f0) ** (t / dur)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-decay * t) * np.minimum(1, t / .008) * np.minimum(1, (dur - t) / .03)
def noise(dur, decay, smooth=1):
    x = rng.uniform(-1, 1, int(dur * SR) + smooth)
    x = np.convolve(x, np.ones(smooth) / smooth, 'valid')[:int(dur * SR)] if smooth > 1 else np.diff(x, append=0)[:int(dur * SR)]
    return x * np.exp(-decay * T(dur))
def kick(f=48, d=13):
    t = T(.3)
    return np.sin(2 * np.pi * (f * t + 7 * (1 - np.exp(-28 * t)))) * np.exp(-d * t)


# ---- 効果音 ----
def key(t): add(t, noise(.03, 160), .16, rng.uniform(-.2, .3)); add(t, tone(50 + rng.integers(0, 5), .05, decay=70), .14)
def typing(t0, t1):
    t = t0
    while t < t1: key(t); t += rng.uniform(.07, .16)
def ding(t, v=.3): add(t, bell(84), v, .2); add(t + .11, bell(79), v, .2)
def alert(t): add(t, tone(64, .14, soft, 4), .22); add(t + .13, tone(76, .3, soft, 7), .24)
def fixed(t): [add(t + i * .07, bell(m, .7), .2) for i, m in enumerate((72, 76, 79, 84))]
def grumble(t): [add(t + i * .11, sweep(210 - i * 14, 130, .1, 4), .3, .5) for i in range(5)]
def glitch(t, d): [add(t + i * .06, tone(int(rng.integers(45, 90)), .05, lambda p: np.sign(np.sin(p)), 5), .07, rng.uniform(-.6, .6)) for i in range(int(d / .06))]
def giggle(t, n=8, v=.26, pan=0.0):
    for i in range(n):
        m = 1 + .22 * np.sin(i * 1.9) - .02 * i
        add(t + i * .115, sweep(620 * m, 430 * m, .09, 6), v * (1 - .04 * i), pan); add(t + i * .115, noise(.05, 60, 3), v * .25, pan)
def ratchet(t, n, dt=.05, v=.2): [add(t + i * dt, noise(.02, 220), v) or add(t + i * dt, tone(88 + i % 2 * 3, .03, decay=110), v * .5) for i in range(n)]
def wood(t, v=.6): add(t, kick(95, 22), v); add(t, noise(.06, 70, 4), v * .8)
def metal(t, v=.4): add(t, kick(70, 12), v); [add(t, tone(m, .8, decay=8), v * .18) for m in (67.3, 74.1, 81.6, 88.4)]
def whoosh(t, d=.6, v=.4):
    x = noise(d, 0, 12); add(t, x * np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2, v)
def fallsfx(t, d=.8): add(t, sweep(1150, 170, d, .8), .26); add(t - .08, wood_x, .5)
wood_x = kick(95, 20)
def gasp(t): add(t, sweep(420, 900, .16, 1), .2); add(t + .1, tone(83, .25, soft, 9), .12)
def step(t, i, v=.34): add(t, pluck([45, 52, 44, 51][i % 4], .35, .985, .35), v, (-1) ** i * .15)
def iris_out(t): add(t - .35, sweep(700, 180, .35, 1), .07)
def crickets(t0, t1, v=.018):
    t = t0
    while t < t1: [add(t + i * .045, tone(103, .035, decay=20), v, .6) for i in range(4)]; t += .62
def birds(t): [add(t + d, sweep(2300 + q, 3100 + q, .08, 4), .05, -.5) for d, q in ((0, 0), (.13, 300), (.26, 0), (.6, 500), (.72, 200))]
def snore(t0, t1):
    t = t0
    while t < t1 - .8:
        for d, up in ((0, 1), (.9, 0)):
            x = noise(.7, 0, 40 if up else 90); add(t + d, x * np.sin(np.pi * np.linspace(0, 1, len(x))), .5 if up else .4, -.4)
        t += 2.2
def bubble(t): add(t, sweep(300, 900, .09, 2), .2)
def flap(t): add(t, sweep(900, 260, .25, 3), .14); wood(t, .35)


# ---- 音楽 ----
def day(t0, t1, v=1.0, bpm=126, tr=0, minor=False):
    """開発者のテーマ。軽い 8bit ふう"""
    e = 30 / bpm; mel = [72, 0, 76, 79, 0, 76, 81, 79, 77, 0, 74, 77, 0, 74, 79, 0]
    bass = [48, 48, 53, 55]; t, n = t0, 0
    while t < t1 - .05:
        m = mel[n % 16]
        if minor and m in (76, 81): m -= 1
        if m: add(t, tone(m + tr, e * .9, soft, 9), .10 * v, .2)
        if n % 2 == 0: add(t, pluck(bass[(n // 8) % 4] + tr - 12 * 0, .4, .99, .4), .3 * v, -.1)
        if n % 4 == 2: add(t, noise(.04, 90), .05 * v, .3)
        if n % 4 == 0: add(t, kick(), .26 * v)
        t += e; n += 1


SNEAK = [57, 0, 60, 59, 0, 63, 62, 0, 57, 0, 60, 59, 56, 0, 0, 0]
def sneak(t0, t1, v=1.0, e=.24, tr=0, mel=True):
    """ヤツのテーマ。つま先歩きのピチカート + くぐもった旋律"""
    t, n = t0, 0
    while t < t1 - .05:
        if n % 2 == 0: add(t, pluck([45, 52, 44, 52, 43, 50, 44, 52][(n // 2) % 8] + tr, .45, .987, .4), .4 * v, .15 * (-1) ** (n // 2))
        m = SNEAK[n % 16]
        if m and mel: add(t, clar(m + tr, e * 1.05), .16 * v, .1)
        if n % 8 == 6: add(t, noise(.03, 140), .06 * v, .4)
        t += e; n += 1


A = AT
# 1. 開発の日々
day(0, A['clear'] + 1.7); birds(.6)
typing(.2, 4.4); [add(.5 + i * .5, bell(72 + [0, 2, 4, 7, 9, 12][i], .4), .13) for i in range(6)]
b = A['bug1']; glitch(b + .4, .3); alert(b + .5); typing(b + 1.1, b + 2.4); fixed(b + 2.4); grumble(b + 3.1)
b = A['bug2']; glitch(b + .4, 1.4); alert(b + .5); typing(b + .9, b + 1.9); fixed(b + 1.9); grumble(b + 2.6)
b = A['clear']; [add(b + .3 + i * .45, sweep(300, 620, .14, 3), .16) for i in range(3)]
for i, m in enumerate((72, 72, 72, 76, 79, 84)): add(b + 1.7 + [0, .12, .24, .36, .5, .68][i], tone(m, .7 if i == 5 else .2, soft, 4), .18); add(b + 1.7 + [0, .12, .24, .36, .5, .68][i], tone(m - 8, .7 if i == 5 else .2, soft, 4), .1)
[add(b + 1.7 + i * .09, noise(.12, 30), .06, rng.uniform(-.8, .8)) for i in range(9)]
b = A['release']; wood(b + .7, .5); whoosh(b + .9, 1.6, 1.0); add(b + 1, sweep(260, 1300, 1.5, .3), .1)
[add(b + 2.6 + i * .09, bell(m, 1), .11, .4) for i, m in enumerate((84, 88, 91, 96))]
for i, (m, c) in enumerate(((76, (48, 55, 64)), (74, (43, 50, 59)), (72, (41, 48, 57)))): add(b + 1.2 + i * .9, pluck(m, 1.6, .998, .5), .24); add(b + 1.2 + i * .9, pad(c, 1.5), .1)
b = A['sleep']; crickets(b, A['prank1']); snore(b + .3, b + 4.4)
[add(b + .2 + i * .42, bell(m, 1.6), .1) for i, m in enumerate((79, 76, 72, 67, 72, 64))]
add(b + 2.6, clar(45, .5), .3); add(b + 3.1, clar(44, .9), .34)

# 2. ヤツ
b = A['night']; sneak(b, b + 3.05); [step(b + i * .24, i) for i in range(12) if not 1.5 < i * .24 < 2.1]
add(b + 1.5, sweep(260, 640, .5, 1), .14); wood(b + 2.1, .25)
add(b + 3.1, clar(68, .3), .16); add(b + 3.6, clar(63, .3), .16); giggle(b + 4, 5); add(b + 4.5, sweep(300, 760, .4, 1), .14); flap(b + 5.0); whoosh(b + 5.1, .5, .5)
def prank_music(n, intro, laugh, e, tr):
    b, D = A[f'prank{n}'], LEN[f'prank{n}']; P = lambda q: b + intro + (D - intro) * q
    sneak(b if n > 1 else P(0), P(.55), .85, e, tr); ratchet(P(.04), int((D - intro) * .3 / .05)); ratchet(P(.36), int((D - intro) * .14 / .05))
    for i in range(n - 1): flap(P(.3 + i * .05))
    add(P(.55), tone(93, .5, decay=9), .2); add(P(.56), sweep(900, 300, .15, 3), .1)
    giggle(P(.58), laugh); [step(P(.8) + i * .13, i, .24) for i in range(int((D - intro) * .16 / .13))]
add(A['prank1'] + .5, clar(45, .4), .25); add(A['prank1'] + 1.05, clar(46, .5), .25)
prank_music(1, 1.6, 11, .24, 0); prank_music(2, 0, 6, .2, 1); prank_music(3, 0, 5, .16, 2); prank_music(4, 0, 3, .13, 3)
def fall_music(n, tr=0):
    b, D = A[f'fall{n}'], LEN[f'fall{n}']; day(b, b + D * .42, .8, 126 + 14 * n * (n < 5), tr); fallsfx(b + D * .42 + .1, min(.9, D * .5))
b = A['play']; day(b, b + 1.8, .9); fall_music(1); gasp(A['shock1'] + .1)

# 3. 原因がわからない
b = A['report']; birds(b + .1); day(b, b + 1.2, .5, 104); bubble(b + 1.15); ding(b + 1.2, .4); gasp(b + 1.45); add(b + 1.5, pad((45, 51, 57), 2.4), .24); add(b + 1.5, pluck(33, 2, .998, .4), .5)
b = A['norepro']
for u in (0, 1.5, 3.0): [add(b + u + i * .1, tone(m, .1, soft, 9), .1) for i, m in enumerate((72, 76, 79, 84, 79, 84)) if u + i * .1 < 3.9]
[(add(b + q, sweep(330, 520, .22, 2), .16), bubble(b + q)) for q in (1.5, 2.8)]
add(b, pad((45, 52, 56), 4), .12)
b = A['code']; typing(b, b + 2.6); add(b, pad((44, 50, 57), 4.6), .18)
[(bubble(b + q), add(b + q, clar(m, .3), .16)) for q, m in ((1, 57), (1.6, 60), (2.2, 59), (2.8, 63), (3.2, 62))]
[add(b + i * .5, pluck(33 + i % 2, .5, .99, .3), .3) for i in range(9)]
def patch_sfx(n):
    b, D = A[f'patch{n}'], LEN[f'patch{n}']; whoosh(b, D * .3, .4); wood(b + D * .3, .4)
    # 板を叩く瞬間: hit = |sin| が 0 になるところ
    [(wood(b + D * (.38 + j * .5 / 3), .6), add(b + D * (.38 + j * .5 / 3), tone(76 + 2 * j, .15, decay=25), .16)) for j in (1, 2, 3)]
patch_sfx(1); b = A['relief']; x = noise(.9, 1.5, 25); add(b + .5, x * np.minimum(1, T(.9) / .15), .5); [add(b + .1 + i * .16, bell(m, .8), .12) for i, m in enumerate((67, 72, 76))]
for n in (2, 3, 4): fall_music(n, n - 1); patch_sfx(n)
for n in (1, 2, 3):
    b, D = A[f'tired{n}'], LEN[f'tired{n}']
    [(bubble(b + .1 + i * .18), ding(b + .15 + i * .18, .3)) for i in range(n)]
    add(b, pad((44 + n, 50 + n, 57 + n), D, .08), .22); add(b, pluck(32 + n, D, .998, .5), .5)

# 4. ワイヤーを張る
b = A['slump']; wood(b + .15, .6); x = noise(1.2, 1, 40); add(b + .5, x * np.minimum(1, T(1.2) / .3), .6); add(b, pad((40, 47, 55), 2.4), .16)
add(b + 1.9, sweep(500, 1000, .08, 2), .12); add(b + 2.2, tone(69, .2, soft), .1); add(b + 2.95, pluck(57, 2.4, .998, .8), .5); add(b + 2.95, pluck(64, 2.4, .998, .8), .35, .3)
add(b + 3.4, sweep(300, 600, .2, 2), .16); [add(b + 4.2 + i * .09, bell(m, 1.4), .17, .3) for i, m in enumerate((69, 73, 76, 81, 85))]; add(b + 4.2, pad((45, 52, 57, 61), 1.8), .16)
b = A['set']; NOTE = (57, 61, 64, 69)
for i, s in enumerate((.5, 1.8, 3.1, 4.4)):
    wood(b + s, .3); wood(b + s + .3, .3); add(b + s + .45, noise(.2, 12, 6), .12)
    [add(b + s + .72, pluck(m, 2.2, .998, .85), .42, (i - 1.5) * .35) for m in (NOTE[i], NOTE[i] - 12)]
[add(b + i * .325, pluck((33, 40)[i % 2], .5, .99, .3), .3) for i in range(19)]
b = A['trip']; crickets(b, b + 10); sneak(b + .7, b + 2.5, .8)
# 掛かった瞬間: 音楽が止まり、弦だけが鳴る。本人は口笛で気づかない
[add(b + 2.6, pluck(m, 2.6, .9985, .95), v, p) for m, v, p in ((40, .6, -.2), (52, .5, .2), (59, .35, 0))]; add(b + 2.6, kick(), .4)
[add(b + 2.75 + i * .8, bell(88, .7), .11, .4) for i in range(8)]
WH = (81, 84, 83, 80, 81)
def whistle(t, v=.12, pan=0.0): [add(t + i * .19, tone(m, .2, decay=2, a=.02), v, pan) for i, m in enumerate(WH)]
whistle(b + 2.95); sneak(b + 3.9, b + 6.2, .8); ratchet(b + 4.8, 8); [flap(b + 5.2 + i * .24) for i in range(4)]; ratchet(b + 5.9, 7)
add(b + 6.3, tone(93, .5, decay=9), .2); giggle(b + 6.7, 8); whistle(b + 7.7); whistle(b + 8.7, .06, .4); [step(b + 7.6 + i * .24, i, .28) for i in range(8)]
fall_music(5); gasp(A['shock2'] + .1)

# 5. 痕跡をたどる
b = A['calm']; bubble(b + .35); ding(b + .4, .35); [add(b + 1.3 + i * .15, pluck(m, 1, .996, .8), .3, (i - 1.5) * .3) for i, m in enumerate(NOTE)]
b = A['inspect']; add(b, pad((45, 52, 57), 4.7), .13); [add(b + i * .5, pluck(45 if i % 4 else 40, .4, .985, .3), .3) for i in range(9)]
for i, s in enumerate((.8, 2.8)):
    add(b + s, pluck(NOTE[i], 1.4, .997, .8), .4); add(b + [1.4, 3.5][i], bell(79, .5), .14); add(b + [1.52, 3.62][i], bell(84, .6), .14)
add(b + 4.8, kick(), .5); [add(b + 4.8, pluck(m, 2.4, .9985, .95), v) for m, v in ((40, .6), (52, .5), (59, .35))]; [add(b + 4.9 + i * .12, tone(m, .5, soft), .16) for i, m in enumerate((76, 83))]
[(step(b + 6.5 + i * .25, i, .4), add(b + 6.5 + i * .25, clar(SN, .2), .13)) for i, SN in enumerate((57, 60, 59, 63, 62, 57, 56))]
add(b + 8.3, pad((41, 48, 57, 64), 1.4), .16)
b = A['aha']; add(b + .1, tone(76, .15, soft), .18); [add(b + .6 + i * .08, bell(m, 1.2), .2) for i, m in enumerate((69, 73, 76, 81))]; add(b + .6, pad((45, 52, 57, 61), 1.4, .1), .18)
b = A['plug']; day(b + .9, b + 5, .9, 126, -3 + 12 * 0); whoosh(b + .3, .6, .7); metal(b + .9, .8)
[(metal(b + 1.3 + i * .35, .35), ratchet(b + 1.33 + i * .35, 4, .04)) for i in range(4)]; wood(b + 3.6, .7); fixed(b + 3.65)

# 6. もう入れない
b = A['bonk']; crickets(b, A['goal']); sneak(b, b + .55, .7); [(add(b + s, kick(60, 9), .8), metal(b + s, .35)) for s in (.6, 1.2, 2)]; [add(b + 2.35 + i * .1, sweep(520 - i * 60, 330, .09, 4), .14) for i in range(4)]
b = A['leave']; add(b, sweep(200, 700, .3, 1), .2); grumble(b + .5); [(wood(b + 1.35 + i * .22, .25), grumble(b + 1.4 + i * .3) if i < 2 else None) for i in range(4)]
add(b + 2.2, clar(60, .22), .2); add(b + 2.45, clar(56, .4), .2); add(b + 2.9, sweep(260, 640, .5, 1), .14); wood(b + 3.5, .22)
whistle(b + 3.55, .13, .3); whistle(b + 4.65, .09, .6); sneak(b + 3.5, b + 5.8, .5, mel=False)
b = A['goal']; day(b, b + 2, 1.1); [add(b + 2 + d, tone(m, .8 if d > .6 else .2, soft, 4), .18) for d, m in ((0, 72), (.12, 72), (.24, 72), (.36, 76), (.5, 79), (.68, 84))]; add(b + 2, pad((48, 55, 64), 1.7, .1), .16)
b = A['sleep2']; crickets(b, b + 4.2); snore(b + .2, b + 4.2); [add(b + .2 + i * .42, bell(m, 1.8), .11) for i, m in enumerate((79, 76, 72, 67, 72, 76))]; whistle(b + 2.6, .035, .7)
b = A['end'] + .3; add(b, kick(), .4); add(b + .3, tone(69, .2, soft), .1)
[add(b + 1, pluck(m, 4.4, .9988, .8), .36, p) for m, p in ((33, 0), (45, 0), (52, -.4), (57, .4), (61, -.2), (64, .2))]; add(b + 1, pad((45, 52, 57, 61), 4.4), .15)
for n in ('sleep', 'night', 'prank1', 'play', 'report', 'prank2', 'slump', 'set', 'trip', 'fall5', 'bonk', 'goal', 'sleep2', 'end'): iris_out(A[n])

# 短い残響と仕上げ
wet = np.zeros_like(mix)
for i, (d, v) in enumerate(((.031, .2), (.047, .16), (.071, .12), (.113, .09), (.173, .06))):
    n = int(d * SR); wet[n:, i % 2] += mix[:-n, 1 - i % 2] * v; wet[n:, 1 - i % 2] += mix[:-n, i % 2] * v * .6
mix = (mix + wet)[:int(SR * DUR)]
mix *= np.minimum(1, np.linspace(DUR / .8, 0, len(mix)))[:, None]
mix = np.tanh(mix / np.percentile(np.abs(mix), 99.9) * .95) * .8
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())

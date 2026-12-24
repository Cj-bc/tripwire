"""動画の音（BGM と効果音）を合成して WAV に書き出す。使い方: python3 audio.py out.wav"""
import sys, wave
import numpy as np

SR, DUR, B = 48000, 84.0, 0.5  # 120 BPM
rng = np.random.default_rng(7)
mix = np.zeros((int(SR * (DUR + 4)), 2))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)


def add(t, x, vol=1.0, pan=0.0):
    i = int(t * SR)
    mix[i:i + len(x)] += x[:, None] * vol * np.array([np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)])


def pluck(m, dur=1.5, damp=0.996, bright=0.5):
    """Karplus-Strong 法。張った弦を弾いた音になる。"""
    n = int(SR / hz(m)); buf = rng.uniform(-1, 1, n)
    for _ in range(int((1 - bright) * 8)):
        buf = (buf + np.roll(buf, 1)) / 2
    buf /= np.abs(buf).max()
    rows = []
    for _ in range(int(dur * SR / n) + 1):
        rows.append(buf); buf = damp * (0.5 * buf + 0.5 * np.roll(buf, 1))
    x = np.concatenate(rows)[:int(dur * SR)]
    return x * np.minimum(1, np.linspace(1, 0, len(x)) * 6)


def tone(m, dur, shape=np.sin, a=0.005, decay=6.0):
    t = np.arange(int(dur * SR)) / SR
    return shape(2 * np.pi * hz(m) * t) * np.minimum(1, t / a) * np.exp(-decay * t) * np.minimum(1, (dur - t) / 0.02)


soft = lambda p: np.tanh(2.2 * np.sin(p)) * 0.7


def pad(ms, dur):
    t = np.arange(int(dur * SR)) / SR
    x = sum(np.sin(2 * np.pi * hz(m) * t) + 0.5 * np.sin(2 * np.pi * hz(m) * 1.004 * t) for m in ms) / len(ms)
    return x * np.clip(t / 0.6, 0, 1) * np.clip((dur - t) / 0.6, 0, 1)


def kick():
    t = np.arange(int(.28 * SR)) / SR
    return np.sin(2 * np.pi * (48 * t + 7 * (1 - np.exp(-28 * t)))) * np.exp(-13 * t)


def noise(dur, decay):
    t = np.arange(int(dur * SR)) / SR
    return np.diff(rng.uniform(-1, 1, len(t) + 1)) * np.exp(-decay * t)


def fall(t):
    u = np.arange(int(.7 * SR)) / SR
    add(t, np.sin(2 * np.pi * np.cumsum(700 * np.exp(-3 * u)) / SR) * np.exp(-3 * u) * np.minimum(1, u / .01), .22)


def trip(t):
    """ワイヤーに掛かった音 + 2 音の知らせ"""
    add(t, kick(), .8); add(t, pluck(40, 2, .997, .95), .55, -.2); add(t, pluck(52, 2, .997, .95), .4, .2)
    for i, m in enumerate((76, 83)):
        add(t + .1 + i * .12, tone(m, .6, soft), .2)


def tune(t0, t1, vol):
    for i, m in enumerate([72, 76, 79, 76, 74, 77, 81, 77] * 8):
        t = t0 + i * B / 2
        if t < t1: add(t, tone(m, .22, soft, decay=12), vol, .3 * (-1) ** i)


# 導入: のんきなゲーム音楽が、落下で途切れる
tune(0, 3.0, .13); fall(3.0)
for a, t in ((6, 7.0), (8.6, 9.6), (11.2, 12.2)):
    add(a, pad((45, 52, 57), 2.6), .16); add(a, pluck(33, 2, .998, .3), .4)
    if a == 6: fall(t)
    elif a == 8.6: add(t, tone(58, .5, soft), .2); add(t + .1, tone(52, .6, soft), .2)
    else: add(t, tone(84, .15, soft), .1); add(t + .34, tone(84, .12, soft), .08)
add(14, pad((41, 48, 53), 4), .18)
fall(15.2); add(16, tone(55, .4, soft), .14); add(16.8, tone(84, .15, soft), .08)
# Update(): 鳴りやまないチェック音
add(18, pad((40, 47, 52), 8), .15)
for i in range(64):
    add(20 + i / 16, tone(88 + (i % 3) * 2, .05, decay=60), .10, (i % 3 - 1) * .6)
    if i % 4 == 0: add(20 + i / 16, noise(.04, 120), .08)
# ワイヤーを張る
add(26.2, pluck(45, 2, .998, .4), .4); add(27.1, pluck(52, 2, .998, .4), .4)
add(28.4, kick(), .5); add(28.7, tone(69, .2, soft), .12)
for m, p in ((45, 0), (52, -.4), (57, .4), (64, 0)): add(29.4, pluck(m, 2.6, .998, .8), .4, p)
# 説明と実演: 弦のリフ
CH = [(45, 57, 60, 64), (41, 57, 60, 65), (48, 55, 60, 64), (43, 55, 59, 62)]


def groove(t0, t1, drums, vol):
    n = 0
    while t0 + n * B / 2 < t1 - .01:
        t = t0 + n * B / 2; c = CH[(n // 8) % 4]
        if n % 8 in (0, 3, 6): add(t, pluck(c[0], .9, .996, .4), .42 * vol)
        add(t, pluck(c[1 + (n * 2 + n // 3) % 3] + 12, .8, .994, .6), .2 * vol, .5 * (-1) ** n)
        if drums:
            if n % 4 == 0: add(t, kick(), .5 * vol)
            if n % 2: add(t, noise(.05, 90), .07 * vol, .2)
        n += 1


groove(32, 44, False, .9)
for t in (34.4, 37.4, 40.4): add(t, tone(81, .3, decay=14), .12)
groove(44, 49.4, True, .75)
for t in (45.4, 46.6, 47.8): add(t, tone(76, .2, decay=20), .16)
trip(49.4); add(50.9, pluck(38, 1.2, .996, .8), .4)
for i, m in enumerate((69, 76)): add(52.4 + i * .1, tone(m, .5), .2)
groove(53, 61.5, True, .85)
for t in (55.6, 57.05): add(t, pluck(64, 1, .996, .9), .3)
add(62.1, pluck(45, 2, .998, .6), .45)
for a, d in ((64, 1.55), (68, 1.4), (72, 1.4)):
    groove(a, a + 1.25, True, .7); trip(a + d); add(a + d, pad((45, 52, 57), 4 - d), .16)
fall(65)
# 締め
add(76.1, pluck(41, 2.4, .998, .5), .45)
add(78.2, kick(), .5); add(78.5, tone(69, .2, soft), .12)
for m, p in ((33, 0), (45, 0), (52, -.4), (57, .4), (61, -.2), (64, .2)): add(79.2, pluck(m, 4.6, .9985, .8), .36, p)
add(79.2, pad((45, 52, 57, 61), 4.6), .16)

# 短い残響
wet = np.zeros_like(mix)
for i, (d, v) in enumerate(((.031, .22), (.047, .18), (.071, .14), (.113, .1), (.173, .07))):
    n = int(d * SR); wet[n:, i % 2] += mix[:-n, 1 - i % 2] * v; wet[n:, 1 - i % 2] += mix[:-n, i % 2] * v * .6
mix = (mix + wet)[:int(SR * DUR)]
mix *= np.minimum(1, np.linspace(DUR / .6, 0, len(mix)))[:, None]
mix = np.tanh(mix / np.percentile(np.abs(mix), 99.9) * .95) * .8
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype('<i2').tobytes())

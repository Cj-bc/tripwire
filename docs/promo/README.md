# 宣伝用の動画

`scenes.js` が時刻から画面を描き、`audio.py` が音を合成する。1920x1080 / 60fps / 84 秒。

```sh
npm install
npx playwright install chromium
npm run render   # tripwire-promo.mp4 ができる
```

`ffmpeg` と、`numpy` の入った `python3` が必要。
`npm install` のあとに `index.html` をブラウザで開くと、音なしで再生できる（`?t=49.8` で静止画）。

フォントは LINE Seed JP と M PLUS 1 Code（どちらも SIL Open Font License）。

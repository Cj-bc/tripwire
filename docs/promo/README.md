# 宣伝用の動画

台詞も字幕もない、約 2 分半の短編アニメ（1920x1080 / 60fps）。文字が出るのはロゴと URL だけ。

バグは「ヤツ」が夜中に忍び込んで仕込んでいる、というお話。開発者は報告を受けて応急処置を繰り返すが、どこから入られたのかがわからない。
そこで怪しい場所すべてに Tripwire を張り、次の朝に掛かった跡のある入口を見つけて、自分でふさぐ。

守りたいこと:

- ヤツは捕まらないし、ワイヤーに掛かったことにも気づかない。Tripwire は跡を残すだけで、原因を突き止めて直すのは開発者。
- 掛かっていないワイヤーにも意味がある（その経路は原因ではないとわかる）。

| ファイル | 中身 |
| --- | --- |
| `timeline.js` | 場面の順番と長さ。絵と音の両方が読む |
| `art.js` | 登場人物と舞台の絵 |
| `scenes.js` | 場面ごとの演技 |
| `audio.py` | 音楽と効果音の合成 |
| `render.mjs` | mp4 の書き出し |

```sh
npm install
npx playwright install chromium
npm run render   # tripwire-promo.mp4 ができる
```

`ffmpeg` と、`numpy` の入った `python3` が必要。
`npm install` のあとに `index.html` をブラウザで開くと、音なしで再生できる（`?t=97` で静止画）。

フォントは LINE Seed JP（SIL Open Font License）。

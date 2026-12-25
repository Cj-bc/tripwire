// index.html を 1 フレームずつ撮り、音と合わせて tripwire-promo.mp4 を作る。
import { spawn, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { chromium } from 'playwright';

const FPS = 60, WORKERS = 4;
const here = path.dirname(fileURLToPath(import.meta.url));
const tmp = mkdtempSync(path.join(tmpdir(), 'tripwire-promo-'));
const out = path.resolve(process.argv[2] ?? path.join(here, 'tripwire-promo.mp4'));
const run = (cmd, args) => { if (spawnSync(cmd, args, { stdio: 'inherit' }).status) throw new Error(`${cmd} failed`); };

const browser = await chromium.launch();
async function open() {
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto(`file://${here}/index.html?render`);
  // フォントは文字ごとの小分けファイルなので、全場面を一度描いて読み込ませておく
  await page.evaluate(async () => {
    for (let t = 0; t < DURATION; t += .5) { draw(t); document.body.offsetHeight; await document.fonts.ready; }
  });
  return page;
}
const total = FPS * await (await open()).evaluate(() => DURATION);

const parts = await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
  const file = path.join(tmp, `${w}.mp4`), page = await open();
  const ff = spawn('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', FPS, '-i', '-',
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-threads', '1', file].map(String),
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((ok, ng) => ff.on('close', c => (c ? ng(new Error('ffmpeg failed')) : ok())));
  for (let f = Math.floor(total * w / WORKERS); f < Math.floor(total * (w + 1) / WORKERS); f++) {
    await page.evaluate(t => draw(t), f / FPS);
    if (!ff.stdin.write(await page.screenshot({ type: 'jpeg', quality: 96 }))) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end();
  await done;
  return file;
}));
await browser.close();

writeFileSync(path.join(tmp, 'list.txt'), parts.map(p => `file '${p}'`).join('\n'));
run('python3', [path.join(here, 'audio.py'), path.join(tmp, 'audio.wav')]);
run('ffmpeg', ['-loglevel', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(tmp, 'list.txt'), '-i', path.join(tmp, 'audio.wav'),
  '-c:v', 'copy', '-af', 'lowpass=f=12000,lowpass=f=12000,alimiter=limit=0.6:level=false', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', out]);
rmSync(tmp, { recursive: true });
console.log(out);

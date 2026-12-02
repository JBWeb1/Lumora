import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const cfg = JSON.parse((await import('node:fs')).readFileSync('scenes.json', 'utf8'));
const [mode, arg] = process.argv.slice(2); // "stills t1,t2,..." or "video"
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
p.on('pageerror', (e) => console.log('ERR', e.message));
await p.goto('file://' + process.cwd() + '/stage-built.html');
await p.evaluate(() => window.ready);
if (mode === 'stills') {
  for (const t of arg.split(',').map(Number)) { await p.evaluate((t) => render(t), t); await p.screenshot({ path: `still-${t}.png` }); }
} else {
  const ff = spawn('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(cfg.fps), '-c:v', 'mjpeg', '-i', '-', '-i', 'soundtrack.wav',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-c:a', 'aac', '-b:a', '192k', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-shortest', 'lumora-promo.mp4'], { stdio: ['pipe', 'inherit', 'inherit'] });
  const frames = cfg.total * cfg.fps;
  for (let f = 0; f < frames; f++) {
    await p.evaluate((t) => render(t), f / cfg.fps);
    const buf = await p.screenshot({ type: 'jpeg', quality: 93 });
    if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once('drain', r));
    if (f % 300 === 0) console.log(`frame ${f}/${frames}`);
  }
  ff.stdin.end();
  await new Promise((r) => ff.on('close', r));
}
await b.close();

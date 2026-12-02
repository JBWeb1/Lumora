// Makes the Google Play store graphics in apps/android/play-store/:
// feature graphic (1024×500), app icon (512×512) and phone screenshots (1080×1920).
//
//   npm start            (in another terminal)
//   node scripts/play-assets.mjs [http://localhost:5173]
//
// Needs Playwright (npm i -D playwright, or set PLAYWRIGHT=/path/to/node_modules/playwright).
import { createRequire } from 'node:module';
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT ?? 'playwright');
const BASE = process.argv[2] ?? 'http://localhost:5173';
const OUT = new URL('../apps/android/play-store/', import.meta.url).pathname;
mkdirSync(`${OUT}screenshots`, { recursive: true });
copyFileSync(new URL('../assets/logo-512.png', import.meta.url), `${OUT}icon-512.png`);

const browser = await chromium.launch();

// Feature graphic
const logo = readFileSync(new URL('../assets/logo-512.png', import.meta.url)).toString('base64');
const fg = await browser.newPage({ viewport: { width: 1024, height: 500 } });
await fg.setContent(`<!doctype html><html><body style="margin:0">
<div style="width:1024px;height:500px;display:flex;align-items:center;gap:48px;padding:0 72px;box-sizing:border-box;
  background:radial-gradient(circle at 80% 20%,#1d6fd6 0,transparent 55%),linear-gradient(135deg,#071226,#0b2a52);font-family:system-ui,sans-serif;color:#fff">
  <img src="data:image/png;base64,${logo}" style="width:220px;height:220px;border-radius:48px;box-shadow:0 20px 60px rgba(0,0,0,.45)">
  <div>
    <div style="font-size:72px;font-weight:800;letter-spacing:-1px">Lumora</div>
    <div style="font-size:38px;font-weight:600;margin-top:8px;line-height:1.2">Understand your data<br><span style="color:#5fd0e6">in seconds</span></div>
    <div style="font-size:22px;opacity:.85;margin-top:18px">Plain-English answers · Charts · Works offline</div>
  </div>
</div></body></html>`);
await fg.screenshot({ path: `${OUT}feature-graphic.png` });
console.log('✓ feature graphic');

// Phone screenshots
const ctx = await browser.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, colorScheme: 'light' });
const p = await ctx.newPage();
const shot = async (name, focus = null) => {
  await p.waitForTimeout(500);
  await p.addStyleTag({ content: '.toast, .toasts { display: none !important; }' });
  await p.evaluate((sel) => {
    const target = sel && document.querySelector(sel);
    if (target) window.scrollTo(0, target.getBoundingClientRect().top + window.scrollY - 70);
    else window.scrollTo(0, 0);
  }, focus);
  await p.screenshot({ path: `${OUT}screenshots/${name}.png` });
  console.log(`✓ ${name}`);
};
await p.goto(BASE);
await p.evaluate(() => { localStorage.clear(); localStorage.setItem('lumora.lang', JSON.stringify('en')); localStorage.setItem('lumora.toured', 'true'); });
await p.goto(BASE);
await p.waitForSelector('.dropzone');
await shot('1-home');
await p.goto(`${BASE}/?sample=coffee`);
await p.waitForSelector('.ask-input');
await p.fill('.ask-input', 'why did revenue drop in September?');
await p.press('.ask-input', 'Enter');
await p.waitForSelector('.analysis-answer');
await shot('2-answer', '.analysis-answer');
await p.click('.tab:has-text("Overview")');
await p.waitForSelector('.health-banner');
await shot('3-overview');
await p.click('.tab:has-text("Chart")');
await p.waitForSelector('svg.chart');
await shot('4-chart');
await p.click('.tab:has-text("Report")');
await p.click('text=✨ Build one from a template');
await p.click('.template-card >> nth=0');
await p.waitForSelector('.dashboard .goal');
await shot('5-dashboard');
await p.evaluate(() => window.lumora.openFormMaker());
await p.click('.card.sample:has-text("Customer feedback")');
await p.click('.tab:has-text("Fill in")');
await shot('6-form');
await browser.close();

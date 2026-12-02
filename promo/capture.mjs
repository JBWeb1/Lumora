import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('/opt/node-tools/node_modules/playwright');
const B = 'http://localhost:5173';
const OUT = new URL('./shots/', import.meta.url).pathname;
const only = process.argv[2];
const browser = await chromium.launch();
const errs = [];
async function page(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2, colorScheme: 'light', locale: 'en-US', acceptDownloads: true, ...opts });
  await ctx.addInitScript(() => { try { localStorage.setItem('lumora.toured', 'true'); if (!localStorage.getItem('lumora.lang')) localStorage.setItem('lumora.lang', '"en"'); } catch {} });
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('dialog', (d) => d.accept());
  return p;
}
const hideToasts = (p) => p.addStyleTag({ content: '.toast{display:none!important}' });
async function shot(p, name, { focus, offset = 90 } = {}) {
  await p.waitForTimeout(700);
  await hideToasts(p);
  await p.evaluate(([sel, off]) => { const t = sel && document.querySelector(sel); window.scrollTo(0, t ? t.getBoundingClientRect().top + scrollY - off : 0); }, [focus, offset]);
  await p.waitForTimeout(250);
  await p.screenshot({ path: `${OUT}${name}.png` });
  console.log('✓', name);
}
const scenes = {
  async home() { const p = await page(); await p.goto(B); await p.waitForSelector('.dropzone'); await shot(p, 'home'); },
  async overview() { const p = await page(); await p.goto(`${B}/?sample=coffee`); await p.waitForSelector('.health-banner'); await shot(p, 'overview'); await shot(p, 'overview-cols', { focus: '.column-card' , offset: 200}); },
  async ask() {
    const p = await page(); await p.goto(`${B}/?sample=coffee`); await p.waitForSelector('.ask-input');
    await p.fill('.ask-input', 'average revenue by weekday'); await p.press('.ask-input', 'Enter'); await p.waitForSelector('.understood');
    await shot(p, 'ask', { focus: '.ask', offset: 80 });
    await p.fill('.ask-input', 'why did revenue drop in September?'); await p.press('.ask-input', 'Enter'); await p.waitForSelector('.analysis-answer');
    await shot(p, 'why', { focus: '.analysis-answer', offset: 260 });
  },
  async analyses() { const p = await page(); await p.goto(`${B}/?sample=coffee`); await p.waitForSelector('.ask-input'); await p.click('.tab:has-text("Analyses")'); await p.waitForSelector('.question-card'); await shot(p, 'analyses');
    await p.click('.question-card:has-text("What if")'); await p.waitForSelector('.analysis-view'); await shot(p, 'whatif', { focus: '.analysis-view', offset: 120 }); },
  async chart() { const p = await page(); await p.goto(`${B}/?sample=coffee`); await p.waitForSelector('.ask-input'); await p.click('.tab:has-text("Chart")'); await p.waitForSelector('svg.chart');
    await p.locator('.chart-controls select').nth(2).selectOption('calendar'); await p.waitForTimeout(400); await shot(p, 'calendar', { focus: '.chart-controls', offset: 120 }); },
  async map() {
    const p = await page(); await p.goto(B); await p.waitForSelector('.dropzone');
    const rows = [['country', 'customers', 'revenue'], ['South Africa', 420, 98000], ['Kenya', 210, 41000], ['Nigeria', 260, 52000], ['Egypt', 140, 30500], ['United States', 380, 120000], ['Brazil', 190, 39000], ['United Kingdom', 230, 71000], ['Germany', 170, 64000], ['India', 300, 45000], ['Australia', 120, 38000], ['France', 150, 52000], ['Mexico', 110, 21000], ['Japan', 90, 33000], ['Canada', 130, 47000]];
    await p.evaluate((csv) => window.lumora.loadText(csv, 'Customers by country.csv'), rows.map((r) => r.join(',')).join('\n'));
    await p.waitForSelector('.ask-input'); await p.click('.tab:has-text("Chart")'); await p.waitForTimeout(300);
    await p.locator('.chart-controls select').nth(0).selectOption('0'); await p.waitForTimeout(200); await p.locator('.chart-controls select').nth(1).selectOption('2'); await p.waitForTimeout(200); await p.locator('.chart-controls select').nth(2).selectOption('map'); await p.waitForTimeout(300); console.log(await p.evaluate(() => [...document.querySelectorAll('.chart-controls select')].map((s) => s.value).join('|') + ' ' + (document.querySelector('.map-shapes')?.textContent ?? 'no map'))); await p.waitForSelector('path.map-area', { timeout: 8000 }); await p.waitForTimeout(800);
    await shot(p, 'map', { focus: '.chart-controls', offset: 120 });
  },
  async clean() { const p = await page(); await p.goto(`${B}/?sample=coffee`); await p.waitForSelector('.ask-input'); await p.click('.tab:has-text("Clean")'); await p.waitForTimeout(500); await shot(p, 'clean'); },
  async dashboard() { const p = await page(); await p.goto(`${B}/?sample=coffee`); await p.waitForSelector('.ask-input'); await p.click('.tab:has-text("Report")');
    await p.click('text=✨ Build one from a template'); await shot(p, 'templates');
    await p.click('.template-card >> nth=0'); await p.waitForSelector('.dashboard .goal'); await shot(p, 'dashboard');
    await p.click('text=Share as a link'); await p.waitForTimeout(800); await shot(p, 'share');
  },
  async budget() {
    const p = await page(); await p.goto(B); await p.waitForSelector('.dropzone');
    const reps = ['Thandi', 'Pieter', 'Aisha', 'Marco', 'Lerato', 'James'];
    const lines = ['month,rep,sales,sales_target'];
    const perf = [1.18, 0.86, 1.05, 0.93, 1.24, 0.78];
    ['2026-07-01', '2026-08-01', '2026-09-01', '2026-10-01'].forEach((m, k) => reps.forEach((r, i) => { const t = 40000 + i * 3000; lines.push(`${m},${r},${Math.round(t * perf[i] * (0.95 + 0.04 * k))},${t}`); }));
    await p.evaluate((csv) => window.lumora.loadText(csv, 'Sales vs target.csv'), lines.join('\n'));
    await p.waitForSelector('.ask-input'); await p.click('.tab:has-text("Analyses")'); await p.click('.question-card:has-text("on target")'); await p.waitForSelector('.analysis-answer');
    await shot(p, 'budget', { focus: '.analysis-view', offset: 120 });
  },
  async forms() { const p = await page(); await p.goto(B); await p.evaluate(() => window.lumora.openFormMaker()); await p.click('.card.sample:has-text("Customer feedback")');
    await p.click('.tab:has-text("Fill in")'); await shot(p, 'form-fill');
    await p.click('.tab:has-text("Share")'); await p.waitForTimeout(600); await shot(p, 'form-share', { focus: '.qr-card', offset: 200 });
  },
  async trust() { const p = await page(); await p.goto(`${B}/?sample=coffee`); await p.waitForSelector('.ask-input');
    await p.click('#save-btn'); await p.check('dialog input[type=checkbox]'); await p.fill('input[aria-label="Password"]', 'secret12'); await p.fill('input[aria-label="Repeat the password"]', 'secret12'); await shot(p, 'password');
    await p.keyboard.press('Escape'); await p.click('text=📖 Data dictionary'); await p.fill('input[aria-label="What it means for revenue"]', 'Money taken that day'); await p.fill('input[aria-label="What it means for customers"]', 'People served, from the till'); await shot(p, 'dictionary');
  },
  async languages() { for (const lang of ['zu', 'fr', 'af', 'es']) { const p = await page(); await p.addInitScript((l) => localStorage.setItem('lumora.lang', JSON.stringify(l)), lang); await p.goto(B); await p.waitForSelector('.dropzone'); await shot(p, `lang-${lang}`); } },
  async phone() { const p = await page({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true }); await p.goto(`${B}/?sample=coffee`); await p.waitForSelector('.ask-input'); await shot(p, 'phone');
    await p.click('.tab:has-text("Chart")'); await p.waitForSelector('svg.chart'); await shot(p, 'phone-chart'); },
  async dark() { const p = await page({ colorScheme: 'dark' }); await p.goto(`${B}/?sample=students`); await p.waitForSelector('.ask-input'); await p.click('.tab:has-text("Analyses")'); await p.click('.question-card:has-text("What affects")'); await p.waitForSelector('.analysis-view'); await shot(p, 'dark', { focus: '.analysis-view', offset: 120 }); },
};
for (const [name, fn] of Object.entries(scenes)) {
  if (only && only !== name) continue;
  try { await fn(); } catch (e) { console.log('✗', name, e.message.split('\n')[0]); }
}
console.log('errors', errs);
await browser.close();

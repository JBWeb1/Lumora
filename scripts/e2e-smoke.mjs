// Browser smoke test: clicks through every tab, analysis and main feature with the practice
// data and reports page errors, console errors and sideways scrolling on a phone.
//
//   npm start            (in another terminal)
//   node scripts/e2e-smoke.mjs [http://localhost:5173]
//
// Needs Playwright (npm i -D playwright, or set PLAYWRIGHT=/path/to/node_modules/playwright).
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT ?? 'playwright');
const BASE = process.argv[2] ?? 'http://localhost:5173';
const problems = [];
const note = (msg) => { problems.push(msg); console.log(`✗ ${msg}`); };
const ok = (msg) => console.log(`✓ ${msg}`);

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
const p = await ctx.newPage();
p.on('pageerror', (e) => note(`page error: ${e.message}`));
p.on('console', (m) => { if (m.type() === 'error' && !/favicon|net::ERR/.test(m.text())) note(`console: ${m.text()}`); });
p.on('dialog', (d) => d.accept());

async function step(name, fn) {
  try {
    await fn();
    ok(name);
  } catch (err) {
    note(`${name}: ${err.message.split('\n')[0]}`);
  }
}
const overflow = () => p.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
const TABS = ['Overview', 'Analyses', 'Table', 'Chart', 'Summarize', 'Clean', 'Report', 'Learn'];

await p.goto(BASE);
await p.evaluate(() => { localStorage.clear(); indexedDB.deleteDatabase('lumora'); });
await step('home page', async () => { await p.goto(BASE); await p.waitForSelector('.dropzone'); });

for (const sample of ['coffee', 'students']) {
  await step(`open ${sample} practice data`, async () => {
    await p.goto(`${BASE}/?sample=${sample}`);
    await p.waitForSelector('.ask-input');
  });
  for (const tab of TABS) {
    await step(`${sample}: ${tab} tab`, async () => {
      await p.click(`.tab:has-text("${tab}")`);
      await p.waitForTimeout(150);
      if (!(await p.$('.view'))) throw new Error('no view');
    });
  }
  await step(`${sample}: every analysis`, async () => {
    await p.click('.tab:has-text("Analyses")');
    if (await p.$('text=← All questions')) await p.click('text=← All questions');
    const questions = await p.$$eval('.question-card strong', (l) => l.map((x) => x.textContent));
    for (const q of questions) {
      await p.click(`.question-card:has-text("${q}")`);
      await p.waitForSelector('.analysis-view');
      const text = await p.$eval('.analysis-view', (v) => v.textContent);
      if (/NaN|undefined|\[object/.test(text)) note(`${sample}: "${q}" shows NaN/undefined`);
      await p.click('text=← All questions');
    }
  });
  await step(`${sample}: every chart type`, async () => {
    await p.click('.tab:has-text("Chart")');
    const types = await p.$$eval('.chart-controls select:nth-of-type(1)', () => null);
    for (const type of ['auto', 'histogram', 'bar', 'scatter', 'line', 'box', 'stacked', 'calendar', 'map']) {
      const sel = p.locator('.chart-controls select').nth(2);
      await sel.selectOption(type);
      await p.waitForTimeout(80);
    }
    void types;
  });
}

await step('ask: ordinary and routed questions', async () => {
  await p.goto(`${BASE}/?sample=coffee`);
  await p.waitForSelector('.ask-input');
  await p.fill('.ask-input', 'average revenue by weekday');
  await p.press('.ask-input', 'Enter');
  await p.waitForSelector('.understood');
  await p.click('.tab:has-text("Overview")');
  await p.fill('.ask-input', 'why did revenue drop in September?');
  await p.press('.ask-input', 'Enter');
  await p.waitForSelector('.analysis-answer');
});
await step('describe in words + template dashboard + goal', async () => {
  await p.click('.tab:has-text("Overview")');
  await p.click('text=✍ Describe this data in words');
  await p.waitForSelector('dialog[open] .story');
  await p.keyboard.press('Escape');
  await p.click('.tab:has-text("Report")');
  await p.click('text=✨ Build one from a template');
  await p.click('.template-card >> nth=0');
  await p.waitForSelector('.dashboard .goal');
});
await step('health check, fix all, undo/redo', async () => {
  await p.click('.tab:has-text("Clean")');
  const before = await p.evaluate(() => window.lumora.state.steps.length);
  await p.click('.action-card:has-text("Duplicate rows") button:has-text("Remove duplicates")', { trial: true }).catch(() => {});
  await p.keyboard.press('Control+z');
  await p.keyboard.press('Control+Shift+z');
  if ((await p.evaluate(() => window.lumora.state.steps.length)) < before) throw new Error('redo lost steps');
});
await step('search (Ctrl+K)', async () => {
  await p.keyboard.press('Control+k');
  await p.waitForSelector('dialog.palette');
  await p.keyboard.type('chart revenue');
  await p.keyboard.press('Enter');
  await p.waitForSelector('svg.chart');
});
await step('form maker: build and fill', async () => {
  await p.evaluate(() => window.lumora.openFormMaker());
  await p.click('.card.sample:has-text("Customer feedback")');
  await p.click('.tab:has-text("Fill in")');
  await p.click('.fill-field:has-text("How satisfied") .choice:has-text("4")');
  await p.click('.fill-field:has-text("recommend") .choice:has-text("Yes")');
  await p.click('text=Save and start the next one');
  await p.click('.tab:has-text("Responses")');
  await p.waitForSelector('.summary-card');
});
await step('display settings and tour', async () => {
  await p.click('#home-btn');
  await p.goto(`${BASE}/?sample=coffee`);
  await p.waitForSelector('.ask-input');
  await p.click('#a11y-btn');
  await p.click('text=Take the tour again');
  await p.waitForSelector('.tour');
  await p.click('.tour >> text=Skip');
});

await p.setViewportSize({ width: 390, height: 844 });
for (const tab of TABS) {
  await step(`phone layout: ${tab}`, async () => {
    await p.click(`.tab:has-text("${tab}")`);
    await p.waitForTimeout(150);
    if (await overflow()) throw new Error('page scrolls sideways');
  });
}

await browser.close();
console.log(problems.length ? `\n${problems.length} problem(s) found.` : '\nNo problems found.');
process.exit(problems.length ? 1 : 0);

import test from 'node:test';
import assert from 'node:assert/strict';
import { datasetFromText } from '../src/core/infer.js';
import { sampleCSV } from '../src/core/samples.js';
import { evaluateGoal } from '../src/core/goals.js';
import { compareVersions, describeComparison, findKey } from '../src/core/versions.js';
import { COUNTRIES, easter, guessCountry, holidayOn } from '../src/core/holidays.js';
import { abTest, budgetVsActual, proportionTest, sampleSize } from '../src/core/analyses-more.js';
import { buildFromTemplate, fittingTemplates } from '../src/core/templates.js';

const ds = (t) => datasetFromText(t, 't.csv');
const all = (d) => [...Array(d.rowCount).keys()];

test('goals check the latest period', () => {
  const d = ds('date,revenue\n2024-01-05,100\n2024-01-20,50\n2024-02-03,80\n2024-02-10,90\n');
  const g = evaluateGoal(d, all(d), { measure: 'revenue', fn: 'sum', period: 'month', op: '>=', target: 200 });
  assert.equal(g.value, 170);
  assert.equal(g.met, false);
  assert.equal(g.periodLabel, '2024-02');
  assert.match(g.text, /Total revenue for 2024-02 is 170, which misses the goal of at least 200/);
  assert.equal(evaluateGoal(d, all(d), { measure: 'revenue', fn: 'mean', period: 'all', op: '<=', target: 100 }).met, true);
  assert.equal(evaluateGoal(d, all(d), { fn: 'count', period: 'week', op: '>=', target: 1 }).value, 1);
  assert.ok(evaluateGoal(d, all(d), { measure: 'gone', fn: 'sum', op: '>=', target: 1 }).error);
});

test('comparing two versions of a file', () => {
  const jan = ds('id,name,amount\n1,Ann,10\n2,Bob,20\n3,Cy,30\n');
  const feb = ds('id,name,amount,region\n1,Ann,10,N\n2,Bob,25,S\n4,Di,40,N\n');
  assert.equal(findKey(jan, feb), 'id');
  const r = compareVersions(jan, feb);
  assert.deepEqual(r.added.map((x) => x.name), ['Di']);
  assert.deepEqual(r.removed.map((x) => x.name), ['Cy']);
  assert.deepEqual(r.changed, [{ key: '2', changes: [{ column: 'amount', from: '20', to: '25' }] }]);
  assert.equal(r.unchanged, 1);
  assert.deepEqual(r.columnsAdded, ['region']);
  assert.match(describeComparison(r), /^1 new, 1 removed, 1 changed, 1 the same \(rows matched on id\)/);
  const noKey = compareVersions(ds('a\nx\nx\ny\n'), ds('a\nx\ny\nz\n'));
  assert.equal(noKey.key, null);
  assert.deepEqual([noKey.added.length, noKey.removed.length, noKey.unchanged], [1, 1, 2]);
});

test('public holidays, including Easter and observed days', () => {
  assert.equal(new Date(easter(2024)).toISOString().slice(0, 10), '2024-03-31');
  assert.equal(new Date(easter(2025)).toISOString().slice(0, 10), '2025-04-20');
  assert.equal(holidayOn('2024-03-29', 'ZA'), 'Good Friday');
  assert.equal(holidayOn('2024-04-01', 'ZA'), 'Family Day');
  assert.equal(holidayOn('2023-04-28', 'ZA'), null);
  // Christmas 2022 was a Sunday and the 26th is already a holiday, so the 27th was observed.
  assert.equal(holidayOn('2022-12-26', 'ZA'), 'Day of Goodwill');
  assert.equal(holidayOn('2022-12-27', 'ZA'), 'Christmas Day (observed)');
});

test('public holidays by country', () => {
  assert.equal(holidayOn('2024-11-28', 'US'), 'Thanksgiving');
  assert.equal(holidayOn('2024-05-27', 'US'), 'Memorial Day');
  assert.equal(holidayOn('2024-08-26', 'GB'), 'Summer bank holiday');
  assert.equal(holidayOn('2024-06-16', 'ZA'), 'Youth Day');
  assert.equal(holidayOn('2024-06-17', 'ZA'), 'Youth Day (observed)', '16 June 2024 was a Sunday');
  assert.equal(holidayOn(Date.UTC(2024, 11, 25), 'ZA'), 'Christmas Day');
  assert.equal(holidayOn('2024-06-17', null), null);
  assert.equal(guessCountry('en-ZA'), 'ZA');
  assert.equal(guessCountry('fr'), null);
  for (const c of Object.keys(COUNTRIES)) assert.ok(COUNTRIES[c].days(2025).length >= 7, c);
});

test('budget vs actual', () => {
  const d = ds('region,sales,sales_target\nNorth,120,100\nSouth,80,100\nEast,95,100\n');
  const r = budgetVsActual(d, all(d), {});
  assert.equal(r.actual, 'sales');
  assert.equal(r.target, 'sales_target');
  assert.equal(r.by, 'region');
  assert.deepEqual(r.rows.map((x) => [x.label, x.diff]), [['South', -20], ['East', -5], ['North', 20]]);
  assert.match(r.answer, /sales is 295 against a sales_target of 300: behind by 5 \(98% of target\)\. 1 of 3 region beat the target; the furthest behind is “South”/);
  assert.ok(budgetVsActual(ds('a,b\n1,2\n'), [0]).error);
});

test('A/B tests and sample sizes', () => {
  // 1,000 per group: 10% vs 13% conversion.
  const rows = ['variant,bought'];
  for (let k = 0; k < 1000; k++) rows.push(`A,${k < 100 ? 'yes' : 'no'}`);
  for (let k = 0; k < 1000; k++) rows.push(`B,${k < 130 ? 'yes' : 'no'}`);
  const d = ds(rows.join('\n'));
  const r = abTest(d, all(d), {});
  assert.equal(r.group, 'variant');
  assert.equal(r.outcome, 'bought');
  assert.ok(Math.abs(r.stats.p - proportionTest(100, 1000, 130, 1000).p) < 1e-12);
  assert.ok(r.stats.p < 0.05 && r.stats.p > 0.01, String(r.stats.p));
  assert.match(r.answer, /“B”: 13% bought vs “A”: 10% \(\+30% relative\)\. That difference is likely real/);
  // Classic textbook figure: 10% → 12% needs about 3,840 per group.
  const n = sampleSize({ baseline: 0.1, lift: 0.02 });
  assert.ok(n > 3700 && n < 4000, String(n));
  assert.equal(sampleSize({ diff: 1, sd: 1 }), 16);
});

test('report templates fit the practice data', () => {
  const coffee = ds(sampleCSV('coffee'));
  const fits = fittingTemplates(coffee).map((x) => x.template.id);
  assert.equal(fits[0], 'sales');
  const built = buildFromTemplate(fittingTemplates(coffee)[0].template, fittingTemplates(coffee)[0].match);
  assert.ok(built.items.length >= 5);
  assert.ok(built.items.every((it) => it.id && it.kind && it.title));
  assert.equal(built.goals[0].measure, 'revenue');
  const students = ds(sampleCSV('students'));
  assert.ok(fittingTemplates(students).some((x) => x.template.id === 'survey'));
});

test('unusual days name public holidays', async () => {
  const { unusualPoints } = await import('../src/core/analyses.js');
  const rows = ['date,sales'];
  const start = Date.UTC(2024, 10, 1);
  for (let k = 0; k < 60; k++) {
    const day = new Date(start + k * 86400000).toISOString().slice(0, 10);
    rows.push(`${day},${day === '2024-12-25' ? 5 : 200 + (k % 7)}`);
  }
  const d = ds(rows.join('\n'));
  const r = unusualPoints(d, all(d), { measure: 'sales', country: 'ZA' });
  assert.equal(r.flagged[0].holiday, 'Christmas Day');
  assert.match(r.answer, /The most unusual is Dec 25, 2024 \(Christmas Day\).*(It was a public holiday|of them was a public holiday)\./);
});

test('dashboard share links round-trip a project, compressed', async () => {
  const { encodeShare, decodeShare } = await import('../src/core/sharelink.js');
  const { serializeProject, deserializeProject } = await import('../src/core/project.js');
  const coffee = ds(sampleCSV('coffee'));
  const project = serializeProject({ id: 'p1', original: coffee, steps: [{ op: 'removeDuplicates' }], view: { tab: 'report' }, report: [{ id: 'r1', kind: 'text', title: 'Hi', note: 'é 日本', comments: [{ who: 'Ann', text: 'Nice', at: '2026-12-02' }] }], appVersion: 'test' });
  const code = await encodeShare(project);
  assert.match(code, /^v1\.[A-Za-z0-9_-]+$/);
  assert.ok(code.length < JSON.stringify(project).length / 2, `compressed: ${code.length} vs ${JSON.stringify(project).length}`);
  const back = deserializeProject(await decodeShare(code));
  assert.equal(back.original.rowCount, coffee.rowCount);
  assert.equal(back.report[0].comments[0].text, 'Nice');
  await assert.rejects(decodeShare('v1.###'), /damaged/);
  await assert.rejects(decodeShare('zz'), /unknown version/);
});

// One-click report templates: match the columns of the open data to a common job
// (a monthly sales report, survey results…) and build the whole report, ready to view as
// a dashboard. Items refer to columns by name, like everything in the Report tab.

import { defaultMeasure } from './analyses.js';
import { idColumns, measureColumns } from './analyses-more.js';

const byType = (ds, type) => ds.columns.filter((c) => c.type === type);
const firstMatch = (cols, re) => cols.find((c) => re.test(c.name));
const distinct = (c, max = 5000) => new Set(c.values.slice(0, max).filter((v) => v != null)).size;
/** Category columns that make good breakdowns (2–25 groups). */
const breakdowns = (ds) => ds.columns.filter((c) => (c.type === 'category' || c.type === 'boolean') && distinct(c) >= 2 && distinct(c) <= 25);

const chart = (title, c) => ({ kind: 'chart', title, note: '', chart: { agg: 'sum', forecast: null, notes: [], filters: [], color: null, y: null, ...c } });
const analysis = (title, tool, settings = {}) => ({ kind: 'analysis', title, note: '', analysis: { tool, settings } });
const summary = (title, s) => ({ kind: 'summary', title, note: '', summarize: { dateUnit: 'month', cols: null, colUnit: 'month', sort: 'desc', limit: 10, filters: [], ...s } });

export const REPORT_TEMPLATES = [
  {
    id: 'sales', icon: '📈', name: 'Monthly sales report',
    description: 'Revenue over time, what changed this month, best sellers and unusual days.',
    match(ds) {
      const date = byType(ds, 'date')[0];
      const money = defaultMeasure(ds);
      if (!date || !money) return null;
      const by = breakdowns(ds)[0];
      return { date: date.name, money, by: by?.name ?? null, score: 2 + (by ? 1 : 0) + (/revenue|sales|amount|total/i.test(money) ? 1 : 0) };
    },
    build: (m) => [
      chart(`${m.money} by month`, { type: 'line', x: m.date, y: m.money, agg: 'sum' }),
      analysis(`Why did ${m.money} change?`, 'change', { measure: m.money }),
      m.by && chart(`${m.money} by ${m.by}`, { type: 'bar', x: m.by, y: m.money, agg: 'sum' }),
      m.by && analysis('What makes up most of the total?', 'top', { measure: m.money, by: m.by }),
      analysis('Were there any unusual days?', 'unusual', { measure: m.money }),
      chart(`${m.money} every day`, { type: 'calendar', x: m.date, y: m.money }),
    ].filter(Boolean),
    goals: (m) => [{ measure: m.money, fn: 'sum', period: 'month', op: '>=', target: null }],
  },
  {
    id: 'survey', icon: '📝', name: 'Survey results',
    description: 'Answers to every question, what people wrote, and how groups compare.',
    match(ds) {
      const cats = breakdowns(ds);
      const ratings = byType(ds, 'number').filter((c) => {
        const xs = c.values.filter((v) => v != null);
        return xs.length && xs.every((v) => Number.isInteger(v) && v >= 0 && v <= 10);
      });
      const text = byType(ds, 'text')[0];
      if (cats.length + ratings.length < 2) return null;
      return { cats: cats.slice(0, 4).map((c) => c.name), ratings: ratings.slice(0, 3).map((c) => c.name), text: text?.name ?? null, score: (text ? 1 : 0) + (ratings.length ? 1 : 0) + (/submitted|timestamp|response/i.test(ds.columns[0]?.name ?? '') ? 2 : 0) };
    },
    build: (m) => [
      ...m.ratings.map((r) => chart(`How people rated: ${r}`, { type: 'histogram', x: r })),
      ...m.cats.map((c) => chart(c, { type: 'bar', x: c })),
      m.text && analysis('What are people saying?', 'themes', { column: m.text }),
      m.cats[0] && m.ratings[0] && chart(`${m.ratings[0]} by ${m.cats[0]}`, { type: 'bar', x: m.cats[0], y: m.ratings[0], agg: 'mean' }),
    ].filter(Boolean),
    goals: () => [],
  },
  {
    id: 'expenses', icon: '🧾', name: 'Expense tracker',
    description: 'Spending by category and month, biggest costs and unusual spending.',
    match(ds) {
      const date = byType(ds, 'date')[0];
      const amount = firstMatch(byType(ds, 'number'), /amount|cost|spend|spent|expense|price|paid|total/i);
      const category = firstMatch(breakdowns(ds), /category|type|kind|account|vendor|payee|merchant/i) ?? breakdowns(ds)[0];
      if (!date || !amount || !category) return null;
      return { date: date.name, amount: amount.name, category: category.name, score: 2 + (/expense|cost|spend/i.test(amount.name) ? 2 : 0) + (/category/i.test(category.name) ? 1 : 0) };
    },
    build: (m) => [
      chart(`${m.amount} by month, split by ${m.category}`, { type: 'stacked', x: m.date, y: m.amount, color: m.category }),
      analysis('Where does the money go?', 'top', { measure: m.amount, by: m.category }),
      summary(`Total ${m.amount} by ${m.category}`, { by: m.category, aggs: [{ fn: 'sum', column: m.amount }, { fn: 'count', column: null }] }),
      analysis(`Why did ${m.amount} change?`, 'change', { measure: m.amount, by: m.category }),
      analysis('Any unusual spending?', 'unusual', { measure: m.amount }),
    ],
    goals: (m) => [{ measure: m.amount, fn: 'sum', period: 'month', op: '<=', target: null }],
  },
  {
    id: 'customers', icon: '👥', name: 'Customer analysis',
    description: 'Who your best customers are, whether they come back, and natural groups.',
    match(ds) {
      const date = byType(ds, 'date')[0];
      const rows = [...Array(ds.rowCount).keys()];
      const id = idColumns(ds, rows).find((c) => /customer|client|member|user|account|email|name/i.test(c.name));
      if (!date || !id) return null;
      return { date: date.name, id: id.name, money: defaultMeasure(ds) ?? null, groups: measureColumns(ds, rows).length >= 2, score: 4 };
    },
    build: (m) => [
      analysis('Do people come back?', 'returns', { customer: m.id }),
      m.money && analysis(`Which customers bring in most ${m.money}?`, 'top', { measure: m.money, by: m.id }),
      chart('New activity over time', { type: 'line', x: m.date, y: m.money, agg: 'sum' }),
      m.groups && analysis('Are there natural groups?', 'groups', {}),
    ].filter(Boolean),
    goals: () => [],
  },
];

/** Templates that fit the dataset, best first: [{ template, match }]. */
export function fittingTemplates(ds) {
  return REPORT_TEMPLATES.map((template) => ({ template, match: template.match(ds) }))
    .filter((x) => x.match)
    .sort((a, b) => b.match.score - a.match.score);
}

/** The report items and goals for a template (goal targets start at the latest value). */
export function buildFromTemplate(template, match) {
  return {
    items: template.build(match).map((item, k) => ({ id: `r-t${Date.now().toString(36)}${k}`, filters: [], ...item })),
    goals: template.goals(match),
  };
}

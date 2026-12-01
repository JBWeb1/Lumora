// Goals: a target for one number ("revenue at least 30,000 a month"), checked against the
// latest period in the data, shown as a green or red light on the Overview and dashboard.

import { dateBucket, formatNumber } from './transform.js';

export const GOAL_PERIODS = { all: 'all time', month: 'the latest month', week: 'the latest week', day: 'the latest day' };
export const GOAL_FNS = { sum: 'Total', mean: 'Average', count: 'Number of rows' };

const weekKey = (t) => {
  const d = new Date(t);
  const monday = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return new Date(monday).toISOString().slice(0, 10);
};

/** Which rows belong to the latest period, and a label for it. */
function latestPeriod(ds, rows, period) {
  if (period === 'all') return { rows, label: 'all time' };
  const date = ds.columns.find((c) => c.type === 'date');
  if (!date) return { rows, label: 'all time' };
  const key = (t) => (period === 'week' ? weekKey(t) : dateBucket(t, period === 'day' ? 'day' : 'month'));
  let latest = null;
  for (const i of rows) {
    const t = date.values[i];
    if (t != null && (latest == null || key(t) > latest)) latest = key(t);
  }
  if (latest == null) return { rows: [], label: GOAL_PERIODS[period] };
  return { rows: rows.filter((i) => date.values[i] != null && key(date.values[i]) === latest), label: period === 'week' ? `the week of ${latest}` : latest };
}

/** { value, met, progress, label, periodLabel, text } or { error }. */
export function evaluateGoal(ds, rows, goal) {
  const col = goal.measure ? ds.columns.find((c) => c.name === goal.measure) : null;
  if (goal.measure && !col) return { error: `The column ${goal.measure} no longer exists.` };
  const { rows: used, label } = latestPeriod(ds, rows, goal.period ?? 'all');
  let value;
  if (goal.fn === 'count' || !col) value = used.length;
  else {
    const xs = used.map((i) => col.values[i]).filter((v) => v != null);
    const sum = xs.reduce((a, b) => a + b, 0);
    value = goal.fn === 'mean' ? (xs.length ? sum / xs.length : null) : sum;
  }
  const target = Number(goal.target);
  const met = value != null && (goal.op === '<=' ? value <= target : value >= target);
  const what = goal.label || `${GOAL_FNS[goal.fn] ?? 'Total'} ${col ? col.name : 'rows'}`;
  const text = value == null
    ? `${what}: no data for ${label}.`
    : `${what} for ${label} is ${formatNumber(value)}, ${met ? 'which meets' : 'which misses'} the goal of ${goal.op === '<=' ? 'at most' : 'at least'} ${formatNumber(target)}.`;
  return { value, met, target, progress: target ? value / target : null, label: what, periodLabel: label, text };
}

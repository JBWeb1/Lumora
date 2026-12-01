// Picks a sensible chart for the chosen columns and prepares the data to draw.

import { dateBucket, aggregate, groupKey, naturalOrder, withUnit } from './transform.js';
import { describe, frequencies, histogram, isNum, linearRegression, pearson } from './stats.js';
import { forecastSeries } from './forecast.js';
import { holidayOn } from './holidays.js';
import { detectRegion, matchPlace } from './geo.js';

export const CHART_TYPES = {
  histogram: { label: 'Histogram', term: 'histogram' },
  bar: { label: 'Bar chart', term: 'bar' },
  scatter: { label: 'Scatter plot', term: 'scatter' },
  line: { label: 'Line chart', term: 'line' },
  box: { label: 'Box plot', term: 'box' },
  stacked: { label: 'Stacked bars', term: 'bar' },
  calendar: { label: 'Calendar heatmap', term: 'line' },
  map: { label: 'Map', term: 'bar' },
};

const MAX_SERIES = 6;

/** The biggest groups of a column (for colours), plus a function giving each row's group number. */
function topGroups(colorCol, keys, max = MAX_SERIES) {
  const top = frequencies(keys.filter((k) => k !== '(missing)')).slice(0, max).map((f) => f.value);
  const others = keys.some((k) => !top.includes(k));
  return { labels: [...top, ...(others ? ['Other'] : [])], index: (k) => (top.includes(k) ? top.indexOf(k) : top.length) };
}

const isGroupable = (c) => c && (c.type === 'category' || c.type === 'boolean' || c.type === 'text');

/** Choose the most informative chart for the selected columns and explain why. */
export function suggestChart(xCol, yCol) {
  if (!xCol) return { type: null, reason: 'Pick a column to plot.' };
  const placeRegion = isGroupable(xCol) && (!yCol || yCol.type === 'number') ? detectRegion((xCol.values ?? []).slice(0, 20000)) : null;
  if (placeRegion) return { type: 'map', reason: `${xCol.name} holds ${placeRegion === 'us' ? 'US states' : 'countries'}, so a map shows ${yCol ? yCol.name : 'the number of rows'} where it happens. Switch to a bar chart to rank them.` };
  if (!yCol) {
    if (xCol.type === 'number') return { type: 'histogram', reason: `A histogram shows how the values of ${xCol.name} are distributed: where they cluster and how spread out they are.` };
    if (xCol.type === 'date') return { type: 'line', reason: `A line chart counts rows over time, showing when activity in ${xCol.name} rises and falls.` };
    return { type: 'bar', reason: `A bar chart counts how many rows fall into each value of ${xCol.name}.` };
  }
  const xt = xCol.type;
  const yt = yCol.type;
  if (xt === 'number' && yt === 'number') return { type: 'scatter', reason: `Both columns are numbers, so a scatter plot shows whether ${yCol.name} rises or falls with ${xCol.name}.` };
  if (xt === 'date' && yt === 'number') return { type: 'line', reason: `${xCol.name} is a date, so a line chart shows how ${yCol.name} changes over time.` };
  if (isGroupable(xCol) && yt === 'number') return { type: 'bar', reason: `A bar chart compares ${yCol.name} across each group of ${xCol.name}. Switch to a box plot to see the spread within each group too.` };
  if (xt === 'number' && isGroupable(yCol)) return { type: 'box', reason: `Box plots compare the distribution of ${xCol.name} for each group of ${yCol.name}.` };
  return { type: 'bar', reason: `Counting rows for each value of ${xCol.name}. To compare a measurement, choose a number column for Y.` };
}

function pickDateUnit(timestamps) {
  if (!timestamps.length) return 'day';
  let lo = Infinity;
  let hi = -Infinity;
  for (const t of timestamps) {
    if (t < lo) lo = t;
    if (t > hi) hi = t;
  }
  const days = (hi - lo) / 86400000;
  return days <= 400 ? 'day' : days <= 3650 ? 'month' : 'year';
}

function bucketStart(label, unit) {
  if (unit === 'year') return Date.UTC(+label, 0, 1);
  if (unit === 'month') return Date.UTC(+label.slice(0, 4), +label.slice(5, 7) - 1, 1);
  return Date.parse(`${label}T00:00:00Z`);
}

/** Centered moving average of a sorted series. */
export function movingAverage(points, window) {
  const half = Math.floor(window / 2);
  return points.map((p, i) => {
    const lo = Math.max(0, i - half);
    const hi = Math.min(points.length, i + half + 1);
    let s = 0;
    for (let k = lo; k < hi; k++) s += points[k].y;
    return { x: p.x, y: s / (hi - lo) };
  });
}

const MAX_BARS = 30;
const MAX_POINTS = 5000;

/**
 * Prepare chart data. Returns { type, ...data } or { error } when the columns don't fit the chart.
 * options: { type, x, y, agg }  (x / y are column indices; y may be null)
 */
export function buildChartData(dataset, indices, { type, x, y = null, agg = 'mean', color = null, forecast = null, notes = null, country = null }) {
  let xCol = dataset.columns[x];
  let yCol = y == null ? null : dataset.columns[y];
  if (!xCol) return { error: 'Pick a column for the X axis.' };
  const col = (c) => indices.map((i) => c.values[i]);

  if (type === 'histogram') {
    if (xCol.type !== 'number') return { error: `A histogram needs a number column. ${xCol.name} is ${xCol.type}.` };
    const xs = col(xCol).filter(isNum);
    if (!xs.length) return { error: 'No numbers to plot.' };
    return { type, xLabel: withUnit(xCol), bins: histogram(xs), stats: describe(xs) };
  }

  if (type === 'scatter') {
    if (!yCol || xCol.type !== 'number' || yCol.type !== 'number') return { error: 'A scatter plot needs two number columns (X and Y).' };
    const xv = col(xCol);
    const yv = col(yCol);
    // Optional colour grouping by a category: top 7 groups get their own colour, the rest are "Other".
    const colorCol = color == null ? null : dataset.columns[color];
    let legend = null;
    let groupOf = () => undefined;
    if (isGroupable(colorCol)) {
      const keys = col(colorCol).map((v) => (v == null ? '(missing)' : String(groupKey(colorCol, v))));
      const top = frequencies(keys).slice(0, 7).map((f) => f.value);
      const others = keys.some((k) => !top.includes(k));
      legend = [...top, ...(others ? ['Other'] : [])].map((label) => ({ label }));
      groupOf = (k) => (top.includes(keys[k]) ? top.indexOf(keys[k]) : top.length);
    }
    let points = [];
    for (let k = 0; k < xv.length; k++) if (isNum(xv[k]) && isNum(yv[k])) points.push({ x: xv[k], y: yv[k], row: indices[k], g: groupOf(k) });
    if (!points.length) return { error: 'No rows have both values.' };
    const total = points.length;
    if (points.length > MAX_POINTS) {
      const step = points.length / MAX_POINTS;
      points = Array.from({ length: MAX_POINTS }, (_, k) => points[Math.floor(k * step)]);
    }
    return { type, xLabel: withUnit(xCol), yLabel: withUnit(yCol), points, total, regression: linearRegression(xv, yv), r: pearson(xv, yv), legend, colorLabel: legend ? colorCol.name : null };
  }

  if (type === 'line') {
    if (xCol.type !== 'date' && xCol.type !== 'number') return { error: 'A line chart needs a date or number column on the X axis.' };
    if (yCol && yCol.type !== 'number') return { error: 'The Y axis of a line chart must be a number column.' };
    const xv = col(xCol);
    const yv = yCol ? col(yCol) : null;
    const unit = xCol.type === 'date' ? pickDateUnit(xv.filter(isNum)) : null;
    const groups = new Map();
    xv.forEach((v, k) => {
      if (!isNum(v)) return;
      const key = unit ? dateBucket(v, unit) : v;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(yv ? yv[k] : 1);
    });
    const fn = yCol ? agg : 'count';
    const toPoints = (map) => [...map.entries()]
      .map(([key, vals]) => ({ x: unit ? bucketStart(key, unit) : key, y: aggregate(vals, fn) }))
      .filter((p) => isNum(p.y))
      .sort((a, b) => a.x - b.x);
    // Optional: one line per group of a category column (the biggest few).
    const colorCol = color == null ? null : dataset.columns[color];
    if (isGroupable(colorCol)) {
      const keys = col(colorCol).map((v) => (v == null ? '(missing)' : String(groupKey(colorCol, v))));
      const { labels, index } = topGroups(colorCol, keys);
      const maps = labels.map(() => new Map());
      xv.forEach((v, k) => {
        if (!isNum(v)) return;
        const key = unit ? dateBucket(v, unit) : v;
        const m = maps[index(keys[k])];
        if (!m.has(key)) m.set(key, []);
        m.get(key).push(yv ? yv[k] : 1);
      });
      const series = labels.map((label, g) => ({ label, points: toPoints(maps[g]) })).filter((sr) => sr.points.length);
      if (!series.length) return { error: 'Nothing to plot.' };
      const allPoints = series.flatMap((sr) => sr.points);
      return { type, xLabel: xCol.name, yLabel: yCol ? `${agg} of ${withUnit(yCol)}` : 'Rows', xIsDate: xCol.type === 'date', unit, points: allPoints, series, legend: series.map((sr) => ({ label: sr.label })), colorLabel: colorCol.name, annotations: notesFor(notes, xCol) };
    }
    const points = [...groups.entries()]
      .map(([key, vals]) => ({ x: unit ? bucketStart(key, unit) : key, y: aggregate(vals, fn) }))
      .filter((p) => isNum(p.y))
      .sort((a, b) => a.x - b.x);
    if (!points.length) return { error: 'Nothing to plot.' };
    // Busy series get a moving average so the trend shows through the noise.
    const window = points.length > 60 ? (unit === 'day' ? 7 : Math.max(3, Math.round(points.length / 20) | 1)) : 0;
    const smooth = window ? movingAverage(points, window) : null;
    // Optional forecast (date axis only): `forecast` is the number of periods to project.
    const projection = forecast && xCol.type === 'date' ? forecastSeries(points, { unit, horizon: forecast }) : null;
    return { type, xLabel: xCol.name, yLabel: yCol ? `${agg} of ${withUnit(yCol)}` : 'Rows', xIsDate: xCol.type === 'date', unit, points, smooth, window, forecast: projection, annotations: notesFor(notes, xCol) };
  }

  if (type === 'box') {
    // Accept (number) or (category, number) or (number, category).
    if (xCol.type === 'number' && isGroupable(yCol)) [xCol, yCol] = [yCol, xCol];
    if (!yCol) {
      if (xCol.type !== 'number') return { error: 'A box plot needs a number column.' };
      const xs = col(xCol).filter(isNum);
      if (!xs.length) return { error: 'No numbers to plot.' };
      return { type, valueLabel: withUnit(xCol), groups: [{ label: xCol.name, stats: describe(xs), values: xs }] };
    }
    if (yCol.type !== 'number') return { error: 'A box plot needs a number column to summarise.' };
    const gv = col(xCol);
    const yv = col(yCol);
    const groups = new Map();
    gv.forEach((g, k) => {
      if (!isNum(yv[k])) return;
      const key = groupKey(xCol, g, 'month');
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(yv[k]);
    });
    const list = [...groups.entries()]
      .sort((a, b) => b[1].length - a[1].length)
      .slice(0, 15)
      .map(([label, xs]) => ({ label: String(label), stats: describe(xs), values: xs }))
      .sort((a, b) => b.stats.median - a.stats.median);
    if (!list.length) return { error: 'Nothing to plot.' };
    return { type, groupLabel: xCol.name, valueLabel: withUnit(yCol), groups: list, truncated: groups.size > 15 };
  }

  if (type === 'bar') {
    if (yCol && yCol.type !== 'number') yCol = null;
    const gv = col(xCol);
    let bars;
    if (!yCol) {
      bars = frequencies(gv.map((v) => (v == null ? null : groupKey(xCol, v, 'month')))).map((f) => ({ label: String(f.value), value: f.count }));
    } else {
      const yv = col(yCol);
      const groups = new Map();
      gv.forEach((g, k) => {
        const key = groupKey(xCol, g, 'month');
        if (key === '(missing)') return;
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(yv[k]);
      });
      bars = [...groups.entries()].map(([label, vals]) => ({ label: String(label), value: aggregate(vals, agg) })).filter((b) => isNum(b.value));
      bars.sort((a, b) => b.value - a.value);
    }
    if (!bars.length) return { error: 'Nothing to plot.' };
    // Sort by the actual value: text sorting puts -5 before -10 and 1.5 before 1.25.
    if (xCol.type === 'number') bars.sort((a, b) => (Number(a.label) - Number(b.label)) || 0);
    else if (xCol.type === 'date') bars.sort((a, b) => (a.label < b.label ? -1 : a.label > b.label ? 1 : 0));
    else if (bars.length <= MAX_BARS) {
      // Ranges, months, weekdays and quarters read best in their own order.
      const order = naturalOrder(bars.map((x) => x.label));
      if (order) bars.sort((a, b) => order.indexOf(a.label) - order.indexOf(b.label));
    }
    const total = bars.length;
    return { type, xLabel: xCol.name, valueLabel: yCol ? `${agg} of ${withUnit(yCol)}` : 'Rows', bars: bars.slice(0, MAX_BARS), total };
  }

  if (type === 'stacked') {
    // Bars split into coloured parts: totals (sums or counts) by one column, broken down by another.
    const colorCol = color == null ? null : dataset.columns[color];
    if (!isGroupable(xCol) && xCol.type !== 'date') return { error: 'Stacked bars need a category or date column on the X axis.' };
    if (!isGroupable(colorCol)) return { error: 'Choose a category column under “Split by colour” to stack the bars.' };
    if (yCol && yCol.type !== 'number') yCol = null;
    const xKeys = col(xCol).map((v) => (v == null ? '(missing)' : String(groupKey(xCol, v, 'month'))));
    const cKeys = col(colorCol).map((v) => (v == null ? '(missing)' : String(groupKey(colorCol, v))));
    const { labels, index } = topGroups(colorCol, cKeys);
    const yv = yCol ? col(yCol) : null;
    const byX = new Map();
    xKeys.forEach((k, r) => {
      if (k === '(missing)') return;
      if (!byX.has(k)) byX.set(k, new Array(labels.length).fill(0));
      byX.get(k)[index(cKeys[r])] += yv ? (isNum(yv[r]) ? yv[r] : 0) : 1;
    });
    let bars = [...byX.entries()].map(([label, parts]) => ({ label, parts, value: parts.reduce((s, v) => s + v, 0) }));
    if (xCol.type === 'date') bars.sort((a, b) => (a.label < b.label ? -1 : 1));
    else {
      bars.sort((a, b) => b.value - a.value);
      const order = bars.length <= MAX_BARS && naturalOrder(bars.map((b) => b.label));
      if (order) bars.sort((a, b) => order.indexOf(a.label) - order.indexOf(b.label));
    }
    if (!bars.length) return { error: 'Nothing to plot.' };
    const total = bars.length;
    return { type, xLabel: xCol.name, valueLabel: yCol ? `Total ${withUnit(yCol)}` : 'Rows', colorLabel: colorCol.name, legend: labels.map((label) => ({ label })), bars: bars.slice(0, MAX_BARS), total };
  }

  if (type === 'map') {
    // Shade each country or US state by its total (or average) of a number column, or its row count.
    if (!isGroupable(xCol)) return { error: 'A map needs a column of country or US state names on the X axis.' };
    if (yCol && yCol.type !== 'number') yCol = null;
    const xv = col(xCol);
    const region = detectRegion(xv);
    if (!region) return { error: `Lumora couldn't recognise the values of ${xCol.name} as countries or US states. Names (Kenya), short codes (KE, KEN) and US state abbreviations (TX) all work.` };
    const yv = yCol ? col(yCol) : null;
    const groups = new Map();
    const unmatched = new Set();
    xv.forEach((v, k) => {
      if (v == null) return;
      const place = matchPlace(v, region);
      if (!place) return unmatched.add(String(v));
      if (!groups.has(place)) groups.set(place, []);
      groups.get(place).push(yv ? yv[k] : 1);
    });
    const fn = yCol ? agg : 'count';
    const places = [...groups.entries()].map(([place, vals]) => ({ place, value: aggregate(vals, fn) })).filter((p) => isNum(p.value)).sort((a, b) => b.value - a.value);
    if (!places.length) return { error: 'Nothing to plot.' };
    return { type, region, xLabel: xCol.name, valueLabel: yCol ? `${agg} of ${withUnit(yCol)}` : 'Rows', places, unmatched: [...unmatched].slice(0, 20) };
  }

  if (type === 'calendar') {
    // One square per day, coloured by its total, for the most recent year of data.
    if (xCol.type !== 'date') return { error: 'A calendar heatmap needs a date column on the X axis.' };
    if (yCol && yCol.type !== 'number') yCol = null;
    const xv = col(xCol);
    const yv = yCol ? col(yCol) : null;
    const days = new Map();
    xv.forEach((t, k) => {
      if (!isNum(t)) return;
      const d = Math.floor(t / 86400000);
      days.set(d, (days.get(d) ?? 0) + (yv ? (isNum(yv[k]) ? yv[k] : 0) : 1));
    });
    if (!days.size) return { error: 'Nothing to plot.' };
    const last = Math.max(...days.keys());
    const first = Math.max(Math.min(...days.keys()), last - 370);
    const cells = [];
    for (let d = first; d <= last; d++) cells.push({ day: d * 86400000, value: days.get(d) ?? null, holiday: holidayOn(d * 86400000, country) });
    return { type, xLabel: xCol.name, valueLabel: yCol ? `Total ${withUnit(yCol)}` : 'Rows', cells, truncated: Math.min(...days.keys()) < first };
  }

  return { error: 'Choose a chart type.' };
}

/** Chart notes ({ date: 'YYYY-MM-DD', text }) placed on a date axis. */
function notesFor(notes, xCol) {
  if (!notes?.length || xCol.type !== 'date') return null;
  return notes.map((n) => ({ x: Date.parse(`${n.date}T00:00:00Z`), text: n.text })).filter((n) => Number.isFinite(n.x) && n.text);
}

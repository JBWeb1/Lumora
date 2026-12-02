// Data dictionary: a plain-English note for each column (what it means, its unit, where it
// came from). Saved with the project by column name and shown wherever the column appears.

const UNIT_HINTS = [
  [/(^|_)(c|celsius)$|temp.*_c$/i, '°C'],
  [/(^|_)(f|fahrenheit)$/i, '°F'],
  [/(^|_)(kg|kilograms?)$/i, 'kg'],
  [/(^|_)(km|kilometres?|kilometers?)$/i, 'km'],
  [/(^|_)(cm)$/i, 'cm'],
  [/(^|_)(mm)$/i, 'mm'],
  [/(^|_)(m|metres?|meters?)$/i, 'm'],
  [/(^|_)(pct|percent|perc)$|%$/i, '%'],
  [/(^|_)(usd|dollars?)$/i, 'US dollars'],
  [/(^|_)(zar|rand)$/i, 'rand'],
  [/(^|_)(eur|euros?)$/i, 'euros'],
  [/(^|_)(gbp|pounds?)$/i, 'pounds'],
  [/(^|_)(min|mins|minutes)$/i, 'minutes'],
  [/(^|_)(h|hrs|hours)$/i, 'hours'],
  [/(^|_)(s|secs|seconds)$/i, 'seconds'],
  [/(^|_)(days)$/i, 'days'],
];

/** Guess a unit from a column name such as "temperature_c" or "weight_kg". */
export function guessUnit(name) {
  const n = String(name).trim();
  return UNIT_HINTS.find(([re]) => re.test(n))?.[1] ?? '';
}

const clip = (s, max) => String(s ?? '').trim().slice(0, max);

/** Keep only entries for columns that exist and drop empty ones. */
export function cleanDictionary(dict, columnNames) {
  const out = {};
  if (!dict || typeof dict !== 'object') return out;
  for (const name of columnNames) {
    const e = dict[name];
    if (!e || typeof e !== 'object') continue;
    const entry = { description: clip(e.description, 500), unit: clip(e.unit, 40), source: clip(e.source, 200) };
    if (entry.description || entry.unit || entry.source) out[name] = entry;
  }
  return out;
}

/** One line for tooltips: "Money taken that day (rand). Source: till slips". */
export function describeEntry(entry) {
  if (!entry) return '';
  const parts = [];
  if (entry.description) parts.push(entry.description.replace(/\.?$/, ''));
  if (entry.unit) parts.push(parts.length ? `(${entry.unit})` : `Unit: ${entry.unit}`);
  let text = parts.join(' ');
  if (text) text += '.';
  if (entry.source) text += `${text ? ' ' : ''}Source: ${entry.source}.`;
  return text;
}

const csvCell = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

/** The dictionary as a CSV table: column, type, description, unit, source. */
export function dictionaryCsv(ds, dict) {
  const lines = [['column', 'type', 'description', 'unit', 'source']];
  for (const c of ds.columns) {
    const e = dict?.[c.name] ?? {};
    lines.push([c.name, c.type, e.description ?? '', e.unit ?? '', e.source ?? '']);
  }
  return lines.map((l) => l.map((v) => csvCell(String(v))).join(',')).join('\n') + '\n';
}

// Sends plain-English questions that need a deeper analysis ("why did revenue drop?",
// "how do weekends compare with weekdays?") to the matching question in the Analyses tab,
// with settings taken from the words used. Anything else returns null and goes to the
// ordinary question parser (ask.js).

const norm = (s) => String(s).toLowerCase().replace(/[_\-]+/g, ' ').replace(/\s+/g, ' ').trim();
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

/** Columns named in the question, in the order they appear. */
export function mentionedColumns(question, ds, types = null) {
  const q = ` ${norm(question)} `;
  const found = [];
  for (const c of ds.columns) {
    if (types && !types.includes(c.type)) continue;
    const n = norm(c.name);
    // "temperature" also finds temperature_c; "drink" finds drinks.
    const bare = n.replace(/ (c|f|pct|percent|kg|g|lb|usd|eur|gbp|zar|km|m|cm|mm|hrs?|h|mins?|s|num|no|count)$/, '');
    const forms = [...new Set([n, bare, n.endsWith('s') ? n.slice(0, -1) : `${n}s`])].filter((f) => f.length >= 3);
    let at = -1;
    for (const f of forms) {
      const m = new RegExp(`[^a-z0-9]${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^a-z0-9]`).exec(q);
      if (m && (at < 0 || m.index < at)) at = m.index;
    }
    if (at >= 0) found.push({ c, at, len: n.length });
  }
  // Prefer the longer name where two overlap ("unit price" over "price").
  return found.sort((a, b) => a.at - b.at || b.len - a.len).map((x) => x.c);
}

/** Values of category or yes/no columns named in the question: [{ column, value }]. */
function mentionedValues(question, ds) {
  const q = ` ${norm(question)} `;
  const out = [];
  for (const c of ds.columns) {
    if (c.type !== 'category' && c.type !== 'boolean') continue;
    const values = c.type === 'boolean' ? [] : [...new Set(c.values.slice(0, 50000).filter((v) => v != null))].slice(0, 200);
    for (const v of values) {
      const n = norm(v);
      if (n.length < 2) continue;
      const m = new RegExp(`[^a-z0-9]${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?[^a-z0-9]`).exec(q);
      if (m) out.push({ column: c.name, value: String(v), at: m.index });
    }
  }
  return out.sort((a, b) => a.at - b.at);
}

/** "in April" or "in March 2024" → the latest "YYYY-MM" period in the data for that month. */
function monthPeriod(question, ds) {
  const m = /\b(?:in|during|for)\s+(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b(?:\s+(\d{4}))?/i.exec(question);
  if (!m) return null;
  const month = MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()) + 1;
  const date = ds.columns.find((c) => c.type === 'date');
  if (!date) return null;
  let best = null;
  for (const t of date.values) {
    if (t == null) continue;
    const d = new Date(t);
    if (d.getUTCMonth() + 1 !== month || (m[2] && d.getUTCFullYear() !== +m[2])) continue;
    const key = `${d.getUTCFullYear()}-${String(month).padStart(2, '0')}`;
    if (!best || key > best) best = key;
  }
  return best;
}

const RULES = [
  { tool: 'funnel', re: /\b(drop(?:s|ped)? ?off|funnel|conversion|convert)\b/ },
  { tool: 'returns', re: /\b(come back|comes back|came back|returning|retention|repeat (?:customers|visits|buyers)|churn)\b/ },
  { tool: 'themes', re: /\b(saying|say about|themes?|comments?|feedback|complain\w*|reviews?)\b/ },
  { tool: 'groups', re: /\b(natural groups?|segments?|segmentation|clusters?|kinds of (?:customers|rows|people))\b/ },
  { tool: 'whatif', re: /\b(what if|what would happen|predict\w*|simulate)\b/ },
  { tool: 'delay', re: /\b(later|the next day|next (?:day|week|month)|delay(?:ed)?|lag(?:ged)?|tomorrow|following (?:day|week|month))\b/ },
  { tool: 'unusual', re: /\b(unusual|odd|strange|weird|anomal\w*|spikes?|outlier (?:days?|months?))\b/ },
  { tool: 'top', re: /\b(80\/20|pareto|makes? up most|most of (?:the |our |all )?(?:total|revenue|sales|money)|biggest share)\b/ },
  { tool: 'change', re: /\bwhy\b.*\b(change|changed|drop|dropped|fall|fell|rise|rose|go up|went up|go down|went down|increase|increased|decrease|decreased|grow|grew|shrink|shrank|lower|higher)\b|\bwhat (?:caused|drove) the\b/ },
  { tool: 'compare', re: /\b(compare|comparison|differ|difference between|vs\.?|versus)\b/ },
  { tool: 'trend', re: /\b(growing|growth|busiest|quietest|seasonal\w*|weekly pattern|time of year)\b/ },
];

/** { tool, settings, understood } or null when the ordinary parser should answer. */
export function routeQuestion(question, ds) {
  const q = norm(question);
  if (!q) return null;
  const rule = RULES.find((r) => r.re.test(q));
  if (!rule) return null;
  const nums = mentionedColumns(question, ds, ['number']);
  const groups = mentionedColumns(question, ds, ['category', 'boolean', 'text']);
  const settings = {};
  let understood = '';
  switch (rule.tool) {
    case 'change': {
      if (nums[0]) settings.measure = nums[0].name;
      const by = /\b(?:by|across|per|for each|in each)\s+(.+)$/.exec(q);
      const byCol = by && mentionedColumns(by[1], ds, ['category', 'boolean', 'text'])[0];
      if (byCol) settings.by = byCol.name;
      const to = monthPeriod(question, ds);
      if (to) settings.to = to;
      understood = `Why ${nums[0]?.name ?? 'the total'} changed${to ? ` in ${to}` : ''}${byCol ? `, broken down by ${byCol.name}` : ''}`;
      break;
    }
    case 'compare': {
      const vals = mentionedValues(question, ds);
      const pair = vals.find((v, k) => vals.slice(k + 1).some((w) => w.column === v.column && w.value !== v.value));
      if (pair) {
        const other = vals.find((w) => w.column === pair.column && w.value !== pair.value);
        Object.assign(settings, { column: pair.column, a: pair.value, b: other.value });
        understood = `Compare “${pair.value}” with “${other.value}” (${pair.column})`;
      } else if (!/\b(compare|comparison|differ|difference between)\b/.test(q)) {
        return null; // "revenue vs temperature" is a scatter plot: the ordinary parser handles it
      } else if (groups[0]) {
        settings.column = groups[0].name;
        understood = `Compare groups of ${groups[0].name}`;
      } else understood = 'Compare two groups';
      break;
    }
    case 'unusual':
    case 'trend':
      if (nums[0]) settings.measure = nums[0].name;
      understood = rule.tool === 'unusual' ? `Unusual days in ${nums[0]?.name ?? 'the number of rows'}` : `Trend and busiest times for ${nums[0]?.name ?? 'the number of rows'}`;
      break;
    case 'top':
      if (nums[0]) settings.measure = nums[0].name;
      if (groups[0]) settings.by = groups[0].name;
      understood = `What makes up most of ${nums[0]?.name ?? 'the rows'}${groups[0] ? ` by ${groups[0].name}` : ''}`;
      break;
    case 'whatif':
      if (nums.length) settings.target = nums[nums.length - 1].name;
      understood = `What-if model for ${settings.target ?? 'a number'}`;
      break;
    case 'delay':
      if (nums.length >= 2) Object.assign(settings, { cause: nums[0].name, effect: nums[1].name });
      understood = nums.length >= 2 ? `Does ${nums[0].name} affect ${nums[1].name} later?` : 'Delayed effects';
      break;
    case 'themes': {
      const text = mentionedColumns(question, ds, ['text', 'category'])[0];
      if (text) settings.column = text.name;
      understood = `Themes in ${text?.name ?? 'written answers'}`;
      break;
    }
    case 'returns':
      if (groups[0]) settings.customer = groups[0].name;
      understood = 'How many people come back';
      break;
    case 'groups':
      understood = 'Natural groups in the data';
      break;
    case 'funnel':
      understood = 'Where people drop off';
      break;
    default:
      break;
  }
  return { tool: rule.tool, settings, understood };
}

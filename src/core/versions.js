// Compare two versions of the same file (January's export vs February's): rows added,
// removed and changed, matched on an ID column when there is one.

const norm = (v) => String(v ?? '').trim();

/** A column that identifies rows in both files: unique, never blank, ideally called an ID. */
export function findKey(a, b) {
  const unique = (ds, name) => {
    const c = ds.columns.find((x) => x.name === name);
    if (!c) return false;
    const seen = new Set();
    for (const r of c.raw) {
      const v = norm(r);
      if (!v || seen.has(v)) return false;
      seen.add(v);
    }
    return true;
  };
  const shared = a.columns.map((c) => c.name).filter((n) => b.columns.some((c) => c.name === n));
  const candidates = shared.filter((n) => unique(a, n) && unique(b, n));
  return candidates.find((n) => /(^|[\s_])(id|code|number|no|key|ref|sku|email)$/i.test(n)) ?? candidates[0] ?? null;
}

/**
 * Returns { key, added, removed, changed, unchanged, columnsAdded, columnsRemoved, headers }.
 * added / removed are arrays of row objects ({ column: raw }); changed is
 * [{ key, changes: [{ column, from, to }] }]. Without a key, whole rows are compared.
 */
export function compareVersions(before, after, key = findKey(before, after)) {
  const namesA = before.columns.map((c) => c.name);
  const namesB = after.columns.map((c) => c.name);
  const shared = namesA.filter((n) => namesB.includes(n));
  const rowOf = (ds, i) => Object.fromEntries(ds.columns.map((c) => [c.name, norm(c.raw[i])]));
  const result = { key, added: [], removed: [], changed: [], unchanged: 0, columnsAdded: namesB.filter((n) => !namesA.includes(n)), columnsRemoved: namesA.filter((n) => !namesB.includes(n)), headers: namesB };
  if (key) {
    const ka = before.columns.find((c) => c.name === key).raw.map(norm);
    const kb = after.columns.find((c) => c.name === key).raw.map(norm);
    const indexA = new Map(ka.map((k, i) => [k, i]));
    const seenB = new Set();
    kb.forEach((k, j) => {
      seenB.add(k);
      if (!indexA.has(k)) return result.added.push(rowOf(after, j));
      const i = indexA.get(k);
      const changes = [];
      for (const n of shared) {
        const from = norm(before.columns.find((c) => c.name === n).raw[i]);
        const to = norm(after.columns.find((c) => c.name === n).raw[j]);
        if (from !== to) changes.push({ column: n, from, to });
      }
      if (changes.length) result.changed.push({ key: k, changes });
      else result.unchanged++;
    });
    ka.forEach((k, i) => { if (!seenB.has(k)) result.removed.push(rowOf(before, i)); });
  } else {
    const sig = (ds, i) => shared.map((n) => norm(ds.columns.find((c) => c.name === n).raw[i])).join('\u0001');
    const count = new Map();
    for (let i = 0; i < before.rowCount; i++) count.set(sig(before, i), [...(count.get(sig(before, i)) ?? []), i]);
    for (let j = 0; j < after.rowCount; j++) {
      const s = sig(after, j);
      const list = count.get(s);
      if (list?.length) {
        list.pop();
        result.unchanged++;
      } else result.added.push(rowOf(after, j));
    }
    for (const list of count.values()) for (const i of list) result.removed.push(rowOf(before, i));
  }
  return result;
}

export function describeComparison(r) {
  const parts = [`${r.added.length.toLocaleString('en-US')} new`, `${r.removed.length.toLocaleString('en-US')} removed`];
  if (r.key) parts.push(`${r.changed.length.toLocaleString('en-US')} changed`);
  parts.push(`${r.unchanged.toLocaleString('en-US')} the same`);
  return `${parts.join(', ')}${r.key ? ` (rows matched on ${r.key})` : ' (no ID column, so whole rows were compared)'}.`;
}

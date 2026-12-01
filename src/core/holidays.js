// Public holidays for a few countries, so unusual days and charts can say "Christmas Day"
// instead of leaving people to wonder. Dates are worked out for any year.

const iso = (y, m, d) => new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);

/** Easter Sunday (Gregorian, anonymous algorithm). */
export function easter(y) {
  const a = y % 19;
  const b = Math.floor(y / 100);
  const c = y % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return Date.UTC(y, month - 1, day);
}
const plusDays = (t, n) => new Date(t + n * 86400000).toISOString().slice(0, 10);
/** nth weekday (0 = Sunday) of a month; n = -1 for the last one. */
function nthWeekday(y, m, weekday, n) {
  if (n > 0) {
    const first = new Date(Date.UTC(y, m - 1, 1)).getUTCDay();
    return iso(y, m, 1 + ((weekday - first + 7) % 7) + (n - 1) * 7);
  }
  const lastDay = new Date(Date.UTC(y, m, 0));
  return iso(y, m, lastDay.getUTCDate() - ((lastDay.getUTCDay() - weekday + 7) % 7));
}
/**
 * A holiday on a Sunday is also observed on the Monday (South Africa); if that Monday is
 * already a holiday (Christmas on a Sunday), the next free day is used.
 */
function observeSunday(list) {
  const taken = new Set(list.map(([d]) => d));
  const out = [...list];
  for (const [date, name] of list) {
    if (new Date(`${date}T00:00:00Z`).getUTCDay() !== 0) continue;
    let day = plusDays(Date.parse(`${date}T00:00:00Z`), 1);
    while (taken.has(day)) day = plusDays(Date.parse(`${day}T00:00:00Z`), 1);
    taken.add(day);
    out.push([day, `${name} (observed)`]);
  }
  return out;
}

export const COUNTRIES = {
  ZA: { name: 'South Africa', days: (y) => observeSunday([
    [iso(y, 1, 1), "New Year's Day"], [iso(y, 3, 21), 'Human Rights Day'], [plusDays(easter(y), -2), 'Good Friday'], [plusDays(easter(y), 1), 'Family Day'],
    [iso(y, 4, 27), 'Freedom Day'], [iso(y, 5, 1), "Workers' Day"], [iso(y, 6, 16), 'Youth Day'], [iso(y, 8, 9), "National Women's Day"],
    [iso(y, 9, 24), 'Heritage Day'], [iso(y, 12, 16), 'Day of Reconciliation'], [iso(y, 12, 25), 'Christmas Day'], [iso(y, 12, 26), 'Day of Goodwill'],
  ]) },
  US: { name: 'United States', days: (y) => [
    [iso(y, 1, 1), "New Year's Day"], [nthWeekday(y, 1, 1, 3), 'Martin Luther King Jr. Day'], [nthWeekday(y, 2, 1, 3), "Presidents' Day"],
    [nthWeekday(y, 5, 1, -1), 'Memorial Day'], [iso(y, 6, 19), 'Juneteenth'], [iso(y, 7, 4), 'Independence Day'], [nthWeekday(y, 9, 1, 1), 'Labor Day'],
    [nthWeekday(y, 10, 1, 2), 'Columbus Day'], [iso(y, 11, 11), 'Veterans Day'], [nthWeekday(y, 11, 4, 4), 'Thanksgiving'], [iso(y, 12, 25), 'Christmas Day'],
  ] },
  GB: { name: 'United Kingdom (England)', days: (y) => [
    [iso(y, 1, 1), "New Year's Day"], [plusDays(easter(y), -2), 'Good Friday'], [plusDays(easter(y), 1), 'Easter Monday'],
    [nthWeekday(y, 5, 1, 1), 'Early May bank holiday'], [nthWeekday(y, 5, 1, -1), 'Spring bank holiday'], [nthWeekday(y, 8, 1, -1), 'Summer bank holiday'],
    [iso(y, 12, 25), 'Christmas Day'], [iso(y, 12, 26), 'Boxing Day'],
  ] },
  AU: { name: 'Australia (national)', days: (y) => [
    [iso(y, 1, 1), "New Year's Day"], [iso(y, 1, 26), 'Australia Day'], [plusDays(easter(y), -2), 'Good Friday'], [plusDays(easter(y), 1), 'Easter Monday'],
    [iso(y, 4, 25), 'Anzac Day'], [iso(y, 12, 25), 'Christmas Day'], [iso(y, 12, 26), 'Boxing Day'],
  ] },
  CA: { name: 'Canada (national)', days: (y) => [
    [iso(y, 1, 1), "New Year's Day"], [plusDays(easter(y), -2), 'Good Friday'], [iso(y, 7, 1), 'Canada Day'], [nthWeekday(y, 9, 1, 1), 'Labour Day'],
    [nthWeekday(y, 10, 1, 2), 'Thanksgiving'], [iso(y, 12, 25), 'Christmas Day'], [iso(y, 12, 26), 'Boxing Day'],
  ] },
};

/** Guess the country from the browser's language (en-ZA → ZA), or null. */
export function guessCountry(lang = globalThis.navigator?.language ?? '') {
  const region = /-([A-Z]{2})$/i.exec(lang)?.[1]?.toUpperCase();
  return COUNTRIES[region] ? region : null;
}

const cache = new Map();
/** The holiday name on a date ("YYYY-MM-DD" or ms), or null. */
export function holidayOn(date, country) {
  if (!country || !COUNTRIES[country]) return null;
  const day = typeof date === 'number' ? new Date(date).toISOString().slice(0, 10) : String(date).slice(0, 10);
  const y = +day.slice(0, 4);
  const k = `${country}:${y}`;
  if (!cache.has(k)) cache.set(k, new Map(COUNTRIES[country].days(y)));
  return cache.get(k).get(day) ?? null;
}

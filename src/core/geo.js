// Maps: country and US state outlines, name matching, and projection to SVG paths.
//
// Outlines (assets/geo, ISC licence, from Natural Earth and the US Census Bureau) load only
// when a map is first drawn. Name lists live here, so the chart builder can tell which map
// fits a column without loading anything.

/** Country names as they appear in the outline file. */
export const COUNTRY_NAMES = ["Fiji","Tanzania","W. Sahara","Canada","United States of America","Kazakhstan","Uzbekistan","Papua New Guinea","Indonesia","Argentina","Chile","Dem. Rep. Congo","Somalia","Kenya","Sudan","Chad","Haiti","Dominican Rep.","Russia","Bahamas","Falkland Is.","Norway","Greenland","Fr. S. Antarctic Lands","Timor-Leste","South Africa","Lesotho","Mexico","Uruguay","Brazil","Bolivia","Peru","Colombia","Panama","Costa Rica","Nicaragua","Honduras","El Salvador","Guatemala","Belize","Venezuela","Guyana","Suriname","France","Ecuador","Puerto Rico","Jamaica","Cuba","Zimbabwe","Botswana","Namibia","Senegal","Mali","Mauritania","Benin","Niger","Nigeria","Cameroon","Togo","Ghana","Côte d'Ivoire","Guinea","Guinea-Bissau","Liberia","Sierra Leone","Burkina Faso","Central African Rep.","Congo","Gabon","Eq. Guinea","Zambia","Malawi","Mozambique","eSwatini","Angola","Burundi","Israel","Lebanon","Madagascar","Palestine","Gambia","Tunisia","Algeria","Jordan","United Arab Emirates","Qatar","Kuwait","Iraq","Oman","Vanuatu","Cambodia","Thailand","Laos","Myanmar","Vietnam","North Korea","South Korea","Mongolia","India","Bangladesh","Bhutan","Nepal","Pakistan","Afghanistan","Tajikistan","Kyrgyzstan","Turkmenistan","Iran","Syria","Armenia","Sweden","Belarus","Ukraine","Poland","Austria","Hungary","Moldova","Romania","Lithuania","Latvia","Estonia","Germany","Bulgaria","Greece","Turkey","Albania","Croatia","Switzerland","Luxembourg","Belgium","Netherlands","Portugal","Spain","Ireland","New Caledonia","Solomon Is.","New Zealand","Australia","Sri Lanka","China","Taiwan","Italy","Denmark","United Kingdom","Iceland","Azerbaijan","Georgia","Philippines","Malaysia","Brunei","Slovenia","Finland","Slovakia","Czechia","Eritrea","Japan","Paraguay","Yemen","Saudi Arabia","Antarctica","N. Cyprus","Cyprus","Morocco","Egypt","Libya","Ethiopia","Djibouti","Somaliland","Uganda","Rwanda","Bosnia and Herz.","Macedonia","Serbia","Montenegro","Kosovo","Trinidad and Tobago","S. Sudan"];

// Other ways people write countries: short names, ISO codes, older names.
const COUNTRY_ALIASES = {
  'United States of America': ['usa', 'us', 'u.s.', 'u.s.a.', 'united states', 'america', 'united states of america'],
  'United Kingdom': ['uk', 'u.k.', 'gb', 'gbr', 'great britain', 'britain', 'england', 'scotland', 'wales', 'northern ireland'],
  'South Africa': ['za', 'zaf', 'rsa', 'republic of south africa'],
  Russia: ['ru', 'rus', 'russian federation'],
  China: ['cn', 'chn', "people's republic of china", 'prc'],
  India: ['in', 'ind'],
  Brazil: ['br', 'bra'],
  Canada: ['ca', 'can'],
  Australia: ['au', 'aus'],
  Germany: ['de', 'deu', 'deutschland'],
  France: ['fr', 'fra'],
  Italy: ['it', 'ita'],
  Spain: ['es', 'esp', 'españa'],
  Portugal: ['pt', 'prt'],
  Netherlands: ['nl', 'nld', 'holland', 'the netherlands'],
  Belgium: ['be', 'bel'],
  Switzerland: ['ch', 'che'],
  Sweden: ['se', 'swe'],
  Norway: ['no', 'nor'],
  Denmark: ['dk', 'dnk'],
  Finland: ['fi', 'fin'],
  Poland: ['pl', 'pol'],
  Ireland: ['ie', 'irl', 'republic of ireland', 'eire'],
  Austria: ['at', 'aut'],
  Greece: ['gr', 'grc'],
  Turkey: ['tr', 'tur', 'türkiye', 'turkiye'],
  Japan: ['jp', 'jpn'],
  'South Korea': ['kr', 'kor', 'korea', 'republic of korea', 'korea, south'],
  'North Korea': ['kp', 'prk', 'korea, north'],
  Mexico: ['mx', 'mex'],
  Argentina: ['ar', 'arg'],
  Chile: ['cl', 'chl'],
  Colombia: ['co', 'col'],
  Peru: ['pe', 'per'],
  Nigeria: ['ng', 'nga'],
  Kenya: ['ke', 'ken'],
  Egypt: ['eg', 'egy'],
  Morocco: ['ma', 'mar'],
  Ghana: ['gh', 'gha'],
  Ethiopia: ['et', 'eth'],
  Tanzania: ['tz', 'tza'],
  Uganda: ['ug', 'uga'],
  Zimbabwe: ['zw', 'zwe'],
  Zambia: ['zm', 'zmb'],
  Botswana: ['bw', 'bwa'],
  Namibia: ['na', 'nam'],
  Mozambique: ['mz', 'moz'],
  Lesotho: ['ls', 'lso'],
  eSwatini: ['sz', 'swz', 'swaziland', 'eswatini'],
  'Dem. Rep. Congo': ['cd', 'cod', 'drc', 'democratic republic of the congo', 'dr congo'],
  Congo: ['cg', 'cog', 'republic of the congo'],
  "Côte d'Ivoire": ['ci', 'civ', 'ivory coast', "cote d'ivoire"],
  'Saudi Arabia': ['sa', 'sau', 'ksa'],
  'United Arab Emirates': ['ae', 'are', 'uae'],
  Israel: ['il', 'isr'],
  Iran: ['ir', 'irn'],
  Pakistan: ['pk', 'pak'],
  Indonesia: ['id', 'idn'],
  Philippines: ['ph', 'phl'],
  Vietnam: ['vn', 'vnm', 'viet nam'],
  Thailand: ['th', 'tha'],
  Malaysia: ['my', 'mys'],
  'New Zealand': ['nz', 'nzl'],
  Czechia: ['cz', 'cze', 'czech republic'],
  'Bosnia and Herz.': ['ba', 'bih', 'bosnia and herzegovina', 'bosnia'],
  'Dominican Rep.': ['do', 'dom', 'dominican republic'],
  'Central African Rep.': ['cf', 'caf', 'central african republic'],
  'S. Sudan': ['ss', 'ssd', 'south sudan'],
  'W. Sahara': ['eh', 'esh', 'western sahara'],
  'Eq. Guinea': ['gq', 'gnq', 'equatorial guinea'],
  'Solomon Is.': ['sb', 'slb', 'solomon islands'],
  'Falkland Is.': ['fk', 'flk', 'falkland islands'],
  Ukraine: ['ua', 'ukr'],
  Romania: ['ro', 'rou'],
  Hungary: ['hu', 'hun'],
};

export const US_STATES = {
  AL: 'Alabama', AK: 'Alaska', AZ: 'Arizona', AR: 'Arkansas', CA: 'California', CO: 'Colorado', CT: 'Connecticut', DE: 'Delaware',
  DC: 'District of Columbia', FL: 'Florida', GA: 'Georgia', HI: 'Hawaii', ID: 'Idaho', IL: 'Illinois', IN: 'Indiana', IA: 'Iowa',
  KS: 'Kansas', KY: 'Kentucky', LA: 'Louisiana', ME: 'Maine', MD: 'Maryland', MA: 'Massachusetts', MI: 'Michigan', MN: 'Minnesota',
  MS: 'Mississippi', MO: 'Missouri', MT: 'Montana', NE: 'Nebraska', NV: 'Nevada', NH: 'New Hampshire', NJ: 'New Jersey',
  NM: 'New Mexico', NY: 'New York', NC: 'North Carolina', ND: 'North Dakota', OH: 'Ohio', OK: 'Oklahoma', OR: 'Oregon',
  PA: 'Pennsylvania', RI: 'Rhode Island', SC: 'South Carolina', SD: 'South Dakota', TN: 'Tennessee', TX: 'Texas', UT: 'Utah',
  VT: 'Vermont', VA: 'Virginia', WA: 'Washington', WV: 'West Virginia', WI: 'Wisconsin', WY: 'Wyoming',
};

const key = (s) => String(s ?? '').trim().toLowerCase().replace(/[.’']/g, (c) => (c === '.' ? '.' : "'")).replace(/\s+/g, ' ');
const countryIndex = new Map();
for (const n of COUNTRY_NAMES) countryIndex.set(key(n), n);
for (const [n, list] of Object.entries(COUNTRY_ALIASES)) for (const a of list) countryIndex.set(key(a), n);
const stateIndex = new Map();
for (const [abbr, n] of Object.entries(US_STATES)) {
  stateIndex.set(key(abbr), n);
  stateIndex.set(key(n), n);
}

/** The map shape a value refers to, or null. */
export function matchPlace(value, region) {
  const k = key(value);
  return (region === 'us' ? stateIndex : countryIndex).get(k) ?? null;
}

/** Which map fits a column of place names: 'world', 'us' or null (fewer than 60% match). */
export function detectRegion(values) {
  const distinct = [...new Set(values.filter((v) => v != null).map(String))].slice(0, 500);
  if (!distinct.length) return null;
  const share = (region) => distinct.filter((v) => matchPlace(v, region)).length / distinct.length;
  const us = share('us');
  const world = share('world');
  // Two-letter codes like "CA" are both a state and a country: more US matches wins.
  if (us >= 0.6 && us >= world) return 'us';
  if (world >= 0.6) return 'world';
  return null;
}

// ---------- outlines ----------

/** Decode TopoJSON (quantized arcs) into [{ name, polygons: [[ring [x,y]...]...] }]. */
export function decodeTopology(topo, objectName) {
  const { scale, translate } = topo.transform;
  const arcs = topo.arcs.map((arc) => {
    let x = 0;
    let y = 0;
    return arc.map(([dx, dy]) => [(x += dx) * scale[0] + translate[0], (y += dy) * scale[1] + translate[1]]);
  });
  const ring = (indexes) => {
    const out = [];
    for (const i of indexes) {
      const a = i < 0 ? [...arcs[~i]].reverse() : arcs[i];
      out.push(...(out.length ? a.slice(1) : a));
    }
    return out;
  };
  return topo.objects[objectName].geometries.map((g) => ({
    name: g.properties?.name ?? '',
    polygons: g.type === 'Polygon' ? [g.arcs.map(ring)] : g.type === 'MultiPolygon' ? g.arcs.map((p) => p.map(ring)) : [],
  }));
}

/** Equal Earth projection (keeps areas true; looks natural for world maps). Returns [x, y]. */
export function equalEarth(lon, lat) {
  const A1 = 1.340264;
  const A2 = -0.081106;
  const A3 = 0.000893;
  const A4 = 0.003796;
  const M = Math.sqrt(3) / 2;
  const l = (lon * Math.PI) / 180;
  const p = (lat * Math.PI) / 180;
  const t = Math.asin(M * Math.sin(p));
  const t2 = t * t;
  const t6 = t2 * t2 * t2;
  const x = (l * Math.cos(t)) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)));
  const y = t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2));
  return [x, -y];
}

/** SVG paths for each shape, fitted into width × height. */
export function shapesToPaths(shapes, region, width, height) {
  const project = region === 'world' ? (p) => equalEarth(p[0], p[1]) : (p) => p; // US file is already projected (y down)
  const projected = shapes.map((s) => ({ name: s.name, polygons: s.polygons.map((poly) => poly.map((r) => r.map(project))) }));
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  for (const s of projected) for (const poly of s.polygons) for (const r of poly) for (const [x, y] of r) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  const k = Math.min(width / (x1 - x0), height / (y1 - y0));
  const ox = (width - (x1 - x0) * k) / 2;
  const oy = (height - (y1 - y0) * k) / 2;
  const fx = (x) => (ox + (x - x0) * k).toFixed(1);
  const fy = (y) => (oy + (y - y0) * k).toFixed(1);
  // A ring that crosses the 180° line (Russia, Fiji) would draw a line across the whole map:
  // start a new piece there instead of joining the two sides.
  const jump = (width / (x1 - x0)) * (x1 - x0) * 0.5;
  const ringPath = (r) => {
    let d = '';
    let px = null;
    let broken = false;
    for (const [x, y] of r) {
      const sx = ox + (x - x0) * k;
      const cmd = px == null || Math.abs(sx - px) > jump ? 'M' : 'L';
      if (cmd === 'M' && px != null) broken = true;
      d += `${cmd}${fx(x)},${fy(y)}`;
      px = sx;
    }
    return broken ? d : `${d}Z`;
  };
  return projected.map((s) => ({ name: s.name, d: s.polygons.map((poly) => poly.map(ringPath).join('')).join('') }));
}

const FILES = { world: ['assets/geo/countries-110m.json', 'countries'], us: ['assets/geo/us-states-albers.json', 'states'] };
const loaded = new Map();

/** Load (once) and decode the outlines for a region. */
export function loadShapes(region) {
  if (!loaded.has(region)) {
    const [file, object] = FILES[region];
    loaded.set(region, fetch(file).then((r) => r.json()).then((topo) => decodeTopology(topo, object)));
  }
  return loaded.get(region);
}

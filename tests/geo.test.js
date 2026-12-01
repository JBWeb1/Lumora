import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { COUNTRY_NAMES, decodeTopology, detectRegion, equalEarth, matchPlace, shapesToPaths, US_STATES } from '../src/core/geo.js';

test('place names, codes and nicknames match the outlines', () => {
  assert.equal(matchPlace('USA', 'world'), 'United States of America');
  assert.equal(matchPlace(' south africa ', 'world'), 'South Africa');
  assert.equal(matchPlace('ZA', 'world'), 'South Africa');
  assert.equal(matchPlace('UK', 'world'), 'United Kingdom');
  assert.equal(matchPlace('Ivory Coast', 'world'), "Côte d'Ivoire");
  assert.equal(matchPlace('Atlantis', 'world'), null);
  assert.equal(matchPlace('ca', 'us'), 'California');
  assert.equal(matchPlace('New York', 'us'), 'New York');
  assert.equal(detectRegion(['TX', 'CA', 'NY', 'FL']), 'us');
  assert.equal(detectRegion(['Kenya', 'Nigeria', 'South Africa', 'Atlantis']), 'world');
  assert.equal(detectRegion(['red', 'green', 'blue']), null);
  assert.equal(Object.keys(US_STATES).length, 51);
});

test('outline files decode, and every name matches its own shape', () => {
  const world = decodeTopology(JSON.parse(readFileSync('assets/geo/countries-110m.json', 'utf8')), 'countries');
  assert.equal(world.length, COUNTRY_NAMES.length);
  assert.deepEqual(world.map((s) => s.name), COUNTRY_NAMES);
  const za = world.find((s) => s.name === 'South Africa');
  const lons = za.polygons.flat(2).map((p) => p[0]);
  assert.ok(Math.min(...lons) > 15 && Math.max(...lons) < 34, 'South Africa sits between 16°E and 33°E');
  const us = decodeTopology(JSON.parse(readFileSync('assets/geo/us-states-albers.json', 'utf8')), 'states');
  assert.equal(us.length, 51);
  for (const s of us) assert.equal(matchPlace(s.name, 'us'), s.name, s.name);
  const paths = shapesToPaths(world, 'world', 720, 380);
  assert.ok(paths.every((p) => /^M[\d.]+,[\d.]+/.test(p.d) || p.d === ''), 'paths are drawable');
  const nums = paths.flatMap((p) => p.d.match(/[\d.]+/g) ?? []).map(Number);
  assert.ok(Math.max(...nums) <= 720.1, 'fitted inside the chart');
});

test('equal earth projection is symmetric', () => {
  const [x1, y1] = equalEarth(30, 20);
  const [x2, y2] = equalEarth(-30, -20);
  assert.ok(Math.abs(x1 + x2) < 1e-12 && Math.abs(y1 + y2) < 1e-12);
});

test('a column of countries suggests and builds a map', async () => {
  const { datasetFromText } = await import('../src/core/infer.js');
  const { buildChartData, suggestChart } = await import('../src/core/chartspec.js');
  const d = datasetFromText('country,sales\nKenya,10\nKE,5\nSouth Africa,30\nAtlantis,2\nUSA,8\n', 'm.csv');
  assert.equal(suggestChart(d.columns[0], d.columns[1]).type, 'map');
  const m = buildChartData(d, [0, 1, 2, 3, 4], { type: 'map', x: 0, y: 1, agg: 'sum' });
  assert.equal(m.region, 'world');
  assert.deepEqual(m.places.map((p) => [p.place, p.value]), [['South Africa', 30], ['Kenya', 15], ['United States of America', 8]]);
  assert.deepEqual(m.unmatched, ['Atlantis']);
  assert.ok(buildChartData(d, [0], { type: 'map', x: 1 }).error);
});

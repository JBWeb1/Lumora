import test from 'node:test';
import assert from 'node:assert/strict';
import { datasetFromText } from '../src/core/infer.js';
import { sampleCSV } from '../src/core/samples.js';
import { routeQuestion, mentionedColumns } from '../src/core/route.js';

const coffee = datasetFromText(sampleCSV('coffee'), 'coffee.csv');

test('deep questions go to the right analysis with settings from the words', () => {
  const why = routeQuestion('Why did revenue drop in September by promotion?', coffee);
  assert.deepEqual(why, { tool: 'change', settings: { measure: 'revenue', by: 'promotion', to: '2024-09' }, understood: 'Why revenue changed in 2024-09, broken down by promotion' });
  assert.equal(routeQuestion('were there any unusual days for customers', coffee).settings.measure, 'customers');
  assert.equal(routeQuestion('what if temperature goes up, how many iced drinks?', coffee).settings.target, 'iced_drinks');
  assert.deepEqual(routeQuestion('does temperature affect pastries the next day', coffee).settings, { cause: 'temperature_c', effect: 'pastries' });
  assert.equal(routeQuestion('compare Sat vs Mon', coffee).settings.column, 'weekday');
  assert.deepEqual([routeQuestion('compare Sat vs Mon', coffee).settings.a, routeQuestion('compare Sat vs Mon', coffee).settings.b], ['Sat', 'Mon']);
  assert.equal(routeQuestion('is revenue growing?', coffee).tool, 'trend');
  assert.equal(routeQuestion('what makes up most of the revenue', coffee).tool, 'top');
  assert.equal(routeQuestion('where do people drop off', coffee).tool, 'funnel');
});

test('ordinary questions are left to the normal parser', () => {
  for (const q of ['average revenue by weekday', 'revenue vs temperature_c', 'how many rows where rainy is yes', 'revenue over time', '']) {
    assert.equal(routeQuestion(q, coffee), null, q);
  }
});

test('column mentions handle underscores and plurals', () => {
  assert.deepEqual(mentionedColumns('hot drinks and iced drink sales', coffee).map((c) => c.name), ['hot_drinks', 'iced_drinks']);
});

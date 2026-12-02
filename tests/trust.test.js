import test from 'node:test';
import assert from 'node:assert/strict';
import { decryptJSON, encryptJSON, isLocked } from '../src/core/crypto.js';

test('projects can be locked with a password', async () => {
  const project = { format: 'lumora-project', name: 'Salaries', data: { headers: ['name', 'pay'], rows: [['Ann', '100']] } };
  const locked = await encryptJSON(project, 'correct horse');
  assert.ok(isLocked(locked));
  assert.ok(!JSON.stringify(locked).includes('Salaries') && !JSON.stringify(locked).includes('Ann'), 'nothing readable inside');
  assert.deepEqual(await decryptJSON(locked, 'correct horse'), project);
  await assert.rejects(decryptJSON(locked, 'wrong'), /Wrong password/);
  const again = await encryptJSON(project, 'correct horse');
  assert.notEqual(again.data, locked.data, 'a fresh salt and IV every time');
  await assert.rejects(encryptJSON(project, ''), /Choose a password/);
});

import { cleanDictionary, describeEntry, dictionaryCsv, guessUnit } from '../src/core/dictionary.js';
import { backupSummary, buildBackup, isBackup, readBackup } from '../src/core/backup.js';
import { buildDataset } from '../src/core/infer.js';

test('data dictionary', () => {
  assert.equal(guessUnit('temperature_c'), '°C');
  assert.equal(guessUnit('weight_kg'), 'kg');
  assert.equal(guessUnit('revenue'), '');
  const dict = cleanDictionary({ revenue: { description: 'Money taken', unit: 'rand', source: '' }, gone: { description: 'x' }, empty: { description: ' ' } }, ['revenue', 'empty']);
  assert.deepEqual(dict, { revenue: { description: 'Money taken', unit: 'rand', source: '' } });
  assert.equal(describeEntry({ description: 'Money taken.', unit: 'rand', source: 'till' }), 'Money taken (rand). Source: till.');
  assert.equal(describeEntry({ description: '', unit: 'kg', source: '' }), 'Unit: kg.');
  const ds = buildDataset('t', ['revenue', 'note'], [['1', 'a, b']]);
  assert.equal(dictionaryCsv(ds, dict), 'column,type,description,unit,source\nrevenue,number,Money taken,rand,\nnote,category,,,\n');
});

test('backups keep valid projects and forms', () => {
  const project = { format: 'lumora-project', id: 'p1', name: 'A', data: { headers: ['x'], rows: [['1']] } };
  const b = buildBackup({ projects: [project, { format: 'other' }], forms: [{ form: { id: 'f1', fields: [] }, responses: [{}, {}] }, { form: {} }], appVersion: '1' });
  assert.ok(isBackup(b));
  const read = readBackup(JSON.parse(JSON.stringify(b)));
  assert.equal(read.projects.length, 1);
  assert.equal(read.forms.length, 1);
  assert.equal(backupSummary(read), '1 project and 1 form (2 answers)');
  assert.throws(() => readBackup({}), /backup/);
});

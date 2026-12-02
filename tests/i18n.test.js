import test from 'node:test';
import assert from 'node:assert/strict';
import { KEYS, LANGUAGES, pickLanguage, translations, translator } from '../src/core/i18n.js';

test('every language translates every key', () => {
  assert.equal(new Set(KEYS).size, KEYS.length, 'no duplicate keys');
  for (const { code } of LANGUAGES.slice(1)) {
    const list = translations(code);
    assert.equal(list.length, KEYS.length, `${code} has ${list.length} of ${KEYS.length}`);
    list.forEach((text, i) => {
      assert.ok(text && text.trim(), `${code} #${i} is empty`);
      // Leading symbols (emoji, arrows) and trailing spaces/arrows must survive translation.
      const lead = (s) => s.match(/^[^\p{L}¿]*/u)[0];
      assert.equal(lead(text), lead(KEYS[i]), `${code}: "${text}" keeps the symbol of "${KEYS[i]}"`);
      assert.equal(/\s$/.test(text), /\s$/.test(KEYS[i]), `${code}: "${text}" trailing space`);
    });
  }
});

test('translator matches whole text only', () => {
  const t = translator('es');
  assert.equal(t('Overview'), 'Resumen');
  assert.equal(t('  Overview '), '  Resumen ');
  assert.equal(t('Overview of sales'), 'Overview of sales');
  assert.equal(translator('en')('Overview'), 'Overview');
  assert.equal(pickLanguage(['af-ZA', 'en']), 'af');
  assert.equal(pickLanguage(['de-DE']), 'en');
});

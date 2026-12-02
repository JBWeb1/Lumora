// Every browser module must at least parse and link (catches duplicate imports and typos
// that unit tests of the pure core can't see, since app.js only runs in a browser).
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

test('browser modules parse', () => {
  for (const file of ['src/app.js', ...readdirSync('src/ui').map((f) => `src/ui/${f}`)]) {
    // --check only parses; duplicate declarations are syntax errors, so they fail here.
    const src = readFileSync(file, 'utf8');
    assert.doesNotThrow(() => execFileSync(process.execPath, ['--input-type=module', '--check'], { input: src, stdio: ['pipe', 'ignore', 'pipe'] }), file);
  }
});

test('app code never hides browser globals it relies on', () => {
  const src = readFileSync('src/app.js', 'utf8');
  for (const name of ['history', 'location', 'navigator', 'document', 'window', 'fetch', 'alert']) {
    assert.ok(!new RegExp(`^(?:const|let|var|function)\\s+${name}\\b`, 'm').test(src), `src/app.js declares a top-level "${name}", which hides the browser's own`);
  }
});

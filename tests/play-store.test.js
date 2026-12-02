import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';

const dir = new URL('../apps/android/play-store/', import.meta.url);

test('Play Store listing fits Google Play limits', () => {
  const listing = JSON.parse(readFileSync(new URL('listing.json', dir), 'utf8'));
  assert.ok(listing.title.length <= 30, `title is ${listing.title.length} characters (max 30)`);
  assert.ok(listing.shortDescription.length <= 80, `short description is ${listing.shortDescription.length} (max 80)`);
  const full = readFileSync(new URL('full-description.txt', dir), 'utf8');
  assert.ok(full.length <= 4000, `full description is ${full.length} (max 4000)`);
  assert.ok(existsSync(new URL('../../../privacy.html', dir)), 'privacy policy page exists');
});

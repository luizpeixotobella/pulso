import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { chooseLanguage, translator } from '../src/i18n/core.ts';
const read = name => JSON.parse(readFileSync(new URL(`../src/i18n/${name}.json`, import.meta.url), 'utf8'));

test('explicit preference, regional variants, quality and fallback', () => {
  assert.equal(chooseLanguage('de', 'fr-CA'), 'de');
  assert.equal(chooseLanguage('invalid', 'es-MX;q=0.4,fr-CA;q=0.9'), 'fr');
  assert.equal(chooseLanguage('', 'en;q=0,ru'), 'pt');
  assert.equal(chooseLanguage('constructor', 'es-AR'), 'es');
  assert.equal(translator('en', {}).t('Texto original'), 'Texto original');
});
test('all dictionaries cover the same messages, including client components', () => {
  const expected = Object.keys(read('en')).sort();
  for (const lang of ['en', 'es', 'de', 'fr']) {
    const catalog = read(lang);
    assert.deepEqual(Object.keys(catalog).sort(), expected);
    for (const key of [...expected, ...read('client-keys')]) {
      assert.ok(catalog[key]?.trim(), `${lang}: ${key}`);
      assert.doesNotMatch(catalog[key], /▁|<unk>|�/);
    }
  }
});

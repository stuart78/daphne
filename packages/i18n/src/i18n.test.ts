import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { en, type Key } from './en.js';
import { fr } from './fr.js';
import { LOCALES, formatNumber, pluralise, t, setLocale, translate } from './index.js';
import { NOTES } from './notes.js';
import { shellStrings } from './shell.js';

const keys = Object.keys(en) as Key[];
const placeholders = (s: string): string[] =>
  [...new Set(s.match(/\{\w+\}/g) ?? [])].sort();

test('every language has every key', () => {
  for (const { id } of LOCALES) {
    for (const key of keys) {
      const value = translate(id, key);
      assert.ok(value.length > 0, `${id} is missing ${key}`);
    }
  }
});

/**
 * The important one.
 *
 * A translation that drops `{path}` or renames it leaves the person reading a
 * sentence with a hole in it, and the typecheck cannot see inside a string.
 */
test('a translation keeps the placeholders the English has', () => {
  for (const key of keys) {
    assert.deepEqual(
      placeholders(fr[key]),
      placeholders(en[key]),
      `${key}: French has ${placeholders(fr[key]).join(' ') || 'none'}, ` +
        `English has ${placeholders(en[key]).join(' ') || 'none'}`,
    );
  }
});

test('a placeholder with no value is left visible rather than blanked', () => {
  assert.equal(translate('en', 'status.saved'), 'Saved to {path}');
  assert.equal(translate('en', 'status.saved', { path: '/tmp/a.daphne' }), 'Saved to /tmp/a.daphne');
});

test('English takes the singular only for one, French for anything under two', () => {
  assert.equal(pluralise('en', 'midi.notes', 0), '0 notes');
  assert.equal(pluralise('en', 'midi.notes', 1), '1 note');
  assert.equal(pluralise('en', 'midi.notes', 2), '2 notes');

  assert.equal(pluralise('fr-CA', 'midi.notes', 0), '0 note');
  assert.equal(pluralise('fr-CA', 'midi.notes', 1), '1 note');
  assert.equal(pluralise('fr-CA', 'midi.notes', 2), '2 notes');
});

test('numbers carry the language own decimal mark', () => {
  assert.equal(formatNumber('en', 1.25, 2), '1.25');
  assert.equal(formatNumber('fr-CA', 1.25, 2), '1,25');
  // Grouping off: a thin space inside 1000 would read as two numbers.
  assert.equal(formatNumber('fr-CA', 1000), '1000');
});

test('t follows the language the window was last set to', () => {
  setLocale('fr-CA');
  assert.equal(t('file.save'), 'Enregistrer');
  setLocale('en');
  assert.equal(t('file.save'), 'Save');
});

/**
 * The shell's JSON is generated and committed, so it can go stale in a commit
 * that edits a menu label and forgets to run the script.
 */
test('the shell JSON next to the Electron main process is up to date', async () => {
  const here = dirname(fileURLToPath(import.meta.url));
  for (const { id } of LOCALES) {
    const path = join(here, `../../shell/strings.${id}.json`);
    const onDisk = JSON.parse(await readFile(path, 'utf8')) as Record<string, string>;
    assert.deepEqual(
      onDisk,
      shellStrings(id),
      `strings.${id}.json is stale. Run: pnpm --filter @oramics/i18n run strings`,
    );
  }
});

test('the review notes point at keys that exist', () => {
  for (const key of Object.keys(NOTES)) {
    assert.ok(key in en, `notes.ts mentions ${key}, which is not a key`);
  }
});

/**
 * Tooltips describe the control, in the third person, as a sentence.
 *
 * The fault this catches is the noun-phrase fragment that answers a question
 * nobody asked: "How far the line bends the pitch", "A starting shape for
 * timbre 1". They read as captions rather than as a statement about what the
 * control does, and once a few creep in the whole set stops sounding alike.
 */
test('every tooltip is a sentence rather than a fragment', () => {
  const opener = /^(How|What|Which|A |An |The |One |Two )/;
  /*
   * Two other kinds of key end in `.title` and are labels rather than
   * tooltips: the title bar of a native save or open dialog ("Save
   * performance"), and the name printed at the head of a drawing sheet
   * ("Amplitude 1"). Neither takes a sentence.
   */
  const tooltips = keys.filter(
    (k) => k.endsWith('.title') && !k.startsWith('dialog.') && !k.startsWith('role.'),
  );
  for (const { id } of LOCALES) {
    for (const key of tooltips) {
      const value = translate(id, key);
      // The one-word names on the menu buttons: Theme, Clear, Language.
      if (!value.includes(' ')) continue;
      assert.ok(value.endsWith('.'), `${id} ${key} does not end in a full stop: ${value}`);
      assert.ok(!opener.test(value), `${id} ${key} reads as a fragment: ${value}`);
    }
  }
});

test('no dictionary string uses a dash as sentence punctuation', () => {
  // The SignalFunctionSet writing style. A hyphen inside a word or a range is
  // fine; an em or en dash is not.
  for (const { id } of LOCALES) {
    for (const key of keys) {
      const value = translate(id, key);
      assert.ok(!/[—–]/.test(value), `${id} ${key} contains a dash: ${value}`);
    }
  }
});

/**
 * The two Help menus cannot import one another, so this is what keeps them
 * honest. See links.ts for why there are two copies at all.
 */

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { HELP_LINKS } from './links.js';
import { SHELL_KEYS } from './shell.js';
import { en } from './en.js';
import { fr } from './fr.js';

const read = (path: string): string =>
  readFileSync(fileURLToPath(new URL(path, import.meta.url)), 'utf8');

const menu = read('../../shell/menu.cjs');
// The iOS allowlist. Swift cannot import this package either, so the same
// three strings are written out there and guarded here.
const bridge = read('../../ios/Daphne/Bridge.swift');

test('the Electron menu points at every canonical help link', () => {
  for (const { url } of HELP_LINKS) {
    assert.ok(
      menu.includes(`'${url}'`),
      `menu.cjs does not open ${url}. Add it, or take it out of HELP_LINKS.`,
    );
  }
});

test('the Electron menu names no address that is not a canonical help link', () => {
  // Every URL in the file, however it is written, not only the ones passed to
  // openExternal. HELP_URLS is also main.cjs's allowlist, so an address that
  // appears here and nowhere in HELP_LINKS is one the renderer could reach.
  const named = [...menu.matchAll(/https?:\/\/[^'"\s)]+/g)].map((m) => m[0]);
  const known = new Set(HELP_LINKS.map((link) => link.url));
  for (const url of named) {
    assert.ok(known.has(url), `menu.cjs names ${url}, which is not in HELP_LINKS.`);
  }
  assert.equal(new Set(named).size, HELP_LINKS.length, 'menu.cjs is missing a help link.');
});

test('every help link has a label the shell is given', () => {
  for (const { key } of HELP_LINKS) {
    assert.ok(SHELL_KEYS.includes(key), `${key} is not in SHELL_KEYS, so the menu gets no label.`);
    assert.ok(en[key], `${key} has no English label.`);
    assert.ok(fr[key], `${key} has no French label.`);
  }
});

test('the help links are https and carry no query string', () => {
  for (const { url } of HELP_LINKS) {
    const parsed = new URL(url);
    assert.equal(parsed.protocol, 'https:', `${url} is not https.`);
    assert.equal(parsed.search, '', `${url} carries a query string.`);
  }
});

test('the iOS bridge allows every canonical help link', () => {
  for (const { url } of HELP_LINKS) {
    assert.ok(
      bridge.includes(`"${url}"`),
      `Bridge.swift will refuse to open ${url}. Add it to helpLinks.`,
    );
  }
});

test('the iOS bridge allows nothing that is not a canonical help link', () => {
  const allowlist = bridge.split('helpLinks: Set<String> = [')[1]?.split(']')[0] ?? '';
  const named = [...allowlist.matchAll(/https?:\/\/[^"'\s)]+/g)].map((m) => m[0]);
  const known = new Set(HELP_LINKS.map((link) => link.url));
  assert.ok(named.length > 0, 'could not find the helpLinks allowlist in Bridge.swift.');
  for (const url of named) {
    assert.ok(known.has(url), `Bridge.swift allows ${url}, which is not in HELP_LINKS.`);
  }
  assert.equal(new Set(named).size, HELP_LINKS.length, 'Bridge.swift is missing a help link.');
});

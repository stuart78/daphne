/**
 * Turn the dictionaries into a CSV for review.
 *
 * The workshop leader gets a spreadsheet rather than a pull request, so the
 * columns are the ones a person needs to do the job: where the string appears,
 * what it says in English, what it says now in French, an empty column to write
 * the correction in, and an empty column for a comment. Anything they put in
 * "French (corrected)" comes back into `fr.ts` by hand, which is a minute's
 * work for a column of changes and keeps one source of truth in the repo.
 *
 *   pnpm --filter @oramics/i18n run sheet
 *   pnpm --filter @oramics/i18n run sheet -- out/somewhere-else.csv
 */

import { mkdir, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

import { en, type Key } from './en.js';
import { fr } from './fr.js';
import { NOTES } from './notes.js';

/**
 * A readable name per key prefix, so the spreadsheet can be sorted into the
 * order somebody would walk the app in. The first match wins, so the longer
 * prefixes come first.
 */
const SECTIONS: [prefix: string, section: string][] = [
  ['lang.', '01 Language'],
  ['transport.', '02 Transport'],
  ['bar.', '03 Top bar'],
  ['file.', '04 Open and save'],
  ['import.', '05 Import'],
  ['export.', '06 Export'],
  ['projector.', '07 Projector'],
  ['theme.', '08 Themes'],
  ['tool.', '09 Drawing tools'],
  ['clear.', '10 Clear'],
  ['reading.', '11 Reading'],
  ['fidelity.', '12 Fidelity switches'],
  ['zoom.', '13 Timeline and zoom'],
  ['lane.', '14 Strip names and hints'],
  ['vibrato.', '15 Vibrato strip'],
  ['reverb.', '16 Reverberation strip'],
  ['pitchmode.', '17 Pitch strip'],
  ['markmode.', '18 Marks'],
  ['tuning.', '19 Key and scale'],
  ['note.', '20 Note names'],
  ['scale.', '21 Scales'],
  ['timbre.', '22 Timbres'],
  ['preset.', '23 Presets'],
  ['slip.', '24 Slip'],
  ['status.', '25 Status line'],
  ['confirm.', '26 Confirmations'],
  ['error.', '27 Errors'],
  ['midi.', '28 MIDI import summary'],
  ['menu.', '29 Application menu'],
  ['dialog.', '30 File dialogs'],
  ['window.', '31 Window titles'],
  ['paper.', '32 Paper sizes'],
  ['sheet.', '33 Printed sheet labels'],
  ['role.', '34 Printed sheet copy'],
];

const sectionOf = (key: string): string =>
  SECTIONS.find(([prefix]) => key.startsWith(prefix))?.[1] ?? '35 Other';

/** The placeholders in a string, so a reviewer knows what has to survive. */
const placeholdersOf = (value: string): string =>
  [...new Set(value.match(/\{\w+\}/g) ?? [])].join(' ');

const COLUMNS = [
  'Section',
  'Key',
  'Where it appears',
  'English (new)',
  'English (was)',
  'French (proposed)',
  'French (corrected)',
  'Question for you',
  'Your comment',
  'Placeholders to keep',
] as const;

/** RFC 4180: double the quotes, and quote anything with a comma, quote or newline. */
const cell = (value: string): string =>
  /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

const row = (values: readonly string[]): string => values.map(cell).join(',');

export const buildCsv = (): string => {
  const keys = (Object.keys(en) as Key[]).sort((a, b) => {
    const sections = sectionOf(a).localeCompare(sectionOf(b));
    return sections !== 0 ? sections : a.localeCompare(b);
  });

  const lines = [row(COLUMNS)];
  for (const key of keys) {
    const note = NOTES[key];
    lines.push(
      row([
        sectionOf(key),
        key,
        note?.where ?? '',
        en[key],
        note?.was ?? '',
        fr[key],
        '',
        note?.ask ?? '',
        '',
        placeholdersOf(en[key]),
      ]),
    );
  }
  // A BOM, because Excel reads a CSV without one as Latin-1 and turns every
  // accented character in the French column into mojibake.
  return `﻿${lines.join('\r\n')}\r\n`;
};

/** The same rows as the CSV, for the review page to fetch. */
export const buildJson = (): string => {
  const keys = (Object.keys(en) as Key[]).sort((a, b) => {
    const sections = sectionOf(a).localeCompare(sectionOf(b));
    return sections !== 0 ? sections : a.localeCompare(b);
  });
  return JSON.stringify(
    keys.map((key) => {
      const note = NOTES[key];
      return {
        section: sectionOf(key),
        key,
        where: note?.where ?? '',
        en: en[key],
        was: note?.was ?? '',
        fr: fr[key],
        ask: note?.ask ?? '',
        vars: placeholdersOf(en[key]),
      };
    }),
    null,
    0,
  );
};

const main = async (): Promise<void> => {
  const target = process.argv[2] ?? 'out/daphne-fr-review.csv';
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, buildCsv(), 'utf8');
  const json = target.replace(/\.csv$/, '.json');
  await writeFile(json, `${buildJson()}\n`, 'utf8');
  const total = Object.keys(en).length;
  const asks = Object.values(NOTES).filter((n) => n?.ask).length;
  console.log(`${target}: ${total} strings, ${asks} with a question attached`);
  console.log(`${json}: the same rows, for the review page`);
};

if (process.argv[1]?.endsWith('sheet.ts')) await main();

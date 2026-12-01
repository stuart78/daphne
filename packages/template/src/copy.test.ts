/**
 * The printed copy has to fit the paper, in every language.
 *
 * Instruction lines are drawn one per line at a fixed size with no wrapping, so
 * a line that is too long runs off the sheet and nobody finds out until a
 * workshop has three hundred of them printed. French runs longer than English
 * for the same sentence, which is exactly the kind of thing a test should hold
 * rather than a reviewer's eye.
 *
 * The widths come from the real font at the real size, through pdf-lib, so this
 * measures what the renderer will actually draw.
 */

import assert from 'node:assert/strict';
import test from 'node:test';

import { PDFDocument, StandardFonts } from 'pdf-lib';

import { LOCALES, translate, type Locale } from '@oramics/i18n';

import { FIELD_RIGHT_MM, TEXT_LEFT_MM } from './geometry.js';
import { ROLES, roleCopy } from './roles.js';

const PT_PER_MM = 72 / 25.4;

/** Point sizes render.ts draws each of these at. */
const INSTRUCTION_PT = 6.4;
const BLURB_PT = 7.5;
const TITLE_PT = 15;

/** The instruction strip runs from the text margin to the right edge of the field. */
const INSTRUCTION_WIDTH_MM = FIELD_RIGHT_MM - TEXT_LEFT_MM;

/** The header blurb starts to the right of the lane number and stops at the write-in line. */
const BLURB_WIDTH_MM = 200 - (TEXT_LEFT_MM + 17);

const fonts = async (): Promise<{ regular: (s: string, pt: number) => number; bold: (s: string, pt: number) => number }> => {
  const doc = await PDFDocument.create();
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  return {
    regular: (s, pt) => regular.widthOfTextAtSize(s, pt) / PT_PER_MM,
    bold: (s, pt) => bold.widthOfTextAtSize(s, pt) / PT_PER_MM,
  };
};

const localeIds: Locale[] = LOCALES.map((l) => l.id);

test('every instruction line fits the footer strip, in every language', async () => {
  const { regular } = await fonts();
  for (const locale of localeIds) {
    for (const role of ROLES) {
      const copy = roleCopy(role, locale);
      // Four lines at 3.2 mm pitch is all the strip holds before the footer.
      assert.ok(
        copy.instructions.length <= 4,
        `${locale} ${role.id}: ${copy.instructions.length} instruction lines, 4 is the most that fit`,
      );
      copy.instructions.forEach((line, i) => {
        const mm = regular(line, INSTRUCTION_PT);
        assert.ok(
          mm <= INSTRUCTION_WIDTH_MM,
          `${locale} ${role.id} line ${i}: ${mm.toFixed(1)} mm wide, ` +
            `${INSTRUCTION_WIDTH_MM.toFixed(1)} mm available\n  ${line}`,
        );
      });
    }
  }
});

test('every header blurb fits beside the write-in line, in every language', async () => {
  const { regular } = await fonts();
  for (const locale of localeIds) {
    for (const role of ROLES) {
      const copy = roleCopy(role, locale);
      for (const [what, s] of [
        ['blurb', copy.blurb],
        ['historicalStrip', copy.historicalStrip],
      ] as const) {
        const mm = regular(s, BLURB_PT);
        assert.ok(
          mm <= BLURB_WIDTH_MM,
          `${locale} ${role.id} ${what}: ${mm.toFixed(1)} mm wide, ` +
            `${BLURB_WIDTH_MM.toFixed(1)} mm available\n  ${s}`,
        );
      }
    }
  }
});

test('every sheet title fits the header, in every language', async () => {
  const { bold } = await fonts();
  for (const locale of localeIds) {
    for (const role of ROLES) {
      const title = roleCopy(role, locale).title.toUpperCase();
      const mm = bold(title, TITLE_PT);
      assert.ok(
        mm <= BLURB_WIDTH_MM,
        `${locale} ${role.id} title: ${mm.toFixed(1)} mm wide, ${BLURB_WIDTH_MM.toFixed(1)} mm available\n  ${title}`,
      );
    }
  }
});

/**
 * The standard PDF fonts encode WinAnsi, which covers French but not
 * everything: the narrow no-breaking space U+202F is absent, and pdf-lib
 * throws when it meets a character it cannot encode. Catching that here names
 * the string, where catching it at render time only names the page.
 */
test('every printed string is encodable by the standard PDF fonts', async () => {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (const locale of localeIds) {
    for (const role of ROLES) {
      const copy = roleCopy(role, locale);
      const strings = [
        copy.title,
        copy.title.toUpperCase(),
        copy.blurb,
        copy.historicalStrip,
        copy.shortHint,
        ...copy.instructions,
        ...(copy.railLabels ?? []),
        ...copy.referenceLines.map((r) => r.label),
      ];
      for (const s of strings) {
        assert.doesNotThrow(
          () => font.widthOfTextAtSize(s, 10),
          `${locale} ${role.id}: cannot encode ${JSON.stringify(s)}`,
        );
      }
    }
  }
});

test('the French sheet labels carry no narrow no-breaking space', () => {
  for (const role of ROLES) {
    const copy = roleCopy(role, 'fr-CA');
    for (const s of [copy.blurb, copy.shortHint, ...copy.instructions]) {
      assert.ok(!s.includes(' '), `${role.id}: U+202F is not in WinAnsi: ${s}`);
    }
  }
});

test('French puts a no-breaking space before a colon and not before a question mark', () => {
  // The OQLF rule, applied by `spaced()` in the French dictionary.
  assert.ok(translate('fr-CA', 'theme.light.note').includes(' :'));
  assert.ok(!translate('fr-CA', 'confirm.clear').includes(' ?'));
  assert.ok(!translate('fr-CA', 'confirm.clear').includes(' ?'));
});

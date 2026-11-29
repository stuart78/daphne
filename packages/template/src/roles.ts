/**
 * The characteristics a lane can be assigned to.
 *
 * Strips 1-10 of the original machine map onto: three pitch "neume" strips,
 * four amplitude strips (one per timbre), vibrato, reverberation, and
 * transport. The four waveform slides were static painted glass rather than
 * moving film, so they get a sheet whose x axis is one cycle instead of time.
 *
 * Every sheet shares the same field rectangle regardless of role. That is
 * deliberate: the extractor then has exactly one geometry to recover, and the
 * role only decides how the values inside that rectangle are interpreted.
 *
 * A role holds no words. The printed title, blurb, hint, rail labels and
 * instruction lines come out of `@oramics/i18n`, because a sheet can be printed
 * in French while the window is in English. Ask for them with `roleCopy(role,
 * locale)`.
 */

import {
  formatNumber,
  translate,
  type Key,
  type Locale,
  type Params,
} from '@oramics/i18n';

export type FieldKind =
  /** 0 at the bottom rail, 1 at the top rail. */
  | 'unipolar'
  /** -1 at the bottom rail, +1 at the top, 0 on a heavy centre line. */
  | 'bipolar'
  /** Logarithmic frequency, labelled in both Hz and note names. */
  | 'logpitch'
  /** Binary-coded decimal cells — the faithful neume encoding. */
  | 'bcd'
  /** One cycle of a waveform: x is phase, not time. */
  | 'cycle'
  /** Twelve rows, one per semitone, C at the bottom. */
  | 'notes'
  /** Eight rows, one per octave, the lowest at the bottom. */
  | 'octaves';

export interface ReferenceLine {
  /** 0 = bottom rail, 1 = top rail. */
  at: number;
  label: string;
}

/** Translate one key in the locale a sheet is being printed in. */
type Tr = (key: Key, params?: Params) => string;

export interface RoleDef {
  /** Short code embedded in the QR. Uppercase alphanumeric for QR alnum mode. */
  id: string;
  kind: FieldKind;
  /**
   * Which `role.<family>.*` entries carry this role's words.
   *
   * The four amplitudes and the four waveform slides differ only by number, so
   * each set of four shares one family and fills `{n}` from `index`.
   */
  family: string;
  /** The `{n}` in a numbered family's title and blurb. */
  index?: number;
  /** How many `role.<family>.i0`, `i1`, ... instruction lines the footer has. */
  lines: number;
  /** Labels down the right-hand edge of the field, bottom rail first. */
  rails?: (tr: Tr, locale: Locale) => [bottom: string, top: string];
  referenceLines?: (tr: Tr, locale: Locale) => ReferenceLine[];
}

/** Everything a printed sheet needs to say, in one language. */
export interface RoleCopy {
  title: string;
  blurb: string;
  /** Which strip of the original machine this corresponds to, if any. */
  historicalStrip: string;
  /** One line, printed under the lane name on the combined sheet. */
  shortHint: string;
  /** Instructions, printed one per line in the footer strip of a solo sheet. */
  instructions: string[];
  railLabels: [bottom: string, top: string] | null;
  referenceLines: ReferenceLine[];
}

/**
 * The pitch lane runs linearly from 0 to this, in Hertz.
 *
 * The machine took pitch as a decimal number of cycles per second and its
 * relays switched resistor banks to suit, so frequency is proportional to the
 * painted number. Octaves are therefore unevenly spaced: 110 Hz sits a ninth of
 * the way up, 220 at a fifth, 440 at a little under half, 880 near the top.
 */
export const PITCH_MAX_HZ = 1000;

/** Octaves worth marking on the linear axis. */
export const PITCH_MARKS = [55, 110, 220, 440, 880] as const;

/**
 * Four digits — units, tens, hundreds and thousands of cycles per second —
 * and four tracks each, weighted 1-2-4-2 reading from the film's lower edge.
 *
 * Not 8-4-2-1. Wrench: "The track on the lower edge of the film does nought or
 * one; the next one up does nought and two; the next does nought and four; the
 * top-most track does nought and two again: hence, weighted binary." The four
 * weights sum to 9, so every decimal digit is reachable and several have two
 * paintings.
 */
export const NEUME = {
  digits: 4,
  /** Bottom edge first. */
  weights: [1, 2, 4, 2] as const,
  /**
   * One neume column per second. Wide enough to hand-write a frequency into,
   * and it makes the columns line up exactly with the major ticks on the
   * printed time ruler.
   */
  columnWidthMm: 10,
} as const;

export const ROLES: RoleDef[] = [
  ...[1, 2, 3, 4].map(
    (n): RoleDef => ({
      id: `AMP${n}`,
      kind: 'unipolar',
      family: 'AMP',
      index: n,
      lines: 4,
      rails: (tr) => [tr('sheet.silence'), tr('sheet.full')],
      referenceLines: () => [
        { at: 0.5, label: '-6 dB' },
        { at: 0.25, label: '-20 dB' },
      ],
    }),
  ),
  {
    id: 'PCH',
    kind: 'logpitch',
    family: 'PCH',
    lines: 4,
    rails: () => ['0 Hz', `${PITCH_MAX_HZ} Hz`],
  },
  {
    id: 'NOTE',
    kind: 'notes',
    family: 'NOTE',
    lines: 3,
    // The bottom and top rows of the twelve, named in the sheet's language.
    rails: (tr) => [tr('note.0'), tr('note.11')],
  },
  {
    id: 'OCT',
    kind: 'octaves',
    family: 'OCT',
    lines: 1,
    rails: () => ['1', '8'],
  },
  {
    id: 'NEU',
    kind: 'bcd',
    family: 'NEU',
    lines: 4,
  },
  {
    id: 'VIB',
    kind: 'unipolar',
    family: 'VIB',
    lines: 4,
    /*
     * The machine took the wobble itself off this strip, drawn as a wavy line.
     * Its film ran at 100 mm/s, so five wobbles a second was 20 mm of pen. This
     * sheet runs at a tenth of that to hold thirty seconds, which would make the
     * same wobble 2 mm, finer than a hand draws. So the height is the rate and
     * an oscillator does the wobbling. The drawn-wobble reading is still in the
     * app, under Bend.
     */
    rails: (tr) => [tr('sheet.still'), tr('sheet.fast')],
    referenceLines: (tr) => [
      { at: 0.2, label: tr('sheet.perSecond', { n: 2 }) },
      { at: 0.4, label: '4' },
      { at: 0.6, label: '6' },
      { at: 0.8, label: '8' },
    ],
  },
  {
    id: 'REV',
    kind: 'unipolar',
    family: 'REV',
    lines: 3,
    rails: (tr) => [tr('sheet.dry'), tr('sheet.wet')],
  },
  {
    id: 'TRN',
    kind: 'unipolar',
    family: 'TRN',
    lines: 4,
    // Decimals, so the mark has to follow the locale: 0,10x in French.
    rails: (_tr, locale) => [
      `${formatNumber(locale, 0.1, 2)}x`,
      `${formatNumber(locale, 2, 2)}x`,
    ],
    referenceLines: (tr, locale) => [
      { at: 0.5, label: `${formatNumber(locale, 1, 2)}x  ${tr('sheet.normal')}` },
    ],
  },
  ...[1, 2, 3, 4].map(
    (n): RoleDef => ({
      id: `WAV${n}`,
      kind: 'cycle',
      family: 'WAV',
      index: n,
      lines: 4,
      rails: () => ['-1', '+1'],
    }),
  ),
];

export const ROLES_BY_ID = new Map(ROLES.map((r) => [r.id, r]));

export const getRole = (id: string): RoleDef => {
  const role = ROLES_BY_ID.get(id.toUpperCase());
  if (!role) {
    throw new Error(
      `Unknown role "${id}". Known roles: ${ROLES.map((r) => r.id).join(', ')}`,
    );
  }
  return role;
};

/**
 * Which strip of the original machine a numbered amplitude corresponds to.
 *
 * The four amplitudes are strips 4 to 7, after the four pitch strips.
 */
const stripNumber = (role: RoleDef): number => 3 + (role.index ?? 0);

/** Everything a printed sheet has to say about one role, in one language. */
export const roleCopy = (role: RoleDef, locale: Locale): RoleCopy => {
  const tr: Tr = (key, params) =>
    translate(locale, key, { n: role.index ?? 0, strip: stripNumber(role), ...params });

  return {
    title: tr(`role.${role.family}.title` as Key),
    blurb: tr(`role.${role.family}.blurb` as Key),
    historicalStrip: tr(`role.${role.family}.strip` as Key),
    shortHint: tr(`role.${role.family}.hint` as Key),
    instructions: Array.from({ length: role.lines }, (_, i) =>
      tr(`role.${role.family}.i${i}` as Key),
    ),
    railLabels: role.rails?.(tr, locale) ?? null,
    referenceLines: role.referenceLines?.(tr, locale) ?? [],
  };
};

/**
 * Where a role's dashed reference rules sit, as heights from 0 to 1.
 *
 * The extractor needs the positions and never the labels, so this asks for the
 * copy in English and throws the words away. Every locale puts the rules at the
 * same heights, because the heights come from the machine rather than from the
 * language.
 */
export const referenceLineHeights = (role: RoleDef): number[] =>
  roleCopy(role, 'en').referenceLines.map((ref) => ref.at);

/** The ten film strips, in machine order — the default set for a full piece. */
export const FULL_MACHINE: string[] = [
  'NEU',
  'AMP1',
  'AMP2',
  'AMP3',
  'AMP4',
  'VIB',
  'REV',
  'TRN',
  'WAV1',
  'WAV2',
];

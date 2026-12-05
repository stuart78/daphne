/**
 * The one place a string is turned into words on screen or on paper.
 *
 * Two ways in, because the app and the sheet generator want different things.
 * The app has one language at a time, chosen by the person using it, so it
 * calls `t()` and the locale comes from a module variable. The sheet generator
 * runs as a command and can be asked for a French sheet while the window is in
 * English, so it calls `translate()` with the locale as an argument.
 *
 * Nothing here loads anything. Both locales are a few kilobytes of string and
 * they are bundled, so switching language is synchronous and works offline at a
 * workshop with no network.
 */

import { en, type Dict, type Key } from './en.js';
import { fr } from './fr.js';

export { en } from './en.js';
export { fr } from './fr.js';
export type { Dict, Key } from './en.js';
export { SHELL_KEYS, shellStrings, type ShellKey, type ShellStrings } from './shell.js';
export { HELP_LINKS, type HelpLink } from './links.js';

export type Locale = 'en' | 'fr-CA';

const DICTS: Record<Locale, Dict> = { en, 'fr-CA': fr };

/** The languages on offer, in the order the picker lists them. */
export const LOCALES: { id: Locale; nameKey: Key }[] = [
  { id: 'en', nameKey: 'lang.en' },
  { id: 'fr-CA', nameKey: 'lang.fr' },
];

export type Params = Record<string, string | number>;

/**
 * Fill `{name}` placeholders.
 *
 * A placeholder with no matching parameter is left as it stands rather than
 * blanked, so a missing value shows up as `{path}` in the interface instead of
 * quietly becoming an empty sentence.
 */
const fill = (template: string, params?: Params): string => {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (whole, name: string) =>
    name in params ? String(params[name]) : whole,
  );
};

/**
 * One string in one language.
 *
 * Falls back to English for a key the locale has not filled in. That cannot
 * happen through a normal build, because `Dict` requires every key and the
 * typecheck would fail, but a dictionary edited by hand between a workshop's
 * rehearsal and its first session should show English rather than a blank.
 */
export const translate = (locale: Locale, key: Key, params?: Params): string =>
  fill(DICTS[locale][key] ?? en[key], params);

/**
 * How many of a thing, in words.
 *
 * `stem` is a key without its `.one` or `.other` ending. English takes the
 * singular only for exactly one. French takes it for anything below two, so
 * zero is `0 note` and not `0 notes`.
 */
export const pluralise = (
  locale: Locale,
  stem: PluralStem,
  n: number,
  params?: Params,
): string => {
  const one = locale === 'en' ? n === 1 : Math.abs(n) < 2;
  return translate(locale, `${stem}.${one ? 'one' : 'other'}` as Key, { n, ...params });
};

type StemOf<K> = K extends `${infer S}.one` ? S : never;

/** Every key that has a `.one` and an `.other` form. */
export type PluralStem = StemOf<Key>;

/**
 * A number with the locale's own decimal mark.
 *
 * French writes a comma, so a speed of 1.25 has to read `1,25` or it looks like
 * a typo to a French reader. Grouping is off: these are single measurements and
 * a thin space inside `1 000 Hz` would only invite the question of what it was.
 */
export const formatNumber = (locale: Locale, value: number, digits = 0): string =>
  new Intl.NumberFormat(locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
    useGrouping: false,
  }).format(value);

/** Turn a browser or system language tag into one of the locales on offer. */
export const resolveLocale = (tag: string | undefined | null): Locale =>
  tag?.toLowerCase().startsWith('fr') ? 'fr-CA' : 'en';

// ---------------------------------------------------------------------------
// The app's current language
// ---------------------------------------------------------------------------

let active: Locale = 'en';

/**
 * Set the language for every later `t()`.
 *
 * Synchronous on purpose. React re-renders from a state update in the same
 * tick, so a component that calls `t()` during that render reads the new
 * language without a round trip through an effect.
 */
export const setLocale = (locale: Locale): void => {
  active = locale;
};

export const getLocale = (): Locale => active;

/** One string in the app's current language. */
export const t = (key: Key, params?: Params): string => translate(active, key, params);

/** How many of a thing, in the app's current language. */
export const tn = (stem: PluralStem, n: number, params?: Params): string =>
  pluralise(active, stem, n, params);

/** A number in the app's current language. */
export const tnum = (value: number, digits = 0): string => formatNumber(active, value, digits);

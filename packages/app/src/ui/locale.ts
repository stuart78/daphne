/**
 * Which language the window is in, and remembering it between launches.
 *
 * The same shape as theme.ts, and for the same reason: the choice is applied at
 * module scope, before `createRoot().render()`, so the first render is already
 * in the right language and nothing has to be thrown away and drawn again.
 *
 * The locale lives in a module variable inside `@oramics/i18n` rather than in
 * React state, because the strings are read from constants and helpers all over
 * the app and threading a context through every one of them would buy nothing.
 * `useLocale` keeps a copy in state purely to make a change re-render the tree.
 */

import { getLocale, resolveLocale, setLocale, type Locale } from '@oramics/i18n';
import { useState } from 'react';

/** Where the chosen language is kept, so it survives a quit. */
const STORED = 'daphne:lang';

const known = (value: string | null): value is Locale =>
  value === 'en' || value === 'fr-CA';

/**
 * What was chosen last, or whichever language the desktop is set to.
 *
 * A French desktop opens the app in French without anybody being told that the
 * option exists, which is the point: somebody at a workshop in Montreal should
 * not have to find a menu first.
 */
export const initialLocale = (): Locale => {
  try {
    const saved = window.localStorage?.getItem(STORED);
    if (known(saved)) return saved;
  } catch {
    // Private windows and locked-down shells can refuse storage. Not a reason
    // to come up without a language.
  }
  return resolveLocale(navigator.language);
};

/**
 * Switch language.
 *
 * Sets `lang` on the document as well, because the browser uses it to pick
 * hyphenation and quotation rules, and a screen reader uses it to pick a voice.
 */
export const applyLocale = (locale: Locale): void => {
  setLocale(locale);
  document.documentElement.lang = locale;
  try {
    window.localStorage?.setItem(STORED, locale);
  } catch {
    // As above: the language still applies, it just will not be remembered.
  }
};

// Applied here, at import, for the reason in the comment at the top.
applyLocale(initialLocale());

/**
 * The current language, and a setter that re-renders.
 *
 * `setLocale` inside `applyLocale` runs synchronously, so a component that
 * calls `t()` during the render this triggers already reads the new language.
 */
export const useLocale = (): [Locale, (next: Locale) => void] => {
  const [locale, remember] = useState<Locale>(getLocale);
  return [
    locale,
    (next: Locale) => {
      applyLocale(next);
      remember(next);
    },
  ];
};

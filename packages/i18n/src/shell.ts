/**
 * The strings the Electron main process needs, as a flat JSON-safe object.
 *
 * The main process cannot import this package: it is CommonJS, it runs before
 * any bundler, and the packaged app ships four files and no node_modules. So
 * the English and French sets are written out to JSON next to the shell by
 * `pnpm --filter @oramics/i18n run strings`, and the shell reads whichever one
 * matches the desktop language at launch. The renderer sends its own set over
 * IPC as soon as it is up, which is what makes the language picker work without
 * a relaunch.
 *
 * `shell.test.ts` fails if the committed JSON has drifted from the dictionary,
 * so the generated files cannot go stale unnoticed.
 */

import { translate, type Key, type Locale } from './index.js';

/** Every key the shell needs, and nothing else. */
export const SHELL_KEYS = [
  'menu.file',
  'menu.file.new',
  'menu.file.open',
  'menu.file.save',
  'menu.file.importScan',
  'menu.file.importMidi',
  'menu.file.blankLegal',
  'menu.file.blankLetter',
  'menu.file.exportPdf',
  'menu.file.exportWav',
  'menu.file.exportMidi',
  'menu.view',
  'menu.view.projector',
  'menu.view.zoomIn',
  'menu.view.zoomOut',
  'menu.view.zoomFit',
  'menu.view.theme',
  'menu.view.play',
  'menu.view.stop',
  'menu.view.pitchMode',
  'menu.view.markMode',
  'menu.help.manual',
  'menu.help.machine',
  'menu.help.github',
  'dialog.save.title',
  'dialog.open.title',
  'dialog.export.pdf',
  'dialog.export.wav',
  'dialog.export.midi',
  'dialog.filter.session',
  'dialog.filter.json',
  'dialog.filter.pdf',
  'dialog.filter.wav',
  'dialog.filter.midi',
  'window.projector',
] as const satisfies readonly Key[];

export type ShellKey = (typeof SHELL_KEYS)[number];

/** What the shell needs, in one language. */
export type ShellStrings = Record<ShellKey, string>;

export const shellStrings = (locale: Locale): ShellStrings =>
  Object.fromEntries(
    SHELL_KEYS.map((key) => [key, translate(locale, key)]),
  ) as ShellStrings;

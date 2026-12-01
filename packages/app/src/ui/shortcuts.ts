/**
 * Keyboard shortcuts as the person in front of the machine would write them.
 *
 * The tooltips used to spell out the Mac glyphs, so a Windows or Linux build
 * offered somebody a key they do not have. The accelerators themselves are
 * declared once in the shell's menu as `CmdOrCtrl`, and Electron binds the
 * right one; this is only about what the tooltip says.
 */

const isMac = (): boolean =>
  typeof navigator !== 'undefined' && /mac/i.test(navigator.platform || navigator.userAgent);

/** The platform's own name for the main modifier, for prose. */
export const MOD = (): string => (isMac() ? '⌘' : 'Ctrl');

/**
 * One shortcut, written out.
 *
 * `shortcut('N')` gives `⌘N` on a Mac and `Ctrl+N` elsewhere.
 * `shortcut('P', true)` adds shift: `⇧⌘P`, or `Ctrl+Shift+P`.
 */
export const shortcut = (key: string, shift = false): string =>
  isMac()
    ? `${shift ? '⇧' : ''}⌘${key}`
    : `Ctrl+${shift ? 'Shift+' : ''}${key}`;


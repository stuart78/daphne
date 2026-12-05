/**
 * Where the Help menu points.
 *
 * Here rather than beside either menu, because there are two menus: the
 * Electron application menu, built in `packages/shell/menu.cjs`, and the
 * question mark in the editor's own toolbar, which is what iOS and a plain
 * browser get. They have to agree, and the shell cannot import this module,
 * for the reasons `shell.ts` sets out.
 *
 * So the shell holds its own copy of these three strings and
 * `links.test.ts` fails if the two drift apart. Three URLs duplicated and
 * guarded is a better trade than a build step that exists to move three URLs.
 *
 * Not translated. The manual and the guide are written in English, and
 * sending a French reader to a URL that does not exist would be worse than
 * sending them to one that does.
 */

export interface HelpLink {
  /** The dictionary key for the label, in both menus. */
  readonly key: 'menu.help.manual' | 'menu.help.machine' | 'menu.help.github';
  readonly url: string;
}

export const HELP_LINKS: readonly HelpLink[] = [
  { key: 'menu.help.manual', url: 'https://signalfunctionset.com/projects/daphne/' },
  { key: 'menu.help.machine', url: 'https://signalfunctionset.com/guides/oramics-machine/' },
  { key: 'menu.help.github', url: 'https://github.com/stuart78/daphne' },
] as const;

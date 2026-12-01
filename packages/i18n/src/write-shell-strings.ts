/**
 * Write the shell's strings out as JSON.
 *
 *   pnpm --filter @oramics/i18n run strings
 *
 * The files are committed, because the Electron main process reads them at
 * launch and nothing builds them on the way into the package.
 */

import { writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { LOCALES } from './index.js';
import { shellStrings } from './shell.js';

const here = dirname(fileURLToPath(import.meta.url));
const shellDir = join(here, '../../shell');

for (const { id } of LOCALES) {
  const target = join(shellDir, `strings.${id}.json`);
  await writeFile(target, `${JSON.stringify(shellStrings(id), null, 2)}\n`, 'utf8');
  console.log(`wrote ${target}`);
}

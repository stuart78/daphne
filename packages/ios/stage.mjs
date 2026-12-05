/**
 * Copy the built renderer into the iOS package so the app bundle is
 * self-contained.
 *
 * The same reasoning as the Electron shell's stage.mjs: the project cannot
 * reach across the workspace into ../app/dist once it is an .ipa, and a folder
 * reference in the Xcode project needs the folder to exist before the project
 * is generated.
 */

import { cp, rm, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, '../app/dist');
const target = join(here, 'Daphne/web');

try {
  await stat(join(source, 'index.html'));
} catch {
  console.error(`No renderer build at ${source}\nRun \`pnpm --filter @oramics/app run build\` first.`);
  process.exit(1);
}

await rm(target, { recursive: true, force: true });
await cp(source, target, { recursive: true });
console.log(`staged renderer -> ${target}`);

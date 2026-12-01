/**
 * electron-builder configuration.
 *
 * This lives in a script rather than package.json so signing can depend on
 * whether credentials are actually present. A static config that always asks
 * for a hardened runtime fails outright on a machine with no certificate, which
 * would mean nobody could build the app without an Apple account.
 *
 * Two states, and nothing in between:
 *
 *   local      unsigned, for iterating on this machine. Opt in with
 *              CSC_IDENTITY_AUTO_DISCOVERY=false, as `build:dir` and
 *              `build:unsigned` do. Never leaves the machine.
 *   shippable  signed, hardened, notarised and stapled. Opens normally
 *              anywhere.
 *
 * There used to be a third state, signed but not notarised, which this script
 * produced silently whenever the notary credentials happened to be absent. It
 * looks finished and is not: Gatekeeper refuses it on any machine that has
 * never seen the app, exactly as it refuses an unsigned one. We do not ship
 * un-notarised builds, so a signing build now fails rather than quietly
 * handing back something that cannot go out.
 */

const signing = process.env.CSC_IDENTITY_AUTO_DISCOVERY !== 'false';

/*
 * Two ways to reach Apple's notary service, handled in notarize.cjs.
 *
 * APPLE_KEYCHAIN_PROFILE names a profile saved by `xcrun notarytool
 * store-credentials`, which keeps the app-specific password in the keychain
 * instead of on a command line. That is the one to use on a developer machine.
 * The three variables are the fallback, for CI, which has no keychain.
 */
const notarizeReady = Boolean(
  process.env.APPLE_KEYCHAIN_PROFILE ||
    (process.env.APPLE_ID && process.env.APPLE_APP_SPECIFIC_PASSWORD && process.env.APPLE_TEAM_ID),
);

if (process.platform === 'darwin') {
  if (!signing) {
    console.log('[daphne] macOS: signing disabled, building unsigned for local use only');
  } else if (!notarizeReady) {
    throw new Error(
      'Refusing to build an un-notarised macOS artifact.\n\n' +
        'A signed build goes out to other people, and Gatekeeper blocks it on every\n' +
        'machine that has not seen it before unless Apple has notarised it.\n\n' +
        'Store the credentials once, then name the profile when you build:\n' +
        '  xcrun notarytool store-credentials notary --apple-id <id> --team-id <team>\n' +
        '  APPLE_KEYCHAIN_PROFILE=notary pnpm dist\n\n' +
        'Or, where there is no keychain to read from, set all three:\n' +
        '  APPLE_ID, APPLE_TEAM_ID, APPLE_APP_SPECIFIC_PASSWORD\n\n' +
        'For a local build that will not be shared, use `pnpm --filter @oramics/shell\n' +
        'run build:dir`, which sets CSC_IDENTITY_AUTO_DISCOVERY=false.',
    );
  } else {
    console.log('[daphne] macOS: signing and notarising');
  }
}

module.exports = {
  appId: 'net.oramics.daphne',
  productName: 'Daphne',
  copyright: 'After Daphne Oram',
  directories: {
    output: 'release',
    buildResources: 'build-resources',
  },
  // No node_modules: Vite has already bundled everything the renderer uses and
  // the shell has no runtime dependencies.
  //
  // A glob rather than a list of names. Naming each file meant that adding
  // menu.cjs shipped a build whose main process died on `require` at startup,
  // and nothing caught it, because the app runs fine from source where the file
  // is simply there on disk.
  files: ['*.cjs', 'strings.*.json', 'renderer/**/*', 'package.json'],
  // Notarising is done in the hook rather than by electron-builder, so that a
  // keychain profile can be used instead of a password in the environment.
  afterSign: 'notarize.cjs',
  publish: [{ provider: 'github', owner: 'stuart78', repo: 'daphne' }],

  mac: {
    category: 'public.app-category.music',
    target: [
      { target: 'dmg', arch: ['arm64', 'x64'] },
      { target: 'zip', arch: ['arm64', 'x64'] },
    ],
    darkModeSupport: true,
    // Notarising requires the hardened runtime, and the hardened runtime
    // requires the entitlements in build-resources.
    hardenedRuntime: signing,
    entitlements: 'build-resources/entitlements.mac.plist',
    entitlementsInherit: 'build-resources/entitlements.mac.plist',
    // Skips a `spctl` check that fails on an unnotarised build and stops the
    // packaging step before the notary ever runs.
    gatekeeperAssess: false,
    ...(signing ? {} : { identity: null }),
    // Always false: notarize.cjs does it, so that the credentials can come
    // from the keychain. Leaving this true would notarise twice.
    notarize: false,
  },

  dmg: {
    title: 'Daphne ${version}',
  },

  win: {
    target: [
      { target: 'nsis', arch: ['x64'] },
      { target: 'zip', arch: ['x64', 'arm64'] },
    ],
  },

  nsis: {
    oneClick: false,
    allowToChangeInstallationDirectory: true,
  },

  linux: {
    category: 'AudioVideo',
    target: [
      { target: 'AppImage', arch: ['x64'] },
      { target: 'tar.gz', arch: ['x64', 'arm64'] },
    ],
    // Defaults to ${name}, which is the scoped workspace package name.
    artifactName: '${productName}-${version}-${arch}.${ext}',
  },
};

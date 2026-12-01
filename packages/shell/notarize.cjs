/**
 * Notarise and staple, after electron-builder has signed.
 *
 * electron-builder's own `notarize: true` reads APPLE_ID,
 * APPLE_APP_SPECIFIC_PASSWORD and APPLE_TEAM_ID from the environment and
 * accepts nothing else, which puts an app-specific password on a command line
 * every time anybody cuts a release. @electron/notarize itself also takes a
 * notarytool keychain profile, so this hook calls it directly and the password
 * stays in the keychain where `xcrun notarytool store-credentials` put it.
 *
 * Store one once:
 *
 *   xcrun notarytool store-credentials notary \
 *     --apple-id "<the Apple ID owning the signing team>" --team-id <team>
 *
 * Then build with APPLE_KEYCHAIN_PROFILE=notary. The three environment
 * variables still work for CI, where there is no keychain to read.
 *
 * notarize() submits, waits, and staples the ticket to the .app. Stapling
 * before the dmg and zip are built is what puts the ticket inside the copy
 * people actually drag out, so the app opens even on a machine that is offline
 * the first time it runs.
 */

const { notarize } = require('@electron/notarize');

module.exports = async (context) => {
  if (context.electronPlatformName !== 'darwin') return;

  // The unsigned local build opts out of signing, so there is nothing to
  // notarise and nothing that will leave this machine.
  if (process.env.CSC_IDENTITY_AUTO_DISCOVERY === 'false') return;

  const appPath = `${context.appOutDir}/${context.packager.appInfo.productFilename}.app`;
  const profile = process.env.APPLE_KEYCHAIN_PROFILE;

  const credentials = profile
    ? { keychainProfile: profile }
    : {
        appleId: process.env.APPLE_ID,
        appleIdPassword: process.env.APPLE_APP_SPECIFIC_PASSWORD,
        teamId: process.env.APPLE_TEAM_ID,
      };

  console.log(
    `[daphne] notarising ${appPath} with ` +
      (profile ? `keychain profile "${profile}"` : `Apple ID ${process.env.APPLE_ID}`),
  );

  // Minutes, not seconds: the notary service queues the submission.
  await notarize({ appPath, ...credentials });

  console.log(`[daphne] notarised and stapled ${appPath}`);
};

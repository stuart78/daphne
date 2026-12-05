/**
 * Anonymous usage counts, through TelemetryDeck.
 *
 * What this is for: knowing whether the thing is used, and which parts of it,
 * because the answer decides what gets built next. It is not for knowing who
 * used it, and the signals below are named so that reading the list tells you
 * everything that leaves the machine.
 *
 * What never leaves: anything drawn, any file name, any path, any text typed,
 * and any identifier belonging to a person. The parameters are a handful of
 * enumerated strings, all of them listed in this file.
 *
 * Three ways this stays switched off:
 *
 *  - No app ID at build time. `VITE_TELEMETRYDECK_APP_ID` is not in the
 *    repository, so a clone builds an app that sends nothing, and so does a
 *    development build unless someone sets it deliberately.
 *  - Running inside the iOS shell, where the Swift SDK is already reporting
 *    and a second report would count every launch twice.
 *  - The person said no. The Help menu carries the switch and the answer is
 *    kept on the device.
 */

import TelemetryDeck from '@telemetrydeck/sdk';

/** Every signal this app can send. The whole vocabulary, in one place. */
export type Signal =
  | 'App.launched'
  | 'Performance.played'
  | 'Performance.exported'
  | 'Performance.imported';

/** The parameters any signal may carry. Enumerated, never free text. */
export interface SignalParameters {
  /** For exports: what was written. For imports: what was read. */
  kind?: 'wav' | 'midi' | 'pdf' | 'blank' | 'scan' | 'session';
}

const OPT_OUT_KEY = 'daphne:telemetry';
const INSTALL_KEY = 'daphne:install';

const appID = import.meta.env.VITE_TELEMETRYDECK_APP_ID;

/**
 * Whether this build can report at all, before asking what the person wants.
 *
 * iOS is excluded here rather than at each call: the native side sends
 * `App.launched` itself, from a process that knows the real app version and
 * keeps reporting when the web view is asleep.
 */
const onIOS = window.oramics?.platform === 'ios';

const possible = Boolean(appID) && !onIOS;

const read = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key);
  } catch {
    // Storage can be refused, in which case there is nowhere to keep either
    // the answer or the installation id, and sending nothing is the only
    // honest reading of both.
    return null;
  }
};

const write = (key: string, value: string): void => {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // As above.
  }
};

/**
 * Has the person turned it off? Off only when they said so.
 *
 * Read on iOS too, even though nothing in this file sends anything there,
 * because the Help menu draws its tick from this and the answer is the same
 * answer either way.
 */
export const telemetryEnabled = (): boolean =>
  (possible || onIOS) && read(OPT_OUT_KEY) !== 'off';

export const setTelemetryEnabled = (on: boolean): void => {
  write(OPT_OUT_KEY, on ? 'on' : 'off');
  // The native side keeps its own copy, in UserDefaults, because it reports
  // the launch before the page exists to be asked. This is the only moment
  // the two can be put back in step.
  window.oramics?.setTelemetryEnabled?.(on);
};

/**
 * Whether to offer the switch at all.
 *
 * True on iOS whatever this build knows, because the Swift side is the one
 * reporting there and the page cannot see whether it was given an app id. A
 * switch that does nothing is a smaller fault than a native reporter with no
 * way to turn it off.
 */
export const telemetryPossible = (): boolean => possible || onIOS;

/**
 * A random id for this installation, so two launches can be told to be the
 * same copy of the app without anything about the person being involved.
 *
 * TelemetryDeck hashes whatever it is given, but hashing an email still
 * identifies somebody. A value that was random to begin with cannot.
 */
const installationID = (): string => {
  const kept = read(INSTALL_KEY);
  if (kept) return kept;
  const made = crypto.randomUUID();
  write(INSTALL_KEY, made);
  return made;
};

let client: TelemetryDeck | null = null;

/**
 * The client, or null when this page is not the one doing the reporting.
 *
 * `possible` as well as `telemetryEnabled`, and the two are not the same
 * question. `telemetryEnabled` is what the person chose, and it is true on
 * iOS so the Help menu can draw a tick, even though the Swift side is what
 * reports there. Building a client on that alone asks for an app ID this
 * build was never given.
 */
const deck = (): TelemetryDeck | null => {
  if (!possible || !telemetryEnabled()) return null;
  try {
    client ??= new TelemetryDeck({
      appID: appID!,
      clientUser: installationID(),
      // A development build should not move the numbers for a released one.
      testMode: import.meta.env.DEV,
    });
  } catch {
    // Nothing here is worth an editor that will not open. Whatever went
    // wrong, the answer is the same: stop trying, and let the instrument run.
    return null;
  }
  return client;
};

/**
 * Report one thing, and never let it matter whether it worked.
 *
 * Nothing in the editor waits on this and nothing changes if it fails. A
 * workshop runs in a room with no network, and a rejected request must not
 * reach a console the audience can see, let alone an error boundary.
 */
export const signal = (name: Signal, parameters: SignalParameters = {}): void => {
  try {
    const client = deck();
    if (!client) return;
    void client
      .signal(name, { ...parameters, shell: window.oramics?.platform ?? 'browser' })
      .catch(() => {});
  } catch {
    // Synchronous as well as asynchronous. This is called from a render
    // effect, and a throw here took the whole editor down once already.
  }
};

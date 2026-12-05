/// <reference types="vite/client" />

interface ImportMetaEnv {
  /**
   * The TelemetryDeck app to report to.
   *
   * Deliberately not in the repository. A build without it sends nothing,
   * which is what a clone, a fork and an ordinary `pnpm dev` should all do.
   * The release build is given it through the environment.
   */
  readonly VITE_TELEMETRYDECK_APP_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

import type { ShellStrings } from '@oramics/i18n';

/** The surface the Electron preload exposes. Absent when running in a plain browser. */
export interface OramicsShell {
  /** Show a save dialog and write an export. Returns the path, or null if cancelled. */
  saveFile: (bytes: Uint8Array, name: string, kind: 'pdf' | 'wav' | 'mid') => Promise<string | null>;
  /** Show a save dialog and write the performance file. Null if cancelled. */
  saveSession: (text: string) => Promise<string | null>;
  /** Show an open dialog and read a performance file. Null if cancelled. */
  openSession: () => Promise<{ path: string; text: string } | null>;
  /** Open or close the projector window on the external display. */
  toggleProjector: () => Promise<boolean>;
  /**
   * Tell main what language the window is in.
   *
   * Main rebuilds the application menu from these and uses them for the save
   * and open dialogs, so the native chrome follows the picker in the window.
   */
  setStrings: (strings: ShellStrings) => Promise<void>;
  /** Keep the working session for next launch. */
  autosave: (text: string) => Promise<void>;
  /** The same, blocking, for when the window is closing. */
  autosaveNow: (text: string) => void;
  /** The session kept from last time, or null. */
  restore: () => Promise<string | null>;
  /** The colour to paint the window before the page loads next launch. */
  rememberBackground: (colour: string) => void;
  /** Send to the projector window, if it is open. */
  projectorPost: (message: unknown) => void;
  /** In the projector: receive from the editor, asking for everything first. */
  onProjector: (handler: (message: unknown) => void) => () => void;
  /** Subscribe to menu commands. Returns an unsubscribe function. */
  onCommand: (handler: (command: ShellCommand) => void) => () => void;
}

/** What the menu can ask the editor window to do. */
export type ShellCommand =
  | 'open'
  | 'save'
  | 'export-pdf'
  | 'export-blank'
  | 'export-blank-letter'
  | 'import-scan'
  | 'import-midi'
  | 'zoom-in'
  | 'zoom-out'
  | 'zoom-fit'
  | 'theme'
  | 'pitch-mode'
  | 'mark-mode'
  | 'play-stop'
  | 'stop'
  | 'export-wav'
  | 'export-midi'
  | 'projector-ready'
  | 'clear';

declare global {
  interface Window {
    oramics?: OramicsShell;
  }
}

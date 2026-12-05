const { contextBridge, ipcRenderer } = require('electron');

/**
 * The whole surface the renderer gets. Every file call either opens a dialog the
 * user has to answer or touches the one autosave file at a fixed path. No
 * filesystem, no shell, no node globals leak across.
 */
contextBridge.exposeInMainWorld('oramics', {
  platform: 'electron',

  saveFile: (bytes, name, kind) => ipcRenderer.invoke('oramics:save-file', bytes, name, kind),
  saveSession: (text) => ipcRenderer.invoke('oramics:save-session', text),
  openSession: () => ipcRenderer.invoke('oramics:open-session'),
  toggleProjector: () => ipcRenderer.invoke('oramics:toggle-projector'),

  // The language the window is in. Main rebuilds the menu from it and uses it
  // for the save and open dialogs.
  setStrings: (strings) => ipcRenderer.invoke('oramics:set-strings', strings),

  // The working session, kept between launches in the app's own data folder.
  // Not a dialog: the one file this writes is the app's, at a fixed path.
  autosave: (text) => ipcRenderer.invoke('oramics:autosave', text),
  autosaveNow: (text) => ipcRenderer.sendSync('oramics:autosave-sync', text),
  restore: () => ipcRenderer.invoke('oramics:restore'),
  rememberBackground: (colour) => ipcRenderer.send('oramics:window-colour', colour),

  // Editor to projector, relayed by main.
  projectorPost: (message) => ipcRenderer.send('oramics:projector', message),
  onProjector: (handler) => {
    const listener = (_event, message) => handler(message);
    ipcRenderer.on('oramics:projector', listener);
    ipcRenderer.send('oramics:projector-hello');
    return () => ipcRenderer.removeListener('oramics:projector', listener);
  },

  // The editor has rendered. Nothing to do here: the window is already up and
  // index.html's own splash covered the gap. Defined so the surface the page
  // sees is the same on both shells, which is what lets the renderer be one
  // build. iOS is where this does something.
  pageReady: () => {},

  // Only ever called with one of the Help links. Main checks the address
  // against its own allowlist and ignores anything else, so this cannot be
  // turned into a way out of the sandbox by a crafted performance file.
  openExternal: (url) => ipcRenderer.send('oramics:open-external', url),

  // Menu commands travel the other way. Only the command name crosses, never
  // an event object, so nothing from the main process leaks into the page.
  onCommand: (handler) => {
    const listener = (_event, command) => handler(command);
    ipcRenderer.on('oramics:command', listener);
    return () => ipcRenderer.removeListener('oramics:command', listener);
  },
});

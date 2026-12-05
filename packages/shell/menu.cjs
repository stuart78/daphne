/**
 * The application menu.
 *
 * Everything here is a message to the renderer rather than work done in main.
 * The renderer owns the session — the lanes, the slides, the settings — so it
 * has to be the one that decides what saving means. Main only knows how to put
 * a dialog on screen and touch the disk.
 *
 * Setting a menu at all replaces Electron's default, so the standard roles have
 * to be listed back out or the window loses copy, paste, close and quit.
 *
 * The labels are passed in rather than written here. At launch they come from
 * the JSON next to this file that matches the desktop language, and the
 * renderer sends its own set the moment it is up, so picking a language in the
 * window rebuilds the menu without a relaunch. The items declared with a
 * `role` keep Electron's own translations and are left alone.
 */

const { Menu, app, shell } = require('electron');

const isMac = process.platform === 'darwin';

/**
 * @param {(command: string) => void} send Deliver a command to the editor window.
 * @param {Record<string, string>} s Labels, keyed as in the dictionary.
 * @returns {Electron.Menu}
 */
const buildMenu = (send, s) => {
  /** @type {Electron.MenuItemConstructorOptions} */
  const fileMenu = {
    label: s['menu.file'],
    submenu: [
      { label: s['menu.file.new'], accelerator: 'CmdOrCtrl+N', click: () => send('clear') },
      { label: s['menu.file.open'], accelerator: 'CmdOrCtrl+O', click: () => send('open') },
      { label: s['menu.file.save'], accelerator: 'CmdOrCtrl+S', click: () => send('save') },
      { type: 'separator' },
      {
        label: s['menu.file.importScan'],
        accelerator: 'Shift+CmdOrCtrl+I',
        click: () => send('import-scan'),
      },
      {
        label: s['menu.file.importMidi'],
        accelerator: 'Shift+CmdOrCtrl+M',
        click: () => send('import-midi'),
      },
      {
        label: s['menu.file.blankLegal'],
        accelerator: 'Shift+CmdOrCtrl+N',
        click: () => send('export-blank'),
      },
      { label: s['menu.file.blankLetter'], click: () => send('export-blank-letter') },
      {
        label: s['menu.file.exportPdf'],
        accelerator: 'Shift+CmdOrCtrl+E',
        click: () => send('export-pdf'),
      },
      {
        label: s['menu.file.exportWav'],
        accelerator: 'Shift+CmdOrCtrl+A',
        click: () => send('export-wav'),
      },
      { label: s['menu.file.exportMidi'], click: () => send('export-midi') },
      // Windows and Linux have no application menu to hang Quit off.
      ...(isMac ? [] : [{ type: 'separator' }, { role: 'quit' }]),
    ],
  };

  /** @type {Electron.MenuItemConstructorOptions} */
  const viewMenu = {
    label: s['menu.view'],
    submenu: [
      {
        label: s['menu.view.projector'],
        accelerator: 'Shift+CmdOrCtrl+P',
        click: () => send('projector'),
      },
      { type: 'separator' },
      // Bound to the timeline rather than to page zoom. This app has one thing
      // you zoom, and it is not the interface.
      { label: s['menu.view.zoomIn'], accelerator: 'CmdOrCtrl+Plus', click: () => send('zoom-in') },
      { label: s['menu.view.zoomOut'], accelerator: 'CmdOrCtrl+-', click: () => send('zoom-out') },
      { label: s['menu.view.zoomFit'], accelerator: 'CmdOrCtrl+0', click: () => send('zoom-fit') },
      { type: 'separator' },
      { label: s['menu.view.theme'], accelerator: 'CmdOrCtrl+D', click: () => send('theme') },
      { type: 'separator' },
      // Shown for discovery only. The page handles Space itself so that it
      // still types into the key and scale pickers.
      {
        label: s['menu.view.play'],
        accelerator: 'Space',
        registerAccelerator: false,
        click: () => send('play-stop'),
      },
      {
        label: s['menu.view.stop'],
        accelerator: 'Shift+Space',
        registerAccelerator: false,
        click: () => send('stop'),
      },
      {
        label: s['menu.view.pitchMode'],
        accelerator: 'Shift+CmdOrCtrl+H',
        click: () => send('pitch-mode'),
      },
      {
        label: s['menu.view.markMode'],
        accelerator: 'Shift+CmdOrCtrl+L',
        click: () => send('mark-mode'),
      },
      { type: 'separator' },
      { role: 'reload' },
      { role: 'toggleDevTools' },
      { role: 'togglefullscreen' },
    ],
  };

  return Menu.buildFromTemplate([
    ...(isMac ? [{ role: 'appMenu' }] : []),
    fileMenu,
    { role: 'editMenu' },
    viewMenu,
    { role: 'windowMenu' },
    {
      role: 'help',
      // The same three links the editor's own question mark offers, in the
      // same order. The canonical list is HELP_LINKS in packages/i18n, which
      // this process cannot import; links.test.ts fails if these drift.
      submenu: [
        { label: s['menu.help.manual'], click: () => shell.openExternal(HELP_URLS.manual) },
        { label: s['menu.help.machine'], click: () => shell.openExternal(HELP_URLS.machine) },
        { type: 'separator' },
        { label: s['menu.help.github'], click: () => shell.openExternal(HELP_URLS.github) },
      ],
    },
  ]);
};

/**
 * Where Help points, and the only addresses this process will ever open.
 *
 * The canonical list is HELP_LINKS in packages/i18n, which this process
 * cannot import, for the reasons packages/i18n/src/shell.ts sets out.
 * links.test.ts fails if the two drift apart.
 *
 * Exported because main.cjs checks a request from the renderer against it.
 * The question mark in the editor's toolbar asks the shell to open one of
 * these, and a renderer that could name any address it liked would be a way
 * to turn a drawn file into an outbound request.
 */
const HELP_URLS = {
  manual: 'https://signalfunctionset.com/projects/daphne/',
  machine: 'https://signalfunctionset.com/guides/oramics-machine/',
  github: 'https://github.com/stuart78/daphne',
};

/**
 * Install the menu. `send` is called with a command name on every item.
 *
 * @param {(command: string) => void} send
 * @param {Record<string, string>} strings
 */
const installMenu = (send, strings) => {
  // Unpackaged, app.name comes from package.json and the macOS menu bar would
  // read "@oramics/shell".
  app.setName('Daphne');
  Menu.setApplicationMenu(buildMenu(send, strings));
};

module.exports = { installMenu, HELP_URLS };

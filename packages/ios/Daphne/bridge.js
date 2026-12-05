/*
 * The page's half of the bridge.
 *
 * Injected at document start on the main frame, so `window.oramics` exists
 * before the renderer's first module runs and the app takes the shell path
 * rather than its browser fallbacks.
 *
 * The surface here matches the Electron preload's exactly, method for method,
 * because the renderer is the same build and types it against one interface.
 * Two of them cannot mean on iOS what they mean on a desktop, and they are
 * marked where they are defined.
 */
(function () {
  'use strict';

  if (window.oramics) return;

  var channel = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.oramics;
  if (!channel) {
    console.warn('[daphne] no native bridge on this page; the browser fallbacks will be used');
    return;
  }

  /** Native returns a promise. Arguments must survive JSON, so bytes go as base64. */
  function ask(method, args) {
    return channel.postMessage({ method: method, args: args || [] });
  }

  /*
   * Nothing waits on these. `autosaveNow` runs while the page is going away,
   * where a round trip would not finish anyway, so the promise is dropped
   * rather than awaited. postMessage itself hands the message to native before
   * it returns, which is the part that has to happen.
   */
  function tell(method, args) {
    try {
      var p = channel.postMessage({ method: method, args: args || [] });
      if (p && typeof p.catch === 'function') p.catch(function () {});
    } catch (err) {
      console.warn('[daphne] bridge call failed', method, err);
    }
  }

  /** btoa wants a string, and a megabyte of WAV blows the argument limit in one apply(). */
  function toBase64(bytes) {
    var view = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    var chunk = 0x8000;
    var out = '';
    for (var i = 0; i < view.length; i += chunk) {
      out += String.fromCharCode.apply(null, view.subarray(i, i + chunk));
    }
    return btoa(out);
  }

  var commandHandlers = new Set();

  /** Called from Swift when the native chrome asks the editor to do something. */
  window.__daphneCommand = function (command) {
    commandHandlers.forEach(function (handler) {
      try {
        handler(command);
      } catch (err) {
        console.warn('[daphne] command handler threw', command, err);
      }
    });
  };

  window.oramics = {
    platform: 'ios',

    saveFile: function (bytes, name, kind) {
      return ask('saveFile', [toBase64(bytes), name, kind]);
    },
    saveSession: function (text) {
      return ask('saveSession', [text]);
    },
    openSession: function () {
      return ask('openSession', []);
    },

    /*
     * Always false. The projector is a second window on a second display, and
     * an iPhone has no such thing; an iPad can drive one, but only as a scene
     * the system grants, not a window the app opens on demand. Returning false
     * is what the editor already handles for a desktop with one display.
     */
    toggleProjector: function () {
      return Promise.resolve(false);
    },

    setStrings: function (strings) {
      return ask('setStrings', [strings]);
    },
    autosave: function (text) {
      return ask('autosave', [text]);
    },

    /*
     * Not synchronous, unlike the Electron version. There is no sync channel
     * into native, so this posts and returns. The scene delegate also asks the
     * page to autosave when it goes to the background, which is the moment
     * this call exists to cover.
     */
    autosaveNow: function (text) {
      tell('autosaveNow', [text]);
    },

    restore: function () {
      return ask('restore', []);
    },
    rememberBackground: function (colour) {
      tell('rememberBackground', [colour]);
    },

    /* No projector window, so nothing to relay and nothing to receive. */
    projectorPost: function () {},
    onProjector: function () {
      return function () {};
    },

    onCommand: function (handler) {
      commandHandlers.add(handler);
      return function () {
        commandHandlers.delete(handler);
      };
    },

    /*
     * The editor has rendered, so the native cover can come off.
     *
     * WebKit spends a second or more starting its three helper processes
     * before a line of this file runs, and the window is a flat colour for
     * all of it. Swift draws over the web view until this arrives. It is
     * also the only honest signal: the navigation finishing says the HTML
     * arrived, not that React has painted anything.
     */
    pageReady: function () {
      tell('pageReady', []);
    },

    /*
     * Open a Help link in Safari rather than in here.
     *
     * Following it in place would replace the instrument with a web page and
     * leave no way back: there is no address bar and no back gesture out of
     * a web view that is the whole app. Swift checks the address against the
     * three it knows before handing it to the system.
     */
    openExternal: function (url) {
      tell('openExternal', [url]);
    },

    /*
     * The usage-counts switch, which lives in the editor's Help menu but has
     * to be honoured by the Swift side, since that is what reports here.
     */
    setTelemetryEnabled: function (on) {
      tell('setTelemetryEnabled', [!!on]);
    },
  };
  /*
   * Everything the page would have printed to a console nobody can see.
   *
   * A web view inside an app has no inspector unless one is attached by hand
   * from a Mac, which rules it out for anyone running a build from TestFlight
   * or sitting in a workshop. Sending these to the system log means a failure
   * in the renderer shows up in the device log next to the native side's own
   * lines, which is where it is looked for.
   */
  ['error', 'warn'].forEach(function (level) {
    var original = console[level];
    console[level] = function () {
      try {
        tell('log', [level, Array.prototype.map.call(arguments, String).join(' ')]);
      } catch (ignored) {
        /* never let logging break the page */
      }
      original.apply(console, arguments);
    };
  });

  window.addEventListener('error', function (event) {
    tell('log', ['error', (event.message || 'script error') + ' at ' + (event.filename || '?') + ':' + event.lineno]);
  });

  window.addEventListener('unhandledrejection', function (event) {
    tell('log', ['error', 'unhandled rejection: ' + String(event.reason)]);
  });

  /*
   * The editor keeps the working session by listening for `beforeunload`, which
   * is how a desktop window closes. iOS does not close a window: the app goes
   * to the background and may be killed later without the page hearing
   * anything, and `beforeunload` never fires. `visibilitychange` does, every
   * time, so it is turned into the event the editor already handles.
   *
   * The handler on the other side only writes the autosave, so firing this more
   * often than a real close would is harmless.
   */
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') {
      window.dispatchEvent(new Event('beforeunload'));
    }
  });
})();

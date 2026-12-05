import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App.js';
// Imported for its side effect: the stored language is applied at import, so
// the first render is already in the right one. See ui/locale.ts.
import './ui/locale.js';
import { applyTheme, initialTheme } from './ui/theme.js';
import './ui/styles.css';

// Before the first render, so the canvases read the right palette when they
// paint themselves. See ui/theme.ts.
applyTheme(initialTheme());

// The Electron window hides its title bar, so the traffic lights sit over our
// own header. Mark the root so the stylesheet can leave room for them.
//
// Which shell, not merely whether there is one. iOS also defines
// window.oramics, and used to take the 84 points this reserves for traffic
// lights it does not have, off the left of a toolbar that has none to spare.
if (window.oramics) {
  document.documentElement.dataset.shell = window.oramics.platform ?? 'electron';
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

/*
 * Take the splash away once there is something behind it.
 *
 * Two frames, not one. `render` returns before React has committed anything,
 * and the first frame after it is the one React paints in; removing the
 * splash then can still land ahead of that paint on a slow device and show a
 * blank window for a frame. The second frame is after the paint, which is
 * what we actually want to wait for.
 *
 * `pageReady` tells a native shell the same thing, because iOS puts its own
 * cover over the web view for the seconds before any of this runs.
 */
const splash = document.getElementById('splash');
requestAnimationFrame(() =>
  requestAnimationFrame(() => {
    window.oramics?.pageReady?.();
    if (!splash) return;
    splash.classList.add('gone');
    // Matches the transition in index.html. Removed rather than left hidden,
    // so it cannot take a tap meant for the toolbar underneath it.
    setTimeout(() => splash.remove(), 200);
  }),
);

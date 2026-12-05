# iOS shell

The editor, running on iOS inside a web view, with the file and session calls
answered in Swift.

The renderer is the same Vite build the desktop app ships. Nothing in
`packages/app`, `packages/engine` or any other package was changed to make this
work, and nothing here is a second copy of anything there.

## Why a web view

The engine was already written to run anywhere. `packages/engine` is
sample-in, sample-out and touches no Web Audio, no DOM and no Node, so the
thing that would be hardest to port is the thing that needs no porting at all.
The editor was already written for pointers rather than mice: every drawing
surface uses pointer events with `setPointerCapture`, which a finger and an
Apple Pencil both satisfy. What was missing was a host, and that is what this
package is.

A native rewrite would buy lower latency and a layout designed for the
hardware. It would also mean reimplementing about five thousand lines of DSP
and six and a half thousand lines of editor, with two of each from then on.

## Building

    pnpm --filter @oramics/ios run build:sim

That builds the renderer, copies it into `Daphne/web`, generates
`Daphne.xcodeproj` with xcodegen, and builds for the simulator. The app lands
in `build/Build/Products/Debug-iphonesimulator/Daphne.app`.

For a device, set your Apple team id first:

    DEVELOPMENT_TEAM=XXXXXXXXXX pnpm --filter @oramics/ios run build:device

Three things are generated and none is committed: `Daphne/web`, which is a copy
of `../app/dist`; `Daphne.xcodeproj`, which holds absolute paths and generated
identifiers and conflicts on every merge; and `build`. Everything that decides
what the project contains is in `project.yml`.

## How the page is served

Over a private `daphne://` scheme rather than from `file://`.

WebKit gives every `file://` document its own opaque origin. The renderer is an
ES module that imports more modules, starts a worker for the offline bounce and
hands the AudioWorklet a module URL, and under that rule all three are
cross-origin fetches that get refused. `BundleSchemeHandler` answers the
requests out of the app bundle, which puts the whole build on one origin, and
the imports then resolve the way they do on a web server.

It serves JavaScript as `text/javascript` from a fixed table rather than asking
the system for the type, because WebKit refuses to evaluate a module script
served as anything else.

## The bridge

`window.oramics` has ten methods on the desktop, defined in the Electron
preload and typed in `packages/app/src/shell.d.ts`. `bridge.js` defines the
same ten so the renderer takes the shell path rather than its browser
fallbacks, and `Bridge.swift` answers them. Two cannot mean here what they mean
on a desktop:

- `toggleProjector` always returns false, and `projectorPost` and `onProjector`
  do nothing. The projector is a second window on a second display. An iPhone
  has none, and an iPad drives one only as a scene the system grants, not as a
  window the app opens. The editor already handles a false from a desktop with
  one display.
- `autosaveNow` is not synchronous. It posts to native and returns, because
  there is no synchronous channel into Swift.

The editor keeps the working session by listening for `beforeunload`, which is
how a desktop window closes and which iOS never fires. `bridge.js` turns
`visibilitychange` into that event, so the existing handler runs when the app
goes to the background.

`console.error`, `console.warn`, uncaught errors and unhandled rejections are
forwarded to the system log under `[daphne/page]`. A web view inside an app has
no inspector unless someone attaches one from a Mac, which is no use to anyone
running a build from TestFlight or standing in a workshop.

## What is verified

On an iPad Pro 13 simulator running iOS 27.2:

- The page loads over the custom scheme, modules and all.
- Drawing with a finger works on every lane. `touch-action: none` on canvases is
  what stops WebKit reading a drag as a scroll.
- The AudioWorklet loads and runs. Playing a drawn sheet advances the playhead
  and the readout tracks the drawn pitch.
- Save presents a document picker and writes a valid performance file.
- The autosave is written to Application Support and read back at launch.

## What is not done

- **The phone layout.** The editor is laid out for a desktop window. On an
  iPhone in landscape there are 402 points of height, the page does not scroll,
  and everything below the pitch lane is unreachable. The iPad is fine. This is
  the work left before the app is usable on a phone.
- **MIDI.** iOS has no Web MIDI, so `packages/midi` has no input here. MIDI file
  import and export go through the file picker and are unaffected.
- **Audio in the background.** The app has no `UIBackgroundModes`, so sound
  stops when it is not frontmost.
- **An icon.** There is no asset catalogue yet, so the app shows the default
  placeholder.
- **Signing and notarising.** Only the simulator build is exercised. A device
  build needs a team id, and shipping needs a provisioning profile that nobody
  has made.

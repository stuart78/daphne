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

For something App Store Connect will accept:

    DEVELOPMENT_TEAM=XXXXXXXXXX \
      TELEMETRYDECK_APP_ID=XXXXXXXX-XXXX-XXXX-XXXX-XXXXXXXXXXXX \
      pnpm --filter @oramics/ios run build:archive

Without `TELEMETRYDECK_APP_ID` the build still succeeds and the app simply
reports nothing, which is the right answer for everything except a release.

`build:device` leaves a `.app`, which cannot be uploaded. `build:archive`
produces `build/Daphne.xcarchive` and exports `build/ipa`, writing the export
options as it goes so the team id stays in the environment and out of the
repository.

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
  and everything below the pitch lane is unreachable. The iPad is fine. Fixed
  in a change of its own against `packages/app`, which this branch does not
  carry.
- **MIDI.** iOS has no Web MIDI, so `packages/midi` has no input here. MIDI file
  import and export go through the file picker and are unaffected.
- **Audio in the background.** The app has no `UIBackgroundModes`, so sound
  stops when it is not frontmost.
- **Uploading.** The archive and the export are exercised, so there is a
  distribution signed `.ipa`. Nobody has sent one to App Store Connect yet.

## Submitting

What the project now carries, and why each piece is there rather than
discovered at the upload:

- **`Daphne/AppIcon.icon`**, drawn in Icon Composer. A `.icon` replaces an
  asset catalogue's icon rather than sitting beside one, so there is no
  `Assets.xcassets`, and its basename has to match
  `ASSETCATALOG_COMPILER_APPICON_NAME`. `actool` turns the one file into the
  phone and iPad icons and the layered renditions that give the glass
  treatment on iOS 26 and later.
- **`Daphne/PrivacyInfo.xcprivacy`**, declaring `UserDefaults` with reason
  `CA92.1`, and the two data types TelemetryDeck collects. App Store Connect
  audits the binary at ingestion and rejects an undeclared call as
  ITMS-91053 without saying which API it found, so this is not optional and
  it has to be a resource of the app target, not merely a file in the
  project. The SDK ships a manifest of its own and the privacy report is the
  union of the two, so the data types are stated twice on purpose.
- **`ITSAppUsesNonExemptEncryption`**, false. The only outbound traffic is
  the analytics, over ordinary HTTPS, and standard TLS for an app's own
  communication is exempt. Without the key, App Store Connect asks the export
  compliance question on every upload.
- **`LSSupportsOpeningDocumentsInPlace`**, false. The import picker uses
  `asCopy: true`, so a chosen file is copied rather than edited in place.
- **`NSCameraUsageDescription`**. The sheet scanner is an
  `<input type="file" accept="image/*">` in the page, and WKWebView answers
  that with Photo Library, Take Photo and Choose File. Picking an existing
  photo needs no key; Take Photo reaches the camera, and iOS terminates an app
  that does that without a usage description. The crash would be one tap away
  inside the Import menu, and a reviewer finding it is a rejection.

- **TelemetryDeck**, pinned to the 2.x line in `project.yml`. Source rather
  than a binary framework, so it compiles in and carries the app's own
  signature. 3.0 is still in beta and wants Swift 6.2 language mode, which
  this target deliberately does not use. `Telemetry.swift` sends four events
  and reports nothing when `TELEMETRYDECK_APP_ID` is empty, which is what a
  clone and an ordinary development build both get.

Still to do, none of it in the repository:

1. Register the bundle id and create the app record in App Store Connect.
2. Screenshots, iPhone 6.9 inch and iPad 13 inch, landscape on the phone
   because the phone build is landscape only.
3. Description, support URL, privacy policy URL, age rating.
4. The privacy nutrition label: nothing is collected, which matches the
   manifest above.
5. `build:archive`, then upload the exported `.ipa` with Transporter or
   Xcode's Organizer.

The App ID `net.oramics.daphne` is registered and the team's store profile
exists, so `build:archive` needs nothing but `DEVELOPMENT_TEAM`.

Provisioning profiles expire, roughly yearly. When one does, the export stops
with `No profiles for 'net.oramics.daphne' were found` and the fix is to let
Xcode make a new one:

    xcodebuild -exportArchive \
      -archivePath build/Daphne.xcarchive \
      -exportOptionsPlist build/ExportOptions.plist \
      -exportPath build/ipa \
      -allowProvisioningUpdates

That flag is deliberately not in `build.sh`. It is what permits xcodebuild to
reach into the Apple developer account and create certificates, identifiers
and profiles, which is not something an ordinary build should be able to do
by accident. Run it by hand on the rare occasion it is needed.

One review risk worth preparing for: guideline 4.2, minimum functionality, is
where web view wrappers get looked at. Everything here is bundled and served
from the app itself, there is no remote content, and the thing is an
instrument rather than a repackaged site. Worth saying so in the review notes
rather than waiting to be asked.

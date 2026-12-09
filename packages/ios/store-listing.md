# App Store listing

Draft copy for the App Store Connect record. Nothing here is read by the build;
it is written down so the wording is reviewed once rather than typed fresh into
a web form at midnight.

Character limits are App Store Connect's. Counts in brackets are the current
draft.

## Identity

**Name** (30) [20]

    Daphne - Drawn Sound

Plain `Daphne` was not free, so the record carries the hyphenated form. It is
already set in App Store Connect.

**Subtitle** (30) [24]

    A drawn-sound instrument

**Primary category**: Music
**Secondary category**: Education

**Copyright**

    2026 Stuart Smith

**Age rating**: 4+. Every answer in the questionnaire is None. There is no user
generated content, no web browsing, no contests and no in-app purchases.

## Keywords

(100, comma separated, no spaces) [93]

    oramics,oram,synth,synthesizer,waveform,graphical,drone,ambient,noise,sketch,paint,audio,midi

The name and subtitle are indexed separately, so "daphne", "drawn", "sound" and
"instrument" are deliberately not repeated here. Spending the field on them
would buy nothing.

## Promotional text

(170, editable later without a review) [135]

    Draw a line and it is a pitch. Paint a ribbon and it is a waveform. A
    working model of the machine Daphne Oram spent her life building.

## Description

(4000) [2984]

    Daphne is a drawn-sound instrument. You draw the sound, and it plays what
    you drew.

    It is a working model of the Oramics machine, which Daphne Oram built
    through the 1960s after leaving the BBC Radiophonic Workshop. Her machine
    read ten strips of 35 mm film running over photocells. Some carried pitch,
    some carried loudness, and four hand-painted glass slides in front of
    cathode ray tubes supplied the waveforms. This is that machine on a screen,
    with a finger or an Apple Pencil in place of the ink.

    WHAT YOU DRAW

    Nine lanes run left to right across the sheet.

    Pitch, where the height of the line is the frequency in whole Hertz.
    Four amplitude lanes, one for each of the four timbres.
    Vibrato, which also switches to pitch bend or delay.
    Reverberation, plate or room.
    Transport, where the centre of the lane is normal speed.

    Four slides sit underneath. Paint a thick ribbon on one and a scanning spot
    climbs onto its top edge and rides along it, which is how the original read
    its slides, and which is why the timbre changes as the pitch does.

    WHY IT SOUNDS LIKE THAT

    Several of the machine's constraints are modelled rather than smoothed
    over, because they are most of why it sounds the way it does. Each one is a
    switch, so you can hear 1969 and then leave it.

    Pitch is a whole number of Hertz, so the scale is linear rather than
    logarithmic and the octaves fall unevenly up the lane. Drawing a tune on it
    feels wrong, and that is the authentic feeling.

    The relay bank does not switch all at once, so a jump from 199 Hz to 200 Hz
    spells frequencies nobody painted on the way past.

    The scanning loop rings at a fixed frequency, so the ring does not
    transpose with the note, and no two cycles come out identical.

    IN THE APP

    Draw freehand, or with straight lines, curves and arcs, on any lane.
    Read pitch as Hertz, or as notes in a key and scale.
    Six papers to work on, from blueprint to phosphor.
    Four timbres, each with its own pan, octave, preset and drift.
    Import a photograph of a drawn paper sheet, or a MIDI file.
    Export audio, MIDI, or a printable sheet as a PDF.
    Save and open performances. The working session is kept between launches.
    English and French.

    FOR WORKSHOPS

    Daphne was written for running workshops. Print the blank sheets, let
    people draw on them with a pen, photograph the results and hear them. It
    also runs on Mac, Windows and Linux, and the whole thing is open source.

    NO STRINGS

    No account, no sign-in, no adverts, no in-app purchases. Nothing you draw
    leaves your device, and the instrument works with the device in Airplane
    Mode, which is how a workshop usually uses it.

    Daphne sends anonymous counts of which features get used, so there is
    some idea of what to build next. Four events, no personal information,
    nothing you have drawn, and a switch in the Help menu that stops it.

    On iPhone it runs both ways up. The sheet is wide, so landscape shows
    more of it at a readable size, and portrait shows more of the nine
    strips at once.

## URLs

**Support URL** (required)

    https://github.com/stuart78/daphne

**Marketing URL** (optional)

    https://signalfunctionset.com/projects/oramics-workshop/

**Privacy policy URL** (required)

    https://github.com/stuart78/daphne/blob/main/PRIVACY.md

The text for that page is drafted in `PRIVACY.md` at the root of the
repository. Any publicly reachable URL is accepted; a rendered Markdown file on
github.com qualifies, a `raw.githubusercontent.com` link is worth avoiding
because it serves as plain text.

## Privacy nutrition label

Not "Data Not Collected" any more. TelemetryDeck's own privacy manifest, which
ships inside the SDK and is aggregated into the app's privacy report, declares
exactly two data types, and the answers here have to match it:

| Category | Type | Purpose | Linked to the user | Used for tracking |
|---|---|---|---|---|
| Identifiers | Device ID | Analytics | No | No |
| Usage Data | Product Interaction | Analytics | No | No |

Device ID rather than User ID: the identifier is a random UUID made on the
device at first launch, and no user identifier is ever passed to the SDK.
Nothing is linked to identity and nothing is used for tracking, so no App
Tracking Transparency prompt is required.

`Daphne/PrivacyInfo.xcprivacy` declares the same two types alongside
`UserDefaults` with reason CA92.1.

## App review notes

    Daphne is a synthesiser. You draw a waveform and a pitch contour with a
    finger or an Apple Pencil, and the app plays what you drew.

    On guideline 4.2. The interface is drawn by a web view, but everything it
    loads is bundled inside the app and served from the app itself over a
    private URL scheme. There is no remote content: the instrument works in
    full with the device in Airplane Mode, which is worth trying, because it
    is the quickest way to see that nothing here is fetched. The audio is
    synthesised on the device by a DSP engine running in an AudioWorklet.
    This is not a repackaged website and there is no website it corresponds
    to.

    The app's only outbound traffic is anonymous analytics through
    TelemetryDeck, which can be switched off from the Help menu, behind the
    question mark in the toolbar on iPad and behind the menu button at the
    top right on iPhone, and the three Help links, which open in Safari.

    No account or sign-in is needed, and there is nothing to unlock. To hear
    it: draw a line across the Pitch lane at the top, then press play. The
    four painted panels at the bottom are the waveforms, and drawing on those
    changes the tone.

    On iPhone the app runs in portrait and in landscape, and nothing is cut
    off either way: a strip is drawn to whatever width it is given, and the
    zoom at the top decides how many of the thirty seconds that is. Nothing
    scrolls sideways in either orientation. In portrait the slides panel at
    the bottom starts folded, and the button at its left opens it.

## Screenshots

In `packages/ios/build/screenshots`, taken from the 1.0.0 build and flattened
to sRGB with no alpha channel, which App Store Connect requires and which
`simctl` does not produce on its own.

App Store Connect asks for one iPhone size and one iPad size and scales them
down for everything smaller. The required iPhone slot is the medium display,
6.1 inch or 6.3 inch, not the 6.9 inch one it used to be. The 6.9 inch pair
goes up as well, in the optional large display slot, so the biggest phones
get real pixels rather than an upscale.

| File | Size | Slot |
|---|---|---|
| `iphone-6.3-1-editor.png` | 2622x1206 | iPhone medium display, required |
| `iphone-6.3-2-slides.png` | 2622x1206 | iPhone medium display, required |
| `iphone-6.9-1-editor.png` | 2868x1320 | iPhone large display, optional |
| `iphone-6.9-2-slides.png` | 2868x1320 | iPhone large display, optional |
| `ipad-13-1-full.png` | 2752x2064 | iPad 13 inch, required |
| `ipad-13-2-lanes.png` | 2752x2064 | iPad 13 inch, required |

Each pair is the same two scenes: the editor with the transport running, so
the header shows a live frequency rather than the idle `No pitch`, and then
the slides panel with the four painted waveforms showing.

## Version

**1.0.0**, build 1, from `MARKETING_VERSION` and `CURRENT_PROJECT_VERSION` in
`project.yml`. There is no "What's New" field on a first release.

The record is Apple ID 6843388641, bundle `net.oramics.daphne`, SKU
`daphne-ios`. Its version string is set to 1.0.0 rather than 1.0 so that it
matches `CFBundleShortVersionString` in the build.

## Localisation

The app ships English and French, and `CFBundleLocalizations` declares `en` and
`fr-CA`. The store listing above is English only. A French listing is optional
and can be added later without a new build.

# Privacy policy

Daphne, for iPhone, iPad, Mac, Windows and Linux.

Last updated 5 December 2026.

## Short version

Nothing you draw ever leaves your device, and Daphne has no account, no
sign-in and no advertising. The app does send anonymous counts of which
features get used, and you can turn that off in one tap.

## What stays on your device

Everything you make. None of it is uploaded, and there is no server that
could receive it.

- **Your working session.** The pitch, amplitude, vibrato, reverberation and
  transport lanes you have drawn, and the four painted slides, written
  automatically so your work is still there the next time you open the app.
- **Performances you save.** Written only where you choose to put them,
  through the system file picker.
- **Your preferences.** The theme, the language, the window background
  colour, and your answer to the usage-counts question below.

## What is sent, and what is not

Daphne sends anonymous usage counts through
[TelemetryDeck](https://telemetrydeck.com), an analytics service that is
built not to identify anybody. There are four kinds of event, and this is the
complete list:

| Event | Sent when |
|---|---|
| `App.launched` | The app starts |
| `Performance.played` | You press play |
| `Performance.exported` | An export finishes, with which kind: audio, MIDI, PDF or a blank sheet |
| `Performance.imported` | An import finishes, with which kind: a photographed sheet, a MIDI file, or a saved performance |

Alongside each event, TelemetryDeck records the app version, the operating
system version, the kind of device, and a random identifier that is generated
on your device the first time the app runs. That identifier is not derived
from anything about you: it is a random number, and it exists so that two
launches can be recognised as the same copy of the app.

What is never sent:

- Anything you have drawn or painted. Not the lanes, not the slides, not a
  rendering of them, not a summary of them.
- Any file name, file path, or file content.
- Your name, your email address, your IP address (TelemetryDeck does not
  store it), or any advertising identifier.
- Your location.

Daphne does not track you across other apps or websites, does not build a
profile, and does not share anything with advertisers or data brokers. Under
Apple's definition this is not tracking, so there is no App Tracking
Transparency prompt.

## Turning it off

Open the question mark in the toolbar and untick **Send anonymous usage
counts**. On a desktop the same switch is in the Help menu. It takes effect
immediately and is remembered.

Builds you make yourself from the source send nothing at all, because the
reporting key is not in the repository.

## The rest of the network

Apart from those counts, Daphne makes no network connections. There is no
sign-in, no sync, no update check, no remote content and no advertising. The
instrument itself works with the device in Airplane Mode, which is how it is
meant to be used in a workshop.

The Help menu opens three pages in your browser, and following one of those
links is an ordinary visit to a website, subject to that site's own policy.
Nothing about your use of Daphne travels with it.

## Photographs and files

The app can read a photograph of a printed sheet, a MIDI file, or a
performance you saved earlier. In each case the system shows you its own
picker and hands the app only the single file you chose. The app reads it,
uses it, and does not keep a copy or send it anywhere. It has no standing
access to your photo library or your files.

## Children

Daphne is rated 4+. It has no purchases, no communication features, no user
generated content shared with anyone, and nothing that identifies a person.
The usage counts described above carry no personal information and can be
turned off.

## Removing your data

Deleting the app removes everything stored on your device. The usage counts
are anonymous and are not tied to you, so there is no account to close and no
record that could be looked up and returned to you. If you would rather send
none of them, the switch above stops it.

## Contact

Questions about this policy, or about the app, can be raised at
<https://github.com/stuart78/daphne/issues>.

/**
 * What a reviewer needs next to each string, and nothing the app itself reads.
 *
 * `was` is the English copy before the style pass, so the wording can be
 * checked against what it replaced. `where` says where the string appears, for
 * anyone reviewing a spreadsheet instead of the running app. `ask` is a
 * question for the workshop leader, who speaks the French this is aimed at and
 * will be the one standing in front of the room.
 *
 * Only keys with something to say appear here. `pnpm --filter @oramics/i18n
 * run sheet` turns the three dictionaries and this file into the CSV that goes
 * out for review.
 */

import type { Key } from './en.js';

export interface Note {
  /** The English copy this replaced, where the style pass changed it. */
  was?: string;
  /** Where in the app or on the sheet the string shows up. */
  where?: string;
  /** An open question for the reviewer. */
  ask?: string;
}

export const NOTES: Partial<Record<Key, Note>> = {
  // -------------------------------------------------------------------------
  // Questions that decide a lot of other strings. Worth answering first.
  // -------------------------------------------------------------------------
  'lang.fr': {
    where: 'Language picker, top bar.',
    ask: 'Spacing follows the OQLF: a no-breaking space before a colon, and no space before ?, ! and ;. France would put a space before all four. Is the OQLF rule the one you want?',
  },
  'note.0': {
    where: 'Note rows in the app, the key picker, and the rail labels on the printed Note sheet.',
    ask: 'The twelve notes are Do to Si rather than C to B. Right for this group, or do they read letter names?',
  },
  'lane.pitch.label': {
    where: 'Strip name in the gutter, and the printed Pitch sheet.',
    ask: '"Hauteur" is the pitch. Height on the paper is called "la position" everywhere, so that one instruction does not use "hauteur" twice in different senses. Does that read naturally to you?',
  },
  'lane.transport.label': {
    where: 'Strip name in the gutter, and the printed Transport sheet.',
    ask: '"Défilement" for the film transport speed, while the play and stop buttons stay "Transport". Two different things with one English word. Does the split help or confuse?',
  },
  'reading.label': {
    was: 'Reading',
    where: 'Checkbox in the tool row.',
    ask: '"Valeurs lues" rather than "Lecture", because "Lecture" is already playback. Is there a shorter phrase for it?',
  },
  'bar.feedback': {
    where: 'Slider label, top bar, shown only in Delay mode.',
    ask: '"Rétroaction" is the OQLF term. Studio French often just says "feedback". Which would this room expect?',
  },
  'role.WAV.title': {
    where: 'Title of a printed waveform sheet.',
    ask: '"Plaque" for a painted glass slide, which also makes the reverb "Plaque". Different enough in context, or should the reverb be "Réverbération à plaque"?',
  },
  'timbre.randomise.label': {
    was: 'Randomise',
    where: 'Button under each timbre.',
    ask: '"Au hasard" instead of a verb, to keep the button short. Would "Aléatoire" read better?',
  },
  'role.AMP.i0': {
    where:
      'Footer of a printed Amplitude sheet. Instruction lines are drawn one per line with no wrapping, and four lines is the most the strip holds.',
    ask: 'The printed instructions use "vous" while the interface uses the infinitive. Does that feel right for a handout?',
  },

  // -------------------------------------------------------------------------
  // Transport
  // -------------------------------------------------------------------------
  'transport.rewind.title': { was: 'Back to the start', where: 'Tooltip, top bar.' },
  'transport.play.title': { was: 'Play (space)', where: 'Tooltip, top bar.' },
  'transport.pause.title': {
    was: 'Pause: hold the heads, let the sound ring out (space)',
    where: 'Tooltip, top bar.',
  },
  'transport.stop.title': {
    was: 'Stop: silence everything at once',
    where: 'Tooltip, top bar.',
  },
  'bar.speed.title': { where: 'Tooltip on the Speed slider. New: the slider had none.' },
  'bar.feedback.title': {
    was: 'How much of the echo goes back round',
    where: 'Tooltip, top bar.',
  },
  'bar.bend.title': {
    was: 'How far the rails bend the pitch, in cents',
    where: 'Tooltip, top bar, in Bend mode.',
  },
  'bar.depth.title': {
    was: 'How far the wobble bends the pitch, in cents. How fast is drawn on the strip',
    where: 'Tooltip, top bar, in Vibrato mode.',
  },
  'bar.hz.empty': {
    was: '(an em dash)',
    where: 'Pitch readout, top bar, when nothing is playing.',
  },

  // -------------------------------------------------------------------------
  // Files
  // -------------------------------------------------------------------------
  'file.open.title': { where: 'Tooltip on the Open button. New.' },
  'file.save.title': { where: 'Tooltip on the Save button. New.' },
  'import.scan.title': {
    was: 'Read a photo or scan of a printed sheet',
    where: 'Import menu.',
  },
  'import.midi.title': { was: 'Read a MIDI file onto the strips', where: 'Import menu.' },
  'export.wav.title': { was: 'Render one pass of the sheet', where: 'Export menu.' },
  'export.midi.title': {
    was: 'Render the sheet and write what it played',
    where: 'Export menu. The old wording had the sheet doing the playing.',
  },
  'export.pdf.legal': { was: 'Current composition (PDF), Legal…', where: 'Export menu.' },
  'export.pdf.legal.title': {
    was: 'This drawing, printed on 8.5 x 14 paper',
    where: 'Export menu.',
  },
  'export.pdf.letter': { was: 'Current composition (PDF), Letter…', where: 'Export menu.' },
  'export.pdf.letter.title': {
    was: 'The same sheet on 8.5 x 11: a whole 30 seconds, drawn smaller',
    where: 'Export menu.',
  },
  'export.blank.legal.title': {
    was: 'A sheet with nothing on it, to hand out',
    where: 'Export menu. This is the one a workshop prints.',
  },
  'export.blank.letter.title': { was: 'The same, on 8.5 x 11', where: 'Export menu.' },
  'projector.title': {
    was: 'Projector window (⇧⌘P)',
    where: 'Tooltip, top bar. The shortcut is now filled in per platform.',
  },

  // -------------------------------------------------------------------------
  // Themes. Each note now says which two colours, rather than setting a mood.
  // -------------------------------------------------------------------------
  'theme.light.note': { was: 'Light: the printed sheet', where: 'Theme menu.' },
  'theme.sepia.note': { was: 'Light: warm paper and brown ink', where: 'Theme menu.' },
  'theme.blueprint.note': { was: 'Light: drawing-office blue', where: 'Theme menu.' },
  'theme.dark.note': { was: 'Dark: the studio at night', where: 'Theme menu.' },
  'theme.midnight.note': { was: 'Dark: blue-black and cyan', where: 'Theme menu.' },
  'theme.phosphor.note': { was: 'Dark: green on an oscilloscope', where: 'Theme menu.' },
  'theme.blueprint.label': {
    was: 'Blueprint',
    where: 'Theme menu.',
    ask: '"Bleu d\'atelier" for the drawing-office blue. Is there a better Quebec word for blueprint paper?',
  },
  'theme.dark.label': {
    was: 'Charcoal',
    where: 'Theme menu.',
    ask: '"Fusain" is the drawing charcoal rather than the fuel, which suits an app about drawing. Does it read as a colour?',
  },

  // -------------------------------------------------------------------------
  // Tools
  // -------------------------------------------------------------------------
  'tool.draw.title': { was: 'Draw freehand', where: 'Tooltip, tool row.' },
  'tool.erase.title': { was: 'Rub marks out', where: 'Tooltip, tool row.' },
  'clear.all.title': {
    was: 'Blank strips and fresh slides (⌘N)',
    where: 'Clear menu, tool row.',
  },
  'clear.lane.title': { was: 'Clear the {lane} strip', where: 'Clear menu, tool row.' },
  'reading.title': {
    was: 'Show what the machine reads from the marks',
    where: 'Tooltip on the Reading checkbox.',
  },

  // -------------------------------------------------------------------------
  // Fidelity. Every tooltip here is new: the six switches had labels and no
  // explanation, which is the biggest copy gap in the app.
  // -------------------------------------------------------------------------
  'fidelity.servoScanner.title': { where: 'Tooltip, Fidelity row. New.' },
  'fidelity.linearPitchScale.title': { where: 'Tooltip, Fidelity row. New.' },
  'fidelity.relayLag.title': { where: 'Tooltip, Fidelity row. New.' },
  'fidelity.integerHzPitch.title': { where: 'Tooltip, Fidelity row. New.' },
  'fidelity.opticalAmplitude.title': { where: 'Tooltip, Fidelity row. New.' },
  'fidelity.monoSum.title': { where: 'Tooltip, Fidelity row. New.' },
  'fidelity.servoScanner.label': {
    where: 'Fidelity row.',
    ask: '"Analyseur à spot mobile" is the standard French for a flying-spot scanner. Does it land, or is it too technical for the room?',
  },

  // -------------------------------------------------------------------------
  // Timeline
  // -------------------------------------------------------------------------
  'zoom.title': {
    was: 'Pinch, or hold ⌘ and scroll over a lane. Shift-scroll to move along, or drag the ruler.',
    where: 'Tooltip on the zoom group. The modifier key is now filled in per platform.',
  },
  'zoom.fit.title': {
    was: 'Fit the whole thirty seconds (⌘0)',
    where: 'Tooltip, timeline. The duration is now filled in from the sheet rather than spelled out.',
  },

  // -------------------------------------------------------------------------
  // Strips. Every hint dropped the `=` shorthand, which does not translate.
  // -------------------------------------------------------------------------
  'lane.pitch.hint': { was: 'height = Hertz, linear', where: 'Under the strip name.' },
  'lane.amp.hint': { was: 'height = loudness', where: 'Under the strip name.' },
  'lane.vibrato.hint': {
    was: 'height = wobble rate, up to {max} a second',
    where: 'Under the strip name.',
  },
  'lane.bend.hint': { was: 'height = pitch bend, centre is none', where: 'Under the strip name.' },
  'lane.delay.hint': {
    was: 'height = echo time, {min} ms to {max} s',
    where: 'Under the strip name.',
  },
  'lane.reverb.hint': { was: 'up = wetter', where: 'Under the strip name.' },
  'lane.transport.hint': { was: 'centre = normal speed', where: 'Under the strip name.' },
  'lane.mute.title': { was: 'Mute {lane}', where: 'Tooltip on the mute button.' },
  'lane.muted.title': {
    was: '{lane} is muted. Click to hear it again.',
    where: 'Tooltip on the mute button. French says "le son de {lane}" so one string fits strips of either gender.',
  },

  // -------------------------------------------------------------------------
  // Vibrato, reverb, pitch mode
  // -------------------------------------------------------------------------
  'vibrato.vibrato.title': {
    was: 'Height is how fast the pitch wobbles, up to {max} a second. The rail is still, and the depth is set in the top bar',
    where: 'Tooltip, vibrato strip. "The rail" did not say which rail.',
  },
  'vibrato.bend.title': {
    was: 'Strip 8 as built: height is the pitch offset itself, either side of the centre. A wobble has to be drawn, and a thirty-second sheet is too slow to carry one',
    where: 'Tooltip, vibrato strip.',
  },
  'vibrato.delay.title': {
    was: 'The same line as an echo time. Not on the machine',
    where: 'Tooltip, vibrato strip.',
  },
  'reverb.plate.title': {
    was: 'A steel plate, the likeliest thing the send reached',
    where: 'Tooltip, reverb strip.',
  },
  'reverb.room.title': {
    was: 'A small room: early reflections and a short tail',
    where: 'Tooltip, reverb strip.',
  },
  'pitchmode.hertz.title': {
    was: 'One line, height is the frequency (⇧⌘H)',
    where: 'Tooltip, pitch strip.',
  },
  'pitchmode.notes.title': {
    was: 'A note band and an octave band (⇧⌘H)',
    where: 'Tooltip, pitch strip.',
  },
  'markmode.dots.title': {
    was: 'Each mark sets a note that holds until the next (⇧⌘L)',
    where: 'Tooltip, pitch strip.',
  },
  'tuning.key': {
    where: 'Label on the key picker.',
    ask: '"Tonique" because the picker chooses the root note. Would "Tonalité" be the expected word?',
  },
  'tuning.scale': { where: 'Label on the scale picker. New: the picker had no label.' },

  // -------------------------------------------------------------------------
  // Timbres
  // -------------------------------------------------------------------------
  'timbre.head': {
    was: 'Each slide is one cycle of the wave. The spot rides the top edge; a gap drops the spot, and a second ribbon gives the loop something to jump to.',
    where: 'Paragraph above the four slides. The old version had the spot riding and the loop jumping.',
  },
  'timbre.character.title': {
    was: 'Spectral tilt of the generated stroke',
    where: 'Tooltip on the Round to Spiky slider.',
  },
  'timbre.wildness.title': {
    was: 'How often gaps and stacked ribbons appear',
    where: 'Tooltip on the Calm to Wild slider.',
  },
  'timbre.pan.mono.title': {
    was: 'Pan. Mono is on, so this is not heard yet; moving it turns Mono off. Double-click to centre.',
    where: 'Tooltip on a pan dot while Mono is on.',
  },
  'timbre.octave.title': {
    was: 'Timbre {n} plays this many octaves from the note',
    where: 'Tooltip on the octave picker.',
  },
  'timbre.preset.title': { was: 'A starting shape for timbre {n}', where: 'Tooltip on the preset picker.' },
  'timbre.slip.title': {
    was: 'How far timbre {n} drifts from the others',
    where: 'Tooltip on the slip picker.',
  },
  'timbre.randomise.title': { was: 'Randomise timbre {n}', where: 'Tooltip on the dice button.' },
  'timbre.pan.left': { where: 'Marker to the left of a pan dot. L for left, G for gauche.' },
  'timbre.pan.right': { where: 'Marker to the right of a pan dot. R for right, D for droite.' },
  'preset.supersaw': {
    where: 'Preset picker.',
    ask: '"Supersaw" left in English as a product name, while the other presets are translated. Keep it?',
  },
  'slip.wander': {
    where: 'Slip picker. Four words for how far a timbre drifts: Stable, Dérive, Errance, Relâché.',
    ask: 'These four need to feel like a scale from steady to loose. Do they?',
  },

  // -------------------------------------------------------------------------
  // Status line
  // -------------------------------------------------------------------------
  'status.pdf.building': { was: 'building PDF…', where: 'Status line. Now sentence case.' },
  'status.sheet.building': { was: 'building the sheet…', where: 'Status line.' },
  'status.scan.reading': { was: 'reading the sheet…', where: 'Status line.' },
  'status.file.reading': { was: 'reading the file…', where: 'Status line.' },
  'status.saved': { was: 'saved {path}', where: 'Status line.' },
  'status.opened': { was: 'opened {path}', where: 'Status line.' },
  'status.cleared': { was: 'cleared', where: 'Status line.' },
  'status.cancelled.export': { was: 'export cancelled', where: 'Status line.' },
  'status.failed.export': { was: 'export failed: {message}', where: 'Status line.' },
  'status.failed.open': { was: 'open failed: {message}', where: 'Status line.' },
  'status.failed.sheet': { was: 'failed: {message}', where: 'Status line.' },
  'status.mono.off': {
    was: 'Mono is off so the pan can be heard. Turn it back on to hear the machine as built.',
    where: 'Status line, after dragging a pan dot while Mono is on.',
  },
  'status.scan.blank': {
    was: 'read {sheet} but found no marks on it',
    where: 'Status line, after importing a photo of a blank sheet.',
  },
  'status.scan.ok': {
    was: 'imported {sheet}: {lanes} (fit {fit} mm)',
    where: 'Status line, after importing a photo of a drawn sheet.',
  },
  'midi.notes.one': {
    where:
      'Part of the status line after a MIDI import, joined with commas. French takes the singular for zero as well as one, which English does not.',
  },

  // -------------------------------------------------------------------------
  // Application menu
  // -------------------------------------------------------------------------
  'menu.file.blankLegal': {
    was: 'Blank Sheet PDF (Legal)…',
    where: 'File menu. Brought into line with the in-app Export menu.',
  },
  'menu.file.blankLetter': { was: 'Blank Sheet PDF (Letter)…', where: 'File menu.' },
  'menu.file.exportPdf': {
    was: 'Export PDF…',
    where: 'File menu. Said PDF without saying what was in it.',
  },
  'menu.file.exportWav': { was: 'Export Audio…', where: 'File menu.' },
  'menu.file': {
    where: 'Menu bar. English is Title Case by platform convention; French takes a capital on the first word only.',
  },
  'window.projector': {
    was: 'Daphne — Projector',
    where: 'Title of the projector window.',
  },
  'dialog.save.title': {
    where: 'Save dialog.',
    ask: 'A saved file is called a "pièce", matching the PIÈCE field printed on the sheet. Better than "interprétation"?',
  },

  // -------------------------------------------------------------------------
  // Printed sheets
  // -------------------------------------------------------------------------
  'sheet.cycleNote': {
    was: 'one complete cycle — not a stretch of time',
    where: 'Under the x axis of a printed waveform sheet.',
  },
  'sheet.pitchMark': {
    was: 'A — {hz} Hz',
    where: 'Octave markers up the side of the printed Pitch sheet. The note name is now translated with the rest.',
  },
  'sheet.docTitle': { was: 'Oramics drawing sheets — {sheet}', where: 'PDF document title.' },
  'sheet.sessionTitle': { was: 'Daphne session — {sheet}', where: 'PDF document title.' },
  'sheet.wet': {
    where: 'Top rail label on the printed Reverberation sheet.',
    ask: '"sec" and "réverbéré" for dry and wet. Is "mouillé" what this room would actually say?',
  },
  'sheet.drawnBy': { where: 'Write-in line in the header of every printed sheet.' },

  'role.AMP.blurb': {
    was: 'Loudness of timbre {n} over time',
    where: 'One line under the title of a printed sheet. Every blurb is now a sentence.',
  },
  'role.PCH.blurb': { was: 'Frequency over time, in cycles per second', where: 'Printed sheet.' },
  'role.NOTE.blurb': { was: 'Which of the twelve notes, C at the bottom', where: 'Printed sheet.' },
  'role.OCT.blurb': {
    was: 'Which octave the note is in, lowest at the bottom',
    where: 'Printed sheet.',
  },
  'role.NEU.blurb': { was: 'Frequency in whole Hertz, weighted binary', where: 'Printed sheet.' },
  'role.VIB.blurb': { was: 'How fast the pitch wobbles', where: 'Printed sheet.' },
  'role.REV.blurb': { was: 'How much of the mix is sent to the plate', where: 'Printed sheet.' },
  'role.TRN.blurb': { was: 'Speed of the read head itself', where: 'Printed sheet.' },
  'role.WAV.blurb': {
    was: 'The tone colour of timbre {n} — one single cycle',
    where: 'Printed sheet.',
  },
  'role.NEU.title': { was: 'Pitch — neumes', where: 'Title of the printed neume sheet.' },
  'role.NOTE.strip': {
    was: "Oram's 1976 design, as built by Richards",
    where: 'Small line in the header of the printed Note sheet. Both people now get a first name.',
  },
  'role.OCT.strip': {
    was: "Oram's 1976 design, as built by Richards",
    where: 'Printed Octave sheet.',
  },
  'role.WAV.strip': {
    was: 'Painted glass slide, not film',
    where: 'Printed waveform sheet.',
  },
  'role.AMP.i1': {
    was: 'Leave the paper blank for silence. Fill solid below the line if you prefer — both read the same.',
    where: 'Printed Amplitude sheet, footer.',
  },
  'role.AMP.i2': {
    was: 'Sharp corners will be softened. The original used a light bulb and a photoresistor to set level,',
    where: 'Printed Amplitude sheet, footer.',
  },
  'role.AMP.i3': {
    was: 'so attacks always smear by a few tens of milliseconds. Draw the shape you want, not the shape you get.',
    where: 'Printed Amplitude sheet, footer. The old last line was a slogan.',
  },
  'role.NOTE.i2': {
    was: 'nearest note, and to the key and scale you pick, so the rows are a guide, not a target.',
    where: 'Printed Note sheet, footer.',
  },
  'role.NEU.i2': {
    was: 'so 6 is 4+2, 8 is 2+4+2, and 4 is either the 4 on its own or both 2s — the machine cannot tell.',
    where: 'Printed neume sheet, footer.',
  },
  'role.VIB.i2': {
    was: 'A line climbing off the rail is a note that starts still and gets more nervous.',
    where: 'Printed Vibrato sheet, footer. A note cannot be nervous.',
  },
  'role.VIB.i3': {
    was: 'How far each wobble bends the pitch is set in the app; this sheet is the speed.',
    where: 'Printed Vibrato sheet, footer.',
  },
  'role.REV.i2': {
    was: 'Reverb tails outlast the line that made them — expect wet sound after you return to the floor.',
    where: 'Printed Reverberation sheet, footer.',
  },
  'role.TRN.i2': {
    was: 'Careful: this sheet warps its own time axis, so the printed ruler stops being true',
    where: 'Printed Transport sheet, footer.',
  },
  'role.TRN.i3': {
    was: 'the moment you leave the centre line.',
    where: 'Printed Transport sheet, footer.',
  },
  'role.WAV.i0': {
    was: 'This sheet is ONE CYCLE of a wave, not a stretch of time. Draw left to right without',
    where: 'Printed waveform sheet, footer.',
  },
  'role.WAV.i3': {
    was: 'Fill solid below the line if you like: Oram painted these black underneath.',
    where: 'Printed waveform sheet, footer.',
  },
};

/**
 * Every string the app, the printed sheets and the shell menu show.
 *
 * Flat dotted keys rather than nested objects, so the key is the same thing in
 * the source, in the CSV handed to a translator and in the spreadsheet that
 * comes back. `as const` makes the key set a type, so a locale missing an entry
 * fails `pnpm typecheck` rather than falling back silently at a workshop.
 *
 * Placeholders are `{name}`. A key ending `.one` or `.other` is a plural form
 * chosen by `plural()`, which applies the locale's own rule.
 *
 * The copy follows the SignalFunctionSet writing style: complete sentences in
 * anything explanatory, literal language over metaphor, no dashes as sentence
 * punctuation, and no describing the machine as though it decides or knows
 * anything. Short labels on buttons and gutters are exempt from the complete
 * sentence rule, because a button is a label and not a sentence.
 */

export const en = {
  // -------------------------------------------------------------------------
  // Language
  // -------------------------------------------------------------------------
  /** The space bar, named in a tooltip rather than drawn as a glyph. */
  'key.space': 'space',

  'lang.title': 'Language',
  'lang.en': 'English',
  'lang.fr': 'Français (Canada)',

  // -------------------------------------------------------------------------
  // Transport
  // -------------------------------------------------------------------------
  'transport.group': 'Transport',
  'transport.rewind.label': 'Rewind',
  'transport.rewind.title': 'Returns the heads to the start of the sheet.',
  'transport.play.label': 'Play',
  'transport.play.title': 'Starts the heads from where they are ({keys}).',
  'transport.pause.label': 'Pause',
  'transport.pause.title': 'Pauses the heads and lets the reverb and echo fade ({keys}).',
  'transport.stop.label': 'Stop',
  'transport.stop.title':
    'Silences the four timbres and empties the reverb and echo at once. The heads stay where they are.',

  'bar.speed': 'Speed',
  'bar.speed.title':
    'Runs the read heads between 0.1x and 3x. The pitch rises and falls with them.',
  'bar.feedback': 'Feedback',
  'bar.feedback.title': 'Sets how much of the echo is fed back in, up to 95%.',
  'bar.bend': 'Bend',
  'bar.bend.title': 'Sets how many cents the top and bottom rails are worth, up to 400.',
  'bar.depth': 'Depth',
  'bar.depth.title': 'Sets how many cents each wobble swings, up to 400. The strip sets the rate.',
  'bar.hz.empty': 'No pitch',

  // -------------------------------------------------------------------------
  // Files
  // -------------------------------------------------------------------------
  'file.open': 'Open',
  'file.open.title': 'Opens a saved performance.',
  'file.save': 'Save',
  'file.save.title': 'Saves this performance to a file.',

  'import.label': 'Import',
  'import.scan': 'Scan or photo…',
  'import.scan.title': 'Reads a photo or scan of a printed sheet onto the strips.',
  'import.midi': 'MIDI file…',
  'import.midi.title': 'Reads a MIDI file onto the strips.',

  'export.label': 'Export',
  'export.wav': 'Audio (WAV)…',
  'export.wav.title': 'Plays the sheet through once and saves it as a .wav file.',
  'export.midi': 'MIDI…',
  'export.midi.title':
    'Plays the sheet through and saves the resulting notes and pitch bends as a .mid file.',
  'export.pdf.legal': 'This composition (PDF), Legal…',
  'export.pdf.legal.title': 'Prints this drawing on 8.5 x 14 paper.',
  'export.pdf.letter': 'This composition (PDF), Letter…',
  'export.pdf.letter.title':
    'Prints this drawing on 8.5 x 11 paper. All {seconds} seconds still fit, at a smaller scale.',
  'export.blank.legal': 'Blank sheet (PDF), Legal…',
  'export.blank.legal.title': 'Prints an empty sheet on 8.5 x 14 paper, to hand out.',
  'export.blank.letter': 'Blank sheet (PDF), Letter…',
  'export.blank.letter.title': 'Prints an empty sheet on 8.5 x 11 paper.',

  'theme.title': 'Theme',
  'help.title': 'Opens the manual and the guide to the machine.',
  'help.label': 'Help',
  'help.telemetry': 'Send anonymous usage counts',
  'help.telemetry.title': 'Reports which features are used, with nothing you have drawn and nothing about you.',
  'projector.label': 'Projector',
  'projector.title': 'Opens a second window to point at a projector ({keys}).',

  // -------------------------------------------------------------------------
  // Themes. Each note says what the two main colours are.
  // -------------------------------------------------------------------------
  'theme.light.label': 'Paper',
  'theme.light.note': 'Light: black ink on white paper.',
  'theme.sepia.label': 'Sepia',
  'theme.sepia.note': 'Light: brown ink on warm paper.',
  'theme.blueprint.label': 'Blueprint',
  'theme.blueprint.note': 'Light: dark ink on drawing-office blue.',
  'theme.dark.label': 'Charcoal',
  'theme.dark.note': 'Dark: pale grey on near-black.',
  'theme.midnight.label': 'Midnight',
  'theme.midnight.note': 'Dark: cyan on blue-black.',
  'theme.phosphor.label': 'Phosphor',
  'theme.phosphor.note': 'Dark: green on black, as on an oscilloscope.',

  // -------------------------------------------------------------------------
  // Tools
  // -------------------------------------------------------------------------
  'tool.group': 'Tool',
  'tool.draw.label': 'Draw',
  'tool.draw.title': 'Draws freehand.',
  'tool.line.label': 'Line',
  'tool.line.title': 'Draws a straight line from press to release. Shift snaps the angle.',
  'tool.curve.label': 'Curve',
  'tool.curve.title': 'Draws a curve that eases out and in. Shift snaps the angle.',
  'tool.arc.label': 'Arc',
  'tool.arc.title':
    'Draws an exponential curve, steep at the loud end and flattening towards silence. Shift snaps the angle.',
  'tool.erase.label': 'Erase',
  'tool.erase.title': 'Rubs marks out.',

  'clear.title': 'Clear',
  'clear.all': 'Everything…',
  'clear.all.title': 'Blanks every strip and paints fresh slides ({keys}).',
  'clear.lane.title': 'Blanks the {lane} strip.',

  'reading.label': 'Reading',
  'reading.title': 'Shows the values the scanner reads back from the marks.',

  // -------------------------------------------------------------------------
  // Fidelity. Each switch turns one piece of the original machine's behaviour
  // on or off, so each one needs to say what it changes.
  // -------------------------------------------------------------------------
  'fidelity.label': 'Fidelity',
  'fidelity.servoScanner.label': 'Flying-spot scanner',
  'fidelity.servoScanner.title':
    'Reads each slide with a spot of light that takes time to travel, as the original did. Switched off, the waveform is read instantly.',
  'fidelity.linearPitchScale.label': 'Pitch in Hertz',
  'fidelity.linearPitchScale.title':
    'Spaces pitch evenly in Hertz, so each octave takes twice the height of the one below. Switched off, pitch is spaced evenly by octave.',
  'fidelity.relayLag.label': 'Relay lag',
  'fidelity.relayLag.title':
    'Delays each pitch change by the few milliseconds the relays took to switch.',
  'fidelity.integerHzPitch.label': 'Whole-Hertz pitch',
  'fidelity.integerHzPitch.title':
    'Rounds every pitch to a whole number of Hertz, which is all the relay banks could select.',
  'fidelity.opticalAmplitude.label': 'Optical amplitude',
  'fidelity.opticalAmplitude.title':
    'Smears each change in loudness over a few tens of milliseconds, as the photoresistor did.',
  'fidelity.monoSum.label': 'Mono',
  'fidelity.monoSum.title':
    'Sums the four timbres to one channel. The original machine had one output.',

  // -------------------------------------------------------------------------
  // Timeline and zoom
  // -------------------------------------------------------------------------
  'zoom.group': 'Zoom',
  'zoom.title':
    'Pinch, or hold {mod} and scroll over a strip. Shift and scroll moves along the sheet, and so does dragging the ruler.',
  'zoom.out.label': 'Zoom out',
  'zoom.out.title': 'Shows more of the sheet.',
  'zoom.in.label': 'Zoom in',
  'zoom.in.title': 'Shows less of the sheet, in more detail.',
  'zoom.fit.label': 'Fit the whole sheet',
  'zoom.fit.title': 'Fits all {seconds} seconds in the window ({keys}).',

  // -------------------------------------------------------------------------
  // Strips. The hint sits under the name in small type, so it stays short.
  // -------------------------------------------------------------------------
  'lane.pitch.label': 'Pitch',
  'lane.pitch.hint': 'height is the frequency in Hertz',
  'lane.note.label': 'Note',
  'lane.note.hint': 'one row per note',
  'lane.octave.label': 'Octave',
  'lane.octave.hint': 'one row per octave',
  'lane.amp1.label': 'Amplitude 1',
  'lane.amp2.label': 'Amplitude 2',
  'lane.amp3.label': 'Amplitude 3',
  'lane.amp4.label': 'Amplitude 4',
  'lane.amp.hint': 'height is loudness',
  'lane.vibrato.label': 'Vibrato',
  'lane.vibrato.hint': 'height is the wobble rate, up to {max} a second',
  'lane.bend.hint': 'height is the pitch bend, centre is none',
  'lane.delay.label': 'Delay',
  'lane.delay.hint': 'height is the echo time, {min} ms to {max} s',
  'lane.reverb.label': 'Reverberation',
  'lane.reverb.hint': 'up is wetter',
  'lane.transport.label': 'Transport',
  'lane.transport.hint': 'centre is normal speed',
  'lane.pending': 'not yet wired',

  'lane.mute.title': 'Mutes {lane}.',
  'lane.mute.aria': 'Mute {lane}',
  'lane.muted.title': '{lane} is muted. Click to hear it again.',
  'lane.unmute.aria': 'Unmute {lane}',

  // -------------------------------------------------------------------------
  // What the vibrato strip drives
  // -------------------------------------------------------------------------
  'vibrato.group': 'What this strip drives',
  'vibrato.vibrato.label': 'Vibrato',
  'vibrato.vibrato.title':
    'Reads the height as the wobble rate, up to {max} a second. The bottom rail is no wobble, and the depth is set in the top bar.',
  'vibrato.bend.label': 'Bend',
  'vibrato.bend.title':
    'Reads the height as a pitch offset either side of the centre, as strip 8 was built. At {seconds} seconds to the sheet, a drawn wobble would be finer than a hand can manage.',
  'vibrato.delay.label': 'Delay',
  'vibrato.delay.title':
    'Reads the height as an echo time, from {min} ms to {max} s. The original machine had no delay.',

  // -------------------------------------------------------------------------
  // Reverberation
  // -------------------------------------------------------------------------
  'reverb.group': 'Reverb space',
  'reverb.plate.label': 'Plate',
  'reverb.plate.title':
    'Models a steel plate, the likeliest kind of reverb in the studio at the time.',
  'reverb.room.label': 'Room',
  'reverb.room.title': 'Models a small room, with early reflections and a short tail.',

  // -------------------------------------------------------------------------
  // How pitch is written
  // -------------------------------------------------------------------------
  'pitchmode.group': 'Pitch mode',
  'pitchmode.hertz.label': 'Hertz',
  'pitchmode.hertz.title': 'Reads pitch from one strip, where height is the frequency ({keys}).',
  'pitchmode.notes.label': 'Notes',
  'pitchmode.notes.title':
    'Reads pitch from two strips, one for the note and one for the octave ({keys}).',

  'markmode.group': 'Marks',
  'markmode.dots.label': 'Dots',
  'markmode.dots.title': 'Takes each mark as a note that holds until the next one ({keys}).',
  'markmode.lines.label': 'Lines',
  'markmode.lines.title': 'Follows the line, changing note as it moves ({keys}).',

  'tuning.key': 'Key',
  'tuning.key.title': 'Sets the note the scale starts from.',
  'tuning.scale': 'Scale',
  'tuning.scale.title': 'Snaps marks to the notes of this scale.',

  /*
   * Note names. Letters in English. French music teaching in Quebec uses the
   * fixed-do syllables, so the French locale names the same twelve rows Do to
   * Si, and the printed sheet, the app rows and the key picker all follow.
   */
  'note.0': 'C',
  'note.1': 'C#',
  'note.2': 'D',
  'note.3': 'D#',
  'note.4': 'E',
  'note.5': 'F',
  'note.6': 'F#',
  'note.7': 'G',
  'note.8': 'G#',
  'note.9': 'A',
  'note.10': 'A#',
  'note.11': 'B',

  'scale.chromatic': 'Chromatic',
  'scale.major': 'Major',
  'scale.minor': 'Minor',
  'scale.harmonic-minor': 'Harmonic minor',
  'scale.dorian': 'Dorian',
  'scale.mixolydian': 'Mixolydian',
  'scale.pentatonic': 'Pentatonic',
  'scale.pentatonic-minor': 'Minor pentatonic',
  'scale.blues': 'Blues',
  'scale.whole-tone': 'Whole tone',

  // -------------------------------------------------------------------------
  // Timbres
  // -------------------------------------------------------------------------
  'timbre.head':
    'Each slide is one cycle of the wave. The scanning spot follows the top edge of the paint. A gap lets the spot fall to the bottom, and a second ribbon above it gives the spot a new edge to follow.',
  'timbre.fold.show': 'Show slides',
  'timbre.fold.show.title': 'Opens the four slides again.',
  'timbre.fold.hide': 'Hide slides',
  'timbre.fold.hide.title': 'Folds the four slides away to leave the strips more room.',
  'timbre.character.title': 'Shapes the generated stroke, from round and dull to spiky and bright.',
  'timbre.character.low': 'Round',
  'timbre.character.high': 'Spiky',
  'timbre.wildness.title': 'Sets how often gaps and stacked ribbons appear in a generated stroke.',
  'timbre.wildness.low': 'Calm',
  'timbre.wildness.high': 'Wild',
  'timbre.randomiseAll': 'Randomise all',
  'timbre.randomiseAll.title': 'Paints a new stroke on all four slides.',
  'timbre.name': 'Timbre {n}',
  'timbre.pan.left': 'L',
  'timbre.pan.right': 'R',
  'timbre.pan.aria': 'Pan timbre {n}',
  'timbre.pan.title': 'Pans to {position}. Double-click to centre.',
  'timbre.pan.mono.title': 'Mono is on, so panning does nothing. Moving this turns Mono off.',
  'timbre.pan.centre': 'centre',
  'timbre.pan.left.at': '{percent}% left',
  'timbre.pan.right.at': '{percent}% right',
  'timbre.octave.title': 'Shifts timbre {n} this many octaves from the note.',
  'timbre.octave.aria': 'Octave offset for timbre {n}',
  'timbre.preset.placeholder': 'Preset',
  'timbre.preset.title': 'Paints a starting shape on slide {n}.',
  'timbre.slip.title': 'Sets how far timbre {n} drifts from the others.',
  'timbre.slip.aria': 'Slip for timbre {n}',
  'timbre.randomise.label': 'Randomise',
  'timbre.randomise.title': 'Paints a new stroke on slide {n}.',
  'timbre.unison.title':
    'Draws detuned copies of this timbre as the orange echoes. Click to go back to one voice.',

  'preset.sine': 'Sine',
  'preset.saw': 'Saw',
  'preset.square': 'Square',
  'preset.supersaw': 'Supersaw',
  'preset.detune': 'Detune',
  'preset.blank': 'Blank',
  'preset.smooth': 'Smooth it',

  'slip.steady': 'Steady',
  'slip.drift': 'Drift',
  'slip.wander': 'Wander',
  'slip.loose': 'Loose',

  // -------------------------------------------------------------------------
  // The status line
  // -------------------------------------------------------------------------
  'status.pdf.building': 'Building the PDF…',
  'status.sheet.building': 'Building the sheet…',
  'status.scan.reading': 'Reading the sheet…',
  'status.file.reading': 'Reading the file…',
  'status.saved': 'Saved to {path}',
  'status.opened': 'Opened {path}',
  'status.cleared': 'Cleared.',
  'status.cancelled.export': 'Export cancelled.',
  'status.cancelled.save': 'Save cancelled.',
  'status.cancelled.open': 'Open cancelled.',
  'status.cancelled.import': 'Import cancelled.',
  'status.cancelled': 'Cancelled.',
  'status.failed.export': 'Export failed: {message}',
  'status.failed.save': 'Save failed: {message}',
  'status.failed.open': 'Could not open the file: {message}',
  'status.failed.sheet': 'Could not build the sheet: {message}',
  'status.mono.off':
    'Turned Mono off so the panning can be heard. Turn it back on to hear the machine as it was built.',
  'status.scan.blank': 'Read {sheet}, but found no marks on it.',
  'status.scan.ok': 'Imported {sheet}: {lanes}. The page registered to within {fit} mm.',
  'status.scan.unnamed': 'the sheet',

  'confirm.clear': 'Clear the sheet and start again? This cannot be undone.',
  'error.image': 'Could not read the image.',

  // -------------------------------------------------------------------------
  // What a MIDI import gave up to fit the machine
  // -------------------------------------------------------------------------
  'midi.notes.one': '{n} note',
  'midi.notes.other': '{n} notes',
  'midi.parts': '{parts} parts across {timbres} timbres',
  'midi.fitted': '{seconds} s fitted, speed {rate}x',
  'midi.masked.one': '{n} note dropped under the top line',
  'midi.masked.other': '{n} notes dropped under the top line',
  'midi.outside.octaves.one': '{n} note outside octaves 1 to 8',
  'midi.outside.octaves.other': '{n} notes outside octaves 1 to 8',
  'midi.outside.hz.one': '{n} note above {max} Hz',
  'midi.outside.hz.other': '{n} notes above {max} Hz',

  // -------------------------------------------------------------------------
  // The application menu, in the shell. Title Case in English, because that is
  // the convention on the platforms this ships to.
  // -------------------------------------------------------------------------
  'menu.file': 'File',
  'menu.file.new': 'New',
  'menu.file.open': 'Open…',
  'menu.file.save': 'Save…',
  'menu.file.importScan': 'Import Scan…',
  'menu.file.importMidi': 'Import MIDI…',
  'menu.file.blankLegal': 'Blank Sheet (PDF, Legal)…',
  'menu.file.blankLetter': 'Blank Sheet (PDF, Letter)…',
  'menu.file.exportPdf': 'Export Sheet (PDF)…',
  'menu.file.exportWav': 'Export Audio (WAV)…',
  'menu.file.exportMidi': 'Export MIDI…',
  'menu.view': 'View',
  'menu.view.projector': 'Projector',
  'menu.view.zoomIn': 'Zoom In',
  'menu.view.zoomOut': 'Zoom Out',
  'menu.view.zoomFit': 'Fit Whole Sheet',
  'menu.view.theme': 'Next Theme',
  'menu.view.play': 'Play or Pause',
  'menu.view.stop': 'Stop',
  'menu.view.pitchMode': 'Pitch in Hertz or Notes',
  'menu.view.markMode': 'Notes as Dots or Lines',
  'menu.help.manual': 'Manual',
  'menu.help.machine': 'About the Oramics Machine',
  'menu.help.github': 'Daphne on GitHub',

  // -------------------------------------------------------------------------
  // Save and open dialogs, in the shell
  // -------------------------------------------------------------------------
  'dialog.save.title': 'Save performance',
  'dialog.open.title': 'Open performance',
  'dialog.export.pdf': 'Export sheet',
  'dialog.export.wav': 'Export audio',
  'dialog.export.midi': 'Export MIDI',
  'dialog.filter.session': 'Daphne performance',
  'dialog.filter.json': 'JSON',
  'dialog.filter.pdf': 'PDF',
  'dialog.filter.wav': 'WAV audio',
  'dialog.filter.midi': 'MIDI',
  'window.editor': 'Daphne',
  'window.projector': 'Daphne Projector',

  // -------------------------------------------------------------------------
  // The printed sheets. Titles and blurbs head a sheet; instruction lines run
  // across the footer strip and are drawn one per line with no wrapping, so
  // each line has to fit the page on its own.
  // -------------------------------------------------------------------------
  'paper.legal': 'US Legal',
  'paper.letter': 'US Letter',

  'sheet.lane': 'LANE',
  'sheet.drawnBy': 'DRAWN BY',
  'sheet.piece': 'PIECE',
  'sheet.seconds': 'SECONDS',
  'sheet.degrees': 'DEGREES',
  'sheet.cycleNote': 'the x axis is one cycle of the wave',
  'sheet.noBend': 'no bend',
  'sheet.zero': 'zero',
  'sheet.silence': 'silence',
  'sheet.full': 'full',
  'sheet.still': 'still',
  'sheet.fast': 'fast',
  'sheet.dry': 'dry',
  'sheet.wet': 'wet',
  'sheet.normal': 'normal',
  'sheet.perSecond': '{n} a second',
  'sheet.oneCycle': 'one cycle',
  'sheet.pitchMark': '{note} {hz} Hz',
  'sheet.timbres': 'TIMBRES',
  'sheet.combinedTitle': 'Daphne Composition Sheet',
  'sheet.rulerCaption': '1 cm = 1 s   ·   {speed} mm/s   ·   read head travels this way >',
  'sheet.slideCaption':
    'Each panel is one cycle of a wave rather than a stretch of time. Start and end at the same height or you will hear a click once per cycle.',
  'sheet.subject':
    'Drawing templates for an Oramics-style drawn-sound instrument. {paper}, landscape. The time field is {field} mm = {duration} s, so one second is {speed} mm. Print at 100%: do not scale to fit.',
  'sheet.docTitleBare': 'Oramics drawing sheets',
  'sheet.footer': 'Daphne  ·  sheet {sheet}  ·  {extent}',
  'sheet.download': 'Download Daphne at signalfunctionset.com',
  'sheet.docTitle': 'Oramics drawing sheets {sheet}',
  'sheet.sessionTitle': 'Daphne session {sheet}',

  'role.AMP.title': 'Amplitude {n}',
  'role.AMP.blurb': 'This strip sets how loud timbre {n} is over time.',
  'role.AMP.strip': 'Strip {strip} of 10',
  'role.AMP.hint': 'height is loudness',
  'role.AMP.i0':
    'Draw one continuous line. Its height is loudness: the bottom rail is silence, the top rail is full.',
  'role.AMP.i1':
    'Leave the paper blank for silence. Fill solid below the line if you prefer, because both read the same.',
  'role.AMP.i2':
    'Sharp corners come out softened. The original set level with a light bulb and a photoresistor,',
  'role.AMP.i3':
    'so every attack smears by a few tens of milliseconds. Allow for that as you draw.',

  'role.PCH.title': 'Pitch',
  'role.PCH.blurb': 'This strip sets the frequency over time, in cycles per second.',
  'role.PCH.strip': 'Strips 1-4, reinterpreted',
  'role.PCH.hint': 'height is the frequency in Hertz, spaced evenly',
  'role.PCH.i0':
    'Draw a line. Its height is the frequency in Hertz, measured straight up the scale,',
  'role.PCH.i1':
    'so each octave takes twice the height of the one below it. That is how the machine read pitch.',
  'role.PCH.i2':
    'You need not draw the whole way across. The relays latch, so a frequency holds until you',
  'role.PCH.i3': 'change it. Use the neume sheet if you want to punch the binary yourself.',

  'role.NOTE.title': 'Note',
  'role.NOTE.blurb': 'This strip sets which of the twelve notes plays, with C at the bottom.',
  'role.NOTE.strip': "Daphne Oram's 1976 design, built by Tom Richards",
  'role.NOTE.hint': 'one row per note',
  'role.NOTE.i0':
    'Mark a row to choose a note. With dots, each mark holds until the next one;',
  'role.NOTE.i1':
    'with lines, the note follows the line as it moves. Either way the app snaps to the',
  'role.NOTE.i2':
    'nearest note of the key and scale you pick, so a mark between two rows still plays in tune.',

  'role.OCT.title': 'Octave',
  'role.OCT.blurb': 'This strip sets which octave the note plays in, lowest at the bottom.',
  'role.OCT.strip': "Daphne Oram's 1976 design, built by Tom Richards",
  'role.OCT.hint': 'one row per octave',
  'role.OCT.i0':
    'Mark a row to choose an octave. Leave it blank and the notes play around middle C.',

  'role.NEU.title': 'Pitch in neumes',
  'role.NEU.blurb': 'This strip sets the frequency in whole Hertz, as weighted binary.',
  'role.NEU.strip': 'Strips 1-4 of 10',
  'role.NEU.hint': 'whole Hertz, in weighted binary',
  'role.NEU.i0':
    'Write the frequency in the top row, one whole number of cycles per second per column.',
  'role.NEU.i1':
    'Then fill the cells under each digit that add up to it. The weights are 1 2 4 2, not 8 4 2 1,',
  'role.NEU.i2':
    'so 6 is 4+2 and 8 is 2+4+2. Both of the two ways to write 4 read back the same.',
  'role.NEU.i3':
    'Columns are one second. Leave one blank to hold the previous pitch: the relays latch.',

  'role.VIB.title': 'Vibrato',
  'role.VIB.blurb': 'This strip sets how fast the pitch wobbles.',
  'role.VIB.strip': 'Strip 8 of 10',
  'role.VIB.hint': 'up is a faster wobble',
  'role.VIB.i0':
    'Draw one continuous line. The bottom rail is a steady note, the top rail is ten wobbles a second.',
  'role.VIB.i1':
    'Singers and string players sit between four and seven, which is the middle of the band.',
  'role.VIB.i2':
    'A line that climbs off the bottom rail starts the note steady and adds wobble as it goes.',
  'role.VIB.i3':
    'How far each wobble bends the pitch is set in the app. This sheet sets the rate.',

  'role.REV.title': 'Reverberation',
  'role.REV.blurb': 'This strip sets how much of the mix is sent to the plate.',
  'role.REV.strip': 'Strip 9 of 10',
  'role.REV.hint': 'up is wetter',
  'role.REV.i0':
    'Draw one continuous line. The bottom rail is completely dry, the top rail is fully wet.',
  'role.REV.i1': 'This applies to the whole four-timbre mix rather than to one voice.',
  'role.REV.i2':
    'Reverb tails outlast the line that made them. Expect wet sound after you return to the floor.',

  'role.TRN.title': 'Transport',
  'role.TRN.blurb': 'This strip sets the speed of the read head itself.',
  'role.TRN.strip': 'Strip 10 of 10',
  'role.TRN.hint': 'centre is normal speed',
  'role.TRN.i0':
    'Draw one continuous line. The heavy centre line is normal speed, the top rail is double speed',
  'role.TRN.i1':
    'and the bottom rail is a tenth. Everything slows and speeds together, pitch included.',
  'role.TRN.i2':
    'This strip warps its own time axis, so the printed ruler is only correct',
  'role.TRN.i3': 'while the line sits on the centre.',

  'role.WAV.title': 'Waveform slide {n}',
  'role.WAV.blurb': 'This slide sets the tone colour of timbre {n}, as one single cycle.',
  'role.WAV.strip': 'Painted glass slide rather than film',
  'role.WAV.hint': 'one cycle, left to right',
  'role.WAV.i0':
    'The x axis of this sheet is one cycle of a wave rather than a stretch of time.',
  'role.WAV.i1':
    'Draw left to right without doubling back. The scanner follows a contour, so it cannot',
  'role.WAV.i2':
    'read a line that loops over itself. Start and end at the same height or you will hear',
  'role.WAV.i3':
    'a click once per cycle. Fill solid below the line if you like: Daphne Oram painted these black underneath.',
} as const;

/** Every key in the dictionary. A locale that misses one fails to compile. */
export type Key = keyof typeof en;

/** A complete locale. */
export type Dict = Record<Key, string>;

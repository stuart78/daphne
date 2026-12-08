import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type JSX } from 'react';

import {
  FAITHFUL,
  NOTE_ROWS,
  OCTAVE_ROWS,
  LOWEST_OCTAVE,
  randomSlideField,
  type Fidelity,
  type LaneName,
  type PitchMode,
  type ReverbSpace,
  type Unison,
  type VibratoMode,
  ECHO_MAX_S,
  ECHO_MIN_S,
  MAX_VIBRATO_HZ,
  echoSeconds,
  unisonRatios,
} from '@oramics/engine';
import { HELP_LINKS, LOCALES, shellStrings, t, tnum } from '@oramics/i18n';
import type { Layout, Paper } from '@oramics/template';

import { AudioClient } from './audio/client.js';
import { LANE_ORDER } from './audio/protocol.js';
import type { BounceInput } from './bounce.js';
import { exportBlankPdf, exportSessionPdf } from './export.js';
import { openEditorLink, type ProjectorMessage } from './projectorLink.js';
import { exportMidi, exportWav } from './render.js';
import { decodeSession, encodeSession, type Session, type SessionSettings } from './session.js';
import { readMidiFile } from './midi.js';
import { signal, setTelemetryEnabled, telemetryEnabled, telemetryPossible } from './telemetry.js';
import {
  CHROMATIC,
  SCALES,
  SHARP_ROWS,
  inScale,
  noteNames,
  readRows,
  scaleName,
  snapNote,
  type MarkMode,
  type Tuning,
} from './music.js';
import { isBlank, scanImageFile, toBitmaps } from './scan.js';
import {
  openSession,
  pickImage,
  pickMidi,
  readAutosave,
  saveSession,
  writeAutosave,
  writeAutosaveNow,
} from './sessionFile.js';
import type { ShellCommand } from './shell.js';
import {
  LANE_DEFS,
  LANE_SAMPLES,
  SLIDE_HEIGHT,
  SLIDE_WIDTH,
  makeAllLanes,
  laneLabel,
  makeLane,
  paintSlide,
  smoothSlide,
  type LaneMap,
  type LaneTrack,
  type SlideShape,
} from './lanes.js';
import { BarSlider } from './ui/BarSlider.js';
import { DrawPad, type Tool } from './ui/DrawPad.js';
import { useLocale } from './ui/locale.js';
import { MenuButton, type MenuAction } from './ui/MenuButton.js';
import { PanDot } from './ui/PanDot.js';
import { PaintPad } from './ui/PaintPad.js';
import { Ruler } from './ui/Ruler.js';
import { MOD, shortcut } from './ui/shortcuts.js';
import { THEMES, applyTheme, initialTheme, themeLabel, themeNote, type Theme } from './ui/theme.js';
import { useNarrowWindow, useShortWindow } from './ui/useWindowShape.js';
import { FULL, follow, zoomAt, type View } from './ui/view.js';

/** Matches the printed sheet: 300 mm of field at 10 mm/s. */
const DURATION_S = 30;

/**
 * The machine's habits, in the order the tools row lists them.
 *
 * Named here because they are drawn twice: as a row of switches where there
 * is room, and as one menu where there is not.
 */
const FIDELITY_KEYS = [
  'servoScanner',
  'linearPitchScale',
  'relayLag',
  'integerHzPitch',
  'opticalAmplitude',
  'monoSum',
] as const;

/**
 * Whether this shell can open the projector.
 *
 * Only the desktop one can: it is a second window on a second display. iOS
 * answers the call with a flat `false`, because an iPhone has no such thing
 * and an iPad gets a second screen only as a scene the system grants, and a
 * plain browser has no shell to answer at all. Both drew the button anyway
 * and did nothing when it was pressed, which on a phone cost a slot in a
 * header that has none to spare.
 *
 * Absent `platform` means Electron, the shell that predates the field.
 */
const canProject = window.oramics !== undefined && (window.oramics.platform ?? 'electron') === 'electron';

/**
 * How often a slide being painted is pushed to the audio thread.
 *
 * Each push blurs a 512x256 field for the scanning spot — about 8 ms — and
 * transfers half a megabyte. Doing that per pointer move saturates the main
 * thread and floods the worklet's port. Coalescing to roughly ten a second is
 * imperceptible while painting and leaves both threads idle in between; the
 * pending map always holds the latest field, so the final state of a stroke
 * still lands.
 */
const SLIDE_PUSH_MS = 90;

/** Quiet time after a change before the session is written for next launch. */
const AUTOSAVE_MS = 1000;

/**
 * Guide lines on the delay lane, at times worth aiming for. The lane is
 * exponential in time, so these are not evenly spaced.
 */
const ECHO_GUIDE_S = [0.125, 0.25, 0.5, 1];
const ECHO_GUIDES = ECHO_GUIDE_S.map(
  (t) => Math.log(t / ECHO_MIN_S) / Math.log(ECHO_MAX_S / ECHO_MIN_S),
);

/** Guide lines on the vibrato lane, in wobbles per second. The lane is linear. */
const VIBRATO_GUIDE_HZ = [2, 4, 6, 8];
const VIBRATO_GUIDES = VIBRATO_GUIDE_HZ.map((hz) => hz / MAX_VIBRATO_HZ);

/** A pan setting in words, for the tooltip. */
/** An error's message, for a status line that has to say something. */
const messageOf = (err: unknown): string => (err instanceof Error ? err.message : String(err));

const panLabel = (p: number): string => {
  if (Math.abs(p) < 0.025) return t('timbre.pan.centre');
  const percent = Math.round(Math.abs(p) * 100);
  return t(p < 0 ? 'timbre.pan.left.at' : 'timbre.pan.right.at', { percent });
};

/** How far apart the detuned echoes are drawn on a slide, per cent of detune. */
const GHOST_COLUMNS_PER_CENT = 1.4;

/** One voice per timbre: the machine as built. */
const NO_UNISON: Unison = { voices: 1, cents: 0 };

/**
 * The waveform presets on each timbre. Sine, saw and square paint the slide.
 * Supersaw paints a saw and stacks seven detuned copies of it; detune leaves
 * the painting alone and adds three. Neither of those two is anything the
 * machine could do: it had one spot per slide.
 */
const PRESETS: {
  id: 'sine' | 'saw' | 'square' | 'supersaw' | 'detune' | 'blank';
  shape: SlideShape | null;
  unison: Unison;
}[] = [
  { id: 'sine', shape: 'sine', unison: NO_UNISON },
  { id: 'saw', shape: 'saw', unison: NO_UNISON },
  { id: 'square', shape: 'square', unison: NO_UNISON },
  { id: 'supersaw', shape: 'saw', unison: { voices: 7, cents: 25 } },
  { id: 'detune', shape: null, unison: { voices: 3, cents: 12 } },
  // Clear glass. The spot has nothing to ride, so the timbre goes quiet: a way
  // to take a voice out without drawing its amplitude down to nothing.
  { id: 'blank', shape: 'blank', unison: NO_UNISON },
];

/** Slip settings, as words rather than a number nobody can hear in the abstract. */
const SLIPS: { id: 'steady' | 'drift' | 'wander' | 'loose'; amount: number }[] = [
  { id: 'steady', amount: 0 },
  { id: 'drift', amount: 0.35 },
  { id: 'wander', amount: 0.7 },
  { id: 'loose', amount: 1 },
];

/**
 * A fresh set of slides. Randomised rather than four identical sines, so a new
 * session already sounds like something.
 */
const freshSlides = (): Float32Array[] =>
  Array.from(
    { length: 4 },
    () =>
      randomSlideField(Math.floor(Math.random() * 2 ** 31), { roundness: 0.5, wildness: 0.4 })
        .field,
  );

/** Everything a session carries, as the app opens: the machine as built. */
const DEFAULT_SETTINGS: SessionSettings = {
  globalSpeed: 1,
  vibratoCents: 50,
  fidelity: FAITHFUL,
  pitchMode: 'hertz',
  markMode: 'lines',
  root: 0,
  scale: 'chromatic',
  unison: Array.from({ length: 4 }, () => NO_UNISON),
  presets: ['', '', '', ''],
  pan: [0, 0, 0, 0],
  muted: [],
  octaves: [0, 0, 0, 0],
  slip: [0, 0, 0, 0],
  vibratoMode: 'vibrato',
  echoFeedback: 0.5,
  reverbSpace: 'plate',
};

/*
 * Transport icons. Drawn here rather than typed as characters: the glyphs for
 * these sit at different heights in different fonts, and a button that shifts
 * its contents by a pixel when it changes state looks broken.
 */
const PlayIcon = (): JSX.Element => (
  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
    <path d="M3 1.5 L10 6 L3 10.5 Z" fill="currentColor" />
  </svg>
);

const PauseIcon = (): JSX.Element => (
  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
    <rect x="2.5" y="1.5" width="2.8" height="9" fill="currentColor" />
    <rect x="6.7" y="1.5" width="2.8" height="9" fill="currentColor" />
  </svg>
);

const SoundIcon = (): JSX.Element => (
  <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false">
    <path
      d="M2 5.4 H4.2 L7.4 2.6 V11.4 L4.2 8.6 H2 Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path d="M9.4 5.2 A2.6 2.6 0 0 1 9.4 8.8" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

const MutedIcon = (): JSX.Element => (
  <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false">
    <path
      d="M2 5.4 H4.2 L7.4 2.6 V11.4 L4.2 8.6 H2 Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <path d="M9.4 5.4 L12.4 8.6 M12.4 5.4 L9.4 8.6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

const StopIcon = (): JSX.Element => (
  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
    <rect x="2.2" y="2.2" width="7.6" height="7.6" rx="1" fill="currentColor" />
  </svg>
);

const RewindIcon = (): JSX.Element => (
  <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false">
    <rect x="1.5" y="1.5" width="1.8" height="9" fill="currentColor" />
    <path d="M11 1.5 L4.5 6 L11 10.5 Z" fill="currentColor" />
  </svg>
);

const PencilIcon = (): JSX.Element => (
  <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false">
    <path
      d="M2 12 L2.6 9.6 L9.6 2.6 L11.4 4.4 L4.4 11.4 Z M10.4 1.8 L12.2 3.6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  </svg>
);

const EraserIcon = (): JSX.Element => (
  <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false">
    <path
      d="M4.6 11.5 L1.8 8.7 L8.2 2.3 L11 5.1 Z M5.6 12 L12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  </svg>
);

const LineIcon = (): JSX.Element => (
  <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false">
    <path d="M2.6 11.4 L11.4 2.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    <circle cx="2.6" cy="11.4" r="1.5" fill="currentColor" />
    <circle cx="11.4" cy="2.6" r="1.5" fill="currentColor" />
  </svg>
);

const CurveIcon = (): JSX.Element => (
  <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false">
    <path
      d="M2.6 11.4 C 6 11.4 8 2.6 11.4 2.6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
    <circle cx="2.6" cy="11.4" r="1.5" fill="currentColor" />
    <circle cx="11.4" cy="2.6" r="1.5" fill="currentColor" />
  </svg>
);

/** One shoulder rather than two: the exponential, steep at one end and flat at the other. */
const ArcIcon = (): JSX.Element => (
  <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false">
    <path
      d="M2.6 11.4 C 8.4 11.4 11.4 8.4 11.4 2.6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
    <circle cx="2.6" cy="11.4" r="1.5" fill="currentColor" />
    <circle cx="11.4" cy="2.6" r="1.5" fill="currentColor" />
  </svg>
);

const LanguageIcon = (): JSX.Element => (
  <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false">
    <circle cx="7" cy="7" r="5.4" fill="none" stroke="currentColor" strokeWidth="1.2" />
    <path
      d="M1.6 7 H12.4 M7 1.6 C 4.4 4 4.4 10 7 12.4 M7 1.6 C 9.6 4 9.6 10 7 12.4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
    />
  </svg>
);

const TrashIcon = (): JSX.Element => (
  <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false">
    <path
      d="M2.6 3.6 L11.4 3.6 M5.4 3.6 L5.4 2.2 L8.6 2.2 L8.6 3.6 M3.8 3.6 L4.4 12 L9.6 12 L10.2 3.6 M6 5.6 L6.2 10 M8 5.6 L7.8 10"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  </svg>
);

/** A magnifier, with a bar or a cross in it for out and in. */
const ZoomIcon = ({ sign }: { sign: 'out' | 'in' }): JSX.Element => (
  <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false">
    <circle cx="6.2" cy="6.2" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.3" />
    <path d="M9.4 9.4 L12.6 12.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    <path
      d={sign === 'in' ? 'M4.2 6.2 H8.2 M6.2 4.2 V8.2' : 'M4.2 6.2 H8.2'}
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
  </svg>
);

/** The whole sheet, edge to edge: two walls and an arrow filling the space. */
const FitIcon = (): JSX.Element => (
  <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false">
    <path
      d="M1.6 3 V11 M12.4 3 V11 M4 7 H10 M4 7 L5.8 5.2 M4 7 L5.8 8.8 M10 7 L8.2 5.2 M10 7 L8.2 8.8"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Send a Help link to wherever links belong on this platform.
 *
 * A shell opens it outside the app: an Electron window and a WKWebView are
 * both the editor, and following a link in place would replace the instrument
 * with a web page and leave no way back. In a plain browser a new tab is
 * already that, so `window.open` is the whole answer.
 *
 * `noopener` because the opened page can otherwise reach back through
 * `window.opener` and navigate this one.
 */
const openHelpLink = (url: string): void => {
  if (window.oramics?.openExternal) {
    window.oramics.openExternal(url);
    return;
  }
  window.open(url, '_blank', 'noopener,noreferrer');
};

const HelpIcon = (): JSX.Element => (
  <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false">
    <circle cx="7" cy="7" r="5.6" fill="none" stroke="currentColor" strokeWidth="1.2" />
    <path
      d="M5.4 5.4a1.7 1.7 0 1 1 1.9 2.1v1"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    <circle cx="7.1" cy="10.2" r="0.75" fill="currentColor" />
  </svg>
);

/** Everything else in the header, where there is room for one button only. */
const MoreIcon = (): JSX.Element => (
  <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false">
    <path
      d="M2.2 4 H11.8 M2.2 7 H11.8 M2.2 10 H11.8"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
  </svg>
);

const ProjectorIcon = (): JSX.Element => (
  <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false">
    <rect
      x="1.4"
      y="3.2"
      width="11.2"
      height="7.2"
      rx="1.2"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
    />
    <path d="M5 12.4 L7 10.4 L9 12.4" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" />
    <circle cx="7" cy="6.8" r="1.6" fill="none" stroke="currentColor" strokeWidth="1.2" />
  </svg>
);

const PaletteIcon = (): JSX.Element => (
  <svg viewBox="0 0 14 14" width="14" height="14" aria-hidden="true" focusable="false">
    <path
      d="M7 1.4 A5.6 5.6 0 1 0 7 12.6 C8 12.6 8.2 11.9 7.8 11.4 C7.2 10.6 7.7 9.8 8.6 9.8 L10 9.8 A2.6 2.6 0 0 0 12.6 7.2 C12.6 4 10.1 1.4 7 1.4 Z"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <circle cx="4.6" cy="5.4" r="0.9" fill="currentColor" />
    <circle cx="7" cy="4" r="0.9" fill="currentColor" />
    <circle cx="9.6" cy="5.6" r="0.9" fill="currentColor" />
    <circle cx="4.6" cy="8.6" r="0.9" fill="currentColor" />
  </svg>
);

/** Blank paper, for a strip the engine is told to ignore. */
const BLANK_LANE = new Float32Array(LANE_SAMPLES).fill(Number.NaN);

/** Lanes the engine hears through the note reading rather than as drawn. */
const PITCH_LANES = new Set<keyof LaneMap>(['pitch', 'octave']);

/** Octave rows, bottom first, named the way a keyboard names them. */
const OCTAVE_LABELS = Array.from({ length: OCTAVE_ROWS }, (_, i) => String(i + LOWEST_OCTAVE));

export const App = (): JSX.Element => {
  const [lanes, setLanes] = useState<LaneMap>(makeAllLanes);
  const [slides, setSlides] = useState<Float32Array[]>(freshSlides);

  const [unison, setUnison] = useState<Unison[]>(DEFAULT_SETTINGS.unison);
  /** Where each timbre sits, -1 left to 1 right. Heard only with Mono off. */
  const [pan, setPan] = useState<number[]>(DEFAULT_SETTINGS.pan);
  /*
   * Strips the machine is told to ignore, so a piece can be taken apart and
   * listened to a part at a time. A muted strip keeps its drawing; the engine
   * is simply handed blank paper for it, and blank paper already means
   * something sensible on every lane: silence on an amplitude, no wobble on
   * vibrato, normal speed on the transport.
   */
  const [muted, setMuted] = useState<LaneName[]>(DEFAULT_SETTINGS.muted);
  /** How far each timbre sits from the note being played, in octaves. */
  const [octaves, setOctaves] = useState<number[]>(DEFAULT_SETTINGS.octaves);
  /** How far each timbre's own clock wanders from the others. */
  const [slip, setSlip] = useState<number[]>(DEFAULT_SETTINGS.slip);
  const toggleMute = (name: LaneName): void =>
    setMuted((prev) => (prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name]));
  // Read inside callbacks that are not rebuilt on every mute, so they see the
  // current set rather than the one they closed over.
  const mutedRef = useRef(muted);
  mutedRef.current = muted;
  /** What the vibrato strip drives, and where the reverb send goes. */
  const [vibratoMode, setVibratoMode] = useState<VibratoMode>(DEFAULT_SETTINGS.vibratoMode);
  const [echoFeedback, setEchoFeedback] = useState(DEFAULT_SETTINGS.echoFeedback);
  const [reverbSpace, setReverbSpace] = useState<ReverbSpace>(DEFAULT_SETTINGS.reverbSpace);
  const delay = vibratoMode === 'delay';
  const bend = vibratoMode === 'bend';
  /** What the height of the vibrato strip means, in the mode it is in. */
  const vibratoHint = delay
    ? t('lane.delay.hint', {
        min: Math.round(echoSeconds(0) * 1000),
        max: tnum(echoSeconds(1), 1),
      })
    : bend
      ? t('lane.bend.hint')
      : t('lane.vibrato.hint', { max: MAX_VIBRATO_HZ });
  /** The preset each timbre was last set from, or '' once it has been painted over. */
  const [presets, setPresets] = useState<string[]>(DEFAULT_SETTINGS.presets);
  const setPreset = (index: number, id: string): void =>
    setPresets((prev) => (prev[index] === id ? prev : prev.map((p, i) => (i === index ? id : p))));

  /*
   * The detuned copies as echoes on the slide, in columns either side. Scaled so
   * a supersaw's spread reads at a glance without smearing the stroke into a
   * block. Memoised: a new array would repaint every slide on every render.
   */
  const ghosts = useMemo(
    () =>
      unison.map((u) =>
        unisonRatios(u).map((r) => Math.round(1200 * Math.log2(r) * GHOST_COLUMNS_PER_CENT)),
      ),
    [unison],
  );

  const [theme, setTheme] = useState<Theme>(initialTheme);

  /*
   * The language. Held in state only so that changing it re-renders: the
   * strings themselves come from a module variable inside `@oramics/i18n`,
   * which `setLocale` has already updated by the time this render runs.
   */
  const [locale, setLocale] = useLocale();

  /*
   * The native menu and the file dialogs live in the main process, which has no
   * access to the dictionary, so the window posts its strings across. Runs on
   * mount as well as on every change: main comes up in whatever language the
   * desktop is set to, which is not always the one that was picked here.
   */
  useEffect(() => {
    void window.oramics?.setStrings(shellStrings(locale));
  }, [locale]);

  // A layout effect, not a passive one: passive effects run children-first, so
  // the pads would repaint from the old palette before this landed.
  useLayoutEffect(() => {
    applyTheme(theme);
    // The shell paints the window before the page loads, so it has to be told
    // what colour to paint it next time. Otherwise a theme picked by hand opens
    // on a frame of whatever the desktop is set to.
    //
    // The panel rather than the page. On a phone this colour is not only the
    // frame before the page arrives: it is the strip behind the status bar and
    // the one under the home indicator for as long as the app runs, and both of
    // those sit against the header and the slides panel rather than against the
    // page behind them.
    const background = getComputedStyle(document.documentElement)
      .getPropertyValue('--panel')
      .trim();
    if (background) window.oramics?.rememberBackground(background);
  }, [theme]);
  /*
   * What the pointer does on a lane. Erasing is one of the tools rather than a
   * switch beside them: you are either laying ink or taking it off.
   */
  const [tool, setTool] = useState<Tool>('draw');
  const erasing = tool === 'erase';
  /** Bias for the generator: 0 spiky and harsh, 1 round and soft. */
  const [character, setCharacter] = useState(0.5);
  /** How eventful generated slides are — gaps, stacked ribbons, weight changes. */
  const [wildness, setWildness] = useState(0.4);
  /**
   * Whether the four slides are on screen.
   *
   * null follows the window: open where there is room for them and the strips
   * both, folded where there is not. Once it has been set by hand the choice
   * stands, so folding them on a desktop window does not spring back open the
   * next time the window is resized.
   */
  const [slidesOpen, setSlidesOpen] = useState<boolean | null>(null);
  const shortWindow = useShortWindow();
  const narrowWindow = useNarrowWindow();
  /*
   * A phone-sized window, held either way. Landscape runs out of height and
   * portrait runs out of width, but what has to give is the same in both: the
   * header behind one button, the fidelity switches behind another, and the
   * strips left as much of the window as there is.
   */
  const compact = shortWindow || narrowWindow;
  /*
   * The slides start folded on a phone held either way. Half of a portrait
   * window is three strips of the nine, which is not enough of the sheet to
   * work on, and the strips are what you play from. One press opens them.
   */
  const showSlides = slidesOpen ?? !compact;
  /**
   * Whether anonymous usage counts are being sent.
   *
   * State as well as storage, because the Help menu shows a tick beside it
   * and a tick that does not move when it is clicked reads as a broken
   * control rather than as a setting that did not take.
   */
  const [telemetryOn, setTelemetryOn] = useState(telemetryEnabled);

  const [playing, setPlaying] = useState(false);
  const [globalSpeed, setGlobalSpeed] = useState(DEFAULT_SETTINGS.globalSpeed);
  const [vibratoCents, setVibratoCents] = useState(DEFAULT_SETTINGS.vibratoCents);
  const [fidelity, setFidelity] = useState<Fidelity>(DEFAULT_SETTINGS.fidelity);
  const [heads, setHeads] = useState<Record<string, number>>({});
  const [hz, setHz] = useState(0);
  const [status, setStatus] = useState('');
  /** The slice of the sheet on screen. One window, every lane. */
  const [view, setView] = useState<View>(FULL);
  /**
   * The registered paper behind each lane, once a sheet has been imported.
   *
   * Held as bitmaps so the pads can blit a slice of them per frame. Cleared
   * whenever the session stops being that sheet.
   */
  const [paper, setPaper] = useState<Record<string, ImageBitmap> | null>(null);
  const [showReading, setShowReading] = useState(true);

  /*
   * How pitch is drawn.
   *
   * Hertz is the original machine: one line, height is the frequency. Notes
   * splits it into a note band and an octave band, the shape of Oram's 1976
   * design. The engine behind both is the same machine; only the reading of the
   * marks changes.
   */
  const [pitchMode, setPitchMode] = useState<PitchMode>(DEFAULT_SETTINGS.pitchMode);
  const [markMode, setMarkMode] = useState<MarkMode>(DEFAULT_SETTINGS.markMode);
  const [tuning, setTuning] = useState<Tuning>(CHROMATIC);
  const layout: Layout = pitchMode === 'notes' ? 'TONE' : 'FULL';

  /*
   * What the note and octave marks are read as.
   *
   * Computed here, once, and used twice: sent to the engine as the notes to
   * play, and drawn over the marks so what you see is what plays.
   */
  const tonal = useMemo(() => {
    if (pitchMode !== 'notes') return null;
    return {
      note: readRows(lanes.pitch.values, lanes.pitch.strokes, NOTE_ROWS, markMode, (r) =>
        snapNote(r, tuning),
      ),
      octave: readRows(lanes.octave.values, lanes.octave.strokes, OCTAVE_ROWS, markMode),
    };
  }, [pitchMode, markMode, tuning, lanes.pitch, lanes.octave]);

  const client = useRef<AudioClient>(null);
  if (client.current === null) client.current = new AudioClient();

  /** Every lane but pitch and octave, which the reading effect sends. */
  /**
   * What the engine should hear from a strip: what is drawn on it, or blank
   * paper if it is muted. The drawing stays on screen either way.
   */
  const heard = (name: LaneName, values: Float32Array): Float32Array =>
    mutedRef.current.includes(name) ? BLANK_LANE : values;

  const sendControlLanes = (next: LaneMap): void => {
    for (const def of LANE_DEFS) {
      if (!PITCH_LANES.has(def.name)) {
        client.current!.sendLane(def.name, heard(def.name, next[def.name].values), DURATION_S);
      }
    }
  };

  /** Resend everything to the projector. Rewritten each render, see below. */
  const postAll = useRef<() => void>(() => {});
  const link = useRef<ReturnType<typeof openEditorLink>>(null);
  // Opened in an effect, not during render, so a remount gets a fresh one
  // rather than posting into the one the unmount closed.
  useEffect(() => {
    const opened = openEditorLink(() => postAll.current());
    link.current = opened;
    return () => {
      opened.close();
      link.current = null;
    };
  }, []);

  // Push every lane once the worklet exists; the client queues until then.
  useEffect(() => {
    sendControlLanes(lanes);
    slides.forEach((f, i) => client.current!.sendSlide(i, f));
    // Deliberately once on mount — later edits push individually.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const off = client.current!.onMeters((m) => {
      const next: Record<string, number> = {};
      LANE_ORDER.forEach((name, i) => {
        next[name] = (m.positions[i] ?? 0) / DURATION_S;
      });
      setHeads(next);
      setHz(m.hz);
    });
    return off;
  }, []);

  // The projector is a pure view. Drawings go only when they change...
  const lanesMessage = (): ProjectorMessage => ({
    kind: 'lanes',
    lanes,
    pitchMode,
    reading: tonal ? { pitch: tonal.note, octave: tonal.octave } : null,
    shaded: Array.from({ length: NOTE_ROWS }, (_, r) => r).filter((r) =>
      tuning.scale === 'chromatic' ? SHARP_ROWS.has(r) : !inScale(r, tuning),
    ),
    locale,
  });
  const transportMessage = (): ProjectorMessage => ({ kind: 'transport', heads, hz, playing });
  postAll.current = () => {
    link.current?.post(lanesMessage());
    link.current?.post(transportMessage());
  };

  useEffect(() => {
    link.current?.post(lanesMessage());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lanes, tonal, pitchMode, tuning, locale]);

  // ...and the read heads go at meter rate, carrying nothing bulky.
  useEffect(() => {
    link.current?.post(transportMessage());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heads, hz, playing]);

  /*
   * Keep the pitch head in shot while playing.
   *
   * Zoomed in, a moving head leaves the window within a second or two and you
   * end up chasing it by hand. `follow` pages rather than creeps, and returns
   * the view unchanged while the head is comfortably inside, so this settles
   * instead of re-rendering on every meter tick.
   */
  useEffect(() => {
    if (!playing) return;
    const at = heads.pitch;
    if (at === undefined) return;
    setView((prev) => follow(prev, at));
  }, [heads, playing]);

  const updateLane = useCallback((name: keyof LaneMap, track: LaneTrack) => {
    setLanes((prev) => ({ ...prev, [name]: track }));
    // Pitch and octave go through the reading first, in the effect below.
    if (!PITCH_LANES.has(name)) client.current!.sendLane(name, heard(name, track.values), DURATION_S);
  }, []);

  /*
   * The pitch lanes, as the engine should hear them.
   *
   * In Hertz mode that is the line as drawn. In Notes mode it is the reading:
   * one chosen row per column, snapped to the key, with dots already turned
   * into notes that hold. Sending the raw marks there would make the engine
   * play every wobble of a line as a different note.
   */
  useEffect(() => {
    const c = client.current!;
    c.send({ type: 'pitchMode', mode: pitchMode });
    c.sendLane('pitch', heard('pitch', tonal ? tonal.note : lanes.pitch.values), DURATION_S);
    c.sendLane('octave', heard('octave', tonal ? tonal.octave : lanes.octave.values), DURATION_S);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pitchMode, tonal, lanes.pitch, lanes.octave, muted]);

  const pendingSlides = useRef(new Map<number, Float32Array>());
  const slideTimer = useRef<number | null>(null);

  const flushSlides = useCallback(() => {
    slideTimer.current = null;
    for (const [index, painted] of pendingSlides.current) {
      client.current!.sendSlide(index, painted);
    }
    pendingSlides.current.clear();
  }, []);

  useEffect(() => () => {
    if (slideTimer.current !== null) window.clearTimeout(slideTimer.current);
  }, []);

  const updateSlide = useCallback(
    (index: number, painted: Float32Array) => {
      // The canvas updates immediately; only the push to audio is coalesced.
      setSlides((prev) => prev.map((f, i) => (i === index ? painted : f)));
      pendingSlides.current.set(index, painted);
      if (slideTimer.current === null) {
        slideTimer.current = window.setTimeout(flushSlides, SLIDE_PUSH_MS);
      }
    },
    [flushSlides],
  );

  const randomiseSlide = useCallback(
    (index: number) => {
      // Jitter around the slider so repeated presses at one setting still vary.
      const roundness = Math.max(0, Math.min(1, character + (Math.random() - 0.5) * 0.2));
      const seed = Math.floor(Math.random() * 2 ** 31);
      const { field } = randomSlideField(seed, { roundness, wildness });
      updateSlide(index, field);
    },
    [character, wildness, updateSlide],
  );

  // Detuned voices go to the engine whenever they change, including at start.
  useEffect(() => {
    unison.forEach((u, index) => client.current!.send({ type: 'unison', index, unison: u }));
  }, [unison]);

  useEffect(() => {
    pan.forEach((value, index) => client.current!.send({ type: 'pan', index, value }));
  }, [pan]);

  useEffect(() => {
    octaves.forEach((o, index) => client.current!.send({ type: 'timbreOctave', index, octaves: o }));
  }, [octaves]);

  useEffect(() => {
    slip.forEach((amount, index) => client.current!.send({ type: 'slip', index, amount }));
  }, [slip]);

  // A strip that has just been muted or unmuted is resent as the engine should
  // now hear it. The pitch pair has its own effect, which also watches `muted`.
  useEffect(() => {
    for (const def of LANE_DEFS) {
      if (!PITCH_LANES.has(def.name)) {
        client.current!.sendLane(def.name, heard(def.name, lanes[def.name].values), DURATION_S);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [muted]);

  useEffect(() => {
    client.current!.send({ type: 'vibratoMode', mode: vibratoMode });
  }, [vibratoMode]);

  useEffect(() => {
    client.current!.send({ type: 'echoFeedback', value: echoFeedback });
  }, [echoFeedback]);

  useEffect(() => {
    client.current!.send({ type: 'reverbSpace', space: reverbSpace });
  }, [reverbSpace]);

  /**
   * Move a timbre left or right. Pan means nothing in mono, and the machine was
   * mono, so reaching for one turns Mono off rather than leaving the control
   * apparently broken.
   */
  const panTimbre = (index: number, value: number): void => {
    setPan((prev) => prev.map((p, i) => (i === index ? value : p)));
    if (fidelity.monoSum) {
      patchFidelity({ monoSum: false });
      setStatus(t('status.mono.off'));
    }
  };

  const setTimbreUnison = (index: number, next: Unison): void =>
    setUnison((prev) => prev.map((u, i) => (i === index ? next : u)));

  const applyPreset = (index: number, id: string): void => {
    /*
     * Smoothing is not a shape but a pass over the one already there: it rounds
     * off what a scan's hard threshold left behind and sits the cycle on the
     * zero line, so the join stops clicking.
     */
    if (id === 'smooth') {
      updateSlide(index, smoothSlide(slides[index]!));
      setPreset(index, '');
      return;
    }
    const preset = PRESETS.find((p) => p.id === id);
    if (!preset) return;
    if (preset.shape) updateSlide(index, paintSlide(preset.shape));
    setTimbreUnison(index, preset.unison);
    setPreset(index, preset.id);
  };

  const randomiseAll = useCallback(() => {
    for (let i = 0; i < 4; i++) randomiseSlide(i);
    setPresets(['', '', '', '']);
  }, [randomiseSlide]);

  const togglePlay = async (): Promise<void> => {
    // Browsers only allow an AudioContext to start from a user gesture.
    await client.current!.start();
    const next = !playing;
    setPlaying(next);
    if (next) signal('Performance.played');
    client.current!.send({ type: 'transport', playing: next });
  };

  const rewind = (): void => {
    client.current!.send({ type: 'transport', playing, rewind: true });
  };

  /**
   * Stop, as against pause.
   *
   * Pausing holds the heads and lets the plate and the echo ring out, which is
   * what taking your hand off a tape does. Stop is the plug: everything quiet
   * at once, with the heads left where they are.
   */
  const stop = (): void => {
    setPlaying(false);
    client.current!.send({ type: 'transport', playing: false, stop: true });
  };

  const patchFidelity = (patch: Partial<Fidelity>): void => {
    setFidelity((prev) => ({ ...prev, ...patch }));
    client.current!.send({ type: 'fidelity', patch });
  };

  const onExport = async (paper: Paper = 'legal'): Promise<void> => {
    setStatus(t('status.pdf.building'));
    try {
      const path = await exportSessionPdf({ lanes, slides, layout, paper });
      // Only once it is written. A cancelled dialog is not a use of the
      // feature, and counting it would overstate every export in the set.
      if (path) signal('Performance.exported', { kind: 'pdf' });
      setStatus(path ? t('status.saved', { path }) : t('status.cancelled.export'));
    } catch (err) {
      setStatus(t('status.failed.export', { message: messageOf(err) }));
    }
  };

  /** The sheet with nothing on it: what a workshop prints and hands out. */
  const onBlank = async (paper: Paper = 'legal'): Promise<void> => {
    setStatus(t('status.sheet.building'));
    try {
      const path = await exportBlankPdf(undefined, layout, paper);
      if (path) signal('Performance.exported', { kind: 'blank' });
      setStatus(path ? t('status.saved', { path }) : t('status.cancelled'));
    } catch (err) {
      setStatus(t('status.failed.sheet', { message: messageOf(err) }));
    }
  };

  const settings = (): SessionSettings => ({
    globalSpeed,
    vibratoCents,
    fidelity,
    pitchMode,
    markMode,
    root: tuning.root,
    scale: tuning.scale,
    unison,
    presets,
    pan,
    muted,
    octaves,
    slip,
    vibratoMode,
    echoFeedback,
    reverbSpace,
  });

  const onSave = async (): Promise<void> => {
    try {
      const path = await saveSession({ lanes, slides, settings: settings() });
      setStatus(path ? t('status.saved', { path }) : t('status.cancelled.save'));
    } catch (err) {
      setStatus(t('status.failed.save', { message: messageOf(err) }));
    }
  };

  /**
   * Import a photograph or scan of a printed sheet.
   *
   * Replaces the lanes and slides rather than merging: a sheet is a whole
   * piece, and the marks on it are the piece. Settings are left alone, since
   * the paper says nothing about them.
   */
  const onScan = async (): Promise<void> => {
    const file = await pickImage();
    if (!file) return setStatus(t('status.cancelled.import'));

    setStatus(t('status.scan.reading'));
    try {
      const scan = await scanImageFile(file);
      signal('Performance.imported', { kind: 'scan' });
      setLanes(scan.lanes);
      setSlides(scan.slides);
      setView(FULL);
      setPaper(await toBitmaps(scan.paper));
      setShowReading(true);
      // The sheet names its own layout, so a note-and-octave sheet switches the
      // app to notes without anyone having to remember to.
      setPitchMode(scan.layout === 'TONE' ? 'notes' : 'hertz');

      sendControlLanes(scan.lanes);
      scan.slides.forEach((field, i) => client.current!.sendSlide(i, field));
      toTheTop();

      const drawn = Object.entries(scan.coverage)
        .filter(([, c]) => c >= 0.01)
        .map(([role]) => role);
      const sheet = scan.sheetId ?? t('status.scan.unnamed');
      setStatus(
        isBlank(scan)
          ? t('status.scan.blank', { sheet })
          : t('status.scan.ok', {
              sheet,
              lanes: drawn.join(', '),
              fit: tnum(scan.fitMm, 2),
            }),
      );
    } catch (err) {
      setStatus(messageOf(err));
    }
  };

  /**
   * Import a MIDI file.
   *
   * The machine has one pitch strip and four amplitudes, and the four are the
   * timbres of a single voice rather than four voices, so a chord cannot be
   * represented. What arrives is one line, and the status says what was given
   * up to make it.
   */
  const onMidi = async (): Promise<void> => {
    const file = await pickMidi();
    if (!file) return setStatus(t('status.cancelled.import'));

    setStatus(t('status.file.reading'));
    try {
      // In Notes mode a MIDI file lands as notes and octaves, which is what it
      // is. In Hertz mode it lands as a frequency line, as before.
      const midi = await readMidiFile(file, { pitch: pitchMode });
      signal('Performance.imported', { kind: 'midi' });
      setLanes(midi.lanes);
      setPaper(null);
      setView(FULL);
      setGlobalSpeed(midi.rate);
      // A wheel is a wobble rate and a bend is a deviation: the strip has to be
      // reading what the file wrote on it, or the line means something else.
      if (midi.vibratoMode) setVibratoMode(midi.vibratoMode);

      sendControlLanes(midi.lanes);
      client.current!.send({ type: 'globalSpeed', value: midi.rate });
      toTheTop();

      setStatus(`${file.name}: ${midi.summary}`);
    } catch (err) {
      setStatus(messageOf(err));
    }
  };

  /**
   * Load a whole session: from a file, or from the autosave at launch.
   *
   * Pushes the lot to the engine. Nothing else does: the individual editors
   * send their own changes, and none of them fired here. The pitch lanes follow
   * through their own effect once the mode has landed.
   */
  /** A new piece starts from the top, however it arrived. */
  const toTheTop = (): void => {
    client.current!.send({ type: 'transport', playing: false, rewind: true });
    setPlaying(false);
  };

  const applySession = (session: Session): void => {
    setLanes(session.lanes);
    setSlides(session.slides);
    // A saved performance is not that sheet any more.
    setPaper(null);
    setGlobalSpeed(session.settings.globalSpeed);
    setVibratoCents(session.settings.vibratoCents);
    setFidelity(session.settings.fidelity);
    setPitchMode(session.settings.pitchMode);
    setMarkMode(session.settings.markMode);
    setTuning({ root: session.settings.root, scale: session.settings.scale });
    setUnison(session.settings.unison);
    setPresets(session.settings.presets);
    setPan(session.settings.pan);
    setMuted(session.settings.muted);
    setOctaves(session.settings.octaves);
    setSlip(session.settings.slip);
    setVibratoMode(session.settings.vibratoMode);
    setEchoFeedback(session.settings.echoFeedback);
    setReverbSpace(session.settings.reverbSpace);
    setView(FULL);

    const client_ = client.current!;
    sendControlLanes(session.lanes);
    session.slides.forEach((field, i) => client_.sendSlide(i, field));
    client_.send({ type: 'globalSpeed', value: session.settings.globalSpeed });
    client_.send({ type: 'vibratoDepth', cents: session.settings.vibratoCents });
    client_.send({ type: 'fidelity', patch: session.settings.fidelity });
    toTheTop();
  };

  const onOpen = async (): Promise<void> => {
    try {
      const opened = await openSession(settings());
      if (!opened) return setStatus(t('status.cancelled.open'));
      signal('Performance.imported', { kind: 'session' });
      applySession(opened.session);
      setStatus(t('status.opened', { path: opened.path }));
    } catch (err) {
      setStatus(t('status.failed.open', { message: messageOf(err) }));
    }
  };

  /**
   * Start again: blank strips, fresh slides, every setting back to the machine
   * as built. There is no undo, and a session can be half an afternoon's work,
   * so it asks first.
   */
  /** One strip back to blank paper, leaving the rest of the piece alone. */
  const clearLane = (name: LaneName): void => updateLane(name, makeLane());

  const onClear = (): void => {
    if (!window.confirm(t('confirm.clear'))) return;
    applySession({ lanes: makeAllLanes(), slides: freshSlides(), settings: DEFAULT_SETTINGS });
    // Back to the top as well, or the heads carry on from wherever they were.
    client.current!.send({ type: 'transport', playing, rewind: true });
    setStatus(t('status.cleared'));
  };

  /*
   * Keep the session between launches.
   *
   * Restored once at start, then written a second after the last change and
   * again as the window closes. Nothing is written until the restore has
   * finished, or a fresh blank session would overwrite the one being restored.
   */
  const [restored, setRestored] = useState(false);
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const text = await readAutosave();
        if (text && !cancelled) applySession(decodeSession(text, settings()));
      } catch (err) {
        // A damaged autosave should not stop the app opening.
        console.warn('could not restore the last session', err);
      } finally {
        if (!cancelled) setRestored(true);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const current = useRef<() => string>(() => '');
  current.current = () => encodeSession({ lanes, slides, settings: settings() });

  useEffect(() => {
    if (!restored) return;
    const timer = window.setTimeout(() => writeAutosave(current.current()), AUTOSAVE_MS);
    return () => window.clearTimeout(timer);
  }, [restored, lanes, slides, globalSpeed, vibratoCents, fidelity, pitchMode, markMode, tuning, unison, presets, pan, muted, octaves, slip, vibratoMode, echoFeedback, reverbSpace]);

  useEffect(() => {
    if (!restored) return;
    const onClose = (): void => writeAutosaveNow(current.current());
    window.addEventListener('beforeunload', onClose);
    return () => window.removeEventListener('beforeunload', onClose);
  }, [restored]);

  /** What the offline render needs: the lanes as the engine hears them, and the settings. */
  const bounceInput = (): BounceInput => ({
    lanes: Object.fromEntries(
      LANE_DEFS.map((def) => [
        def.name,
        heard(
          def.name,
          tonal && def.name === 'pitch'
            ? tonal.note
            : tonal && def.name === 'octave'
              ? tonal.octave
              : lanes[def.name].values,
        ),
      ]),
    ),
    slides,
    globalSpeed,
    vibratoCents,
    fidelity,
    pitchMode,
    unison,
    pan,
    octaves,
    slip,
    vibratoMode,
    echoFeedback,
    reverbSpace,
    durationS: DURATION_S,
  });

  const progress = (what: string) => (fraction: number) =>
    setStatus(`${what} ${Math.round(fraction * 100)}%`);

  const onExportWav = async (): Promise<void> => {
    setStatus('rendering…');
    try {
      const { path, truncated } = await exportWav(bounceInput(), progress('rendering'));
      if (path) signal('Performance.exported', { kind: 'wav' });
      setStatus(
        !path
          ? 'cancelled'
          : truncated
            ? `saved ${path}. The transport strip stopped the sheet, so it was cut at ten minutes`
            : `saved ${path}`,
      );
    } catch (err) {
      setStatus(`render failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  const onExportMidi = async (): Promise<void> => {
    setStatus('rendering…');
    try {
      const { path, notes } = await exportMidi(bounceInput(), progress('rendering'));
      if (path) signal('Performance.exported', { kind: 'midi' });
      setStatus(path ? `saved ${path}: ${notes} notes` : 'cancelled');
    } catch (err) {
      setStatus(`MIDI export failed: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  /*
   * Menu commands.
   *
   * Held in a ref rather than resubscribed, because the handlers close over the
   * lanes and slides and would otherwise tear down and rebuild the listener on
   * every stroke. The ref is rewritten each render, so a command always reaches
   * the current one.
   */
  const commands = useRef<Record<ShellCommand, () => void>>(null!);
  commands.current = {
    open: () => void onOpen(),
    save: () => void onSave(),
    'export-pdf': () => void onExport(),
    'export-blank': () => void onBlank('legal'),
    'export-blank-letter': () => void onBlank('letter'),
    'import-scan': () => void onScan(),
    'import-midi': () => void onMidi(),
    'zoom-in': () => setView((v) => zoomAt(v, 0.5, 0.5)),
    'zoom-out': () => setView((v) => zoomAt(v, 0.5, 2)),
    'zoom-fit': () => setView(FULL),
    // The menu's ⌘D steps through whatever the picker offers, so a third theme
    // joins the cycle by being listed rather than by being special-cased.
    theme: () =>
      setTheme((t) => THEMES[(THEMES.findIndex((x) => x.id === t) + 1) % THEMES.length]!.id),
    'pitch-mode': () => setPitchMode((m) => (m === 'hertz' ? 'notes' : 'hertz')),
    'mark-mode': () => setMarkMode((m) => (m === 'dots' ? 'lines' : 'dots')),
    'play-stop': () => void togglePlay(),
    stop: () => stop(),
    'export-wav': () => void onExportWav(),
    'export-midi': () => void onExportMidi(),
    'projector-ready': () => postAll.current(),
    clear: () => onClear(),
  };

  useEffect(() => window.oramics?.onCommand((command) => commands.current[command]?.()), []);

  // Once a run, after the editor is up rather than while it is starting, so a
  // launch that fails on the way here is not counted as a launch that worked.
  useEffect(() => signal('App.launched'), []);

  /*
   * Space plays and stops.
   *
   * Handled here rather than as a menu accelerator, which would take the space
   * bar away from the key and scale pickers while they are open. Anything that
   * takes typing keeps it; everything else hands it over, including a focused
   * button, which would otherwise be pressed again by the same key.
   */
  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      if (event.code !== 'Space' || event.repeat || event.metaKey || event.ctrlKey) return;
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest('select, textarea, input[type="text"], input[type="number"]')
      ) {
        return;
      }
      event.preventDefault();
      // Shift makes it the plug rather than the pause, as in the menu.
      commands.current[event.shiftKey ? 'stop' : 'play-stop']();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /*
   * The header's file, look and help commands, in one place.
   *
   * Named here because the header draws them twice: as its own buttons and
   * menus where there is room for seven controls, and as rows inside a single
   * menu where there is room for one.
   */
  const importItems: MenuAction[] = [
    { label: t('import.scan'), title: t('import.scan.title'), onSelect: () => void onScan() },
    { label: t('import.midi'), title: t('import.midi.title'), onSelect: () => void onMidi() },
  ];

  const exportItems: MenuAction[] = [
    { label: t('export.wav'), title: t('export.wav.title'), onSelect: () => void onExportWav() },
    {
      label: t('export.midi'),
      title: t('export.midi.title'),
      onSelect: () => void onExportMidi(),
    },
    {
      label: t('export.pdf.legal'),
      title: t('export.pdf.legal.title'),
      onSelect: () => void onExport('legal'),
    },
    {
      label: t('export.pdf.letter'),
      title: t('export.pdf.letter.title', { seconds: DURATION_S }),
      onSelect: () => void onExport('letter'),
    },
    {
      label: t('export.blank.legal'),
      title: t('export.blank.legal.title'),
      onSelect: () => void onBlank('legal'),
    },
    {
      label: t('export.blank.letter'),
      title: t('export.blank.letter.title'),
      onSelect: () => void onBlank('letter'),
    },
  ];

  const themeItems: MenuAction[] = THEMES.map((th) => ({
    label: themeLabel(th.id),
    title: themeNote(th.id),
    checked: theme === th.id,
    onSelect: () => setTheme(th.id),
  }));

  const localeItems: MenuAction[] = LOCALES.map((option) => ({
    label: t(option.nameKey),
    checked: locale === option.id,
    onSelect: () => setLocale(option.id),
  }));

  const helpItems: MenuAction[] = [
    ...HELP_LINKS.map((link) => ({
      label: t(link.key),
      onSelect: () => openHelpLink(link.url),
    })),
    // Left out of a build that cannot report anyway, where the switch would
    // promise a choice that has already been made for them.
    ...(telemetryPossible()
      ? [
          {
            label: t('help.telemetry'),
            title: t('help.telemetry.title'),
            checked: telemetryOn,
            onSelect: () => {
              setTelemetryEnabled(!telemetryOn);
              setTelemetryOn(!telemetryOn);
            },
          },
        ]
      : []),
  ];

  return (
    <div className="app">
      <header className="bar">
        <div className="controls">
          <div className="segmented transport" role="group" aria-label={t('transport.group')}>
            <button
              onClick={rewind}
              title={t('transport.rewind.title')}
              aria-label={t('transport.rewind.label')}
            >
              <RewindIcon />
            </button>
            <button
              className={playing ? 'primary on' : 'primary'}
              onClick={togglePlay}
              title={t(playing ? 'transport.pause.title' : 'transport.play.title', {
                keys: t('key.space'),
              })}
              aria-label={t(playing ? 'transport.pause.label' : 'transport.play.label')}
            >
              {playing ? <PauseIcon /> : <PlayIcon />}
            </button>
            <button
              onClick={stop}
              title={t('transport.stop.title')}
              aria-label={t('transport.stop.label')}
            >
              <StopIcon />
            </button>
          </div>

          <BarSlider
            label={t('bar.speed')}
            title={t('bar.speed.title')}
            min={0.1}
            max={3}
            step={0.01}
            value={globalSpeed}
            display={`${tnum(globalSpeed, 2)}x`}
            compact={compact}
            onChange={(v) => {
              setGlobalSpeed(v);
              client.current!.send({ type: 'globalSpeed', value: v });
            }}
          />

          {/*
           * The depth and the frequency go, on a phone.
           *
           * The header holds two rows at this width and they were paying for
           * a slider that is set once a session and a reading that says what
           * you can already hear. The transport, the speed and the way in to
           * everything else fit on one row without them, and the row they
           * were costing goes to the strips.
           */}
          {!compact && (
            <>
              {delay ? (
                <BarSlider
                  label={t('bar.feedback')}
                  title={t('bar.feedback.title')}
                  min={0}
                  max={0.95}
                  step={0.01}
                  value={echoFeedback}
                  display={`${Math.round(echoFeedback * 100)}%`}
                  compact={compact}
                  onChange={setEchoFeedback}
                />
              ) : (
                <BarSlider
                  label={t(bend ? 'bar.bend' : 'bar.depth')}
                  title={t(bend ? 'bar.bend.title' : 'bar.depth.title')}
                  min={0}
                  max={400}
                  step={1}
                  value={vibratoCents}
                  display={`${vibratoCents}¢`}
                  compact={compact}
                  onChange={(v) => {
                    setVibratoCents(v);
                    client.current!.send({ type: 'vibratoDepth', cents: v });
                  }}
                />
              )}

              <span className="readout">
                {hz > 0 ? `${tnum(hz, hz < 100 ? 1 : 0)} Hz` : t('bar.hz.empty')}
              </span>
            </>
          )}
        </div>

        <div className="controls right">
          {compact ? (
            /*
             * Everything that is not the transport, behind one button.
             *
             * Two buttons and five menus came to more than half the width of a
             * phone's header, and the row they spilled onto was the row the
             * strips wanted. Not one of them is touched while playing, so a
             * press to reach them costs the performance nothing.
             */
            <MenuButton
              className="icon"
              title={t('more.title')}
              label={<MoreIcon />}
              items={[
                {
                  label: t('file.open'),
                  title: t('file.open.title'),
                  onSelect: () => void onOpen(),
                },
                {
                  label: t('file.save'),
                  title: t('file.save.title'),
                  onSelect: () => void onSave(),
                },
                { label: t('import.label'), items: importItems },
                { label: t('export.label'), items: exportItems },
                { label: t('theme.title'), items: themeItems },
                { label: t('lang.title'), items: localeItems },
                { label: t('help.label'), items: helpItems },
              ]}
            />
          ) : (
            <>
              <button onClick={onOpen} title={t('file.open.title')}>
                {t('file.open')}
              </button>
              <button onClick={onSave} title={t('file.save.title')}>
                {t('file.save')}
              </button>
              <MenuButton label={t('import.label')} items={importItems} />
              <MenuButton label={t('export.label')} items={exportItems} />
              <MenuButton
                className="icon"
                title={t('theme.title')}
                label={<PaletteIcon />}
                items={themeItems}
              />
              <MenuButton
                className="icon"
                title={t('lang.title')}
                label={<LanguageIcon />}
                items={localeItems}
              />
              {canProject && (
                <button
                  className="icon"
                  onClick={() => window.oramics?.toggleProjector()}
                  title={t('projector.title', { keys: shortcut('P', true) })}
                  aria-label={t('projector.label')}
                >
                  <ProjectorIcon />
                </button>
              )}
              <MenuButton
                className="icon"
                title={t('help.title')}
                label={<HelpIcon />}
                items={helpItems}
              />
            </>
          )}
        </div>
      </header>

      {/* One row for what the pointer does and what the machine is. */}
      <section className="tools">
        <div className="segmented" role="group" aria-label={t('tool.group')}>
          {(
            [
              ['draw', <PencilIcon key="draw" />],
              ['line', <LineIcon key="line" />],
              ['curve', <CurveIcon key="curve" />],
              ['arc', <ArcIcon key="arc" />],
              ['erase', <EraserIcon key="erase" />],
            ] as const
          ).map(([id, icon]) => (
            <button
              key={id}
              className={tool === id ? 'icon on' : 'icon'}
              onClick={() => setTool(id)}
              title={t(`tool.${id}.title`)}
              aria-label={t(`tool.${id}.label`)}
              aria-pressed={tool === id}
            >
              {icon}
            </button>
          ))}
        </div>
        <MenuButton
          className="icon"
          title={t('clear.title')}
          label={<TrashIcon />}
          items={[
            {
              label: t('clear.all'),
              title: t('clear.all.title', { keys: shortcut('N') }),
              onSelect: onClear,
            },
            ...LANE_DEFS.filter((def) => !def.notesOnly || tonal).map((def) => {
              const name = tonal && def.name === 'pitch' ? t('lane.note.label') : laneLabel(def);
              return {
                label: name,
                title: t('clear.lane.title', { lane: name }),
                onSelect: () => clearLane(def.name),
              };
            }),
          ]}
        />

        {(paper || tonal) && (
          <label className="toggle" title={t('reading.title')}>
            <input
              type="checkbox"
              checked={showReading}
              onChange={(e) => setShowReading(e.target.checked)}
            />
            {t('reading.label')}
          </label>
        )}

        <span className="divider" aria-hidden="true" />
        {compact ? (
          /*
           * Six switches are two thirds of this row, and on a phone the row
           * they push onto is a tenth of the screen. They are set once and
           * then left alone, so behind a menu they cost a button instead.
           */
          <MenuButton
            label={t('fidelity.label')}
            items={FIDELITY_KEYS.map((key) => ({
              label: t(`fidelity.${key}.label`),
              title: t(`fidelity.${key}.title`),
              checked: fidelity[key],
              onSelect: () => patchFidelity({ [key]: !fidelity[key] }),
            }))}
          />
        ) : (
          <>
            <span className="muted">{t('fidelity.label')}</span>
            {FIDELITY_KEYS.map((key) => (
              <label key={key} className="toggle" title={t(`fidelity.${key}.title`)}>
                <input
                  type="checkbox"
                  checked={fidelity[key]}
                  onChange={(e) => patchFidelity({ [key]: e.target.checked })}
                />
                {t(`fidelity.${key}.label`)}
              </label>
            ))}
          </>
        )}
        {status && <span className="status">{status}</span>}
      </section>

      <section className="timeline">
        <Ruler
          view={view}
          onViewChange={setView}
          duration={DURATION_S}
          head={heads.pitch ?? null}
          theme={theme}
        />
        <span className="zoom" title={t('zoom.title', { mod: MOD() })}>
          <span className="value">{tnum((view.to - view.from) * DURATION_S, 1)} s</span>
          <span className="segmented" role="group" aria-label={t('zoom.group')}>
            <button
              className="icon"
              onClick={() => setView((v) => zoomAt(v, 0.5, 2))}
              disabled={view.to - view.from >= 1}
              title={t('zoom.out.title')}
              aria-label={t('zoom.out.label')}
            >
              <ZoomIcon sign="out" />
            </button>
            <button
              className="icon"
              onClick={() => setView((v) => zoomAt(v, 0.5, 0.5))}
              title={t('zoom.in.title')}
              aria-label={t('zoom.in.label')}
            >
              <ZoomIcon sign="in" />
            </button>
          </span>
          <button
            className="icon"
            onClick={() => setView(FULL)}
            disabled={view.to - view.from >= 1}
            title={t('zoom.fit.title', { seconds: DURATION_S, keys: shortcut('0') })}
            aria-label={t('zoom.fit.label')}
          >
            <FitIcon />
          </button>
        </span>
      </section>

      <main className="lanes">
        {LANE_DEFS.filter((def) => !def.notesOnly || tonal).map((def) => {
          const notes = tonal !== null && PITCH_LANES.has(def.name);
          const isNote = notes && def.name === 'pitch';
          const quiet = muted.includes(def.name);
          /*
           * The pitch strip is called Note while pitch is read as notes, and
           * the vibrato strip is called Delay while it drives the echo. Worked
           * out once here, because the name goes into the heading, the mute
           * tooltip and the spoken label.
           */
          const laneName = isNote
            ? t('lane.note.label')
            : def.name === 'vibrato' && delay
              ? t('lane.delay.label')
              : laneLabel(def);
          return (
            <div className={quiet ? 'lane muted' : 'lane'} key={def.name}>
              <div className="lane-label">
                <strong>{laneName}</strong>
                <span className="muted small">
                  {notes
                    ? t(isNote ? 'lane.note.hint' : 'lane.octave.hint')
                    : def.name === 'vibrato'
                      ? vibratoHint
                      : t(def.hintKey)}
                </span>
                {def.pending && <span className="pending">{t('lane.pending')}</span>}
                <button
                  className={quiet ? 'icon mute on' : 'icon mute'}
                  onClick={() => toggleMute(def.name)}
                  title={t(quiet ? 'lane.muted.title' : 'lane.mute.title', { lane: laneName })}
                  aria-label={t(quiet ? 'lane.unmute.aria' : 'lane.mute.aria', { lane: laneName })}
                  aria-pressed={quiet}
                >
                  {quiet ? <MutedIcon /> : <SoundIcon />}
                </button>
                {def.name === 'vibrato' && (
                  <div className="lane-tools">
                    <div className="segmented" role="group" aria-label={t('vibrato.group')}>
                      <button
                        className={vibratoMode === 'vibrato' ? 'on' : ''}
                        onClick={() => setVibratoMode('vibrato')}
                        title={t('vibrato.vibrato.title', { max: MAX_VIBRATO_HZ })}
                      >
                        {t('vibrato.vibrato.label')}
                      </button>
                      <button
                        className={bend ? 'on' : ''}
                        onClick={() => setVibratoMode('bend')}
                        title={t('vibrato.bend.title', { seconds: DURATION_S })}
                      >
                        {t('vibrato.bend.label')}
                      </button>
                      <button
                        className={delay ? 'on' : ''}
                        onClick={() => setVibratoMode('delay')}
                        title={t('vibrato.delay.title')}
                      >
                        {t('vibrato.delay.label')}
                      </button>
                    </div>
                  </div>
                )}
                {def.name === 'reverb' && (
                  <div className="lane-tools">
                    <div className="segmented" role="group" aria-label={t('reverb.group')}>
                      <button
                        className={reverbSpace === 'plate' ? 'on' : ''}
                        onClick={() => setReverbSpace('plate')}
                        title={t('reverb.plate.title')}
                      >
                        {t('reverb.plate.label')}
                      </button>
                      <button
                        className={reverbSpace === 'room' ? 'on' : ''}
                        onClick={() => setReverbSpace('room')}
                        title={t('reverb.room.title')}
                      >
                        {t('reverb.room.label')}
                      </button>
                    </div>
                  </div>
                )}
                {def.name === 'pitch' && (
                  <div className="pitch-tools">
                    <div className="segmented" role="group" aria-label={t('pitchmode.group')}>
                      <button
                        className={pitchMode === 'hertz' ? 'on' : ''}
                        onClick={() => setPitchMode('hertz')}
                        title={t('pitchmode.hertz.title', { keys: shortcut('H', true) })}
                      >
                        {t('pitchmode.hertz.label')}
                      </button>
                      <button
                        className={pitchMode === 'notes' ? 'on' : ''}
                        onClick={() => setPitchMode('notes')}
                        title={t('pitchmode.notes.title', { keys: shortcut('H', true) })}
                      >
                        {t('pitchmode.notes.label')}
                      </button>
                    </div>
                    {tonal && (
                      <>
                        <div className="segmented" role="group" aria-label={t('markmode.group')}>
                          <button
                            className={markMode === 'dots' ? 'on' : ''}
                            onClick={() => setMarkMode('dots')}
                            title={t('markmode.dots.title', { keys: shortcut('L', true) })}
                          >
                            {t('markmode.dots.label')}
                          </button>
                          <button
                            className={markMode === 'lines' ? 'on' : ''}
                            onClick={() => setMarkMode('lines')}
                            title={t('markmode.lines.title', { keys: shortcut('L', true) })}
                          >
                            {t('markmode.lines.label')}
                          </button>
                        </div>
                        {/*
                         * The same menu as the ones on a timbre, in the pick
                         * that draws the app's own chevron. Left to the
                         * browser they were a shorter box of a different
                         * shape beside the switches on their own row.
                         */}
                        <label className="small" title={t('tuning.key.title')}>
                          {t('tuning.key')}
                          <span className="pick">
                            <select
                              className="preset"
                              value={tuning.root}
                              onChange={(e) =>
                                setTuning((t) => ({ ...t, root: Number(e.target.value) }))
                              }
                            >
                              {noteNames().map((name, i) => (
                                <option key={name} value={i}>
                                  {name}
                                </option>
                              ))}
                            </select>
                          </span>
                          <span className="pick">
                            <select
                              className="preset"
                              value={tuning.scale}
                              title={t('tuning.scale.title')}
                              aria-label={t('tuning.scale')}
                              onChange={(e) =>
                                setTuning((prev) => ({ ...prev, scale: e.target.value }))
                              }
                            >
                              {SCALES.map((scale) => (
                                <option key={scale.id} value={scale.id}>
                                  {scaleName(scale)}
                                </option>
                              ))}
                            </select>
                          </span>
                        </label>
                      </>
                    )}
                  </div>
                )}
              </div>
              <DrawPad
                track={lanes[def.name]}
                onChange={(t) => updateLane(def.name, t)}
                head={heads[def.name] ?? null}
                // The vibrato strip is bipolar only where its height is a bend
                // either side of the centre. A rate and an echo time both read
                // up from the bottom rail, so they fill like an amplitude.
                bipolar={def.bipolar && (def.name !== 'vibrato' || bend)}
                fill={
                  (def.name === 'vibrato' && !bend) ||
                  (!def.bipolar && !PITCH_LANES.has(def.name))
                }
                guides={
                  notes
                    ? []
                    : def.name === 'pitch'
                      ? [0.11, 0.22, 0.44, 0.88]
                      : def.name === 'vibrato'
                        ? delay
                          ? ECHO_GUIDES
                          : bend
                            ? [0.5]
                            : VIBRATO_GUIDES
                        : [0.5]
                }
                rows={
                  !notes
                    ? null
                    : isNote
                      ? {
                          count: NOTE_ROWS,
                          labels: noteNames(),
                          // Chromatic shades the sharps, like a keyboard. With a
                          // scale chosen it shades the notes outside it instead,
                          // so the rows you can land on read at a glance.
                          shaded: (r) =>
                            tuning.scale === 'chromatic' ? SHARP_ROWS.has(r) : !inScale(r, tuning),
                        }
                      : { count: OCTAVE_ROWS, labels: OCTAVE_LABELS }
                }
                reading={notes ? (isNote ? tonal.note : tonal.octave) : null}
                markMode={notes ? markMode : 'lines'}
                erasing={erasing}
                tool={tool}
                theme={theme}
                backdrop={paper?.[def.name] ?? null}
                showReading={showReading}
                view={view}
                onViewChange={setView}
                duration={DURATION_S}
                height={Math.round((isNote ? 3.2 : def.weight) * 46)}
              />
            </div>
          );
        })}
      </main>

      <section className={showSlides ? 'timbres' : 'timbres folded'}>
        <div className="timbres-head">
          <button
            className="fold"
            aria-expanded={showSlides}
            onClick={() => setSlidesOpen(!showSlides)}
            title={showSlides ? t('timbre.fold.hide.title') : t('timbre.fold.show.title')}
          >
            {showSlides ? t('timbre.fold.hide') : t('timbre.fold.show')}
            {/*
             * Which way the panel moves, not decoration. Folded, the button is
             * the whole band and nothing else on it says that it opens.
             */}
            <span aria-hidden="true">{showSlides ? '▾' : '▴'}</span>
          </button>
          {showSlides && (
            <div className="slide-tools">
              <label title={t('timbre.character.title')}>
                {t('timbre.character.low')}
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={character}
                  onChange={(e) => setCharacter(Number(e.target.value))}
                />
                {t('timbre.character.high')}
              </label>
              <label title={t('timbre.wildness.title')}>
                {t('timbre.wildness.low')}
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.01}
                  value={wildness}
                  onChange={(e) => setWildness(Number(e.target.value))}
                />
                {t('timbre.wildness.high')}
              </label>
              <button onClick={randomiseAll} title={t('timbre.randomiseAll.title')}>
                {t('timbre.randomiseAll')}
              </button>
            </div>
          )}
        </div>
        {showSlides && (
          <div className="timbres-grid">
            {slides.map((field, i) => (
              <div className="timbre" key={i}>
                <div className="lane-label">
                  <strong>{t('timbre.name', { n: i + 1 })}</strong>
                  <span className="pan-group">
                    <span className="muted small">{t('timbre.pan.left')}</span>
                    <PanDot
                      value={pan[i]!}
                      onChange={(v) => panTimbre(i, v)}
                      label={t('timbre.pan.aria', { n: i + 1 })}
                      dim={fidelity.monoSum}
                      title={
                        fidelity.monoSum
                          ? t('timbre.pan.mono.title')
                          : t('timbre.pan.title', { position: panLabel(pan[i]!) })
                      }
                    />
                    <span className="muted small">{t('timbre.pan.right')}</span>
                  </span>
                </div>
                {/* The four controls as their own row, so the name and the pan
                    keep a line of their own and the row below lines up across
                    all four timbres. */}
                <div className="timbre-controls">
                  <span className="pick octave">
                    <select
                      className="preset"
                      value={octaves[i]}
                      title={t('timbre.octave.title', { n: i + 1 })}
                      aria-label={t('timbre.octave.aria', { n: i + 1 })}
                      onChange={(e) =>
                        setOctaves((prev) =>
                          prev.map((o, k) => (k === i ? Number(e.target.value) : o)),
                        )
                      }
                    >
                      {[-2, -1, 0, 1, 2].map((o) => (
                        <option key={o} value={o}>
                          {o === 0 ? '0' : o > 0 ? `+${o}` : String(o)}
                        </option>
                      ))}
                    </select>
                  </span>
                  <span className="pick">
                    <select
                      className="preset"
                      value={presets[i]}
                      title={t('timbre.preset.title', { n: i + 1 })}
                      onChange={(e) => applyPreset(i, e.target.value)}
                    >
                      <option value="" disabled>
                        {t('timbre.preset.placeholder')}
                      </option>
                      {PRESETS.map((preset) => (
                        <option key={preset.id} value={preset.id}>
                          {t(`preset.${preset.id}`)}
                        </option>
                      ))}
                      <option value="smooth">{t('preset.smooth')}</option>
                    </select>
                  </span>
                  <span className="pick">
                    <select
                      className="preset"
                      value={slip[i]}
                      title={t('timbre.slip.title', { n: i + 1 })}
                      aria-label={t('timbre.slip.aria', { n: i + 1 })}
                      onChange={(e) =>
                        setSlip((prev) => prev.map((v, k) => (k === i ? Number(e.target.value) : v)))
                      }
                    >
                      {SLIPS.map((option) => (
                        <option key={option.id} value={option.amount}>
                          {t(`slip.${option.id}`)}
                        </option>
                      ))}
                    </select>
                  </span>
                  <button
                    className="dice"
                    title={t('timbre.randomise.title', { n: i + 1 })}
                    onClick={() => {
                      randomiseSlide(i);
                      setPreset(i, '');
                    }}
                  >
                    {t('timbre.randomise.label')}
                  </button>
                </div>
                <div className="timbre-pad">
                  <PaintPad
                    field={field}
                    width={SLIDE_WIDTH}
                    height={SLIDE_HEIGHT}
                    onChange={(f) => {
                      updateSlide(i, f);
                      setPreset(i, '');
                    }}
                    erasing={erasing}
                    theme={theme}
                    displayHeight={124}
                    ghosts={ghosts[i]!}
                  />
                  {/* On the slide rather than in the header, so it cannot push the
                      slide down when it appears. */}
                  {unison[i]!.voices > 1 && (
                    <button
                      className="unison-tag"
                      title={t('timbre.unison.title')}
                      onClick={() => setTimbreUnison(i, NO_UNISON)}
                    >
                      ×{unison[i]!.voices} ±{unison[i]!.cents}¢ ✕
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};


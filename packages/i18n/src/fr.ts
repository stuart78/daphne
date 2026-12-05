/**
 * Quebec French, for a workshop in Montreal.
 *
 * Choices a reviewer should check first, because they set the tone of
 * everything else:
 *
 * - Spacing follows the OQLF rather than French practice from France: a
 *   no-breaking space before a colon and before a percent sign, and no space at
 *   all before `?`, `!` and `;`. `spaced()` at the bottom of this file puts the
 *   no-breaking space in, so the strings above it stay readable. The character
 *   is U+00A0 and not the narrow U+202F, because the printed sheets use the
 *   PDF standard fonts, which encode WinAnsi, and U+202F is not in it.
 * - Interface text is in the infinitive, the usual form for a control that the
 *   person is about to operate: "Ouvrir une pièce".
 * - The printed instructions address the reader as "vous", because somebody is
 *   holding the sheet and is about to draw on it.
 * - The twelve notes are Do to Si. Music teaching in Quebec uses the fixed-do
 *   syllables, and this is a workshop rather than a studio tool.
 * - "Hauteur" is the pitch. The height of a mark on the paper is its
 *   "position", because calling both of them "hauteur" makes every instruction
 *   about drawing read twice.
 * - "Bande" is a film strip, "plaque" a painted glass slide, and "défilement"
 *   the speed of the film through the machine.
 */

import type { Dict, Key } from './en.js';

const raw: Dict = {
  // -------------------------------------------------------------------------
  // Langue
  // -------------------------------------------------------------------------
  'key.space': 'espace',

  'lang.title': 'Langue',
  'lang.en': 'English',
  'lang.fr': 'Français (Canada)',

  // -------------------------------------------------------------------------
  // Transport
  // -------------------------------------------------------------------------
  'transport.group': 'Transport',
  'transport.rewind.label': 'Retour au début',
  'transport.rewind.title': 'Revenir au début de la feuille.',
  'transport.play.label': 'Lecture',
  'transport.play.title': 'Lire à partir de la position actuelle ({keys}).',
  'transport.pause.label': 'Pause',
  'transport.pause.title':
    "Mettre les têtes en pause et laisser la réverbération et l'écho s'éteindre ({keys}).",
  'transport.stop.label': 'Arrêt',
  'transport.stop.title':
    "Faire taire les quatre timbres et vider la réverbération et l'écho d'un coup. Les têtes restent où elles sont.",

  'bar.speed': 'Vitesse',
  'bar.speed.title':
    'Faire tourner les têtes de lecture entre 0,1x et 3x. La hauteur monte et descend avec elles.',
  'bar.feedback': 'Rétroaction',
  'bar.feedback.title': "Régler la part de l'écho qui est réinjectée, jusqu'à 95 %.",
  'bar.bend': 'Inflexion',
  'bar.bend.title': "Régler en cents la valeur des rails du haut et du bas, jusqu'à 400.",
  'bar.depth': 'Profondeur',
  'bar.depth.title':
    "Régler en cents l'ampleur de chaque oscillation, jusqu'à 400. La bande en règle la vitesse.",
  'bar.hz.empty': 'Aucune hauteur',

  // -------------------------------------------------------------------------
  // Fichiers
  // -------------------------------------------------------------------------
  'file.open': 'Ouvrir',
  'file.open.title': 'Ouvrir une pièce enregistrée.',
  'file.save': 'Enregistrer',
  'file.save.title': 'Enregistrer cette pièce dans un fichier.',

  'import.label': 'Importer',
  'import.scan': 'Numérisation ou photo…',
  'import.scan.title':
    "Transcrire sur les bandes une photo ou une numérisation d'une feuille imprimée.",
  'import.midi': 'Fichier MIDI…',
  'import.midi.title': 'Transcrire un fichier MIDI sur les bandes.',

  'export.label': 'Exporter',
  'export.wav': 'Audio (WAV)…',
  'export.wav.title': 'Jouer la feuille une fois et en enregistrer un fichier .wav.',
  'export.midi': 'MIDI…',
  'export.midi.title':
    'Jouer la feuille et enregistrer les notes et les inflexions obtenues dans un fichier .mid.',
  'export.pdf.legal': 'Cette composition (PDF), Legal…',
  'export.pdf.legal.title': 'Imprimer ce dessin sur du papier 8,5 x 14 po.',
  'export.pdf.letter': 'Cette composition (PDF), Lettre…',
  'export.pdf.letter.title':
    'Imprimer ce dessin sur du papier 8,5 x 11 po. Les {seconds} secondes y tiennent toutes, à plus petite échelle.',
  'export.blank.legal': 'Feuille vierge (PDF), Legal…',
  'export.blank.legal.title': 'Imprimer une feuille vide sur du papier 8,5 x 14 po, à distribuer.',
  'export.blank.letter': 'Feuille vierge (PDF), Lettre…',
  'export.blank.letter.title': 'Imprimer une feuille vide sur du papier 8,5 x 11 po.',

  'theme.title': 'Thème',
  'help.title': 'Ouvrir le manuel et le guide de la machine.',
  'help.label': 'Aide',
  'help.telemetry': 'Envoyer des statistiques anonymes',
  'help.telemetry.title': 'Indiquer les fonctions utilisées, sans rien de ce que vous avez dessiné ni rien sur vous.',
  'projector.label': 'Projecteur',
  'projector.title': 'Ouvrir une deuxième fenêtre à diriger vers un projecteur ({keys}).',

  // -------------------------------------------------------------------------
  // Thèmes
  // -------------------------------------------------------------------------
  'theme.light.label': 'Papier',
  'theme.light.note': 'Clair : encre noire sur papier blanc.',
  'theme.sepia.label': 'Sépia',
  'theme.sepia.note': 'Clair : encre brune sur papier chaud.',
  'theme.blueprint.label': "Bleu d'atelier",
  'theme.blueprint.note': "Clair : encre foncée sur bleu d'atelier.",
  'theme.dark.label': 'Fusain',
  'theme.dark.note': 'Sombre : gris pâle sur presque noir.',
  'theme.midnight.label': 'Minuit',
  'theme.midnight.note': 'Sombre : cyan sur bleu-noir.',
  'theme.phosphor.label': 'Phosphore',
  'theme.phosphor.note': 'Sombre : vert sur noir, comme sur un oscilloscope.',

  // -------------------------------------------------------------------------
  // Outils
  // -------------------------------------------------------------------------
  'tool.group': 'Outil',
  'tool.draw.label': 'Dessiner',
  'tool.draw.title': 'Dessiner à main levée.',
  'tool.line.label': 'Ligne',
  'tool.line.title': "Tracer une ligne droite de l'appui au relâchement. Maj contraint l'angle.",
  'tool.curve.label': 'Courbe',
  'tool.curve.title':
    "Tracer une courbe qui s'adoucit au départ et à l'arrivée. Maj contraint l'angle.",
  'tool.arc.label': 'Arc',
  'tool.arc.title':
    "Tracer une courbe exponentielle, raide du côté fort et qui s'aplatit vers le silence. Maj contraint l'angle.",
  'tool.erase.label': 'Effacer',
  'tool.erase.title': 'Faire disparaître les tracés.',

  'clear.title': 'Vider',
  'clear.all': 'Tout…',
  'clear.all.title': 'Vider toutes les bandes et peindre de nouvelles plaques ({keys}).',
  'clear.lane.title': 'Vider la bande {lane}.',

  'reading.label': 'Valeurs lues',
  'reading.title': "Afficher les valeurs que l'analyseur relit à partir des tracés.",

  // -------------------------------------------------------------------------
  // Fidélité
  // -------------------------------------------------------------------------
  'fidelity.label': 'Fidélité',
  'fidelity.servoScanner.label': 'Analyseur à spot mobile',
  'fidelity.servoScanner.title':
    "Lire chaque plaque avec un spot lumineux qui met du temps à se déplacer, comme à l'origine. Désactivé, la forme d'onde est lue instantanément.",
  'fidelity.linearPitchScale.label': 'Hauteur en hertz',
  'fidelity.linearPitchScale.title':
    'Répartir la hauteur également en hertz, donc chaque octave occupe le double de la place de celle du dessous. Désactivé, la hauteur est répartie également par octave.',
  'fidelity.relayLag.label': 'Retard des relais',
  'fidelity.relayLag.title':
    'Retarder chaque changement de hauteur des quelques millisecondes que les relais mettaient à commuter.',
  'fidelity.integerHzPitch.label': 'Hauteur en hertz entiers',
  'fidelity.integerHzPitch.title':
    'Arrondir chaque hauteur au hertz entier, la seule chose que les bancs de relais pouvaient sélectionner.',
  'fidelity.opticalAmplitude.label': 'Amplitude optique',
  'fidelity.opticalAmplitude.title':
    'Étaler chaque changement de niveau sur quelques dizaines de millisecondes, comme le faisait la photorésistance.',
  'fidelity.monoSum.label': 'Mono',
  'fidelity.monoSum.title':
    "Sommer les quatre timbres sur un seul canal. La machine d'origine avait une seule sortie.",

  // -------------------------------------------------------------------------
  // Chronologie et zoom
  // -------------------------------------------------------------------------
  'zoom.group': 'Zoom',
  'zoom.title':
    "Pincer, ou maintenir {mod} et faire défiler au-dessus d'une bande. Maj et défilement déplace le long de la feuille, comme le fait aussi le glissement de la règle.",
  'zoom.out.label': 'Zoom arrière',
  'zoom.out.title': 'Afficher une plus grande partie de la feuille.',
  'zoom.in.label': 'Zoom avant',
  'zoom.in.title': 'Afficher une plus petite partie de la feuille, plus en détail.',
  'zoom.fit.label': 'Ajuster toute la feuille',
  'zoom.fit.title': 'Faire tenir les {seconds} secondes dans la fenêtre ({keys}).',

  // -------------------------------------------------------------------------
  // Bandes
  // -------------------------------------------------------------------------
  'lane.pitch.label': 'Hauteur',
  'lane.pitch.hint': 'la position donne la fréquence en hertz',
  'lane.note.label': 'Note',
  'lane.note.hint': 'une rangée par note',
  'lane.octave.label': 'Octave',
  'lane.octave.hint': 'une rangée par octave',
  'lane.amp1.label': 'Amplitude 1',
  'lane.amp2.label': 'Amplitude 2',
  'lane.amp3.label': 'Amplitude 3',
  'lane.amp4.label': 'Amplitude 4',
  'lane.amp.hint': 'la position donne le volume',
  'lane.vibrato.label': 'Vibrato',
  'lane.vibrato.hint': "la position donne la vitesse de l'oscillation, jusqu'à {max} par seconde",
  'lane.bend.hint': "la position donne l'inflexion, nulle au centre",
  'lane.delay.label': 'Délai',
  'lane.delay.hint': "la position donne le temps d'écho, de {min} ms à {max} s",
  'lane.reverb.label': 'Réverbération',
  'lane.reverb.hint': 'vers le haut, plus réverbéré',
  'lane.transport.label': 'Défilement',
  'lane.transport.hint': 'au centre, vitesse normale',
  'lane.pending': 'pas encore relié',

  // Phrased with "le son de" so that one string works for a strip whose name is
  // masculine (Vibrato, Délai, Défilement) and for one that is feminine
  // (Hauteur, Note, Octave, Amplitude, Réverbération).
  'lane.mute.title': 'Couper le son de {lane}.',
  'lane.mute.aria': 'Couper le son de {lane}',
  'lane.muted.title': "Le son de {lane} est coupé. Cliquer pour l'entendre de nouveau.",
  'lane.unmute.aria': 'Rétablir le son de {lane}',

  // -------------------------------------------------------------------------
  // Ce que la bande de vibrato commande
  // -------------------------------------------------------------------------
  'vibrato.group': 'Ce que cette bande commande',
  'vibrato.vibrato.label': 'Vibrato',
  'vibrato.vibrato.title':
    "Lire la position comme la vitesse de l'oscillation, jusqu'à {max} par seconde. Le rail du bas est sans oscillation, et la profondeur se règle dans la barre du haut.",
  'vibrato.bend.label': 'Inflexion',
  'vibrato.bend.title':
    "Lire la position comme un écart de hauteur de part et d'autre du centre, comme la bande 8 a été construite. À {seconds} secondes par feuille, une oscillation dessinée serait plus fine qu'une main peut tracer.",
  'vibrato.delay.label': 'Délai',
  'vibrato.delay.title':
    "Lire la position comme un temps d'écho, de {min} ms à {max} s. La machine d'origine n'avait pas de délai.",

  // -------------------------------------------------------------------------
  // Réverbération
  // -------------------------------------------------------------------------
  'reverb.group': 'Espace de réverbération',
  'reverb.plate.label': 'Plaque',
  'reverb.plate.title':
    "Simuler une plaque d'acier, le type de réverbération le plus probable en studio à l'époque.",
  'reverb.room.label': 'Salle',
  'reverb.room.title':
    'Simuler une petite salle, avec des premières réflexions et une courte queue.',

  // -------------------------------------------------------------------------
  // Comment la hauteur est écrite
  // -------------------------------------------------------------------------
  'pitchmode.group': 'Mode de hauteur',
  'pitchmode.hertz.label': 'Hertz',
  'pitchmode.hertz.title':
    'Lire la hauteur sur une seule bande, où la position donne la fréquence ({keys}).',
  'pitchmode.notes.label': 'Notes',
  'pitchmode.notes.title':
    "Lire la hauteur sur deux bandes, une pour la note et une pour l'octave ({keys}).",

  'markmode.group': 'Tracés',
  'markmode.dots.label': 'Points',
  'markmode.dots.title': "Prendre chaque point pour une note qui tient jusqu'au suivant ({keys}).",
  'markmode.lines.label': 'Lignes',
  'markmode.lines.title': 'Suivre la ligne et changer de note au fil de ses mouvements ({keys}).',

  'tuning.key': 'Tonique',
  'tuning.key.title': 'Régler la note sur laquelle la gamme commence.',
  'tuning.scale': 'Gamme',
  'tuning.scale.title': 'Aligner les tracés sur les notes de cette gamme.',

  'note.0': 'Do',
  'note.1': 'Do#',
  'note.2': 'Ré',
  'note.3': 'Ré#',
  'note.4': 'Mi',
  'note.5': 'Fa',
  'note.6': 'Fa#',
  'note.7': 'Sol',
  'note.8': 'Sol#',
  'note.9': 'La',
  'note.10': 'La#',
  'note.11': 'Si',

  'scale.chromatic': 'Chromatique',
  'scale.major': 'Majeure',
  'scale.minor': 'Mineure',
  'scale.harmonic-minor': 'Mineure harmonique',
  'scale.dorian': 'Dorien',
  'scale.mixolydian': 'Mixolydien',
  'scale.pentatonic': 'Pentatonique',
  'scale.pentatonic-minor': 'Pentatonique mineure',
  'scale.blues': 'Blues',
  'scale.whole-tone': 'Par tons',

  // -------------------------------------------------------------------------
  // Timbres
  // -------------------------------------------------------------------------
  'timbre.head':
    "Chaque plaque est un cycle de l'onde. Le spot d'analyse suit le bord supérieur de la peinture. Un trou laisse le spot tomber vers le bas, et un deuxième ruban au-dessus lui donne un nouveau bord à suivre.",
  'timbre.fold.show': 'Afficher les plaques',
  'timbre.fold.show.title': 'Rouvrir les quatre plaques.',
  'timbre.fold.hide': 'Masquer les plaques',
  'timbre.fold.hide.title': 'Replier les quatre plaques pour laisser plus de place aux bandes.',
  'timbre.character.title': 'Façonner le tracé engendré, du rond et sourd au pointu et brillant.',
  'timbre.character.low': 'Rond',
  'timbre.character.high': 'Pointu',
  'timbre.wildness.title':
    'Régler la fréquence des trous et des rubans superposés dans un tracé engendré.',
  'timbre.wildness.low': 'Calme',
  'timbre.wildness.high': 'Agité',
  'timbre.randomiseAll': 'Tout au hasard',
  'timbre.randomiseAll.title': 'Peindre un nouveau tracé sur les quatre plaques.',
  'timbre.name': 'Timbre {n}',
  'timbre.pan.left': 'G',
  'timbre.pan.right': 'D',
  'timbre.pan.aria': 'Panoramique du timbre {n}',
  'timbre.pan.title': 'Panoramique : {position}. Double-cliquer pour centrer.',
  'timbre.pan.mono.title':
    'Le mono est actif, donc le panoramique ne fait rien. Le déplacer désactive le mono.',
  'timbre.pan.centre': 'centre',
  'timbre.pan.left.at': '{percent} % à gauche',
  'timbre.pan.right.at': '{percent} % à droite',
  'timbre.octave.title': "Décaler le timbre {n} de ce nombre d'octaves par rapport à la note.",
  'timbre.octave.aria': "Décalage d'octave du timbre {n}",
  'timbre.preset.placeholder': 'Préréglage',
  'timbre.preset.title': 'Peindre une forme de départ sur la plaque {n}.',
  'timbre.slip.title': 'Régler la dérive du timbre {n} par rapport aux autres.',
  'timbre.slip.aria': 'Dérive du timbre {n}',
  'timbre.randomise.label': 'Au hasard',
  'timbre.randomise.title': 'Peindre un nouveau tracé sur la plaque {n}.',
  'timbre.unison.title':
    'Dessiner des copies désaccordées de ce timbre en orange. Cliquer pour revenir à une seule voix.',

  'preset.sine': 'Sinus',
  'preset.saw': 'Dent de scie',
  'preset.square': 'Carrée',
  'preset.supersaw': 'Supersaw',
  'preset.detune': 'Désaccord',
  'preset.blank': 'Vierge',
  'preset.smooth': 'Adoucir',

  'slip.steady': 'Stable',
  'slip.drift': 'Dérive',
  'slip.wander': 'Errance',
  'slip.loose': 'Relâché',

  // -------------------------------------------------------------------------
  // La ligne d'état
  // -------------------------------------------------------------------------
  'status.pdf.building': 'Construction du PDF…',
  'status.sheet.building': 'Construction de la feuille…',
  'status.scan.reading': 'Lecture de la feuille…',
  'status.file.reading': 'Lecture du fichier…',
  'status.saved': 'Enregistré dans {path}',
  'status.opened': 'Ouvert : {path}',
  'status.cleared': 'Vidé.',
  'status.cancelled.export': 'Exportation annulée.',
  'status.cancelled.save': 'Enregistrement annulé.',
  'status.cancelled.open': 'Ouverture annulée.',
  'status.cancelled.import': 'Importation annulée.',
  'status.cancelled': 'Annulé.',
  'status.failed.export': "Échec de l'exportation : {message}",
  'status.failed.save': "Échec de l'enregistrement : {message}",
  'status.failed.open': "Impossible d'ouvrir le fichier : {message}",
  'status.failed.sheet': 'Impossible de construire la feuille : {message}',
  'status.mono.off':
    "Le mono a été désactivé pour qu'on entende le panoramique. Le réactiver pour entendre la machine telle qu'elle a été construite.",
  'status.scan.blank': "Lecture de {sheet}, mais aucun tracé n'a été trouvé.",
  'status.scan.ok': 'Importé {sheet} : {lanes}. La page est recalée à {fit} mm près.',
  'status.scan.unnamed': 'la feuille',

  'confirm.clear': 'Vider la feuille et recommencer? Cette action est irréversible.',
  'error.image': "Impossible de lire l'image.",

  // -------------------------------------------------------------------------
  // Ce qu'une importation MIDI a dû abandonner
  // -------------------------------------------------------------------------
  'midi.notes.one': '{n} note',
  'midi.notes.other': '{n} notes',
  'midi.parts': '{parts} parties réparties sur {timbres} timbres',
  'midi.fitted': '{seconds} s ajustées, vitesse {rate}x',
  'midi.masked.one': '{n} note écartée sous la ligne du dessus',
  'midi.masked.other': '{n} notes écartées sous la ligne du dessus',
  'midi.outside.octaves.one': '{n} note hors des octaves 1 à 8',
  'midi.outside.octaves.other': '{n} notes hors des octaves 1 à 8',
  'midi.outside.hz.one': '{n} note au-dessus de {max} Hz',
  'midi.outside.hz.other': '{n} notes au-dessus de {max} Hz',

  // -------------------------------------------------------------------------
  // Le menu de l'application. Phrases à l'infinitif et capitale à la première
  // lettre seulement, comme le veut l'usage français.
  // -------------------------------------------------------------------------
  'menu.file': 'Fichier',
  'menu.file.new': 'Nouveau',
  'menu.file.open': 'Ouvrir…',
  'menu.file.save': 'Enregistrer…',
  'menu.file.importScan': 'Importer une numérisation…',
  'menu.file.importMidi': 'Importer un fichier MIDI…',
  'menu.file.blankLegal': 'Feuille vierge (PDF, Legal)…',
  'menu.file.blankLetter': 'Feuille vierge (PDF, Lettre)…',
  'menu.file.exportPdf': 'Exporter la feuille (PDF)…',
  'menu.file.exportWav': "Exporter l'audio (WAV)…",
  'menu.file.exportMidi': 'Exporter en MIDI…',
  'menu.view': 'Affichage',
  'menu.view.projector': 'Projecteur',
  'menu.view.zoomIn': 'Zoom avant',
  'menu.view.zoomOut': 'Zoom arrière',
  'menu.view.zoomFit': 'Ajuster toute la feuille',
  'menu.view.theme': 'Thème suivant',
  'menu.view.play': 'Lecture ou pause',
  'menu.view.stop': 'Arrêt',
  'menu.view.pitchMode': 'Hauteur en hertz ou en notes',
  'menu.view.markMode': 'Notes en points ou en lignes',
  'menu.help.manual': 'Manuel',
  'menu.help.machine': 'À propos de la machine Oramics',
  'menu.help.github': 'Daphne sur GitHub',

  // -------------------------------------------------------------------------
  // Fenêtres d'enregistrement et d'ouverture
  // -------------------------------------------------------------------------
  'dialog.save.title': 'Enregistrer la pièce',
  'dialog.open.title': 'Ouvrir une pièce',
  'dialog.export.pdf': 'Exporter la feuille',
  'dialog.export.wav': "Exporter l'audio",
  'dialog.export.midi': 'Exporter le MIDI',
  'dialog.filter.session': 'Pièce Daphne',
  'dialog.filter.json': 'JSON',
  'dialog.filter.pdf': 'PDF',
  'dialog.filter.wav': 'Audio WAV',
  'dialog.filter.midi': 'MIDI',
  'window.editor': 'Daphne',
  'window.projector': 'Daphne Projecteur',

  // -------------------------------------------------------------------------
  // Les feuilles imprimées
  // -------------------------------------------------------------------------
  'paper.legal': 'Legal (US)',
  'paper.letter': 'Lettre (US)',

  'sheet.lane': 'BANDE',
  'sheet.drawnBy': 'DESSINÉ PAR',
  'sheet.piece': 'PIÈCE',
  'sheet.seconds': 'SECONDES',
  'sheet.degrees': 'DEGRÉS',
  'sheet.cycleNote': "l'axe des x est un cycle de l'onde",
  'sheet.noBend': 'aucune inflexion',
  'sheet.zero': 'zéro',
  'sheet.silence': 'silence',
  'sheet.full': 'plein',
  'sheet.still': 'stable',
  'sheet.fast': 'rapide',
  'sheet.dry': 'sec',
  'sheet.wet': 'réverbéré',
  'sheet.normal': 'normal',
  'sheet.perSecond': '{n} par seconde',
  'sheet.oneCycle': 'un cycle',
  'sheet.pitchMark': '{note} {hz} Hz',
  'sheet.timbres': 'TIMBRES',
  'sheet.combinedTitle': 'Feuille de composition Daphne',
  'sheet.rulerCaption':
    '1 cm = 1 s   ·   {speed} mm/s   ·   la tête de lecture avance dans ce sens >',
  'sheet.slideCaption':
    "Chaque panneau est un cycle d'onde plutôt qu'une durée. Commencez et terminez à la même position, sinon vous entendrez un clic à chaque cycle.",
  'sheet.subject':
    "Gabarits de dessin pour un instrument à son dessiné de type Oramics. {paper}, paysage. Le champ temporel fait {field} mm = {duration} s, donc une seconde vaut {speed} mm. Imprimer à 100 % : ne pas ajuster à la page.",
  'sheet.docTitleBare': 'Feuilles de dessin Oramics',
  'sheet.footer': 'Daphne  ·  feuille {sheet}  ·  {extent}',
  'sheet.download': 'Télécharger Daphne sur signalfunctionset.com',
  'sheet.docTitle': 'Feuilles de dessin Oramics {sheet}',
  'sheet.sessionTitle': 'Pièce Daphne {sheet}',

  'role.AMP.title': 'Amplitude {n}',
  'role.AMP.blurb': 'Cette bande règle le volume du timbre {n} au fil du temps.',
  'role.AMP.strip': 'Bande {strip} sur 10',
  'role.AMP.hint': 'la position donne le volume',
  'role.AMP.i0':
    'Tracez une seule ligne continue. Sa position donne le volume : le rail du bas est le silence, celui du haut le plein volume.',
  'role.AMP.i1':
    'Laissez le papier vide pour le silence. Remplissez en plein sous la ligne si vous préférez, car les deux se lisent pareil.',
  'role.AMP.i2':
    "Les angles vifs ressortent adoucis. La machine d'origine réglait le niveau avec une ampoule et une photorésistance,",
  'role.AMP.i3':
    "donc chaque attaque s'étale sur quelques dizaines de millisecondes. Tenez-en compte en dessinant.",

  'role.PCH.title': 'Hauteur',
  'role.PCH.blurb': 'Cette bande règle la fréquence au fil du temps, en cycles par seconde.',
  'role.PCH.strip': 'Bandes 1 à 4, réinterprétées',
  'role.PCH.hint': 'la position donne la fréquence en hertz, répartie également',
  'role.PCH.i0':
    "Tracez une ligne. Sa position donne la fréquence en hertz, mesurée tout droit sur l'échelle,",
  'role.PCH.i1':
    "donc chaque octave occupe le double de la place de celle du dessous. C'est ainsi que la machine lisait la hauteur.",
  'role.PCH.i2':
    "Vous n'avez pas à tracer sur toute la largeur. Les relais se verrouillent, donc une fréquence tient jusqu'à",
  'role.PCH.i3':
    'ce que vous la changiez. Prenez la feuille de neumes si vous voulez percer le binaire vous-même.',

  'role.NOTE.title': 'Note',
  'role.NOTE.blurb': 'Cette bande règle laquelle des douze notes joue, avec le do en bas.',
  'role.NOTE.strip': 'Conception de Daphne Oram de 1976, réalisée par Tom Richards',
  'role.NOTE.hint': 'une rangée par note',
  'role.NOTE.i0':
    "Marquez une rangée pour choisir une note. Avec des points, chaque marque tient jusqu'à la suivante;",
  'role.NOTE.i1':
    "avec des lignes, la note suit la ligne au fil de ses mouvements. Dans les deux cas, l'application aligne sur",
  'role.NOTE.i2':
    'la note la plus proche de la tonique et de la gamme choisies, donc une marque entre deux rangées joue juste quand même.',

  'role.OCT.title': 'Octave',
  'role.OCT.blurb': 'Cette bande règle dans quelle octave la note joue, la plus basse en bas.',
  'role.OCT.strip': 'Conception de Daphne Oram de 1976, réalisée par Tom Richards',
  'role.OCT.hint': 'une rangée par octave',
  'role.OCT.i0':
    'Marquez une rangée pour choisir une octave. Laissez-la vide et les notes jouent autour du do du milieu.',

  'role.NEU.title': 'Hauteur en neumes',
  'role.NEU.blurb': 'Cette bande règle la fréquence en hertz entiers, en binaire pondéré.',
  'role.NEU.strip': 'Bandes 1 à 4 sur 10',
  'role.NEU.hint': 'hertz entiers, en binaire pondéré',
  'role.NEU.i0':
    'Écrivez la fréquence dans la rangée du haut, un nombre entier de cycles par seconde par colonne.',
  'role.NEU.i1':
    'Remplissez ensuite, sous chaque chiffre, les cases dont la somme donne ce chiffre. Les poids sont 1 2 4 2, et non 8 4 2 1,',
  'role.NEU.i2':
    "donc 6 s'écrit 4+2 et 8 s'écrit 2+4+2. Les deux façons d'écrire 4 se relisent pareil.",
  'role.NEU.i3':
    'Les colonnes valent une seconde. Laissez-en une vide pour tenir la hauteur précédente : les relais se verrouillent.',

  'role.VIB.title': 'Vibrato',
  'role.VIB.blurb': "Cette bande règle la vitesse de l'oscillation de la hauteur.",
  'role.VIB.strip': 'Bande 8 sur 10',
  'role.VIB.hint': 'vers le haut, oscillation plus rapide',
  'role.VIB.i0':
    'Tracez une seule ligne continue. Le rail du bas est une note stable, celui du haut dix oscillations par seconde.',
  'role.VIB.i1':
    'Les chanteurs et les cordes se situent entre quatre et sept, soit le milieu de la bande.',
  'role.VIB.i2':
    "Une ligne qui monte depuis le rail du bas commence la note stable et ajoute de l'oscillation en chemin.",
  'role.VIB.i3':
    "De combien chaque oscillation infléchit la hauteur se règle dans l'application. Cette feuille règle la vitesse.",

  'role.REV.title': 'Réverbération',
  'role.REV.blurb': 'Cette bande règle quelle part du mélange est envoyée à la plaque.',
  'role.REV.strip': 'Bande 9 sur 10',
  'role.REV.hint': 'vers le haut, plus réverbéré',
  'role.REV.i0':
    'Tracez une seule ligne continue. Le rail du bas est entièrement sec, celui du haut entièrement réverbéré.',
  'role.REV.i1': "Cela s'applique au mélange des quatre timbres plutôt qu'à une seule voix.",
  'role.REV.i2':
    'Les queues de réverbération durent plus longtemps que la ligne qui les a créées. Attendez-vous à du son réverbéré après le retour au rail du bas.',

  'role.TRN.title': 'Défilement',
  'role.TRN.blurb': 'Cette bande règle la vitesse de la tête de lecture elle-même.',
  'role.TRN.strip': 'Bande 10 sur 10',
  'role.TRN.hint': 'au centre, vitesse normale',
  'role.TRN.i0':
    'Tracez une seule ligne continue. La ligne épaisse du centre est la vitesse normale, le rail du haut le double',
  'role.TRN.i1':
    'et le rail du bas le dixième. Tout ralentit et accélère ensemble, la hauteur comprise.',
  'role.TRN.i2':
    "Cette bande déforme son propre axe du temps, donc la règle imprimée n'est juste que",
  'role.TRN.i3': 'lorsque la ligne reste sur le centre.',

  'role.WAV.title': "Plaque d'onde {n}",
  'role.WAV.blurb':
    "Cette plaque règle la couleur sonore du timbre {n}, sous la forme d'un seul cycle.",
  'role.WAV.strip': 'Plaque de verre peinte plutôt que film',
  'role.WAV.hint': 'un cycle, de gauche à droite',
  'role.WAV.i0': "L'axe des x de cette feuille est un cycle d'onde plutôt qu'une durée.",
  'role.WAV.i1':
    "Dessinez de gauche à droite sans revenir en arrière. L'analyseur suit un contour, donc il ne peut pas",
  'role.WAV.i2':
    'lire une ligne qui se recoupe. Commencez et terminez à la même position, sinon vous entendrez',
  'role.WAV.i3':
    'un clic à chaque cycle. Remplissez en plein sous la ligne si vous voulez : Daphne Oram les peignait en noir par-dessous.',
};

/**
 * Put the no-breaking spaces in.
 *
 * The strings above are written with an ordinary space before a colon and
 * before a percent sign, because that is what is legible in a source file and
 * in the review spreadsheet. The space that gets rendered has to be
 * no-breaking, or a narrow window will wrap a line between the word and its
 * colon. U+00A0 rather than the typographically nicer U+202F: the printed
 * sheets use the PDF standard fonts, whose WinAnsi encoding has the first and
 * not the second.
 *
 * Nothing is done before `?`, `!` or `;`, because the OQLF sets no space there.
 */
const spaced = (s: string): string => s.replace(/ ([:%])/g, ' $1');

export const fr: Dict = Object.fromEntries(
  Object.entries(raw).map(([key, value]) => [key, spaced(value)]),
) as Record<Key, string>;

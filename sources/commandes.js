/* ===== Messages OSC par type d'appareil (relevés dans les firmwares) =====
   [catégorie, adresse, description, paramètres]
   adresse : {n} = numéro (bornes dans le 5e élément), {nom} = nom libre
   paramètre : "nom:type:min:max:défaut" ; type i entier, f décimal, s texte, m mémoire, q séquence ;
   "?" devant le nom = facultatif ; "*" = répétable ; valeurs proposées après "|" */
const RESEAU = (avecNet) => [
  ["Réseau", "/helloworld", "L'appareil se ré-annonce", []],
  ["Réseau", "/restartAP", "Oublie le WiFi et redémarre (attention en spectacle)", []],
  ...(avecNet ? [
    ["Réseau", "/POOL_REQUEST", "Demande sa configuration réseau", ["demande:i:1:1:1"]],
    ["Réseau", "/network/ip", "Adresse de retour", ["ip:s"]],
    ["Réseau", "/network/port", "Port de retour", ["port:i:1:65535:8889"]],
    ["Réseau", "/network/control/ip", "IP control", ["ip:s"]],
    ["Réseau", "/network/control/port", "Port control", ["port:i:1:65535:8889"]],
    ["Réseau", "/network/isole/ip", "IP isolé", ["ip:s"]],
    ["Réseau", "/network/isole/port", "Port isolé", ["port:i:1:65535:8889"]],
    ["Réseau", "/network/groupe/ip", "IP groupe", ["ip:s"]],
    ["Réseau", "/network/groupe/port", "Port groupe", ["port:i:1:65535:8889"]],
    ["Réseau", "/network/printState", "Envoie l'état réseau au control", []],
  ] : []),
];
const MEMOIRES = [
  ["Mémoires", "/memory/recall", "Rappelle une mémoire", ["mémoire:m"]],
  ["Mémoires", "/memory/recall/{nom}", "Rappelle une mémoire (nom dans l'adresse)", [], { cache: 1 }],
  ["Enregistrement", "/memory/record", "Enregistre l'état dans une mémoire", ["mémoire:m"]],
  ["Enregistrement", "/memory/record/{nom}", "Enregistre (nom dans l'adresse)", [], { cache: 1 }],
  ["Enregistrement", "/memory/delete", "Supprime une mémoire", ["mémoire:m"]],
  ["Enregistrement", "/memory/delete/{nom}", "Supprime (nom dans l'adresse)", [], { cache: 1 }],
  ["Enregistrement", "/memory/deleteAll", "Supprime toutes les mémoires", []],
  ["Enregistrement", "/memory/list", "Envoie la liste des mémoires", []],
  ["Enregistrement", "/autostart", "1 enregistre, 0 efface l'état de démarrage", ["état:i:0:1:1|0,1"]],
];
const DMX = [
  ["Mémoires", "/memory/recall", "Rappelle une cue (cue1 à cue16, autostart)", ["cue:m"]],
  ["Mémoires", "/BOITADMX/go", "Cue suivante (adresse fixe, quel que soit le hostname)", []],
  ["Submasters", "/subMaster/{n}", "Niveau d'un submaster, avec fondu", ["valeur:i:0:255:255|0,64,128,192,255", "?temps ms:i:0:3600000:1000|0,500,1000,2000,5000"], { n: [1, 64] }],
  ["Submasters", "/subMaster/time", "Temps du fader Time", ["temps ms:i:0:25500:1000|0,500,1000,2000,5000"]],
  ["Flash", "/subMaster/{n}/flash", "Flash d'un submaster (0 = relâché)", ["valeur:i:0:255:255|0,255"], { n: [1, 64] }],
  ["Substicks", "/subMaster/page", "Page des sticks", ["page:i:1:8:1|1,2,3,4,5,6,7,8"]],
  ["Substicks", "/subStick/{n}", "Niveau d'un stick de la page courante", ["valeur:i:0:255:255|0,64,128,192,255", "?temps ms:i:0:3600000:1000|0,500,1000,2000"], { n: [1, 8] }],
  ["Substicks", "/subStick/{n}/flash", "Flash d'un stick (0 = relâché)", ["valeur:i:0:255:255|0,255"], { n: [1, 8] }],
  ["Substicks", "/subStick/{n}/scaleOne", "Ajoute un pas au stick", ["pas:i:-255:255:5"], { n: [1, 8] }],
  ["Canaux", "/dmxChannel", "Un canal, avec fondu", ["canal:i:1:512:1", "valeur:i:0:255:255|0,64,128,192,255", "temps ms:i:0:3600000:1000|0,500,1000,2000,5000"]],
  ["Canaux", "/dmx/channel/{n}", "Un canal, immédiat, de 0 à 1", ["valeur:f:0:1:0.5|0,0.25,0.5,0.75,1"], { n: [1, 512] }],
  ["Pas (scaleOne)", "/dmxChannel/scaleOne/{n}", "Ajoute un pas à un canal", ["pas:i:-255:255:5"], { n: [1, 512] }],
  ["Pas (scaleOne)", "/subMaster/{n}/scaleOne", "Ajoute un pas à un submaster", ["pas:i:-255:255:5"], { n: [1, 64] }],
  ["Pas (scaleOne)", "/subMaster/time/scaleOne", "Fader Time, par pas de 0,1 s", ["pas:i:-255:255:1"]],
];
const MP3 = [
  ["Lecture", "/playFILE", "Lit le fichier n (ordre de copie sur la carte)", ["fichier:i:1:2999:1"]],
  ["Lecture", "/playFOLDER", "Lit un dossier en boucle", ["dossier:i:1:99:1"]],
  ["Lecture", "/playMP3", "Lance ou reprend la lecture", []],
  ["Lecture", "/pauseMP3", "Pause", []],
  ["Lecture", "/stopMP3", "Arrêt", []],
  ["Lecture", "/nextMP3", "Piste suivante", []],
  ["Lecture", "/prevMP3", "Piste précédente", []],
  ["Volume", "/volumeMP3", "Volume 0 à 30, ou plus / moins", ["volume:i:0:30:25|10,15,20,25,30,plus,moins"]],
];
const MOT = (adr, desc, params, cat) => [
  [cat, adr, desc + " (les deux moteurs)", params],
  [cat, adr + "/{n}", desc + " (un moteur)", params, { n: [1, 2] }],
];
const TYPES = {
  BOITADMX: { nom: "BOITADMX", coul: "#1f56c8", cmds: [...DMX, ...RESEAU(false)] },
  BOITADMXMP3: { nom: "BOITADMX + MP3", coul: "#7a3fc4", mp3: 1, cmds: [...DMX, ...MP3, ...RESEAU(false)] },
  BOITAMP3: { nom: "BOITAMP3", coul: "#c46a12", mp3: 1, cmds: [...MP3, ...RESEAU(false)] },
  PIXLED: { nom: "PIXLED", coul: "#0d8577", cmds: [
    ...MEMOIRES,
    ["Couleur", "/ALUM", "Couleur sur une plage de pixels, avec fondu", ["pixel min:i:0:511:0", "pixel max:i:0:511:511", "temps ms:i:0:3600000:1000|0,500,1000,2000", "R:i:0:255:255", "V:i:0:255:0", "B:i:0:255:0"]],
    ["Couleur", "/DIMMER", "Luminosité générale", ["valeur:i:0:255:255|0,64,128,192,255"]],
    ["Couleur", "/brightness", "Augmente ou diminue la luminosité", ["pas:i:-255:255:10"]],
    ["Programmes", "/PROGRAM", "Programme (0 éteint, -1 balayage, -2 aléatoire, 1 à 15)", ["programme:i:-2:15:1|0,1,2,3,4,5,-1,-2,+,-"]],
    ["Programmes", "/SETPROGRAM/color", "Couleurs des programmes -1 et -2", ["R up:i:0:255:255", "V up:i:0:255:255", "B up:i:0:255:255", "?R down:i:0:255:0", "?V down:i:0:255:0", "?B down:i:0:255:0"]],
    ["Programmes", "/SETPROGRAM/speed", "Temps des programmes -1 et -2", ["montée ms:i:0:3600000:500", "?descente ms:i:0:3600000:500", "?cycle ms:i:0:3600000:200", "?pas pixel:i:-511:511:1"]],
    ["Pixel par pixel", "/PIX", "Une couleur par pixel : nombre, temps, puis pixel R V B…", ["nombre:i:1:512:1", "temps ms:i:0:3600000:0", "pixel:i:0:511:0", "R:i:0:255:255", "V:i:0:255:0", "B:i:0:255:0", "*suite:i"]],
    ["Pixel par pixel", "/FADE_SERIE", "Même couleur sur une liste : nombre, pixels…, temps, R V B", ["nombre:i:0:512:1", "pixel:i:0:511:0", "temps ms:i:0:3600000:1000", "R:i:0:255:255", "V:i:0:255:0", "*suite:i"], { def: "1 0 1000 255 0 0" }],
    ["Réglages", "/NUMPIXEL", "Nombre de pixels (enregistré)", ["pixels:i:1:512:60"]],
    ["Réglages", "/COLORORDER", "Ordre des couleurs (enregistré)", ["ordre:s|RGB,BRG,RBG"]],
    ["Réglages", "/dmx/patch", "Adresse DMX de départ (enregistrée)", ["?adresse:i:1:510:1"]],
    ["Réglages", "/led", "LED de la carte", ["état:i:0:1:1|0,1"]],
    ...RESEAU(true)] },
  STEPPER: { nom: "STEPPER (A4988)", coul: "#b3261e", cmds: [
    ...MEMOIRES,
    ...MOT("/moveto", "Va à une position, ou plus / moins", ["position:i:-2147483647:2147483647:0|plus,moins,0"], "Mouvement"),
    ...MOT("/stop", "Arrêt avec décélération", [], "Mouvement"),
    ...MOT("/home", "Recherche de la butée (si câblée)", [], "Mouvement"),
    ...MOT("/setzero", "La position actuelle devient 0", [], "Mouvement"),
    ...MOT("/speed", "Vitesse max (pas/s)", ["vitesse:i:0:30000:500"], "Vitesse"),
    ...MOT("/acc", "Accélération (pas/s²)", ["accélération:i:1:30000:100"], "Vitesse"),
    ...MOT("/speedacc", "Vitesse et accélération", ["vitesse:i:0:30000:500", "accélération:i:1:30000:100"], "Vitesse"),
    ...MOT("/setDelta", "Valeur du pas plus / moins", ["pas:i:-1000000:1000000:100"], "Vitesse"),
    ["Réglages", "/resolution", "Micro-pas (0 = entier … 4 = 1/16)", ["résolution:i:0:4:2|0,1,2,3,4"]],
    ...MOT("/position", "Demande la position", [], "Réglages"),
    ...RESEAU(true)] },
  VIBROSC: { nom: "VIBROSC", coul: "#8a5a00", cmds: [
    ["Vibration", "/vibro", "Intensité", ["intensité %:i:0:100:100|0,25,50,75,100"]],
    ["Vibration", "/vibro/on", "Marche", ["?intensité %:i:0:100:100|25,50,75,100"]],
    ["Vibration", "/vibro/off", "Arrêt", []],
    ["Vibration", "/vibro/stop", "Arrêt", []],
    ["Vibration", "/vibro/pulse", "Impulsion", ["intensité %:i:0:100:100|50,75,100", "durée ms:i:1:3600000:200|100,200,500,1000"]],
    ["Vibration", "/vibro/fade", "Fondu", ["intensité %:i:0:100:100|0,50,100", "durée ms:i:0:3600000:1000|500,1000,2000"]],
    ["Réglages", "/vibro/query", "Demande l'état", []],
    ...RESEAU(false)] },
  BOITACLIK: { nom: "BOITACLIK", coul: "#4a6a7a", cmds: [...MEMOIRES, ...RESEAU(true)] },
  FS8: { nom: "FS8", coul: "#2f7d32", cmds: [...MEMOIRES, ...RESEAU(true)] },
  SONAR: { nom: "SONAR", coul: "#5b4fa0", cmds: [
    ["Mesure", "/time_loop", "Pause entre deux mesures", ["temps ms:i:0:60000:50"]],
    ["Réseau", "/IPCIBLE", "IP de destination des mesures", ["a:i:0:255:192", "b:i:0:255:168", "c:i:0:255:1", "d:i:0:255:20"]],
    ["Réglages", "/led", "LED de la carte", ["état:i:0:1:1|0,1"]],
    ["Réseau", "/helloworld", "L'appareil se ré-annonce", []],
    ["Réseau", "/POOL_REQUEST", "Demande sa configuration réseau", ["demande:i:1:1:1"]]] },
  SNIFFER: { nom: "SNIFFER (un autre)", coul: "#9a3b6a", cmds: [
    ["Séquences", "/memory/recall", "Lance une séquence", ["séquence:m"]],
    ["Séquences", "/memory/recall/{nom}", "Lance une séquence (nom dans l'adresse)", [], { cache: 1 }],
    ["Séquences", "/scan", "Relance le scan", []],
    ["Réglages", "/autostart", "Séquence autostart au démarrage", ["état:i:0:1:1|0,1"]],
    ...RESEAU(false)] },
  AUTRE: { nom: "Autre (OSC libre)", coul: "#5d6670", libre: 1, cmds: [] },
  LOCAL: { nom: "localhost (ce Sniffer)", coul: "#1b2026", interne: 1, cmds: [
    ["Séquences", "/memory/recall", "Enchaîne une autre séquence (termine celle-ci)", ["séquence:q"]],
    ["Séquences", "/scan", "Relance le scan des périphériques", []]] },
};
/* ===== Logiciels pilotés =====
   D::Light : base de messages de Simon (feuille dbb-DL). QLab : OSC dictionary v5. Millumin : wiki millumin-dev-kit.
   Eos : messages utilisés par l'Eos Server App et les mémoires d'exemple.
   Une machine envoie toujours un seul argument, entier ou texte : les messages qui en demandent plusieurs n'ont pas leur place ici.
   o.n = bornes de {n} ; o.ex = valeur proposée pour {nom} ; o.m = 3 : proposé en mode flash */
const pas = "pas:i:-32767:32767:0", un = "appui:i:1:1:1";
const dlPad = (cat, l) => l.map(([a, d]) => [cat, a, d, [un]]);
Object.assign(TYPES, {
  DLIGHT: { nom: "D::Light", coul: "#b8860b", logiciel: 1, port: 51200, cmds: [
    ["Sticks de submasters", "/subStick/{n}/scaleOne", "Ajoute un pas au stick", [pas], { n: [1, 16] }],
    ["Sticks de submasters", "/subStick/{n}/flash", "Flash du stick (0 au relâché)", ["niveau:i:0:255:255"], { n: [1, 16], m: 3 }],
    ["Sticks de submasters", "/subStick/{n}/level", "Niveau du stick", ["niveau:i:0:255:255|0,64,128,192,255"], { n: [1, 16] }],
    ["Sticks de submasters", "/sub/decrPage", "Page de submasters précédente", [un]], ["Sticks de submasters", "/sub/incrPage", "Page de submasters suivante", [un]],
    ["Roues d'attributs", "/dynamicBottom/wheel{n}/scaleOne", "Ajoute un pas à la roue (dbWheel)", [pas], { n: [1, 12] }],
    ["Roues d'attributs", "/dynamicBottom/wheel{n}", "Valeur de la roue", ["valeur:i"], { n: [1, 12] }],
    ["Roues d'attributs", "/dynamicBottom/attributePrev", "Famille d'attributs précédente", [un]], ["Roues d'attributs", "/dynamicBottom/attributeNext", "Famille d'attributs suivante", [un]],
    ["Roues d'attributs", "/dynamicBottom/fineAccess4WheelsToggle", "Réglage fin des roues, bascule", [un]], ["Roues d'attributs", "/dynamicBottom/xRangeAccess4WheelsToggle", "Pas étendu des roues, bascule", [un]],
    ...["Intensity", "Focus", "Colour", "Beam", "Effect", "Blade", "Extra", "Control"].map(a => ["Roues d'attributs", "/dynamicBottom/attributeSelection/" + a, "Affiche la famille " + a, [un]]),
    ["Macros", "/macroPlayer/padExec", "Lance le pad du Macro Player", ["pad:i:1:999:1"]], ["Macros", "/macroPlayer/decrPage", "Page de macros précédente", [un]], ["Macros", "/macroPlayer/incrPage", "Page de macros suivante", [un]], ["Macros", "/macroPlayer/page", "Page de macros", ["page:i:1:999:1"]], ["Macros", "/macroExec", "Lance une macro", ["macro:i:1:9999:1"]], ["Macros", "/macroKill", "Arrête les macros", []],
    ...dlPad("Sélection et niveaux", [["/pad/prev", "Circuit ou appareil précédent"], ["/pad/next", "Circuit ou appareil suivant"], ["/pad/clear", "Clear"], ["/pad/clearclear", "Double clear"], ["/pad/highlightToggle", "Highlight, bascule"], ["/pad/highlight", "Highlight"], ["/pad/ff", "Plein feu"], ["/pad/pluspourcent", "+ %"], ["/pad/moinspourcent", "− %"], ["/pad/balance", "Balance"]]),
    ["Sélection et niveaux", "/pad/scaleOne", "Ajoute un pas au niveau de la sélection", [pas]],
    ["Sélection et niveaux", "/pad/percentLevel", "Niveau de la sélection en %", ["niveau %:i:0:100:100|0,25,50,75,100"]],
    ...dlPad("Ring buffer", [["/pad/ringBufferPrev", "Sélection précédente du ring buffer"], ["/pad/ringBufferNext", "Sélection suivante du ring buffer"], ["/pad/ringBufferRecord", "Enregistre la sélection dans le ring buffer"], ["/pad/bladeBufferPrev", "Blade buffer précédent"], ["/pad/bladeBufferNext", "Blade buffer suivant"]]),
    ["Ring buffer", "/pad/ringBufferSelection", "Rappelle une sélection du ring buffer", ["numéro:i:0:999:1"]],
    ...dlPad("Séquence", [["/seq/go", "GO"], ["/seq/goback", "Retour arrière"], ["/seq/pause", "Pause"], ["/seq/plus", "Pas suivant"], ["/seq/moins", "Pas précédent"]]),
    ["Séquence", "/seq/goto", "Va au pas", ["pas:i:0:99999:1"]], ["Séquence", "/seq/X2LoadAndFireCue", "Charge un pas et le lance", ["pas:i:0:99999:1"]],
    ["Grands masters", "/grandmaster/scaleOne", "Grand master, par pas", [pas]], ["Grands masters", "/seq/master/scaleOne", "Master séquence, par pas", [pas]], ["Grands masters", "/sub/master/scaleOne", "Master submasters, par pas", [pas]], ["Grands masters", "/sub/flashmaster/scaleOne", "Master flash, par pas", [pas]], ["Grands masters", "/joystick/scaleOne", "Joystick, par pas", [pas]],
    ["Grands masters", "/pad/blackoutToggle", "Noir général, bascule", [un]], ["Grands masters", "/pad/freezeToggle", "Freeze, bascule", [un]],
    ["Submasters", "/sub/{n}/level", "Niveau d'un submaster", ["niveau:i:0:255:255|0,64,128,192,255"], { n: [1, 9999] }], ["Submasters", "/sub/{n}/flash", "Flash d'un submaster (0 au relâché)", ["niveau:i:0:255:255"], { n: [1, 9999], m: 3 }], ["Submasters", "/sub/page", "Page de submasters", ["page:i:1:999:1"]], ["Submasters", "/sub/kill", "Coupe les submasters", []],
    ["Raccourcis", "/shortcut", "Touche de raccourci : la fenêtre active compte", ["touche:s|space,Left,Right,Up,Down,p,U"]], ["Raccourcis", "/menu", "Commande de menu", ["menu:s"]], ["Raccourcis", "/request/gotoMode", "Change de mode", ["mode:s"]],
    ...dlPad("Pavé numérique", [..."0123456789"].map(c => ["/pad/" + c, "Touche " + c]).concat([["/pad/dot", "Point"], ["/pad/channel", "Channel"], ["/pad/thru", "Thru"], ["/pad/plus", "Plus"], ["/pad/moins", "Moins"], ["/pad/all", "All"], ["/pad/level", "Level"], ["/pad/enter", "Enter"], ["/pad/group", "Group"], ["/pad/preset", "Preset"], ["/pad/palette", "Palette"], ["/pad/sub", "Sub"], ["/pad/record", "Record"], ["/pad/update", "Update"], ["/pad/escape", "Escape"]])),
    ["Presets et palettes", "/pad/selectPreset", "Sélectionne un preset", ["preset:i:0:99999:1"]], ["Presets et palettes", "/pad/loadPreset", "Charge un preset", ["preset:i:0:99999:1"]], ["Presets et palettes", "/pad/loadPalette", "Charge une palette", ["palette:i:0:99999:1"]],
    ...dlPad("Patch", [["/patch/next", "Suivant"], ["/patch/prev", "Précédent"], ["/patch/testDimmer", "Test gradateur"], ["/patch/testChannel", "Test circuit"], ["/patch/clear", "Clear"], ["/patch/enter", "Enter"]]),
  ] },
  QLAB: { nom: "QLab", coul: "#5a7d1c", logiciel: 1, port: 53000, cmds: [
    ["Conduite", "/go", "GO sur la liste courante (à essayer : voir la notice)", [un]], ["Conduite", "/go/{nom}", "GO sur un cue, par son numéro", [un], { ex: "1" }],
    ["Conduite", "/panic", "Panic : fondu puis arrêt", [un]], ["Conduite", "/stop", "Stop", [un]], ["Conduite", "/hardStop", "Arrêt sec", [un]], ["Conduite", "/pause", "Pause", [un]], ["Conduite", "/resume", "Reprise", [un]], ["Conduite", "/reset", "Reset", [un]],
    ["Navigation", "/playhead/previous", "Tête de lecture : cue précédent", [un]], ["Navigation", "/playhead/next", "Tête de lecture : cue suivant", [un]], ["Navigation", "/playhead/previousSequence", "Séquence précédente", [un]], ["Navigation", "/playhead/nextSequence", "Séquence suivante", [un]], ["Navigation", "/playhead/{nom}", "Tête de lecture sur un cue", [un], { ex: "1" }],
    ["Navigation", "/select/previous", "Sélectionne le cue précédent", [un]], ["Navigation", "/select/next", "Sélectionne le cue suivant", [un]],
    ...[["start", "Lance"], ["stop", "Arrête"], ["togglePause", "Pause / reprise"], ["pause", "Met en pause"], ["resume", "Reprend"], ["hardStop", "Arrêt sec"], ["panic", "Fondu puis arrêt"], ["load", "Charge"], ["preview", "Écoute sans avancer"]].map(([a, d]) => ["Un cue", "/cue/{nom}/" + a, d + " un cue (son numéro, ou selected)", [un], { ex: "selected" }]),
    ["Un cue", "/cue/{nom}/armed", "Arme ou désarme", ["armé:i:0:1:1|0,1"], { ex: "selected" }],
    ["Réglages du cue", "/cue/{nom}/sliderLevel/0/+", "Volume général du cue, par pas de 1 dB (QLab 5.5)", ["dB:i:-60:60:1"], { ex: "selected" }], ["Réglages du cue", "/cue/{nom}/opacity", "Opacité : 0 ou 1", ["opacité:i:0:1:1|0,1"], { ex: "selected" }],
    ...[["translation/x", "Position X"], ["translation/y", "Position Y"]].map(([a, d]) => ["Réglages du cue", "/cue/{nom}/" + a + "/+", d + ", par pas (QLab 5.5)", ["pas:i:-32767:32767:1"], { ex: "selected" }]),
  ] },
  MILLUMIN: { nom: "Millumin", coul: "#0a7aa6", logiciel: 1, port: 5000, cmds: [
    ["Colonnes", "/action/launchPreviousColumn", "Colonne précédente", [un]], ["Colonnes", "/action/launchNextColumn", "Colonne suivante", [un]], ["Colonnes", "/action/launchColumn", "Lance une colonne (numéro ou nom)", ["colonne:i:1:9999:1"]], ["Colonnes", "/action/launchOrStopColumn", "Lance ou arrête une colonne", ["colonne:i:1:9999:1"]], ["Colonnes", "/action/stopColumn", "Arrête la colonne", [un]],
    ["Lecture", "/action/playOrPause", "Lecture / pause", [un]], ["Lecture", "/action/play", "Lecture", [un]], ["Lecture", "/action/pause", "Pause", [un]], ["Lecture", "/action/goToTime", "Va au temps, en secondes", ["secondes:i:-99999:99999:0"]], ["Lecture", "/action/goToTimelineSegment", "Va à un segment de timeline", ["segment:s"]],
    ["Calque sélectionné", "/action/selectLayer", "Sélectionne un calque (numéro ou nom)", ["calque:i:1:999:1"]], ["Calque sélectionné", "/selectedLayer/startMedia", "Lance le média d'une colonne", ["colonne:i:1:9999:1"]], ["Calque sélectionné", "/selectedLayer/startOrPauseMedia", "Média : lecture / pause", [un]], ["Calque sélectionné", "/selectedLayer/pauseMedia", "Média : pause", [un]], ["Calque sélectionné", "/selectedLayer/stopMedia", "Média : arrêt", [un]],
    ["Calque sélectionné", "/selectedLayer/opacity", "Opacité : 0 ou 1", ["opacité:i:0:1:1|0,1"]], ["Calque sélectionné", "/selectedLayer/position/x/+", "Position X, par pas de pixels", [pas]], ["Calque sélectionné", "/selectedLayer/position/y/+", "Position Y, par pas de pixels", [pas]], ["Calque sélectionné", "/selectedLayer/rotation/+", "Rotation, par pas de degrés", [pas]], ["Calque sélectionné", "/selectedLayer/media/time", "Temps du média, en secondes", ["secondes:i:0:99999:0"]], ["Calque sélectionné", "/selectedLayer/media/text", "Texte du média", ["texte:s"]],
    ["Un calque par son nom", "/layer:{nom}/opacity", "Opacité : 0 ou 1", ["opacité:i:0:1:1|0,1"], { ex: "nom" }], ["Un calque par son nom", "/layer:{nom}/rotation/+", "Rotation, par pas de degrés", [pas], { ex: "nom" }], ["Un calque par son nom", "/layer:{nom}/position/x/+", "Position X, par pas", [pas], { ex: "nom" }], ["Un calque par son nom", "/layer:{nom}/position/y/+", "Position Y, par pas", [pas], { ex: "nom" }], ["Un calque par son nom", "/layer:{nom}/selected", "Sélectionne ou désélectionne", ["état:i:0:1:1|0,1"], { ex: "nom" }],
    ["Lumières", "/action/selectLight", "Sélectionne une lumière (numéro ou nom)", ["lumière:i:1:999:1"]], ["Lumières", "/selectedLight/intensity", "Intensité", ["intensité:i:0:255:255|0,127,255"]], ["Lumières", "/selectedLight/intensity/+", "Intensité, par pas", [pas]], ["Lumières", "/light:{nom}/intensity", "Intensité d'une lumière", ["intensité:i:0:255:255|0,127,255"], { ex: "nom" }],
    ["Général", "/masterVideo", "Master vidéo : 0 ou 1", ["niveau:i:0:1:1|0,1"]], ["Général", "/masterAudio", "Master audio : 0 ou 1", ["niveau:i:0:1:1|0,1"]], ["Général", "/masterDMX", "Master DMX : 0 ou 1", ["niveau:i:0:1:1|0,1"]], ["Général", "/action/selectBoard", "Choisit un tableau (numéro ou nom)", ["tableau:i:1:999:1"]],
    ...[["displayTestCard", "Affiche la mire"], ["hideTestCard", "Cache la mire"], ["enterFullscreen", "Plein écran"], ["exitFullscreen", "Quitte le plein écran"], ["disableWorkspace", "Désactive l'espace de travail"], ["enableWorkspace", "Active l'espace de travail"]].map(([a, d]) => ["Général", "/action/" + a, d, [un]]),
  ] },
  EOS: { nom: "ETC Eos", coul: "#7c5a2a", logiciel: 1, cmds: [
    ["Macros", "/eos/macro/fire", "Lance une macro", ["macro:i:1:99999:1"]],
    ["Touches", "/eos/key/{nom}", "Une touche du pupitre, appui et relâché", [un], { ex: "enter", m: 3 }],
    ...[["go_0", "GO"], ["stop", "Stop / Back"], ["clear", "Clear"], ["enter", "Enter"], ["sneak", "Sneak"]].map(([k, d]) => ["Touches", "/eos/key/" + k, "Touche " + d + ", appui et relâché", [un], { m: 3 }]),
    ["Roues", "/eos/active/wheel/{n}", "Roue active, par crans", ["crans:i:-100:100:0"], { n: [1, 200] }], ["Roues", "/eos/wheel/{nom}", "Roue d'un paramètre, par crans", ["crans:i:-100:100:0"], { ex: "Red" }],
  ] },
});
/* Eos Server App : messages reçus sur le port 8889 (firmware 4b08) */
TYPES.EOSAPP = { nom: "Eos Server App", coul: "#d9822b", port: 8889, lien: "https://www.hardwareosc.com/eosserverapp", avec: "EOS", cmds: [
  ["Wheels et faders", "/left/{n}", "Wheel ou fader de l'onglet ouvert, vers le bas", [pas], { n: [1, 10] }], ["Wheels et faders", "/right/{n}", "Wheel ou fader de l'onglet ouvert, vers le haut", [pas], { n: [1, 10] }],
  ["Onglets et filtres", "/push/7", "Onglet Wheels", [un], { m: 3 }], ["Onglets et filtres", "/push/8", "Onglet Faders", [un], { m: 3 }], ["Onglets et filtres", "/push/{n}", "Filtre de wheels, ou page de faders", [un], { n: [1, 6], m: 3 }],
  ["Raccourcis", "/key/{n}", "Bouton rapide de l'app, appui et relâché", [un], { n: [1, 11], m: 3 }],
  ["Réseau", "/network/ip", "Adresse IP d'Eos (app en mode client WiFi)", ["ip:s"]],
] };
/* Réglages qui occupent les deux sens d'un encodeur : [libellé, adresse −, argument −, adresse +, argument +] ; 0 = inertie */
const ENCODEURS = {
  BOITADMX: [["Stick {n} de la page", "/subStick/{n}/scaleOne"], ["Submaster {n}", "/subMaster/{n}/scaleOne"], ["Canal DMX {n}", "/dmxChannel/scaleOne/{n}"], ["Fader Time", "/subMaster/time/scaleOne"]],
  BOITAMP3: [["Volume", "/volumeMP3", "moins", "/volumeMP3", "plus"], ["Piste précédente / suivante", "/prevMP3", 1, "/nextMP3", 1]],
  PIXLED: [["Luminosité", "/brightness"], ["Luminosité, pas de 15", "/brightness", -15, "/brightness", 15]],
  STEPPER: [["Moteur {n} : un pas en moins / en plus", "/moveto/{n}", "moins", "/moveto/{n}", "plus"]],
  DLIGHT: [["Stick {n}", "/subStick/{n}/scaleOne"], ["Roue d'attribut {n}", "/dynamicBottom/wheel{n}/scaleOne"], ["Niveau de la sélection", "/pad/scaleOne"], ["Circuit précédent / suivant", "/pad/prev", 1, "/pad/next", 1], ["Ring buffer précédent / suivant", "/pad/ringBufferPrev", 1, "/pad/ringBufferNext", 1], ["Famille d'attributs", "/dynamicBottom/attributePrev", 1, "/dynamicBottom/attributeNext", 1], ["Page de submasters", "/sub/decrPage", 1, "/sub/incrPage", 1], ["Page de macros", "/macroPlayer/decrPage", 1, "/macroPlayer/incrPage", 1], ["Grand master", "/grandmaster/scaleOne"], ["Touches gauche / droite", "/shortcut", "Left", "/shortcut", "Right"]],
  QLAB: [["Tête de lecture", "/playhead/previous", 1, "/playhead/next", 1], ["Sélection", "/select/previous", 1, "/select/next", 1], ["Volume du cue sélectionné, 1 dB", "/cue/selected/sliderLevel/0/+", -1, "/cue/selected/sliderLevel/0/+", 1], ["Position X du cue sélectionné", "/cue/selected/translation/x/+"]],
  MILLUMIN: [["Colonne précédente / suivante", "/action/launchPreviousColumn", 1, "/action/launchNextColumn", 1], ["Position X du calque", "/selectedLayer/position/x/+"], ["Position Y du calque", "/selectedLayer/position/y/+"], ["Rotation du calque", "/selectedLayer/rotation/+"], ["Intensité de la lumière", "/selectedLight/intensity/+"]],
  EOS: [["Roue active {n}", "/eos/active/wheel/{n}"]],
  EOSAPP: [["Wheel ou fader {n}", "/left/{n}", 0, "/right/{n}", 0]],
};
ENCODEURS.BOITADMXMP3 = [...ENCODEURS.BOITADMX, ...ENCODEURS.BOITAMP3];
delete TYPES.LOCAL; TYPES.SNIFFER.nom = "SNIFFER"; { const a = TYPES.AUTRE; delete TYPES.AUTRE; TYPES.AUTRE = a; }
/* Masqué tant que l'utilisateur ne l'a pas coché */
const CAT_MASQUEES = ["Patch", "Pavé numérique", "Enregistrement", "Réglages", "Réseau", "Pixel par pixel"];
for (const k in TYPES) TYPES[k].cmds = TYPES[k].cmds.map(([cat, adr, desc, params, o = {}]) => {
  const ps = params.map(p => {
    let [tete, vals] = p.split("|"); let [n, t, min, max, def] = tete.split(":");
    const opt = n[0] === "?", rep = n[0] === "*"; if (opt || rep) n = n.slice(1);
    return { n, t, opt, rep, min: min === undefined ? null : +min, max: max === undefined ? null : +max, def: def ?? (vals ? vals.split(",")[0] : ""), vals: vals ? vals.split(",") : [] };
  });
  const re = new RegExp("^" + adr.replace(/[.*+?^$()|[\]\\]/g, "\\$&").replace("{n}", "(\\d+)").replace("{nom}", "([^/\\s]+)") + "$");
  return { cat, adr, desc, ps, re, ren: new RegExp(re.source, "i"), n: o.n, cache: o.cache, def: o.def, m: o.m ?? (/\/flash$/.test(adr) ? 3 : undefined), ex: o.ex };
});

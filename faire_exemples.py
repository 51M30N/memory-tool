# Fabrique exemples.js à partir des fichiers mémoire de ex/ (copies des mémoires du Drive)
import json, os
D = os.path.dirname(os.path.abspath(__file__))
def lire(app, f): return [l.rstrip('\r') for l in open(f'{D}/ex/{app}/{f}', encoding='utf8', newline='').read().split('\n')][:31 if app == 'BTK' else 132]
CORR = {  # erreurs de saisie corrigées dans la copie en ligne : fichier -> {ligne (base 0): (avant, après)}
  'DBWheel-5': {5: ('/dynamicBottom/wheel4/scaleOne', '/dynamicBottom/wheel5/scaleOne'), 6: ('/dynamicBottom/wheel4/scaleOne', '/dynamicBottom/wheel5/scaleOne')},
  'DBWheel-6': {5: ('/dynamicBottom/wheel4/scaleOne', '/dynamicBottom/wheel6/scaleOne'), 6: ('/dynamicBottom/wheel4/scaleOne', '/dynamicBottom/wheel6/scaleOne')},
  'QLmemory-recall': {66 + 31 * 2 + 1: ('1', '0')}, 'memory-recall': {66 + 31 * 2 + 1: ('1', '0'), 29: ('/brightness', '/left/8'), 30: ('/brightness', '/right/8')},
  'DL-Sub-9-10-inertie-f': {3: ('/empty', '/central/push')}, 'Delta2moteur': {3: ('/setzero/', '/setzero')},
  'BTK_extend-EOS-1-2': {10: ('FS8_extend-EOS-3-4', 'BTK_extend-EOS-3-4')}, 'BTK_extend-EOS-3-4': {10: ('FS8_extend-EOS-1-2', 'BTK_extend-EOS-1-2')},
  'FS-PlayFILE': {21: ('/playFILE', '/left/6')},
}
G = []
def g(app, typ, nom, desc, *mems):
    ms = []
    for f, d in mems:
        L = lire(app, f)
        for k, (a, b) in CORR.get(f, {}).items():
            assert L[k] == a, (f, k, L[k]); L[k] = b
        ms.append({'nom': f, 'desc': d, 't': '\n'.join(L)})
    G.append({'app': app, 'type': typ, 'nom': nom, 'desc': desc, 'mems': ms})
I = "Encodeurs avec inertie : plus on tourne vite, plus le pas est grand."
# --- BOITACLIK
g('BTK', 'DLIGHT', 'GO et navigation', "Lancer la conduite et se déplacer dans la sélection. Ces mémoires utilisent /shortcut : la fenêtre active de D::Light compte.",
  ('DL-go', "Bouton central : GO (espace). Encodeur 1 : ring buffer, appui : registre. Encodeur 2 : flèches gauche / droite (− % / + %, ou joystick si rien n'est sélectionné), appui : Update."),
  ('DL-go-prev-next-RB', "Bouton central : GO (espace). Encodeur 1 : ring buffer, appui : circuit précédent. Encodeur 2 : niveau de la sélection, appui : circuit suivant."))
g('BTK', 'DLIGHT', 'Focus et check circuits', "Pour les réglages au plateau et la vérification des circuits.",
  ('DL_Ring_Clear_Scale-HL', "Encodeur 1 : ring buffer, appui : circuit suivant. Bouton central : double clear. Encodeur 2 : niveau de la sélection avec inertie, appui : Highlight."),
  ('DL_Sub-9-10_HPN', "Appuis : circuit précédent / suivant. Bouton central : Highlight. Encodeurs : sticks 9 et 10. Conseil : mettez la salle et les services sur ces deux submasters."),
  ('DL-Sub-9-10-inertie-f', "Encodeurs : sticks 9 et 10 avec inertie. Appuis : flash des sticks 9 et 10. Le bouton central est libre."))
tour = lambda a, b, p, n: f"Encodeurs : sticks {a} et {b} avec inertie. Appui 1 : sticks {p}, appui 2 : sticks {n}. Bouton central : retour à DL-toSub-inertie."
g('BTK', 'DLIGHT', 'Submasters, mémoires tournantes', "Dix submasters sur une seule BOITACLIK : les appuis passent d'une paire de sticks à l'autre. Chargez les six mémoires et démarrez sur DL-toSub-inertie.",
  ('DL-toSub-inertie', "Mémoire de départ. Encodeur 1 : ring buffer, appui : registre. Bouton central : passe aux sticks 1 et 2. Encodeur 2 : flèches gauche / droite, appui : Update."),
  ('DL-Sub-1-2-inertie', tour(1, 2, '9 et 10', '3 et 4')), ('DL-Sub-3-4-inertie', tour(3, 4, '1 et 2', '5 et 6')), ('DL-Sub-5-6-inertie', tour(5, 6, '3 et 4', '7 et 8')), ('DL-Sub-7-8-inertie', tour(7, 8, '5 et 6', '9 et 10')), ('DL-Sub-9-10-inertie', tour(9, 10, '7 et 8', '1 et 2')))
g('BTK', 'DLIGHT', "Roues d'attributs, deux par deux", "Régler les attributs d'un projecteur automatique : deux roues à la fois, le bouton central change de paire. Chargez les deux mémoires.",
  ('DBWheel-1-2', "Encodeurs : roues 1 et 2. Appuis : famille d'attributs précédente / suivante. Bouton central : passe aux roues 3 et 4."),
  ('DBWheel-3-4', "Encodeurs : roues 3 et 4. Appuis : famille d'attributs précédente / suivante. Bouton central : revient aux roues 1 et 2."))
g('BTK', 'DLIGHT', "Roues d'attributs, en anneau", "L'encodeur 1 choisit la roue, l'encodeur 2 la règle. Appuis : famille d'attributs précédente / suivante. Bouton central : retour à la roue 1. Chargez les six mémoires.",
  *[(f'DBWheel-{n}', f"L'encodeur 2 règle la roue {n}, par pas de 5. L'encodeur 1 passe à la roue {(n - 2) % 6 + 1} ou {n % 6 + 1}.") for n in range(1, 7)])
g('BTK', 'EOS', 'Macros Eos', "Lancer des macros Eos.",
  ('EOS-MACRO-1-7', "Une macro par geste, de 1 à 7 : encodeur 1 (gauche, droite, appui), bouton central, encodeur 2 (appui, gauche, droite)."))
eos = lambda a, p, n: f"Macros {a} à {a + 4} : encodeur 1 gauche et droite, bouton central, encodeur 2 gauche et droite. Appui 1 : {p}, appui 2 : {n}."
g('BTK', 'EOS', 'Macros Eos, mémoires tournantes', "Vingt macros en quatre pages : les appuis des encodeurs tournent les pages. Chargez les quatre mémoires.",
  ('EOS-MACRO-1-5', eos(1, 'page 31-35', 'page 11-15')), ('EOS-MACRO-11-15', eos(11, 'page 1-5', 'page 21-25')), ('EOS-MACRO-21-25', eos(21, 'page 11-15', 'page 31-35')), ('EOS-MACRO-31-35', eos(31, 'page 21-25', 'page 1-5')))
g('BTK', 'EOSAPP', 'Eos Server App', "Wheels, faders et raccourcis d'Eos ou Nomad sur de vrais encodeurs, par l'Eos Server App. L'onglet ouvert dans l'app, Wheels ou Faders, décide de ce que règlent les encodeurs.",
  ('BTK_defaultEOSapp', "À côté d'une FS8. Encodeurs : wheels ou faders 9 et 10, avec inertie. Appui 1, bouton central, appui 2 : raccourcis 9, 10 et 11."),
  ('BTK_extend-EOS-1-2', "Encodeurs : wheels ou faders 1 et 2, avec inertie. Appuis : raccourcis 9 et 11. Bouton central : passe à BTK_extend-EOS-3-4."),
  ('BTK_extend-EOS-3-4', "Encodeurs : wheels ou faders 3 et 4, avec inertie. Appuis : raccourcis 9 et 11. Bouton central : revient à BTK_extend-EOS-1-2."))
g('FS8', 'EOSAPP', 'Eos Server App', "",
  ('FS8_defaultEOSapp', "Encodeurs 1 à 8 : wheels ou faders 1 à 8, avec inertie. Appuis 1 à 6 : filtre de wheels ou page de faders, 7 : onglet Wheels, 8 : onglet Faders. Touches 1 à 8 : raccourcis de l'app."))
g('BTK', 'BOITAMP3', 'BOITAMP3', "",
  ('RemoteMp3', "Encodeur 1 : volume, appui : piste précédente. Bouton central : arrêt. Appui 2 : piste suivante. La rotation de l'encodeur 2 est libre."),
  ('RemoteMp3playFILE', "Comme RemoteMp3, et l'encodeur 2 lance le fichier 1 (gauche) ou 2 (droite)."),
  ('RemoteMP3-BTK', "Encodeur 1 : piste précédente / suivante, appui : fichier 13. Bouton central : arrêt. Encodeur 2 : volume, appui : fichier 16."))
g('BTK', 'PIXLED', 'Mémoires PixLed', "Rappeler les mémoires d'un PixLed et régler la luminosité.",
  ('QLmemoryrecall', "QLmemory_1 à 5 : encodeur 1 gauche, droite, appui, bouton central, appui 2. Encodeur 2 : luminosité par pas de 15."),
  ('QLmemoryrecall-BTK', "Même disposition, luminosité par pas de 30."))
g('BTK', 'SNIFFER', 'Séquences du Sniffer', "Lancer les séquences enregistrées dans le Sniffer. Donnez-leur les noms indiqués, ou changez-les dans l'éditeur.",
  ('memory-recall-BTK', "Séquences memory-1 à 7 : encodeur 1 gauche, droite, appui, bouton central, encodeur 2 appui, gauche, droite. Chaque cran d'un encodeur relance la séquence : tournez d'un seul cran."))
g('BTK', 'STEPPER', 'Deux moteurs', "Piloter à la main les deux moteurs d'un STEPPER.",
  ('Delta2moteur', "Encodeurs : moteurs 1 et 2, un pas en moins ou en plus. Appuis : retour à la position 0. Bouton central : la position actuelle devient le 0 des deux moteurs. Le pas se règle avec /setDelta."))
# --- FS8
g('FS8', 'DLIGHT', 'Macros et roues', "Seize macros sous les doigts et les attributs sur les encodeurs.",
  ('FS8-DL-16macro4DBWheel-inertie', "Appuis : macros 1 à 8, touches : macros 9 à 16. Encodeurs 1 à 4 : roues 1 à 4, 5 : famille d'attributs, 6 : circuit précédent / suivant, 7 : ring buffer, 8 : niveau de la sélection. " + I),
  ('16macro-6DBWheel-inertie', "Appuis : macros 1 à 8, touches : macros 9 à 16. Encodeurs 1 à 6 : roues 1 à 6, 7 : ring buffer, 8 : circuit précédent / suivant. " + I),
  ('16macro4DBWheel', "Appuis : macros 1 à 8, touches : macros 9 à 16. Encodeurs 1 à 4 : roues 1 à 4 par pas de 5, 5 : page de macros, 6 : circuit précédent / suivant, 7 : ring buffer, 8 : flèches gauche / droite."))
g('FS8', 'DLIGHT', 'Submasters', "Huit sticks de submasters avec leur flash.",
  ('FS8-DL-Sub-inertie', "Encodeurs : sticks 1 à 8, appuis : flash du stick, touches : macros 9 à 16. " + I),
  ('FS8-DL-Sub-inertie-FlashKey', "Encodeurs : sticks 1 à 8, touches : flash du stick, appuis : macros 1 à 8. " + I),
  ('FS8-DL-Sub', "Encodeurs : sticks 1 à 8 par pas de 5, appuis : flash. Touches 1 et 2 : page de submasters, touches 5 à 8 : macros 1 à 4. Touches 3 et 4 libres."))
g('FS8', 'BOITADMX', 'Submasters BOITADMX', "Les 64 submasters de la BOITADMX (firmware 1b02 ou plus récent), par pages de huit.",
  ('BOITADMX-sub', "Encodeurs : sticks 1 à 8 de la page, appuis : pages 1 à 8, touches : flash du stick. " + I))
g('FS8', 'EOS', 'Macros Eos', "",
  ('32eosmacrofire-FS8', "Trente-deux macros. Appuis : 1 à 8, touches : 9 à 16, encodeurs vers la gauche : 17 à 24, vers la droite : 25 à 32."))
g('FS8', 'BOITAMP3', 'BOITAMP3', "",
  ('FS-PlayFILE', "Touches 1 à 8 : fichiers 1 à 8. Les encodeurs sont libres."),
  ('playFILE-VolumeMP3-FS8', "Vingt-huit fichiers : appuis 1 à 7, touches 8 à 14, encodeurs vers la gauche 15 à 21, vers la droite 22 à 28. Encodeur 8 : volume, appui et touche 8 : arrêt."))
g('FS8', 'PIXLED', 'Mémoires PixLed', "",
  ('QLmemory-recall', "Appuis : QLmemory_1 à 8, touches : memory-1 à 8. Encodeur 8 : luminosité par pas de 15. Les autres encodeurs sont libres."))
g('FS8', 'SNIFFER', 'Séquences du Sniffer', "",
  ('memory-recall', "Touches : séquences memory-1 à 8, appuis : memory-9 à 16. Les encodeurs sont libres."))
open(f'{D}/sources/exemples.js', 'w', encoding='utf8').write('/* Mémoires d\'exemple, fabriqué par faire_exemples.py */\nconst EXEMPLES = ' + json.dumps(G, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';\n')
print(len(G), sum(len(x['mems']) for x in G))

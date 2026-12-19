/* ===== Machines : ordre des entrées = ordre des lignes du fichier mémoire du firmware ===== */
const R = { moins: "Rotation −", plus: "Rotation +", push: "Appui", key: "Touche" };
const APP = {
  BTK: { nom: "BOITACLIK", n: 7, reset: true, max: 23, car: /^[A-Za-z0-9_-]+$/, carTxt: "lettres sans accent, chiffres, - et _", port: "8888",
    def: ["/ec11/1/moins", "/ec11/1/plus", "/ec11/1/push", "/central/push", "/ec11/2/push", "/ec11/2/moins", "/ec11/2/plus"],
    ctl: [{ nom: "Encodeur 1", no: 1, e: [[0, "moins"], [1, "plus"], [2, "push"]] }, { nom: "Bouton central", no: 0, e: [[3, "push"]] }, { nom: "Encodeur 2", no: 2, e: [[5, "moins"], [6, "plus"], [4, "push"]] }] },
  FS8: { nom: "FS8", n: 33, reset: false, max: 32, car: /^[A-Za-z0-9_.-]+$/, carTxt: "lettres sans accent, chiffres, - _ et .", def: [], ctl: [] },
};
for (let k = 0; k < 8; k++) { const b = k * 4, n = k + 1; APP.FS8.def.push("/push/" + n, "/left/" + n, "/right/" + n, "/key/" + n); APP.FS8.ctl.push({ nom: "Encodeur " + n, no: n, e: [[b + 1, "moins"], [b + 2, "plus"], [b, "push"], [b + 3, "key"]] }); }
APP.FS8.def.push("/push/9"); /* 33e entrée : valeur morte, gardée dans le fichier mais jamais montrée */
const RESERVES = ["hostname", "bootfile", "Network"];
const MODES = [[1, "Nombre (Int)"], [0, "Texte (String)"], [3, "Flash"], [4, "Hold"], [2, "Mémoire (localPreset)"]];
const ctlDe = (app, i) => APP[app].ctl.find(c => c.e.some(x => x[0] === i)), role = (app, i) => { const c = ctlDe(app, i); return c ? c.e.find(x => x[0] === i)[1] : ""; };
const rotation = (app, i) => ["moins", "plus"].includes(role(app, i));
const couple = (app, i) => { const c = ctlDe(app, i); return rotation(app, i) ? c.e.find(x => x[1] === (role(app, i) === "moins" ? "plus" : "moins"))[0] : -1; };

/* ===== Projet : des mémoires et les appareils qu'elles pilotent ===== */
const libre = (app, i) => ({ a: APP[app].def[i], s: "nope", i: 1, m: 1, n: "" });
/* libre = adresse d'origine ; l'Eos Server App utilise justement ces adresses, avec un autre argument ou un autre mode */
const estLibre = (m, i, x) => x.m === 1 && x.a === APP[m.app].def[i] && (+x.i === 1 || !type(m.d) || !TYPES[type(m.d)].cmds.some(c => c.re.test(x.a)));
const memVide = (app, nom) => ({ id: uid(), app, nom, desc: "", d: "", act: APP[app].def.map((_, i) => libre(app, i)), rz: ["nope", 1, 1] });
const projetVide = () => ({ app: "editeur-memoires", v: 1, nom: "", desc: "", devices: [], memoires: [], filtre: { txt: "", cats: {}, cmds: {} } });
let P = projetVide(), S = 0, sel = -1, ligneEnLigne = null;
const mem = () => P.memoires[S], dev = h => P.devices.find(d => d.host === h), type = h => (dev(h) || {}).type, coul = h => (TYPES[type(h)] || { coul: "transparent" }).coul;
const toutes = () => P.memoires.flatMap(m => m.act.map((x, i) => ({ m, x, i })).filter(y => ctlDe(m.app, y.i)));
const frequent = l => { const n = {}; l.filter(Boolean).forEach(x => n[x] = (n[x] || 0) + 1); return Object.keys(n).sort((a, b) => n[b] - n[a])[0] || ""; }; /* anciens projets : appareil par action */
const txt = x => x == null ? "" : String(x);
function normaliser(p) {
  if (!p || !Array.isArray(p.memoires)) throw new Error("Ce fichier n'est pas un projet de l'éditeur de mémoires.");
  const b = projetVide(), ent = (x, d) => Number.isInteger(+x) && txt(x).trim() !== "" ? +x : d; b.nom = txt(p.nom); b.desc = txt(p.desc);
  b.devices = (Array.isArray(p.devices) ? p.devices : []).map(d => ({ host: txt(d.host), type: TYPES[d.type] ? d.type : "AUTRE", mems: txt(d.mems), port: txt(d.port) })).filter(d => d.host);
  b.memoires = p.memoires.filter(m => APP[m.app]).map(m => ({ id: txt(m.id) || uid(), app: m.app, nom: txt(m.nom), desc: txt(m.desc), d: txt(m.d) || frequent((m.act || []).map(x => x && txt(x.d))), rz: Array.isArray(m.rz) && m.rz.length === 3 ? [txt(m.rz[0]), ent(m.rz[1], 1), ent(m.rz[2], 1)] : ["nope", 1, 1],
    act: APP[m.app].def.map((_, i) => { const x = (m.act || [])[i]; return x ? { a: txt(x.a), s: txt(x.s), i: ent(x.i, txt(x.i)), m: MODES.some(y => y[0] === +x.m) ? +x.m : 1, n: txt(x.n) } : libre(m.app, i); }) }));
  const f = p.filtre || {}; b.filtre = { txt: txt(f.txt), cats: { ...(f.cats || {}) }, cmds: { ...(f.cmds || {}) } };
  return b;
}

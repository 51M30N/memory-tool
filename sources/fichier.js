
/* ===== Fichier mémoire du firmware : adresses, textes, puis paires nombre / mode, une valeur par ligne ===== */
function ecrireMem(m) { const A = APP[m.app], l = [...m.act.map(x => x.a), ...m.act.map(x => x.s)]; if (A.reset) l.push(m.rz[0]); m.act.forEach(x => l.push(x.i, x.m)); if (A.reset) l.push(m.rz[1], m.rz[2]); return l.join("\r\n") + "\r\n"; }
function lireMem(t, nom) {
  const l = t.split("\n").map(x => x.trim()); while (l.length && l[l.length - 1] === "") l.pop();
  const app = l.length >= 120 ? "FS8" : "BTK", N = APP[app].n, K = N + (APP[app].reset ? 1 : 0), total = N + 3 * K;
  if (l.length < total) throw new Error("« " + nom + " » n'est pas une mémoire BOITACLIK (31 lignes) ou FS8 (132 lignes) : " + l.length + " ligne" + (l.length > 1 ? "s" : ""));
  const m = memVide(app, nom), q = l.slice(N + K, total); if (q.some(x => !/^[+-]?\d+$/.test(x))) throw new Error("« " + nom + " » n'est pas une mémoire lisible : nombres attendus à la fin du fichier");
  m.act = m.act.map((x, i) => ({ ...x, a: l[i], s: l[N + i], i: +q[2 * i], m: +q[2 * i + 1] })); if (K > N) m.rz = [l[N + N], +q[2 * N], +q[2 * N + 1]];
  if (m.act.some(x => x.m < 0 || x.m > 4)) throw new Error("« " + nom + " » contient un mode inconnu"); return m;
}
/* Archive .zip sans compression, pour télécharger un jeu de mémoires d'un coup */
function zip(fs) { const enc = new TextEncoder(), T = zip.T ||= Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; }), out = [], cen = []; let pos = 0, tc = 0; const D = new Date(), h = D.getHours() << 11 | D.getMinutes() << 5 | D.getSeconds() >> 1, j = D.getFullYear() - 1980 << 9 | D.getMonth() + 1 << 5 | D.getDate();
  for (const [nom, t] of fs) { const n = enc.encode(nom), b = enc.encode(t); let c = 0xFFFFFFFF; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); c = (c ^ 0xFFFFFFFF) >>> 0;
    const com = v => { v.setUint16(4, 20, true); }, e = new DataView(new ArrayBuffer(30)), k = new DataView(new ArrayBuffer(46)), champs = (v, o) => { v.setUint16(o, 20, true); v.setUint16(o + 2, 0x800, true); v.setUint16(o + 6, h, true); v.setUint16(o + 8, j, true); v.setUint32(o + 10, c, true); v.setUint32(o + 14, b.length, true); v.setUint32(o + 18, b.length, true); v.setUint16(o + 22, n.length, true); };
    e.setUint32(0, 0x04034b50, true); champs(e, 4); k.setUint32(0, 0x02014b50, true); com(k); champs(k, 6); k.setUint32(42, pos, true); out.push(e.buffer, n, b); cen.push(k.buffer, n); pos += 30 + n.length + b.length; tc += 46 + n.length; }
  const f = new DataView(new ArrayBuffer(22)); f.setUint32(0, 0x06054b50, true); f.setUint16(8, fs.length, true); f.setUint16(10, fs.length, true); f.setUint32(12, tc, true); f.setUint32(16, pos, true); return new Blob([...out, ...cen, f.buffer], { type: "application/zip" }); }

/* ===== Reconnaître à quel appareil s'adresse un message ===== */
const connu = (t, a) => TYPES[t].cmds.find(c => c.re.test(a));
const trouver = x => { const t = type(x.d); return t && connu(t, x.a); };
/* associe les actions d'une mémoire importée à un appareil du projet ; en ajoute un si besoin */
function attribuer(m, prefere) {
  const acts = m.act.filter((x, i) => ctlDe(m.app, i) && !x.d && x.m !== 2 && !estLibre(m.app, i, x)), votes = {}; let nv = 0;
  for (const x of acts) for (const t in TYPES) if (connu(t, x.a)) votes[t] = (votes[t] || 0) + 1;
  const ordre = [...new Set([prefere, ...P.devices.map(d => d.type), ...Object.keys(votes).sort((a, b) => votes[b] - votes[a])])].filter(t => t && TYPES[t]);
  if (!prefere) ordre.sort((a, b) => (votes[b] || 0) - (votes[a] || 0));
  for (const x of acts) { const t = ordre.find(t => connu(t, x.a)); if (!t) continue; let d = P.devices.find(d => d.type === t); if (!d) { d = { host: nomLibre(TYPES[t].nom.replace(/::/g, "").replace(/[^A-Za-z0-9-]+/g, "-").replace(/-+$/, "")), type: t, mems: "", port: "" }; P.devices.push(d); nv++; } x.d = d.host; }
  return nv;
}
function nomLibre(b) { let n = b, k = 2; while (dev(n)) n = b + "-" + k++; return n; }

/* ===== Contrôle d'une action : "err" empêche le téléchargement ===== */
const entier = v => /^[+-]?\d{1,10}$/.test(txt(v).trim()) && Math.abs(+v) <= 2147483647;
const requis = c => c.ps.filter(p => !p.opt && !p.rep).length;
const adrKo = a => !a ? "Adresse manquante" : a[0] !== "/" ? "L'adresse commence par /" : /[\s"#*,?[\]{}]/.test(a) ? "Pas d'espace ni de \" # * , ? [ ] { } dans l'adresse" : "";
function controler(m, i) {
  const x = m.act[i], r = [], E = t => r.push(["err", t]), W = t => r.push(["warn", t]), rot = rotation(m.app, i); if (!ctlDe(m.app, i)) return r;
  if (!entier(x.i)) E("Nombre entier attendu" + (x.m === 1 ? " (choisissez Texte pour envoyer un mot)" : "")); if (x.s.length > 99) E("99 caractères au plus"); if (/[\r\n]/.test(x.s + x.a)) E("Pas de retour à la ligne");
  if (x.m === 2) { if (!x.s || x.s === "nope") E("Choisissez la mémoire à rappeler"); else if (!P.memoires.some(y => y.app === m.app && y.nom === x.s)) W("« " + x.s + " » n'est pas dans ce projet : elle doit exister sur la machine"); return r; }
  const k = adrKo(x.a); if (k) { E(k); return r; }
  if (rot && x.m > 2) W((x.m === 3 ? "Flash" : "Hold") + " ne marche pas sur la rotation : rien ne sera envoyé");
  if (x.m === 4) { const q = adrKo(x.s); if (q || x.s === "nope") E("Message au relâché : " + (x.s === "nope" ? "à remplir" : q.toLowerCase())); }
  if (x.m === 0 && !x.s) W("Texte vide");
  const t = type(x.d); if (!t || TYPES[t].libre || estLibre(m.app, i, x)) return r;
  const c = connu(t, x.a); if (!c) { const c2 = TYPES[t].cmds.find(c => c.ren.test(x.a)); W(c2 ? "Majuscules : écrire " + c2.adr.replace("{n}", "n") : "Message inconnu pour " + TYPES[t].nom); return r; }
  if (requis(c) > 1) W("Ce message attend " + requis(c) + " arguments, la machine n'en envoie qu'un");
  if (c.n) { const n = +x.a.match(c.re)[1]; if (n < c.n[0] || n > c.n[1]) W(`Numéro entre ${c.n[0]} et ${c.n[1]}`); }
  const p = c.ps[0]; if (p && requis(c) < 2) { if (x.m === 0 && "if".includes(p.t) && !p.vals.includes(x.s) && !["+", "-"].includes(x.s) && !/^[+-]?\d*\.?\d+$/.test(x.s)) W(p.n + " : nombre attendu");
    if (x.m !== 0 && p.t !== "i" && p.t !== "f") W(p.n + " : texte attendu"); else if (x.m !== 0 && p.min !== null && entier(x.i) && !(rot && +x.i === 0) && (+x.i < p.min || +x.i > p.max)) W(`${p.n} : entre ${p.min} et ${p.max}`); }
  return r;
}
function nomKo(m) { const A = APP[m.app]; if (!m.nom) return "Donnez un nom à la mémoire"; if (m.nom.length > A.max) return `${A.max} caractères au plus sur ${A.nom} (${m.nom.length})`; if (!A.car.test(m.nom)) return "Nom : " + A.carTxt + ", sans espace"; if (RESERVES.includes(m.nom)) return "Nom réservé par la machine"; if (P.memoires.some(x => x !== m && x.app === m.app && x.nom === m.nom)) return "Deux mémoires portent ce nom"; return ""; }
const erreurs = m => (nomKo(m) ? 1 : 0) + m.act.filter((_, i) => controler(m, i).some(r => r[0] === "err")).length;

/* ===== Suggestions ===== */
const catVisible = (t, cat) => P.filtre.cats[t + "|" + cat] ?? !CAT_MASQUEES.includes(cat);
const filtreMots = () => P.filtre.txt.toLowerCase().split(/[,;\s]+/).filter(Boolean);
const envoyable = c => !c.cache && requis(c) < 2;
function visible(t, c) { if (!envoyable(c) || !catVisible(t, c.cat) || P.filtre.cmds[t + "|" + c.adr] === false) return false; const s = c.adr.toLowerCase(); return !filtreMots().some(m => s.includes(m)); }
const contient = (q, ...xs) => { const t = xs.join(" ").toLowerCase(); return q.split(/\s+/).every(w => t.includes(w)); }; /* tous les mots, dans n'importe quel ordre */
function sugAdresses(m, i, saisi) {
  const x = m.act[i], t = type(x.d), q = saisi.toLowerCase(), o = [], vus = new Set(); if (!t) return o;
  const tape = (saisi.match(/(\d+)/) || [])[1], no = ctlDe(m.app, i).no || 1, num = c => { const n = +(tape || no); return c && c.n ? (n >= c.n[0] && n <= c.n[1] ? n : c.n[0]) : n; };
  if (rotation(m.app, i)) for (const [lib, a1, v1 = 0, a2 = a1, v2 = v1] of ENCODEURS[t] || []) { const c = connu(t, a1.replace("{n}", 1)); if (c && filtreMots().some(w => a1.toLowerCase().includes(w))) continue; const f = s => s.replace("{n}", num(c));
    if (!contient(q, lib, f(a1), f(a2), a1.replace("{n}", ""))) continue; o.push({ v: f(lib), t: "Les deux sens : " + (a1 === a2 ? f(a1) : f(a1) + " et " + f(a2)) + (v1 === 0 ? ", avec inertie" : a1 === a2 ? " " + v1 + " / " + v2 : ""), paire: [[f(a1), v1], [f(a2), v2]] }); }
  for (const c of TYPES[t].cmds) { if (!visible(t, c)) continue; const v = c.adr.replace("{n}", c.n ? num(c) : "").replace("{nom}", c.ex || "nom"); if (!contient(q, v, c.adr.replace(/\{\w+\}/, ""), c.desc)) continue; o.push({ v, t: c.desc + (c.n ? ` · n° ${c.n[0]} à ${c.n[1]}` : ""), c }); vus.add(v); }
  for (const y of toutes()) { if (y.x === x || y.x.m === 2 || y.x.d !== x.d || vus.has(y.x.a) || connu(t, y.x.a) || !contient(q, y.x.a)) continue; vus.add(y.x.a); o.push({ v: y.x.a, t: "Déjà utilisé dans ce projet" }); }
  return o;
}
function sugMemoires(m, q) { return P.memoires.filter(y => y !== m && y.app === m.app && contient(q.toLowerCase(), y.nom)).map(y => ({ v: y.nom, t: y.desc.length > 110 ? y.desc.slice(0, 108) + "…" : y.desc })); }
function sugArg(m, i, saisi) {
  const x = m.act[i], c = trouver(x), p = c && c.ps[0], vals = new Map(), q = saisi.toLowerCase(), t = type(x.d), d = dev(x.d);
  if (rotation(m.app, i) && (!p || p.t !== "s" && p.t !== "m") && x.m !== 0) { const s = role(m.app, i) === "moins" ? "-" : ""; vals.set("0", "Inertie : pas de 1 à 10 selon la vitesse, dans le bon sens"); vals.set(s + "1", "Pas fixe"); vals.set(s + "5", "Pas fixe"); }
  if (p) { if (p.t === "m" && d) d.mems.split(/[,;\s]+/).filter(Boolean).forEach(v => vals.set(v, "Mémoire de " + d.host)); p.vals.forEach(v => vals.has(v) || vals.set(v, ""));
    if (p.t === "m" && /DMX/.test(t)) [...Array(16).keys()].forEach(n => vals.has("cue" + (n + 1)) || vals.set("cue" + (n + 1), "")); if (p.t === "m" && t === "PIXLED") [...Array(8).keys()].forEach(n => vals.has("QLmemory_" + (n + 1)) || vals.set("QLmemory_" + (n + 1), ""));
    if (p.t === "m" && (t === "BOITACLIK" || t === "FS8")) P.memoires.filter(y => APP[y.app].nom === t).forEach(y => vals.set(y.nom, "Mémoire du projet")); }
  for (const y of toutes()) if (y.x !== x && y.x.a === x.a && y.x.d === x.d && y.x.m < 2) { const v = y.x.m ? txt(y.x.i) : y.x.s; if (!vals.has(v) && v !== "0") vals.set(v, "Déjà utilisé"); }
  const complet = vals.has(saisi);
  return { titre: p ? [[true, p.n + (p.min !== null && p.max < 32767 ? ` ${p.min} à ${p.max}` : "")]] : null, o: [...vals].filter(([v]) => !q || complet || v.toLowerCase().includes(q)).map(([v, t]) => ({ v, t })) };
}
/* pose un message du catalogue, avec le mode et l'argument qui conviennent */
function poserCmd(m, i, adr, c, val) {
  const x = m.act[i], p = c && c.ps[0], rot = rotation(m.app, i); x.a = adr; if (!c) return;
  let v = val !== undefined ? val : !p ? 1 : p.def; if (val === undefined && p && p.n === "pas") v = rot ? 0 : 5;
  if (typeof v === "number" || (p && "if".includes(p.t) && entier(v))) { x.m = c.m === 3 && !rot ? 3 : 1; x.i = +v; x.s = "nope"; } else { x.m = 0; x.s = v || (p && p.t === "m" ? "" : "nope"); x.i = 1; }
}

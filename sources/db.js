/* ===== Sauvegarde automatique dans le navigateur ===== */
let dbp; function db() { return dbp ||= new Promise((ok, ko) => { const r = indexedDB.open("editeur-memoires", 1);
  r.onupgradeneeded = () => { r.result.createObjectStore("kv"); }; r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error); }); }
async function dbOp(st, mode, f) { const d = await db(); return new Promise((ok, ko) => { const t = d.transaction(st, mode), r = f(t.objectStore(st)); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => ko(t.error); }); }
let ts, alerteSauve = false; function sauver() { clearTimeout(ts); ts = setTimeout(ecrire, 150); }
function ecrire() { clearTimeout(ts); return dbOp("kv", "readwrite", o => o.put({ P: JSON.parse(JSON.stringify(P)), S, ligneEnLigne }, "projet")).catch(() => { if (!alerteSauve) { alerteSauve = true; toast("Sauvegarde automatique impossible dans ce navigateur : enregistrez votre projet."); } }); }
addEventListener("pagehide", ecrire);
const hist = []; function memo(cle) { const t = Date.now(), h = hist[hist.length - 1];
  if (cle && h && h.cle === cle && t - h.t < 1500) { h.t = t; return; }
  hist.push({ cle, t, j: JSON.stringify({ P, S }) }); if (hist.length > 80) hist.shift(); $("bUndo").disabled = false; }
function annuler() { const h = hist.pop(); if (!h) return; const o = JSON.parse(h.j); P = o.P; S = o.S; sel = -1; $("bUndo").disabled = !hist.length; tout(); sauver(); }

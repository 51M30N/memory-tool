
/* ===== Écran : plan de la machine, tableau des actions ===== */
const argTexte = x => x.m === 0 ? x.s : x.m === 2 ? x.s : txt(x.i);
const resume = (m, i) => { const x = m.act[i]; if (x.n) return x.n; if (x.m === 2) return "→ " + (x.s === "nope" ? "?" : x.s); if (estLibre(m, i, x)) return ""; return x.a.replace(/^\//, "") + " " + (rotation(m.app, i) && x.m === 1 && +x.i === 0 ? "± inertie" : argTexte(x)); };
const repere = app => el("span", { cls: "rep " + app, title: APP[app].nom }, app);
/* la description prend la hauteur de son texte */
function ajusterDesc() { const t = $("memDesc"); if (!t.offsetParent) return; t.style.height = "auto"; t.style.height = t.scrollHeight + 2 + "px"; }
function rendreOnglets() {
  $("onglets").replaceChildren(...P.memoires.map((m, i) => el("button", { role: "tab", "aria-selected": String(i === S), onclick: () => changer(i) }, repere(m.app), m.nom || "(sans nom)")));
  const m = mem(); $("edit").hidden = !m; $("vide").hidden = !!m; $("droite").hidden = !m; $("pMem").classList.toggle("seul", !m);
  if (m) { if (document.activeElement !== $("memNom")) $("memNom").value = m.nom; if (document.activeElement !== $("memDesc")) $("memDesc").value = m.desc; ajusterDesc(); $("memDev").replaceChildren(...optDev(m.d)); $("memDevP").style.background = coul(m.d); $("memNom").maxLength = 60; $("bSerie").hidden = m.app !== "FS8"; }
}
function changer(i) { S = i; sel = -1; fermerSug(); rendreOnglets(); rendreTableau(); sauver(); }
function rendrePlan() { const m = mem(), A = APP[m.app]; $("plan").className = "plan " + m.app;
  $("plan").replaceChildren(...A.ctl.map(c => { const b = ([i, r]) => { const x = m.act[i], t = resume(m, i), ko = controler(m, i).some(q => q[0] === "err"); return el("button", { cls: "pl " + r + (t ? "" : " lib") + (ko ? " ko" : ""), "data-i": i, "aria-label": c.nom + ", " + R[r] + " : " + (t || "libre"), title: x.m === 2 ? "Rappelle " + x.s : x.a + " " + argTexte(x), style: "--c:" + (t && x.m !== 2 ? coul(m.d) : "transparent"), onclick: () => choisirLigne(i, true) }, el("i", {}, { moins: "−", plus: "+", push: "●", key: "■" }[r]), el("span", {}, ...(t || "libre").split(/(?<=\/)|(?<=[a-z])(?=[A-Z])/).flatMap((z, k) => k ? [el("wbr"), z] : [z]))); };
    return el("div", { cls: "ctl" }, el("b", {}, c.nom), ...c.e.map(b)); })); marquer(); }
function choisirLigne(i, va) { sel = i; marquer(); if (va) { const tr = $("lignes").querySelector(`tr[data-i="${i}"]`); tr.scrollIntoView({ block: "center" }); tr.querySelector(".adr, .arg").focus({ preventScroll: true }); } }
function marquer() { document.querySelectorAll("#lignes tr[data-i], #plan button").forEach(n => n.classList.toggle("sel", +n.dataset.i === sel)); $("bEff").disabled = $("bSerie").disabled = sel < 0; }
/* lien vers le site pour l'Eos Server App, aussi proposé quand on pilote Eos en direct */
const lienSite = t => { const T = TYPES[t]; if (T.lien) return el("p", { cls: "note" }, el("a", { href: T.lien, target: "_blank", rel: "noopener" }, "Présentation de l'" + T.nom)); if (t === "EOS") return el("p", { cls: "note" }, "Encodeurs, faders et raccourcis sur Eos ou Nomad : voir l'", el("a", { href: TYPES.EOSAPP.lien, target: "_blank", rel: "noopener" }, "Eos Server App"), "."); return ""; };
const optDev = v => { const o = [["", "à choisir"], ...P.devices.map(d => [d.host, d.host]), ["+", "Ajouter dans Setup…"]]; if (v && !dev(v)) o.push([v, v + " (absent)"]); return o.map(([a, b]) => el("option", { value: a, selected: a === v }, b)); };
function combo(cls, label, val, ouvre, saisie) { const n = el("input", { cls: "mono " + cls, role: "combobox", "aria-expanded": "false", autocomplete: "off", spellcheck: false, "aria-label": label, value: val });
  n.addEventListener("focus", () => { n.dataset.neuf = 1; ouvre(n); }); n.addEventListener("click", () => $("sug").hidden && ouvre(n)); n.addEventListener("input", () => { delete n.dataset.neuf; saisie(n.value); ouvre(n); });
  n.addEventListener("keydown", e => toucheSug(e)); n.addEventListener("blur", () => setTimeout(() => { if (sug.inp === n && document.activeElement !== n) fermerSug(); }, 150)); return n; }
function rendreTableau() {
  fermerSug(); const m = mem(); if (!m) return; const lignes = [];
  for (const c of APP[m.app].ctl) { lignes.push(el("tr", { cls: "grp" }, el("th", { colSpan: 5, scope: "rowgroup" }, c.nom))); for (const [i, r] of c.e) lignes.push(ligne(m, i, r, c)); }
  $("lignes").replaceChildren(...lignes); etat();
}
function ligne(m, i, r, c) {
  const x = m.act[i], rot = rotation(m.app, i), quoi = c.nom + " " + R[r], j = couple(m.app, i), maj = (k, v) => { memo("c" + m.id + i + k); x[k] = v; etat(); sauver(); }, refaire = foc => { rendreTableau(); sauver(); if (foc) { const n = $("lignes").querySelector(`tr[data-i="${i}"] ${foc}`); if (n) { n.focus(); return n; } } };
  const iM = el("select", { "aria-label": "Mode, " + quoi, onchange: e => { memo(); const v = +e.target.value; if (v === 2 && x.m !== 2) { x.a = "localPreset"; if (x.s !== "nope" && !P.memoires.some(y => y.nom === x.s)) x.s = "nope"; } else if (x.m === 2) { x.a = APP[m.app].def[i]; x.s = "nope"; } if (v === 4 && x.s[0] !== "/") x.s = x.a[0] === "/" ? x.a : "nope"; if (v === 3 && +x.i === 0) x.i = 1; if (v === 0 && x.s === "nope" && x.m !== 2) x.s = txt(x.i); if (v === 1 && x.m === 0 && entier(x.s)) x.i = +x.s; x.m = v; refaire(v === 2 ? ".arg" : ""); } }, MODES.filter(y => !rot || y[0] < 3 || y[0] === x.m).map(([v, t]) => el("option", { value: v, selected: v === x.m }, t)));
  const ouvreA = n => { const c0 = trouver(m, x); ouvrirSug(n, type(m.d) ? null : [[false, P.devices.length ? "Choisissez l'appareil de la mémoire, en haut, pour avoir des suggestions" : "Ajoutez vos appareils dans Setup pour avoir des suggestions"]], sugAdresses(m, i, n.dataset.neuf && (c0 || estLibre(m, i, x)) ? "" : n.value), s => {
      memo(); if (s.paire) { const [p, q] = r === "moins" ? [i, j] : [j, i]; [[p, 0], [q, 1]].forEach(([k, z]) => { poserCmd(m, k, s.paire[z][0], connu(type(m.d), s.paire[z][0]), s.paire[z][1]); }); }
      else if (s.c && s.c === c0) x.a = s.v; else poserCmd(m, i, s.v, s.c); const n2 = refaire(".adr"), k = x.a.match(/\d+/), ex = s.c && s.c.ex && x.a.indexOf(s.c.ex);
      if (n2) { if (ex > 0) n2.setSelectionRange(ex, ex + s.c.ex.length); else if (k) n2.setSelectionRange(k.index, k.index + k[0].length); fermerSug(); } }); };
  const iA = x.m === 2 ? el("div", { cls: "aide mono fixe" }, "localPreset") : combo("adr", "Message OSC, " + quoi, estLibre(m, i, x) ? "" : x.a, ouvreA, v => { const av = x.a; v = v.trim() || APP[m.app].def[i]; memo("a" + m.id + i); x.a = v; if (j >= 0 && m.act[j].a === av && m.act[j].m !== 2) { m.act[j].a = v; const o = $("lignes").querySelector(`tr[data-i="${j}"] .adr`); if (o) o.value = v; } etat(); sauver(); }); if (x.m !== 2) iA.placeholder = APP[m.app].def[i];
  const champN = (cls, lab) => combo(cls, lab + ", " + quoi, x.i, n => { const s = sugArg(m, i, n.dataset.neuf ? "" : n.value); ouvrirSug(n, s.titre, s.o, v => { memo(); if (entier(v.v)) x.i = +v.v; else { x.m = 0; x.s = v.v; } refaire(".arg"); fermerSug(); }); }, v => maj("i", /^[+-]?\d+$/.test(v.trim()) ? +v : v));
  const champS = (lab, f) => combo("arg", lab + ", " + quoi, x.s === "nope" && x.m === 2 ? "" : x.s, f, v => maj("s", v.trim() === v ? v : v.trimStart()));
  const arg = x.m === 1 ? champN("arg", "Nombre") : x.m === 3 ? champN("arg", "Valeur à l'appui")
    : x.m === 0 ? champS("Texte", n => { const s = sugArg(m, i, n.dataset.neuf ? "" : n.value); ouvrirSug(n, s.titre, s.o, v => { memo(); x.s = v.v; refaire(".arg"); fermerSug(); }); })
    : x.m === 2 ? champS("Mémoire à rappeler", n => ouvrirSug(n, [[false, "Mémoires " + APP[m.app].nom + " du projet"]], sugMemoires(m, n.dataset.neuf ? "" : n.value), v => { memo(); x.s = v.v; refaire(".arg"); fermerSug(); }))
    : el("div", { cls: "hold" }, champN("", "Nombre"), el("label", {}, "Au relâché", champS("Message au relâché", n => ouvrirSug(n, null, type(m.d) ? TYPES[type(m.d)].cmds.filter(c => visible(type(m.d), c) && contient(n.dataset.neuf ? "" : n.value.toLowerCase(), c.adr, c.desc)).map(c => ({ v: c.adr.replace("{n}", ctlDe(m.app, i).no || 1).replace("{nom}", c.ex || "nom"), t: c.desc })) : [], v => { memo(); x.s = v.v; refaire(".arg"); fermerSug(); }))));
  const tr = el("tr", { "data-i": i }, el("td", { cls: "rl", onclick: () => choisirLigne(i) }, R[r]), el("td", {}, iA, el("div", { cls: "ctl" })), el("td", {}, iM), el("td", {}, arg, el("div", { cls: "aide expl" })), el("td", {}, el("input", { "aria-label": "Repère, " + quoi, value: x.n, oninput: e => maj("n", e.target.value) })));
  tr.addEventListener("focusin", () => { if (sel !== i) { sel = i; marquer(); } }); return tr;
}
/* met à jour contrôles, plan et colonne de droite sans toucher aux champs en cours de saisie */
function etat() {
  const m = mem(); if (!m) return;
  $("lignes").querySelectorAll("tr[data-i]").forEach(tr => { const i = +tr.dataset.i, x = m.act[i], r = controler(m, i), lib = estLibre(m, i, x); tr.classList.toggle("lib", lib); tr.querySelector(".ctl").replaceChildren(...r.map(([n, t]) => el("div", { cls: "msg " + n }, t)));
    tr.querySelector(".expl").textContent = lib ? "Libre" : x.m === 1 && rotation(m.app, i) && +x.i === 0 ? "Inertie" : x.m === 3 ? "0 au relâché" : x.m === 2 ? "" : ""; });
  const k = nomKo(m); $("nomKo").textContent = k; $("nomKo").hidden = !k;
  rendrePlan(); rendreDroite();
}
function rendreDroite() {
  const m = mem(), n = erreurs(m), memes = P.memoires.filter(y => y.app === m.app);
  $("dlNom").replaceChildren(repere(m.app), m.nom || "(sans nom)"); $("bDl").disabled = n > 0; $("dlKo").textContent = n ? (n > 1 ? n + " erreurs à corriger" : "Une erreur à corriger") + " avant de télécharger" : ""; $("bZip").hidden = P.memoires.length < 2;
  const d = dev(m.d), T = d && TYPES[d.type], port = d && (d.port || T.port || (T.logiciel || T.libre ? "" : "8888"));
  const L = !d ? [el("p", { cls: "note" }, "Choisissez l'appareil piloté : le réglage réseau s'affiche ici.")] : [el("p", {}, "Page Network, ligne ", el("b", {}, "isolé"), " :"), el("table", { cls: "res" }, el("tbody", {}, el("tr", {}, el("th", {}, "IP"), el("td", {}, "celle de " + d.host)), el("tr", {}, el("th", {}, "Port"), el("td", {}, port || "port d'entrée OSC réglé dans " + T.nom)))), T.logiciel && port ? el("p", { cls: "note" }, "Port à vérifier dans " + T.nom + ".") : "", lienSite(d.type)];
  $("reseau").replaceChildren(...L);
}

/* ===== Actions ===== */
function ajouterMem(m) { memo(); P.memoires.push(m); changer(P.memoires.length - 1); }
function nomNeuf(app, b) { const A = APP[app]; let n = b.slice(0, A.max), k = 2; while (P.memoires.some(m => m.app === app && m.nom === n)) { const s = "-" + k++; n = b.slice(0, A.max - s.length) + s; } return n; }
for (const a of ["BTK", "FS8"]) for (const b of document.querySelectorAll(`[data-neuf="${a}"]`)) b.onclick = () => { const n = memVide(a, nomNeuf(a, "memoire-1")); n.d = mem() ? mem().d : P.devices.length === 1 ? P.devices[0].host : ""; ajouterMem(n); $("memNom").focus(); $("memNom").select(); };
$("memNom").oninput = e => { const m = mem(), av = m.nom; memo("nom" + m.id); m.nom = e.target.value.trim(); if (av) toutes().forEach(y => { if (y.x.m === 2 && y.x.s === av && y.m.app === m.app) y.x.s = m.nom; }); rendreOnglets(); etat(); $("lignes").querySelectorAll("tr[data-i]").forEach(tr => { const x = m.act[+tr.dataset.i]; if (x.m === 2) tr.querySelector(".arg").value = x.s; }); sauver(); };
$("memDesc").oninput = e => { memo("desc" + mem().id); mem().desc = e.target.value; ajusterDesc(); sauver(); };
addEventListener("resize", ajusterDesc);
$("memDev").onchange = e => { if (e.target.value === "+") { e.target.value = mem().d; location.hash = "#setup"; return; } memo(); mem().d = e.target.value; rendreOnglets(); rendreTableau(); sauver(); };
$("memDup").onclick = () => { const m = JSON.parse(JSON.stringify(mem())); m.id = uid(); m.nom = nomNeuf(m.app, m.nom || "memoire"); ajouterMem(m); };
$("memSup").onclick = () => { const m = mem(); memo(); P.memoires.splice(S, 1); changer(Math.max(0, S - 1)); toast("« " + m.nom + " » supprimée. Annuler la remet."); };
$("bEff").onclick = () => { if (sel < 0) return; memo(); const m = mem(); m.act[sel] = libre(m.app, sel); rendreTableau(); sauver(); };
addEventListener("beforeprint", () => { const m = mem(); if (m) $("imp").replaceChildren(el("h2", {}, repere(m.app), m.nom || "(sans nom)", m.d && el("small", {}, m.d)), m.desc && el("p", {}, m.desc)); });
$("bPrint").onclick = () => print();
/* recopie une action sur les encodeurs ou touches suivants en augmentant un numéro */
$("bSerie").onclick = () => { const m = mem(), i = sel; if (i < 0 || m.app !== "FS8") return; const x = m.act[i], k0 = i >> 2, r = i & 3, rot = r === 1 || r === 2; if (k0 === 7) return toast("C'est déjà la dernière colonne"); const chA = x.m !== 2 && /\d/.test(x.a), chV = x.m === 2 || x.m === 0 ? /\d/.test(x.s) : !(rot && +x.i === 0);
  const radio = (v, t, ok, on) => ({ v, i: el("input", { type: "radio", name: "ser", disabled: !ok, checked: ok && on }), t }), rs = [radio("a", "le numéro dans le message", chA, true), radio("v", x.m === 2 ? "le numéro dans le nom de la mémoire" : "l'argument", chV, !chA), radio("0", "rien : copie identique", true, !chA && !chV)], fin = el("select", { "aria-label": "Jusqu'à" }, [...Array(7 - k0).keys()].map(n => el("option", { value: k0 + 1 + n, selected: k0 + 1 + n === 7 }, String(k0 + 2 + n)))), pa = el("input", { value: 1, inputMode: "numeric", style: "width:64px", "aria-label": "Pas" });
  dialogue("Recopier en série", [el("p", {}, (rot ? "Rotation, les deux sens" : R[["push", "", "", "key"][r]]) + " de l'encodeur " + (k0 + 1) + " : ", el("code", {}, x.m === 2 ? "localPreset " + x.s : x.a + " " + argTexte(x))), el("label", { cls: "row" }, "Jusqu'à l'encodeur", fin), el("p", { style: "margin:12px 0 4px" }, "À chaque fois, augmenter :"), ...rs.map(q => el("label", { cls: "ck" }, q.i, q.t)), el("label", { cls: "row", style: "margin-top:8px" }, "de", pa)], "Recopier", () => {
    const c = rs.find(q => q.i.checked), p = Math.round(+pa.value); if (!c || !Number.isFinite(p)) return false; memo(); const plus = (s, n, der) => { const ms = [...s.matchAll(/\d+/g)], q = der ? ms[ms.length - 1] : ms[0]; return q ? s.slice(0, q.index) + Math.max(0, +q[0] + n) + s.slice(q.index + q[0].length) : s; };
    for (const b of rot ? [1, 2] : [r]) { const src = m.act[k0 * 4 + b]; for (let k = k0 + 1; k <= +fin.value; k++) { const n = (k - k0) * p, y = { ...src, n: "" }; if (c.v === "a") y.a = src.m === 2 ? src.a : plus(src.a, n); else if (c.v === "v") { if (src.m === 0 || src.m === 2) y.s = plus(src.s, n, true); else if (!(rot && +src.i === 0)) y.i = +src.i + n; } m.act[k * 4 + b] = y; } } rendreTableau(); sauver(); }); };
$("nomProjet").oninput = e => { memo("np"); P.nom = e.target.value; sauver(); }; $("bUndo").onclick = annuler;
$("bDl").onclick = () => { telecharger(new Blob([ecrireMem(mem())], { type: "application/octet-stream" }), mem().nom); };
$("bZip").onclick = () => { const ko = P.memoires.filter(erreurs); if (ko.length) return toast("À corriger d'abord : " + ko.map(m => m.nom || "(sans nom)").join(", ")); const deux = new Set(P.memoires.map(m => m.app)).size > 1; telecharger(zip(P.memoires.map(m => [(deux ? APP[m.app].nom + "/" : "") + m.nom, ecrireMem(m)])), nomFichier(P.nom || "memoires") + ".zip"); };

/* ===== Appareils et filtres (Setup) ===== */
const optionsType = v => { const g = { "hardwareOSC": [], "Logiciels": [], "Autre": [] }; for (const [k, t] of Object.entries(TYPES)) g[t.libre ? "Autre" : t.logiciel ? "Logiciels" : "hardwareOSC"].push(el("option", { value: k, selected: k === v }, t.nom)); return Object.entries(g).map(([n, o]) => el("optgroup", { label: n }, o)); };
const nomDefaut = t => TYPES[t].nom.replace(/::/g, "").replace(/[^A-Za-z0-9-]+/g, "-").replace(/-+$/, "").replace(/^Autre.*/, "AUTRE"), nettoyer = h => h.trim().replace(/[<'"]/g, "").replace(/\s+/g, "-");
$("devType").onchange = e => { $("devNoms").placeholder = nomDefaut(e.target.value); };
$("devAjout").onclick = () => { const t = $("devType").value, hs = $("devNoms").value.split(/[\s,;]+/).map(nettoyer).filter(Boolean); if (!hs.length) hs.push(nomLibre(nomDefaut(t))); const ok = [...new Set(hs)].filter(h => !dev(h)); if (!ok.length) return toast("Ce nom est déjà dans la liste"); memo(); ok.forEach(h => P.devices.push({ host: h, type: t, mems: "", port: "" })); $("devNoms").value = ""; tout(); sauver(); };
function ajouterDevs(p) { if (!p || !Array.isArray(p.devices)) throw new Error("Ce fichier ne contient pas d'appareils."); const ds = normaliser({ memoires: [], devices: p.devices }).devices.filter((d, i, t) => d.host !== "localhost" && t.findIndex(x => x.host === d.host) === i), nv = ds.filter(d => !dev(d.host)), deja = ds.length - nv.length; if (nv.length) { memo(); P.devices.push(...nv); tout(); sauver(); }
  toast((nv.length ? `${nv.length} appareil${nv.length > 1 ? "s" : ""} ajouté${nv.length > 1 ? "s" : ""}` : "Aucun appareil à ajouter") + (deja ? ` · ${deja} déjà dans la liste` : "")); }
$("devJson").onclick = () => $("fDevs").click(); $("fDevs").onchange = async e => { const f = e.target.files[0]; e.target.value = ""; if (!f) return; try { ajouterDevs(JSON.parse(await f.text())); } catch (x) { toast(x instanceof SyntaxError ? "Fichier projet illisible" : x.message); } };
function rendreDevs() { $("nbDev").textContent = P.devices.length || "";
  $("devs").replaceChildren(...P.devices.map((d, i) => { const T = TYPES[d.type], aMem = T.cmds.some(c => envoyable(c) && c.ps.some(p => p.t === "m")); return el("div", { cls: "dev" }, el("div", { cls: "l1" }, el("span", { cls: "puce", style: "background:" + T.coul }),
    el("input", { cls: "mono", value: d.host, "aria-label": "Nom de l'appareil", onchange: e => { const h = nettoyer(e.target.value); if (!h || (h !== d.host && dev(h))) { toast("Nom vide ou déjà utilisé"); e.target.value = d.host; return; } memo(); P.memoires.forEach(y => { if (y.d === d.host) y.d = h; }); d.host = h; tout(); sauver(); } }),
    el("select", { "aria-label": "Type de " + d.host, onchange: e => { memo(); d.type = e.target.value; tout(); sauver(); } }, optionsType(d.type)),
    el("button", { cls: "ic", "aria-label": "Retirer " + d.host, title: "Retirer", onclick: () => { memo(); P.devices.splice(i, 1); tout(); sauver(); } }, "×")),
    el("div", { cls: "l2" }, el("label", { htmlFor: "po" + i }, "Port d'entrée OSC"), el("input", { id: "po" + i, value: d.port, inputMode: "numeric", maxLength: 5, placeholder: T.port || (T.logiciel || T.libre ? "à relever dans l'appareil" : "8888"), oninput: e => { memo("po" + i); d.port = e.target.value.replace(/\D/g, ""); sauver(); } }),
      ...(aMem ? [el("label", { htmlFor: "me" + i }, "Mémoires"), el("input", { id: "me" + i, value: d.mems, placeholder: "ROUGE, NOIR…", oninput: e => { memo("me" + i); d.mems = e.target.value; sauver(); } })] : [])), lienSite(d.type)); })); }
function rendreFiltres() { $("filtreTxt").value = P.filtre.txt; const ouverts = new Set([...$("filtres").querySelectorAll("details[open]")].map(d => d.dataset.t)), ts = [...new Set(P.devices.map(d => d.type))].filter(t => TYPES[t].cmds.length);
  $("filtres").replaceChildren(...(ts.length ? ts.map(t => { const cs = TYPES[t].cmds.filter(envoyable); return el("details", { "data-t": t, open: ouverts.has(t) }, el("summary", {}, TYPES[t].nom), ...[...new Set(cs.map(c => c.cat))].map(cat => { const on = catVisible(t, cat);
    return el("div", { cls: "cat" }, el("label", {}, el("input", { type: "checkbox", checked: on, onchange: e => { memo(); P.filtre.cats[t + "|" + cat] = e.target.checked; rendreFiltres(); sauver(); } }), el("b", {}, cat)),
      on && el("div", { cls: "sous" }, cs.filter(c => c.cat === cat).map(c => el("label", { title: c.desc }, el("input", { type: "checkbox", checked: P.filtre.cmds[t + "|" + c.adr] !== false, onchange: e => { memo(); P.filtre.cmds[t + "|" + c.adr] = e.target.checked; sauver(); } }), c.adr.replace("{n}", "n").replace("{nom}", "nom"))))); })); }) : [el("p", { cls: "note" }, "Les familles de messages apparaissent ici pour chaque type d'appareil ajouté.")])); }
$("filtreTxt").oninput = e => { memo("ft"); P.filtre.txt = e.target.value; sauver(); };

/* ===== Exemples ===== */
let exApp = "", exType = "", exLigne = [];
function prendreExemple(g, ms) { memo(); let n = 0, deja = 0; ms.forEach(q => { const m = lireMem(q.t, q.nom); m.app = g.app; m.desc = q.desc; if (P.memoires.some(x => x.app === m.app && x.nom === m.nom)) { deja++; return; } attribuer(m, g.type); P.memoires.push(m); n++; });
  if (n) S = P.memoires.length - n; tout(); sauver(); toast(n ? (n > 1 ? n + " mémoires ajoutées au projet" : "« " + ms.find(q => P.memoires[S].nom === q.nom).nom + " » ajoutée au projet") + (deja ? ", " + deja + " déjà présente(s)" : "") : "Déjà dans le projet"); if (n) location.hash = "#memoires"; }
function rendreExemples() {
  const btn = (v, t, on, f) => el("button", { "aria-pressed": String(on), onclick: f }, t), types = [...new Set(EXEMPLES.map(g => g.type))];
  $("exFiltre").replaceChildren(el("div", { cls: "onglets" }, [["", "Toutes"], ["BTK", "BOITACLIK"], ["FS8", "FS8"]].map(([v, t]) => btn(v, t, exApp === v, () => { exApp = v; rendreExemples(); }))), el("div", { cls: "onglets" }, [["", "Tous les appareils"], ...types.map(t => [t, TYPES[t].nom])].map(([v, t]) => btn(v, t, exType === v, () => { exType = v; rendreExemples(); }))));
  const gs = EXEMPLES.filter(g => (!exApp || g.app === exApp) && (!exType || g.type === exType || TYPES[g.type].avec === exType));
  /* un même sujet pour les deux machines : une seule carte, chaque mémoire porte le repère de sa machine */
  const cartes = new Map(); gs.forEach(g => { const k = g.type + g.nom; cartes.has(k) ? cartes.get(k).push(g) : cartes.set(k, [g]); });
  $("exListe").replaceChildren(...(cartes.size ? [...cartes.values()].map(c => el("section", { cls: "card" }, el("h2", {}, el("span", {}, c[0].nom), c[0].nom !== TYPES[c[0].type].nom && el("small", {}, TYPES[c[0].type].nom)), ...[...new Set(c.map(g => g.desc).filter(Boolean))].map(d => el("p", { cls: "exd" }, d)), lienSite(c[0].type),
    ...c.flatMap(g => g.mems.map(q => el("div", { cls: "exm" }, el("div", {}, repere(g.app), el("b", { cls: "mono" }, q.nom), el("p", {}, q.desc)), el("div", { cls: "row" }, el("button", { cls: "btn g p", onclick: () => prendreExemple(g, [q]) }, "Ajouter"), el("button", { cls: "btn g p", title: "Fichier prêt pour Upload Memory", onclick: () => telecharger(new Blob([q.t.replace(/\r?\n/g, "\r\n") + "\r\n"], { type: "application/octet-stream" }), q.nom) }, "Télécharger"))))),
    el("div", { cls: "row" }, ...c.filter(g => g.mems.length > 1).map(g => el("button", { cls: "btn p", onclick: () => prendreExemple(g, g.mems) }, "Ajouter les " + g.mems.length + (c.length > 1 ? " " + g.app : "")))))) : [el("p", { cls: "note" }, "Aucun exemple pour ce choix.")]));
  const z = $("exLigne"); z.hidden = !exLigne.length; z.replaceChildren(el("h2", {}, "Projets publiés"), ...lignesExemples(exLigne));
}
async function chargerExLigne() { if (!API_URL || chargerExLigne.fait) return; chargerExLigne.fait = true; try { exLigne = (await api("exemples")).exemples; rendreExemples(); } catch { chargerExLigne.fait = false; } }

/* ===== Fichiers ===== */
function dialogue(titre, corps, ok, f) { const d = $("dlg"), b = ok && el("button", { cls: "btn", onclick: async () => { b.disabled = true; try { const moi = b; if (await f() !== false && d.contains(moi)) d.close(); } finally { b.disabled = false; } } }, ok); d.replaceChildren(el("h2", {}, titre), ...corps, el("div", { cls: "pied" }, el("button", { cls: "btn g", onclick: () => d.close() }, ok ? "Annuler" : "Fermer"), b)); if (!d.open) d.showModal(); }
function remplacer(f, quoi) { if (!P.devices.length && !P.memoires.length) return f(); dialogue(quoi, [el("p", {}, "Le projet affiché sera remplacé. Enregistrez-le d'abord si vous voulez le garder.")], "Continuer", f); }
function poserProjet(p) { P = p; S = 0; sel = -1; hist.length = 0; $("bUndo").disabled = true; tout(); ecrire(); }
$("bNouveau").onclick = () => remplacer(() => { ligneEnLigne = null; bandeau(); poserProjet(projetVide()); }, "Nouveau projet");
for (const b of document.querySelectorAll(".importer")) b.onclick = () => $("fMem").click(); $("fMem").onchange = e => { ouvrir([...e.target.files]); e.target.value = ""; };
$("fOuvrir").onchange = e => { ouvrir([...e.target.files]); e.target.value = ""; };
async function ouvrir(fs) { const nv = []; let projet = null; for (const f of fs) { const t = await f.text(); if (/\.json$/i.test(f.name)) { try { projet = [f.name, normaliser(JSON.parse(t))]; } catch (e) { toast(e instanceof SyntaxError ? "Fichier projet illisible" : e.message); } continue; }
    try { nv.push(lireMem(t, f.name.replace(/\.(txt|bin)$/i, "").replace(/ ?\(\d+\)$/, "").trim())); } catch (e) { toast(e.message); } }
  if (projet) return remplacer(() => { ligneEnLigne = null; bandeau(); poserProjet(projet[1]); location.hash = "#memoires"; }, "Ouvrir " + projet[0]);
  if (!nv.length) return; memo(); let d = 0; for (const m of nv) { d += attribuer(m); P.memoires.push(m); } S = P.memoires.length - nv.length; sel = -1; tout(); sauver(); location.hash = "#memoires"; toast((nv.length > 1 ? nv.length + " mémoires ouvertes" : "« " + nv[0].nom + " » ouverte, " + APP[nv[0].app].nom) + (d ? `, ${d} appareil${d > 1 ? "s" : ""} reconnu${d > 1 ? "s" : ""} (à vérifier dans Setup)` : "")); }
let dn = 0; const aFich = e => e.dataTransfer && [...e.dataTransfer.types].includes("Files"); addEventListener("dragenter", e => { if (aFich(e)) { dn++; document.body.classList.add("depot"); } }); addEventListener("dragleave", e => { if (aFich(e) && --dn <= 0) { dn = 0; document.body.classList.remove("depot"); } }); addEventListener("dragover", e => aFich(e) && e.preventDefault()); addEventListener("drop", e => { if (!aFich(e)) return; e.preventDefault(); dn = 0; document.body.classList.remove("depot"); ouvrir([...e.dataTransfer.files]); });
addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !e.shiftKey && !$("dlg").open && !$("pCpt").contains(e.target)) { e.preventDefault(); annuler(); } });

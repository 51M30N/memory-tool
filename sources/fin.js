
/* ===== Démarrage ===== */
function tout() { $("nomProjet").value = P.nom; if (S >= P.memoires.length) S = 0; rendreDevs(); rendreFiltres(); rendreOnglets(); rendreTableau(); }
$("devType").append(...optionsType("BOITADMX")); $("bUndo").disabled = true;
(async () => { try { const r = await dbOp("kv", "readonly", o => o.get("projet")); if (r) { P = normaliser(r.P); S = r.S || 0; ligneEnLigne = r.ligneEnLigne && r.ligneEnLigne.chez ? r.ligneEnLigne : null; } } catch {} tout(); page(); })();

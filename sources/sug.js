const sug = { inp: null, o: [], i: -1, pick: null };
function ouvrirSug(inp, titre, o, pick) {
  const b = $("sug"); if (!o.length && !titre) return fermerSug();
  Object.assign(sug, { inp, o, i: -1, pick }); b.replaceChildren();
  if (titre) { const d = el("div", { cls: "t" }); titre.forEach(([on, n], i) => { if (i) d.append(" · "); d.append(on ? el("b", {}, n) : n); }); b.append(d); }
  o.forEach((x, i) => b.append(el("div", { cls: "o", role: "option", id: "o" + i, onpointerdown: e => { if (e.pointerType === "mouse") e.preventDefault(); }, onclick: () => choisir(i) }, el("code", {}, x.v), x.t && el("span", {}, x.t))));
  b.hidden = false; b.scrollTop = 0; inp.setAttribute("aria-expanded", "true"); placerSug();
}
function placerSug() { if ($("sug").hidden || !sug.inp) return; const r = sug.inp.getBoundingClientRect(), b = $("sug"), h = b.offsetHeight, haut = r.bottom + h > innerHeight && r.top > h;
  b.style.left = Math.max(6, Math.min(r.left, innerWidth - b.offsetWidth - 8)) + scrollX + "px"; b.style.top = (haut ? r.top - h - 3 : r.bottom + 3) + scrollY + "px"; }
function fermerSug() { $("sug").hidden = true; if (sug.inp) { sug.inp.setAttribute("aria-expanded", "false"); sug.inp.removeAttribute("aria-activedescendant"); } sug.inp = null; sug.o = []; sug.i = -1; }
function choisir(i) { const x = sug.o[i], f = sug.pick; fermerSug(); f(x); }
function toucheSug(e) {
  if ($("sug").hidden) return false;
  if (e.key === "Escape") { fermerSug(); e.stopPropagation(); return true; }
  if ((e.key === "ArrowDown" || e.key === "ArrowUp") && sug.o.length) { e.preventDefault(); sug.i = (sug.i + (e.key === "ArrowDown" ? 1 : sug.i < 0 ? 0 : -1) + sug.o.length) % sug.o.length;
    [...$("sug").querySelectorAll(".o")].forEach((n, i) => { n.setAttribute("aria-selected", i === sug.i); if (i === sug.i) n.scrollIntoView({ block: "nearest" }); }); sug.inp.setAttribute("aria-activedescendant", "o" + sug.i); return true; }
  if ((e.key === "Enter" || e.key === "Tab") && sug.i >= 0) { e.preventDefault(); choisir(sug.i); return true; }
  return false;
}
addEventListener("resize", () => { placerSug(); }); addEventListener("scroll", placerSug, true);

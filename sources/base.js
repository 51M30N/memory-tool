/* Adresse de l'application Apps Script (…/exec) pour le stockage en ligne. Vide = fonction désactivée. */
const API_URL = "https://script.google.com/macros/s/AKfycbwRWlFIkkqNqdq7QEhZbvoG9t8jqlZwEH_zEIulHbJagkACdAWRch0QOIWQxurYc4MsTQ/exec";
const $ = id => document.getElementById(id);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
function el(tag, attrs = {}, ...kids) {
  const e = document.createElement(tag);
  for (const k in attrs) { const v = attrs[k];
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (k === "cls") e.className = v;
    else if (k in e && k !== "list" && k !== "style") e[k] = v; else if (v !== false && v != null) e.setAttribute(k, v); }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c);
  return e;
}
let tt; function toast(m) { $("toast").textContent = m; $("toast").hidden = false; clearTimeout(tt); tt = setTimeout(() => $("toast").hidden = true, 3500); }


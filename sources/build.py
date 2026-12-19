# Assemble index.html (page autonome) à partir des sources
r=lambda f:open(f,encoding="utf8").read()
js="\n".join(r(f) for f in ["commandes.js","exemples.js","base.js","projet.js","db.js","fichier.js","sug.js","cop.js","ecran.js","comptes.js","fin.js"])
open("../index.html","w",encoding="utf8").write(f'''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mémoires BOITACLIK et FS8 — hardwareOSC</title>
<meta name="description" content="Écrire les mémoires de la BOITACLIK et de la FS8 : messages OSC proposés pour les appareils hardwareOSC, D::Light, QLab, Millumin et Eos.">
<style>
{r("style.css")}</style></head><body>
{r("corps.html").replace("<!--NOTICE-->", r("notice.html").rstrip())}<script>
{js}</script></body></html>
''')

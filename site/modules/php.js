/* =====================================================================
   Extension du module « PHP » (id php)
   Chargée par module.html (liste.json : ext:true) → window.EXT_MODULE
   - schemas.uml : diagramme de classes (ch. 9 à 12)
   - surTonPC    : onglet « Sur ton PC » du panneau latéral (installer PHP, hors chapitres, sans XP)
   Aucune XP ici.
   ===================================================================== */
(function(){
"use strict";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

function styles(){
  if(document.getElementById("php-styles")) return;
  const st = document.createElement("style"); st.id = "php-styles";
  st.textContent = `
.schema svg .uml-racine text{font-family:var(--m-font)}
.schema svg .uml-racine .cl rect.corps{fill:color-mix(in srgb,var(--m-fg) 6%,var(--m-bg));stroke:var(--m-fg);stroke-width:1.3}
.schema svg .uml-racine .cl rect.tete{fill:var(--m-ac)}
.schema svg .uml-racine .cl text{fill:var(--m-fg);font-size:13px}
.schema svg .uml-racine .cl text.nom{fill:var(--m-on-ac);font-weight:700;font-size:14px}
.schema svg .uml-racine .cl text.stereo{fill:var(--m-on-ac);font-size:11px;font-style:italic}
.schema svg .uml-racine .cl.abs text.nom{font-style:italic}
.schema svg .uml-racine .cl line{stroke:var(--m-fg);stroke-width:1}
.schema svg .uml-racine .ln{stroke:var(--m-fg);stroke-width:1.5;fill:none}
.schema svg .uml-racine .ln.pt{stroke-dasharray:6 4}
.schema svg .uml-racine .tete-vide{fill:color-mix(in srgb,var(--m-fg) 6%,var(--m-bg));stroke:var(--m-fg);stroke-width:1.5}
.schema svg .uml-racine .tete-pleine{fill:var(--m-fg);stroke:var(--m-fg);stroke-width:1.5}
.schema svg .uml-racine .card,.schema svg .uml-racine .lab{fill:var(--m-fg);font-size:12px}
.schema svg .uml-racine .lab{font-style:italic;opacity:.8}
.schema svg .uml-racine .note{fill:var(--m-fg);font-size:12px;opacity:.75}
.schema svg .uml-racine .hl rect.corps,.schema svg .uml-racine .hl.ln,.schema svg .uml-racine .hl .ln{stroke:var(--m-ac);stroke-width:3}
.schema svg .uml-racine .hl .tete-vide,.schema svg .uml-racine .hl .tete-pleine{stroke:var(--m-ac)}
.schema svg .uml-racine .dim{opacity:.28}`;
  document.head.appendChild(st);
}

/* ---- diagramme de classes ----
   vals = {vb?:"0 0 W H",
     classes:[{id, nom, x, y, w?, attrs?:["- m_solde : int"], meths?:["+ crediter(int $s) : void"], stereo?:"abstract"|"trait"|"interface"}],
     liens:[{de, a, type:"herite"|"compose"|"agrege"|"assoc"|"use", cards?:[près de « de », près de « a »], label?}],
     notes?:[{x, y, texte}]}
   herite : de = classe fille, a = classe mère (triangle vide côté mère)
   compose / agrege : de = le tout, a = la partie (losange plein / vide côté tout)
   use : trait utilisé par une classe (pointillés, triangle vide côté trait)
   Surlignage (Follow-along) : surligne / eteint = ids de classes ou de liens « de>a ». */
const LH = 17, TETE = 26;
function boite(c){
  const w = c.w || Math.max(120, 16 + 7.6 * Math.max(String(c.nom).length + (c.stereo ? 4 : 0), ...[...(c.attrs || []), ...(c.meths || [])].map(s => String(s).length)));
  const ha = (c.attrs || []).length, hm = (c.meths || []).length;
  const h = TETE + (c.stereo ? 12 : 0) + Math.max(ha, 1) * LH + 8 + (hm ? hm * LH + 8 : 0);
  return {x:c.x, y:c.y, w, h, cx:c.x + w / 2, cy:c.y + h / 2};
}
function bord(b, vx, vy){   /* point de sortie du rectangle b dans la direction (vx, vy) */
  const tx = vx ? (b.w / 2) / Math.abs(vx) : Infinity, ty = vy ? (b.h / 2) / Math.abs(vy) : Infinity, t = Math.min(tx, ty);
  return [b.cx + vx * t, b.cy + vy * t];
}
function uml(vals){
  const cls = vals.classes || [], B = {};
  cls.forEach(c => B[c.id] = boite(c));
  const notes = vals.notes || [];
  const W = Math.max(...cls.map(c => B[c.id].x + B[c.id].w), ...notes.map(n => n.x + 7.4 * Math.max(...String(n.texte).split("\n").map(t => t.length)))) + 20;
  const H = Math.max(...cls.map(c => B[c.id].y + B[c.id].h), ...notes.map(n => n.y + 16 * String(n.texte).split("\n").length)) + 20;
  return {vb: vals.vb || `0 0 ${Math.ceil(W)} ${Math.ceil(H)}`, svg(st){
    styles();
    const etat = id => (st.surligne || []).includes(id) ? " hl" : (st.eteint || []).includes(id) ? " dim" : "";
    const liens = (vals.liens || []).map(l => {
      const a = B[l.de], b = B[l.a]; if(!a || !b) return "";
      const dx = b.cx - a.cx, dy = b.cy - a.cy, n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n;
      const [x1, y1] = bord(a, ux, uy), [x2, y2] = bord(b, -ux, -uy);
      const px = -uy, py = ux;   /* perpendiculaire */
      let tete = "", xa = x1, ya = y1, xb = x2, yb = y2;
      if(l.type === "herite" || l.type === "use"){   /* triangle vide côté « a » */
        const s = 13; xb = x2 - ux * s; yb = y2 - uy * s;
        tete = `<path class="tete-vide" d="M${x2},${y2} L${xb + px * 8},${yb + py * 8} L${xb - px * 8},${yb - py * 8} Z"/>`;
      }
      if(l.type === "compose" || l.type === "agrege"){   /* losange côté « de » (le tout) */
        const s = 11; xa = x1 + ux * s * 2; ya = y1 + uy * s * 2;
        const mx = x1 + ux * s, my = y1 + uy * s;
        tete = `<path class="${l.type === "compose" ? "tete-pleine" : "tete-vide"}" d="M${x1},${y1} L${mx + px * 7},${my + py * 7} L${xa},${ya} L${mx - px * 7},${my - py * 7} Z"/>`;
      }
      const cards = (l.cards || []).map((c, k) => { if(!c) return "";
        const [bx, by] = k ? [x2, y2] : [x1, y1], sx = k ? -ux : ux, sy = k ? -uy : uy;
        return `<text class="card" x="${bx + sx * 26 + px * 16}" y="${by + sy * 26 + py * 16 + 4}" text-anchor="middle">${esc(c)}</text>`; }).join("");
      const lab = l.label ? `<text class="lab" x="${(x1 + x2) / 2 - px * 12}" y="${(y1 + y2) / 2 - py * 12 + 4}" text-anchor="middle">${esc(l.label)}</text>` : "";
      return `<g class="lien${etat(l.de + ">" + l.a)}"><line class="ln${l.type === "use" ? " pt" : ""}" x1="${xa}" y1="${ya}" x2="${xb}" y2="${yb}"/>${tete}${cards}${lab}</g>`;
    }).join("");
    const boites = cls.map(c => {
      const b = B[c.id]; let y = b.y + TETE + (c.stereo ? 12 : 0);
      let s = `<g class="cl${c.stereo === "abstract" ? " abs" : ""}${etat(c.id)}"><rect class="corps" x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="3"/><rect class="tete" x="${b.x}" y="${b.y}" width="${b.w}" height="${TETE + (c.stereo ? 12 : 0)}" rx="3"/>`;
      if(c.stereo) s += `<text class="stereo" x="${b.cx}" y="${b.y + 13}" text-anchor="middle">«${esc(c.stereo)}»</text>`;
      s += `<text class="nom" x="${b.cx}" y="${b.y + (c.stereo ? 31 : 18)}" text-anchor="middle">${esc(c.nom)}</text>`;
      (c.attrs || []).forEach((t, k) => s += `<text x="${b.x + 8}" y="${y + 14 + k * LH}">${esc(t)}</text>`);
      y += Math.max((c.attrs || []).length, 1) * LH + 8;
      if((c.meths || []).length){ s += `<line x1="${b.x}" y1="${y - 4}" x2="${b.x + b.w}" y2="${y - 4}"/>`; c.meths.forEach((t, k) => s += `<text x="${b.x + 8}" y="${y + 12 + k * LH}">${esc(t)}</text>`); }
      return s + `</g>`;
    }).join("");
    const notes = (vals.notes || []).map(n => String(n.texte).split("\n").map((t, k) => `<text class="note" x="${n.x}" y="${n.y + k * 16}">${esc(t)}</text>`).join("")).join("");
    return `<g class="uml-racine">${liens}${boites}${notes}</g>`;
  }};
}

const surTonPC = `### Installer PHP sur ton PC (Windows, comme en cours)
Rien de tout ça n'est nécessaire pour réviser ici : l'éditeur du site fait tourner un vrai PHP 8.5 dans ton navigateur. C'est pour les TP et le projet.

1. Télécharge le ZIP **VS17 x64 Non Thread Safe** sur php.net, rubrique **Downloads** (8.5.x).
2. Extrais-le sur le Bureau (clic droit → **Extraire tout**), **jamais dans un dossier OneDrive**. Tu obtiens un dossier du genre \`php-8.5.10-nts-Win32-vs17-x64\`.
3. Crée un dossier de travail \`exo_php\` sur le Bureau (sans espace).
4. Ajoute le dossier de PHP au **Path** : recherche Windows « path » → **Variables d'environnement** → double-clic sur **Path** → **Nouveau** → colle le chemin du dossier de PHP → OK partout. **Ne touche à aucune ligne existante.**
5. Clic droit sur le Bureau → **Ouvrir dans le terminal** → tape \`php -v\` : la version doit s'afficher.
6. Dans \`exo_php\`, crée \`index.php\`. Si Windows le nomme \`index.php.txt\`, affiche les extensions : **Options de l'explorateur de fichiers** → **Affichage** → décoche « Masquer les extensions des fichiers dont le type est connu ».
7. Clic droit dans \`exo_php\` → **Ouvrir dans le terminal** → \`php -S 127.0.0.1:8000\`, puis ouvre **http://localhost:8000** dans ton navigateur. Une page blanche = tout marche (ton \`index.php\` est vide).

> **Piège** : message « 'vcruntime140.dll' 14.YY is not compatible with this PHP build » ? Installe le **Microsoft Visual C++ Redistributable** le plus récent, en version **X64** (Windows 64 bits), puis relance le terminal.

> **Astuce** : le terminal qui lance \`php -S\` doit rester ouvert tant que tu testes ; \`Ctrl + C\` arrête le serveur. Après une modification du fichier, recharge simplement la page.

### Pour aller plus loin
- \`php.ini\` (dans le dossier de PHP) : activer des extensions comme \`pdo_mysql\`, régler la taille maximale des fichiers envoyés, la mémoire ou le temps d'exécution des scripts.
- La documentation de référence : php.net/docs.`;

window.EXT_MODULE = {schemas:{uml}, surTonPC};
})();

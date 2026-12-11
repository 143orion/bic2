/* Carte du module PHP dans le hub v2 (habillage propre au module, skill nouveau-module).
   « Tiroir à fiches » (validé le 11/12/2026, artefact « Proto – PHP (carte du hub) ») : le tableau
   associatif en objet. Fiches rangées bas au repos ; au survol, le tiroir s'entrouvre et la fiche
   du chiffre (clé "elo", "placement" ou "reussites") se lève et montre sa valeur.
   Contrat : voir modules/electronique/carte.js. */
(window.BIC2_CARTES = window.BIC2_CARTES || {})["php"] = {
  nom: "PHP",
  couleur: "#b8925a", surCouleur: "#1e1813",
  polices: "family=Courier+Prime:wght@400;700",
  css: `
.carte-php{background:#1e1813;color:#f3ead7;padding:0;font-family:'Courier Prime',ui-monospace,monospace}
.carte-php .fiches{position:absolute;left:0;right:0;bottom:46%;display:flex;justify-content:center;gap:10px;padding:0 26px}
.carte-php.petite .fiches{bottom:52%}
.carte-php .fi{position:relative;flex:1;max-width:120px;height:78px;background:#f3ead7;border-radius:4px 4px 0 0;transform:translateY(52px);transition:transform .6s cubic-bezier(.16,1,.3,1);box-shadow:0 -2px 6px rgba(0,0,0,.35)}
.carte-php.petite .fi{height:56px;transform:translateY(40px)}
.carte-php .fi .k{position:absolute;top:-14px;left:10px;padding:2px 9px;border-radius:4px 4px 0 0;background:#e6dbc3;color:#2b2b4a;font-size:12px}
.carte-php .fi .v{position:absolute;left:10px;top:12px;font:700 22px 'Courier Prime',monospace;color:#2b2b4a;opacity:0;transition:opacity .4s .15s}
.carte-php.petite .fi .v{font-size:17px;top:8px}
.carte-php .fi.cle .k{background:#9A9EF0;color:#10112a}
.carte-php .tiroir{position:absolute;left:0;right:0;bottom:0;height:46%;background:linear-gradient(180deg,#5a4130,#3d2c20);box-shadow:inset 0 2px 0 rgba(255,255,255,.12),0 -10px 24px rgba(0,0,0,.5);display:grid;place-items:center;transition:transform .6s cubic-bezier(.16,1,.3,1)}
.carte-php.petite .tiroir{height:52%}
.carte-php .porte{display:flex;flex-direction:column;align-items:center;gap:7px}
.carte-php .etq{padding:5px 22px;background:#f3ead7;color:#2b2b4a;font:700 28px/1 'Courier Prime',monospace;border:3px solid #b8925a;border-radius:3px;box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)}
.carte-php.petite .etq{font-size:21px;padding:3px 16px}
.carte-php .poignee{width:46px;height:9px;border-radius:5px;background:#b8925a;box-shadow:inset 0 -2px 0 rgba(0,0,0,.3)}
.carte-php.petite .poignee{display:none}
.carte-php:hover .tiroir,.carte-php:focus-visible .tiroir{transform:translateY(8px)}
.carte-php:hover .fi,.carte-php:focus-visible .fi{transform:translateY(22px)}
.carte-php:hover .fi.cle,.carte-php:focus-visible .fi.cle{transform:translateY(-4px)}
.carte-php:hover .fi.cle .v,.carte-php:focus-visible .fi.cle .v{opacity:1}
.carte-php .st{position:absolute;left:20px;top:16px;font-size:13px;color:#cdbfa3}
.carte-php.petite .st{top:auto;bottom:10px;left:16px;z-index:1}
.carte-php .st b{font-size:20px;color:#f3ead7;margin-right:6px}
.carte-php.petite .st b{font-size:17px}`,
  html: d => `<div class="st"><b>${d.chiffre.v}</b>${d.chiffre.u}</div><div class="fiches" aria-hidden="true"><div class="fi"><span class="k">"nom"</span></div><div class="fi cle"><span class="k">"${d.chiffre.cle}"</span><span class="v">${d.chiffre.v}</span></div><div class="fi"><span class="k">"exos"</span></div></div><div class="tiroir"><div class="porte"><div class="etq">PHP</div><div class="poignee"></div></div></div>`
};

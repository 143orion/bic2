/* Carte du module Maths analyse dans le hub v2 (habillage propre au module, skill nouveau-module).
   Tableau vert à la craie, Fraunces italique ; la grande intégrale bascule au survol.
   Contrat : voir modules/electronique/carte.js. */
(window.BIC2_CARTES = window.BIC2_CARTES || {})["maths-analyse"] = {
  nom: "Maths analyse",
  couleur: "#f2d16b", surCouleur: "#1f2a24",
  polices: "family=Fraunces:ital,opsz,wght@1,9..144,500",
  css: `
.carte-maths-analyse{background:#1f2a24;color:#f3eedd;padding:20px 24px;font-family:Inter,system-ui,sans-serif}
.carte-maths-analyse .sig{position:absolute;right:22px;bottom:-34px;font:italic 500 190px/1 'Fraunces',Georgia,serif;color:rgba(242,209,107,.2);transition:transform .6s cubic-bezier(.16,1,.3,1);pointer-events:none}
.carte-maths-analyse.petite .sig{font-size:130px;bottom:-26px}
.carte-maths-analyse:hover .sig,.carte-maths-analyse:focus-visible .sig{transform:rotate(-6deg) translateY(-6px)}
.carte-maths-analyse .nm{font:italic 500 30px/1.1 'Fraunces',Georgia,serif;color:#f2d16b}
.carte-maths-analyse.petite .nm{font-size:24px}
.carte-maths-analyse .fx{font:italic 16px 'Fraunces',Georgia,serif;color:#cfd8c9;margin-top:6px}
.carte-maths-analyse .st{position:absolute;left:24px;bottom:20px;font-size:13px;color:#b6c2b0}
.carte-maths-analyse.petite .st{bottom:14px}
.carte-maths-analyse .st b{font:italic 500 26px 'Fraunces',Georgia,serif;color:#f3eedd;margin-right:6px}
.carte-maths-analyse.petite .st b{font-size:21px}`,
  html: d => `<span class="sig" aria-hidden="true">∫</span><div class="nm">Maths analyse</div><div class="fx">f(x) = e<sup>−x</sup> sin x</div><div class="st"><b>${d.chiffre.v}</b>${d.chiffre.u}</div>`
};

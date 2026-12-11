/* Carte du module Électronique dans le hub v2 (habillage propre au module, skill nouveau-module).
   Oscilloscope ambre, Martian Mono ; la sinusoïde défile au survol.
   Contrat : window.BIC2_CARTES[id] = {nom, couleur, surCouleur, polices, css, html(d)}
   d = {taille: "grande"|"petite", chiffre: {v, u}} ; le hub pose le cadre et la pastille J-n. */
(window.BIC2_CARTES = window.BIC2_CARTES || {})["electronique"] = {
  nom: "Électronique",
  couleur: "#e3a13b", surCouleur: "#17130d",
  polices: "family=Martian+Mono:wght@400;600",
  css: `
.carte-electronique{background:#17130d;color:#f4e3c3;font-family:'Martian Mono',ui-monospace,monospace}
.carte-electronique .nm{font-size:19px;font-weight:600;letter-spacing:-.02em}
.carte-electronique .tr{position:absolute;left:0;right:0;top:84px;width:100%;height:64px}
.carte-electronique.petite .tr{top:50px;height:46px}
.carte-electronique .tr path{fill:none;stroke:#e3a13b;stroke-width:2}
.carte-electronique .tr line{stroke:rgba(227,161,59,.14)}
.carte-electronique:hover .tr path,.carte-electronique:focus-visible .tr path{animation:carte-el-onde 1.6s linear infinite}
@keyframes carte-el-onde{to{transform:translateX(-110px)}}
.carte-electronique .st{position:absolute;left:24px;bottom:20px;font-size:12px;color:#c8ad7f}
.carte-electronique.petite .st{bottom:14px}
.carte-electronique .st b{font-size:24px;color:#ffcf7a;font-weight:600;margin-right:6px}
.carte-electronique.petite .st b{font-size:19px}
@media (max-width:600px){.carte-electronique .tr{top:58px;height:52px}.carte-electronique.petite .tr{top:46px;height:40px}}
@media (prefers-reduced-motion:reduce){.carte-electronique .tr path{animation:none!important}}`,
  html: d => `<div class="nm">Électronique</div><svg class="tr" viewBox="0 0 300 64" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="32" x2="300" y2="32"/><line x1="75" y1="0" x2="75" y2="64"/><line x1="150" y1="0" x2="150" y2="64"/><line x1="225" y1="0" x2="225" y2="64"/><path d="M-110 32 C -92 6,-73 6,-55 32 S -18 58,0 32 S 37 6,55 32 S 92 58,110 32 S 147 6,165 32 S 202 58,220 32 S 257 6,275 32 S 312 58,330 32 S 367 6,385 32"/></svg><div class="st"><b>${d.chiffre.v}</b>${d.chiffre.u}</div>`
};

/* =====================================================================
   BIC2.exe v2 — next/ext/rep/expr.js : réponse `expr` (extension partagée)
   FORMAT-V2 § 5 : { attendu, var?, vars?, primitive?, constante?, forme?, liste?, parmi?, domaine?, exemple? }
   Branché sur site/expr.js (window.EXPR, inchangé) : analyse, aperçu LaTeX, comparaison par valeur.
   ===================================================================== */
(() => {
"use strict";
const P = window.BIC2_PIECES, {esc, tex} = P, {R} = P.rep;
const pret = window.EXPR ? Promise.resolve() : P.chargerScript(P.racine + "../expr.js" + P.version);
const SYMB = [["i", "i"], ["π", "π"], ["√", "√("], ["e^", "e^("], ["^", "^"], ["( )", "("], ["/", "/"], ["| |", "|"], ["ln", "ln("], ["sin", "sin("], ["cos", "cos("], ["arctan", "arctan("], ["+ C", " + C"]];
/* barre de symboles + aperçu de ce qui est compris (partagé avec `bool`) */
function brancherSaisie(el, apercu){
  const inp = el.querySelector(".rep-entree"), rendu = el.querySelector(".ex-rendu"); let t = 0;
  const maj = () => { clearTimeout(t); t = setTimeout(async () => {
    const s = inp.value.trim(); if(!s){ rendu.innerHTML = ""; return; }
    await P.chargerKatex(); const r = apercu(s);
    rendu.innerHTML = r.err ? `<span class="ex-err">${esc(r.err)}</span>` : tex(r.tex);
  }, 120); };
  inp.addEventListener("input", maj);
  el.querySelector(".ex-symb").addEventListener("click", e => {
    const b = e.target.closest("button[data-ins]"); if(!b || inp.readOnly) return;
    const ins = b.dataset.ins, a = inp.selectionStart == null ? inp.value.length : inp.selectionStart, z = inp.selectionEnd == null ? a : inp.selectionEnd;
    const fermer = ins.endsWith("(") ? ")" : ins === "|" ? "|" : "";
    inp.setRangeText(ins + inp.value.slice(a, z) + fermer, a, z, "end");
    const pos = a + ins.length + (z - a); inp.setSelectionRange(pos, pos); inp.focus(); maj();
  });
  return {lire: () => inp.value, vide: v => !String(v).trim(), focus: () => { if(!P.rep.petitEcran()) inp.focus(); }};
}
const saisie = (symb, ph) => `<div class="ex-symb" role="toolbar" aria-label="Symboles">${symb.map(([t, ins]) => `<button type="button" tabindex="-1" data-ins="${esc(ins)}">${esc(t)}</button>`).join("")}</div>
  <div class="champ rep-champ"><input class="rep-entree" ${P.rep.attrsSaisie} placeholder="${esc(ph)}" aria-label="Ta réponse"></div><div class="ex-apercu" aria-live="polite"><small>aperçu</small><span class="ex-rendu"></span></div>`;
P.rep.saisieSymboles = {html: saisie, brancher: brancherSaisie};
P.rep.types.expr = {
  cle: "attendu",
  html: rep => saisie(SYMB, rep.exemple ? "ex. " + rep.exemple : "ta réponse"),
  brancher: el => brancherSaisie(el, s => window.EXPR ? window.EXPR.apercu(s) : {tex: ""}),
  async verifier(rep, val){
    await pret;
    if(!window.EXPR) return R(0, "Le correcteur d'expressions n'a pas pu se charger : recharge la page.");
    const r = window.EXPR.verifier(rep, val);
    return R(r.ok ? 1 : 0, r.msg ? r.msg.replace(/\$([^$]+)\$/g, (m, t) => tex(t)) : "");
  },
  solution(rep){ const r = window.EXPR ? window.EXPR.apercu(rep.attendu) : {}; return r.tex ? `<p>${tex(r.tex + (rep.constante ? " + C" : ""))}</p>` : `<p><code>${esc(rep.attendu)}</code></p>`; }
};
})();

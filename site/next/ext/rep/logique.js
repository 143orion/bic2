/* =====================================================================
   BIC2.exe v2 — next/ext/rep/logique.js : réponses `bool`, `karnaugh`, `table`, `ensemble`
   FORMAT-V2 § 5 (modes de Maths logique, options inchangées). Branché sur site/bool.js
   (window.BOOL, inchangé). Crédit partiel sur les grilles : part des cases justes.
   ===================================================================== */
(() => {
"use strict";
const P = window.BIC2_PIECES, {esc, tex} = P, {R} = P.rep;
const pret = window.BOOL ? Promise.resolve() : P.chargerScript(P.racine + "../bool.js" + P.version);
const ensureExpr = () => P.rep.saisieSymboles ? Promise.resolve() : P.rep.charger("expr");
const SYMB = [["‾ (non)", "'"], ["+", "+"], ["·", "."], ["( )", "("], ["¬", "¬"]], SYMB2 = [["⇒", " => "], ["⇔", " <=> "], ["⊕", " xor "]];
const vars = v => v.vars || [...window.BOOL.vars(window.BOOL.lire(v.attendu))].sort();
const lignesTable = n => [...Array(1 << n).keys()].map(k => (1 << n) - 1 - k);   // 1…1 d'abord, comme au cours
function attendu(v){
  const B = window.BOOL;
  if(v.type === "karnaugh") return B.table(B.lire(v.attendu), vars(v));
  const vs = v.vars, n = vs.length;
  return lignesTable(n).map(m => { const val = {}; vs.forEach((x, k) => val[x] = (m >> (n - 1 - k)) & 1); return v.cols.map(c => B.ev(B.lire(c.e), val)); });
}
function grille(v, vals, o = {}){
  const B = window.BOOL, faux = o.faux || [];
  const c = (k, x) => o.fige ? `<span class="lg-c${faux.includes(k) ? " faux" : ""}">${x == null ? "?" : x}</span>` : `<button type="button" class="lg-c${faux.includes(k) ? " faux" : ""}" data-k="${k}" aria-label="case ${k}">${x == null ? "?" : x}</button>`;
  if(v.type === "karnaugh"){
    const vs = vars(v), g = B.grille(vs);
    return `<div class="lg-wrap"><table class="lg-k"><tr><th></th>${g.cols.map(x => `<th>${tex(B.lab(x))}</th>`).join("")}</tr>${g.lignes.map((l, li) => `<tr><th>${tex(B.lab(l))}</th>${g.cols.map((x, ci) => { const m = B.caseIdx(vs, li, ci); return `<td>${c(m, vals[m])}</td>`; }).join("")}</tr>`).join("")}</table></div>`;
  }
  const vs = v.vars, n = vs.length;
  return `<div class="lg-wrap"><table class="lg-t"><tr>${vs.map(x => `<th>${tex(x)}</th>`).join("")}${v.cols.map(x => `<th>${tex(x.tex)}</th>`).join("")}</tr>${lignesTable(n).map((m, i) => `<tr>${vs.map((x, k) => `<td>${(m >> (n - 1 - k)) & 1}</td>`).join("")}${v.cols.map((x, j) => `<td>${c(i + "-" + j, vals[i][j])}</td>`).join("")}</tr>`).join("")}</table></div>`;
}
const grilleType = {
  cle: "attendu",
  html: rep => `<div class="lg-grille"><p class="petit">chargement…</p></div><small class="aide">Clique une case pour la changer${rep.type === "table" ? " (? → 1 → 0)" : " (0 ↔ 1)"}, puis valide.</small>`,
  brancher(el, rep, o){
    const zone = el.querySelector(".lg-grille"); let vals = null, faux = [];
    const peindre = () => { zone.innerHTML = grille(rep, vals, {faux}); };
    pret.then(() => { vals = rep.type === "karnaugh" ? Array(1 << vars(rep).length).fill(0) : lignesTable(rep.vars.length).map(() => rep.cols.map(() => null)); peindre(); });
    zone.addEventListener("click", e => {
      const b = e.target.closest("[data-k]"); if(!b || el.dataset.fige || !vals) return;
      const k = b.dataset.k;
      if(rep.type === "karnaugh") vals[+k] ^= 1; else { const [i, j] = k.split("-").map(Number), x = vals[i][j]; vals[i][j] = x == null ? 1 : x === 1 ? 0 : null; }
      faux = []; peindre();
    });
    o._marquer = () => { if(o._faux){ faux = o._faux; peindre(); } };
    return {lire: () => vals && JSON.parse(JSON.stringify(vals)), vide: () => !vals, focus(){}};
  },
  async verifier(rep, val, o){
    await pret; const att = attendu(Object.assign({}, rep, {attendu: rep.attendu}));
    if(rep.type === "karnaugh"){
      const f = att.map((x, m) => (val[m] | 0) !== x ? m : -1).filter(m => m >= 0);
      if(!o.sonde) o._faux = f;
      return R(1 - f.length / att.length, f.length ? `${f.length} case${f.length > 1 ? "s" : ""} fausse${f.length > 1 ? "s" : ""} (entourée${f.length > 1 ? "s" : ""}).` : "");
    }
    if(val.some(r => r.includes(null))) return R(0, "Il reste des cases à remplir.");
    const f = []; let n = 0; att.forEach((r, i) => r.forEach((x, j) => { n++; if(val[i][j] !== x) f.push(i + "-" + j); }));
    if(!o.sonde) o._faux = f;
    return R(1 - f.length / n, f.length ? `${f.length} case${f.length > 1 ? "s" : ""} fausse${f.length > 1 ? "s" : ""} (entourée${f.length > 1 ? "s" : ""}).` : "");
  },
  solution: rep => window.BOOL ? grille(rep, attendu(rep), {fige: true}) : ""
};
P.rep.types.karnaugh = grilleType;
P.rep.types.table = grilleType;
P.rep.types.bool = {
  cle: "attendu",
  html: rep => `<div class="bool-saisie"><p class="petit">chargement…</p></div>`,
  brancher(el, rep){
    const box = el.querySelector(".bool-saisie"); let h = null;
    const symb = /=>|<=>|xor|⇒|⇔|⊕/i.test(String(rep.attendu || "")) || rep.logique ? SYMB.concat(SYMB2) : SYMB;
    Promise.all([pret, ensureExpr()]).then(() => { box.innerHTML = P.rep.saisieSymboles.html(symb, rep.exemple ? "ex. " + rep.exemple : "ex. a + b'c");
      h = P.rep.saisieSymboles.brancher(box, s => { try{ return {tex: window.BOOL.latex(window.BOOL.lire(s))}; }catch(e){ return {err: e.message}; } }); });
    return {lire: () => h ? h.lire() : "", vide: v => !String(v).trim(), focus: () => h && h.focus()};
  },
  async verifier(rep, val){ await pret; const r = window.BOOL.verifier(val, rep); return R(r.ok ? 1 : 0, r.msg || ""); },
  solution: rep => { try{ return `<p>${tex(window.BOOL.latex(window.BOOL.lire(rep.attendu)))}</p>${rep.kmap && window.BOOL.schemaKarnaugh ? P.SV.rendre(window.BOOL.schemaKarnaugh({vars: rep.kmap, e: rep.attendu, boucles: "auto"})) : ""}`; }catch(_){ return `<p><code>${esc(rep.attendu)}</code></p>`; } }
};
P.rep.types.ensemble = {
  cle: "attendu",
  html: (rep, o) => P.rep.champTexte(rep, o, rep.exemple || "ex. {1, 3, 5} (ou ∅)"),
  brancher: el => { const i = el.querySelector(".rep-entree"); return {lire: () => i.value, vide: v => !String(v).trim(), focus: () => { if(!P.rep.petitEcran()) i.focus(); }}; },
  async verifier(rep, val){ await pret; const r = window.BOOL.verifEnsemble(val, rep); return R(r.ok ? 1 : 0, r.msg || ""); },
  solution: rep => `<p><code>${esc(rep.attendu)}</code></p>`
};
})();

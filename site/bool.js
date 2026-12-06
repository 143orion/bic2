/* bool.js — expressions booléennes et logiques (module maths-logique, utilisable par tout module).
   Écriture acceptée : variables d'une lettre (a…z, A…Z), 0 1 ;
   ET : juxtaposition, . * ∧ & ; OU : + ∨ | ; OU exclusif : ⊕ xor oux ;
   NON : a' , a̅ (barre combinante), !a ~a ¬a /a , !(…) ou (…)' ;
   ⇒ : => ⇒ ⟹ ; ⇔ : <=> ⇔ ⟺ . Priorité : NON > ET > ⊕ > OU > ⇒ > ⇔ (comme au cours). */
(function(G){
"use strict";
const ET = /^(\.|\*|∧|&|·|×)/, OU = /^(\+|∨|\|)/, XOR = /^(⊕|xor\b|oux\b)/i,
  IMP = /^(=>|⇒|⟹|->|→)/, EQV = /^(<=>|⇔|⟺|<->|↔)/, NON = /^(!|~|¬|\/)/;

function lire(src){
  let s = String(src || "").replace(/\b(xor|oux)\b/gi, "⊕").replace(/\s+/g, "");
  if(!s) throw new Error("Expression vide");
  let i = 0;
  const reste = () => s.slice(i), voit = re => re.exec(reste()), mange = re => { const m = re.exec(reste()); if(m){ i += m[0].length; return true; } return false; };
  const err = msg => { throw new Error(msg + (i < s.length ? ` (vers « ${s.slice(i, i + 6)} »)` : "")); };
  function eqv(){ let g = imp(); while(mange(EQV)) g = {t:"eqv", g, d:imp()}; return g; }
  function imp(){ const g = ou(); if(mange(IMP)) return {t:"imp", g, d:imp()}; return g; }
  function ou(){ let g = xor(); while(mange(OU)) g = {t:"ou", g, d:xor()}; return g; }
  function xor(){ let g = et(); while(mange(XOR)) g = {t:"xor", g, d:et()}; return g; }
  function et(){
    let g = una();
    for(;;){
      if(mange(ET)){ g = {t:"et", g, d:una()}; continue; }
      if(i < s.length && /^[a-zA-Z01(⊤⊥!~¬\/]/.test(reste()) && !voit(XOR)){ g = {t:"et", g, d:una()}; continue; }
      return g;
    }
  }
  function una(){ if(mange(NON)) return {t:"non", e:una()}; return post(atome()); }
  function post(e){ while(mange(/^('|’|̅|‾)/)) e = {t:"non", e}; return e; }
  function atome(){
    const c = s[i];
    if(c === "("){ i++; const e = eqv(); if(!mange(/^\)/)) err("Parenthèse non fermée"); return e; }
    if(c === "0" || c === "⊥"){ i++; return {t:"cst", v:0}; }
    if(c === "1" || c === "⊤"){ i++; return {t:"cst", v:1}; }
    if(c && /[a-zA-Z]/.test(c)){ i++; return {t:"var", n:c}; }
    err(c ? `Caractère inattendu « ${c} »` : "Expression incomplète");
  }
  const e = eqv();
  if(i < s.length) err(s[i] === ")" ? "Parenthèse fermante en trop" : "Expression mal formée");
  return e;
}
function vars(e, acc){ acc = acc || new Set(); if(e.t === "var") acc.add(e.n); for(const k of ["g","d","e"]) if(e[k]) vars(e[k], acc); return acc; }
function ev(e, v){
  switch(e.t){
    case "cst": return e.v; case "var": return v[e.n] ? 1 : 0; case "non": return 1 - ev(e.e, v);
    case "et": return ev(e.g, v) & ev(e.d, v); case "ou": return ev(e.g, v) | ev(e.d, v);
    case "xor": return ev(e.g, v) ^ ev(e.d, v); case "imp": return (1 - ev(e.g, v)) | ev(e.d, v);
    case "eqv": return ev(e.g, v) === ev(e.d, v) ? 1 : 0;
  }
}
function elementaire(e){ return e.t === "var" || e.t === "cst" || (e.t === "non" && e.e.t === "var") || ((e.t === "et" || e.t === "ou") && elementaire(e.g) && elementaire(e.d)); }
function litteraux(e){ if(e.t === "var") return 1; let n = 0; for(const k of ["g","d","e"]) if(e[k]) n += litteraux(e[k]); return n; }
/* table de vérité sur la liste ordonnée de variables `vs` : bit k de l'index = valeur de vs[k] (vs[0] = poids fort) */
function table(e, vs){
  const n = vs.length, out = [];
  for(let m = 0; m < 1 << n; m++){ const v = {}; vs.forEach((x, k) => v[x] = (m >> (n - 1 - k)) & 1); out.push(ev(e, v)); }
  return out;
}
function unionVars(a, b, extra){ return [...new Set([...vars(a), ...vars(b), ...(extra || [])])].sort(); }
/* verif = {mode:"bool", attendu, simplifie?:true, vars?:[…]} → {ok, msg} */
function verifier(rep, verif){
  let r, a;
  try { a = lire(verif.attendu); } catch(e){ return {ok:false, msg:"Banque : attendu illisible (" + e.message + ")"}; }
  try { r = lire(rep); } catch(e){ return {ok:false, msg:e.message}; }
  const vs = unionVars(a, r, verif.vars), ta = table(a, vs), tr = table(r, vs);
  const diff = ta.findIndex((x, k) => x !== tr[k]);
  if(diff >= 0){
    const v = vs.map((x, k) => `${x} = ${(diff >> (vs.length - 1 - k)) & 1}`).join(", ");
    return {ok:false, msg:`Pas équivalente : pour ${v}, ta réponse vaut ${tr[diff]} au lieu de ${ta[diff]}.`};
  }
  if(verif.elementaire && !elementaire(r))
    return {ok:false, msg:"Équivalente, mais écris-la avec seulement ET, OU et des barres sur une seule lettre (pas de barre longue, pas de ⇒ ni ⇔)."};
  if(verif.simplifie && litteraux(r) > litteraux(a))
    return {ok:false, simplifiable:true, msg:`Équivalente, mais pas assez simplifiée : ${litteraux(r)} lettres, on peut descendre à ${litteraux(a)}.`};
  return {ok:true};
}
/* LaTeX (KaTeX) */
const PRIO = {eqv:1, imp:2, ou:3, xor:4, et:5, non:6, var:7, cst:7};
function latex(e, p){
  p = p || 0; let s;
  switch(e.t){
    case "cst": s = String(e.v); break; case "var": s = e.n; break;
    case "non": s = e.e.t === "var" || e.e.t === "cst" ? `\\bar{${latex(e.e, 0)}}` : `\\overline{${latex(e.e, 0)}}`; break;   /* barre courte sur une lettre : \\overline{a}\\overline{c} se fondrait en une seule barre */
    case "et": s = latex(e.g, 5) + (e.d.t === "var" || e.d.t === "non" ? "" : "\\cdot ") + latex(e.d, 5.5); if(e.g.t === "cst" || e.d.t === "cst") s = latex(e.g, 5) + "\\cdot " + latex(e.d, 5.5); break;
    case "ou": s = latex(e.g, 3) + " + " + latex(e.d, 3.5); break;
    case "xor": s = latex(e.g, 4) + " \\oplus " + latex(e.d, 4.5); break;
    case "imp": s = latex(e.g, 2.5) + " \\Rightarrow " + latex(e.d, 2); break;
    case "eqv": s = latex(e.g, 1) + " \\Leftrightarrow " + latex(e.d, 1.5); break;
  }
  return PRIO[e.t] < p ? `(${s})` : s;
}
/* ---- Karnaugh : ordre du cours (colonnes bc, bc̄, b̄c̄, b̄c ; lignes a, ā), 4 variables : lignes ab, ab̄, āb̄, āb ---- */
const GRAY = [[1,1],[1,0],[0,0],[0,1]];
function grille(vs){
  const n = vs.length;
  if(n === 2) return {lignes:[[1],[0]].map(b => ({b, v:[vs[0]]})), cols:[[1],[0]].map(b => ({b, v:[vs[1]]}))};
  if(n === 3) return {lignes:[[1],[0]].map(b => ({b, v:[vs[0]]})), cols:GRAY.map(b => ({b, v:[vs[1], vs[2]]}))};
  if(n === 4) return {lignes:GRAY.map(b => ({b, v:[vs[0], vs[1]]})), cols:GRAY.map(b => ({b, v:[vs[2], vs[3]]}))};
  throw new Error("Karnaugh : 2 à 4 variables");
}
const lab = h => h.v.map((x, k) => h.b[k] ? x : `\\bar{${x}}`).join("");
/* index de minterme (même ordre que table()) d'une case */
function caseIdx(vs, li, co){ const g = grille(vs), bits = g.lignes[li].b.concat(g.cols[co].b); return bits.reduce((m, b) => m * 2 + b, 0); }
/* somme de produits minimale (tous les impliquants premiers, couverture minimale par force brute) */
function minimal(tab, vs){
  const n = vs.length, uns = tab.map((x, k) => x ? k : -1).filter(k => k >= 0);
  if(!uns.length) return {expr:"0", termes:[]};
  if(uns.length === tab.length) return {expr:"1", termes:[{cubes:[...uns], txt:"1"}]};
  const cubes = [];
  for(let c = 0; c < 3 ** n; c++){
    const d = []; let x = c; for(let k = 0; k < n; k++){ d.unshift(x % 3); x = Math.floor(x / 3); }
    const cov = [...Array(tab.length).keys()].filter(m => d.every((dk, k) => dk === 2 || ((m >> (n - 1 - k)) & 1) === dk));
    if(cov.every(m => tab[m])) cubes.push({d, cov, lit:d.filter(z => z !== 2).length});
  }
  const premiers = cubes.filter(c => !cubes.some(o => o !== c && o.cov.length > c.cov.length && c.cov.every(m => o.cov.includes(m))));
  let best = null;
  const P = premiers.length;
  for(let s = 1; s < 1 << P; s++){
    const sel = premiers.filter((_, k) => s >> k & 1);
    if(best && sel.length > best.length) continue;
    if(!uns.every(m => sel.some(c => c.cov.includes(m)))) continue;
    const cost = sel.length * 100 + sel.reduce((a, c) => a + c.lit, 0);
    if(!best || cost < best.cost){ best = sel; best.cost = cost; }
  }
  const txt = c => c.d.map((z, k) => z === 2 ? "" : z ? vs[k] : vs[k] + "'").join("") || "1";
  const tex = c => c.d.map((z, k) => z === 2 ? "" : z ? vs[k] : `\\bar{${vs[k]}}`).join("") || "1";
  return {expr:best.map(txt).join(" + "), tex:best.map(tex).join(" + "), termes:best.map(c => ({cubes:c.cov, txt:txt(c), tex:tex(c)}))};
}
/* ---- ensembles écrits en extension : « {1, 3, 5} », « 1 ; 3 ; 5 », « {(0,2), (1,4)} », « ∅ » (ordre et doublons ignorés) ---- */
function ensemble(src){
  let s = String(src || "").trim().replace(/\s+/g, "").replace(/[−–]/g, "-");
  if(/^(∅|\{\}|vide|ensemblevide|Ø)$/i.test(s)) return [];
  if(s.startsWith("{") && s.endsWith("}")) s = s.slice(1, -1);
  if(/[{}]/.test(s)) throw new Error("Accolades mal placées");
  const out = []; let prof = 0, cur = "";
  for(const c of s){
    if(c === "(" || c === "[") prof++;
    if(c === ")" || c === "]") prof--;
    if(prof < 0) throw new Error("Parenthèse fermante en trop");
    if((c === "," || c === ";") && prof === 0){ out.push(cur); cur = ""; } else cur += c;
  }
  if(prof) throw new Error("Parenthèse non fermée");
  out.push(cur);
  if(out.some(x => !x)) throw new Error("Élément vide : sépare les éléments par des virgules");
  return [...new Set(out.map(x => x.replace(/^\[/, "(").replace(/\]$/, ")").replace(/;/g, ",")))];
}
/* verif = {mode:"ensemble", attendu:"{1, 3, 5}"} */
function verifEnsemble(rep, verif){
  let r, a;
  try { a = ensemble(verif.attendu); } catch(e){ return {ok:false, msg:"Banque : attendu illisible (" + e.message + ")"}; }
  try { r = ensemble(rep); } catch(e){ return {ok:false, msg:e.message}; }
  const manque = a.filter(x => !r.includes(x)).length, trop = r.filter(x => !a.includes(x)).length;
  if(!manque && !trop) return {ok:true};
  return {ok:false, msg:[manque ? `il manque ${manque} élément${manque > 1 ? "s" : ""}` : "", trop ? `${trop} élément${trop > 1 ? "s" : ""} en trop` : ""].filter(Boolean).join(", ").replace(/^./, c => c.toUpperCase()) + "."};
}
G.BOOL = {lire, vars, ev, table, litteraux, verifier, latex, grille, lab, caseIdx, minimal, ensemble, verifEnsemble};
if(typeof module !== "undefined") module.exports = G.BOOL;
})(typeof window !== "undefined" ? window : globalThis);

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
/* ---- tableau de Karnaugh dessiné en SVG (schémas du cours, Follow-along, corrections) ----
   v = {vars:"abc" | ["a","b","c"], e?:"<expression>" | cases?:"01101100" (ordre de table()), vide?:true,
        boucles?:"auto" | ["b", "a!c", …] (une boucle par terme), termes?:["ab", …] (cases à colorer quand t1, t2… sont surlignés),
        legende?:false}
   États (écrans, étapes) : surligne:["b1","t2"] → boucle n°1 / cases du terme n°2 mises en avant, les autres boucles estompées. */
const KCOUL = ["#FF5C8A", "#5CC8FF", "#F5C542", "#4ade80", "#c084fc", "#fb923c"];
let kNum = 0;
function schemaKarnaugh(v){
  const vs = typeof v.vars === "string" ? v.vars.split("") : v.vars, n = vs.length, g = grille(vs);
  const nb = 1 << n;
  const vals = v.vide ? Array(nb).fill(null) : v.cases ? String(v.cases).replace(/[^01]/g, "").split("").map(Number) : v.e ? table(lire(v.e), vs) : Array(nb).fill(0);
  const cube = t => { const tt = t === "1" ? Array(nb).fill(1) : table(lire(t), vs); return [...Array(nb).keys()].filter(m => tt[m]); };
  let boucles = [];
  if(v.boucles === "auto"){ const mn = minimal(vals.map(x => x ? 1 : 0), vs); boucles = mn.termes.map(t => ({cases:t.cubes, nom:t.txt.replace(/\s/g, "")})); }
  else if(Array.isArray(v.boucles)) boucles = v.boucles.map(t => ({cases:cube(t), nom:t}));
  const termes = (v.termes || []).map(t => ({cases:cube(t), nom:t}));
  const W = 58, H = 44, X0 = 64, Y0 = 36, NL = g.lignes.length, NC = g.cols.length, GW = NC * W, GH = NL * H;
  const pos = m => { for(let li = 0; li < NL; li++) for(let ci = 0; ci < NC; ci++) if(caseIdx(vs, li, ci) === m) return [li, ci]; };
  /* étiquette « b̄c » : une lettre par tspan, barre dessinée au-dessus */
  const etiq = (h, cx, cy) => { const L = h.v.map((x, k) => [x, !h.b[k]]), w = 10.5, x0 = cx - (L.length * w) / 2 + w / 2;
    return L.map(([x, barre], k) => `<text x="${x0 + k * w}" y="${cy}" text-anchor="middle" style="font:italic 17px 'Times New Roman',serif;fill:var(--m-fg,#ddd)">${x}</text>` + (barre ? `<line x1="${x0 + k * w - 4.5}" y1="${cy - 15}" x2="${x0 + k * w + 4.5}" y2="${cy - 15}" style="stroke:var(--m-fg,#ddd);stroke-width:1.3"/>` : "")).join(""); };
  const nomTex = t => { const out = []; let i = 0, s = t.replace(/\s/g, "");   /* « a!c » ou « ac' » → [[a,false],[c,true]] */
    while(i < s.length){ let barre = false; if(s[i] === "!"){ barre = true; i++; } const x = s[i++]; if(s[i] === "'"){ barre = true; i++; } if(x && /[a-zA-Z01]/.test(x)) out.push([x, barre]); }
    return out; };
  const etiqTerme = (t, x, y) => nomTex(t).map(([c, barre], k) => `<text x="${x + k * 10.5}" y="${y}" style="font:italic 16px 'Times New Roman',serif;fill:var(--m-fg,#ddd)">${c}</text>` + (barre ? `<line x1="${x + k * 10.5}" y1="${y - 14}" x2="${x + k * 10.5 + 8}" y2="${y - 14}" style="stroke:var(--m-fg,#ddd);stroke-width:1.2"/>` : "")).join("");
  /* segments d'un ensemble d'indices sur un axe cyclique de longueur N : [[début, fin, ouvert avant, ouvert après]] */
  const segs = (idx, N) => { const S = [...new Set(idx)].sort((x, y) => x - y);
    if(S.length === N) return [[0, N - 1, false, false]];
    if(S.length > 1 && S[0] === 0 && S[S.length - 1] === N - 1 && N > 2){
      let k = 0; while(S[k + 1] === S[k] + 1) k++;
      return [[S[k + 1], N - 1, false, true], [0, S[k], true, false]]; }
    return [[S[0], S[S.length - 1], false, false]]; };
  const id = "k" + (++kNum), LW = X0 + GW + 16, PAR = LW >= 300 ? 2 : 1;   /* légende : 2 boucles par ligne si la place le permet */
  return {vb:`0 0 ${LW} ${Y0 + GH + 14 + (boucles.length && v.legende !== false ? 26 * Math.ceil(boucles.length / PAR) + 6 : 0)}`, svg(st){
    const sur = (st && st.surligne) || [], focusB = sur.some(x => /^b\d/.test(x));
    let o = `<defs><clipPath id="${id}"><rect x="${X0}" y="${Y0}" width="${GW}" height="${GH}"/></clipPath></defs>`;
    /* en-têtes */
    g.cols.forEach((c, ci) => { o += etiq(c, X0 + ci * W + W / 2, Y0 - 12); });
    g.lignes.forEach((l, li) => { o += etiq(l, X0 - 26, Y0 + li * H + H / 2 + 6); });
    /* cases colorées (termes surlignés) */
    termes.forEach((t, k) => { if(!sur.includes("t" + (k + 1))) return;
      t.cases.forEach(m => { const [li, ci] = pos(m); o += `<rect x="${X0 + ci * W + 2}" y="${Y0 + li * H + 2}" width="${W - 4}" height="${H - 4}" rx="4" style="fill:${KCOUL[k % 6]};fill-opacity:.32"/>`; }); });
    /* grille */
    for(let li = 0; li <= NL; li++) o += `<line x1="${X0}" y1="${Y0 + li * H}" x2="${X0 + GW}" y2="${Y0 + li * H}" style="stroke:var(--m-fg,#ddd);stroke-opacity:.35"/>`;
    for(let ci = 0; ci <= NC; ci++) o += `<line x1="${X0 + ci * W}" y1="${Y0}" x2="${X0 + ci * W}" y2="${Y0 + GH}" style="stroke:var(--m-fg,#ddd);stroke-opacity:.35"/>`;
    /* valeurs */
    for(let li = 0; li < NL; li++) for(let ci = 0; ci < NC; ci++){ const x = vals[caseIdx(vs, li, ci)]; if(x == null) continue;
      o += `<text x="${X0 + ci * W + W / 2}" y="${Y0 + li * H + H / 2 + 6}" text-anchor="middle" style="font:600 17px ui-monospace,monospace;fill:var(--m-fg,#ddd);fill-opacity:${x ? 1 : .35}">${x}</text>`; }
    /* boucles */
    boucles.forEach((b, k) => { const on = !focusB || sur.includes("b" + (k + 1)), c = KCOUL[k % 6], pad = 4 + 4 * k;
      const L = b.cases.map(pos), RS = segs(L.map(p => p[0]), NL), CS = segs(L.map(p => p[1]), NC);
      let g2 = "";
      RS.forEach(([r0, r1, rh, rb]) => CS.forEach(([c0, c1, cg, cd]) => {
        const x = X0 + c0 * W + pad - (cg ? 30 : 0), y = Y0 + r0 * H + pad - (rh ? 30 : 0);
        const w = (c1 - c0 + 1) * W - 2 * pad + (cg ? 30 : 0) + (cd ? 30 : 0), h = (r1 - r0 + 1) * H - 2 * pad + (rh ? 30 : 0) + (rb ? 30 : 0);
        g2 += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" style="fill:${c};fill-opacity:${on ? .13 : .03};stroke:${c};stroke-width:${on && focusB ? 3.2 : 2.4};stroke-opacity:${on ? 1 : .25}"/>`; }));
      o += `<g clip-path="url(#${id})" data-id="b${k + 1}">${g2}</g>`; });
    /* légende */
    if(boucles.length && v.legende !== false) boucles.forEach((b, k) => { const on = !focusB || sur.includes("b" + (k + 1)), x = 14 + (k % PAR) * ((X0 + GW) / 2), y = Y0 + GH + 30 + Math.floor(k / PAR) * 26;
      o += `<g style="opacity:${on ? 1 : .3}"><rect x="${x}" y="${y - 13}" width="14" height="14" rx="3" style="fill:${KCOUL[k % 6]}"/>${b.nom === "1" ? `<text x="${x + 22}" y="${y}" style="font:italic 16px 'Times New Roman',serif;fill:var(--m-fg,#ddd)">1</text>` : etiqTerme(b.nom, x + 22, y)}<text x="${x + 26 + nomTex(b.nom).length * 10.5}" y="${y}" style="font:12px ui-monospace,monospace;fill:var(--m-fg,#ddd);fill-opacity:.6">${b.cases.length} case${b.cases.length > 1 ? "s" : ""}</text></g>`; });
    return o; }};
}
G.BOOL = {lire, vars, ev, table, litteraux, verifier, latex, grille, lab, caseIdx, minimal, ensemble, verifEnsemble, schemaKarnaugh};
if(typeof module !== "undefined") module.exports = G.BOOL;
})(typeof window !== "undefined" ? window : globalThis);

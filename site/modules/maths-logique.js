/* Extension du module « Maths logique » (maths-logique) : schéma de Venn + labo Karnaugh.
   Chargée par module.html (ext: true dans liste.json). Moteur booléen : site/bool.js (window.BOOL). */
(function(){
"use strict";
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const ktx = t => { try{ return katex.renderToString(t, {throwOnError:false}); }catch(e){ return esc(t); } };

/* ---- schéma « venn » : univers E, ensembles A, B, C et points nommés.
   vals = {pts: [["a", x, y], …], deux?: true (seulement A et B)}. Les zones sont fixes (voir les rayons ci-dessous). ---- */
const VENN = {A:[150, 115, 72], B:[245, 90, 62], C:[215, 170, 70]};
const PTS_TD = [["a",105,95],["d",205,88],["e",205,122],["f",160,165],["g",255,135],["c",270,70],["h",230,205],["b",60,225]];
function venn(vals){
  const ens = vals.deux ? ["A","B"] : ["A","B","C"], pts = vals.pts || PTS_TD;
  const lab = {A:[90,52], B:[300,40], C:[282,232]};
  return {vb:"0 0 400 260", el:[
    ["w", [[12,10],[388,10],[388,250],[12,250],[12,10]]],
    ["t", 26, 32, "E", {a:"start"}],
    ...ens.map(k => ["o", VENN[k][0], VENN[k][1], VENN[k][2], {cls:"cercle"}]),
    ...ens.map(k => ["t", lab[k][0], lab[k][1], k]),
    ...pts.flatMap(([n, x, y]) => [["o", x, y, 3.5, {cls:"pz"}], ["t", x + 9, y - 5, n, {a:"start"}]])
  ]};
}

/* ---- labo « karnaugh » (cours, sans XP) : on coche des cases, le labo trace les boucles et donne l'expression simplifiée ---- */
const COUL = ["#FF5C8A", "#5CC8FF", "#F5C542", "#4ade80", "#c084fc", "#fb923c"];
const EXEMPLES = [["E₁", "abc + bc' + a'bc + ab'c'"], ["E₂", "bc + ab'c + b'c' + a'b'c"], ["E₃", "abc + bc' + a'b'c' + a'b'c"], ["E₄", "abc + a'b + bc' + a'b'c"]];
function laboKarnaugh(el){
  const B = window.BOOL;
  if(!B){ el.textContent = "(labo indisponible : moteur booléen absent)"; return; }
  let n = 3, vals = B.table(B.lire(EXEMPLES[0][1]), ["a","b","c"]);
  const vs = () => ["a","b","c","d"].slice(0, n);
  el.innerHTML = `<div class="lk"><div class="lk-barre" role="group" aria-label="Réglages du labo">
      <span>Variables</span><button type="button" class="btn" data-n="3" aria-pressed="true">a, b, c</button><button type="button" class="btn" data-n="4" aria-pressed="false">a, b, c, d</button>
      <span>Exemples du cours</span>${EXEMPLES.map(([t], k) => `<button type="button" class="btn" data-ex="${k}">${t}</button>`).join("")}<button type="button" class="btn" data-raz>Vider</button></div>
    <div class="lk-corps"><div class="lk-grille"></div><div class="lk-res"><p class="lk-aide">Clique les cases pour y mettre 1. Chaque couleur est une boucle, donc un terme : plus la boucle est grande, moins il reste de lettres.</p><div class="lk-termes"></div><div class="lk-e" aria-live="polite"></div></div></div></div>`;
  const grille = el.querySelector(".lk-grille"), termes = el.querySelector(".lk-termes"), res = el.querySelector(".lk-e");
  function peindre(){
    const v = vs(), g = B.grille(v), mn = B.minimal(vals, v);
    const pastilles = m => mn.termes.map((t, k) => t.cubes.includes(m) ? `<b style="background:${COUL[k % COUL.length]}"></b>` : "").join("");
    grille.innerHTML = `<div class="lg-wrap"><table class="lg-k"><tr><th></th>${g.cols.map(c => `<th>${ktx(B.lab(c))}</th>`).join("")}</tr>${g.lignes.map((l, li) => `<tr><th>${ktx(B.lab(l))}</th>${g.cols.map((c, ci) => { const m = B.caseIdx(v, li, ci); return `<td><button type="button" class="lg-c lk-c" data-m="${m}" data-v="${vals[m]}" aria-label="case ${esc(B.lab(l) + B.lab(c)).replace(/\\bar\{(\w)\}/g, "non $1 ")}, vaut ${vals[m]}">${vals[m]}<span class="lk-p">${pastilles(m)}</span></button></td>`; }).join("")}</tr>`).join("")}</table></div>`;
    termes.innerHTML = mn.termes.length && mn.expr !== "1" ? mn.termes.map((t, k) => `<div><i style="background:${COUL[k % COUL.length]}"></i>${ktx(t.tex)}<small>${t.cubes.length} case${t.cubes.length > 1 ? "s" : ""}</small></div>`).join("") : "";
    res.innerHTML = ktx("E = " + (mn.tex || mn.expr));
  }
  el.addEventListener("click", e => {
    const c = e.target.closest("[data-m]"), nb = e.target.closest("[data-n]"), ex = e.target.closest("[data-ex]"), raz = e.target.closest("[data-raz]");
    if(c){ vals[+c.dataset.m] ^= 1; peindre(); return; }
    if(nb || ex){
      n = nb ? +nb.dataset.n : 3;
      el.querySelectorAll("[data-n]").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.n === n)));
      vals = ex ? B.table(B.lire(EXEMPLES[+ex.dataset.ex][1]), ["a","b","c"]) : Array(1 << n).fill(0);
      peindre(); return;
    }
    if(raz){ vals = Array(1 << n).fill(0); peindre(); }
  });
  peindre();
}

/* styles du labo (le reste de la grille vient de theme.css : .lg-k, .lg-c) */
if(!document.getElementById("lk-style")){
  const st = document.createElement("style"); st.id = "lk-style";
  st.textContent = `.lk-barre{display:flex;flex-wrap:wrap;gap:6px 8px;align-items:center;margin-bottom:10px}.lk-barre span{font-size:12.5px;opacity:.75;margin-left:4px}
.lk-barre .btn[aria-pressed=true]{background:var(--m-ac);color:var(--m-on-ac,#fff)}
.lk-corps{display:grid;grid-template-columns:auto minmax(0,1fr);gap:18px;align-items:start}@media (max-width:640px){.lk-corps{grid-template-columns:1fr}}
.lk-c{flex-direction:column;gap:2px;height:52px}.lk-p{display:flex;gap:2px;min-height:7px}.lk-p b{width:7px;height:7px;border-radius:50%}
.lk-aide{font-size:13px;opacity:.8;margin:0 0 8px}.lk-termes{display:grid;gap:6px;margin-bottom:10px}.lk-termes div{display:flex;gap:8px;align-items:center}
.lk-termes i{width:12px;height:12px;border-radius:3px;flex:none}.lk-termes small{opacity:.65}
.lk-e{font-size:19px;padding:8px 12px;border:1px dashed var(--verre-bord);border-radius:6px;overflow-x:auto}`;
  document.head.appendChild(st);
}

/* ---- schéma « kmap » : tableau de Karnaugh dessiné (moteur BOOL.schemaKarnaugh, voir site/bool.js) ---- */
const kmap = v => window.BOOL && BOOL.schemaKarnaugh ? BOOL.schemaKarnaugh(v) : {vb:"0 0 200 40", el:[["t", 100, 24, "(moteur booléen absent)"]]};

window.EXT_MODULE = {schemas:{venn, kmap}, labos:{karnaugh:laboKarnaugh}};
})();

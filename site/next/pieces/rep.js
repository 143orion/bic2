/* =====================================================================
   BIC2.exe v2 — next/pieces/rep.js : champs de réponse `rep` (pièce partagée)
   claude/REFONTE.md, sous-tâche 6 · format : claude/FORMAT-V2.md § 4 (erreurs) et § 5 (types)
   Cœur : choix · fragments · nombre (avec unité) · texte · points · auto.
   Extensions (ext/rep/*.js, chargées à la demande) : expr · c · php · bool · karnaugh ·
   table · ensemble · sql · dom — branchées sur le code v1 existant (expr.js, bool.js,
   vendor/c-worker.js, vendor/php/, sql.js).
   Usage : const ch = await P.rep.creer(el, rep, {question, depart, multiligne, corrige, ctx});
           const r = await ch.corriger(erreurs)   → {score 0-1, ok, msg, sortie, erreur}
   Crédit partiel naturel (fragments, choix multi, c/php, points) ; erreurs typiques
   (`erreurs: [{si, score, msg}]`, `si` comparé comme la rep : même type, même tolérance).
   Le lecteur écrit `s` = score et `ok` = 1 seulement si tout est juste.
   ===================================================================== */
(() => {
"use strict";
const P = window.BIC2_PIECES;
const {esc, norm, md, maths} = P;
const T = {};                                   // types : {html, brancher, verifier, solution, cle}
const FICHIERS = {expr: "expr", c: "code", php: "code", bool: "logique", karnaugh: "logique", table: "logique", ensemble: "logique", sql: "sql", dom: "dom"};
const melanger = a => { a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const petitEcran = () => matchMedia("(max-width:760px)").matches;
const R = (score, msg, extra) => Object.assign({score: Math.max(0, Math.min(1, +score || 0)), ok: score >= 1, msg: msg || ""}, extra || {});

/* ---------- nombres : fractions, calculs (« 10/sqrt(2) », « 100π »), préfixes SI ---------- */
const PF = {p: 1e-12, n: 1e-9, "µ": 1e-6, u: 1e-6, m: 1e-3, k: 1e3, M: 1e6, G: 1e9};
function fraction(s){
  const f = s.match(/^([-+−]?)\s*(\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)(?![\d.,]*\s*\/)/);
  if(!f) return null;
  const a = parseFloat(f[2].replace(",", ".")), b = parseFloat(f[3].replace(",", "."));
  if(!isFinite(a) || !isFinite(b) || b === 0) return null;
  const q = a / b; return {x: f[1] === "-" || f[1] === "−" ? -q : q, entier: Math.abs(q - Math.round(q)) < 1e-9, fin: f[0].length};
}
function calculNum(rep, v){
  let s = String(rep == null ? "" : rep).replace(/ /g, " ").trim(), k = 1;
  if(!window.EXPR || !/[a-zA-Zπ√^()]/.test(s)) return null;
  if(v && v.unite){
    const u = String(v.unite).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), m = s.match(new RegExp("\\s*([pnµumkMG]?)" + u + "\\s*$"));
    if(m){ k = PF[m[1]] || 1; s = s.slice(0, m.index); }
  }
  if(!/[a-zA-Zπ√^()]/.test(s)) return null;
  s = s.replace(/(\d),(\d)/g, "$1.$2").replace(/(\d+(?:\.\d+)?)\s*[eE]\s*([-+]?\d+)/g, "($1*10^($2))").replace(/[·⋅]/g, "*")
       .replace(/(?<![a-z])log(?:10)?\s*\(/gi, "(1/ln(10))*ln(").replace(/(?<![a-z])log(?:10)?\s*(\d+(?:\.\d+)?)/gi, "(ln($1)/ln(10))");
  try{
    const z = window.EXPR.evaluer(window.EXPR.analyser(s), {});
    if(!isFinite(z[0]) || Math.abs(z[1]) > 1e-9) return null;
    let x = z[0] * k;
    if(v && v.deg && !/°/.test(s) && /pi|π|arc/i.test(s)) x *= 180 / Math.PI;
    return x;
  }catch(_){ return null; }
}
function nombre(rep, v){
  const s = String(rep == null ? "" : rep).replace(/[    ]/g, " ").trim().replace(/(\d) (?=\d{3}(?!\d))/g, "$1");
  const fr = fraction(s);
  if(fr && !fr.entier){
    let x = fr.x;
    if(v && v.unite){ const apres = s.slice(fr.fin).trim(), p = apres.match(/^([pnµumkMG])/); if(p && !norm(apres).startsWith(norm(v.unite))) x *= PF[p[1]]; }
    return x;
  }
  if(/^[-+−]?\s*\d+(?:[.,]\d+)?\s*\/\s*\d/.test(s)) return null;
  const m = s.match(/[-+−]?\s*(\d+(?:[.,]\d+)?|[.,]\d+)(?:\s*[eE]\s*([-+]?\d+)|\s*[×x*]\s*10\s*\^\s*([-+−]?\d+))?/);
  if(!m) return null;
  let x = parseFloat(m[0].replace(/\s/g, "").replace("−", "-").replace(",", ".").replace(/[×x*]10\^/, "e"));
  if(!isFinite(x)) return null;
  if(v && v.unite){ const apres = s.slice(m.index + m[0].length).trim(), p = apres.match(/^([pnµumkMG])/); if(p && !norm(apres).startsWith(norm(v.unite))) x *= PF[p[1]]; }
  return x;
}

/* ---------- champ texte générique (texte, nombre, extensions simples) ---------- */
const attrsSaisie = 'spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off"';
function champTexte(rep, o, ph, extra){
  const multi = !!(rep.multiligne || o.multiligne);
  return multi
    ? `<textarea class="rep-entree rep-zone" rows="4" ${attrsSaisie} placeholder="${esc(ph)}" aria-label="Ta réponse">${esc(o.depart || rep.depart || "")}</textarea>`
    : `<div class="champ rep-champ"><input class="rep-entree" ${attrsSaisie} placeholder="${esc(ph)}" aria-label="Ta réponse"${extra || ""} value="${esc(o.depart || rep.depart || "")}"></div>`;
}

/* ===================== CŒUR ===================== */
/* choix : un seul bon (boutons) ou plusieurs (cases) ; pool = « Coche les vérités » */
T.choix = {
  cle: "bon",
  html(rep, o){
    let opts;
    if(rep.pool){
      const vrais = (rep.pool.vrais || []).map(x => ({t: x.t, bon: true})), faux = (rep.pool.faux || []).map(x => ({t: x.t, pourquoi: x.pourquoi}));
      opts = melanger(vrais.concat(faux)).slice(0, rep.pool.tirer || 4);
    } else {
      const bons = [].concat(rep.bon == null ? [] : rep.bon);
      opts = melanger(bons.map(t => ({t, bon: true})).concat((rep.pieges || []).map(p => typeof p === "string" ? {t: p} : {t: p.t, pourquoi: p.pourquoi})));
    }
    o._opts = opts;
    const multi = !!(rep.multi || rep.pool);
    return `<div class="rep-choix${multi ? " multi" : ""}" role="${multi ? "group" : "radiogroup"}">${opts.map((x, k) =>
      `<button type="button" class="choix" role="${multi ? "checkbox" : "radio"}" aria-checked="false" data-k="${k}"><span class="touche">${k + 1}</span><span class="t">${md(x.t, o.ctx).replace(/^<p>|<\/p>$/g, "")}</span></button>`).join("")}</div>${multi ? `<small class="aide">Coche toutes les bonnes réponses.</small>` : ""}`;
  },
  brancher(el, rep, o){
    const multi = !!(rep.multi || rep.pool), btns = [...el.querySelectorAll(".choix")];
    const basculer = b => { if(el.dataset.fige) return;
      if(multi) b.setAttribute("aria-checked", b.getAttribute("aria-checked") !== "true");
      else { btns.forEach(x => x.setAttribute("aria-checked", x === b)); if(o.surValider && !multi) o.surValider(); } };
    el.addEventListener("click", e => { const b = e.target.closest(".choix"); if(b) basculer(b); });
    o._touche = e => { const k = (e.chiffre || +e.key) - 1; if(k >= 0 && k < btns.length){ e.preventDefault(); basculer(btns[k]); return true; } };
    return {lire: () => btns.filter(b => b.getAttribute("aria-checked") === "true").map(b => o._opts[+b.dataset.k].t), vide: v => !v.length,
      focus: () => { if(!petitEcran() && btns[0]) btns[0].focus(); }};
  },
  verifier(rep, val, o){
    const opts = o._opts, choisis = opts.filter(x => val.includes(x.t));
    const marquer = () => o.el.querySelectorAll(".choix").forEach(b => { const x = opts[+b.dataset.k], c = b.getAttribute("aria-checked") === "true";
      b.classList.toggle("juste", !!x.bon); b.classList.toggle("faux", c && !x.bon); });
    o._marquer = marquer;
    if(!(rep.multi || rep.pool)){
      const x = choisis[0]; if(!x) return R(0, "Choisis une réponse.");
      return R(x.bon ? 1 : 0, x.bon ? "" : (x.pourquoi || ""));
    }
    const nbBons = opts.filter(x => x.bon).length || 1, b = choisis.filter(x => x.bon).length, m = choisis.length - b;
    const faux = choisis.find(x => !x.bon && x.pourquoi);
    return R(Math.max(0, (b - m) / nbBons), b === nbBons && !m ? "" : `${b}/${nbBons} bonne${nbBons > 1 ? "s" : ""} réponse${nbBons > 1 ? "s" : ""} cochée${b > 1 ? "s" : ""}${m ? `, ${m} en trop` : ""}.${faux ? " " + faux.pourquoi : ""}`);
  },
  egal: (rep, val, si) => [].concat(si).every(s => val.includes(s)) && val.length === [].concat(si).length,
  solution: (rep, o) => [].concat(rep.bon || (rep.pool ? (rep.pool.vrais || []).map(x => x.t) : [])).map(t => `<div class="sol-choix">${md(t, o && o.ctx).replace(/^<p>|<\/p>$/g, "")}</div>`).join("")
};

/* fragments : la question contient des trous [_] ; toucher un fragment puis un trou (ou le trou suivant) */
T.fragments = {
  cle: "attendu", question: true,
  html(rep, o){
    let n = 0;
    const q = md(String(o.question || "").replace(/\[_\]/g, () => `\u0005${n++}\u0005`), o.ctx)
      .replace(/\u0005(\d+)\u0005/g, (_, i) => `<button type="button" class="trou" data-t="${i}" aria-label="trou ${+i + 1}"></button>`);
    o._n = n;
    return `<div class="rep-fragments"><div class="frag-texte">${q}</div><div class="frag-banque">${melanger(rep.fragments || []).map(f => `<button type="button" class="frag" data-f="${esc(f)}">${esc(f)}</button>`).join("")}</div><small class="aide">Touche un fragment, puis un trou (ou il va dans le prochain trou vide). Touche un trou rempli pour le vider.</small></div>`;
  },
  brancher(el, rep, o){
    const trous = [...el.querySelectorAll(".trou")], val = trous.map(() => null); let sel = null;
    const peindre = () => trous.forEach((t, i) => { t.textContent = val[i] || ""; t.classList.toggle("plein", !!val[i]); t.classList.remove("juste", "faux"); });
    el.addEventListener("click", e => {
      if(el.dataset.fige) return;
      const f = e.target.closest(".frag"), t = e.target.closest(".trou");
      if(f){ el.querySelectorAll(".frag").forEach(x => x.classList.toggle("choisi", x === f && sel !== f)); sel = sel === f ? null : f;
        if(sel){ const i = val.indexOf(null); if(i >= 0 && !el.querySelector(".trou.vise")){ val[i] = sel.dataset.f; sel.classList.remove("choisi"); sel = null; peindre(); } } return; }
      if(t){ const i = +t.dataset.t; if(sel){ val[i] = sel.dataset.f; sel.classList.remove("choisi"); sel = null; } else val[i] = null; peindre(); }
    });
    o._marquer = () => trous.forEach((t, i) => { const ok = norm(val[i]) === norm((rep.attendu || [])[i]); t.classList.add(ok ? "juste" : "faux"); });
    return {lire: () => val.slice(), vide: v => v.every(x => x == null), focus(){}};
  },
  verifier(rep, val){
    const att = rep.attendu || [], n = att.length || 1, justes = att.filter((a, i) => norm(val[i]) === norm(a)).length;
    if(val.some(x => x == null)) return R(justes / n, "Il reste des trous vides.");
    return R(justes / n, justes === n ? "" : `${justes}/${n} trou${n > 1 ? "s" : ""} juste${justes > 1 ? "s" : ""}.`);
  },
  egal: (rep, val, si) => [].concat(si).every((a, i) => norm(val[i]) === norm(a)),
  solution: rep => `<p>${(rep.attendu || []).map(a => `<code>${esc(a)}</code>`).join(" · ")}</p>`
};

/* nombre : tolérance ± 1 % par défaut ; unité → bouton de préfixes SI (A → mA → µA → kA…) */
T.nombre = {
  cle: "attendu",
  html(rep, o){
    const u = rep.unite ? String(rep.unite) : "";
    return `<div class="champ rep-champ rep-nombre"><input class="rep-entree" ${attrsSaisie} inputmode="decimal" placeholder="valeur ou calcul (ex. 10/√2, 100π)" aria-label="Ta réponse">${u ? `<button type="button" class="unite" data-unite></button>` : ""}</div>`;
  },
  brancher(el, rep, o){
    const inp = el.querySelector("input"), b = el.querySelector("[data-unite]"), u = rep.unite ? String(rep.unite) : "";
    const PREF = u === "Ω" ? ["", "k", "M", "m"] : ["", "m", "µ", "k", "M"]; let ip = 0;
    const maj = () => { if(!b) return; b.textContent = PREF[ip] + u; b.setAttribute("aria-label", `Unité : ${PREF[ip] + u}. Clique pour changer`); };
    if(b){ maj(); b.onclick = () => { if(el.dataset.fige) return; ip = (ip + 1) % PREF.length; maj(); inp.focus(); }; }
    return {lire: () => { const s = inp.value; return b && s.trim() && /^[\d\s.,+\-−eE×x*^\/]+$/.test(s) ? s.trim() + " " + PREF[ip] + u : s; },
      vide: v => !String(v).trim(), focus: () => { if(!petitEcran()) inp.focus(); }, entree: inp};
  },
  async verifier(rep, val){
    const s = String(val == null ? "" : val);
    if(/[a-zA-Zπ√^(]/.test(s.replace(/\s*[pnµumkMG]?[A-Za-zΩ°]+\s*$/, "")) && !window.EXPR) await P.chargerScript(P.racine + "../expr.js" + P.version);
    const fr = fraction(s.replace(/ /g, " ").trim());
    if(fr && fr.entier) return R(0, "Simplifie la fraction : le résultat est un nombre entier.");
    const xe = calculNum(s, rep), x = xe != null ? xe : nombre(s, rep);
    if(x == null) return R(0, "Je n'ai pas trouvé de nombre dans ta réponse.");
    const a = +rep.attendu, tol = rep.tol != null ? +rep.tol : Math.abs(a) * 0.01;
    return R(Math.abs(x - a) <= tol + 1e-12 ? 1 : 0);
  },
  solution: rep => `<p><b class="num">${esc(P.fmt(+rep.attendu))}${rep.unite ? " " + esc(rep.unite) : ""}</b></p>`
};

/* texte : liste acceptée (casse, accents, espaces, ; final ignorés) ou motif */
T.texte = {
  cle: "accepte",
  html: (rep, o) => champTexte(rep, o, rep.exemple ? "ex. " + rep.exemple : "ta réponse"),
  brancher(el){ const i = el.querySelector(".rep-entree"); return {lire: () => i.value, vide: v => !String(v).trim(), focus: () => { if(!petitEcran()) i.focus(); }, entree: i}; },
  verifier(rep, val){
    const r = String(val == null ? "" : val).trim().replace(/\s+/g, " ");
    if(rep.motif){
      const sans = r.replace(/\s*;+$/, ""), formes = [r, sans, sans + ";"];
      return R([].concat(rep.motif).some(m => { try{ const re = new RegExp("^(?:" + m + ")$", rep.flags == null ? "i" : rep.flags); return formes.some(f => re.test(f)); }catch(_){ return false; } }) ? 1 : 0);
    }
    return R([].concat(rep.accepte || rep.attendu || []).some(a => norm(a) === norm(r)) ? 1 : 0);
  },
  avec: (rep, si) => ({accepte: [].concat(si)}),
  solution: rep => { const a = [].concat(rep.accepte || rep.attendu || []); return a.length ? `<p><code>${esc(a[0])}</code>${a.length > 1 ? ` <small>(aussi accepté : ${a.slice(1).map(x => `<code>${esc(x)}</code>`).join(", ")})</small>` : ""}</p>` : rep.exemple ? `<p><code>${esc(rep.exemple)}</code></p>` : ""; }
};

/* points : réponse rédigée, puis l'élève coche les points de la correction qu'il a cités */
T.points = {
  cle: null, attend: true,
  html: (rep, o) => `<textarea class="rep-entree rep-zone" rows="5" ${attrsSaisie} placeholder="Rédige ta réponse" aria-label="Ta réponse">${esc(o.depart || "")}</textarea>`,
  brancher(el){ const i = el.querySelector(".rep-entree"); return {lire: () => i.value, vide: () => false, focus: () => { if(!petitEcran()) i.focus(); }}; },
  verifier(rep, val, o){
    const pts = rep.points || [], seuil = rep.seuil != null ? +rep.seuil : .8;
    const box = document.createElement("div"); box.className = "rep-points";
    box.innerHTML = `${o.corrige ? `<div class="rep-corrige">${md(o.corrige, o.ctx)}</div>` : ""}<p class="petit">Coche les points que tu as cités :</p>${pts.map((p, k) => `<label class="pt"><input type="checkbox" data-k="${k}"><span>${md(p, o.ctx).replace(/^<p>|<\/p>$/g, "")}</span></label>`).join("")}<button type="button" class="btn btn-contour" data-noter>Valider ma note</button>`;
    o.el.appendChild(box); maths(box);
    return new Promise(ok => box.querySelector("[data-noter]").onclick = () => {
      const n = box.querySelectorAll("input:checked").length, s = pts.length ? n / pts.length : 1;
      box.querySelectorAll("input").forEach(i => i.disabled = true); box.querySelector("[data-noter]").remove();
      ok(R(s, `${n}/${pts.length} point${pts.length > 1 ? "s" : ""} cité${n > 1 ? "s" : ""}.`, {ok: s >= seuil, corrigeMontre: true}));
    });
  },
  solution: rep => `<ul>${(rep.points || []).map(p => `<li>${md(p).replace(/^<p>|<\/p>$/g, "")}</li>`).join("")}</ul>`
};

/* auto : brouillon libre, correction, puis auto-évaluation (dernier recours) */
T.auto = {
  cle: null, attend: true,
  html: (rep, o) => `<textarea class="rep-entree rep-zone" rows="4" ${attrsSaisie} placeholder="Brouillon libre" aria-label="Ton brouillon">${esc(o.depart || "")}</textarea><small class="aide">Tu compareras avec la correction et tu t'auto-évalueras.</small>`,
  brancher(el){ const i = el.querySelector(".rep-entree"); return {lire: () => i.value, vide: () => false, focus: () => { if(!petitEcran()) i.focus(); }}; },
  verifier(rep, val, o){
    const box = document.createElement("div"); box.className = "rep-auto";
    box.innerHTML = `${o.corrige ? `<div class="rep-corrige">${md(o.corrige, o.ctx)}</div>` : ""}<p class="petit">Ta réponse était :</p><div class="segments" role="group"><button type="button" data-s="1">Juste</button><button type="button" data-s=".5">À moitié</button><button type="button" data-s="0">Fausse</button></div>`;
    o.el.appendChild(box); maths(box);
    return new Promise(ok => box.addEventListener("click", e => { const b = e.target.closest("[data-s]"); if(!b) return;
      box.querySelectorAll("[data-s]").forEach(x => { x.disabled = true; x.setAttribute("aria-pressed", x === b); }); ok(R(+b.dataset.s, "", {corrigeMontre: true})); }));
  },
  solution: () => ""
};

/* ===================== CRÉATION D'UN CHAMP ===================== */
async function charger(type){
  if(T[type]) return T[type];
  const f = FICHIERS[type];
  if(f) await P.chargerScript(`${P.racine}ext/rep/${f}.js${P.version}`);
  return T[type] || null;
}
/* el : conteneur ; rep : {type, …} (variante déjà appliquée) ;
   o : {question, depart, multiligne, corrige, ctx:{module, chapitre, nomModule}, surValider} */
async function creer(el, rep, o = {}){
  rep = rep || {type: "auto"};
  const t = await charger(rep.type) || T.auto;
  const ctxO = Object.assign({}, o, {el});
  el.classList.add("rep", "rep-" + (rep.type || "auto"));
  el.innerHTML = t.html(rep, ctxO);
  maths(el);
  const h = t.brancher(el, rep, ctxO) || {};
  const ch = {
    type: rep.type, rep, remplaceQuestion: !!t.question, attend: !!t.attend,
    lire: () => h.lire ? h.lire() : "",
    vide: () => h.vide ? h.vide(ch.lire()) : !String(ch.lire()).trim(),
    focus: () => h.focus && h.focus(),
    touche: e => ctxO._touche ? ctxO._touche(e) : false,
    figer(){ el.dataset.fige = "1"; el.querySelectorAll("input, textarea, select").forEach(i => { i.readOnly = true; if(i.type === "checkbox") i.disabled = true; }); },
    /* corrige la réponse, avec les erreurs typiques de l'étape → {score, ok, msg, sortie, erreur} */
    async corriger(erreurs){
      const val = ch.lire();
      let r = await t.verifier(rep, val, ctxO);
      if(r.auto) r = await T.auto.verifier(rep, val, ctxO);          // c / php sans tests : auto-évaluation
      if(!r.ok && !t.attend && Array.isArray(erreurs) && erreurs.length && val != null){
        for(const e of erreurs){
          if(!e || !(+e.score >= 0)) continue;
          let touche = false;
          if(t.egal) touche = t.egal(rep, val, e.si);
          else { const r2 = await t.verifier(Object.assign({}, rep, t.avec ? t.avec(rep, e.si) : {[t.cle || "attendu"]: e.si}), val, Object.assign({}, ctxO, {sonde: true})); touche = r2.ok; }
          if(touche){ if(+e.score > r.score) r = Object.assign({}, r, {score: +e.score, ok: false}); r.msg = e.msg || r.msg; r.erreur = e; break; }
        }
      }
      if(ctxO._marquer) ctxO._marquer();
      el.classList.remove("juste", "faux", "partiel");
      el.classList.add(r.ok ? "juste" : r.score > 0 ? "partiel" : "faux");
      const c = el.querySelector(".champ"); if(c){ c.classList.remove("juste", "faux", "partiel"); c.classList.add(r.ok ? "juste" : r.score > 0 ? "partiel" : "faux"); }
      return r;
    },
    solution: () => t.solution ? t.solution(rep, ctxO) : ""
  };
  /* Entrée valide (Ctrl + Entrée dans une zone multiligne), chiffres = choix */
  el.addEventListener("keydown", e => {
    if(el.dataset.fige) return;
    const zone = e.target.tagName === "TEXTAREA";
    if(e.key === "Enter" && (!zone || e.ctrlKey || e.metaKey) && !e.target.closest("[data-unite], .c-stdin, .php-d")){ e.preventDefault(); o.surValider && o.surValider(); }
  });
  return ch;
}

/* étape testable d'un exo de code (FORMAT-V2 § 5) : { type, depuis: "final", tests: [index] }
   = sous-ensemble des tests du final, mêmes vars et options */
function resoudre(rep, item){
  if(!rep || rep.depuis !== "final" || !item || !item.final || !item.final.rep) return rep;
  const f = item.final.rep, idx = [].concat(rep.tests || []);
  return Object.assign({}, f, {tests: idx.length ? idx.map(i => (f.tests || [])[i]).filter(Boolean) : f.tests}, rep.exemple ? {exemple: rep.exemple} : {});
}
P.rep = {types: T, creer, resoudre, charger, nombre, fraction, R, champTexte, attrsSaisie, petitEcran, melanger};
})();

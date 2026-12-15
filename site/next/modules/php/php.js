/* =====================================================================
   BIC2.exe v2 — next/modules/php/php.js : interface du module PHP
   Reprise du prototype validé « Proto – PHP v2 » (claude/REFONTE.md « Module PHP »,
   claude/MODULES-BASES.md) sur les vraies banques (site/next/banques/php/) :
   - Sommaire (liste seule à défiler + schéma des liens), Cours (lecture continue d'un chapitre),
     S'entraîner (chapitres, QCM chronométrés · exos de code, difficulté, longueur), partiel blanc.
   - QCM : chronoQcm de modules.json (30 s), correction après chaque question, bilan (Elo, XP, À revoir).
   - Exos de code au format du prof (rep php avec vars) : éditeur, vrai PHP 8.5 (ext/rep/code.js),
     guidage par étapes testables ; les autres exos passent par le lecteur partagé.
   - Journal : P.journal (même format que la v1) ; Elo et XP : moteur v2 rejoué avant / après.
   Contexte (base, uid, catalogue, journal) : window.NEXT_HUB.ctx(), déjà chargé par le hub.
   ===================================================================== */
(() => {
"use strict";
const P = window.BIC2_PIECES, M = window.NEXT_MOTEUR, HUB = window.NEXT_HUB;
const MOD = "php", B = document.body.dataset.base || "../../";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"}[c]));
const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
const LS = {get(k){ try{ return localStorage.getItem(k); }catch(_){ return null; } }, set(k, v){ try{ localStorage.setItem(k, v); }catch(_){} }};
const nid = () => P.journal.nouvelId ? P.journal.nouvelId() : Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const ico = {
  lire: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/></svg>',
  chrono: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>',
  code: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m8 7-5 5 5 5M16 7l5 5-5 5"/></svg>',
  de: '<svg class="de" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1.4" fill="currentColor"/><circle cx="16" cy="16" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="16" cy="8" r="1.4" fill="currentColor"/><circle cx="8" cy="16" r="1.4" fill="currentColor"/></svg>',
  pas: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 8h18M8 21h8"/></svg>',
  play: '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4v16l13-8z"/></svg>',
  ok: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#8fc79a" stroke-width="3"><path d="m5 12 5 5 9-10"/></svg>',
  ko: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#e8897a" stroke-width="3"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  coche: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1b140c" stroke-width="4"><path d="m5 12 5 5 9-10"/></svg>'
};
const NOMNIV = {1: "Facile", 2: "Intermédiaire", 3: "Difficile"};

/* ---------- données ---------- */
const D = {chap: [], chapitres: [], items: {}, qcm: [], exos: [], chrono: 30, ctx: null, J: null};
const notions = {};
const prepare = id => Object.values(notions).filter(n => n.pre.includes(id)).map(n => n.id);
const chapDe = o => D.chap.find(c => c.o === o);
const estCode = it => !!(it && it.final && it.final.rep && it.final.rep.type === "php" && it.final.rep.vars);
const lireJSON = u => fetch(u, {cache: "no-cache"}).then(r => r.ok ? r.json() : null).catch(() => null);

async function charger(){
  await HUB.pret;
  const ctx = D.ctx = HUB.ctx();
  if(!ctx || !ctx.mj || !ctx.mj[MOD]) throw new Error("module introuvable");
  const def = ctx.mj[MOD];
  D.chrono = def.chronoQcm || 30;
  D.chapitres = (await Promise.all(def.chapitres.map(c => lireJSON(`${B}banques/${MOD}/${c}.json`)))).filter(Boolean).sort((a, b) => a.ordre - b.ordre);
  for(const c of D.chapitres){
    D.chap.push({o: c.ordre, t: c.titre, id: c.id, n: c.notions.map(n => ({id: n.id, t: n.titre, pre: n.pre || []}))});
    for(const n of c.notions) notions[n.id] = {id: n.id, t: n.titre, pre: n.pre || [], ch: c.ordre, corps: n.corps, bloques: n.bloques, sert: n.sert, pasapas: n.pasapas || [], cartes: n.cartes || [], brut: n};
    for(const it of c.items){
      if(it.retire) continue;
      D.items[it.id] = Object.assign({_o: c.ordre}, it);
      if(it.forme === "exo") D.exos.push(it.id); else D.qcm.push(it.id);
    }
  }
  D.J = P.journal.creer({db: ctx.db, uid: ctx.uid});
  await P.rep.charger("php");                       // champ php (ext/rep/code.js) : injection, comparaisons ; PHP 8.5 lui-même se charge au 1er lancement
}
const evs = () => (D.ctx.evs || []).concat(D.J.session());
const etatMod = fin => { try{ return M.rejouer(evs(), D.ctx.cat, {maintenant: Date.now() + (fin ? 21 * 60e3 : 0)}).modules[MOD] || null; }catch(_){ return null; } };
function noter(ev){ D.J.ajouter(ev); HUB.rafraichir && HUB.rafraichir(D.J.session()); }
function eloTexte(av, ap){
  if(!ap || !ap.elo || D.ctx.cacheElo) return "";
  if(ap.elo.cote == null) return `<span>placement ${ap.elo.placement}/5</span>`;
  if(!av || !av.elo || av.elo.cote == null) return `<span class="plus">placé : ${ap.elo.cote} Elo</span>`;
  const d = ap.elo.cote - av.elo.cote;
  return `<span class="${d >= 0 ? "plus" : "moins"}">Elo ${d >= 0 ? "+" : "−"}${Math.abs(d)}</span>`;
}
const xpTexte = (av, ap) => { const x = ap && av ? ap.xp - av.xp : 0; return x > 0 ? `<span>+${x} XP</span>` : ""; };
const etatsItems = () => P.lecteur.etats(evs(), D.items);

/* ---------- surlignage PHP + Markdown réduit (celui du prototype) ---------- */
function hl(src){
  const re = /(\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\$\w+)|\b(\d+(?:\.\d+)?)\b|\b(if|elseif|else|for|foreach|while|do|switch|case|default|break|continue|return|function|echo|print|as|true|false|null|new|class|public|private|protected|static|extends|abstract|trait|throw|try|catch|finally|const|use|and|or|fn|self|parent|declare)\b|\b(\w+)(?=\s*\()/g;
  let out = "", i = 0, m;
  while((m = re.exec(src))){
    out += esc(src.slice(i, m.index)); i = re.lastIndex;
    const t = esc(m[0]);
    out += m[1] ? `<span class="c-c">${t}</span>` : m[2] ? `<span class="c-s">${t}</span>` : m[3] ? `<span class="c-v">${t}</span>` : m[4] ? `<span class="c-n">${t}</span>` : m[5] ? `<span class="c-k">${t}</span>` : `<span class="c-f">${t}</span>`;
  }
  return out + esc(src.slice(i));
}
function inline(s){
  const codes = [];
  let t = String(s).replace(/`([^`]+)`/g, (m, c) => { codes.push(c); return `\u0001${codes.length - 1}\u0001`; });
  t = esc(t).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, "$1<i>$2</i>")
    .replace(/\{\{ch(\d+)(?:\|([^}]+))?\}\}/g, (m, o, tx) => `<button class="lien-notion" data-lire-ch="${o}">${tx || "chapitre " + o}</button>`)
    .replace(/\{\{(\d+\.\d+)(?:\|([^}]+))?\}\}/g, (m, id, tx) => `<button class="lien-notion" data-notion="${id}">${tx || id}</button>`);
  return t.replace(/\u0001(\d+)\u0001/g, (m, k) => `<code>${esc(codes[+k])}</code>`);
}
function md(txt){
  const L = String(txt || "").split("\n"), out = []; let i = 0;
  while(i < L.length){
    const l = L[i];
    if(/^```/.test(l)){ const lang = l.slice(3).trim(), b = []; i++; while(i < L.length && !/^```/.test(L[i])) b.push(L[i++]); i++; out.push(`<pre><code>${lang === "php" ? hl(b.join("\n")) : esc(b.join("\n"))}</code></pre>`); continue; }
    if(/^\|/.test(l)){ const rows = []; while(i < L.length && /^\|/.test(L[i])) rows.push(L[i++]); const cells = r => r.replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, "|"));
      const h = cells(rows[0]), body = rows.slice(2).map(cells);
      out.push(`<table><thead><tr>${h.map(c => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${body.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`); continue; }
    if(/^#{2,4} /.test(l)){ out.push(`<h3>${inline(l.replace(/^#+ /, ""))}</h3>`); i++; continue; }
    if(/^> /.test(l)){ const b = []; while(i < L.length && /^> ?/.test(L[i])) b.push(L[i++].replace(/^> ?/, "")); const t = b.join(" "); const bloque = /^\*\*(Piège|Attention|Si tu bloques)/.test(t); out.push(`<blockquote class="${bloque ? "bloque" : ""}"><p>${inline(t)}</p></blockquote>`); continue; }
    if(/^- /.test(l)){ const b = []; while(i < L.length && /^- /.test(L[i])) b.push(L[i++].slice(2)); out.push(`<ul>${b.map(x => `<li>${inline(x)}</li>`).join("")}</ul>`); continue; }
    if(/^\d+\. /.test(l)){ const b = []; while(i < L.length && /^\d+\. /.test(L[i])) b.push(L[i++].replace(/^\d+\. /, "")); out.push(`<ol>${b.map(x => `<li>${inline(x)}</li>`).join("")}</ol>`); continue; }
    if(!l.trim()){ i++; continue; }
    const p = []; while(i < L.length && L[i].trim() && !/^(```|\||#{2,4} |> |- |\d+\. )/.test(L[i])) p.push(L[i++]); out.push(`<p>${inline(p.join(" "))}</p>`);
  }
  return out.join("");
}

/* ---------- petites aides ---------- */
const toast = m => { const t = $("#toast"); t.textContent = m; t.classList.add("vu"); clearTimeout(t._x); t._x = setTimeout(() => t.classList.remove("vu"), 2600); };
function pouce(groupe){ if(!groupe) return; const b = groupe.querySelector("[aria-pressed=true],[aria-current=true]"), p = groupe.querySelector(".pouce"); if(!p) return; if(!b){ p.style.opacity = 0; return; } p.style.opacity = 1; p.style.left = b.offsetLeft + "px"; p.style.width = b.offsetWidth + "px"; }
function melanger(a){ a = a.slice(); for(let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const notionsItem = it => new Set([it.notion].concat(...(it.etapes || []).map(e => e.notions || [])));

/* ---------- navigation ---------- */
const etat = {vue: "sommaire", serie: null, exo: null, ent: {chaps: new Set([1]), type: "qcm", niv: new Set([1, 2, 3]), long: 10, notion: null}, partiel: "moyen", run: null};
let nettoyer = () => {};
function aller(vue, opts = {}){
  nettoyer(); nettoyer = () => {};
  etat.vue = vue;
  $$(".onglets button").forEach(b => b.setAttribute("aria-current", String(b.dataset.va === vue || (vue === "lire" && b.dataset.va === "lire") || ((vue === "qcm" || vue === "exo") && b.dataset.va === "entrainement"))));
  pouce($(".onglets"));
  const m = $("#main");
  m.innerHTML = `<div class="vue">${({sommaire: vueSommaire, lire: vueLire, qcm: vueQcm, exo: vueExo, entrainement: vueEnt, partiel: vuePartiel})[vue](opts)}</div>`;
  ({sommaire: brancherSommaire, lire: brancherLire, qcm: brancherQcm, exo: brancherExo, entrainement: brancherEnt, partiel: brancherPartiel})[vue](opts);
  if(!opts.garderScroll) window.scrollTo({top: 0, behavior: calme ? "auto" : "smooth"});
  $("#notesVue").textContent = nomVue(); chargerNote();
}
const nomVue = () => ({sommaire: "Sommaire", lire: "Lecture", qcm: "QCM chronométré", exo: "Exo", entrainement: "S'entraîner", partiel: "Partiel blanc"})[etat.vue];
function ouvrirNotion(id){ const n = notions[id]; if(!n) return; aller("lire", {ch: n.ch, cible: id}); }

/* ---------- Sommaire : liste des notions (seule à défiler) + schéma des liens ---------- */
function vueSommaire(){
  const nbN = D.chap.reduce((a, c) => a + c.n.length, 0);
  return `<div class="som">
    <nav class="liste" aria-label="Sommaire du cours">
      <div class="liste-haut"><h1>PHP</h1><p>${D.chap.length} chapitres · ${nbN} notions · ${D.qcm.length} questions · ${D.exos.length} exos</p></div>
      <div class="defil">${D.chap.map(c => `<section class="chap" data-ch="${c.o}"><h2><button data-chap="${c.o}"><span class="num">${c.o}</span>${esc(c.t)}</button></h2>
        <ul class="notions">${c.n.map(n => `<li><button data-n="${n.id}"><span class="id">${n.id}</span><span>${esc(n.t)}</span></button></li>`).join("")}</ul></section>`).join("")}</div>
    </nav>
    <div class="droite">
      <div class="portes">
        <button data-porte="lire"><b>${ico.lire}Lire le cours</b><small>Les chapitres en lecture continue</small></button>
        <button data-porte="entrainement"><b>${ico.code}S'entraîner</b><small>QCM chronométrés et exos de code</small></button>
        <button data-porte="partiel"><b>${ico.chrono}Partiel blanc</b><small>QCM puis code, en conditions réelles</small></button>
      </div>
      <section class="detail" id="detail" aria-live="polite"></section>
    </div>
  </div>`;
}
function brancherSommaire(o){
  $("#main").classList.add("plein");
  let fige = o.notion ? {n: o.notion} : null, tSortie = 0;
  const det = $("#detail");
  const marquer = id => {
    $$(".notions button").forEach(b => b.classList.remove("l-pre", "l-prep", "choisie"));
    $$(".chap").forEach(c => c.classList.toggle("sel", !!(fige && fige.c === +c.dataset.ch)));
    if(!id) return;
    const b0 = $(`.notions [data-n="${CSS.escape(id)}"]`); b0 && b0.classList.add("choisie");
    notions[id].pre.forEach(p => { const b = $(`.notions [data-n="${CSS.escape(p)}"]`); b && b.classList.add("l-pre"); });
    prepare(id).forEach(p => { const b = $(`.notions [data-n="${CSS.escape(p)}"]`); b && b.classList.add("l-prep"); });
  };
  const noeud = id => `<button class="noeud" data-go="${id}"><span class="id">${id}</span>${esc(notions[id].t)}<small>ch. ${notions[id].ch} · ${esc(chapDe(notions[id].ch).t)}</small></button>`;
  let montrer = function(sel){
    if(!sel){ det.innerHTML = `<div class="vide ${calme ? "" : "anim-pan"}"><b>Survole une notion</b>Tu verras ici sur quoi elle s'appuie et ce qu'elle prépare. Glisse jusqu'ici pour la lire ou t'exercer dessus.</div>`; marquer(null); return; }
    if(sel.c){
      const c = chapDe(sel.c), ext = [...new Set(c.n.flatMap(n => n.pre).filter(p => notions[p] && notions[p].ch !== c.o).map(p => notions[p].ch))].sort((a, b) => a - b);
      det.innerHTML = `<div class="${calme ? "" : "anim-pan"}" style="display:flex;flex-direction:column;flex:1"><p class="surt">CHAPITRE ${c.o}</p><h2>${esc(c.t)}</h2>
        <ul class="chap-notions">${c.n.map(n => `<li><button data-go="${n.id}"><span class="id">${n.id}</span>${esc(n.t)}</button></li>`).join("")}</ul>
        <p style="margin:0 0 16px;font-size:14px;color:#6d6250">${ext.length ? `S'appuie sur les chapitres ${ext.map(x => `${x} (${esc(chapDe(x).t)})`).join(", ")}.` : "Ne demande aucun autre chapitre."}</p>
        <div class="bas" style="margin-top:auto"><button class="btn creme" data-lire-ch="${c.o}">${ico.lire}Lire le chapitre</button><button class="btn prim" data-exercer-ch="${c.o}">${ico.code}S'exercer sur le chapitre</button></div></div>`;
      marquer(null); return;
    }
    const n = notions[sel.n], pre = n.pre.filter(p => notions[p]), prep = prepare(sel.n);
    const MAX = 5, prepV = prep.slice(0, MAX);
    det.innerHTML = `<div class="${calme ? "" : "anim-pan"}" style="margin:auto 0">
      <p class="surt" style="text-align:center">CHAPITRE ${n.ch} · ${esc(chapDe(n.ch).t).toUpperCase()}</p>
      <div class="schema" id="schema">
        <div class="col g"><h3>S'appuie sur</h3>${pre.length ? pre.map(noeud).join("") : '<p class="rien">Rien : on peut commencer ici.</p>'}</div>
        <div class="col"><div class="noeud centre" id="centre"><span class="id">${n.id}</span>${esc(n.t)}</div></div>
        <div class="col d"><h3>Prépare</h3>${prepV.length ? prepV.map(noeud).join("") + (prep.length > MAX ? `<p class="rien">et ${prep.length - MAX} autre${prep.length - MAX > 1 ? "s" : ""}</p>` : "") : '<p class="rien">Rien d\'autre dans le module.</p>'}</div>
        <svg aria-hidden="true"></svg>
      </div>
      <div class="bas"><button class="btn creme" data-lire="${n.id}">${ico.lire}Lire la notion</button>${n.pasapas.length ? `<button class="btn sombre" data-pap="${n.id}">${ico.pas}Pas à pas</button>` : ""}<button class="btn prim" data-exercer="${n.id}">${ico.code}S'exercer</button></div></div>`;
    marquer(sel.n);
    requestAnimationFrame(traits);
  };
  function traits(){
    const sc = $("#schema"), svg = sc && $("svg", sc), ce = $("#centre"); if(!svg || !ce || getComputedStyle(svg).display === "none") return;
    const R = sc.getBoundingClientRect(), Cr = ce.getBoundingClientRect();
    const cx1 = Cr.left - R.left, cx2 = Cr.right - R.left, cy = Cr.top - R.top + Cr.height / 2;
    let h = "";
    $$(".col.g .noeud", sc).forEach(e => { const r = e.getBoundingClientRect(), x = r.right - R.left, y = r.top - R.top + r.height / 2, m = (x + cx1) / 2; h += `<path class="pre" d="M${x} ${y} C${m} ${y} ${m} ${cy} ${cx1} ${cy}"/>`; });
    $$(".col.d .noeud", sc).forEach(e => { const r = e.getBoundingClientRect(), x = r.left - R.left, y = r.top - R.top + r.height / 2, m = (x + cx2) / 2; h += `<path class="prep" d="M${cx2} ${cy} C${m} ${cy} ${m} ${y} ${x} ${y}"/>`; });
    svg.innerHTML = h;
    $$("path", svg).forEach(p => p.style.setProperty("--l", Math.ceil(p.getTotalLength())));
  }
  const ro = new ResizeObserver(() => traits()); ro.observe(det);
  $$(".notions button").forEach(b => {
    const id = b.dataset.n;
    b.addEventListener("mouseenter", () => { clearTimeout(tSortie); if(!fige || fige.n !== id) montrer({n: id}); });
    b.addEventListener("focus", () => { if(!fige) montrer({n: id}); });
    b.onclick = () => { fige = {n: id}; montrer(fige); };
  });
  let vue = null;
  const montrer0 = montrer; montrer = sel => { vue = sel; montrer0(sel); };
  $(".defil").addEventListener("mouseleave", () => { clearTimeout(tSortie); tSortie = setTimeout(() => { fige = null; montrer(null); }, 260); });
  $(".droite").addEventListener("mouseenter", () => { clearTimeout(tSortie); if(vue) fige = vue; });
  $$("[data-chap]").forEach(b => b.onclick = () => { fige = {c: +b.dataset.chap}; montrer(fige); });
  det.addEventListener("click", e => {
    const g = e.target.closest("[data-go]"); if(g){ fige = {n: g.dataset.go}; montrer(fige); const b = $(`.notions [data-n="${CSS.escape(g.dataset.go)}"]`); b && b.scrollIntoView({block: "nearest", behavior: calme ? "auto" : "smooth"}); return; }
    const l = e.target.closest("[data-lire]"); if(l){ ouvrirNotion(l.dataset.lire); return; }
    const pp = e.target.closest("[data-pap]"); if(pp){ pasAPas(pp.dataset.pap); return; }
    const x = e.target.closest("[data-exercer]"); if(x){ const n = notions[x.dataset.exercer]; etat.ent.chaps = new Set([n.ch]); etat.ent.notion = n.id; aller("entrainement"); return; }
    const xc = e.target.closest("[data-exercer-ch]"); if(xc){ etat.ent.chaps = new Set([+xc.dataset.exercerCh]); etat.ent.notion = null; aller("entrainement"); }
  });
  $$("[data-porte]").forEach(b => b.onclick = () => b.dataset.porte === "partiel" ? aller("entrainement", {versPartiel: true}) : aller(b.dataset.porte, {ch: 1}));
  montrer(fige);
  if(fige && fige.n){ const b = $(`.notions [data-n="${CSS.escape(fige.n)}"]`); b && b.scrollIntoView({block: "center"}); }
  nettoyer = () => { ro.disconnect(); $("#main").classList.remove("plein"); };
}

/* ---------- Pas à pas : fenêtre à part (comme follow_along.exe de l'ancien site), pièce partagée followAlong ---------- */
function pasAPas(id){
  const n = notions[id]; if(!n || !n.pasapas.length || !P.followAlong) return;
  const dlg = document.createElement("dialog");
  dlg.className = "pap-fen" + (calme ? "" : " anim");
  dlg.setAttribute("aria-label", "Pas à pas · " + n.id + " " + n.t);
  dlg.innerHTML = `<div class="pap-barre"><span class="pap-fic">pas_a_pas.php</span><span class="pap-nom"><b>${esc(n.id)}</b> ${esc(n.t)}</span><span class="pap-compte" aria-live="polite"></span><button class="pap-x" aria-label="Fermer">×</button></div>
    <div class="pap-corps"></div>`;
  $("#php").appendChild(dlg);
  const corps = $(".pap-corps", dlg), compte = $(".pap-compte", dlg);
  const majCompte = () => { const pts = $$(".pap-points i", corps), k = pts.findIndex(i => i.classList.contains("on")); compte.textContent = pts.length ? `écran ${k + 1} sur ${pts.length}` : ""; };
  new MutationObserver(majCompte).observe(corps, {childList: true});
  const fermer = () => { dlg.close(); };
  dlg.addEventListener("close", () => { document.removeEventListener("keydown", fleches); dlg.remove(); });
  $(".pap-x", dlg).onclick = fermer;
  dlg.addEventListener("click", e => { if(e.target === dlg) fermer(); });
  const fleches = e => {
    if(!dlg.open) return;
    if(e.key === "Escape"){ e.preventDefault(); fermer(); return; }   // sans attendre l'événement « cancel » du navigateur
    if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    const b = e.key === "ArrowRight" ? $("[data-pap=suiv]", corps) : e.key === "ArrowLeft" ? $("[data-pap=prec]", corps) : null;
    if(b && !b.disabled){ e.preventDefault(); b.click(); }
  };
  document.addEventListener("keydown", fleches);
  P.followAlong.monter(corps, {notion: n.brut, module: MOD, nomModule: "PHP",
    journal: {ajouter: ev => noter(ev)},
    surFin: () => { fermer(); toast(`Pas à pas ${n.id} terminé.`); }});
  dlg.showModal();
  majCompte();
}

/* ---------- Lecture d'un chapitre ---------- */
function vueLire(o){
  const c = chapDe(o.ch || (o.cible && notions[o.cible] && notions[o.cible].ch) || 1) || D.chap[0];
  etat.chLu = c.o;
  const prec = chapDe(c.o - 1), suiv = chapDe(c.o + 1);
  return `<div class="lire">
    <nav class="toc" aria-label="Notions du chapitre"><div class="chn">${prec ? `<button data-lire-ch="${prec.o}">← ch. ${prec.o}</button>` : "<span></span>"}${suiv ? `<button data-lire-ch="${suiv.o}">ch. ${suiv.o} →</button>` : ""}</div><h2>${c.o} · ${esc(c.t)}</h2>
      <ol>${c.n.map(n => `<li><button data-aller="${n.id}">${n.id} ${esc(n.t)}</button></li>`).join("")}</ol></nav>
    <article class="papier">${c.n.map(n0 => { const n = notions[n0.id]; return `
      <section id="n-${n.id.replace(".", "-")}" data-id="${n.id}">
        <h2><span class="id">${n.id}</span>${esc(n.t)}</h2>
        <p class="apui">${n.pre.length ? `S'appuie sur ${n.pre.map(p => `<button data-notion="${p}">${p} ${esc(notions[p] ? notions[p].t : "")} (ch. ${notions[p] ? notions[p].ch : "?"})</button>`).join(", ")}` : "Aucun prérequis."}</p>
        ${n.sert ? `<p class="sert">${inline(n.sert)}</p>` : ""}
        ${md(n.corps)}
        ${n.bloques ? `<details><summary>Si tu bloques</summary>${md(n.bloques.rappel || "")}${md(n.bloques.autre || "")}</details>` : ""}
        ${n.pasapas.length ? `<button class="pap-lancer" data-pap="${n.id}"><span class="pap-ico">${ico.pas}</span><span><b>Pas à pas · ${n.pasapas.length} écrans</b><small>La notion expliquée écran par écran${n.pasapas.some(e => e.q) ? ", avec des mini-exercices" : ""}</small></span><span class="pap-go" aria-hidden="true">→</span></button>` : ""}
        <div class="suite">S'entraîner sur ${n.id} : <button data-qcm="${n.id}">QCM chronométré</button><button data-exo="${n.id}">exos</button></div>
      </section>`; }).join("")}</article>
  </div>`;
}
function brancherLire(o){
  $$("[data-aller]").forEach(b => b.onclick = () => { const s = $("#n-" + b.dataset.aller.replace(".", "-")); s && s.scrollIntoView({behavior: calme ? "auto" : "smooth"}); });
  $$(".papier [data-pap]").forEach(b => b.onclick = () => pasAPas(b.dataset.pap));
  $$("[data-qcm]").forEach(b => b.onclick = () => lancerQcm({notion: b.dataset.qcm, chaps: [notions[b.dataset.qcm].ch], n: 6}));
  $$("[data-exo]").forEach(b => b.onclick = () => { const id = b.dataset.exo, ch = notions[id].ch;
    let ids = D.exos.filter(x => notionsItem(D.items[x]).has(id)); if(!ids.length) ids = D.exos.filter(x => D.items[x]._o === ch);
    lancerExos(ids); });
  const io = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ const id = e.target.dataset.id; $$("[data-aller]").forEach(b => b.classList.toggle("ici", b.dataset.aller === id)); } }), {rootMargin: "-30% 0px -60% 0px"});
  $$(".papier section").forEach(s => io.observe(s));
  nettoyer = () => io.disconnect();
  if(o.cible){ const s = $("#n-" + o.cible.replace(".", "-")); if(s) setTimeout(() => s.scrollIntoView({behavior: calme ? "auto" : "smooth"}), calme ? 0 : 250); }
}
function reponseTexte(rep){
  if(!rep) return "";
  if(rep.type === "choix") return [].concat(rep.bon).join(" · ");
  if(rep.type === "fragments") return (rep.attendu || []).map(x => "`" + x + "`").join(" · ");
  const a = (rep.accepte && rep.accepte[0]) ?? rep.exemple ?? rep.attendu ?? "";
  return "`" + a + "`";
}

/* ---------- QCM chronométré ---------- */
function banqueQcm({chaps, notion, niv}){
  let b = D.qcm.filter(id => { const it = D.items[id]; return (!chaps || chaps.includes(it._o)) && (!niv || niv.includes(it.niveau)); });
  if(notion){ const f = b.filter(id => notionsItem(D.items[id]).has(notion)); if(f.length >= 3) b = f; }
  return b;
}
function lancerQcm({chaps, notion, niv, n = 10, partiel = null}){
  const ids = melanger(banqueQcm({chaps, notion, niv})), qs = [];
  if(!ids.length){ toast("Aucune question pour cette sélection."); return; }
  while(qs.length < n) qs.push(...ids);
  const choisis = qs.slice(0, n).map(id => {
    const inst = P.lecteur.instance(D.items[id], null, true);
    const e = inst.etapes[0];
    return {id, q: e.question, rep: e.rep, corr: e.corrige, niv: inst.niveau};
  });
  etat.serie = {qs: choisis, i: 0, ok: 0, notion, partiel, res: [], av: etatMod(false), chaps, niv};
  aller("qcm");
}
function vueQcm(){
  const s = etat.serie, q = s.qs[s.i];
  if(s.i >= s.qs.length){
    const rates = s.res.filter(r => !r.bon), ap = etatMod(false);
    if(s.partiel && etat.run) etat.run.qcm = {ok: s.ok, n: s.qs.length, rates};
    return `<div class="qcm"><div class="carte bilan"><div class="gros">${s.ok} / ${s.qs.length}</div>
      <div class="gains">${s.partiel ? "" : eloTexte(s.av, ap) + xpTexte(s.av, ap)}</div>
      <p>${s.partiel ? "Partie QCM du partiel blanc terminée. Place au code, en conditions réelles." : "Série terminée."}</p>
      ${!s.partiel && rates.length ? `<div class="revoir"><h3>À revoir (${rates.length})</h3>${rates.map(r => `<details><summary>${r.temps ? '<span class="tps">temps écoulé</span>' : ""}${inline(r.q.q.split("\n")[0])}</summary><div class="question">${md(r.q.q)}</div><p class="att">Bonne réponse : ${inline(reponseTexte(r.q.rep))}</p><div class="corr">${md(r.q.corr || "")}</div></details>`).join("")}</div>` : !s.partiel ? '<p style="color:var(--ok)">Aucune erreur sur cette série.</p>' : ""}
      <div class="qbas" style="justify-content:center">${s.partiel ? `<button class="btn prim" id="vers-code">${ico.code}Passer au code</button>` : `<button class="btn sombre" id="encore">Encore une série</button><button class="btn prim" id="vers-exo">${ico.code}Passer aux exos</button>`}</div></div></div>`;
  }
  const multi = q.rep.type === "choix" && Array.isArray(q.rep.bon);
  let corps;
  if(q.rep.type === "choix"){
    const opts = melanger([].concat(q.rep.bon).map(t => ({t, bon: 1})).concat((q.rep.pieges || []).map(p => ({t: p.t, bon: 0, pourquoi: p.pourquoi}))));
    s.opts = opts;
    corps = `<div class="choix" role="group">${opts.map((o, k) => `<button data-k="${k}"><span class="k">${k + 1}</span><span>${inline(o.t)}</span></button>`).join("")}</div>${multi ? '<div class="qbas"><button class="btn prim" id="valider-multi">Valider</button></div>' : ""}`;
  } else corps = `<div id="champ"></div><div class="qbas"><button class="btn prim" id="valider-champ">Valider</button></div>`;
  const avecQuestion = q.rep.type === "fragments";
  return `<div class="qcm">
    <div class="qhaut"><span>${s.partiel ? "Partiel blanc · " : ""}Question ${s.i + 1} / ${s.qs.length} · ${NOMNIV[q.niv] || ""}</span><span class="esp"></span><span>${multi ? "plusieurs réponses · touches 1 à 4 puis Entrée" : q.rep.type === "choix" ? "touches 1 à 4" : ""}</span><span class="secs" id="sec">${D.chrono}</span></div>
    <div class="chrono" id="chrono"><i></i></div>
    <div class="carte">${avecQuestion ? "" : `<div class="question">${md(q.q)}</div>`}${corps}<div id="verdict"></div></div>
  </div>`;
}
function brancherQcm(){
  const s = etat.serie;
  if(s.i >= s.qs.length){
    const vc = $("#vers-code"); if(vc) vc.onclick = () => partielCode();
    const e = $("#encore"); if(e) e.onclick = () => lancerQcm({chaps: s.chaps, notion: s.notion, niv: s.niv, n: s.qs.length});
    const v = $("#vers-exo"); if(v) v.onclick = () => lancerExos(D.exos.filter(id => !s.chaps || s.chaps.includes(D.items[id]._o)));
    return;
  }
  const q = s.qs[s.i], barre = $("#chrono i"), sec = $("#sec");
  const DUREE = D.chrono * 1000, t0 = performance.now(); let fini = false, raf = 0, champ = null;
  const tic = () => { if(fini) return; const r = Math.max(0, 1 - (performance.now() - t0) / DUREE); barre.style.transform = `scaleX(${r})`; sec.textContent = Math.ceil(r * D.chrono); $("#chrono").classList.toggle("urgent", r < .2); if(r <= 0) return conclure(0, true); raf = requestAnimationFrame(tic); };
  raf = requestAnimationFrame(tic);
  const coches = new Set();
  function conclure(score, temps, msg){
    if(fini) return; fini = true; cancelAnimationFrame(raf);
    const bon = score >= 1;
    if(bon) s.ok++;
    s.res.push({q, bon, temps});
    noter({q: q.id, ok: bon ? 1 : 0, s: score, mo: s.partiel ? "dst" : "libre"});
    $$(".choix button").forEach(b => { b.disabled = true; const o = s.opts[+b.dataset.k]; if(o.bon) b.classList.add("bon"); else if(coches.has(+b.dataset.k)) b.classList.add("faux"); });
    if(champ){ $("#champ").dataset.fige = "1"; $$("#champ input, #champ button").forEach(x => x.disabled = true); const vb = $("#valider-champ"); vb && vb.remove(); }
    if(s.partiel){ $("#verdict").innerHTML = `<div class="qbas"><button class="btn prim" id="suivante">${s.i + 1 < s.qs.length ? "Question suivante" : "Fin des QCM"} <span style="opacity:.6;font-weight:400">(Entrée)</span></button></div>`; }
    else {
      const bonTxt = q.rep.type === "choix" ? "" : `<p>Réponse attendue : ${inline(reponseTexte(q.rep))}</p>`;
      $("#verdict").innerHTML = `<div class="verdict ${bon ? "ok" : "ko"}"><b>${bon ? "Juste." : temps ? "Temps écoulé." : score > 0 ? "En partie juste." : "Pas tout à fait."}</b>${msg ? `<p>${esc(msg)}</p>` : ""}${bonTxt}<div class="corr">${md(q.corr || "")}</div></div>
        <div class="qbas"><button class="btn prim" id="suivante">${s.i + 1 < s.qs.length ? "Question suivante" : "Voir le bilan"} <span style="opacity:.6;font-weight:400">(Entrée)</span></button></div>`;
    }
    $("#suivante").focus();
    $("#suivante").onclick = () => { s.i++; aller("qcm", {garderScroll: false}); };
  }
  if(q.rep.type === "choix"){
    const multi = Array.isArray(q.rep.bon);
    $$(".choix button").forEach(b => b.onclick = () => {
      const k = +b.dataset.k;
      if(multi){ coches.has(k) ? coches.delete(k) : coches.add(k); b.classList.toggle("coche"); return; }
      coches.add(k); conclure(s.opts[k].bon ? 1 : 0, false);
    });
    const vm = $("#valider-multi"); if(vm) vm.onclick = () => {
      const nbBons = s.opts.filter(o => o.bon).length || 1, b = [...coches].filter(k => s.opts[k].bon).length, m = coches.size - b;
      conclure(Math.max(0, (b - m) / nbBons), false); };
  } else {
    P.rep.creer($("#champ"), q.rep, {question: q.q, surValider: () => $("#valider-champ") && $("#valider-champ").click()}).then(ch => { champ = ch; });
    $("#valider-champ").onclick = async () => { if(!champ || fini) return; const r = await champ.corriger(); conclure(r.score, false, r.score < 1 ? r.msg : ""); };
  }
  const clavier = e => {
    if(fini && e.key === "Enter" && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)){ e.preventDefault(); $("#suivante") && $("#suivante").click(); return; }
    if(fini || q.rep.type !== "choix" || e.ctrlKey || e.metaKey || e.altKey) return;
    const m = /^(?:Digit|Numpad)([1-9])$/.exec(e.code || "") || /^([1-9])$/.exec(e.key);
    if(m){ const b = $(`.choix button[data-k="${+m[1] - 1}"]`); if(b){ e.preventDefault(); b.click(); } return; }
    if(e.key === "Enter" && Array.isArray(q.rep.bon)){ e.preventDefault(); $("#valider-multi").click(); }
  };
  document.addEventListener("keydown", clavier);
  nettoyer = () => { fini = true; cancelAnimationFrame(raf); document.removeEventListener("keydown", clavier); };
}

/* ---------- Exos : série, exo de code au format du prof, lecteur partagé pour les autres ---------- */
function lancerExos(ids, opts = {}){
  ids = ids.filter(id => D.items[id]);
  if(!ids.length){ toast("Aucun exo pour cette sélection."); return; }
  const serie = P.lecteur.ordonner(ids, D.items, etatsItems());
  etat.exos = {serie, pos: 0, dst: !!opts.dst};
  aller("exo", {id: serie[0]});
}
const cleBrouillon = id => "bic2.next.php.code." + id;
function vueExo(o){
  const id = o.id, it0 = D.items[id], dst = !!(etat.exos && etat.exos.dst);
  const x = P.lecteur.instance(it0, null, false);
  etat.exo = {id, x, dst, r: nid(), etape: -1, ouvert: false, indices: {}, faits: new Set(), finalFait: false, aide: false, av: etatMod(false), seches: new Set(), tentes: new Set()};
  const serie = etat.exos ? etat.exos.serie : [id], et = etatsItems();
  const tete = `<div class="exo-haut"><h1>${esc(x.titre || "Exo")}</h1>
    ${dst ? "" : `<div class="niv" id="niv" role="group" aria-label="Difficulté"><span class="pouce"></span>${[1, 2, 3].map(n => `<button data-n="${n}" aria-pressed="${x.niveau === n}">${NOMNIV[n]}</button>`).join("")}</div>
    <div class="choisir"><button class="btn sombre" id="choisirBtn" aria-expanded="false">Choisir</button><div class="liste-exos" id="listeExos">${serie.map(k => `<button data-exo="${k}"><span>${esc(D.items[k].titre || k)}</span><small>${NOMNIV[D.items[k].niveau]} · ch. ${D.items[k]._o} · ${k === id ? "en cours" : ({reussi: "réussi", partiel: "à reprendre"})[et[k]] || "neuf"}</small></button>`).join("")}</div></div>`}
  </div>
  <p class="exo-meta"><span class="pastille">ch. ${x._o} · ${esc(chapDe(x._o).t)}</span>${x.source ? `<span>${esc(x.source)}</span>` : ""}</p>`;
  if(!estCode(x)) return `${dst ? bandeDst() : ""}${tete}<div class="lecteur-php" id="lecteurZone"></div><div id="navExo"></div>`;
  const tests = x.final.rep.tests, visibles = tests.filter(t => !t.cache);
  const valeur = v => esc(P.rep.code ? P.rep.code.valeurPHP(v) : JSON.stringify(v));
  return `${dst ? bandeDst() : ""}${tete}
  <div class="exo">
    <div class="enonce">
      ${md(x.enonce)}
      <p style="margin:14px 0 4px;font-weight:600">Exemples</p>
      <table><thead><tr><th>Entrées</th><th>Sortie</th></tr></thead><tbody>${visibles.map(t => `<tr><td>${Object.entries(t.v).map(([k, v]) => `<span class="var">${esc(k)}</span> = ${valeur(v)}`).join("<br>")}${t.fichiers ? Object.entries(t.fichiers).map(([f, c]) => `<br><small>fichier <code>${esc(f)}</code> : ${esc(String(c).replace(/\n/g, " ⏎ "))}</small>`).join("") : ""}</td><td><span class="sortie-att">${esc(t.sortie)}</span></td></tr>`).join("")}</tbody></table>
      <p style="font-size:13px;color:var(--doux)">Les entrées sont déjà dans des variables : ton programme commence directement par la logique. ${tests.some(t => t.cache) ? "Un test de plus, caché, vérifie un autre cas." : ""}</p>
      ${dst ? "" : `<div class="guide"><button class="btn sombre" id="bloque">Je bloque : voir les étapes</button><div id="guideZone"></div></div>`}
    </div>
    <div class="edit-col">
      <div class="editeur">
        <div class="ed-bar"><span class="f">index.php</span><span class="esp"></span><button id="reinit" title="Revenir au code de départ">Réinitialiser</button></div>
        <div class="ed" id="ed"><div class="num" id="num" aria-hidden="true"></div><div class="zone"><pre aria-hidden="true"><code id="hl"></code></pre><textarea id="code" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Ton code PHP"></textarea></div></div>
      </div>
      <div class="ed-act"><button class="btn sombre" id="executer">${ico.play}Exécuter</button><button class="btn prim" id="valider">Valider (tous les tests)</button><span class="aide">Ctrl + Entrée pour exécuter · Tab pour indenter</span></div>
      <div class="resultats" id="resultats"><h3>Résultats</h3><p class="vide">« Exécuter » lance ton code sur le premier exemple et montre ce qu'il affiche. « Valider » lance tous les tests.</p></div>
      <div id="bilanExo"></div>
    </div>
  </div>`;
}
const bandeDst = () => `<div class="dst-band">${ico.chrono}<span><b>Partiel blanc · code</b> · conditions réelles : ni guidage ni cours.</span><span class="secs" id="dstSec">--:--</span></div>`;

function messagePHP(err, ligne){ return P.rep.code ? P.rep.code.messagePHP(err, ligne) : String(err || ""); }
async function executer(code, t){
  await P.rep.charger("php");
  const C = P.rep.code;
  return C.executerPHP({code: C.injecter(code, C.declarations(t.v)), get: t.get, post: t.post, fichiers: t.fichiers, lire: Object.keys(t.fichiersApres || {})});
}
const memeFichier = (a, b) => String(a ?? "").replace(/\r/g, "").replace(/\s+$/, "") === String(b ?? "").replace(/\r/g, "").replace(/\s+$/, "");

function brancherExo(o){
  const E = etat.exo, x = E.x;
  navExo();
  if(E.dst) demarrerDst();
  const niv = $("#niv");
  if(niv){ requestAnimationFrame(() => pouce(niv)); $$("button", niv).forEach(b => b.onclick = () => {
    const n = +b.dataset.n, s = etat.exos, cand = s.serie.find(k => D.items[k].niveau === n && k !== E.id);
    if(!cand){ toast(`Pas d'autre exo ${NOMNIV[n].toLowerCase()} dans cette sélection.`); return; }
    $$("button", niv).forEach(z => z.setAttribute("aria-pressed", String(z === b))); pouce(niv);
    setTimeout(() => aller("exo", {id: cand, garderScroll: true}), calme ? 0 : 380); }); }
  const cb = $("#choisirBtn"), le = $("#listeExos");
  if(cb){ cb.onclick = e => { e.stopPropagation(); const o2 = le.classList.toggle("ouvert"); cb.setAttribute("aria-expanded", o2); };
    $$("button", le).forEach(b => b.onclick = () => { const s = etat.exos; s.pos = s.serie.indexOf(b.dataset.exo); aller("exo", {id: b.dataset.exo, garderScroll: true}); });
    const fermer = e => { if(!e.target.closest(".choisir")){ le.classList.remove("ouvert"); cb.setAttribute("aria-expanded", "false"); } };
    document.addEventListener("click", fermer); const n0 = nettoyer; nettoyer = () => { n0(); document.removeEventListener("click", fermer); }; }

  if(!estCode(x)){
    const zone = $("#lecteurZone");
    const L = P.lecteur.monter(zone, {module: MOD, chapitres: D.chapitres, catalogue: D.ctx.cat, evs: () => D.ctx.evs, journal: D.J, items: [E.id], ouvrir: E.id,
      mode: E.dst ? "dst" : "entrainement", cacheElo: D.ctx.cacheElo, nomModule: () => "PHP",
      surBilan: r => { HUB.rafraichir && HUB.rafraichir(D.J.session()); finExo(r.res); }});
    const n0 = nettoyer; nettoyer = () => { n0(); L && L.detruire && L.detruire(); };
    return;
  }

  /* ---- éditeur ---- */
  const ta = $("#code"), hlc = $("#hl"), num = $("#num"), depart = x.final.rep.depart || "<?php\n\n";
  let ligneErr = 0;
  ta.value = (!E.dst && LS.get(cleBrouillon(E.id))) || depart;
  const rendre = () => { hlc.innerHTML = hl(ta.value) + "\n"; const n = ta.value.split("\n").length; num.innerHTML = Array.from({length: n}, (_, i) => i + 1 === ligneErr ? `<span class="err">${i + 1}</span>` : i + 1).join("\n"); };
  rendre();
  ta.addEventListener("input", () => { ligneErr = 0; rendre(); if(!E.dst) LS.set(cleBrouillon(E.id), ta.value); });
  ta.addEventListener("scroll", () => { $("#ed pre").scrollTop = ta.scrollTop; $("#ed pre").scrollLeft = ta.scrollLeft; });
  const PAIRES = {"(": ")", "[": "]", "{": "}", '"': '"', "'": "'"};
  ta.addEventListener("keydown", e => {
    const v = ta.value, a = ta.selectionStart, b = ta.selectionEnd;
    const poser = (txt, curseur) => { ta.setRangeText(txt, a, b, "end"); if(curseur != null) ta.selectionStart = ta.selectionEnd = curseur; ta.dispatchEvent(new Event("input")); };
    if((e.ctrlKey || e.metaKey) && e.key === "Enter"){ e.preventDefault(); $("#executer").click(); return; }
    if(e.key === "Tab"){
      e.preventDefault();
      const debut = v.lastIndexOf("\n", a - 1) + 1;
      if(e.shiftKey){ const l = v.slice(debut); const n = (l.match(/^ {1,4}/) || [""])[0].length; if(n){ ta.setRangeText("", debut, debut + n, "end"); ta.selectionStart = ta.selectionEnd = Math.max(debut, a - n); ta.dispatchEvent(new Event("input")); } }
      else poser("    ");
      return;
    }
    if(e.key === "Enter"){
      e.preventDefault();
      const debut = v.lastIndexOf("\n", a - 1) + 1, ind = (v.slice(debut).match(/^ */) || [""])[0], av = v[a - 1], ap = v[a];
      if(av === "{" && ap === "}") poser("\n" + ind + "    \n" + ind, a + 1 + ind.length + 4);
      else poser("\n" + ind + (av === "{" ? "    " : ""));
      return;
    }
    if(e.key === "}" && a === b){ const debut = v.lastIndexOf("\n", a - 1) + 1; const avant = v.slice(debut, a); if(/^ {4,}$/.test(avant)){ e.preventDefault(); ta.setRangeText("}", a - 4, a, "end"); ta.dispatchEvent(new Event("input")); return; } }
    if([")", "]", "}", '"', "'"].includes(e.key) && a === b && v[a] === e.key){ e.preventDefault(); ta.selectionStart = ta.selectionEnd = a + 1; return; }
    if(PAIRES[e.key]){
      if((e.key === '"' || e.key === "'") && /\w/.test(v[a - 1] || "")) return;
      e.preventDefault(); const sel = v.slice(a, b); ta.setRangeText(e.key + sel + PAIRES[e.key], a, b, "end"); ta.selectionStart = ta.selectionEnd = a + 1 + sel.length; ta.dispatchEvent(new Event("input")); return;
    }
    if(e.key === "Backspace" && a === b && PAIRES[v[a - 1]] && v[a] === PAIRES[v[a - 1]]){ e.preventDefault(); ta.setRangeText("", a - 1, a + 1, "end"); ta.dispatchEvent(new Event("input")); }
  });
  $("#reinit").onclick = () => { ta.value = depart; ta.dispatchEvent(new Event("input")); ta.focus(); toast("Code de départ remis."); };

  const tests = x.final.rep.tests, brut = !!x.final.rep.vars;
  const R = $("#resultats");
  let charge = !!(P.rep.code && P.rep.code.pret);
  const enCharge = () => charge ? "" : `<div class="charge" id="charge"><span>Premier lancement : PHP se charge dans ton navigateur (20 Mo, une seule fois)…</span><span class="barre"><i></i></span></div>`;
  let tChar = 0; const animerCharge = () => { const i = $("#charge i"); if(!i) return; let p = 5; clearInterval(tChar); tChar = setInterval(() => { p = Math.min(92, p + (95 - p) * .06); i.style.width = p + "%"; }, 300); };
  async function lancer(ids, titre){
    const code = ta.value;
    R.innerHTML = `<h3>${titre}</h3>${enCharge()}<p class="vide">Exécution…</p>`; animerCharge();
    const res = [];
    for(const k of ids){
      const t = tests[k], r = await executer(code, t);
      let ok = r.ok && !r.err && (t.sortie == null || (brut ? P.rep.code.memeSortieBrute(r.out, t.sortie) : P.rep.code.memeSortie(r.out, t.sortie, x.final.rep)));
      for(const f of Object.keys(t.fichiersApres || {})) if(ok && !memeFichier((r.fichiers || {})[f], t.fichiersApres[f])) ok = false;
      res.push({k, t, r, ok});
    }
    charge = true; clearInterval(tChar);
    return res;
  }
  const entrees = t => Object.entries(t.v || {}).map(([a, b]) => `${a} = ${esc(P.rep.code.valeurPHP(b))}`).join(", ");
  const blocTest = ({k, t, r, ok}, nom) => `<div class="test ${ok ? "ok" : "ko"}"><div class="l1">${ok ? ico.ok : ico.ko}${nom} ${t.cache ? "(caché)" : ""}<span style="font-weight:400;color:var(--doux);margin-left:auto;font-family:var(--f-code);font-size:12px">${t.cache ? "" : entrees(t)}</span></div>
    ${!r.ok || r.err ? `<div class="msg-err">${esc(messagePHP(r.err || r.out, r.ligne))}</div>` : ok || t.cache ? "" : `<div class="cmp"><div><small>Attendu</small><pre>${esc(t.sortie)}</pre></div><div><small>Ton programme affiche</small><pre>${esc(r.out) || " "}</pre></div></div>`}</div>`;
  const marquerErr = res => { const e = res.find(z => (!z.r.ok || z.r.err) && z.r.ligne); ligneErr = e ? e.r.ligne : 0; rendre(); };

  $("#executer").onclick = async () => {
    await P.rep.charger("php");
    const t0 = tests.find(t => !t.cache) || tests[0];
    const res = await lancer([tests.indexOf(t0)], "Exécution sur le premier exemple"), z = res[0];
    marquerErr(res);
    R.innerHTML = `<h3>Exécution · <span style="font-weight:400;font-family:var(--f-texte);font-size:13px;color:var(--doux)">${entrees(z.t)}</span></h3>
      ${z.r.ok && !z.r.err ? `<div class="sortie-brute"><pre>${esc(z.r.out) || " "}</pre></div>` : `<div class="msg-err">${esc(messagePHP(z.r.err || z.r.out, z.r.ligne))}</div>`}`;
  };
  async function valider(ids, titre, etape){
    await P.rep.charger("php");
    const res = await lancer(ids, titre); marquerErr(res);
    const nb = res.filter(z => z.ok).length, tout = nb === ids.length;
    const score = nb / (ids.length || 1);
    if(E.dst){ R.innerHTML = `<p class="vide">Réponse enregistrée. Tu peux encore la modifier avant la fin du temps ; seule la première validation compte.</p>`; }
    else R.innerHTML = `${tout ? `<div class="bravo">${ico.ok}<span><b>${etape == null ? "Tous les tests passent." : "Étape réussie."}</b> ${etape == null ? "" : "Passe à la suivante quand tu veux."}</span></div>` : ""}
      <h3>${titre}<span style="font-family:var(--f-texte);font-weight:500">${nb} / ${ids.length}</span></h3><div class="tests">${res.filter(z => E.dst ? false : true).map(z => blocTest(z, z.t.cache ? "Test" : "Test " + (z.k + 1))).join("")}</div>`;
    return {tout, score};
  }
  $("#valider").onclick = async () => {
    const {tout, score} = await valider(tests.map((_, k) => k), "Validation");
    if(!E.finalFait){ E.finalFait = true; noter({q: E.id, e: "f", ok: tout ? 1 : 0, s: score, r: E.r, mo: E.dst ? "dst" : E.aide ? "guide" : "libre"}); }
    if(E.dst){
      if(etat.run && etat.run.exos[E.id] == null) etat.run.exos[E.id] = score;
      const fin = etat.exos.pos + 1 >= etat.exos.serie.length;
      R.insertAdjacentHTML("beforeend", `<div class="qbas" style="justify-content:flex-start"><button class="btn prim" data-suivant>${fin ? "Bilan du partiel" : "Exo suivant"}</button></div>`);
      $("[data-suivant]", R).onclick = () => { clearInterval(tDst); exoSuivant(); };
      return;
    }
    if(tout || E.finalFait) bilanExo(score);
  };

  /* ---- guidage ---- */
  const zone = $("#guideZone");
  const dessinerGuide = () => {
    zone.innerHTML = `${x.guidage ? `<div style="margin:12px 0 0;font-size:14px"><b>Plan d'attaque.</b> ${md(x.guidage).replace(/^<p>|<\/p>$/g, "")}</div>` : ""}<ol class="plan">${x.etapes.map((s, k) => `
      <li class="${E.faits.has(k) ? "fait" : ""} ${E.etape === k ? "cours ouvert" : ""}"><button data-et="${k}" aria-expanded="${E.etape === k}"><span class="pas">${k + 1}</span><span>${inline(s.plan || "Étape " + (k + 1))}</span></button>
      <div class="repli"><div><div class="det">${s.consigne ? md(s.consigne) : ""}
        ${s.rep && s.rep.depuis === "final" ? "" : `<div class="question">${md(s.question || "")}</div><div class="etape-rep" id="rep-${k}"></div>`}
        <div class="outils">${s.rep && s.rep.depuis === "final" ? `<button data-tester="${k}">Tester cette étape</button>` : `<button data-repondre="${k}">Valider la réponse</button>`}${(s.indices || []).length ? `<button data-ind="${k}">${(E.indices[k] || 0) < Math.min(2, s.indices.length) ? `Indice ${(E.indices[k] || 0) + 1}/${Math.min(2, s.indices.length)}` : "Indices vus"}</button>` : ""}<button data-secher="${k}">Voir la solution de l'étape</button></div>
        ${Array.from({length: E.indices[k] || 0}, (_, j) => `<div class="indice">${md(s.indices[j])}</div>`).join("")}
        <div id="sol-${k}"></div>
      </div></div></div></li>`).join("")}</ol>`;
    const champs = {};
    x.etapes.forEach((s, k) => { if(!(s.rep && s.rep.depuis === "final")) P.rep.creer($("#rep-" + k), s.rep, {question: s.question, surValider: () => { const b = $(`[data-repondre="${k}"]`); b && b.click(); }}).then(ch => { champs[k] = ch; }); });
    $$("[data-et]", zone).forEach(b => b.onclick = () => { const k = +b.dataset.et; E.etape = E.etape === k ? -1 : k; $$(".plan li", zone).forEach((li, j) => { li.classList.toggle("ouvert", E.etape === j); li.classList.toggle("cours", E.etape === j); li.firstElementChild.setAttribute("aria-expanded", E.etape === j); }); });
    $$("[data-ind]", zone).forEach(b => b.onclick = () => { const k = +b.dataset.ind; E.indices[k] = Math.min(2, (E.indices[k] || 0) + 1); dessinerGuide(); });
    $$("[data-secher]", zone).forEach(b => b.onclick = () => { const k = +b.dataset.secher;
      $("#sol-" + k).innerHTML = `<div style="margin-top:8px">${md(x.etapes[k].corrige || "")}</div><p style="font-size:13px;color:var(--doux);margin:6px 0 0">Étape comptée à 0 si tu la sèches. Recopie-la et comprends-la avant de passer à la suite.</p>`;
      if(!E.tentes.has(k) && !x.etapes[k].guide){ E.tentes.add(k); noter({q: E.id, e: k, ok: 0, h: E.indices[k] || 0, r: E.r, mo: "guide"}); } });
    const etapeFaite = k => { E.faits.add(k); E.etape = k + 1 < x.etapes.length ? k + 1 : -1; dessinerGuide(); };
    $$("[data-tester]", zone).forEach(b => b.onclick = async () => { const k = +b.dataset.tester, s = x.etapes[k];
      const {tout, score} = await valider([].concat(s.rep.tests || []), `Étape ${k + 1} · ${s.plan || ""}`, k);
      if(!E.tentes.has(k) && !s.guide){ E.tentes.add(k); noter({q: E.id, e: k, ok: tout ? 1 : 0, s: score, h: E.indices[k] || 0, r: E.r, mo: "guide"}); }
      if(tout) etapeFaite(k); });
    $$("[data-repondre]", zone).forEach(b => b.onclick = async () => { const k = +b.dataset.repondre, s = x.etapes[k], ch = champs[k]; if(!ch) return;
      const r = await ch.corriger(s.erreurs);
      if(!E.tentes.has(k) && !s.guide){ E.tentes.add(k); noter({q: E.id, e: k, ok: r.ok ? 1 : 0, s: r.score, h: E.indices[k] || 0, r: E.r, mo: "guide"}); }
      if(r.ok) setTimeout(() => etapeFaite(k), 700); });
  };
  const bl = $("#bloque");
  if(bl) bl.onclick = () => { if(E.ouvert){ E.ouvert = false; zone.innerHTML = ""; bl.textContent = "Je bloque : voir les étapes"; return; } E.ouvert = true; E.aide = true; E.etape = 0; bl.textContent = "Masquer les étapes"; dessinerGuide(); };

  function bilanExo(score){
    const ap = etatMod(true);
    $("#bilanExo").innerHTML = `<div class="bilan-exo"><b>${score >= 1 ? "Exo réussi." : `${Math.round(score * 100)} % des tests passent.`}</b>
      <div class="gains">${eloTexte(E.av, ap)}${xpTexte(E.av, ap)}</div>
      ${x.raisonnement ? `<details${score < 1 ? " open" : ""}><summary>Correction</summary>${md(x.raisonnement)}<pre><code>${hl(x.final.rep.exemple || "")}</code></pre></details>` : ""}
      <div class="qbas" style="justify-content:flex-start"><button class="btn prim" data-suivant>Exo suivant</button></div></div>`;
    $("#bilanExo [data-suivant]").onclick = exoSuivant;
  }
}
function navExo(){
  const z = $("#navExo"); if(!z) return;
  z.innerHTML = "";
}
function finExo(res){
  const z = $("#navExo"); if(!z) return;
  if(etat.exos && etat.exos.dst){ etat.run && (etat.run.exos[etat.exo.id] = res); }
  z.innerHTML = `<div class="qbas" style="justify-content:flex-start;margin-top:12px"><button class="btn prim" data-suivant>${etat.exos && etat.exos.dst && etat.exos.pos + 1 >= etat.exos.serie.length ? "Bilan du partiel" : "Exo suivant"}</button></div>`;
  $("[data-suivant]", z).onclick = exoSuivant;
}
function exoSuivant(){
  const s = etat.exos; if(!s) return aller("entrainement");
  if(s.dst && s.pos + 1 >= s.serie.length) return aller("partiel", {bilan: true});
  s.pos = (s.pos + 1) % s.serie.length;
  if(!s.dst && s.pos === 0) s.serie = P.lecteur.ordonner(s.serie, D.items, etatsItems());
  aller("exo", {id: s.serie[s.pos]});
}

/* ---------- partiel blanc : QCM à 30 s puis code en conditions réelles ---------- */
const COMPO = {court: {q: 10, ex: 1, min: 10, txt: "10 QCM + 1 exo de code · ≈ 15 min"}, moyen: {q: 20, ex: 1, min: 15, txt: "20 QCM + 1 exo de code · ≈ 25 min"}, long: {q: 30, ex: 2, min: 15, txt: "30 QCM + 2 exos de code · ≈ 45 min"}};
function lancerPartiel(){
  const c = COMPO[etat.partiel];
  const exos = melanger(D.exos.filter(id => estCode(D.items[id]) && D.items[id].niveau === 2)).slice(0, c.ex);
  etat.run = {format: etat.partiel, av: etatMod(false), exos: {}, ids: exos, qcm: null};
  lancerQcm({niv: [1, 2], n: c.q, partiel: etat.partiel});
}
function partielCode(){
  const ids = etat.run.ids.slice();
  if(!ids.length) return aller("partiel", {bilan: true});
  etat.exos = {serie: ids, pos: 0, dst: true};
  aller("exo", {id: ids[0]});
}
let tDst = 0;
function demarrerDst(){
  const s = $("#dstSec"); if(!s) return;
  clearInterval(tDst);
  const fin = Date.now() + COMPO[etat.partiel].min * 6e4;
  const maj = () => { const r = Math.max(0, Math.round((fin - Date.now()) / 1000)); s.textContent = `${String(Math.floor(r / 60)).padStart(2, "0")}:${String(r % 60).padStart(2, "0")}`;
    if(r <= 0){ clearInterval(tDst); toast("Temps écoulé : on passe à la suite."); const v = $("#valider"); (v && !etat.exo.finalFait ? v.click() : Promise.resolve()); setTimeout(exoSuivant, 1500); } };
  maj(); tDst = setInterval(maj, 1000);
  const n0 = nettoyer; nettoyer = () => { n0(); clearInterval(tDst); };
}
function vuePartiel(){
  const r = etat.run || {}, q = r.qcm || {ok: 0, n: 0, rates: []}, ap = etatMod(true);
  const exos = (r.ids || []).map(id => ({it: D.items[id], s: r.exos[id] || 0}));
  const note = q.n ? Math.round(((q.ok / q.n) * 0.6 + (exos.length ? exos.reduce((a, e) => a + e.s, 0) / exos.length : 0) * 0.4) * 200) / 10 : 0;
  return `<div class="qcm"><div class="carte bilan"><p class="surt">PARTIEL BLANC · ${esc((r.format || "").toUpperCase())}</p><div class="gros">${note} / 20</div>
    <p style="font-size:13px;color:var(--doux)">Note indicative : QCM 60 %, code 40 %.</p>
    <div class="gains">${eloTexte(r.av, ap)}${xpTexte(r.av, ap)}</div>
    <p>QCM : <b>${q.ok} / ${q.n}</b> · Code : ${exos.map(e => `<b>${esc(e.it.titre)}</b> ${Math.round(e.s * 100)} %`).join(" · ")}</p>
    ${q.rates && q.rates.length ? `<div class="revoir"><h3>QCM à revoir (${q.rates.length})</h3>${q.rates.map(x => `<details><summary>${x.temps ? '<span class="tps">temps écoulé</span>' : ""}${inline(x.q.q.split("\n")[0])}</summary><div class="question">${md(x.q.q)}</div><p class="att">Bonne réponse : ${inline(reponseTexte(x.q.rep))}</p><div class="corr">${md(x.q.corr || "")}</div></details>`).join("")}</div>` : ""}
    ${exos.map(e => `<details><summary>Correction · ${esc(e.it.titre)}</summary>${md(e.it.raisonnement || "")}${e.it.final ? `<pre><code>${hl(e.it.final.rep.exemple || "")}</code></pre>` : ""}</details>`).join("")}
    <div class="qbas" style="justify-content:center"><button class="btn sombre" data-va2="entrainement">Retour à l'entraînement</button></div></div></div>`;
}
function brancherPartiel(){ const b = $("[data-va2]"); if(b) b.onclick = () => { etat.exos = null; aller("entrainement"); }; }

/* ---------- S'entraîner ---------- */
function vueEnt(){
  const e = etat.ent;
  return `<div class="ent"><h1>S'entraîner</h1><p class="sous">Choisis tes chapitres, ce que tu veux travailler, et lance. Plusieurs chapitres : les questions sont tirées au hasard parmi eux.</p>
  <div class="ent-grille">
    <div class="boite"><h2>Chapitres</h2><div class="coches">
      <label class="coche tout"><input type="checkbox" id="tout"><span class="case">${ico.coche}</span><span>Tout cocher</span></label>
      ${D.chap.map(c => `<label class="coche"><input type="checkbox" data-c="${c.o}" ${e.chaps.has(c.o) ? "checked" : ""}><span class="case">${ico.coche}</span><span class="n">${c.o}</span><span>${esc(c.t)}</span></label>`).join("")}
    </div></div>
    <div class="droite-ent"><div class="boite reglages">
      ${e.notion ? `<div class="cible-n" id="cibleN"><span>Sur la notion <b>${e.notion} · ${esc(notions[e.notion].t)}</b></span><button id="sansNotion" aria-label="Retirer la notion">Tout le chapitre</button></div>` : ""}
      <div class="reglage"><h3>Quoi</h3><div class="seg" id="segType"><span class="pouce"></span><button data-t="qcm" aria-pressed="${e.type === "qcm"}">QCM chronométrés</button><button data-t="exo" aria-pressed="${e.type === "exo"}">Exos</button></div></div>
      <div class="reglage"><h3>Difficulté <span class="astuce">clique, ou glisse sur plusieurs</span></h3><div class="diff" id="pNiv" role="group" aria-label="Difficulté">${[1, 2, 3].map(n => `<button data-n="${n}" aria-pressed="${e.niv.has(n)}"><span class="barres" aria-hidden="true">${"<i></i>".repeat(n)}</span>${NOMNIV[n]}</button>`).join("")}</div></div>
      <div class="repli2 ${e.type === "qcm" ? "" : "ferme"}" id="repLong"><div><div class="reglage"><h3>Longueur de la série <output id="longVal" class="val">${e.long} questions</output></h3><input type="range" class="curseur" id="long" min="5" max="40" step="5" value="${e.long}" aria-label="Nombre de questions"><div class="grad"><span>5</span><span>40</span></div></div></div></div>
      <div><button class="btn prim lancer" id="lancer"><span class="lab" id="lab"></span></button><p class="resume" id="resume"></p></div>
    </div>
  <div class="partiel" id="blocPartiel"><div class="p-haut"><h2>Partiel blanc</h2><p>QCM à ${D.chrono} s sur tout le module, puis du code en conditions réelles. Bilan à la fin.</p></div>
    <div class="p-bas"><div class="seg" id="segPartiel"><span class="pouce"></span>${[["court", "Court"], ["moyen", "Moyen"], ["long", "Long"]].map(([k, t]) => `<button data-p="${k}" aria-pressed="${etat.partiel === k}">${t}</button>`).join("")}</div>
    <span class="p-compo" id="pCompo"></span>
    <button class="btn prim" id="lancerPartiel">${ico.chrono}Lancer</button></div></div>
  </div></div>
</div>`;
}
function brancherEnt(o){
  const e = etat.ent;
  requestAnimationFrame(() => { pouce($("#segType")); pouce($("#segPartiel")); });
  if(o.versPartiel){ const bp = $("#blocPartiel"); setTimeout(() => bp && bp.scrollIntoView({block: "center", behavior: calme ? "auto" : "smooth"}), 80); }
  let dernier = null;
  const compter = () => {
    const chaps = [...e.chaps], niv = [...e.niv];
    if(e.type === "qcm") return banqueQcm({chaps, niv, notion: e.notion}).length;
    return D.exos.filter(id => chaps.includes(D.items[id]._o) && niv.includes(D.items[id].niveau)).length;
  };
  const maj = () => {
    const n = e.chaps.size, lab = $("#lab"), btn = $("#lancer");
    $("#tout").checked = n === D.chap.length; $("#tout").indeterminate = n > 0 && n < D.chap.length;
    const mode = n === 0 ? "vide" : n === 1 ? "un" : "plusieurs";
    const html = mode === "plusieurs" ? `${ico.de}Sélection aléatoire` : `${ico.play}Lancer`;
    const dispo = compter();
    btn.disabled = mode === "vide" || e.niv.size === 0 || !dispo;
    if(mode !== dernier && dernier !== null && !calme){ lab.classList.add("sort"); setTimeout(() => { lab.innerHTML = html; lab.classList.remove("sort"); const d = $(".de", lab); if(d) requestAnimationFrame(() => d.classList.add("roule")); }, 180); }
    else lab.innerHTML = html;
    dernier = mode;
    const nivs = [...e.niv].sort().map(k => NOMNIV[k].toLowerCase()).join(", ");
    $("#resume").textContent = mode === "vide" ? "Coche au moins un chapitre." : e.niv.size === 0 ? "Choisis au moins une difficulté." : !dispo ? "Rien dans cette sélection : élargis-la." :
      `${e.type === "qcm" ? e.long + " QCM" : dispo + " exo" + (dispo > 1 ? "s" : "") + ", un par un"} · ${e.notion && n === 1 ? "notion " + e.notion + " · " : ""}${n === 1 ? "chapitre " + [...e.chaps][0] : n + " chapitres, au hasard"} · ${nivs}`;
  };
  $$("[data-c]").forEach(c => c.onchange = () => { if(e.notion){ e.notion = null; const cn = $("#cibleN"); cn && cn.remove(); } c.checked ? e.chaps.add(+c.dataset.c) : e.chaps.delete(+c.dataset.c); maj(); });
  $("#tout").onchange = ev => { $$("[data-c]").forEach(c => { c.checked = ev.target.checked; c.checked ? e.chaps.add(+c.dataset.c) : e.chaps.delete(+c.dataset.c); }); maj(); };
  $$("#segType button").forEach(b => b.onclick = () => { e.type = b.dataset.t; $$("#segType button").forEach(z => z.setAttribute("aria-pressed", String(z === b))); pouce($("#segType")); $("#repLong").classList.toggle("ferme", e.type !== "qcm"); maj(); });
  const diff = $("#pNiv"); let glisse = null;
  const poser = (b, on) => { const n = +b.dataset.n; on ? e.niv.add(n) : e.niv.delete(n); b.setAttribute("aria-pressed", String(on)); liaison(); maj(); };
  const liaison = () => $$("button", diff).forEach((b, k, a) => { const on = x => x && x.getAttribute("aria-pressed") === "true"; b.classList.toggle("lie-g", on(b) && on(a[k - 1])); b.classList.toggle("lie-d", on(b) && on(a[k + 1])); });
  diff.addEventListener("pointerdown", ev => { const b = ev.target.closest("button"); if(!b) return; ev.preventDefault(); glisse = b.getAttribute("aria-pressed") !== "true"; poser(b, glisse); diff.setPointerCapture(ev.pointerId); diff.classList.add("glisse"); });
  diff.addEventListener("pointermove", ev => { if(glisse === null) return; const el = document.elementFromPoint(ev.clientX, ev.clientY), b = el && el.closest("#pNiv button"); if(b && (b.getAttribute("aria-pressed") === "true") !== glisse) poser(b, glisse); });
  const finGlisse = () => { glisse = null; diff.classList.remove("glisse"); };
  diff.addEventListener("pointerup", finGlisse); diff.addEventListener("pointercancel", finGlisse);
  diff.addEventListener("keydown", ev => { const b = ev.target.closest("button"); if(b && (ev.key === "Enter" || ev.key === " ")){ ev.preventDefault(); poser(b, b.getAttribute("aria-pressed") !== "true"); } });
  liaison();
  const lg = $("#long"), remplir = () => lg.style.setProperty("--p", ((lg.value - lg.min) / (lg.max - lg.min) * 100) + "%");
  lg.oninput = () => { e.long = +lg.value; $("#longVal").textContent = e.long + " questions"; remplir(); maj(); }; remplir();
  const compo = () => $("#pCompo").textContent = COMPO[etat.partiel].txt; compo();
  $$("#segPartiel button").forEach(b => b.onclick = () => { etat.partiel = b.dataset.p; compo(); $$("#segPartiel button").forEach(z => z.setAttribute("aria-pressed", String(z === b))); pouce($("#segPartiel")); });
  const sn = $("#sansNotion"); if(sn) sn.onclick = () => { e.notion = null; $("#cibleN").remove(); maj(); };
  $("#lancer").onclick = () => {
    const chaps = [...e.chaps], niv = [...e.niv];
    if(e.type === "qcm") return lancerQcm({chaps, niv, notion: e.chaps.size === 1 ? e.notion : null, n: e.long});
    let ids = D.exos.filter(id => chaps.includes(D.items[id]._o) && niv.includes(D.items[id].niveau));
    if(e.notion && e.chaps.size === 1){ const f = ids.filter(id => notionsItem(D.items[id]).has(e.notion)); if(f.length) ids = f.concat(ids.filter(id => !f.includes(id))); }
    if(e.chaps.size > 1) ids = melanger(ids);
    lancerExos(ids);
  };
  $("#lancerPartiel").onclick = () => lancerPartiel();
  maj();
}

/* ---------- recherche ---------- */
function brancherRecherche(){
  const q = $("#q"), res = $("#res");
  const fermerRes = () => res.classList.remove("ouvert");
  q.addEventListener("input", () => {
    const t = q.value.trim().toLowerCase(); if(!t){ fermerRes(); return; }
    const trouv = Object.values(notions).filter(n => (n.id + " " + n.t + " " + (n.corps || "")).toLowerCase().includes(t))
      .sort((a, b) => ((b.id + " " + b.t).toLowerCase().includes(t)) - ((a.id + " " + a.t).toLowerCase().includes(t))).slice(0, 7);
    res.innerHTML = trouv.length ? trouv.map(n => `<button data-r="${n.id}"><span class="id">${n.id}</span><span>${esc(n.t)}<small>Chapitre ${n.ch} · ${esc(chapDe(n.ch).t)}${prepare(n.id).length ? " · utilisée par " + prepare(n.id).join(", ") : ""}</small></span></button>`).join("") : '<p style="padding:10px;margin:0;color:var(--doux);font-size:14px">Aucune notion trouvée.</p>';
    res.classList.add("ouvert");
    $$("[data-r]", res).forEach(b => b.onclick = () => { fermerRes(); q.value = ""; aller("sommaire", {notion: b.dataset.r}); });
  });
  q.addEventListener("keydown", e => { if(e.key === "Escape"){ fermerRes(); q.blur(); } if(e.key === "Enter"){ const b = $("[data-r]", res); b && b.click(); } });
  document.addEventListener("click", e => { if(!e.target.closest(".recherche,.res")) fermerRes(); });
}

/* ---------- notes pour Claude (admin seulement) ---------- */
const notesTxt = () => $("#notesTxt");
const lireN = () => { try{ return JSON.parse(LS.get("bic2.next.php.notes") || "{}"); }catch(_){ return {}; } };
function chargerNote(){ const t = notesTxt(); if(t) t.value = lireN()[nomVue()] || ""; }
function brancherNotes(){
  if(!D.ctx.admin) return;
  $("#notesBtn").classList.remove("cache");
  notesTxt().addEventListener("input", () => { const o = lireN(); o[nomVue()] = notesTxt().value; LS.set("bic2.next.php.notes", JSON.stringify(o)); });
  $("#notesBtn").onclick = () => { const o = $("#notes").classList.toggle("ouvert"); $("#notesBtn").setAttribute("aria-expanded", o); if(o) notesTxt().focus(); };
  $("#notesFermer").onclick = () => { $("#notes").classList.remove("ouvert"); $("#notesBtn").setAttribute("aria-expanded", "false"); };
  $("#notesCopier").onclick = async () => { const o = lireN(); const txt = "Notes sur le module PHP v2\n\n" + Object.entries(o).filter(([, v]) => v.trim()).map(([k, v]) => `## ${k}\n${v.trim()}`).join("\n\n");
    try{ await navigator.clipboard.writeText(txt); toast("Notes copiées : colle-les dans la conversation."); }catch(_){ notesTxt().value = txt; notesTxt().select(); toast("Copie refusée : le texte est sélectionné, fais Ctrl + C."); } };
}

/* ---------- démarrage ---------- */
document.addEventListener("click", e => {
  const n = e.target.closest("[data-notion]"); if(n && !n.closest(".notions")){ e.preventDefault(); ouvrirNotion(n.dataset.notion); return; }
  const lc = e.target.closest("[data-lire-ch]"); if(lc && lc.closest("#php")){ e.preventDefault(); aller("lire", {ch: +lc.dataset.lireCh}); }
});
const pret = charger().then(() => {
  $("#php").hidden = false;
  $$("[data-va]").forEach(b => b.addEventListener("click", () => aller(b.dataset.va, b.dataset.va === "lire" ? {ch: etat.chLu || 1} : {})));
  brancherRecherche(); brancherNotes();
  addEventListener("resize", () => $$(".onglets,.seg,.niv").forEach(pouce));
  aller("sommaire");
  document.fonts && document.fonts.ready.then(() => $$(".onglets,.seg,.niv").forEach(pouce));
  document.documentElement.dataset.php = "pret";
}).catch(e => { console.error(e); const m = $("#main"); $("#php").hidden = false; m.innerHTML = `<p class="note-proto">Impossible de charger le module : ${esc(e.message)}</p>`; });

/* état lisible par les tests */
window.NEXT_PHP = {pret, etat: () => ({vue: etat.vue, qcm: D.qcm.length, exos: D.exos.length, notions: Object.keys(notions).length, serie: etat.serie && {i: etat.serie.i, n: etat.serie.qs.length, ok: etat.serie.ok}, exo: etat.exo && {id: etat.exo.id, finalFait: etat.exo.finalFait}, session: D.J ? D.J.session().length : 0}),
  aller, lancerQcm, lancerExos};
})();

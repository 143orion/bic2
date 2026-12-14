/* =====================================================================
   BIC2.exe v2 — next/pieces/lecteur.js : lecteur d'exercices (pièce partagée)
   claude/REFONTE.md (Vision du 10 déc., « Moteur v2 ») · FORMAT-V2 § 4, § 7
   Décisions d'Adam (11 déc., sous-tâche 6) :
   - Continuité d'exos : les briques restent internes. Ordre fixe : jamais faits → ratés ou
     partiels → réussis, niveau croissant dans chaque groupe ; étiquette de niveau ; liste
     « Choisir » pour lancer l'exo qu'on veut, puis la série reprend dans l'ordre.
   - Un seul écran d'entraînement, pas de choix de mode : réponse finale tout de suite
     (`final`, sinon la dernière étape) ; les étapes s'affichent seulement si on bloque
     (« Je bloque ») ; recours dans l'ordre 📖 cours → 💡 indices (2 max) → sécher.
     mo = libre tant qu'aucune aide n'est ouverte, guide ensuite, dst en conditions réelles.
   - DST (zone Contrôles ou série « conditions réelles ») : chrono, ni cours ni aide,
     correction au bilan seulement. Les durées ne s'affichent nulle part ailleurs.
   - Variantes [[CLE]] : valeurs par défaut à la 1re ouverture, tirage ensuite (🎲).
   - Bilan à la fin de chaque exo : étapes réussies, correction en raisonnement continu,
     mouvement d'Elo (ou « placement n/5 » tant que le module n'est pas placé), XP en petit.
   - Journal : P.journal (q, ok, s, e, h, t, r, mo + i), rien d'autre.
   Usage : const L = P.lecteur.monter(el, {module, chapitres, catalogue, evs, journal, ext,
             items, mode:"entrainement"|"dst", dst:{duree, titre}, notion(id), surFin});
   ===================================================================== */
(() => {
"use strict";
const P = window.BIC2_PIECES, M = window.NEXT_MOTEUR;
const {esc, md, maths, ic, sub, figure, monterLabos} = P;
const NIV = {1: "Niveau 1 · facile", 2: "Niveau 2 · niveau contrôle", 3: "Niveau 3 · difficile"};
const ETAT = {neuf: "Neuf", partiel: "À reprendre", reussi: "Réussi"};
const clone = x => JSON.parse(JSON.stringify(x));
const nid = () => (P.journal ? P.journal.nouvelId() : Date.now().toString(36) + Math.random().toString(36).slice(2, 6));
const FACT_H = [1, .5, .25];

/* ---------- état d'un item d'après le journal (neuf · partiel · réussi) ---------- */
function etats(evs, items){
  const runs = {};
  for(const e of evs || []){
    const it = items[e.q]; if(!it || typeof e.q !== "string") continue;
    const sc = (e.s != null ? +e.s : e.ok ? 1 : 0) * FACT_H[Math.min(+e.h || 0, 2)];
    const k = e.q + "|" + (e.r || e.t);
    const r = runs[k] || (runs[k] = {q: e.q, final: null, et: {}});
    if(e.e === "f"){ if(r.final == null) r.final = sc; } else { const i = +e.e || 0; if(r.et[i] == null) r.et[i] = sc; }
  }
  const out = {};
  for(const r of Object.values(runs)){
    const it = items[r.q], et = (it.etapes || []).map((e, k) => k).filter(k => !it.etapes[k].guide);
    const ks = et.length ? et : [0], tot = ks.reduce((a, k) => a + (it.etapes[k] && it.etapes[k].poids || 1), 0) || 1;
    const res = Math.max(r.final || 0, ks.reduce((a, k) => a + (it.etapes[k] && it.etapes[k].poids || 1) * (r.et[k] || 0), 0) / tot);
    const seuil = it.forme === "exo" ? .75 : .999, ok = res >= seuil;
    out[r.q] = ok || out[r.q] === "reussi" ? "reussi" : "partiel";
  }
  return out;
}
/* ordre de la série : neufs → partiels → réussis, niveau croissant, ordre de la banque sinon */
function ordonner(ids, items, et){
  const rang = {neuf: 0, partiel: 1, reussi: 2};
  return ids.map((id, k) => ({id, k})).sort((a, b) => (rang[et[a.id] || "neuf"] - rang[et[b.id] || "neuf"]) || ((items[a.id].niveau || 2) - (items[b.id].niveau || 2)) || a.k - b.k).map(x => x.id);
}

/* ---------- variante d'un item : liste (1re = défaut) ou générateur de l'extension ---------- */
function instance(it, ext, tirer){
  const v = it.variantes; let vals = null, g = null;
  if(v){
    const liste = Array.isArray(v.liste) ? v.liste : [];
    if(!tirer) vals = liste[0] || null;
    else if(v.gen && ext && ext.generateurs && ext.generateurs[v.gen]){ try{ g = ext.generateurs[v.gen]({tete: true}) || null; }catch(_){ g = null; } vals = Object.assign({}, liste[0] || {}, g && g.vals || {}); }
    else if(liste.length) vals = liste[Math.floor(Math.random() * liste.length)];
  }
  const x = sub(clone(it), vals);
  if(g && Array.isArray(x.etapes)){
    x.etapes.forEach((e, k) => { if(g.rep && g.rep[k] != null && e.rep) e.rep.attendu = g.rep[k]; if(g.corr && g.corr[k] != null) e.corrige = g.corr[k]; });
    /* réponse finale = résultat de la dernière étape quand le générateur ne la donne pas */
    if(x.final && x.final.rep && g.rep && g.rep.length && /\[\[|^$/.test(String(it.final.rep.attendu || ""))) x.final.rep.attendu = g.rep[g.rep.length - 1];
  }
  /* « [[CLE]] » dans une réponse chiffrée : la valeur tirée est un texte (« 5 V », « 1,5 kΩ ») → nombre dans l'unité de base */
  const enNombre = (v, r) => { if(typeof v !== "string" || v.trim() === "") return v; const n = +v.replace(",", "."); if(!isNaN(n)) return n; const y = P.rep && P.rep.nombre(v, r); return y == null ? v : y; };
  const num = (r, erreurs) => { if(!r || r.type !== "nombre") return; r.attendu = enNombre(r.attendu, r); if(r.tol != null) r.tol = enNombre(r.tol, r); (erreurs || []).forEach(er => { er.si = enNombre(er.si, r); }); };
  (x.etapes || []).forEach(e => num(e.rep, e.erreurs));
  if(x.final) num(x.final.rep, x.final.erreurs);
  x._vals = vals; x._tire = !!tirer;
  return x;
}
const aVariantes = (it, ext) => !!(it.variantes && ((it.variantes.gen && ext && ext.generateurs && ext.generateurs[it.variantes.gen]) || (it.variantes.liste || []).length > 1));

/* =====================================================================
   MONTAGE
   ===================================================================== */
function monter(el, o){
  const items = {}, notions = {}, nomModule = o.nomModule || (id => id);
  for(const ch of o.chapitres || []) if(ch){ for(const it of ch.items || []) items[it.id] = Object.assign({_ch: ch.id}, it); for(const n of ch.notions || []) notions[n.id] = n; }
  const ctxTexte = {module: o.module, nomModule};
  const evs = () => (o.evs ? o.evs() : []).concat(o.journal ? o.journal.session() : []);
  const S = {file: [], pos: 0, vus: new Set(), courant: null, dst: o.mode === "dst", fin: null, chrono: 0, resultats: [], detruit: false};
  el.classList.add("lecteur");

  /* ---- Elo / XP avant-après (moteur v2) : seulement affichés au bilan ---- */
  const etatMoteur = (fin) => { if(!M || !o.catalogue) return null; const r = M.rejouer(evs(), o.catalogue, {maintenant: Date.now() + (fin ? 21 * 60e3 : 0), cotes: o.cotes}); return r.modules[o.module] || null; };

  function serie(ids){
    const et = etats(evs(), items);
    S.file = ordonner((ids || []).filter(id => items[id] && !items[id].retire), items, et);
    S.pos = 0;
  }
  function suivant(){
    if(S.dst){ if(S.pos >= S.file.length) return finDST(); return ouvrir(S.file[S.pos++]); }
    if(!S.file.length){ el.innerHTML = `<p class="petit">Aucun exo dans cette sélection.</p>`; return; }
    if(S.pos >= S.file.length){ serie(S.file); }          // tour terminé : on recommence dans l'ordre (réussis en dernier)
    let id = S.file[S.pos++];
    if(S.vus.has(id) && S.file.some(x => !S.vus.has(x))){ id = S.file.find(x => !S.vus.has(x)); }
    ouvrir(id);
  }

  /* ---------- écran d'un item ---------- */
  function ouvrir(id, tirer){
    const it0 = items[id]; if(!it0) return;
    const deja = etats(evs(), items)[id];
    const it = instance(it0, o.ext, tirer != null ? tirer : !!deja);
    S.vus.add(id);
    const C = S.courant = {id, it, r: nid(), aide: false, etapesOuvertes: false, faits: {}, indices: {}, seche: {}, final: null, fini: false, avant: etatMoteur(false), champs: {}};
    const exo = it.forme === "exo", nonGuide = (it.etapes || []).map((e, k) => k).filter(k => !it.etapes[k].guide);
    const direct = it.final ? {q: it.final.question, rep: it.final.rep, e: "f"} : exo && !S.dst ? {q: it.etapes[nonGuide[nonGuide.length - 1] || 0].question, rep: it.etapes[nonGuide[nonGuide.length - 1] || 0].rep, e: nonGuide[nonGuide.length - 1] || 0, erreurs: it.etapes[nonGuide[nonGuide.length - 1] || 0].erreurs} : null;
    C.direct = direct;
    const titre = it.titre || (it.forme === "exo" ? "Exo" : it.forme === "situation" ? "Mise en situation" : "Question");
    el.innerHTML = `<div class="lx" data-item="${esc(id)}">
      <header class="lx-tete">
        ${it.niveau ? `<span class="lx-niveau n${it.niveau}">${esc(NIV[it.niveau] || "")}</span>` : ""}
        <span class="lx-espace"></span>
        ${S.dst ? `<span class="lx-chrono" aria-live="off">${ic("chrono")}<b class="num"></b></span>` : `${aVariantes(it0, o.ext) ? `<button type="button" class="btn btn-discret" data-lx="de" title="Autres valeurs">${ic("de")}<span>Autres valeurs</span></button>` : ""}<button type="button" class="btn btn-discret" data-lx="choisir">${ic("liste")}<span>Choisir</span></button>`}
      </header>
      ${it.titre || it.forme !== "question" ? `<h3 class="lx-titre">${md(titre, ctxTexte).replace(/^<p>|<\/p>$/g, "")}</h3>` : ""}
      ${it.enonce ? `<div class="lx-enonce">${md(it.enonce, ctxTexte)}</div>` : ""}
      <div class="lx-figure">${figure(it.figure)}</div>
      <div class="lx-corps"></div>
      <div class="lx-bilan" hidden></div>
    </div>`;
    maths(el.querySelector(".lx-enonce")); maths(el.querySelector(".lx-titre")); monterLabos(el);
    const corps = el.querySelector(".lx-corps");
    if(exo && !S.dst) ecranExo(corps, direct, nonGuide);
    else if(exo && S.dst){ if(direct) blocReponse(corps, direct, {dst: true}); else nonGuide.forEach(k => blocEtape(corps, k, {dst: true, ouverte: true})); corps.insertAdjacentHTML("beforeend", `<div class="lx-actions"><button type="button" class="btn btn-plein" data-lx="suite-dst">Exo suivant</button></div>`); }
    else if(S.dst){ it.etapes.forEach((e, k) => blocEtape(corps, k, {dst: true})); corps.insertAdjacentHTML("beforeend", `<div class="lx-actions"><button type="button" class="btn btn-plein" data-lx="suite-dst">Suivant</button></div>`); }
    else sequence(corps);
    majChrono();
    o.surOuvrir && o.surOuvrir(id);
    const f = el.querySelector(".rep .rep-entree, .rep .choix"); if(f && !P.rep.petitEcran()) setTimeout(() => f.focus({preventScroll: true}), 30);
  }

  /* ---- exo, entraînement : réponse directe + étapes à la demande ---- */
  function ecranExo(corps, direct, nonGuide){
    const C = S.courant, it = C.it;
    corps.innerHTML = `<div class="lx-direct"></div>
      <div class="lx-aide"><button type="button" class="btn btn-discret" data-lx="cours">${ic("livre")}Cours</button><button type="button" class="btn btn-contour" data-lx="bloque">${ic("ampoule")}Je bloque : voir les étapes</button><button type="button" class="btn btn-discret" data-lx="abandon">Terminer sans répondre</button></div>
      <div class="lx-etapes" hidden>${it.guidage ? `<div class="encadre info"><div class="tete">${ic("info")}Plan d'attaque</div>${md(it.guidage, ctxTexte)}</div>` : ""}<ol class="lx-liste"></ol></div>`;
    blocReponse(corps.querySelector(".lx-direct"), direct, {});
    maths(corps.querySelector(".lx-etapes"));
  }
  function ouvrirEtapes(){
    const C = S.courant; if(C.etapesOuvertes) return;
    C.etapesOuvertes = true; C.aide = true;
    const box = el.querySelector(".lx-etapes"); box.hidden = false;
    el.querySelector("[data-lx=bloque]").remove();
    if(C.direct && C.direct.e !== "f"){ const d = el.querySelector(".lx-direct"); if(d) d.remove(); }
    prochaineEtape();
    if(!P.calme()) box.classList.add("entre");
  }
  function prochaineEtape(){
    const C = S.courant, it = C.it, liste = el.querySelector(".lx-liste");
    const k = it.etapes.findIndex((e, i) => C.faits[i] == null && !liste.querySelector(`[data-k="${i}"]`));
    if(k < 0) return;
    blocEtape(liste, k, {ouverte: true});
  }

  /* bloc d'une étape (Guidé à la demande, ou DST sans aide) */
  async function blocEtape(parent, k, opts = {}){
    const C = S.courant, it = C.it, e = it.etapes[k];
    const li = document.createElement(parent.classList.contains("lx-liste") ? "li" : "div");
    li.className = "lx-etape" + (e.guide ? " accompagnement" : ""); li.dataset.k = k;
    li.innerHTML = `${e.plan ? `<div class="lx-plan">${md(e.plan, ctxTexte).replace(/^<p>|<\/p>$/g, "")}</div>` : ""}
      ${e.consigne && !opts.dst ? `<div class="lx-consigne">${md(e.consigne, ctxTexte)}</div>` : ""}
      ${e.figure && it.figure && !opts.dst ? `<div class="lx-fig-etape">${figure(it.figure, e.figure)}</div>` : ""}
      <div class="lx-question"></div><div class="lx-champ"></div><div class="retour" aria-live="polite"></div><div class="lx-indices"></div><div class="lx-solution" hidden></div>
      <div class="lx-recours">${opts.dst ? "" : opts.question ? `<button type="button" class="btn btn-plein" data-lx="valider">Valider</button>` : `<button type="button" class="btn btn-plein" data-lx="valider">Valider</button>
        <button type="button" class="btn btn-discret" data-lx="cours" title="Revoir le cours">${ic("livre")}<span>Cours</span></button>
        ${(e.indices || []).length ? `<button type="button" class="btn btn-discret" data-lx="indice">${ic("ampoule")}<span>Indice</span></button>` : ""}
        <button type="button" class="btn btn-discret" data-lx="secher">Sécher</button>`}${opts.dst ? `<button type="button" class="btn btn-contour" data-lx="valider">Enregistrer</button>` : ""}</div>`;
    parent.appendChild(li);
    maths(li); monterLabos(li);
    await champ(li, {q: e.question, rep: e.rep, e: k, erreurs: e.erreurs, depart: e.depart, corrige: e.corrige}, opts);
  }
  /* réponse directe (final ou dernière étape) */
  async function blocReponse(parent, d, opts = {}){
    if(!d) return;
    const div = document.createElement("div");
    div.className = "lx-reponse"; div.dataset.k = d.e;
    div.innerHTML = `<div class="lx-question"></div><div class="lx-champ"></div><div class="retour" aria-live="polite"></div><div class="lx-solution" hidden></div>
      <div class="lx-recours"><button type="button" class="btn ${opts.dst ? "btn-contour" : "btn-plein"}" data-lx="valider">${opts.dst ? "Enregistrer" : "Valider"}</button></div>`;
    parent.appendChild(div);
    const it = S.courant.it, e = d.e === "f" ? null : it.etapes[d.e];
    await champ(div, {q: d.q, rep: d.rep, e: d.e, erreurs: d.e === "f" ? (it.final && it.final.erreurs) : e && e.erreurs, depart: e && e.depart, corrige: d.e === "f" ? null : e && e.corrige}, opts);
  }
  async function champ(bloc, d, opts){
    const C = S.courant;
    const zone = bloc.querySelector(".lx-champ");
    const ch = await P.rep.creer(zone, P.rep.resoudre(d.rep, items[C.id]), {question: d.q, depart: d.depart, corrige: d.corrige, ctx: {module: o.module, chapitre: items[C.id]._ch, nomModule}, surValider: () => valider(bloc)});
    if(!ch.remplaceQuestion && d.q){ const q = bloc.querySelector(".lx-question"); q.innerHTML = md(d.q, ctxTexte); maths(q); }
    C.champs[bloc.dataset.k] = {ch, d, opts, bloc, essais: 0};
  }

  /* ---- validation d'une réponse ---- */
  async function valider(bloc){
    const C = S.courant; if(!C || C.fini) return;
    const x = C.champs[bloc.dataset.k]; if(!x || x.en || bloc.dataset.clos) return;
    if(x.ch.vide()){ const r = bloc.querySelector(".retour"); r.className = "retour"; r.textContent = "Écris ou choisis une réponse avant de valider."; return; }
    x.en = true;
    const r = await x.ch.corriger(x.d.erreurs);
    x.en = false; x.essais++;
    const k = x.d.e, it = C.it, h = k === "f" ? 0 : (C.indices[k] || 0);
    const ev = {q: C.id, ok: r.ok ? 1 : 0, s: r.score, h};
    if(it.forme !== "question" || it.etapes.length > 1) ev.r = C.r;
    if(k === "f") ev.e = "f"; else if(+k > 0) ev.e = +k;
    if(it.forme === "exo") ev.mo = S.dst ? "dst" : C.aide ? "guide" : "libre";
    if(o.journal) o.journal.ajouter(ev);
    const ret = bloc.querySelector(".retour");
    if(S.dst){                                                           // DST : correction au bilan seulement
      bloc.querySelectorAll(".rep, .rep .champ").forEach(z => z.classList.remove("juste", "faux", "partiel"));
      ret.className = "retour"; ret.textContent = "Réponse enregistrée."; x.ch.figer(); bloc.dataset.clos = "1";
      if(k === "f") C.final = r.score; else C.faits[k] = r.score;
      C.res = C.res || {}; C.res[k] = r; return;
    }
    ret.className = "retour " + (r.ok ? "juste" : r.score > 0 ? "partiel" : "faux");
    ret.innerHTML = (r.ok ? "Juste." : r.score > 0 ? `Presque : ${Math.round(r.score * 100)} %.` : "Pas encore.") + (r.msg ? " " + md(r.msg, ctxTexte).replace(/^<p>|<\/p>$/g, "") : "") + (r.sortie ? `<div class="lx-sortie">${r.sortie}</div>` : "");
    maths(ret);
    const premiere = k === "f" ? C.final == null : C.faits[k] == null;
    if(k === "f"){ if(premiere) C.final = r.score; else if(r.ok) C.finalTard = true; if(r.ok) return clore(bloc, x, true); return; }
    if(premiere) C.faits[k] = r.score;
    const direct = bloc.classList.contains("lx-reponse");          // réponse directe : on peut corriger (le 1er essai compte)
    if(r.ok || x.essais >= 2 || it.forme !== "exo" || r.corrigeMontre || (!direct && r.score > 0)) clore(bloc, x, r.ok);
  }
  /* ferme un bloc : solution affichée, puis suite (étape suivante, item suivant, bilan) */
  function clore(bloc, x, juste){
    const C = S.courant, it = C.it, k = x.d.e;
    bloc.dataset.clos = "1"; x.ch.figer();
    const sol = bloc.querySelector(".lx-solution");
    const corr = k === "f" ? "" : (it.etapes[k] && it.etapes[k].corrige) || "";
    if(!juste || corr){ sol.hidden = false; sol.innerHTML = corr && !(x.ch.attend) ? md(corr, ctxTexte) : (!juste ? x.ch.solution() : ""); maths(sol); }
    bloc.querySelectorAll(".lx-recours [data-lx]").forEach(b => b.remove());
    if(it.forme !== "exo"){                                    // question / situation : étape suivante ou bilan
      const prochaine = it.etapes.findIndex((e, i) => C.faits[i] == null);
      if(prochaine >= 0) return blocEtape(el.querySelector(".lx-corps"), prochaine, {question: true});
      return bilan();
    }
    if(bloc.classList.contains("lx-reponse")) return bilan();   // réponse directe (finale juste, ou dernière étape)
    const reste = it.etapes.some((e, i) => !e.guide && C.faits[i] == null);
    if(!reste) return bilan();
    prochaineEtape();
  }
  /* question / mise en situation : étapes enchaînées, sans aide */
  function sequence(corps){ blocEtape(corps, 0, {question: true}); }

  /* recours : indices, sécher, cours */
  function indice(bloc){
    const C = S.courant, k = +bloc.dataset.k, e = C.it.etapes[k], n = C.indices[k] || 0, liste = e.indices || [];
    if(n >= Math.min(2, liste.length)) return;
    C.indices[k] = n + 1; C.aide = true;
    const z = bloc.querySelector(".lx-indices");
    z.insertAdjacentHTML("beforeend", `<div class="encadre bloque lx-indice"><div class="tete">${ic("ampoule")}Indice ${n + 1}</div>${md(liste[n], ctxTexte)}</div>`); maths(z);
    if(C.indices[k] >= Math.min(2, liste.length)){ const b = bloc.querySelector("[data-lx=indice]"); if(b) b.remove(); }
  }
  function secher(bloc){
    const C = S.courant, k = +bloc.dataset.k, e = C.it.etapes[k], x = C.champs[k]; if(!x || bloc.dataset.clos) return;
    C.aide = true;
    if(C.faits[k] == null){ C.faits[k] = 0; C.seche[k] = true;
      if(o.journal) o.journal.ajouter({q: C.id, ok: 0, e: k, h: C.indices[k] || 0, r: C.r, mo: S.dst ? "dst" : "guide"}); }
    const ret = bloc.querySelector(".retour"); ret.className = "retour faux"; ret.textContent = "Pas grave : voici la correction de l'étape.";
    bloc.dataset.clos = "1"; x.ch.figer();
    const sol = bloc.querySelector(".lx-solution"); sol.hidden = false;
    sol.innerHTML = (e.corrige ? md(e.corrige, ctxTexte) : x.ch.solution()) + (e.suite ? `<div class="encadre info"><div class="tete">${ic("fleche")}Pour la suite</div>${md(e.suite, ctxTexte)}</div>` : ""); maths(sol);
    bloc.querySelectorAll(".lx-recours [data-lx]").forEach(b => b.remove());
    const reste = C.it.etapes.some((et, i) => !et.guide && C.faits[i] == null);
    if(reste) prochaineEtape(); else bilan();
  }
  function cours(bloc){
    const C = S.courant; C.aide = true;
    const k = bloc && bloc.dataset.k != null && bloc.dataset.k !== "f" ? +bloc.dataset.k : -1;
    const ids = (k >= 0 && C.it.etapes[k].notions) || [C.it.notion];
    if(o.surCours) return o.surCours(ids.filter(Boolean));
    panneauCours(ids.filter(id => notions[id]));
  }
  function panneauCours(ids){
    let pn = el.querySelector(".lx-panneau");
    if(!pn){ pn = document.createElement("aside"); pn.className = "lx-panneau"; pn.setAttribute("role", "dialog"); pn.setAttribute("aria-label", "Cours"); el.appendChild(pn); }
    pn.innerHTML = `<div class="lx-panneau-tete"><b>${ic("livre")}Cours</b><button type="button" class="btn btn-discret" data-lx="fermer-cours" aria-label="Fermer">${ic("croix")}</button></div>`
      + ids.map(id => P.notions && P.notions.fiche ? P.notions.fiche(notions[id], {module: o.module, nomModule}) : `<h4>${esc(id)} · ${md(notions[id].titre).replace(/^<p>|<\/p>$/g, "")}</h4>${md(notions[id].corps, ctxTexte)}`).join("")
      || `<p class="petit">Pas de notion liée à cette étape.</p>`;
    pn.hidden = false; maths(pn); monterLabos(pn);
    pn.querySelector("[data-lx=fermer-cours]").focus();
  }

  /* abandon : étapes non tentées à 0 (le moteur le compte aussi après 20 min) */
  function abandon(){ const C = S.courant; if(!C || C.fini) return; bilan(true); }

  /* ---------- bilan d'un item ---------- */
  function bilan(abandonne){
    const C = S.courant; if(C.fini) return; C.fini = true;
    const it = C.it, ks = it.etapes.map((e, k) => k).filter(k => !it.etapes[k].guide), ks2 = ks.length ? ks : [0];
    const tot = ks2.reduce((a, k) => a + (it.etapes[k].poids || 1), 0) || 1;
    const res = Math.max(C.final || 0, ks2.reduce((a, k) => a + (it.etapes[k].poids || 1) * (C.faits[k] || 0) * FACT_H[Math.min(C.indices[k] || 0, 2)], 0) / tot);
    const reussies = C.final >= 1 ? ks2.length : ks2.filter(k => C.faits[k] >= 1).length;
    const apres = etatMoteur(true), av = C.avant;
    S.resultats.push({id: C.id, res, titre: it.titre});
    el.querySelectorAll(".lx-aide").forEach(x => x.remove());
    el.querySelectorAll(".lx-recours [data-lx]").forEach(b => b.remove());
    const b = el.querySelector(".lx-bilan");
    const eloH = eloBilan(av, apres), xp = apres && av ? apres.xp - av.xp : 0;
    const corr = it.raisonnement ? md(it.raisonnement, ctxTexte) : it.etapes.filter(e => !e.guide).map((e, i) => `<div class="lx-corr"><b>${e.plan ? md(e.plan, ctxTexte).replace(/^<p>|<\/p>$/g, "") : "Étape " + (i + 1)}</b>${md(e.corrige || "", ctxTexte)}</div>`).join("");
    const exo = it.forme === "exo";
    b.innerHTML = `<div class="lx-bilan-tete">
        <div class="lx-score"><span class="num">${exo ? `${reussies}<small>/${ks2.length}</small>` : `${Math.round(res * 100)}<small>%</small>`}</span><span>${exo ? `${reussies > 1 ? "étapes réussies" : "étape réussie"}${C.final >= 1 ? " (réponse directe)" : ""}` : res >= 1 ? "juste" : res > 0 ? "en partie juste" : "à revoir"}</span></div>
        <div class="lx-elo">${eloH}${xp > 0 ? `<small class="lx-xp">+${xp} XP</small>` : ""}</div>
      </div>
      ${C.finalTard ? `<p class="petit">Bonne réponse, mais pas au premier essai : seul le premier compte.</p>` : ""}
      ${abandonne ? `<p class="petit">Passage terminé sans répondre à tout : les étapes non tentées comptent 0.</p>` : ""}
      ${exo && corr ? `<details class="lx-correction"${res < 1 ? " open" : ""}><summary>Correction</summary>${corr}</details>` : ""}
      <div class="lx-actions">${S.dst ? "" : `<button type="button" class="btn btn-plein" data-lx="suivant">${ic("fleche")}Exo suivant</button>${aVariantes(items[C.id], o.ext) ? `<button type="button" class="btn btn-contour" data-lx="de">${ic("de")}Autres valeurs</button>` : ""}<button type="button" class="btn btn-discret" data-lx="choisir">${ic("liste")}Choisir</button>`}</div>`;
    b.hidden = false; maths(b);
    if(!P.calme()) b.classList.add("entre");
    const bs = b.querySelector("[data-lx=suivant]"); if(bs && !P.rep.petitEcran()) bs.focus({preventScroll: true});
    if(!P.calme()) b.scrollIntoView({block: "nearest", behavior: "smooth"}); else b.scrollIntoView({block: "nearest"});
    o.surBilan && o.surBilan({id: C.id, res, elo: apres && apres.elo});
  }
  function eloBilan(av, ap){
    if(!ap || !ap.elo || o.cacheElo) return "";
    if(ap.elo.cote == null) return `<span class="lx-placement">placement <b class="num">${ap.elo.placement}/5</b></span>`;
    if(!av || !av.elo || av.elo.cote == null) return `<span class="lx-placement">placé : <b class="num">${ap.elo.cote}</b> Elo</span>`;
    const d = ap.elo.cote - av.elo.cote;
    return `<span class="lx-delta ${d > 0 ? "up" : d < 0 ? "down" : ""}"><b class="num">${d > 0 ? "+" : d < 0 ? "−" : "±"}${Math.abs(d)}</b> Elo</span><small class="mut num">${ap.elo.cote}</small>`;
  }

  /* ---------- DST : chrono, bilan global ---------- */
  function majChrono(){
    if(!S.dst || !S.fin) return;
    const z = el.querySelector(".lx-chrono b"); if(!z) return;
    const reste = Math.max(0, S.fin - Date.now()), m = Math.floor(reste / 6e4), s = Math.floor(reste % 6e4 / 1e3);
    z.textContent = `${m}:${String(s).padStart(2, "0")}`;
    z.parentElement.classList.toggle("urgent", reste < 5 * 6e4);
  }
  function finDST(){
    clearInterval(S.chrono);
    const C = S.courant; if(C && !C.fini){ C.fini = true; S.resultats.push(resultatDST(C)); }
    const lignes = S.resultats.map(x => `<li><span>${md(x.titre || x.id, ctxTexte).replace(/^<p>|<\/p>$/g, "")}</span><b class="num">${Math.round(x.res * 100)} %</b></li>`).join("");
    const ap = etatMoteur(true);
    el.innerHTML = `<div class="lx lx-fin-dst"><h3 class="lx-titre">${esc(o.dst && o.dst.titre || "Conditions réelles")} : terminé</h3>
      <div class="lx-bilan-tete"><div class="lx-score"><span class="num">${S.resultats.length ? Math.round(S.resultats.reduce((a, x) => a + x.res, 0) / S.resultats.length * 100) : 0}<small>%</small></span><span>en moyenne</span></div><div class="lx-elo">${eloBilan(S.avantDST, ap)}</div></div>
      <ol class="lx-recap">${lignes}</ol>
      <details class="lx-correction" open><summary>Corrections</summary>${S.resultats.map(x => { const it = items[x.id]; return `<div class="lx-corr"><b>${md(it.titre || "", ctxTexte).replace(/^<p>|<\/p>$/g, "")}</b>${md(it.raisonnement || it.etapes.map(e => e.corrige || "").join("\n\n"), ctxTexte)}</div>`; }).join("")}</details>
      <div class="lx-actions"><button type="button" class="btn btn-contour" data-lx="quitter-dst">Retour</button></div></div>`;
    maths(el);
    o.surFin && o.surFin({resultats: S.resultats.slice()});
  }
  function resultatDST(C){
    const it = C.it, ks = it.etapes.map((e, k) => k).filter(k => !it.etapes[k].guide), ks2 = ks.length ? ks : [0], tot = ks2.reduce((a, k) => a + (it.etapes[k].poids || 1), 0) || 1;
    return {id: C.id, titre: it.titre, res: Math.max(C.final || 0, ks2.reduce((a, k) => a + (it.etapes[k].poids || 1) * (C.faits[k] || 0), 0) / tot)};
  }

  /* ---------- liste « Choisir » ---------- */
  function liste(){
    const et = etats(evs(), items);
    let pn = el.querySelector(".lx-choix");
    if(!pn){ pn = document.createElement("div"); pn.className = "lx-choix"; pn.setAttribute("role", "dialog"); pn.setAttribute("aria-label", "Choisir un exo"); el.appendChild(pn); }
    pn.innerHTML = `<div class="lx-panneau-tete"><b>${ic("liste")}Choisir un exo</b><button type="button" class="btn btn-discret" data-lx="fermer-choix" aria-label="Fermer">${ic("croix")}</button></div>
      <ul>${S.file.map(id => { const it = items[id], e = et[id] || "neuf";
        const t = it.titre || String(it.etapes[0] && it.etapes[0].question || it.enonce || id).split("\n")[0].slice(0, 90);
        return `<li><button type="button" data-ouvrir="${esc(id)}"><span class="t">${md(t, ctxTexte).replace(/^<p>|<\/p>$/g, "")}</span><span class="lx-niveau n${it.niveau || 2}">${it.niveau || 2}</span><span class="lx-etat ${e}">${ETAT[e]}</span></button></li>`; }).join("")}</ul>`;
    pn.hidden = false; maths(pn);
    const b = pn.querySelector("[data-ouvrir]"); if(b && !P.rep.petitEcran()) b.focus();
  }

  /* ---------- interactions ---------- */
  el.addEventListener("click", e => {
    const b = e.target.closest("[data-lx], [data-ouvrir]"); if(!b || !el.contains(b)) return;
    if(b.dataset.ouvrir){ const id = b.dataset.ouvrir; el.querySelector(".lx-choix").hidden = true; const i = S.file.indexOf(id); if(i >= 0) S.pos = i + 1; ouvrir(id); return; }
    const bloc = b.closest(".lx-etape, .lx-reponse");
    switch(b.dataset.lx){
      case "valider": return bloc && valider(bloc);
      case "bloque": return ouvrirEtapes();
      case "abandon": return abandon();
      case "indice": return indice(bloc);
      case "secher": return secher(bloc);
      case "cours": return cours(bloc);
      case "fermer-cours": el.querySelector(".lx-panneau").hidden = true; return;
      case "fermer-choix": el.querySelector(".lx-choix").hidden = true; return;
      case "choisir": return liste();
      case "suivant": return suivant();
      case "de": return ouvrir(S.courant.id, true);
      case "suite-dst": { const C = S.courant; if(!C.fini){ C.fini = true; S.resultats.push(resultatDST(C)); } return suivant(); }
      case "quitter-dst": return o.surQuitter && o.surQuitter();
    }
  });
  el.addEventListener("keydown", e => {
    if(e.key === "Escape"){ for(const s of [".lx-choix", ".lx-panneau"]){ const p = el.querySelector(s); if(p && !p.hidden){ p.hidden = true; e.stopPropagation(); return; } } }
    /* chiffre lu par la position de la touche (AZERTY : 1 = « & » sans Maj) ou le pavé numérique */
    const m = /^(?:Digit|Numpad)([1-9])$/.exec(e.code || "") || /^([1-9])$/.exec(e.key);
    if(!m || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName) || !S.courant) return;
    e.chiffre = +m[1];
    const x = Object.values(S.courant.champs).find(c => !c.bloc.dataset.clos && c.ch.type === "choix" && c.bloc.isConnected);
    if(x) x.ch.touche(e);
  });

  /* ---------- démarrage ---------- */
  serie(o.items || Object.keys(items));
  if(S.dst){
    S.avantDST = etatMoteur(false);
    const min = o.dst && o.dst.duree || S.file.reduce((a, id) => a + (+items[id].duree || 0), 0) || 30;
    S.fin = Date.now() + min * 6e4;
    S.file = (o.items || []).filter(id => items[id]);                // DST : l'ordre du sujet
    S.chrono = setInterval(() => { if(!el.isConnected){ clearInterval(S.chrono); return; } majChrono(); if(Date.now() >= S.fin) finDST(); }, 500);
  }
  if(o.ouvrir) { const i = S.file.indexOf(o.ouvrir); if(i >= 0) S.pos = i + 1; ouvrir(o.ouvrir); } else suivant();
  return {ouvrir, suivant, liste, etat: () => ({file: S.file.slice(), pos: S.pos, courant: S.courant && {id: S.courant.id, aide: S.courant.aide, faits: Object.assign({}, S.courant.faits), final: S.courant.final, fini: S.courant.fini}, resultats: S.resultats.slice()}),
    detruire(){ clearInterval(S.chrono); el.innerHTML = ""; }};
}
P.lecteur = {monter, etats, ordonner, instance};
})();

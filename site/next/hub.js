/* =====================================================================
   BIC2.exe v2 — next/hub.js : le hub v2 (claude/REFONTE.md, sous-tâche 5)
   - Accueil (sans barre de statut) · #modules · #classement · #reglages · #admin (admin seul,
     panneau dans admin.js + admin.css, chargés à la demande : sous-tâche 7)
   - Barre de statut commune (logo, Modules, Classement, Admin pour l'admin, Elo global + variation
     sur 7 j, série, bulle d'annonces, synchro, avatar → Réglages) ; téléphone : onglets en bas.
   - Page d'attente d'un module (body[data-page="attente"]) : barre + « en cours de réécriture ».
   - Page d'un module relu (body[data-page="module"]) : la barre seule ; le module monte son interface
     dans son propre conteneur et lit le contexte par window.NEXT_HUB.ctx() (après NEXT_HUB.pret).
   Avant la bascule : AUCUNE écriture (ni classement, ni fiche joueur).
   Lectures : banques, journal, calendrier/principal, joueurs/<moi>, config/annonce (fil),
   config/next (modules masqués), config/corrections (items faux) à l'ouverture ;
   au Classement seulement : joueurs/ + classement/ (ouverture si > 2 min, puis toutes
   les 5 min tant qu'il est affiché). Classement XP : somme des jours publiés (plus de
   plafond ni de saisons, 13 déc.).
   Module masqué (config/next.masques) : absent du hub pour la classe ; l'admin le voit, étiqueté.
   « Cacher l'Elo » : sur l'appareil (localStorage) jusqu'à la bascule, puis dans le compte.
   Habillage des cartes : site/next/modules/<id>/carte.js (window.BIC2_CARTES[id]).
   ===================================================================== */
(() => {
"use strict";
const B = document.body.dataset.base || "";                 // "" dans next/, "../../" dans un module
const PAGE = document.body.dataset.page || "hub";           // hub | attente | module
const MODULE = document.body.dataset.module || "";
const V = (() => { try{ return new URL(document.currentScript.src).search; }catch(_){ return ""; } })();
const M = window.NEXT_MOTEUR;
const calme = matchMedia("(prefers-reduced-motion: reduce)");
const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LS = {get(k){ try{ return localStorage.getItem(k); }catch(_){ return null; } }, set(k, v){ try{ localStorage.setItem(k, v); }catch(_){} }};
const NOMS = {electronique: "Électronique", "langage-c": "Langage C", "maths-analyse": "Maths analyse", php: "PHP", "capteurs-analogiques": "Capteurs analogiques", "maths-logique": "Maths logique"};
const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const JS = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
const I = {
  grille: '<svg class="ico" viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
  coupe: '<svg class="ico" viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>',
  nuage: '<svg class="ico" viewBox="0 0 24 24"><path d="M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 9a4.5 4.5 0 0 1 .5 9z"/><path d="M9.5 13.5l2 2 3.5-4"/></svg>',
  horsLigne: '<svg class="ico" viewBox="0 0 24 24"><path d="M7 18a4 4 0 0 1-.5-8A5.5 5.5 0 0 1 17 9a4.5 4.5 0 0 1 .5 9z"/><path d="M4 4l16 16"/></svg>',
  fleche: '<svg class="ico" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
  retour: '<svg class="ico" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
  bulle: '<svg class="ico" viewBox="0 0 24 24"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg>'
};
const flamme = '<span class="flamme" aria-hidden="true"><i></i><i></i><i></i></span>';

/* ---------- dates ---------- */
const ymd = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const aujCal = () => ymd(new Date());                        // jour civil (J-n des évals)
const ecart = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
const dateCourte = j => { const d = new Date(j + "T12:00:00"); return `${JS[d.getDay()]} ${d.getDate()} ${MOIS[d.getMonth()]}`; };
const dans = n => n === 0 ? "aujourd'hui" : n === 1 ? "demain" : `dans <b>${n} jours</b>`;

/* ---------- état ---------- */
const S = {
  cacheElo: LS.get("bic2.next.cacheElo") === "1",
  vu: LS.get("bic2.next.vu") === "1",
  mode: "elo", modC: "global", periode: "semaine", dd: false, entree: false
};
const D = {cat: null, mj: {}, liste: [], evs: [], res: null, serie: {jours: 0}, cal: {evals: [], vacances: []}, moi: {}, uid: "", email: "",
  admin: false, annonce: {}, masques: [], corr: {}, fil: false, clignote: false,
  joueurs: {}, cl: {}, luA: 0, lecture: null, pret: false, erreur: null};

/* ---------- chargement des cartes de module (habillage propre à chaque module) ---------- */
function chargerScript(src){ return new Promise(ok => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = ok; document.head.appendChild(s); }); }
async function chargerCartes(ids){
  await Promise.all(ids.map(id => chargerScript(`${B}modules/${id}/carte.js${V}`)));
  const C = window.BIC2_CARTES || {}, polices = [];
  for(const id of ids){
    const c = C[id]; if(!c) continue;
    if(c.css){ const st = document.createElement("style"); st.dataset.carte = id; st.textContent = c.css; document.head.appendChild(st); }
    if(c.polices) polices.push(c.polices);
  }
  if(polices.length){ const l = document.createElement("link"); l.rel = "stylesheet"; l.href = `https://fonts.googleapis.com/css2?${polices.join("&")}&display=swap`; document.head.appendChild(l); }
}
const carte = id => (window.BIC2_CARTES || {})[id];
const nomV2 = id => (carte(id) && carte(id).nom) || NOMS[id] || id;

/* modules v1 → module v2 (fusions) */
function versV2(v1){ for(const [id, def] of Object.entries(D.mj)) if((def.sources || []).includes(v1)) return id; return null; }
const nomV1 = v1 => { const m = D.liste.find(x => x && x.id === v1); return m ? m.nom : v1; };
const masque = id => D.masques.includes(id);
const visible = id => D.admin || !masque(id);              // l'admin voit tout (étiqueté « masqué »)
const lienV1 = v1 => { const m = D.liste.find(x => x && x.id === v1); return B + "../" + (m && m.page ? m.page : "module.html#" + v1); };

/* ---------- données de l'élève ---------- */
async function charger(){
  const {db, user} = await window.NEXT.pret;
  D.db = db; D.uid = await user.id(); D.email = user.email ? user.email() : "";
  D.admin = !!(await user.isOwner().catch(() => false));
  const lire = u => fetch(u, {cache: "no-cache"}).then(r => r.ok ? r.json() : null).catch(() => null);
  const doc = c => db.doc(c).get().then(s => s.exists ? s.data() : {}).catch(() => ({}));
  const [cat, evs, cal, moi, mj, liste, annonce, nx, corr] = await Promise.all([
    M.chargerCatalogue(B + "banques/", B + "../banques/"),
    M.lireJournal(db, D.uid).catch(() => []),
    db.doc("calendrier/principal").get().then(s => s.exists ? s.data() : {}).catch(() => ({})),
    db.doc("joueurs/" + D.uid).get().then(s => s.exists ? s.data() : {}).catch(() => ({})),
    lire(B + "banques/modules.json"), lire(B + "../modules/liste.json"),
    doc("config/annonce"), doc("config/next"), doc("config/corrections")
  ]);
  D.annonce = annonce || {}; D.corr = corr || {};
  D.masques = Array.isArray(nx && nx.masques) ? nx.masques.filter(x => typeof x === "string") : [];
  M.corrections(cat, D.corr);
  D.cat = cat; D.evs = evs; D.mj = mj || {}; D.liste = liste || []; D.moi = moi || {};
  D.cal = {evals: Array.isArray(cal.evals) ? cal.evals : [], vacances: Array.isArray(cal.vacances) ? cal.vacances : []};
  D.res = M.rejouer(evs, cat);
  D.serie = M.serie(evs, cat, {vacances: D.cal.vacances});
  await chargerCartes(Object.keys(D.mj).filter(id => D.mj[id].carte));
  D.pret = true;
}

/* chiffre d'une carte : Elo du module, « placement n/5 » tant qu'il n'est pas placé,
   réussites si l'Elo est caché ou si le module n'est pas encore relu (hors Elo) */
function chiffre(id){
  const m = (D.res && D.res.modules[id]) || {xp: 0, reussites: 0, elo: null};
  const actif = D.cat && D.cat.modules[id] && D.cat.modules[id].elo;
  if(S.cacheElo || !actif || !m.elo) return {v: m.reussites, u: m.reussites > 1 ? "réussites" : "réussite", cle: "reussites"};
  if(m.elo.cote == null) return {v: `${m.elo.placement}/5`, u: "placement", cle: "placement"};
  return {v: m.elo.cote, u: "Elo", cle: "elo"};
}

/* évals à venir, rapportées aux modules v2 */
function evalsAVenir(){
  const a = aujCal();
  return D.cal.evals.filter(e => e && typeof e.date === "string" && e.date >= a)
    .map(e => ({...e, v2: D.mj[e.module] ? e.module : versV2(e.module), n: ecart(a, e.date)}))
    .filter(e => visible(e.v2 || e.module)).sort((x, y) => x.date < y.date ? -1 : 1);
}

/* ---------- barre de statut (commune) ---------- */
function statut(on){
  const g = D.res && D.res.global, elo = g && g.elo, va = g ? M.variation(g.courbe) : 0;
  const eloH = !S.cacheElo && elo != null
    ? `<span class="elo" title="Elo global (variation sur 7 jours)"><small>Elo</small><span class="num">${elo}</span>${va ? `<small class="${va > 0 ? "up" : "down"}">${va > 0 ? "+" : "−"}${Math.abs(va)}</small>` : ""}</span>` : "";
  const ps = D.moi.pseudo || "toi", ini = esc(ps.trim().charAt(0).toUpperCase() || "?");
  const sync = navigator.onLine === false ? `<span class="synchro hors" title="Hors ligne">${I.horsLigne}</span>` : `<span class="synchro" title="Synchronisé">${I.nuage}</span>`;
  return `<header class="statut"><a class="logo" href="${B}index.html#">BIC2<span>.exe</span></a>
    <nav aria-label="Sections"><a href="${B}index.html#modules" ${on === "modules" ? 'aria-current="page"' : ""}>Modules</a><a href="${B}index.html#classement" ${on === "classement" ? 'aria-current="page"' : ""}>Classement</a>${D.admin ? `<a href="${B}index.html#admin" ${on === "admin" ? 'aria-current="page"' : ""}>Admin</a>` : ""}</nav>
    <span class="espace"></span>${eloH}
    ${D.serie.jours ? `<span class="serie" title="Série : jours actifs d'affilée">${flamme}<span class="num">${D.serie.jours}</span></span>` : ""}
    ${bulle()}${sync}<a class="moi" href="${B}index.html#reglages" ${on === "reglages" ? 'aria-current="page"' : ""} title="Réglages"><span class="avatar">${ini}</span><span class="pseudo-moi">${esc(ps)}</span></a></header>`;
}
const onglets = on => `<nav class="onglets-bas" aria-label="Sections"><a href="${B}index.html#modules" ${on === "modules" ? 'aria-current="page"' : ""}>${I.grille}Modules</a><a href="${B}index.html#classement" ${on === "classement" ? 'aria-current="page"' : ""}>${I.coupe}Classement</a></nav>`;
const n = (h, k) => h.replace(/^<(\w+)/, `<$1 style="--n:${k}"`);  // cascade d'entrée

/* ---------- annonces : bulle de la barre + fil (config/annonce.fil, sinon l'annonce v1 seule) ---------- */
function filAnnonces(){
  const a = D.annonce || {};
  if(Array.isArray(a.fil)) return a.fil.filter(x => x && typeof x.texte === "string" && isFinite(+x.t));
  return a.active && (a.texte || a.image) ? [{t: +a.maj || 0, texte: String(a.texte || ""), image: a.image || ""}] : [];
}
const derniereAnnonce = () => filAnnonces().reduce((m, x) => Math.max(m, +x.t), 0);
const nonLue = () => derniereAnnonce() > (+LS.get("bic2.next.annonceLue") || 0);
const quandAnnonce = t => { const d = new Date(t); return `${d.getDate()} ${MOIS[d.getMonth()]}${d.getFullYear() !== new Date().getFullYear() ? " " + d.getFullYear() : ""}`; };
function bulle(){
  const nl = nonLue();
  return `<span class="annonces"><button type="button" class="bulle ${nl ? "non-lue" : ""} ${D.clignote ? "clignote" : ""}" data-fil aria-expanded="${D.fil}" aria-label="Annonces${nl ? " (nouvelle)" : ""}" title="Annonces">${I.bulle}</button>${D.fil ? panneauFil() : ""}</span>`;
}
function panneauFil(){
  const fil = filAnnonces().sort((a, b) => b.t - a.t);
  const corps = fil.length ? fil.map(x => `<article class="annonce"><time class="petit">${quandAnnonce(x.t)}</time>${x.texte ? `<p>${esc(x.texte)}</p>` : ""}${x.image ? `<img src="${esc(x.image)}" alt="">` : x.sansImage ? `<p class="petit">(image retirée)</p>` : ""}</article>`).join("")
    : `<p class="petit">Aucune annonce pour l'instant.</p>`;
  return `<div class="fil-annonces" role="dialog" aria-label="Annonces"><h4>Annonces</h4>${corps}</div>`;
}
function ouvrirFil(o){
  D.fil = o; D.clignote = false;
  if(o){ const d = derniereAnnonce(); if(d) LS.set("bic2.next.annonceLue", String(d)); }
  const z = document.querySelector(".statut .annonces"); if(z) z.outerHTML = bulle();
}

/* ---------- accueil ---------- */
function accueil(){
  const e = evalsAVenir()[0];
  const haut = (e || D.serie.jours) ? `<div class="acc-haut">${e ? `<span>${esc(e.nom)} ${esc(e.v2 ? nomV2(e.v2) : nomV1(e.module))} ${dans(e.n)}</span>` : ""}${D.serie.jours ? `<span class="f">${flamme}${D.serie.jours} j</span>` : ""}</div>` : "";
  const tactile = matchMedia("(hover: none)").matches;
  return `<section class="accueil" aria-label="Accueil">${haut}
    <button class="titre-bic2" type="button" aria-label="Entrer dans BIC2"><span class="tbi">BIC2</span></button>
    <p class="signature">fait par Adam</p>
    <p class="indice ${S.vu ? "vu" : ""}">${tactile ? "touche" : "clique"} le titre pour entrer</p></section>`;
}

/* ---------- Modules ---------- */
function frise(evs){
  if(!evs.length) return "";
  const a = aujCal(), fin = Math.min(Math.max(45, (evs[Math.min(3, evs.length - 1)] || {}).n || 0), 150);
  const liste = evs.filter((e, k) => e.n <= fin || k < 4).slice(0, 8);
  const etendue = Math.max(fin, liste[liste.length - 1].n) + 2;
  const X = d => (d / etendue * 100).toFixed(2);
  const vac = D.cal.vacances.filter(v => v && v.fin >= a && ecart(a, v.debut) <= etendue).map(v => {
    const d0 = Math.max(0, ecart(a, v.debut)), d1 = Math.min(etendue, ecart(a, v.fin) + 1);
    return `<div class="vacances" style="left:${X(d0)}%;width:${X(d1 - d0)}%"><span>vacances</span></div>`;
  }).join("");
  const pts = liste.map((e, k) => {
    const c = e.v2 && carte(e.v2), coul = c ? c.couleur : "#55525f", sur = c ? c.surCouleur : "#fff";
    const cible = e.v2 && D.mj[e.v2] && D.mj[e.v2].carte ? `data-cible="${esc(e.v2)}"` : `data-href="${esc(lienV1(e.module))}"`;
    return `<div class="point ${k % 2 ? "bas" : ""}" role="listitem" tabindex="0" ${cible} style="left:${X(e.n)}%;--c:${coul};animation-delay:${.15 + k*.06}s"><i style="color:${sur}">J-${e.n}</i><span class="lb"><b>${esc(e.v2 ? nomV2(e.v2) : nomV1(e.module))}</b>${esc(e.nom)} · ${dateCourte(e.date)}</span></div>`;
  }).join("");
  return `<div class="frise" role="list" aria-label="Évals à venir"><div class="piste"></div>${vac}<div class="point auj bas" role="listitem"><i></i><span class="lb">aujourd'hui</span></div>${pts}</div>`;
}
function tuile(id, taille, jn){
  const c = carte(id); if(!c) return "";
  const d = {taille, chiffre: chiffre(id)};
  return `<a class="carte-module contour-irise carte-${esc(id)} ${taille === "petite" ? "petite" : ""} ${masque(id) ? "masque" : ""}" href="${B}modules/${esc(id)}/" data-m="${esc(id)}" aria-label="${esc(c.nom)}">${jn != null ? `<span class="jn" style="background:${c.couleur};color:${c.surCouleur}">J-${jn}</span>` : ""}${masque(id) ? `<span class="etiquette-masque">masqué</span>` : ""}${c.html(d)}</a>`;
}
function pageModules(){
  const evs = evalsAVenir(), cartes = Object.keys(D.mj).filter(id => D.mj[id].carte && carte(id) && visible(id));
  const proche = {}; for(const e of evs) if(e.v2 && proche[e.v2] == null) proche[e.v2] = e.n;
  const bientot = cartes.filter(id => proche[id] != null && proche[id] <= 14).sort((x, y) => proche[x] - proche[y]);
  const autres = cartes.filter(id => !bientot.includes(id));
  const avecCarte = new Set(Object.keys(D.mj).filter(id => D.mj[id].carte && carte(id)).flatMap(id => D.mj[id].sources || []));   // masqués compris
  const arch = D.liste.filter(m => m && m.id && !avecCarte.has(m.id) && visible(m.id));
  const blocs = [];
  if(evs.length) blocs.push(`<h2 class="titre-section">Évals à venir</h2>`, frise(evs));
  if(bientot.length) blocs.push(`<h2 class="titre-section">Éval bientôt</h2>`, `<div class="tuiles">${bientot.map(id => tuile(id, "grande", proche[id])).join("")}</div>`);
  if(autres.length) blocs.push(`<h2 class="titre-section">${bientot.length ? "Autres modules" : "Modules"}</h2>`, `<div class="tuiles petites">${autres.map(id => tuile(id, "petite", proche[id])).join("")}</div>`);
  if(arch.length) blocs.push(`<div class="archives"><span>Archives</span>${arch.map(m => `<a href="${esc(lienV1(m.id))}" ${masque(m.id) ? 'class="masque" title="Masqué pour la classe"' : ""}>${esc(m.nom)}</a>`).join("")}</div>`);
  return blocs.map(n).join("");
}

/* ---------- Classement ---------- */
/* XP publiée : somme des jours du résumé (plus de plafond anti-triche ni de saisons, décision du 13 déc.) */
function xpVerifiee(doc, periode){
  const auj = M.jourDe(Date.now());
  const w = (new Date(auj + "T12:00:00").getDay() + 6) % 7, l = new Date(auj + "T12:00:00"); l.setDate(l.getDate() - w);
  const depuis = periode === "semaine" ? ymd(l) : null;
  let total = 0;
  for(const [j, x] of Object.entries((doc && typeof doc.jours === "object" && doc.jours) || {})){
    if(!/^\d{4}-\d\d-\d\d$/.test(j) || j > auj || !x || typeof x !== "object") continue;
    if(depuis && j < depuis) continue;
    total += Math.max(0, +x.xp || 0);
  }
  return Math.round(total);
}
/* Elo publié par un joueur (champ « elo » du résumé, publié seulement après la bascule) */
function eloPublie(doc){
  const e = doc && doc.elo; if(!e || typeof e !== "object") return null;
  const x = S.modC === "global" ? e.global : e.modules && e.modules[S.modC];
  return typeof x === "number" && isFinite(x) ? Math.round(x) : null;
}
function monElo(){
  if(!D.res) return null;
  if(S.modC === "global") return D.res.global.elo;
  const m = D.res.modules[S.modC]; return m && m.elo && m.elo.cote != null ? m.elo.cote : null;
}
async function lireClassement(force){
  if(D.lecture) return D.lecture;
  if(!force && Date.now() - D.luA < 2*60e3) return;
  D.lecture = (async () => {
    try{
      const col = c => D.db.collection(c), une = q => q.lireUneFois ? q.lireUneFois() : q.get();
      const [js, cs] = await Promise.all([une(col("joueurs")), une(col("classement"))]);
      D.joueurs = {}; for(const d of js.docs) D.joueurs[d.id] = d.data() || {};
      D.cl = {}; for(const d of cs.docs) D.cl[d.id] = d.data() || {};
      D.luA = Date.now();
    }catch(e){ console.warn("classement", e); }
    D.lecture = null;
  })();
  return D.lecture;
}
function lignes(){
  const out = [];
  for(const [uid, j] of Object.entries(D.joueurs)){
    if(!j || typeof j.pseudo !== "string") continue;
    const moi = uid === D.uid, c = D.cl[uid];
    const sc = S.mode === "xp" ? xpVerifiee(c, S.periode) : moi ? monElo() : eloPublie(c);
    out.push({uid, p: j.pseudo, sc, me: moi, jours: c && c.jours});
  }
  if(!out.some(r => r.me)) out.push({uid: D.uid, p: D.moi.pseudo || "toi", sc: S.mode === "xp" ? xpVerifiee(D.cl[D.uid], S.periode) : monElo(), me: true});
  const avec = out.filter(r => r.sc != null).sort((a, b) => b.sc - a.sc || a.p.localeCompare(b.p));
  avec.forEach((r, i) => r.k = i + 1);
  return {avec, sans: out.filter(r => r.sc == null).sort((a, b) => a.p.localeCompare(b.p))};
}
function courbe(){
  if(S.mode !== "elo" || S.modC !== "global" || !D.res) return "";
  const pts = D.res.global.courbe.filter(p => p.elo != null);
  if(pts.length < 2) return "";
  const W = 600, H = 56, lo = Math.min(...pts.map(p => p.elo)) - 10, hi = Math.max(...pts.map(p => p.elo)) + 10;
  const x = i => (i / (pts.length - 1) * W).toFixed(1), y = e => (H - 4 - (e - lo) / Math.max(hi - lo, 1) * (H - 8)).toFixed(1);
  const rep = pts.map((p, i) => p.reperes.length ? `<circle cx="${x(i)}" cy="${y(p.elo)}" r="3.5"/>` : "").join("");
  return `<figure class="courbe-elo" data-courbe><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-label="Ton Elo global, un point par jour"><polyline points="${pts.map((p, i) => `${x(i)},${y(p.elo)}`).join(" ")}"/>${rep}<line class="curseur" x1="0" x2="0" y1="0" y2="${H}" opacity="0"/></svg><figcaption class="petit">Ton Elo global, jour par jour · survole pour le détail</figcaption></figure>`;
}
function detailCourbe(i){
  const pts = D.res.global.courbe.filter(p => p.elo != null), p = pts[i]; if(!p) return "";
  const parts = Object.entries(p.parts).filter(([, d]) => d).map(([m, d]) => `${nomV2(m)} ${d > 0 ? "+" : "−"}${Math.abs(Math.round(d))}`);
  const rep = p.reperes.map(m => `${nomV2(m)} placé`);
  return `${dateCourte(p.jour)} · ${p.elo}${parts.length || rep.length ? " · " + [...parts, ...rep].join(", ") : ""}`;
}
function pageClassement(){
  const {avec, sans} = lignes(), xp = S.mode === "xp", u = xp ? " XP" : "";
  const modsElo = Object.keys(D.mj).filter(visible);
  const dd = `<div class="deroulant"><button type="button" data-dd aria-haspopup="listbox" aria-expanded="${S.dd}">${esc(S.modC === "global" ? "Elo global" : nomV2(S.modC))}${I.fleche}</button>${S.dd ? `<div role="listbox" aria-label="Classement Elo"><button role="option" data-modc="global" aria-selected="${S.modC === "global"}">Elo global</button><span class="sep petit">Par module</span>${modsElo.map(id => { const ok = D.cat.modules[id] && D.cat.modules[id].elo; return `<button role="option" data-modc="${esc(id)}" aria-selected="${S.modC === id}" ${ok ? "" : 'aria-disabled="true" title="Pas encore relu : hors Elo"'}>${esc(nomV2(id))}</button>`; }).join("")}</div>` : ""}</div>`;
  const ctr = `<div class="ctrl-cl"><div class="segments" role="group" aria-label="Classer par"><button type="button" data-mode="elo" aria-pressed="${!xp}">Elo</button><button type="button" data-mode="xp" aria-pressed="${xp}">XP</button></div>${xp ? `<div class="segments" role="group" aria-label="Période">${[["semaine", "Semaine"], ["tout", "Tout"]].map(([k, t]) => `<button type="button" data-per="${k}" aria-pressed="${S.periode === k}">${esc(t)}</button>`).join("")}</div>` : dd}</div>`;
  const moi = avec.find(r => r.me), devant = moi && avec[moi.k - 2];
  const moiR = moi ? `<div class="moi-rang"><b class="rang">${moi.k}<sup>${moi.k === 1 ? "er" : "e"}</sup></b><span class="num">${moi.sc}${u || " Elo"}</span><span class="petit">${devant ? `· ${devant.sc - moi.sc}${u || " Elo"} derrière ${esc(devant.p)}` : "· en tête"}</span></div>`
    : `<p class="petit moi-rang-vide">${xp ? "Pas encore d'XP publiée." : "Pas encore d'Elo : il arrive après 5 exos d'un module relu."}</p>`;
  const note = S.cacheElo && !xp ? '<p class="petit note-cache">Ton Elo est caché ailleurs ; il reste calculé et visible ici.</p>' : "";
  let vis = "";
  if(avec.length){
    const max = avec[0].sc, min = avec[avec.length - 1].sc;
    const pas = xp ? Math.max(50, Math.pow(10, Math.floor(Math.log10(Math.max(max, 1)))) / 2) : 50;
    const plancher = xp ? 0 : Math.floor((min - 40) / pas) * pas, haut = Math.max(max, plancher + pas);
    const W = s => ((s - plancher) / (haut - plancher) * 86).toFixed(2);
    const grads = Array.from({length: Math.floor((haut - plancher) / pas) + 1}, (_, i) => plancher + i*pas);
    const t = avec.slice(0, 3), fl = (avec[avec.length - 1].sc) - 40, Hm = s => Math.round(70 + (s - fl) / Math.max(max - fl, 1) * 110);
    const podium = `<div class="podium">${[1, 0, 2].map((i, k) => t[i] ? `<div class="marche-col p${i + 1}" style="animation-delay:${[.1, 0, .2][k]}s"><div class="plaque"><b>${esc(t[i].p)}${t[i].me ? " · toi" : ""}</b><span class="num">${t[i].sc}${u}</span><small>${i ? "−" + (t[0].sc - t[i].sc) + " du 1er" : "en tête"}</small></div><div class="marche" style="--h:${Hm(t[i].sc)}px"><span class="r">${i + 1}</span></div></div>` : "<div></div>").join("")}</div>`;
    const grad = `<div class="graduation" aria-hidden="true"><span></span><span></span><span class="g">${grads.map(g => `<span style="left:${W(g)}%">${g}</span>`).join("")}</span><span></span></div>`;
    const course = `<ol class="course">${avec.map((r, i) => `<li class="${r.me ? "moi" : ""}" style="animation-delay:${Math.min(i, 14)*.025}s"><span class="rk">${r.k}</span><span class="pseudo" data-sc="${r.sc}${u}">${esc(r.p)}${r.me ? " · toi" : ""}</span><span class="piste"><span class="barre" style="width:${W(r.sc)}%;animation-delay:${Math.min(i, 14)*.03}s"></span><span class="valeur num">${r.sc}${u}</span></span><span class="ecart">${i ? "−" + (avec[0].sc - r.sc) : "1er"}</span></li>`).join("")}</ol>`;
    vis = podium + grad + course;
  }
  const sansH = sans.length ? `<p class="petit sans-score">${xp ? "Sans XP publiée" : "Pas encore d'Elo"} : ${sans.map(r => esc(r.p) + (r.me ? " (toi)" : "")).join(", ")}</p>` : "";
  const auj = M.jourDe(Date.now());
  const js = Object.entries(D.joueurs).filter(([, j]) => j && typeof j.pseudo === "string").map(([uid, j]) => {
    const jours = Object.keys((D.cl[uid] && D.cl[uid].jours) || {}).filter(x => /^\d{4}-\d\d-\d\d$/.test(x) && x <= auj).sort();
    const der = jours[jours.length - 1], d = der ? ecart(der, auj) : null;
    const moi = uid === D.uid && D.serie.aujourdhui;             // toi : ton journal fait foi (rien n'est publié avant la bascule)
    return {p: j.pseudo, on: der === auj || moi, vu: moi || d === 0 ? "auj." : d == null ? "jamais" : d === 1 ? "hier" : `il y a ${d} j`, d: d == null ? 1e9 : d};
  }).sort((a, b) => a.d - b.d || a.p.localeCompare(b.p));
  const joueurs = `<aside class="joueurs"><h4>Joueurs · ${js.filter(x => x.on).length} actifs aujourd'hui</h4>${js.map(x => `<div class="joueur"><i class="${x.on ? "en-ligne" : ""}"></i><span>${esc(x.p)}</span><span>${x.vu}</span></div>`).join("")}</aside>`;
  return `<div class="cla"><div>${n(ctr, 0)}${n(moiR, 1)}${note}${courbe()}${vis}${sansH}</div>${joueurs}</div>`;
}

/* ---------- Réglages ---------- */
function pageReglages(){
  const ps = D.moi.pseudo || "";
  return [`<h1 class="titre-page">Réglages</h1>`,
    `<section class="reglages"><div class="reg-ligne"><span class="avatar">${esc(ps.charAt(0).toUpperCase() || "?")}</span><span><b>${esc(ps || "—")}</b><small>${esc(D.email)}</small></span></div>
     <button type="button" class="reg-ligne reg-bouton" data-cache aria-pressed="${S.cacheElo}"><span>Cacher l'Elo<small>Masqué partout à l'affichage ; il reste calculé et visible au classement.</small></span><span class="interrupteur ${S.cacheElo ? "on" : ""}" aria-hidden="true"></span></button>
     ${D.admin ? `<a class="reg-ligne reg-bouton reg-admin" href="${B}index.html#admin"><span>Panneau admin<small>Classe, calendrier, modules, annonces, signalements.</small></span>${I.retour.replace('class="ico"', 'class="ico" style="transform:scaleX(-1)"')}</a>` : ""}
     <div class="reg-ligne"><button type="button" class="btn btn-contour" data-deconnexion>Se déconnecter</button></div></section>`].map(n).join("");
}

/* ---------- page d'attente d'un module ---------- */
function pageAttente(){
  const nom = nomV2(MODULE);
  return [`<a class="btn-discret btn retour-modules" href="${B}index.html#modules">${I.retour}Modules</a>`, `<h1 class="titre-page">${esc(nom)}</h1>`, `<p class="petit">En cours de réécriture : ce module revient en v2, relu et avec sa propre interface.</p>`].map(n).join("");
}

/* ---------- rendu ---------- */
const route = () => (location.hash || "").replace(/^#/, "");
let tClasse = 0;
function rendre(){
  const hub = document.getElementById("hub");
  if(!D.pret){ return; }
  if(PAGE === "module"){
    if(!visible(MODULE)){ location.replace(B + "index.html#modules"); return; }
    hub.innerHTML = statut("") + onglets("");
    hub.hidden = false; return;
  }
  if(PAGE === "attente"){
    if(!visible(MODULE)){ location.replace(B + "index.html#modules"); return; }
    hub.innerHTML = statut("") + `<main class="page attente">${pageAttente()}</main>` + onglets("");
    hub.hidden = false; return;
  }
  const r = route();
  const acc = document.querySelector(".accueil:not(.voile)");
  if(r === "admin" && !D.admin){ location.replace(B + "index.html#modules"); return; }   // les règles Firestore refusent de toute façon
  if(!["modules", "classement", "reglages", "admin"].includes(r)){
    hub.hidden = true; hub.innerHTML = "";
    if(!acc){ document.body.insertAdjacentHTML("afterbegin", accueil()); window.NEXT_ACCUEIL.monter(document.querySelector(".accueil:not(.voile)"), {base: B, versHub}); }
    document.title = "BIC2";
    return;
  }
  if(acc) acc.remove();
  if(r === "classement"){ lireClassement().then(() => { if(route() === "classement") peindre(); }); clearInterval(tClasse); tClasse = setInterval(() => { if(route() === "classement" && !document.hidden) lireClassement().then(() => route() === "classement" && peindre()); }, 5*60e3); }
  else clearInterval(tClasse);
  peindre();
}
let routePeinte = "";
function peindre(){
  const hub = document.getElementById("hub"), r = route();
  if(r === "modules" && routePeinte !== "modules" && nonLue() && !calme.matches && !D.fil) D.clignote = true;   // annonce non lue : la bulle clignote 2 fois
  routePeinte = r;
  if(r === "admin"){
    const main = hub.querySelector("main.page-admin");
    if(main && window.NEXT_ADMIN){ hub.querySelector(".statut").outerHTML = statut(r); return; }   // le panneau garde son état
    hub.innerHTML = statut(r) + `<main class="page page-admin"><p class="petit">Chargement du panneau…</p></main>` + onglets(r);
    hub.hidden = false; document.title = "Admin · BIC2";
    monterAdmin(hub.querySelector("main.page-admin"));
    return;
  }
  const corps = r === "classement" ? pageClassement() : r === "reglages" ? pageReglages() : pageModules();
  hub.innerHTML = statut(r) + `<main class="page page-${r}">${corps}</main>` + onglets(r);
  hub.hidden = false;
  hub.classList.toggle("entree", S.entree);
  document.title = {modules: "Modules · BIC2", classement: "Classement · BIC2", reglages: "Réglages · BIC2"}[r];
  if(D.clignote) setTimeout(() => { D.clignote = false; const b = document.querySelector(".statut .bulle"); if(b) b.classList.remove("clignote"); }, 1400);
}

/* ---------- panneau admin (admin.js + admin.css, chargés à la première visite de #admin) ---------- */
let adminCharge = null;
async function monterAdmin(main){
  adminCharge = adminCharge || Promise.all([chargerScript(`${B}admin.js${V}`), new Promise(ok => {
    const l = document.createElement("link"); l.rel = "stylesheet"; l.href = `${B}admin.css${V}`; l.onload = l.onerror = ok; document.head.appendChild(l); })]);
  await adminCharge;
  if(!window.NEXT_ADMIN){ main.innerHTML = `<p class="petit">Le panneau n'a pas pu se charger.</p>`; return; }
  window.NEXT_ADMIN.monter(main, {db: D.db, uid: D.uid, B, mj: D.mj, liste: D.liste, cat: D.cat, cal: D.cal, annonce: D.annonce, masques: D.masques,
    corrections: D.corr, nomV2, carte, esc, calme,
    /* le panneau a écrit : le hub suit sans relire la base */
    maj(x){
      if(x.cal) D.cal = x.cal;
      if(x.annonce) D.annonce = x.annonce;
      if(x.masques) D.masques = x.masques;
      if(x.corrections){ D.corr = x.corrections; M.corrections(D.cat, D.corr); D.res = M.rejouer(D.evs, D.cat); }
      const st = document.querySelector("#hub .statut"); if(st) st.outerHTML = statut(route());
    }});
}
function versHub(){
  if(!S.vu){ S.vu = true; LS.set("bic2.next.vu", "1"); }
  S.entree = !calme.matches;
  location.hash = "#modules";
  setTimeout(() => { S.entree = false; document.getElementById("hub").classList.remove("entree"); }, 1400);
}

/* ---------- interactions ---------- */
document.addEventListener("click", e => {
  const t = e.target;
  if(t.closest("[data-fil]")){ ouvrirFil(!D.fil); return; }
  if(D.fil && !t.closest(".fil-annonces")) ouvrirFil(false);
  if(t.closest("[data-cache]")){ S.cacheElo = !S.cacheElo; LS.set("bic2.next.cacheElo", S.cacheElo ? "1" : "0"); peindre(); return; }
  if(t.closest("[data-deconnexion]")){ window.BIC2 && window.BIC2.deconnexion && window.BIC2.deconnexion(); return; }
  if(t.closest("[data-dd]")){ S.dd = !S.dd; peindre(); return; }
  const mc = t.closest("[data-modc]");
  if(mc){ if(mc.getAttribute("aria-disabled") === "true") return; S.modC = mc.dataset.modc; S.dd = false; peindre(); return; }
  if(S.dd && !t.closest(".deroulant")){ S.dd = false; peindre(); }
  const mo = t.closest("[data-mode]"); if(mo){ S.mode = mo.dataset.mode; S.dd = false; peindre(); return; }
  const pe = t.closest("[data-per]"); if(pe){ S.periode = pe.dataset.per; peindre(); return; }
  const ci = t.closest("[data-cible]");
  if(ci){
    const c = document.querySelector(`.carte-module[data-m="${CSS.escape(ci.dataset.cible)}"]`);
    if(c){ c.scrollIntoView({behavior: calme.matches ? "auto" : "smooth", block: "center"}); c.classList.remove("vise"); void c.offsetWidth; c.classList.add("vise"); setTimeout(() => c.classList.remove("vise"), 1500); }
    return;
  }
  const hr = t.closest(".frise [data-href]"); if(hr){ location.href = hr.dataset.href; }
});
document.addEventListener("keydown", e => {
  const p = e.target.closest && e.target.closest(".frise .point[tabindex]");
  if(p && (e.key === "Enter" || e.key === " ")){ e.preventDefault(); p.click(); }
  if(e.key === "Escape" && S.dd){ S.dd = false; peindre(); }
  if(e.key === "Escape" && D.fil) ouvrirFil(false);
});
document.addEventListener("pointermove", e => {
  const f = e.target.closest && e.target.closest("[data-courbe]"); if(!f) return;
  const svg = f.querySelector("svg"), r = svg.getBoundingClientRect(), pts = D.res.global.courbe.filter(p => p.elo != null);
  const i = Math.round(Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1) * (pts.length - 1));
  const l = svg.querySelector(".curseur"), x = (i / (pts.length - 1) * 600).toFixed(1);
  l.setAttribute("x1", x); l.setAttribute("x2", x); l.setAttribute("opacity", "1");
  f.querySelector("figcaption").textContent = detailCourbe(i);
});
addEventListener("hashchange", rendre);
addEventListener("online", () => D.pret && route() && peindre());
addEventListener("offline", () => D.pret && route() && peindre());

/* ---------- démarrage ---------- */
const pret = charger().then(() => { rendre(); document.documentElement.dataset.hub = "pret"; })
  .catch(e => { D.erreur = e; console.error(e); const h = document.getElementById("hub"); h.hidden = false; h.innerHTML = `<main class="page"><p class="petit">Impossible de charger le hub : ${esc(e.message)}</p></main>`; });

/* état lisible par les tests (rien de secret : ce que l'écran montre déjà) */
window.NEXT_HUB = {pret, etat: () => ({route: route(), cacheElo: S.cacheElo, serie: D.serie, global: D.res && {elo: D.res.global.elo, points: D.res.global.courbe.length},
  modules: D.res && D.res.modules, evenements: D.evs.length, cartes: Object.keys(window.BIC2_CARTES || {}), lu: D.luA,
  admin: D.admin, masques: D.masques.slice(), annonces: filAnnonces().length, nonLue: nonLue()}),
  /* pour les pages de module à venir (recherche « Aussi dans ») : modules masqués pour ce compte */
  masques: () => D.admin ? [] : D.masques.slice(),
  /* page d'un module (data-page="module") : contexte déjà chargé par le hub (aucune lecture de plus) */
  ctx: () => ({db: D.db, uid: D.uid, cat: D.cat, evs: D.evs, mj: D.mj, cacheElo: S.cacheElo, admin: D.admin, corrections: D.corr}),
  /* le module a ajouté des réponses (session du journal) : Elo de la barre recalculé, sans relire la base */
  rafraichir(session){ if(!D.pret) return; D.res = M.rejouer(D.evs.concat(session || []), D.cat); const st = document.querySelector("#hub .statut"); if(st) st.outerHTML = statut(route() || ""); }};
})();

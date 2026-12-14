/* =====================================================================
   BIC2.exe v2 — next/moteur.js
   Moteur v2 (claude/REFONTE.md, sous-tâche 3) : CALCUL PUR, journal → Elo,
   XP et réussites. Aucune écriture, aucune publication.
   - Rejoue le journal existant sans changer son format (q, ok, e, mo, h, t,
     plus s = score 0-1 et r = passage, déjà présents en v1).
   - Brique, niveau, forme et poids viennent des BANQUES, jamais du journal.
   - Elo : un par module et par élève, seulement pour les modules relus :
     `elo: "AAAA-MM-JJ"` dans banques/modules.json = jour d'activation ; seules
     les réponses de ce jour et après comptent (jamais les résultats d'avant la
     relecture). `elo: false` : hors Elo. DD : XP seulement.
   - Item jugé faux (signalement accepté, config/corrections) : ses réponses d'avant
     la correction sont ignorées par l'Elo (comptées en XP et réussites) → corrections().
   Navigateur : window.NEXT_MOTEUR · Node (tests) : globalThis.NEXT_MOTEUR
   ===================================================================== */
(() => {
"use strict";

/* ---------- règles fixes (changer une règle = passer par Claude) ---------- */
const R = {
  heureJour: 4,                       // le jour change à 4 h (comme v1)
  abandonMin: 20,                     // passage d'exo sans activité → compté, étapes non tentées à 0
  indices: [1, .5, .25],              // facteur sur l'étape : 0, 1, 2 indices (et plus)
  poidsPartie: {exo: 1, question: .3, situation: .3},
  departEleve: 1000, plancher: 600,
  departNiveau: {1: 850, 2: 1000, 3: 1150},
  decalageNiveau: 150,                // adversaire d'un item = cote de sa brique + 150 × (niveau − niveau moyen de la brique)
                                      // (brique mixte de niveau moyen 2 : −150 Facile · 0 · +150 Difficile ; 14 déc.)
  placement: 5,                       // exos de placement par module
  kPlacementSuite: 32, kStable: 20, nKSuite: 10,
  classeMaxParEleve: 5,               // un élève ne pèse pas plus de 5 parties sur une brique
  classePrudence: 30,                 // correction appliquée à N / (N + 30)
  classeMaxEcart: 300,                // ±300 autour de la cote de départ
  xp: {etape: 10, qcm: 5, mini: 2}, reussiteExo: .75,
  serie: {exos: 1, questions: 5},     // jour actif : au moins 1 exo terminé OU 5 questions (QCM, situations) ;
                                      // samedi, dimanche, vacances neutres ; un jour de semaine sans activité remet à 0
  variationJours: 7                   // variation de l'Elo global affichée dans la barre de statut
};

const ymd = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const jourDe = t => ymd(new Date(t - R.heureJour*36e5));
const attendu = (eleve, brique) => 1 / (1 + Math.pow(10, (brique - eleve) / 400));
const borne = (x, a, b) => Math.max(a, Math.min(b, x));
/* décalage de l'adversaire selon le niveau de l'item, centré sur le niveau moyen de sa brique (pas de double compte) */
const adversaire = (it, bq) => [1, 2, 3].includes(it.niveau) && bq && bq.niveauMoyen ? Math.round(R.decalageNiveau * (it.niveau - bq.niveauMoyen)) : 0;

/* ---------- catalogue : ce que le moteur croit des banques ---------- */
/* modulesJson = banques/modules.json ; chapitres = {module: [chapitre v2…]} ;
   dd = [chapitres v1 de dev-durable] (lus tels quels, hors Elo) */
function construireCatalogue(modulesJson, chapitres, dd){
  const cat = {items:{}, minis:{}, briques:{}, modules:{}, corrections:{}};
  for(const [m, def] of Object.entries(modulesJson || {})){
    cat.modules[m] = {elo: typeof def.elo === "string" && /^\d{4}-\d{2}-\d{2}$/.test(def.elo) ? def.elo : null};
    const niveaux = {};
    for(const ch of chapitres[m] || []){
      if(!ch) continue;
      for(const b of ch.briques || []) cat.briques[b.id] = {module: m, depart: R.departEleve};
      for(const n of ch.notions || []) for(const p of n.pasapas || []) if(p && p.q && p.q.id) cat.minis[p.q.id] = m;
      for(const it of ch.items || []){
        if(!it || !it.id) continue;
        const etapes = (it.etapes || []).map(e => ({poids: [1,2,3].includes(e && e.poids) ? e.poids : 1, guide: !!(e && e.guide)}));
        cat.items[it.id] = {module: m, brique: it.brique, niveau: it.niveau, forme: it.forme, etapes, final: !!it.final};
        if(!it.retire && [1,2,3].includes(it.niveau)) (niveaux[it.brique] || (niveaux[it.brique] = [])).push(it.niveau);
      }
    }
    /* départ de la brique : niveau moyen de ses items (850 · 1000 · 1150, interpolé) */
    for(const [b, ns] of Object.entries(niveaux)) if(cat.briques[b]){
      const moy = ns.reduce((a, x) => a + x, 0) / ns.length;
      cat.briques[b].depart = Math.round(R.departNiveau[1] + (moy - 1) * (R.departNiveau[2] - R.departNiveau[1]));
      cat.briques[b].niveauMoyen = moy;
    }
  }
  /* développement durable (banque v1, non migrée) : QCM et « Coche les vérités » seulement ;
     ses questions rédigées sont des flashcards (événements « carte », sans XP en v1 comme en v2) */
  if(dd && dd.length){
    cat.modules["dev-durable"] = {elo: null, v1: true};
    for(const ch of dd) for(const it of (ch && ch.items) || [])
      if(it && it.id && (it.type === "qcm" || it.type === "qcm-multi"))
        cat.items[it.id] = {module: "dev-durable", forme: "question", etapes: [{poids: 1, guide: false}], final: false};
  }
  return cat;
}

/* ---------- cote des briques : départ + correction par la classe ---------- */
/* resumes = [{briques: {<brique>: [parties, moyenne]}}] (champ du résumé de classement, publié après la bascule) */
function cotesBriques(cat, resumes){
  const somme = {};
  for(const r of resumes || []){
    const b = r && r.briques; if(!b || typeof b !== "object") continue;
    for(const [id, v] of Object.entries(b)){
      if(!cat.briques[id] || !Array.isArray(v)) continue;
      const n = Math.min(R.classeMaxParEleve, Math.max(0, Math.floor(+v[0] || 0))), moy = +v[1];
      if(!n || !isFinite(moy)) continue;
      const s = somme[id] || (somme[id] = {n: 0, x: 0});
      s.n += n; s.x += n * borne(moy, 0, 1);
    }
  }
  const cotes = {};
  for(const [id, b] of Object.entries(cat.briques)){
    const s = somme[id];
    if(!s){ cotes[id] = b.depart; continue; }
    const p = borne(s.x / s.n, .02, .98);
    const ecart = 400 * Math.log10((1 - p) / p) * s.n / (s.n + R.classePrudence);
    cotes[id] = Math.round(b.depart + borne(ecart, -R.classeMaxEcart, R.classeMaxEcart));
  }
  return cotes;
}

/* ---------- 1. journal → parties ---------- */
function nettoyer(evenements, cat, maintenant){
  const tMax = maintenant + 5*6e4, vus = new Set(), out = [];
  for(const e of evenements || []){
    if(!e || typeof e !== "object" || typeof e.q !== "string" || e.q.length > 120) continue;
    const t = +e.t; if(!isFinite(t) || t <= 0 || t > tMax) continue;
    if(typeof e.i === "string"){ if(e.i.length > 40 || vus.has(e.i)) continue; vus.add(e.i); }
    const it = cat.items[e.q], mini = cat.minis[e.q];
    if(!it && !mini) continue;                                   // inconnu, carte, note lue : ignoré
    let sc = e.s != null && isFinite(+e.s) ? borne(+e.s, 0, 1) : (e.ok ? 1 : 0);
    const h = Math.max(0, Math.floor(+e.h || 0));
    sc *= R.indices[Math.min(h, R.indices.length - 1)];
    const x = {t, q: e.q, sc};
    if(it){
      x.f = e.e === "f";
      x.e = x.f ? -1 : Math.max(0, Math.floor(+e.e || 0));
      if(!x.f && x.e >= Math.max(1, it.etapes.length)) continue;  // étape inexistante
      if(x.f && !it.final) continue;
      x.r = e.r != null ? String(e.r).slice(0, 40) : "?" + jourDe(t);
    }
    out.push(x);
  }
  return out.sort((a, b) => a.t - b.t);
}

/* résultat d'un passage : max(réponse finale, moyenne des étapes pondérée par `poids`) */
function resultat(it, run){
  const comptees = it.etapes.map((e, k) => k).filter(k => !it.etapes[k].guide);
  const ks = comptees.length ? comptees : it.etapes.map((e, k) => k);
  const total = ks.reduce((a, k) => a + it.etapes[k].poids, 0) || 1;
  const etapes = ks.reduce((a, k) => a + it.etapes[k].poids * (run.etapes[k] != null ? run.etapes[k] : 0), 0) / total;
  return {res: Math.max(run.final != null ? run.final : 0, etapes), poidsTotal: total};
}

function parties(evs, cat, maintenant){
  const liste = [], runs = new Map(), minis = [];
  for(const x of evs){
    if(cat.minis[x.q] && !cat.items[x.q]){ minis.push(x); continue; }
    const it = cat.items[x.q];
    if(it.forme === "question" && it.etapes.length <= 1){ liste.push({t: x.t, q: x.q, res: x.sc, poidsTotal: 1}); continue; }
    const cle = x.q + "|" + x.r;
    const run = runs.get(cle) || {q: x.q, etapes: {}, final: null, t: x.t};
    runs.set(cle, run);
    if(x.f){ if(run.final == null) run.final = x.sc; }
    else if(run.etapes[x.e] == null) run.etapes[x.e] = x.sc;     // 1re tentative de l'étape
    run.t = x.t;
  }
  let enCours = 0;
  for(const run of runs.values()){
    const it = cat.items[run.q];
    const comptees = it.etapes.map((e, k) => k).filter(k => !it.etapes[k].guide);
    const fini = run.final != null && run.final > 0
      || comptees.length && comptees.every(k => run.etapes[k] != null)
      || maintenant - run.t > R.abandonMin * 6e4;
    if(!fini){ enCours++; continue; }
    liste.push(Object.assign({t: run.t, q: run.q}, resultat(it, run)));
  }
  return {liste: liste.sort((a, b) => a.t - b.t), minis, enCours};
}

/* cote de performance : la cote qui explique le mieux ces résultats (placement) */
function performance(pts){
  const f = c => pts.reduce((a, p) => a + p.w * (p.res - attendu(c, p.b)), 0);
  let lo = R.plancher, hi = Math.max(...pts.map(p => p.b)) + 400;
  if(f(hi) >= 0) return hi;
  if(f(lo) <= 0) return lo;
  for(let k = 0; k < 40; k++){ const mid = (lo + hi) / 2; if(f(mid) > 0) lo = mid; else hi = mid; }
  return (lo + hi) / 2;
}

/* ---------- 2. rejeu complet ---------- */
/* ctx = {cotes: {brique: cote}, maintenant} → résultat entièrement recalculé */
function rejouer(evenements, cat, ctx = {}){
  const maintenant = ctx.maintenant || Date.now();
  const cotes = ctx.cotes || cotesBriques(cat, []);
  const {liste, minis, enCours} = parties(nettoyer(evenements, cat, maintenant), cat, maintenant);

  const mods = {};
  const mod = m => mods[m] || (mods[m] = {xp: 0, reussites: 0, parties: 0, elo: cat.modules[m] && cat.modules[m].elo
    ? {cote: null, placement: 0, placementPts: [], exosApres: 0, place: null} : null});
  const briques = {};                                            // publication future : [parties, moyenne] (exos, modules actifs)
  const evElo = [];                                              // pour la courbe globale

  /* mini-exercices du Pas à pas : 2 XP à la 1re réussite */
  const minisOk = new Set();
  for(const x of minis) if(x.sc >= .999 && !minisOk.has(x.q)){ minisOk.add(x.q); mod(cat.minis[x.q]).xp += R.xp.mini; }

  for(const p of liste){
    const it = cat.items[p.q], m = mod(it.module), exo = it.forme === "exo";
    m.parties++;
    if(exo){ m.xp += R.xp.etape * p.res * p.poidsTotal; if(p.res >= R.reussiteExo) m.reussites++; }
    else { m.xp += R.xp.qcm * p.res; if(p.res >= .999) m.reussites++; }

    /* Elo et publication : seulement depuis le jour d'activation du module (relu) */
    const depuis = cat.modules[it.module] && cat.modules[it.module].elo;
    if(!depuis || jourDe(p.t) < depuis) continue;
    /* item jugé faux (signalement accepté) : ses réponses d'avant la correction ne touchent pas l'Elo */
    if(cat.corrections && cat.corrections[p.q] && p.t < cat.corrections[p.q]) continue;
    if(exo && it.brique && cat.briques[it.brique]){
      const b = briques[it.brique] || (briques[it.brique] = [0, 0]); b[0]++; b[1] += p.res;
    }
    const E = m.elo; if(!E || !it.brique) continue;
    const w = R.poidsPartie[it.forme] || R.poidsPartie.exo;
    const bq = cat.briques[it.brique];
    const cb = (cotes[it.brique] != null ? cotes[it.brique] : R.departEleve) + adversaire(it, bq);
    if(E.cote == null){
      E.placementPts.push({res: p.res, b: cb, w});
      if(exo) E.placement++;
      if(E.placement >= R.placement){
        E.cote = Math.max(R.plancher, performance(E.placementPts)); E.place = p.t;
        evElo.push({t: p.t, m: it.module, cote: E.cote, place: true});
      }
      continue;
    }
    const k = E.exosApres < R.nKSuite ? R.kPlacementSuite : R.kStable;
    const d = k * w * (p.res - attendu(E.cote, cb));
    const avant = E.cote;
    E.cote = Math.max(R.plancher, E.cote + d);
    if(exo) E.exosApres++;
    evElo.push({t: p.t, m: it.module, cote: E.cote, delta: E.cote - avant});
  }

  /* ---------- Elo global : moyenne des modules placés, un point par jour ---------- */
  const courant = {}, courbe = [];
  let jour = null, pt = null;
  for(const ev of evElo){
    const j = jourDe(ev.t);
    if(j !== jour){ jour = j; pt = {jour: j, elo: null, parts: {}, reperes: []}; courbe.push(pt); }
    if(ev.place) pt.reperes.push(ev.m);
    else { const n = Object.keys(courant).length || 1; pt.parts[ev.m] = (pt.parts[ev.m] || 0) + ev.delta / n; }
    courant[ev.m] = ev.cote;
    const vals = Object.values(courant);
    pt.elo = vals.reduce((a, x) => a + x, 0) / vals.length;
  }
  for(const p of courbe){ p.elo = Math.round(p.elo); for(const m in p.parts) p.parts[m] = Math.round(p.parts[m] * 10) / 10; }

  /* ---------- sortie arrondie ---------- */
  const modules = {};
  for(const [id, m] of Object.entries(mods)){
    modules[id] = {xp: Math.round(m.xp), reussites: m.reussites, parties: m.parties,
      elo: m.elo ? {cote: m.elo.cote == null ? null : Math.round(m.elo.cote), placement: Math.min(m.elo.placement, R.placement)} : null};
  }
  const publication = {};
  for(const [id, [n, x]] of Object.entries(briques)) publication[id] = [n, Math.round(x / n * 1000) / 1000];
  const vals = Object.values(courant);
  return {
    modules,
    global: {elo: vals.length ? Math.round(vals.reduce((a, x) => a + x, 0) / vals.length) : null, modules: Object.keys(courant), courbe},
    publication: {briques: publication},                         // NON publié avant la bascule
    enCours
  };
}

/* part de chaque module dans la variation du global depuis un jour donné (inclus) */
function partsDepuis(courbe, depuis){
  const s = {};
  for(const p of courbe || []) if(p.jour >= depuis) for(const [m, d] of Object.entries(p.parts)) s[m] = (s[m] || 0) + d;
  for(const m in s) s[m] = Math.round(s[m]);
  return s;
}

/* série (flamme) : jours actifs consécutifs ; week-ends et vacances [{debut, fin}] neutres ;
   aujourd'hui compte s'il est actif, sans casser la série s'il ne l'est pas encore */
function serie(evenements, cat, ctx = {}){
  const maintenant = ctx.maintenant || Date.now(), vac = ctx.vacances || [];
  const {liste} = parties(nettoyer(evenements, cat, maintenant), cat, maintenant);
  const n = {};
  for(const p of liste){
    const j = jourDe(p.t), c = n[j] || (n[j] = {exos: 0, questions: 0});
    if(cat.items[p.q].forme === "exo") c.exos++; else c.questions++;
  }
  const actif = j => !!n[j] && (n[j].exos >= R.serie.exos || n[j].questions >= R.serie.questions);
  const neutre = j => { const w = new Date(j + "T12:00:00").getDay(); return w === 0 || w === 6 || vac.some(v => v && j >= v.debut && j <= v.fin); };
  const avant = j => { const d = new Date(j + "T12:00:00"); d.setDate(d.getDate() - 1); return ymd(d); };
  const premier = Object.keys(n).sort()[0];
  let s = 0, j = jourDe(maintenant);
  if(actif(j)) s++;
  for(j = avant(j); premier && j >= premier; j = avant(j)){
    if(actif(j)) s++;
    else if(!neutre(j)) break;
  }
  return {jours: s, aujourdhui: actif(jourDe(maintenant))};
}

/* variation de l'Elo global sur les N derniers jours (aujourd'hui compris), placements exclus */
function variation(courbe, jours = R.variationJours, maintenant = Date.now()){
  const d = new Date(jourDe(maintenant) + "T12:00:00"); d.setDate(d.getDate() - (jours - 1));
  return Object.values(partsDepuis(courbe, ymd(d))).reduce((a, x) => a + x, 0);
}

/* ---------- chargement des banques (navigateur) ---------- */
async function chargerCatalogue(base = "banques/", baseV1 = "../banques/"){
  const lire = u => fetch(u, {cache: "no-cache"}).then(r => r.ok ? r.json() : null).catch(() => null);
  const modulesJson = await lire(base + "modules.json") || {};
  const chapitres = {};
  await Promise.all(Object.entries(modulesJson).map(async ([m, def]) => {
    chapitres[m] = await Promise.all((def.chapitres || []).map(ch => lire(`${base}${m}/${ch}.json`)));
  }));
  const liste = await lire(baseV1.replace(/banques\/$/, "") + "modules/liste.json") || [];
  const ddDef = liste.find(m => m && m.id === "dev-durable");
  const dd = ddDef ? await Promise.all((ddDef.chapitres || []).map(ch => lire(`${baseV1}dev-durable/${ch}.json`))) : [];
  return construireCatalogue(modulesJson, chapitres, dd.filter(Boolean));
}

/* événements du journal privé du joueur (data/users/<uid>/j_*) ; lecture économe (lireUneFois) :
   relue dans les 30 min, Firestore ne facture que les documents modifiés (correction A, 14 déc.) */
async function lireJournal(db, uid){
  const col = db.collection("data/users/" + uid);
  const snap = await (col.lireUneFois ? col.lireUneFois() : col.get());
  const evs = [];
  for(const d of snap.docs) if(/^j_/.test(d.id)) evs.push(...(((d.data() || {}).ev) || []));
  return evs;
}

/* items jugés faux (config/corrections.items = {id: date de correction, ms}) → cat.corrections */
function corrections(cat, doc){
  cat.corrections = {};
  const it = doc && doc.items;
  if(it && typeof it === "object") for(const [q, t] of Object.entries(it)) if(isFinite(+t) && +t > 0) cat.corrections[q] = +t;
  return cat;
}

const API = {REGLES: R, corrections, jourDe, attendu, adversaire, construireCatalogue, cotesBriques, rejouer, partsDepuis, serie, variation, chargerCatalogue, lireJournal};
(typeof window !== "undefined" ? window : globalThis).NEXT_MOTEUR = API;
})();

// Vérificateur des banques v2 (site/next/banques/). 0 erreur avant push.
//   node tools/migration/verifier.mjs
// - aucun id d'item ni de check migré ne disparaît (migration.json) ;
// - toutes les références sont résolues ; ids uniques ; brique et niveau partout ;
// - types de réponse connus ; pas de nombre / expr dans une question.
// Un id présent en v1 mais absent de migration.json (ajouté à l'ancien site après la
// migration) n'est qu'un avertissement : il faudra le reporter à la reprise du module.

import fs from "node:fs";
import path from "node:path";
import { V1, V2, TYPES_REP } from "./config.mjs";

const erreurs = [], avert = [];
const err = (ou, m) => erreurs.push(`${ou} : ${m}`);
const lire = f => JSON.parse(fs.readFileSync(f, "utf8"));

const index = lire(path.join(V2, "modules.json"));
const snap = lire(path.join(V2, "migration.json"));
const mods = {};

for (const [mod, { sources, chapitres, elo, chronoQcm }] of Object.entries(index)) {
  if (chronoQcm !== undefined && !(Number.isInteger(chronoQcm) && chronoQcm > 0)) err(mod, "chronoQcm : entier positif (secondes par question) attendu");
  if (elo !== undefined && elo !== false && !(typeof elo === "string" && /^\d{4}-\d{2}-\d{2}$/.test(elo))) err(mod, "elo : false ou date d'activation \"AAAA-MM-JJ\" attendue");
  const M = mods[mod] = { chaps: [], notions: new Set(), ordres: new Set(), briques: new Set(), items: new Map(), qs: new Set(), controles: [] };
  for (const id of chapitres) {
    const f = path.join(V2, mod, `${id}.json`);
    if (!fs.existsSync(f)) { err(mod, `chapitre ${id} manquant`); continue; }
    const c = lire(f);
    M.chaps.push(c);
    if (c.module !== mod) err(c.id, `module « ${c.module} » au lieu de « ${mod} »`);
    if (M.ordres.has(c.ordre)) err(c.id, `ordre ${c.ordre} en double`);
    M.ordres.add(c.ordre);
    for (const n of c.notions || []) {
      if (M.notions.has(n.id)) err(c.id, `notion ${n.id} en double`);
      M.notions.add(n.id);
      for (const p of n.pasapas || []) if (p.q) {
        if (M.qs.has(p.q.id)) err(c.id, `mini-exercice ${p.q.id} en double`);
        M.qs.add(p.q.id);
      }
      for (const k of n.cartes || []) { if (M.qs.has(k.id)) err(c.id, `carte ${k.id} en double`); M.qs.add(k.id); }
    }
    for (const b of c.briques || []) { if (M.briques.has(b.id)) err(c.id, `brique ${b.id} en double`); M.briques.add(b.id); }
    for (const it of c.items || []) {
      if (M.items.has(it.id)) err(c.id, `item ${it.id} en double`);
      M.items.set(it.id, it);
    }
  }
  const fc = path.join(V2, mod, "controles.json");
  if (fs.existsSync(fc)) M.controles = lire(fc);

  // --- aucun id migré perdu ---
  const s = snap.modules[mod] || { items: [], checks: [] };
  const ctlIds = new Set(M.controles.map(c => c.id));
  for (const id of s.items) if (!M.items.has(id) && !ctlIds.has(id)) err(mod, `item ${id} perdu depuis la migration`);
  for (const id of s.checks) if (!M.qs.has(id)) err(mod, `check ${id} perdu depuis la migration`);

  // --- ids v1 ajoutés après la migration (avertissement) ---
  const migres = new Set([...s.items, ...s.checks]);
  for (const v1 of sources) {
    const dir = path.join(V1, v1);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".json"))) {
      const c = lire(path.join(dir, f));
      for (const it of c.items || []) if (!migres.has(it.id)) avert.push(`${mod} : item v1 ${it.id} ajouté depuis la migration, à reporter`);
      (c.notions || []).forEach((n, k) => {
        const id = n.check && (n.check.id || `${c.id}-ctl-${k}`);
        if (id && !migres.has(id)) avert.push(`${mod} : check v1 ${id} ajouté depuis la migration, à reporter`);
      });
    }
  }
}

// --- références et règles ---
function renvois(o, mod, ou) {
  if (typeof o === "string") {
    for (const [, ref] of o.matchAll(/\{\{([^}|]+)(?:\|[^}]*)?\}\}/g)) {
      const m = /^([\w-]+):(.+)$/.exec(ref);
      const [cible, id] = m ? [m[1], m[2]] : [mod, ref];
      const M = mods[cible];
      if (!M) { err(ou, `{{${ref}}} : module ${cible} inconnu`); continue; }
      const ch = /^ch(\d+)$/.exec(id);
      if (ch ? !M.ordres.has(+ch[1]) : !M.notions.has(id)) err(ou, `{{${ref}}} ne pointe vers rien`);
    }
  } else if (Array.isArray(o)) o.forEach(x => renvois(x, mod, ou));
  else if (o && typeof o === "object") for (const v of Object.values(o)) renvois(v, mod, ou);
}
const repOk = (r, ou) => { if (!r || !TYPES_REP.includes(r.type)) err(ou, `type de réponse inconnu « ${r && r.type} »`); };
/* php au format du prof (FORMAT-V2 § 5) : chaque test donne toutes les vars ; étape « depuis: final » valide */
const phpOk = (r, it, ou) => {
  if (!r || r.type !== "php") return;
  if (r.depuis !== undefined) {
    const f = it.final && it.final.rep;
    if (r.depuis !== "final" || !f || f.type !== "php") err(ou, "depuis : \"final\" seulement si l'item a un final php");
    else for (const i of [].concat(r.tests || [])) if (!Number.isInteger(i) || !(f.tests || [])[i]) err(ou, `depuis final : test ${i} introuvable`);
    return;
  }
  if (r.vars !== undefined) {
    if (!Array.isArray(r.vars) || !r.vars.length) err(ou, "vars : liste de noms attendue");
    else (r.tests || []).forEach((t, k) => { if (!t.v || r.vars.some(n => !(n in t.v))) err(ou, `test ${k} : v doit donner ${r.vars.join(", ")}`); });
  }
};

for (const [mod, M] of Object.entries(mods)) {
  const notion = (id, ou) => { if (!M.notions.has(id)) err(ou, `notion ${id} introuvable`); };
  for (const c of M.chaps) {
    renvois(c, mod, c.id);
    for (const n of c.notions || []) {
      const ou = `${c.id} notion ${n.id}`;
      (n.pre || []).forEach(p => notion(p, ou));
      if (n.methode && !M.items.has(n.methode)) err(ou, `methode ${n.methode} introuvable`);
      for (const p of n.pasapas || []) if (p.q) repOk(p.q.rep, `${ou} ${p.q.id}`);
    }
    for (const b of c.briques || []) (b.notions || []).forEach(x => notion(x, `${c.id} brique ${b.id}`));
    for (const it of c.items || []) {
      const ou = `${c.id} item ${it.id}`;
      if (it.notion) notion(it.notion, ou); else if (!it.retire) err(ou, "sans notion");
      if (!M.briques.has(it.brique)) err(ou, `brique « ${it.brique} » introuvable`);
      if (![1, 2, 3].includes(it.niveau)) err(ou, "niveau absent ou hors 1-3");
      if (!["question", "situation", "exo"].includes(it.forme)) err(ou, `forme « ${it.forme} » inconnue`);
      if (!it.retire && !(it.etapes || []).length) err(ou, "aucune étape");
      if (it.final) { repOk(it.final.rep, `${ou} final`); phpOk(it.final.rep, it, `${ou} final`); }
      (it.etapes || []).forEach((e, j) => {
        repOk(e.rep, `${ou} étape ${j}`); phpOk(e.rep, it, `${ou} étape ${j}`);
        if (e.poids !== undefined && ![1, 2, 3].includes(e.poids)) err(`${ou} étape ${j}`, "poids hors 1-3 (Elo)");
        if (e.erreurs !== undefined) {
          if (!Array.isArray(e.erreurs)) err(`${ou} étape ${j}`, "erreurs : liste attendue");
          else e.erreurs.forEach((x, k) => {
            if (!x || x.si === undefined || typeof x.msg !== "string" || !x.msg || !(typeof x.score === "number" && x.score >= 0 && x.score < 1))
              err(`${ou} étape ${j}`, `erreur typique ${k} : {si, score (0 ≤ score < 1), msg} attendus`);
          });
        }
        (e.notions || []).forEach(x => notion(x, `${ou} étape ${j}`));
        const calcul = e.rep && ["nombre", "expr"].includes(e.rep.type);
        if (calcul && (it.forme === "question" || (it.forme === "situation" && j < it.etapes.length - 1)))
          err(ou, `réponse ${e.rep.type} interdite ici (forme ${it.forme})`);
      });
      for (const id of it.regroupe || []) if (!M.items.has(id)) err(ou, `item regroupé ${id} introuvable`);
    }
  }
  for (const ctl of M.controles) {
    const ou = `${mod}/controles ${ctl.id}`;
    if (!ctl.source) err(ou, "sans source");
    for (const p of ctl.programme || []) if (!M.briques.has(p) && !(/^ch(\d+)$/.test(p) && M.ordres.has(+p.slice(2)))) err(ou, `programme ${p} introuvable`);
    for (const id of [...((ctl.sujet || {}).items || []), ...(ctl.items || [])]) if (!M.items.has(id)) err(ou, `item ${id} introuvable`);
    renvois(ctl, mod, ou);
  }
}

const nItems = Object.values(mods).reduce((s, M) => s + M.items.size, 0);
for (const a of avert) console.warn("avertissement : " + a);
if (erreurs.length) {
  console.error(`${erreurs.length} erreur(s) :\n- ` + erreurs.join("\n- "));
  process.exit(1);
}
console.log(`Banques v2 OK : ${Object.keys(mods).length} modules, ${nItems} items, 0 erreur, ${avert.length} avertissement(s).`);

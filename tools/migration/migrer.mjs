// Migration des banques v1 (site/banques/) vers le format v2 (site/next/banques/).
// Les banques v1 ne sont jamais modifiées. Voir claude/FORMAT-V2.md § 12.
//
//   node tools/migration/migrer.mjs            (refuse d'écraser des banques v2 existantes)
//   node tools/migration/migrer.mjs --force    (réécrit tout : efface les reprises faites à la main !)
//
// Puis : node tools/migration/verifier.mjs

import fs from "node:fs";
import path from "node:path";
import { V1, V2, MODULES, SUJETS_PROF, PARASITES } from "./config.mjs";

const erreurs = [];
const err = (ou, msg) => erreurs.push(`${ou} : ${msg}`);

const CLES = {
  chapitre: ["id", "module", "titre", "ordre", "sources", "tldr", "notions", "items"],
  notion: ["id", "titre", "pre", "corps", "rec", "alt", "ecrans", "check", "schema", "labo"],
  ecran: ["titre", "texte", "schema", "surligne"],
  check: ["id", "enonce", "choix", "verif", "explication"],
  item: ["id", "type", "notion", "origine", "quiz", "rang", "titre", "enonce", "choix", "fragments", "verif",
    "duree", "explication", "indices", "guidage", "etapes", "schema", "vals", "variantes", "generateur", "items"],
  etape: ["plan", "consigne", "question", "verif", "indices", "corrige", "duree", "depart", "guideSeul", "schema", "notions"],
};
function cles(obj, sorte, ou, ignorerNumeriques = false) {
  for (const k of Object.keys(obj)) {
    if (ignorerNumeriques && /^\d+$/.test(k)) continue;
    if (!CLES[sorte].includes(k)) err(ou, `champ inconnu « ${k} » (${sorte})`);
  }
}

const lire = f => JSON.parse(fs.readFileSync(f, "utf8"));
const ecrire = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o, null, 1) + "\n"); };
const def = (o, k, v) => { if (v !== undefined && v !== null) o[k] = v; };
const egal = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ---------- renumérotation des notions (fusions) ----------
const rn = d => id => {
  const m = /^(\d+)\.(\d+)$/.exec(id);
  return m && d ? `${+m[1] + d}.${m[2]}` : id;
};
// {{2.1}}, {{2.1|texte}}, {{ch3}} dans tous les textes
function renvois(o, d) {
  if (!d) return o;
  if (typeof o === "string")
    return o.replace(/\{\{(\d+)(\.\d+)?(\|[^}]*)?\}\}|\{\{ch(\d+)\}\}/g, (t, a, b, txt, ch) =>
      ch !== undefined ? `{{ch${+ch + d}}}` : `{{${+a + d}${b || ""}${txt || ""}}}`);
  if (Array.isArray(o)) return o.map(x => renvois(x, d));
  if (o && typeof o === "object") return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, renvois(v, d)]));
  return o;
}

// ---------- réponses ----------
function repChoix(choix, verif, ou) {
  const att = (verif && verif.attendu) ?? [];
  const idx = (Array.isArray(att) ? att : [att]).map(a => {
    if (typeof a === "number") return a;
    const i = choix.indexOf(a);
    if (i < 0) err(ou, `bonne réponse « ${a} » absente des choix`);
    return i;
  });
  if (!idx.length || idx.some(i => i < 0 || i >= choix.length)) err(ou, "bonne réponse introuvable");
  const bons = idx.map(i => choix[i]);
  return { bons, pieges: choix.filter((_, i) => !idx.includes(i)).map(t => ({ t })) };
}
function rep(verif, ou, extra = {}) {
  if (!verif || !verif.mode) { err(ou, "verif sans mode"); return { type: "auto" }; }
  const { mode, ...o } = verif;
  switch (mode) {
    case "exact": {
      const { attendu, ...r } = o;
      return { type: "texte", accepte: Array.isArray(attendu) ? attendu : [attendu], ...r };
    }
    case "regex": return { type: "texte", ...o };
    case "numerique": return { type: "nombre", ...o };
    case "trous": return { type: "fragments", ...extra, ...o };
    default: return { type: mode, ...o };   // expr, c, php, bool, karnaugh, ensemble, table, auto, sql, dom
  }
}

// ---------- figures ----------
const figureModele = s => s && ({ type: "modele", ...s });
function etatFigure(s, surligne) {
  if (!s && !surligne) return undefined;
  if (s && s.modele) return figureModele(s);
  return { ...(s || {}), ...(surligne ? { surligne } : {}) };
}

// ---------- variantes ----------
function variantes(it) {
  if (it.generateur) return { gen: it.generateur, ...(it.vals ? { liste: [it.vals] } : {}) };  // liste[0] = valeurs par défaut
  if (Array.isArray(it.variantes)) {
    const liste = it.variantes.slice();
    if (it.vals) {
      const k = liste.findIndex(v => egal(v, it.vals));
      if (k >= 0) liste.unshift(liste.splice(k, 1)[0]); else liste.unshift(it.vals);
    }
    return { liste };
  }
  if (it.vals) return { liste: [it.vals] };
  return undefined;
}

// ---------- notion ----------
function notion(n, chap, k, d, ou) {
  cles(n, "notion", ou);
  const r = rn(d);
  const v = { id: r(n.id), titre: n.titre };
  def(v, "pre", n.pre && n.pre.map(r));
  def(v, "corps", n.corps);
  if (n.schema) v.figure = figureModele(n.schema);
  else if (n.labo) v.figure = { type: "labo", id: n.labo };
  if (n.rec || n.alt) { v.bloques = {}; def(v.bloques, "rappel", n.rec); def(v.bloques, "autre", n.alt); }
  const pas = [];
  if (n.schema && n.labo) pas.push({ titre: "Labo", texte: "Manipule le montage interactif.", figure: { type: "labo", id: n.labo } });
  for (const [j, e] of (n.ecrans || []).entries()) {
    cles(e, "ecran", `${ou} écran ${j}`);
    const p = { titre: e.titre, texte: e.texte };
    def(p, "figure", etatFigure(e.schema, e.surligne));
    pas.push(p);
  }
  if (n.check) {
    cles(n.check, "check", `${ou} check`);
    const id = n.check.id || `${chap.id}-ctl-${k}`;   // figé ici, une fois pour toutes
    const { bons, pieges } = repChoix(n.check.choix || [], n.check.verif, `${ou} check`);
    const q = { id, question: n.check.enonce,
      rep: { type: "choix", bon: bons.length > 1 ? bons : bons[0], ...(bons.length > 1 ? { multi: true } : {}), pieges } };
    def(q, "corrige", n.check.explication);
    pas.push({ titre: "Vérifie", texte: "", q });
  }
  if (pas.length) v.pasapas = pas;
  return v;
}

// ---------- item ----------
function etape(e, it, r, ou) {
  cles(e, "etape", ou);
  const v = {};
  def(v, "plan", e.plan);
  v.notions = e.notions ? e.notions.map(r) : [r(it.notion)];
  def(v, "consigne", e.consigne);
  v.question = e.question;
  v.rep = rep(e.verif, ou);
  def(v, "indices", e.indices);
  def(v, "corrige", e.corrige);
  def(v, "depart", e.depart);
  if (e.guideSeul) v.guide = true;
  def(v, "duree", e.duree);
  def(v, "figure", etatFigure(e.schema));
  return v;
}

function item(it, chap, brique, d, ou) {
  cles(it, "item", ou, PARASITES.includes(it.id));
  const r = rn(d);
  const v = { id: it.id };
  def(v, "notion", it.notion && r(it.notion));
  v.brique = brique;
  v.niveau = 2;   // provisoire jusqu'à la reprise du module
  def(v, "origine", it.origine);
  def(v, "source", it.quiz);
  def(v, "rang", it.rang);
  def(v, "titre", it.titre);
  const unique = (forme, repV, avecEnonce) => {
    v.forme = forme;
    if (avecEnonce) v.enonce = it.enonce;
    def(v, "figure", figureModele(it.schema));
    def(v, "duree", it.duree);
    def(v, "variantes", variantes(it));
    const e = { notions: [r(it.notion)], question: it.enonce, rep: repV };
    def(e, "indices", it.indices);
    def(e, "corrige", it.explication);
    v.etapes = [e];
  };
  switch (it.type) {
    case "qcm": case "qcm-multi": {
      const att = it.verif && it.verif.attendu;
      if (Array.isArray(att) && att.length === 1 && /\[\[\w+\]\]/.test(att[0]) && !(it.choix || []).includes(att[0])) {
        // bonne réponse qui dépend de la variante (« [[R]] ») : pièges = les autres choix, calculés par variante
        const liste = (variantes(it) || {}).liste || [];
        const sub = (s, t) => s.replace(/\[\[(\w+)\]\]/g, (m, k) => t[k] ?? m);
        const parVariante = liste.map(t => (it.choix || []).filter(c => c !== sub(att[0], t)));
        if (!liste.length || parVariante.some(p => p.length !== it.choix.length - 1)) { err(ou, "bonne réponse « [[…]] » hors des choix"); break; }
        it = { ...it, variantes: liste.map((t, j) => ({ ...t, ...Object.fromEntries(parVariante[j].map((p, i) => [`PIEGE${i + 1}`, p])) })), vals: undefined };
        unique("question", { type: "choix", bon: att[0], pieges: parVariante[0].map((_, i) => ({ t: `[[PIEGE${i + 1}]]` })) });
        break;
      }
      const { bons, pieges } = repChoix(it.choix || [], it.verif, ou);
      const multi = it.type === "qcm-multi";
      unique("question", { type: "choix", bon: multi || bons.length > 1 ? bons : bons[0], ...(multi ? { multi: true } : {}), pieges });
      break;
    }
    case "trous":
      unique("question", rep(it.verif, ou, { fragments: it.fragments }));
      break;
    case "saisie": {
      const question = ["exact", "regex"].includes(it.verif && it.verif.mode);   // sinon : calcul ou saisie structurée → exo
      unique(question ? "question" : "exo", rep(it.verif, ou), !question);
      break;
    }
    case "exo":
      v.forme = "exo";
      def(v, "enonce", it.enonce);
      def(v, "figure", figureModele(it.schema));
      def(v, "duree", it.duree);
      def(v, "variantes", variantes(it));
      def(v, "guidage", it.guidage);
      def(v, "raisonnement", it.explication);
      v.etapes = (it.etapes || []).map((e, j) => etape(e, it, r, `${ou} étape ${j}`));
      break;
    case "examen":   // non retenu comme contrôle : gardé, retiré
      v.forme = "exo";
      def(v, "enonce", it.enonce);
      def(v, "duree", it.duree);
      v.regroupe = it.items;
      v.retire = true;
      v.etapes = [];
      break;
    default:
      err(ou, `type d'item inconnu « ${it.type} »`);
  }
  return v;
}

// ---------- module ----------
if (fs.existsSync(V2) && !process.argv.includes("--force")) {
  console.error(`${V2} existe déjà : rien n'est écrit (--force pour tout réécrire, reprises comprises).`);
  process.exit(1);
}
const sortie = new Map();   // chemin → objet
const index = {}, instantane = { date: new Date().toISOString().slice(0, 10), modules: {} };

for (const [mod, parties] of Object.entries(MODULES)) {
  const chapitres = [], controles = [], snap = { items: [], checks: [], notions: {} };
  for (const { v1, decalage: d } of parties) {
    const dir = path.join(V1, v1);
    const chaps = fs.readdirSync(dir).filter(f => f.endsWith(".json")).map(f => lire(path.join(dir, f)))
      .sort((a, b) => a.ordre - b.ordre);
    for (const c of chaps) {
      const ou = `${v1}/${c.id}`;
      cles(c, "chapitre", ou);
      const brique = `${c.id}-b-01`;
      const v = { id: c.id, module: mod, titre: c.titre, ordre: c.ordre + d };
      def(v, "sources", c.sources);
      def(v, "tldr", c.tldr);   // gardé tel quel, non affiché (sort à décider)
      v.notions = (c.notions || []).map((n, k) => {
        snap.notions[`${v1}:${n.id}`] = rn(d)(n.id);
        if (n.check) snap.checks.push(n.check.id || `${c.id}-ctl-${k}`);
        return notion(n, c, k, d, `${ou} notion ${n.id}`);
      });
      v.briques = [{ id: brique, titre: c.titre, notions: v.notions.map(n => n.id) }];
      v.items = [];
      for (const it of c.items || []) {
        snap.items.push(it.id);
        if (it.type === "examen" && SUJETS_PROF.includes(it.id)) {
          const ctl = { id: it.id, titre: it.titre, source: `Sujet donné par le prof (${it.titre})` };
          def(ctl, "consignes", it.enonce);
          ctl.programme = [];   // rempli plus bas, une fois toutes les briques connues
          ctl.sujet = { duree: it.duree, items: it.items };
          controles.push(ctl);
          continue;
        }
        v.items.push(item(it, c, brique, d, `${ou} item ${it.id}`));
      }
      chapitres.push(renvois(v, d));
    }
  }
  // programme d'un contrôle = briques de ses items
  const briqueDe = new Map(chapitres.flatMap(c => c.items.map(i => [i.id, i.brique])));
  for (const ctl of controles) {
    ctl.programme = [...new Set(ctl.sujet.items.map(id => briqueDe.get(id)).filter(Boolean))];
    if (ctl.programme.length !== ctl.sujet.items.length && ctl.sujet.items.some(id => !briqueDe.has(id)))
      err(`${mod}/controles ${ctl.id}`, "item du sujet introuvable");
  }
  // ids d'items uniques dans le module fusionné
  const vus = new Set();
  for (const c of chapitres) for (const i of c.items) { if (vus.has(i.id)) err(mod, `id d'item en double ${i.id}`); vus.add(i.id); }

  for (const c of chapitres) sortie.set(path.join(V2, mod, `${c.id}.json`), c);
  if (controles.length) sortie.set(path.join(V2, mod, "controles.json"), controles);
  index[mod] = { sources: parties.map(p => p.v1), chapitres: chapitres.map(c => c.id), elo: false };
  instantane.modules[mod] = snap;
}

if (erreurs.length) {
  console.error(`${erreurs.length} erreur(s), rien n'est écrit :\n- ` + erreurs.join("\n- "));
  process.exit(1);
}
fs.rmSync(V2, { recursive: true, force: true });
for (const [f, o] of sortie) ecrire(f, o);
ecrire(path.join(V2, "modules.json"), index);
ecrire(path.join(V2, "migration.json"), instantane);   // ids migrés : le vérificateur s'assure qu'ils ne disparaissent jamais
const n = Object.values(instantane.modules).reduce((s, m) => s + m.items.length, 0);
console.log(`${sortie.size} fichiers écrits dans ${V2} (${Object.keys(index).length} modules, ${n} items v1).`);

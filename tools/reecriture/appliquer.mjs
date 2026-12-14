/* Applique une spec de réécriture à une banque v2, calcule les sorties avec PHP 8.5, puis vérifie.
   node tools/reecriture/appliquer.mjs tools/reecriture/php/<brique>.mjs [--sec]   (--sec : n'écrit rien)

   Une spec exporte par défaut :
   { module: "php",
     chapitres: { "<id du chapitre>": {
       briques: [ {id, titre, notions} ],            // briques ajoutées (déclarées dans ce chapitre)
       retirerBriques: ["<id>"],                     // briques provisoires → retire: true
       brique: "<id>",                               // brique de tous les items du chapitre (sauf patch contraire)
       notions: { "<id>": { sert, cartes, methode… } },   // fusion superficielle
       items: { "<id>": { …patch } },                // fusion superficielle ; `etapes` remplace toutes les étapes
       ajouter: [ {…item complet} ] } } }            // nouveaux items (id jamais existant)
   Dans un item (patch ou nouveau) :
   - `calcul: { CLE: "@question" | "<code php avec [[X]]>" }` : pour chaque variante, CLE = sortie brute du code
     ("@question" = 1er bloc ```php de la question de l'étape 0) ; le champ `calcul` n'est pas écrit dans la banque ;
   - test php `sortie: "@auto"` : sortie de l'`exemple` de la même rep (vars injectées) ; avec des variantes, rangée
     dans la variante sous la clé A<n> et remplacée par [[A<n>]] ;
   - `retire: true` : retiré (gardé pour le journal). */
import {pathToFileURL} from "node:url";
import {resolve} from "node:path";
import {lireJSON, ecrireJSON, fichierChap, substituer, variantes, lancer, blocPHP, brut, resoudre} from "./commun.mjs";
import {verifierItems} from "./verifier.mjs";

const spec = (await import(pathToFileURL(resolve(process.argv[2])).href)).default;
const sec = process.argv.includes("--sec");
const touches = [];

async function calculer(it){
  /* 1. clés calculées par variante */
  if(it.calcul){
    const liste = it.variantes && it.variantes.liste ? it.variantes.liste : null;
    for(const [cle, src] of Object.entries(it.calcul)){
      for(const v of liste || [null]){
        const inst = v ? substituer(it, v) : it;
        const code = src === "@question" ? blocPHP(inst.etapes[0].question) : (v ? substituer({c: src}, v).c : src);
        const r = await lancer(code);
        if(!r.ok || r.err) throw new Error(`${it.id} calcul ${cle} : ${r.err}`);
        if(v) v[cle] = brut(r.out); else it[`__${cle}`] = brut(r.out);
      }
    }
    if(!liste) { const s = JSON.stringify(it).replace(/\[\[(\w+)\]\]/g, (m, k) => `__${k}` in it ? JSON.stringify(it[`__${k}`]).slice(1, -1) : m); Object.assign(it, JSON.parse(s)); for(const k of Object.keys(it)) if(k.startsWith("__")) delete it[k]; }
    delete it.calcul;
  }
  /* 2. sorties @auto des tests php */
  const reps = [];
  if(it.final && it.final.rep) reps.push(it.final.rep);
  for(const e of it.etapes || []) if(e.rep && e.rep.type === "php" && !e.rep.depuis) reps.push(e.rep);
  let n = 0;
  for(const rep of reps){
    if(rep.type !== "php") continue;
    for(const t of rep.tests || []){
      if(t.sortie !== "@auto") continue;
      const liste = it.variantes && it.variantes.liste;
      if(liste){
        const cle = `A${n++}`;
        for(const v of liste){
          const ri = substituer(rep, v), ti = substituer(t, v);
          const r = await lancer(ri.exemple, Object.assign({}, ti, {sortie: undefined}));
          if(!r.ok || r.err) throw new Error(`${it.id} @auto : ${r.err}`);
          v[cle] = rep.vars ? brut(r.out) : r.out;
        }
        t.sortie = `[[${cle}]]`;
      } else {
        const r = await lancer(rep.exemple, t);
        if(!r.ok || r.err) throw new Error(`${it.id} @auto : ${r.err}`);
        t.sortie = rep.vars ? brut(r.out) : r.out;
      }
    }
  }
  return it;
}

for(const [chap, s] of Object.entries(spec.chapitres)){
  const f = fichierChap(spec.module, chap), c = lireJSON(f);
  c.briques = c.briques || [];
  for(const b of s.retirerBriques || []){ const x = c.briques.find(y => y.id === b); if(x) x.retire = true; }
  for(const b of s.briques || []){ const i = c.briques.findIndex(y => y.id === b.id); if(i >= 0) c.briques[i] = b; else c.briques.push(b); }
  for(const [id, p] of Object.entries(s.notions || {})){
    const n = c.notions.find(x => x.id === id); if(!n) throw new Error(`notion ${id} introuvable dans ${chap}`);
    Object.assign(n, p);
  }
  const parId = new Map(c.items.map(it => [it.id, it]));
  if(s.brique) for(const it of c.items) if(!it.retire) it.brique = s.brique;
  for(const [id, p] of Object.entries(s.items || {})){
    const it = parId.get(id); if(!it) throw new Error(`item ${id} introuvable dans ${chap}`);
    /* un item complet (avec id) remplace l'ancien ; sinon fusion superficielle (null = supprimer le champ) */
    if(p.id) { for(const k of Object.keys(it)) delete it[k]; if(p.brique === undefined && s.brique) it.brique = s.brique; }
    for(const [k, v] of Object.entries(p)) if(v === null) delete it[k]; else it[k] = JSON.parse(JSON.stringify(v));
    await calculer(it);
  }
  for(const it0 of s.ajouter || []){
    if(parId.has(it0.id)) throw new Error(`${it0.id} existe déjà`);
    const it = JSON.parse(JSON.stringify(it0));
    if(!it.brique && s.brique) it.brique = s.brique;
    await calculer(it); c.items.push(it); parId.set(it.id, it);
  }
  const r = await verifierItems(c.items);
  console.log(`${chap} : ${c.items.length} items (${c.items.filter(x => !x.retire).length} actifs), ${r.n} exécutions PHP, ${r.nErr} erreur(s)`);
  if(r.nErr) process.exitCode = 1;
  touches.push([f, c]);
}
if(!sec && !process.exitCode) for(const [f, c] of touches) ecrireJSON(f, c);
console.log(sec ? "(--sec : rien n'est écrit)" : process.exitCode ? "Erreurs : rien n'est écrit." : "Banque écrite.");
process.exit(process.exitCode || 0);

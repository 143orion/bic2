/* Vérifie les banques d'un module, variante par variante.
   node tools/variantes/verifier.mjs programmation-c [chapitre…]
   - aucun [[CLE]] non remplacé, pas de [[ ]] dans un titre ;
   - QCM : bonnes réponses présentes dans les choix ; numérique : nombre ; regex : l'exemple passe le motif ;
   - bool : l'attendu se lit, les « essais » passent, les « refus » (ex. l'énoncé recopié) sont refusés ; karnaugh / table : expressions lisibles, variables cohérentes ;
   - expr : la réponse attendue (et les « essais ») se lisent et passent leur propre vérification (forme exigée, + C) ;
   - mode c (interpréteur du site) : l'exemple passe tous les tests et respecte exige/interdit ; un « depart » échoue aux tests de son étape.
   - mode php (PHP 8.5 du site, tools/php-worker) : idem (sortie en texte de page, sans avertissement PHP, fichiers après exécution). */
import {readFileSync, readdirSync} from "node:fs";
import {executer} from "./picoc.mjs";
import {testPHP} from "./php.mjs";
import {instances, memeSortieC, codeNu, restes} from "./commun.mjs";
await import(new URL("../../site/expr.js", import.meta.url));   /* globalThis.EXPR : mode « expr » */
await import(new URL("../../site/bool.js", import.meta.url));   /* globalThis.BOOL : modes « bool », « karnaugh », « table » */

const [mod, ...chaps] = process.argv.slice(2);
const dir = new URL(`../../site/banques/${mod}/`, import.meta.url);
const fichiers = readdirSync(dir).filter(f => f.endsWith(".json") && (!chaps.length || chaps.some(c => f.startsWith(c))));
let nErr = 0, nVar = 0, nC = 0;
const err = (id, msg) => { nErr++; console.log(`✗ ${id} : ${msg}`); };
const norm = s => String(s).toLowerCase().replace(/\s+/g, " ").trim();

async function verifC(id, v, depart){
  const tests = v.tests || [];
  if(v.exemple != null){
    const nu = codeNu(v.exemple);
    for(const c of v.exige || []) if(!new RegExp(c.motif, c.flags ?? "").test(c.brut ? v.exemple : nu)) err(id, `exemple ne respecte pas exige ${c.motif}`);
    for(const c of v.interdit || []) if(new RegExp(c.motif, c.flags ?? "").test(c.brut ? v.exemple : nu)) err(id, `exemple viole interdit ${c.motif}`);
    for(const t of tests){ nC++; const r = await executer(v.exemple, t.entree || "");
      if(!r.ok || !memeSortieC(r.out, t.sortie, v)) err(id, `exemple échoue (entrée ${JSON.stringify(t.entree)}) : attendu ${JSON.stringify(t.sortie)}, obtenu ${JSON.stringify(r.out)} ${r.err || ""}`); }
  }
  if(depart != null && tests.length){
    let echoue = false; const nu = codeNu(depart);
    if((v.exige || []).some(c => !new RegExp(c.motif, c.flags ?? "").test(c.brut ? depart : nu)) || (v.interdit || []).some(c => new RegExp(c.motif, c.flags ?? "").test(c.brut ? depart : nu))) echoue = true;
    for(const t of tests){ if(echoue) break; nC++; const r = await executer(depart, t.entree || ""); if(!r.ok || !memeSortieC(r.out, t.sortie, v)) echoue = true; }
    if(!echoue) err(id, "le code de départ passe déjà les tests de l'étape");
  }
}
async function verifPHP(id, v, depart){
  const tests = v.tests || [];
  if(!tests.length) err(id, "php : aucun test");
  const contr = code => { const nu = codeNu(code);
    return (v.exige || []).every(c => new RegExp(c.motif, c.flags ?? "").test(c.brut ? code : nu)) && !(v.interdit || []).some(c => new RegExp(c.motif, c.flags ?? "").test(c.brut ? code : nu)); };
  if(v.exemple != null){
    if(!contr(v.exemple)) err(id, "exemple ne respecte pas exige/interdit");
    for(const t of tests){ nC++; const q = await testPHP(v.exemple, t, v); if(!q.ok) err(id, `exemple échoue (${t.nom || JSON.stringify(t.get || t.post || {})}) : ${q.detail}`); }
  } else err(id, "php : exemple manquant");
  if(depart != null && tests.length){
    let echoue = !contr(depart);
    for(const t of tests){ if(echoue) break; nC++; const q = await testPHP(depart, t, v); if(!q.ok) echoue = true; }
    if(!echoue) err(id, "le code de départ passe déjà les tests de l'étape");
  }
}
function verifSimple(id, it, v){
  if(!v) return;
  if(v.mode === "numerique" && typeof v.attendu !== "number" && !Array.isArray(v.attendu)) err(id, `numérique non chiffré : ${JSON.stringify(v.attendu)}`);
  if(v.mode === "regex" && v.exemple != null){
    const ms = [].concat(v.motif); if(!ms.some(m => new RegExp(`^(?:${m})$`, v.flags ?? "i").test(String(v.exemple).trim()))) err(id, `l'exemple « ${v.exemple} » ne passe pas le motif`);
  }
  if(v.mode === "expr"){
    const essais = (v.parmi ? String(v.attendu).split(";") : [String(v.attendu) + (v.constante ? " + C" : "")]).concat(v.essais || []);
    for(const e of essais){
      let r; try{ r = EXPR.verifier(v, e); }catch(x){ r = {ok:false, msg:x.message}; }
      if(!r.ok) err(id, `expr : « ${e} » refusé${r.msg ? " (" + r.msg + ")" : ""}`);
    }
    for(const e of v.refus || []){ let r; try{ r = EXPR.verifier(v, e); }catch(x){ r = {ok:false}; } if(r.ok) err(id, `expr : « ${e} » devrait être refusé`); }
  }
  if(v.mode === "bool" || v.mode === "karnaugh"){
    let e; try{ e = BOOL.lire(v.attendu); }catch(x){ err(id, `${v.mode} : attendu illisible « ${v.attendu} » (${x.message})`); return; }
    if(v.vars && [...BOOL.vars(e)].some(x => !v.vars.includes(x))) err(id, `${v.mode} : variable hors de vars dans « ${v.attendu} »`);
    if(v.mode === "karnaugh" && !(v.vars && v.vars.length >= 2 && v.vars.length <= 4)) err(id, "karnaugh : vars (2 à 4) obligatoire");
    if(v.mode === "bool"){
      for(const r of [v.attendu].concat(v.essais || [])){ const q = BOOL.verifier(r, v); if(!q.ok) err(id, `bool : « ${r} » refusé (${q.msg})`); }
      for(const r of v.refus || []){ const q = BOOL.verifier(r, v); if(q.ok) err(id, `bool : « ${r} » devrait être refusé`); }
      if(v.simplifie && v.minimal !== false){
        const vs = [...BOOL.vars(e)].sort(), mn = BOOL.minimal(BOOL.table(e, vs), vs);
        if(vs.length && vs.length <= 5 && BOOL.litteraux(BOOL.lire(mn.expr)) < BOOL.litteraux(e)) err(id, `bool : « ${v.attendu} » n'est pas minimal (${mn.expr})`);
      }
    }
  }
  if(v.mode === "ensemble"){
    try{ BOOL.ensemble(v.attendu); }catch(x){ err(id, `ensemble : attendu illisible « ${v.attendu} »`); }
    for(const r of v.essais || []){ const q = BOOL.verifEnsemble(r, v); if(!q.ok) err(id, `ensemble : « ${r} » refusé (${q.msg})`); }
  }
  if(v.kmap && !(Array.isArray(v.kmap) && v.kmap.length >= 2 && v.kmap.length <= 4)) err(id, "bool : kmap = 2 à 4 variables");
  if(v.mode === "table"){
    if(!Array.isArray(v.vars) || !Array.isArray(v.cols) || !v.cols.length) err(id, "table : vars et cols obligatoires");
    else for(const c of v.cols){ try{ const e = BOOL.lire(c.e); if([...BOOL.vars(e)].some(x => !v.vars.includes(x))) err(id, `table : variable inconnue dans « ${c.e} »`); }catch(x){ err(id, `table : « ${c.e} » illisible`); } if(!c.tex) err(id, "table : tex manquant"); }
  }
  if((it.type === "qcm" || it.type === "qcm-multi") && v.attendu != null){
    for(const a of [].concat(v.attendu)) if(typeof a === "number" ? !(a >= 0 && a < (it.choix || []).length) : !(it.choix || []).some(c => norm(c) === norm(a))) err(id, `bonne réponse absente des choix : ${a}`);
    if(new Set((it.choix || []).map(c => String(c).trim())).size !== (it.choix || []).length) err(id, "deux choix identiques");
  }
}
for(const f of fichiers){
  const ch = JSON.parse(readFileSync(new URL(f, dir), "utf8"));
  for(const it of ch.items){
    if(/\[\[\w+\]\]/.test(it.titre || "")) err(it.id, "[[ ]] dans le titre");
    const ins = instances(it); if(it.variantes) nVar += it.variantes.length;
    for(const [k, x] of ins.entries()){
      const id = ins.length > 1 ? `${it.id} (variante ${k})` : it.id;
      const r = restes(x); if(r.length) err(id, `non remplacé : ${[...new Set(r)].join(" ")}`);
      verifSimple(id, x, x.verif);
      if(x.verif && x.verif.mode === "c") await verifC(id, x.verif, x.depart);
      if(x.verif && x.verif.mode === "php") await verifPHP(id, x.verif, x.depart);
      for(const [n, e] of (x.etapes || []).entries()){
        verifSimple(`${id} étape ${n + 1}`, x, e.verif);
        if(e.verif && e.verif.mode === "c") await verifC(`${id} étape ${n + 1}`, e.verif, e.depart);
        if(e.verif && e.verif.mode === "php") await verifPHP(`${id} étape ${n + 1}`, e.verif, e.depart);
      }
    }
  }
  console.log(`· ${f}`);
}
console.log(`${fichiers.length} fichier(s), ${nVar} variantes, ${nC} exécutions (C / PHP) : ${nErr ? nErr + " erreur(s)" : "tout est bon ✓"}`);
process.exit(nErr ? 1 : 0);

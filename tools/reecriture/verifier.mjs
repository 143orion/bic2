/* Vérifie les sorties d'une banque v2 en exécutant PHP 8.5 (le même que le site), variante par variante.
   node tools/reecriture/verifier.mjs php [chapitre…]
   - aucun [[CLE]] restant ; bon choix distinct des pièges ;
   - rep php (final et étapes, « depuis: final » résolu) : l'exemple passe chaque test (vars injectées, sortie brute ;
     sinon texte de page, fichiers après) ;
   - item `verif: "sortie"` (QCM « qu'affiche ce code ») : la bonne réponse (choix `bon`, ou 1re de `texte.accepte`)
     est exactement la sortie du 1er bloc ```php de la question. */
import {chapitres, fichierChap, lireJSON, substituer, variantes, restes, resoudre, testPHP, lancer, blocPHP, sansTicks, brut} from "./commun.mjs";

export async function verifierItems(items, log = console.log){
  let n = 0, nErr = 0;
  const err = (id, m) => { nErr++; log(`✗ ${id} : ${m}`); };
  for(const it0 of items){
    if(it0.retire) continue;
    const vs = variantes(it0);
    for(let k = 0; k < vs.length; k++){
      const it = substituer(it0, vs[k]), id = `${it.id}${vs.length > 1 ? ` (variante ${k + 1})` : ""}`;
      const r = restes(Object.assign({}, it, {variantes: undefined}));
      if(r.length) err(id, `clés non remplacées ${[...new Set(r)].join(" ")}`);
      const reps = [];
      if(it.final) reps.push(["final", it.final.rep]);
      (it.etapes || []).forEach((e, j) => reps.push([`étape ${j}`, resoudre(e.rep, it)]));
      for(const [ou, rep] of reps){
        if(!rep) continue;
        if(rep.type === "choix" && !rep.pool){
          const bons = [].concat(rep.bon), ts = (rep.pieges || []).map(p => p.t);
          if(ts.some(t => bons.includes(t))) err(id, `${ou} : un piège est aussi une bonne réponse`);
          if(new Set(ts).size !== ts.length) err(id, `${ou} : pièges en double`);
        }
        if(rep.type === "php" && rep.exemple != null) for(const t of rep.tests || []){
          n++; const x = await testPHP(rep.exemple, t, rep);
          if(!x.ok) err(id, `${ou} : l'exemple échoue ${t.v ? JSON.stringify(t.v) : ""} : ${x.detail}`);
        }
      }
      if(it.verif === "sortie"){
        const e = it.etapes[0], code = blocPHP(e.question);
        if(!code) { err(id, "verif sortie : pas de bloc ```php dans la question"); continue; }
        n++; const x = await lancer(code);
        const att = e.rep.type === "choix" ? sansTicks([].concat(e.rep.bon)[0]) : (e.rep.accepte || [])[0];
        if(!x.ok || x.err) err(id, `verif sortie : erreur PHP ${(x.err || "").split("\n")[0]}`);
        else if(brut(x.out) !== brut(att)) err(id, `verif sortie : bonne réponse ${JSON.stringify(att)}, PHP affiche ${JSON.stringify(x.out)}`);
        if(e.rep.type === "choix") for(const p of e.rep.pieges || []) if(brut(sansTicks(p.t)) === brut(x.out)) err(id, `verif sortie : le piège ${p.t} est la vraie sortie`);
      }
    }
  }
  return {n, nErr};
}

if(import.meta.url === `file://${process.argv[1]}`){
  const [mod, ...ch] = process.argv.slice(2);
  let tot = {n: 0, nErr: 0};
  for(const c of chapitres(mod)){
    if(ch.length && !ch.some(x => c.startsWith(x))) continue;
    const r = await verifierItems(lireJSON(fichierChap(mod, c)).items);
    tot.n += r.n; tot.nErr += r.nErr;
  }
  console.log(`${mod} : ${tot.n} exécutions PHP, ${tot.nErr} erreur(s).`);
  process.exit(tot.nErr ? 1 : 0);
}

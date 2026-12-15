// Parcours du site avec le simulateur (tools/mock.js) + captures ordi / téléphone.
// node tests/captures.mjs [scénario…]   → images dans tests/captures/
// Sert site/ en local ; le CDN KaTeX est redirigé vers node_modules (même version).
import {createServer} from "node:http";
import {readFile, mkdir} from "node:fs/promises";
import {extname, join, normalize} from "node:path";
import {createRequire} from "node:module";
const require = createRequire(import.meta.url);
const {chromium} = require("playwright");

const RACINE = new URL("..", import.meta.url).pathname;
const SITE = join(RACINE, "site"), KATEX = join(RACINE, "node_modules/katex/dist");
const TYPES = {".html":"text/html; charset=utf-8", ".js":"text/javascript", ".css":"text/css", ".json":"application/json", ".mp3":"audio/mpeg", ".woff2":"font/woff2", ".svg":"image/svg+xml", ".wasm":"application/wasm"};
const serveur = createServer(async (req, res) => {
  const p = normalize(decodeURIComponent(new URL(req.url, "http://x").pathname)).replace(/^\/+/, "") || "index.html";
  const fichier = p.endsWith("/") ? p + "index.html" : p;                  // dossier → index.html (comme GitHub Pages)
  try{ const b = await readFile(join(SITE, fichier)); res.writeHead(200, {"content-type":TYPES[extname(fichier)] || "application/octet-stream"}); res.end(b); }
  catch(e){ res.writeHead(404); res.end("404"); }
}).listen(0);
const PORT = serveur.address().port, URL0 = `http://127.0.0.1:${PORT}/`;
const MOCK = await readFile(join(RACINE, "tools/mock.js"), "utf8");
await mkdir(join(RACINE, "tests/captures"), {recursive:true});

const ECRANS = {ordi:{viewport:{width:1366, height:860}}, tel:{viewport:{width:390, height:844}, isMobile:true, hasTouch:true, deviceScaleFactor:2}};
const browser = await chromium.launch(process.env.CHROME ? {executablePath:process.env.CHROME} : {});
const erreurs = [];
async function page(appareil){
  const ctx = await browser.newContext(ECRANS[appareil]);
  await ctx.addInitScript(MOCK);
  await ctx.route(/cdn\.jsdelivr\.net\/npm\/katex@[^/]+\/dist\/(.*)$/, async (route, rq) => {
    const f = rq.url().replace(/^.*\/dist\//, "");
    try{ route.fulfill({body:await readFile(join(KATEX, f)), contentType:TYPES[extname(f)] || "application/octet-stream", headers:{"access-control-allow-origin":"*"}}); }catch(e){ route.abort(); }
  });
  await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
  const pg = await ctx.newPage();
  pg.on("pageerror", e => erreurs.push(`[${appareil}] ${e.message}`));
  pg.on("console", m => { if(m.type() === "error" && !/fonts|ERR_FAILED|net::/.test(m.text())) erreurs.push(`[${appareil}] console: ${m.text()}`); });
  return pg;
}
const capture = (pg, nom) => pg.screenshot({path:join(RACINE, `tests/captures/${nom}.png`)});
const attendre = ms => new Promise(r => setTimeout(r, ms));

const SCENARIOS = {
  async connexion(app){ const pg = await page(app); await pg.goto(URL0 + "index.html?mock=off&reset"); await pg.waitForSelector("#acces .acces-google"); await attendre(400); await capture(pg, `acces-1-connexion-${app}`);
    await pg.click("#acces .acces-q"); await pg.waitForSelector("#acces-pourquoi:not([hidden])"); await attendre(200); await capture(pg, `acces-1b-pourquoi-${app}`); return pg; },
  async demande(app){
    const pg = await page(app); await pg.goto(URL0 + "index.html?mock=off&reset");
    await pg.evaluate(() => window.__mock.connexionSuivante("neo"));
    await pg.click("#acces .acces-google"); await pg.waitForSelector("#a-pseudo");
    await attendre(300); await capture(pg, `acces-2-formulaire-${app}`);
    await pg.fill("#a-pseudo", "Mia"); await pg.fill("#a-prenom", "Néo"); await pg.fill("#a-nom", "Anderson"); await pg.selectOption("#a-promo", "BIC2");
    await pg.click("#acces [type=submit]"); await pg.waitForSelector("#acces .erreur-txt:not(:empty)");
    await capture(pg, `acces-3-pseudo-pris-${app}`);
    await pg.fill("#a-pseudo", "Neo_42"); await pg.click("#acces [type=submit]");
    await pg.waitForSelector("#acces .acces-ok"); await attendre(300); await capture(pg, `acces-4-attente-${app}`);
    return pg;
  },
  async refus(app){ const pg = await page(app); await pg.goto(URL0 + "index.html?mock=eve&reset"); await pg.waitForSelector("#acces-titre"); await attendre(300); await capture(pg, `acces-5-refus-${app}`); return pg; },
  async hub(app){
    const pg = await page(app); await pg.goto(URL0 + "index.html?mock=mia&reset#modules");
    await pg.waitForFunction(() => window.moteur && window.moteur.etat()); await attendre(800);
    if(await pg.$("#acces")) erreurs.push(`[${app}] l'écran d'accès est resté affiché pour un membre`);
    await capture(pg, `hub-1-modules-${app}`);
    await pg.goto(URL0 + "index.html#classement"); await pg.waitForFunction(() => window.moteur && window.moteur.etat()); await attendre(1200); await capture(pg, `hub-2-classement-${app}`);
    await pg.goto(URL0 + "index.html#joueurs"); await attendre(1200); await capture(pg, `hub-3-joueurs-${app}`);
    return pg;
  },
  async module(app){
    const pg = await page(app); await pg.goto(URL0 + "module.html?mock=mia&reset#complement-electronique");
    await pg.waitForFunction(() => window.moteur && window.moteur.etat()); await attendre(1000);
    await capture(pg, `module-1-cours-${app}`);
    if(!(await pg.$$eval(".notion", e => e.length))) erreurs.push(`[${app}] aucune notion affichée dans Cours / Explicatif`);
    await pg.click('[data-m="tab"][data-v="exos"]'); await attendre(300); await capture(pg, `module-2-exos-menu-${app}`);
    return pg;
  },
  /* schémas de circuit + LaTeX (KaTeX via le CDN) : Explicatif, TL;DR, Follow-along et un exo guidé */
  async schemas(app){
    const pg = await page(app); await pg.goto(URL0 + "module.html?mock=mia&reset#complement-electronique");
    await pg.waitForFunction(() => window.moteur && window.moteur.etat()); await attendre(800);
    const verifier = async nom => {
      const v = await pg.evaluate(() => ({katex:document.querySelectorAll(".katex").length, brut:/\$[^$\s][^$]*\$/.test(document.querySelector("#lecteur").innerText), svg:document.querySelectorAll("#lecteur svg").length}));
      if(!v.katex) erreurs.push(`[${app}] ${nom} : aucune formule KaTeX rendue`);
      if(v.brut) erreurs.push(`[${app}] ${nom} : du LaTeX brut ($…$) reste affiché`);
      console.log(`   ${nom} : ${v.katex} formules, ${v.svg} svg`);
      await capture(pg, `schema-${nom}-${app}`);
      return v;
    };
    let v = await verifier("explicatif");
    if(!v.svg) erreurs.push(`[${app}] explicatif : pas de schéma de circuit`);
    await pg.click('[data-m="sub"][data-v="tldr"]'); await attendre(500); await verifier("tldr");
    await pg.click('[data-m="sub"][data-v="follow"]'); await attendre(300);
    if(await pg.$(".fa3-nav")){ await pg.click('.fa3-nav [data-m="fch"][data-v="3"]'); await attendre(200); }   // téléphone : un chapitre à la fois
    await pg.click('[data-m="ffoc"][data-id="3.3"]'); await attendre(200);
    await capture(pg, `follow-carte-${app}`);
    await pg.click('[data-m="fa"][data-id="3.3"]'); await attendre(600);
    v = await verifier("follow"); if(!v.svg) erreurs.push(`[${app}] follow : pas de schéma de circuit`);
    await pg.click('[data-m="tab"][data-v="exos"]'); await pg.click('[data-m="pch"][data-id="elec-4-thevenin-norton"]'); await pg.click('[data-m="exsuiv"]');
    await pg.click('[data-m="gtog"]'); await pg.click('[data-m="go"]'); await attendre(900);
    v = await verifier("guide"); if(!v.svg) erreurs.push(`[${app}] guide : pas de schéma de circuit`);
    return pg;
  },
  /* nouveau layout : check flouté (carte repliée → clic → flou → réussite), puis Express / Classique / Mock jusqu'à l'écran de fin */
  async sessions(app){
    const pg = await page(app); await pg.goto(URL0 + "module.html?mock=mia&reset#complement-electronique");
    await pg.waitForFunction(() => window.moteur && window.moteur.etat()); await attendre(1000);
    const flou = () => pg.evaluate(() => document.body.classList.contains("voile-on"));
    const id = "#c-elec-3-associations-ctl-3";
    await pg.evaluate(i => document.querySelector(i).scrollIntoView({block:"center"}), id); await attendre(400);
    if(await pg.$$eval(id + " .choix button", e => e.length)) erreurs.push(`[${app}] la question du check est visible avant le clic`);
    await pg.click(id); await attendre(300);
    if(!(await flou())) erreurs.push(`[${app}] pas de flou après le clic sur la carte du check`);
    await capture(pg, `check-flou-${app}`);
    for(const bon of [false, true]){
      for(const b of await pg.$$(id + " .choix button")){ const t = await b.textContent(); if((t.includes("2\\ \\Omega") && !t.includes("12")) === bon){ await b.click(); break; } }
      await attendre(300);
      if(!bon) await pg.click('[data-m="retry"]');
    }
    if(!(await pg.evaluate(() => window.moteur.etat().controles.includes("elec-3-associations-ctl-3")))) erreurs.push(`[${app}] check non validé après la bonne réponse`);
    if(await flou()) erreurs.push(`[${app}] le flou reste actif après la réussite`);
    const aller = async (mode, depart = false) => {
      if(depart){ await pg.click('[data-m="tab"][data-v="exos"]'); await attendre(200); await pg.click('[data-m="pall"]'); await pg.click('[data-m="exsuiv"]'); }
      else { await pg.click('[data-m="quit"]'); await attendre(300); }   /* « Retour au menu » de l'écran de fin : sélection conservée */
      await pg.click(`[data-m="mode"][data-v="${mode}"]`); await pg.click('[data-m="go"]'); await attendre(500);
    };
    const finir = async nom => {
      await attendre(600);
      if(!(await pg.$(".fin"))) erreurs.push(`[${app}] ${nom} : pas d'écran de fin`);
      const n = await pg.$$eval(".rv", e => e.length); if(!n) erreurs.push(`[${app}] ${nom} : pas de correction détaillée`);
      await capture(pg, `fin-${nom}-${app}`);
    };
    await aller("express", true);
    for(let q = 0; q < 14 && !(await pg.$(".fin")); q++){
      for(let t = 0; t < 30; t++){
        if(await pg.$(".frag")){ const nb = await pg.$$eval(".trou", e => e.length); for(let k = 0; k < nb; k++){ await pg.click(".frag >> nth=0"); await pg.click(".trou >> nth=" + k); } await pg.click("[data-a=valider]"); break; }
        if(await pg.$(".choix button")){ await pg.click(".choix button >> nth=0"); const mv = await pg.$("[data-a=valider]"); if(mv) await mv.click(); break; }
        if(await pg.$(".entree")){ await pg.fill(".entree", "1"); await pg.click("[data-a=valider]"); break; }
        await attendre(250);
      }
      await attendre(300); const sv = await pg.$("[data-a=suivant]"); if(sv){ await sv.click(); await attendre(300); }
    }
    await finir("express");
    await aller("classique"); await attendre(300);
    for(const i of await pg.$$(".mock-qs .entree")) await i.fill("1");
    await pg.click('[data-a="rendre"]'); await attendre(500); await pg.click('[data-a="fin"]'); await finir("classique");
    await aller("mock");
    for(let k = 0; k < 10 && !(await pg.$(".fin")); k++){
      const r = await pg.$('[data-a="rendre"]');
      if(r){ for(const i of await pg.$$(".mock-qs .entree")) await i.fill("1"); await r.click(); await attendre(600); continue; }
      if(await pg.$(".entree")){ await pg.fill(".entree", "1"); await pg.click("[data-a=valider]"); await attendre(400); const sv = await pg.$("[data-a=suivant]"); if(sv) await sv.click(); }
      await attendre(300);
    }
    await finir("mock");
    return pg;
  },
  /* demandes en attente sur l'accueil (Adam) : validation directe + compteur sur « Admin » ; rien pour un joueur */
  async accueilAdmin(app){
    const pg = await page(app); await pg.goto(URL0 + "index.html?mock=adam&reset");
    await pg.waitForSelector("#dem-accueil:not([hidden]) .da-ligne"); await attendre(400);
    await capture(pg, `accueil-admin-1-${app}`);
    const nb = await pg.$eval('[data-h="admin"]', a => a.dataset.nb);
    if(nb !== "2") erreurs.push(`[${app}] compteur Admin = ${nb} au lieu de 2`);
    await pg.click("#da-liste .da-ligne:first-child .btn.plein"); await attendre(700);
    const r = await pg.evaluate(() => ({lignes:document.querySelectorAll("#da-liste .da-ligne").length, membre:"membres/lea" in window.__mock.base()}));
    if(r.lignes !== 1 || !r.membre) erreurs.push(`[${app}] validation depuis l'accueil : ${JSON.stringify(r)}`);
    await pg.click("#da-liste .da-ligne .btn.danger"); await pg.click("#da-liste .da-ligne .btn.danger"); await attendre(700);
    if(!(await pg.$eval("#dem-accueil", e => e.hidden))) erreurs.push(`[${app}] la fenêtre des demandes reste affichée après traitement`);
    const j = await page(app); await j.goto(URL0 + "index.html?mock=mia&reset"); await j.waitForFunction(() => window.moteur && window.moteur.etat()); await attendre(800);
    if(!(await j.$eval("#dem-accueil", e => e.hidden))) erreurs.push(`[${app}] un joueur voit les demandes`);
    await j.context().close();
    return pg;
  },
  /* écritures groupées : rien n'est écrit tout de suite, tout part en quittant la page */
  async ecriture(app){
    const pg = await page(app); await pg.goto(URL0 + "module.html?mock=mia&reset#complement-electronique");
    await pg.waitForFunction(() => window.moteur && window.moteur.etat()); await attendre(800);
    const r = await pg.evaluate(async () => {
      const ch = await (await fetch("banques/complement-electronique/elec-1-grandeurs.json")).json();
      window.moteur.charger(ch);
      const qs = ch.items.filter(i => i.type === "qcm").slice(0, 3);
      const avant = window.__mock.compteurs.writes;
      qs.forEach(q => window.moteur.reponse(q.id, true, 10, {bulle:false}));
      await new Promise(r => setTimeout(r, 1500));
      return {avant, apres:window.__mock.compteurs.writes, xp:window.moteur.etat().total};
    });
    if(r.apres !== r.avant) erreurs.push(`[${app}] écriture immédiate (${r.apres - r.avant}) au lieu d'être groupée`);
    await pg.goto(URL0 + "index.html#modules"); await pg.waitForFunction(() => window.moteur && window.moteur.etat()); await attendre(800);
    const apres = await pg.evaluate(() => ({docs:Object.keys(window.__mock.base()).filter(k => k.startsWith("data/users/mia/")), xp:window.moteur.etat().total}));
    if(!apres.docs.length) erreurs.push(`[${app}] journal non écrit en quittant la page`);
    if(apres.xp !== r.xp) erreurs.push(`[${app}] XP différente après changement de page (${r.xp} → ${apres.xp})`);
    console.log("   XP", r.xp, "→", apres.xp, "| docs", apres.docs.length);
    return pg;
  },
  /* parcours complet : Neo demande → Adam voit la demande, valide → Neo entre ; Omar refusé */
  async admin(app){
    const neo = await page(app); await neo.goto(URL0 + "index.html?mock=neo&reset");
    await neo.waitForSelector("#a-pseudo"); await neo.fill("#a-pseudo", "Neo_42"); await neo.fill("#a-prenom", "Néo"); await neo.fill("#a-nom", "Anderson"); await neo.selectOption("#a-promo", "BIC2");
    await neo.click("#acces [type=submit]"); await neo.waitForSelector("#acces .acces-ok");
    const pg = await neo.context().newPage();
    pg.on("pageerror", e => erreurs.push(`[${app}] admin: ${e.message}`));
    await pg.goto(URL0 + "admin.html?mock=adam");
    await pg.waitForSelector('#t-demandes tr'); await attendre(800);
    if(await pg.$eval('[data-vue="demandes"]', e => e.hidden)) erreurs.push(`[${app}] l'onglet Demandes ne s'ouvre pas tout seul`);
    await capture(pg, `admin-1-demandes-${app}`);
    /* correction du prénom / nom depuis la demande (ex. initiales seulement) */
    await pg.click('#t-demandes [data-ident="neo"]'); await pg.waitForSelector("#ident:not([hidden])");
    await pg.fill("#ident-prenom", "Néo"); await pg.fill("#ident-nom", "Anderson-Smith"); await capture(pg, `admin-1b-identite-${app}`);
    await pg.click('#ident-form [type=submit]'); await attendre(500);
    const id = await pg.evaluate(() => window.__mock.base()["identites/neo"]);
    if(!id || id.nom !== "Anderson-Smith" || id.prenom !== "Néo" || id.promo !== "BIC2") erreurs.push(`[${app}] correction d'identité ratée ${JSON.stringify(id)}`);
    if(!(await pg.$eval('#t-demandes', e => e.textContent)).includes("Anderson-Smith")) erreurs.push(`[${app}] nom corrigé absent du tableau`);
    await pg.click('#t-demandes [data-d="ok"][data-uid="neo"]'); await attendre(600);
    await pg.click('#t-demandes [data-d="non"][data-uid="omar"]'); await pg.waitForSelector("#confirm:not([hidden])");
    await capture(pg, `admin-2-confirmer-refus-${app}`);
    await pg.click("#confirm-oui"); await attendre(800);
    await capture(pg, `admin-3-apres-${app}`);
    const b = await pg.evaluate(() => { const x = window.__mock.base(); return {membre:!!x["membres/neo"], joueur:x["joueurs/neo"], demande:!!x["demandes/neo"], omar:x["demandes/omar"], pseudoOmar:!!x["pseudos/x.0r"]}; });
    if(!b.membre || !b.joueur || b.joueur.pseudo !== "Neo_42" || b.demande) erreurs.push(`[${app}] validation incomplète ${JSON.stringify(b)}`);
    if(!b.omar || b.omar.statut !== "refusee" || b.pseudoOmar) erreurs.push(`[${app}] refus incomplet ${JSON.stringify(b)}`);
    await pg.click('#onglets [data-v="joueurs"]'); await attendre(500); await capture(pg, `admin-4-joueurs-${app}`);
    await pg.click('[data-retirer="lucas"]'); await pg.waitForSelector("#confirm:not([hidden])"); await capture(pg, `admin-5-retirer-${app}`);
    await pg.click("#confirm-oui"); await attendre(600);
    const r = await pg.evaluate(() => { const x = window.__mock.base(); return ["membres/lucas","joueurs/lucas","classement/lucas","identites/lucas","pseudos/lucas"].filter(k => k in x); });
    if(r.length) erreurs.push(`[${app}] retrait incomplet : ${r.join(", ")}`);
    if(await pg.$('[data-retirer="lucas"]')) erreurs.push(`[${app}] Lucas encore listé après retrait`);
    await pg.close();
    await neo.goto(URL0 + "index.html?mock=neo"); await neo.waitForFunction(() => window.moteur && window.moteur.etat()); await attendre(800);
    if(await neo.$("#acces")) erreurs.push(`[${app}] Neo validé mais toujours bloqué`);
    await capture(neo, `acces-6-neo-valide-${app}`);
    return neo;
  },
  /* placeholders de modules créés depuis le panel (nom, icône, 2 couleurs) → hub « coming soon » + évals */
  async placeholders(app){
    const pg = await page(app);
    pg.on("pageerror", e => erreurs.push(`[${app}] placeholders: ${e.message}`));
    await pg.goto(URL0 + "admin.html?mock=adam&reset"); await pg.waitForFunction(() => window.moteur && window.moteur.etat()); await attendre(800);
    await pg.click('#onglets [data-v="modules"]'); await attendre(400);
    await pg.fill("#ph-nom", "Réseaux & Télécoms"); await pg.fill("#ph-icone", "@");
    await pg.$eval("#ph-bg", e => { e.value = "#102030"; }); await pg.$eval("#ph-ac", e => { e.value = "#ff8800"; });
    await pg.click('#f-ph button[type="submit"]'); await attendre(800);
    await capture(pg, `placeholders-1-admin-${app}`);
    const r = await pg.evaluate(() => ({ph:(window.__mock.base()["config/actuelle"] || {}).placeholders, opt:[...document.querySelectorAll("#e-module option")].map(o => o.value)}));
    if(!r.ph || r.ph.length !== 1 || r.ph[0].id !== "reseaux-telecoms" || r.ph[0].ac !== "#ff8800") erreurs.push(`[${app}] placeholder non enregistré ${JSON.stringify(r.ph)}`);
    if(!r.opt.includes("reseaux-telecoms")) erreurs.push(`[${app}] placeholder absent du menu des évals`);
    await pg.goto(URL0 + "index.html?mock=mia#modules"); await pg.waitForFunction(() => window.moteur && window.moteur.etat()); await attendre(900);
    const c = await pg.$$eval(".carte.bientot", l => l.map(x => x.dataset.exe));
    if(!c.includes("reseaux-telecoms.exe")) erreurs.push(`[${app}] carte placeholder absente du hub ${JSON.stringify(c)}`);
    await capture(pg, `placeholders-2-hub-${app}`);
    await pg.goto(URL0 + "admin.html?mock=adam"); await pg.waitForFunction(() => window.moteur && window.moteur.etat()); await attendre(800);
    await pg.click('#onglets [data-v="modules"]'); await pg.click("[data-del-ph]"); await attendre(800);
    const ap = await pg.evaluate(() => (window.__mock.base()["config/actuelle"] || {}).placeholders);
    if(ap && ap.length) erreurs.push(`[${app}] placeholder non supprimé`);
    return pg;
  },
  /* module Programmation C : éditeur C (interpréteur JSCPP dans un Web Worker) dans un exo Classique */
  async editeurC(app){
    const pg = await page(app); await pg.goto(URL0 + "module.html?mock=mia&reset#programmation-c");
    await pg.waitForFunction(() => window.moteur && window.moteur.etat()); await attendre(800);
    await pg.click('[data-m="tab"][data-v="exos"]'); await attendre(200);
    await pg.click('[data-m="pk"][data-id="1.3"]'); await pg.click('[data-m="exsuiv"]');   /* 1.3 : un seul exo, de code */
    await pg.click('[data-m="mode"][data-v="classique"]'); await pg.click('[data-m="go"]'); await attendre(600);
    /* l'exo 1.3 compte plusieurs étapes, mais Classique masque les étapes guideSeul (accompagnement) : seule l'étape finale doit s'afficher */
    const banque = JSON.parse(await readFile(join(SITE, "banques/programmation-c/c-1-prise-en-main.json"), "utf8"));
    const exo = banque.items.find(x => x.notion === "1.3" && x.etapes);
    const etapes = exo.etapes.filter(e => !e.guideSeul), champs = await pg.$$(".mock-qs .entree");
    if(etapes.length !== 1) erreurs.push(`[${app}] éditeur C : l'exo 1.3 devrait n'avoir qu'une étape hors guideSeul (${etapes.length})`);
    if(champs.length !== etapes.length || !(await pg.$(".mock-qs .code-hl"))){ erreurs.push(`[${app}] éditeur C : ${champs.length} champ(s) affiché(s) pour ${etapes.length} étape(s) attendue(s) en Classique, ou éditeur coloré introuvable`); return pg; }
    /* l'exo peut avoir des variantes : on retrouve celle qui est affichée (toutes ses valeurs sont dans l'énoncé) */
    const texte = await pg.evaluate(() => document.body.innerText);
    const vals = (exo.variantes || []).find(v => Object.values(v).every(x => texte.includes(String(x).split("\n")[0]))) || exo.vals || {};
    const sub = x => typeof x === "string" ? x.replace(/\[\[(\w+)\]\]/g, (m, k) => vals[k] ?? m) : x;
    const attenduSortie = sub(etapes.at(-1).verif.tests[0].sortie);
    for(let i = 0; i < etapes.length; i++){
      const v = etapes[i].verif;
      await champs[i].fill(sub(v.mode === "exact" ? v.attendu[0] : v.exemple));
    }
    if(!(await pg.$(".mock-qs .code-hl .tk-k"))) erreurs.push(`[${app}] éditeur C : pas de coloration syntaxique`);
    await pg.click(`.mock-qs [data-a="executer"] >> nth=0`);
    await pg.waitForSelector(".mock-qs .c-sortie", {timeout:8000});
    if(!(await pg.textContent(".mock-qs .c-sortie")).includes(attenduSortie)) erreurs.push(`[${app}] éditeur C : la sortie du programme n'est pas affichée`);
    await capture(pg, `editeur-c-${app}`);
    await pg.click('[data-a="rendre"]'); await attendre(2500);
    const verdict = await pg.textContent(".q-retour");
    if(!/Copie parfaite/.test(verdict)) erreurs.push(`[${app}] éditeur C : l'exo complet n'est pas validé (${verdict.trim().slice(0, 60)})`);
    return pg;
  },
  /* module PHP : exécuteur PHP 8.5 (WebAssembly, vendor/php/) dans un exo Classique « corrige le script », puis bac à sable du cours */
  async editeurPHP(app){
    const pg = await page(app); await pg.goto(URL0 + "module.html?mock=mia&reset#php");
    await pg.waitForFunction(() => window.moteur && window.moteur.etat()); await attendre(800);
    await pg.click('[data-m="tab"][data-v="exos"]'); await attendre(200);
    await pg.click('[data-m="pk"][data-id="1.2"]'); await pg.click('[data-m="exsuiv"]');   /* 1.2 : un seul exo (php1-102), de code */
    await pg.click('[data-m="mode"][data-v="classique"]'); await pg.click('[data-m="go"]'); await attendre(600);
    if(!(await pg.$(".mock-qs .code-php"))){ erreurs.push(`[${app}] éditeur PHP : éditeur introuvable`); return pg; }
    if(!(await pg.$(".mock-qs .code-hl .tk-k"))) erreurs.push(`[${app}] éditeur PHP : pas de coloration syntaxique`);
    const t = (await pg.evaluate(() => document.querySelector(".mock-qs").closest(".q").innerText)).match(/Il fait (-?\d+) degrés/);
    if(!t){ erreurs.push(`[${app}] éditeur PHP : énoncé inattendu`); return pg; }
    /* le départ (bugué) doit échouer avec une erreur de syntaxe traduite, Page / Source affichés */
    await pg.click('.mock-qs [data-a="executer"] >> nth=0');
    await pg.waitForSelector(".mock-qs .erreur-txt", {timeout:60000});
    if(!/syntaxe/i.test(await pg.textContent(".mock-qs .erreur-txt"))) erreurs.push(`[${app}] éditeur PHP : l'erreur de syntaxe n'est pas traduite`);
    await pg.fill(".mock-qs .code-php", `<?php\necho "Il fait ${t[1]} degrés<br />";\necho "Bonne journée";`);
    await pg.click('.mock-qs [data-a="executer"] >> nth=0'); await attendre(800);
    if(!(await pg.$(".mock-qs .php-sortie iframe.php-page"))) erreurs.push(`[${app}] éditeur PHP : vue Page absente`);
    await pg.click('.mock-qs .php-sortie [data-pv="source"]');
    if(!(await pg.textContent(".mock-qs .php-source")).includes(`Il fait ${t[1]} degrés<br />`)) erreurs.push(`[${app}] éditeur PHP : la vue Source n'affiche pas la sortie brute`);
    await capture(pg, `editeur-php-${app}`);
    await pg.click('[data-a="rendre"]'); await attendre(2500);
    if(!/Copie parfaite/.test(await pg.textContent(".q-retour"))) erreurs.push(`[${app}] éditeur PHP : le script corrigé n'est pas validé`);
    /* bac à sable : « Essayer » sur un bloc php du cours */
    await pg.goto(URL0 + "module.html?mock=mia#php"); await pg.waitForFunction(() => window.moteur && window.moteur.etat()); await attendre(800);
    await pg.click("#n-1\\.3 .bc-essayer"); await attendre(400);
    await pg.click('#pan-bac [data-a="executer"]');
    await pg.waitForSelector("#pan-bac .php-sortie", {timeout:15000});
    if(!(await pg.$('#pan-bac .php-source')) || !(await pg.textContent("#pan-bac .php-source")).includes("Bonjour")) erreurs.push(`[${app}] éditeur PHP : l'extrait du cours ne s'exécute pas dans le bac à sable`);
    return pg;
  },
  /* panneau du Cours : fiche qui suit la lecture, « Essayer » → bac à sable C ; ordi = grand écran (colonne), tel = tiroir */
  /* variantes de la banque : valeurs tirées à l'ouverture (jamais de [[CLE]] visible), réponse chiffrée corrigée sur la valeur tirée, 🎲 qui retire */
  async variantes(app){
    const pg = await page(app); await pg.goto(URL0 + "module.html?mock=mia&reset#programmation-c");
    await pg.waitForFunction(() => window.moteur && window.moteur.etat()); await attendre(800);
    const crochets = async quoi => { if(/\[\[\w+\]\]/.test(await pg.evaluate(() => document.body.innerText))) erreurs.push(`[${app}] variantes : [[CLE]] visible (${quoi})`); };
    await pg.click('[data-m="tab"][data-v="exos"]'); await attendre(200);
    await pg.click('[data-m="pk"][data-id="5.2"]'); await pg.click('[data-m="exsuiv"]');   /* 5.2 : 2 QCM + c5-009 (saisie à variantes) */
    await pg.click('[data-m="mode"][data-v="express"]'); await pg.click('[data-m="go"]'); await attendre(500);
    let vu = false;
    for(let q = 0; q < 6 && !(await pg.$(".fin")); q++){
      for(let t = 0; t < 30; t++){
        if(await pg.$(".choix button")){ await pg.click(".choix button >> nth=0"); const mv = await pg.$("[data-a=valider]"); if(mv) await mv.click(); break; }
        if(await pg.$(".entree")){
          await crochets("express");
          const txt = await pg.evaluate(() => document.querySelector(".q-enonce").innerText);
          const m = txt.match(/tl = (\d+)[\s\S]*?ajoute (\d+)[\s\S]*?supprime (?:(\d+) fois|une fois)/);
          if(!m){ erreurs.push(`[${app}] variantes : énoncé de c5-009 inattendu (${txt.slice(0, 80)})`); break; }
          await pg.fill(".entree", String(+m[1] + +m[2] - (m[3] ? +m[3] : 1))); await pg.click("[data-a=valider]"); await attendre(300);
          if(!(await pg.$(".q-retour.ok"))) erreurs.push(`[${app}] variantes : la bonne réponse à la valeur tirée est refusée`);
          vu = true; break;
        }
        await attendre(250);
      }
      await attendre(300); const sv = await pg.$("[data-a=suivant]"); if(sv){ await sv.click(); await attendre(300); }
    }
    if(!vu) erreurs.push(`[${app}] variantes : la saisie c5-009 n'est pas apparue en Express`);
    await pg.click('[data-m="quit"]'); await attendre(300);
    await pg.click('[data-m="mode"][data-v="classique"]'); await pg.click('[data-m="go"]'); await attendre(600);   /* Classique non guidé : c5-106 */
    await crochets("classique");
    const avant = await pg.evaluate(() => document.querySelector(".mock-qs, .q-corps, main").innerText);
    let change = false;
    for(let k = 0; k < 6 && !change; k++){ await pg.click('[data-a="de"]'); await attendre(400); change = (await pg.evaluate(() => document.querySelector(".mock-qs, .q-corps, main").innerText)) !== avant; }
    if(!change) erreurs.push(`[${app}] variantes : « Autres valeurs » ne change pas l'énoncé`);
    await crochets("après 🎲"); await capture(pg, `variantes-classique-${app}`);
    return pg;
  },
  async panneau(app){
    const pg = await page(app);
    if(app === "ordi") await pg.setViewportSize({width:1600, height:900});
    await pg.goto(URL0 + "module.html?mock=mia&reset#programmation-c");
    await pg.waitForFunction(() => window.moteur && window.moteur.etat()); await attendre(800);
    await pg.evaluate(() => { document.getElementById("n-5.1").scrollIntoView(); }); await attendre(400);
    const titre = await pg.textContent("#pan-fiche .pan-titre");
    if(!/5\.1/.test(titre)) erreurs.push(`[${app}] panneau : la fiche ne suit pas la notion lue (${titre.trim().slice(0, 40)})`);
    if(!(await pg.$("#pan-fiche [data-m=ftrain]"))) erreurs.push(`[${app}] panneau : bouton « S'entraîner » absent`);
    if(app === "ordi") await capture(pg, `panneau-fiche-${app}`);
    await pg.click("#n-5\\.1 .bc-essayer"); await attendre(400);
    if(!(await pg.isVisible("#pan-bac .code-c"))) { erreurs.push(`[${app}] panneau : le bac à sable ne s'ouvre pas`); return pg; }
    await pg.click('#pan-bac [data-a="executer"]');
    await pg.waitForSelector("#pan-bac .c-sortie", {timeout:8000});
    if(!(await pg.textContent("#pan-bac .c-sortie")).includes("8")) erreurs.push(`[${app}] panneau : l'extrait du cours ne s'exécute pas`);
    await capture(pg, `panneau-bac-${app}`);
    await pg.evaluate(() => document.querySelector("#pan-fiche [data-m=ftrain]").click());   /* fiche masquée par l'onglet Bac à sable */
    await attendre(300);
    if(!(await pg.$('.ex-cartes'))) erreurs.push(`[${app}] panneau : « S'entraîner » n'ouvre pas les Exos sur la notion`);
    return pg;
  },
  /* module Maths analyse : parties ℂ / ∫ (filtre du cours), saisie d'expressions (barre de symboles, aperçu, correcteur) */
  async mathsAnalyse(app){
    const pg = await page(app); await pg.goto(URL0 + "module.html?mock=mia&reset#maths-analyse");
    await pg.waitForFunction(() => window.moteur && window.moteur.etat()); await pg.waitForSelector(".m-parties"); await attendre(600);
    await capture(pg, `analyse-cours-${app}`);
    await pg.click('.m-parties [data-v="integrales"]'); await attendre(400);
    if(await pg.$("#n-1\\.1")) erreurs.push(`[${app}] analyse : le filtre ∫ affiche encore les complexes`);
    if(!(await pg.$("#n-4\\.1")) || !(await pg.$("#n-0\\.1"))) erreurs.push(`[${app}] analyse : le filtre ∫ masque les intégrales ou le chapitre commun`);
    await capture(pg, `analyse-integrales-${app}`);
    const ok = await pg.evaluate(() => [EXPR.verifier({mode:"expr", attendu:"7/2+9/2 i", forme:"algebrique"}, "3,5 + 4,5i").ok,
      !EXPR.verifier({mode:"expr", attendu:"7/2+9/2 i", forme:"algebrique"}, "(-2+16i)/(2+2i)").ok,
      EXPR.verifier({mode:"expr", attendu:"x e^x - e^x", var:"x", primitive:true, constante:true}, "(x-1)e^x + C").ok,
      EXPR.verifier({mode:"expr", attendu:"2+i ; -2-i", liste:true}, "±(2+i)").ok]);
    if(ok.some(x => !x)) erreurs.push(`[${app}] analyse : correcteur d'expressions incorrect (${ok})`);
    await pg.click('.m-parties [data-v="tout"]'); await pg.click('[data-m=tab][data-v=exos]'); await attendre(300);
    await pg.click('.ex-n[data-id="2.6"]'); await pg.click("[data-m=exsuiv]"); await pg.click('[data-m=mode][data-v=express]'); await pg.click("[data-m=go]"); await attendre(600);
    for(let k = 0; k < 4 && !(await pg.$(".ex-symb")); k++){
      await pg.waitForSelector(".ex-symb, .choix button", {timeout:5000}).catch(() => {});
      if(await pg.$(".ex-symb")) break;
      if(await pg.$(".choix button")) await pg.click(".choix button"); else break;
      await attendre(300); const s = await pg.$("[data-a=suivant]"); if(s){ await s.click(); await attendre(400); }
    }
    if(!(await pg.$(".ex-symb"))){ erreurs.push(`[${app}] analyse : pas de barre de symboles sur une saisie d'expression`); return pg; }
    await pg.fill(".q-corps .entree", "1 +"); await attendre(300);
    if(!(await pg.$(".ex-apercu .ex-err"))) erreurs.push(`[${app}] analyse : l'aperçu ne signale pas une expression incomplète`);
    await pg.fill(".q-corps .entree", "-2 + 2√3 i"); await attendre(300);
    if(!(await pg.$(".ex-apercu .katex"))) erreurs.push(`[${app}] analyse : l'aperçu LaTeX ne s'affiche pas`);
    await capture(pg, `analyse-saisie-${app}`);
    return pg;
  },
  /* module Maths logique : moteur booléen (bool / karnaugh / table / ensemble), labo Karnaugh, grille cliquable en Express */
  async mathsLogique(app){
    const pg = await page(app); await pg.goto(URL0 + "module.html?mock=mia&reset#maths-logique");
    await pg.waitForFunction(() => window.moteur && window.moteur.etat()); await pg.waitForSelector("#n-2\\.6"); await attendre(600);
    await capture(pg, `logique-cours-${app}`);
    const ok = await pg.evaluate(() => [BOOL.verifier("a+bc", {attendu:"a+bc", simplifie:true}).ok, !BOOL.verifier("ab+a!b+bc", {attendu:"a+bc", simplifie:true}).ok,
      BOOL.verifier("c(a+b)", {attendu:"ac+bc", simplifie:true}).ok, !BOOL.verifier("!(a.b)", {attendu:"!a+!b", elementaire:true}).ok, BOOL.verifEnsemble("{5, 3,4}", {attendu:"{3,4,5}"}).ok]);
    if(ok.some(x => !x)) erreurs.push(`[${app}] logique : moteur booléen incorrect (${ok})`);
    await pg.evaluate(() => document.querySelector("#n-2\\.6").scrollIntoView()); await attendre(400);
    if(!(await pg.$(".lk-c"))) erreurs.push(`[${app}] logique : le labo Karnaugh ne s'affiche pas`);
    else { const e0 = await pg.textContent(".lk-e"); await pg.click(".lk-c >> nth=3"); await attendre(200);
      if((await pg.textContent(".lk-e")) === e0) erreurs.push(`[${app}] logique : le labo ne recalcule pas l'expression`); }
    await capture(pg, `logique-labo-${app}`);
    await pg.click('[data-m=tab][data-v=exos]'); await attendre(300);
    await pg.click('.ex-n[data-id="2.5"]'); await pg.click("[data-m=exsuiv]"); await pg.click('[data-m=mode][data-v=express]'); await pg.click("[data-m=go]"); await attendre(600);
    for(let k = 0; k < 5 && !(await pg.$(".lg-k .lg-c")); k++){
      await pg.waitForSelector(".lg-k .lg-c, .choix button", {timeout:5000}).catch(() => {});
      if(await pg.$(".lg-k .lg-c")) break;
      if(await pg.$(".choix button")) await pg.click(".choix button"); else break;
      await attendre(300); const s = await pg.$("[data-a=suivant]"); if(s){ await s.click(); await attendre(400); }
    }
    if(!(await pg.$(".lg-k .lg-c"))){ erreurs.push(`[${app}] logique : pas de tableau de Karnaugh cliquable en Express`); return pg; }
    await pg.click(".lg-k .lg-c >> nth=0"); await attendre(150);
    if((await pg.getAttribute(".lg-k .lg-c >> nth=0", "data-v")) !== "1") erreurs.push(`[${app}] logique : un clic ne met pas la case à 1`);
    await pg.click("[data-a=valider]"); await attendre(500);
    await capture(pg, `logique-karnaugh-${app}`);
    return pg;
  },
  /* module Développement durable (page dédiée) : notes liées, QCM (XP du module), « Coche les vérités » au prorata, flashcards notées sans XP */
  async developpementDurable(app){
    const pg = await page(app); await pg.goto(URL0 + "developpement-durable.html?mock=mia&reset");
    await pg.waitForSelector("#dd-pg", {timeout:15000}); await attendre(800);
    /* deux parties (une par contrôle) : la page s'ouvre sur la dernière, le sélecteur change cours, questions et exercices */
    if(!(await pg.$('#dd-parts [data-p="2"].on'))) erreurs.push(`[${app}] DD : la page ne s'ouvre pas sur la partie 2`);
    if(!(await pg.$('[data-q="dd-q-meadows"]')) && app === "ordi") erreurs.push(`[${app}] DD : la question du rapport Meadows n'est pas dans la partie 2`);
    if(await pg.$('[data-q="dd-q-donut"]')) erreurs.push(`[${app}] DD : une question de la partie 1 s'affiche dans la partie 2`);
    await capture(pg, `dd-partie2-${app}`);
    /* les parties se cochent : partie 1 en plus → les deux ; on décoche la 2 → partie 1 seule */
    await pg.click('#dd-parts [data-p="1"]'); await attendre(300);
    if(!(await pg.$('#dd-parts [data-p="1"].on')) || !(await pg.$('#dd-parts [data-p="2"].on'))) erreurs.push(`[${app}] DD : impossible de cocher les deux parties`);
    if(app === "ordi" && (!(await pg.$('[data-q="dd-q-donut"]')) || !(await pg.$('[data-q="dd-q-meadows"]')))) erreurs.push(`[${app}] DD : les deux parties cochées n'affichent pas toutes les questions`);
    await capture(pg, `dd-deux-parties-${app}`);
    await pg.click('#dd-parts [data-p="2"]'); await attendre(300);
    if(await pg.$('#dd-parts [data-p="2"].on')) erreurs.push(`[${app}] DD : la partie 2 ne se décoche pas`);
    await pg.click('#dd-pg [data-go="dd"]'); await attendre(200);
    if(!(await pg.$('#dd-pg .dd-wl[data-n="piliers"]'))) erreurs.push(`[${app}] DD : les liens entre notes ne s'affichent pas`);
    if(app === "ordi"){
      await pg.click('#dd-pg .dd-wl[data-n="piliers"]'); await attendre(450);   /* le clic simple attend 250 ms (double-clic possible) */
      if(!/3 piliers/.test(await pg.textContent("#dd-pk"))) erreurs.push(`[${app}] DD : le lien ne s'ouvre pas dans la colonne de droite`);
      /* double-clic : la note s'ouvre dans la page principale, avec son schéma */
      await pg.dblclick('#dd-pg .dd-wl[data-n="piliers"]'); await attendre(300);
      if((await pg.textContent("#dd-pg .dd-pt")) !== "Les 3 piliers du DD") erreurs.push(`[${app}] DD : le double-clic n'ouvre pas la note dans la page principale`);
      if(!(await pg.$('#dd-pg .dd-sch[data-sch="piliers"] .dd-sl[data-n="equite"]'))) erreurs.push(`[${app}] DD : le schéma des 3 piliers (et ses liens) ne s'affiche pas`);
    }
    /* questions du jour J : liens [[…]] dans la réponse, schéma */
    await pg.evaluate(() => document.querySelector('.dd-ti[data-q="dd-q-donut"]')?.click() || document.querySelector('.dd-chipq[data-q="dd-q-donut"]')?.click());
    await attendre(200);
    if(app === "ordi"){
      if(!(await pg.$('#dd-pg .dd-rep .dd-wl[data-n="limites"]'))) erreurs.push(`[${app}] DD : pas de lien vers les notes dans la réponse d'une question`);
      if(!(await pg.$('#dd-pg .dd-sch[data-sch="donut"] textPath'))) erreurs.push(`[${app}] DD : le schéma du Donut ne s'affiche pas`);
      await capture(pg, `dd-question-${app}`);
    }
    await capture(pg, `dd-cours-${app}`);
    /* téléphone : appli à onglets — lien = aperçu en feuille, notes lues dans le journal (sans XP), « Reprendre » */
    if(app === "tel"){
      if(!(await pg.$(".dd-tbar [data-o=cartes]"))) erreurs.push(`[${app}] DD : pas de barre d'onglets sur téléphone`);
      await pg.click('.dd-tbar [data-o="cours"]'); await attendre(200);
      await pg.click('.dd-tbar [data-o="cours"]'); await attendre(200);   /* 2e toucher : retour au sommaire du cours */
      const xp0 = await pg.evaluate(() => moteur.etat().total);
      await pg.click(".dd-repr"); await attendre(300);
      await pg.click('#dd-pg .dd-wl >> nth=0'); await attendre(450);
      if(!(await pg.$(".dd-sheet.on .dd-pt"))) erreurs.push(`[${app}] DD : un lien n'ouvre pas l'aperçu en feuille`);
      await capture(pg, `dd-apercu-${app}`);
      await pg.click('.dd-sheet [data-a="ouv"]'); await attendre(400);
      const lus = await pg.evaluate(() => moteur.evenements().filter(e => e.ty === "carte" && /^dd-lu-/.test(e.q)).length);
      if(lus < 2) erreurs.push(`[${app}] DD : les notes ouvertes ne sont pas comptées comme lues (${lus})`);
      if((await pg.evaluate(() => moteur.etat().total)) !== xp0) erreurs.push(`[${app}] DD : lire une note a rapporté de l'XP`);
      await pg.click('.dd-tbar [data-o="cours"]'); await attendre(300);
      if(!/Reprendre/.test(await pg.textContent(".dd-repr"))) erreurs.push(`[${app}] DD : « Reprendre » absent après lecture`);
      await capture(pg, `dd-accueil-${app}`);
    }
    /* QCM : la bonne réponse rapporte l'XP du module (10, réglée dans liste.json) */
    if(app === "tel") await pg.click('.dd-tbar [data-o="exo"]'); else await pg.click('#dd-tete .dd-tab[data-v="exo"]');
    await pg.click('[data-a="go"]'); await attendre(2300);
    const nOpt = (await pg.$$("#dd-chx .dd-opt")).length;
    if(nOpt !== 4) erreurs.push(`[${app}] DD : un QCM devrait proposer 4 réponses (${nOpt})`);
    const avant = await pg.evaluate(() => moteur.etat().total);
    await pg.click("#dd-chx .dd-opt >> nth=0"); await attendre(300);   /* seul le 1er clic compte : juste si aucune réponse n'est marquée fausse */
    const juste = !(await pg.$("#dd-chx .dd-opt.ko"));
    const gainQ = (await pg.evaluate(() => moteur.etat().total)) - avant;
    if(juste && gainQ < 10) erreurs.push(`[${app}] DD : QCM juste mais +${gainQ} XP (10 attendus)`);
    if(!juste && gainQ !== 0) erreurs.push(`[${app}] DD : QCM faux mais +${gainQ} XP`);
    /* Coche les vérités : on coche exactement la moitié des vraies → XP au prorata, item compté faux */
    await pg.click('[data-a="quit"]'); await pg.click(app === "tel" ? '.dd-mmode[data-s="vf"]' : '#dd-tete .dd-seg [data-s="vf"]'); await pg.click('[data-a="go"]'); await attendre(200);
    const n = (await pg.$$(".dd-vfa")).length;
    if(n !== 6) erreurs.push(`[${app}] DD : « Coche les vérités » devrait tirer 6 affirmations (${n})`);
    const a0 = await pg.evaluate(() => moteur.etat().total);
    await pg.click('[data-a="val"]'); await attendre(200);   /* rien coché : 0 XP */
    const ev = await pg.evaluate(() => moteur.evenements().filter(e => e.ty === "qcm-multi").at(-1));
    if(!ev || ev.s !== 0 || ev.ok) erreurs.push(`[${app}] DD : score partiel absent du journal (${JSON.stringify(ev)})`);
    if((await pg.evaluate(() => moteur.etat().total)) !== a0) erreurs.push(`[${app}] DD : « Coche les vérités » sans case cochée rapporte de l'XP`);
    if(/0 XP/.test(await pg.textContent(".dd-fbk"))) erreurs.push(`[${app}] DD : mention « 0 XP » affichée`);
    await capture(pg, `dd-verites-${app}`);
    /* flashcards : statut rangé dans le journal, sans XP */
    await pg.click('[data-a="quit"]'); await pg.click(app === "tel" ? '.dd-tbar [data-o="cartes"]' : '#dd-tete .dd-seg [data-s="cartes"]'); await pg.click(".dd-recto"); await attendre(700);
    const a1 = await pg.evaluate(() => moteur.etat().total);
    await pg.click('[data-a="next"]'); await attendre(200);
    const carte = await pg.evaluate(() => moteur.evenements().filter(e => e.ty === "carte"));
    if(!carte.length || !carte[0].ok) erreurs.push(`[${app}] DD : la flashcard n'est pas notée « sue »`);
    if((await pg.evaluate(() => moteur.etat().total)) !== a1) erreurs.push(`[${app}] DD : une flashcard a rapporté de l'XP`);
    await capture(pg, `dd-cartes-${app}`);
    return pg;
  }
};

/* moteur v2 : vérifie chaque règle fixe sur un catalogue factice (exécuté dans la page, renvoie les écarts) */
function testMoteurV2(){
  const M = window.NEXT_MOTEUR, ko = [], pres = (a, b, eps = .6) => Math.abs(a - b) <= eps;
  const ok = (cond, msg) => { if(!cond) ko.push(msg); };
  const et = n => Array.from({length:n}, () => ({rep:{type:"nombre"}}));
  const ch = (m, b, niveau, items) => ({id:m+"-ch", briques:[{id:b}], notions:[{id:"1.1", pasapas:[{q:{id:m+"-mini"}}]}],
    items:items.map(([id, forme, etapes, extra]) => Object.assign({id, brique:b, niveau, forme, etapes}, extra || {}))});
  const mj = {a:{chapitres:["a-ch"], elo:"2026-12-01"}, b:{chapitres:["b-ch"], elo:"2026-12-01"}, c:{chapitres:["c-ch"], elo:false}};
  const chapitres = {
    a:[ch("a", "a-b", 2, [["p", "exo", [{poids:1}, {poids:1}, {poids:3}], {final:{rep:{}}}], ["g", "exo", [{guide:true}, {}]],
      ...Array.from({length:20}, (_, k) => ["x"+k, "exo", et(1)]), ["qa", "question", et(1)]])],
    b:[ch("b", "b-b", 3, Array.from({length:8}, (_, k) => ["y"+k, "exo", et(1)]))],
    c:[ch("c", "c-b", 1, [["z", "exo", et(2)]])]
  };
  const cat = M.construireCatalogue(mj, chapitres, [{items:[{id:"dd-q", type:"qcm"}]}]);
  ok(cat.briques["a-b"].depart === 1000 && cat.briques["b-b"].depart === 1150 && cat.briques["c-b"].depart === 850, "départ des briques selon le niveau");
  const T = Date.parse("2026-12-01T10:00:00"), now = Date.parse("2026-12-20T10:00:00"), h = 36e5;
  const R1 = evs => M.rejouer(evs, cat, {maintenant:now});
  /* étapes pondérées par poids + indices : (1 + 0,5 + 3) / 5 = 0,9 → 45 XP */
  let r = R1([{i:"1", t:T, q:"p", r:"r", e:0, ok:1}, {i:"2", t:T+1, q:"p", r:"r", e:1, ok:1, h:1}, {i:"3", t:T+2, q:"p", r:"r", e:2, ok:1}]);
  ok(r.modules.a.xp === 45 && r.modules.a.reussites === 1, `poids + indices : ${r.modules.a.xp} XP au lieu de 45`);
  /* réponse finale juste = 1, même sans étape */
  r = R1([{i:"1", t:T, q:"p", r:"r", e:"f", ok:1}]); ok(r.modules.a.xp === 50, `réponse finale : ${r.modules.a.xp} XP au lieu de 50`);
  /* abandon : seule la 1re étape, plus de 20 min → 1/5 ; passage récent → en cours */
  r = R1([{i:"1", t:T, q:"p", r:"r", e:0, ok:1}, {i:"2", t:now - 60e3, q:"p", r:"s", e:0, ok:1}]);
  ok(r.modules.a.xp === 10 && r.enCours === 1, `abandon : ${r.modules.a.xp} XP / ${r.enCours} en cours`);
  /* étape guide hors calcul ; score partiel s ; 1re tentative de l'étape seulement */
  r = R1([{i:"1", t:T, q:"g", r:"r", e:1, s:.6}, {i:"2", t:T+1, q:"g", r:"r", e:1, ok:1}]);
  ok(r.modules.a.xp === 6, `guide + score partiel : ${r.modules.a.xp} XP au lieu de 6`);
  /* anti-triche : inconnu, futur, doublon d'id, étape inexistante ignorés ; mini-exercice 2 XP une fois ; DD 5 XP */
  r = R1([{i:"1", t:T, q:"inconnu", ok:1}, {i:"2", t:now + 864e5, q:"qa", ok:1}, {i:"3", t:T, q:"qa", ok:1}, {i:"3", t:T+5, q:"qa", ok:1},
    {i:"4", t:T, q:"x0", r:"r", e:7, ok:1}, {i:"5", t:T, q:"a-mini", ok:1}, {i:"6", t:T+9, q:"a-mini", ok:1}, {i:"7", t:T, q:"dd-q", ok:1}]);
  ok(r.modules.a.xp === 7 && r.modules["dev-durable"].xp === 5 && !r.modules["dev-durable"].elo, `filtres / mini / DD : ${JSON.stringify(r.modules)}`);
  /* placement : 5 exos à 0,5 contre 1000 → 1000 ; « placement 4/5 » avant */
  const exo = (q, k, res, t0 = T) => ({i:q+k+"-"+res, t:t0 + k*h, q, r:"r"+k, e:0, s:res});
  const place = Array.from({length:5}, (_, k) => exo("x"+k, k, .5));
  r = R1(place.slice(0, 4)); ok(r.modules.a.elo.cote === null && r.modules.a.elo.placement === 4 && r.global.elo === null, "placement en cours");
  r = R1(place); ok(r.modules.a.elo.cote === 1000 && r.global.courbe[0].reperes[0] === "a", `placement : ${r.modules.a.elo.cote} au lieu de 1000`);
  ok(R1(Array.from({length:5}, (_, k) => exo("x"+k, k, 1))).modules.a.elo.cote === 1400, "placement parfait plafonné à brique + 400");
  /* K = 32 pendant 10 exos, puis 20 ; QCM poids 0,3 ; plancher 600 */
  r = R1([...place, exo("x5", 5, 1)]); ok(r.modules.a.elo.cote === 1016, `K 32 : ${r.modules.a.elo.cote} au lieu de 1016`);
  /* item jugé faux (signalement accepté) : ses réponses d'avant la correction ne touchent pas l'Elo ; XP gardée */
  const fausse = [...place, exo("x5", 5, 0)], sansC = R1(fausse).modules.a;
  M.corrections(cat, {items:{x5:T + 6*h}}); const avecC = R1(fausse).modules.a, apres = R1([...fausse, exo("x5", 7, 0)]).modules.a; M.corrections(cat, {});
  ok(sansC.elo.cote < 1000 && avecC.elo.cote === 1000 && avecC.xp === sansC.xp && apres.elo.cote < 1000, `item faux : Elo ${sansC.elo.cote} → ${avecC.elo.cote} (après correction ${apres.elo.cote})`);
  let evs = [...place]; for(let k = 5; k < 15; k++) evs.push(exo("x"+k, k, .5));
  r = R1([...evs, exo("x15", 15, 1)]); ok(r.modules.a.elo.cote === 1010, `K 20 : ${r.modules.a.elo.cote} au lieu de 1010`);
  r = R1([...place, {i:"q", t:T+9*h, q:"qa", ok:1}]); ok(pres(r.modules.a.elo.cote, 1000 + 32*.3*.5), `QCM poids 0,3 : ${r.modules.a.elo.cote}`);
  r = R1(Array.from({length:5}, (_, k) => exo("x"+k, k, 0))); ok(r.modules.a.elo.cote === 600, "plancher 600");
  /* tout compte : refaire le même exo recompte */
  r = R1([...place, exo("x0", 30, 1), exo("x0", 31, 1)]); ok(r.modules.a.parties === 7, "répétition comptée");
  /* module elo:false : pas d'Elo ; publication par brique (exos seulement) */
  r = R1([{i:"z", t:T, q:"z", r:"r", e:0, ok:1}, {i:"z2", t:T+1, q:"z", r:"r", e:1, ok:0}, {i:"q", t:T, q:"qa", ok:1}]);
  ok(r.modules.c.elo === null && !r.publication.briques["c-b"] && !r.publication.briques["a-b"], `elo:false / publication : ${JSON.stringify(r.publication)}`);
  r = R1(place); ok(r.publication.briques["a-b"][0] === 5 && r.publication.briques["a-b"][1] === .5, `publication : ${JSON.stringify(r.publication)}`);
  /* résultats d'avant l'activation (relecture) : XP oui, Elo et publication non */
  const avant = Array.from({length:5}, (_, k) => Object.assign(exo("x"+k, k, 1, T - 864e5*3), {r:"av"+k}));
  r = R1([...avant, ...place.slice(0, 4)]);
  ok(r.modules.a.elo.cote === null && r.modules.a.elo.placement === 4 && r.modules.a.xp === 70 && r.publication.briques["a-b"][0] === 4, `avant activation : ${JSON.stringify(r.modules.a)}`);
  /* global = moyenne des modules placés, parts divisées par le nombre de modules */
  const pb = Array.from({length:5}, (_, k) => exo("y"+k, k, .5, T + 864e5*2));
  r = R1([...place, ...pb, exo("x5", 9, 1, T + 864e5*3)]);
  const last = r.global.courbe[r.global.courbe.length - 1];
  ok(r.global.elo === 1083 && r.global.modules.length === 2 && pres(last.parts.a, 8), `global : ${JSON.stringify(r.global)}`);
  ok(JSON.stringify(M.partsDepuis(r.global.courbe, last.jour)) === '{"a":8}', "parts depuis un jour");
  /* cotes des briques : 5 parties max par élève, prudence N/(N+30), ±300 */
  let cb = M.cotesBriques(cat, [{briques:{"a-b":[40, .25]}}, {briques:{"a-b":[3, .25]}}]);
  ok(cb["a-b"] === 1040 && cb["b-b"] === 1150, `classe : ${JSON.stringify(cb)}`);
  cb = M.cotesBriques(cat, Array.from({length:200}, () => ({briques:{"a-b":[5, 1]}})));
  ok(cb["a-b"] === 700, `garde-fou ±300 : ${cb["a-b"]}`);
  /* adversaire décalé selon le niveau, centré sur le niveau moyen de la brique (14 déc.) :
     brique mixte (niveau moyen 2) → −150 Facile · 0 · +150 Difficile ; brique de niveau unique → 0 */
  const catN = M.construireCatalogue({d:{chapitres:["d-ch"], elo:"2026-12-01"}},
    {d:[ch("d", "d-b", 2, [...Array.from({length:5}, (_, k) => ["f"+k, "exo", et(1), {niveau:1}]), ...Array.from({length:5}, (_, k) => ["h"+k, "exo", et(1), {niveau:3}])])]}, []);
  const bq = catN.briques["d-b"];
  ok(bq.depart === 1000 && M.adversaire({niveau:1}, bq) === -150 && M.adversaire({niveau:3}, bq) === 150 && M.adversaire({niveau:2}, bq) === 0, `décalage : ${JSON.stringify(bq)}`);
  ok(M.adversaire({niveau:3}, cat.briques["b-b"]) === 0, "brique de niveau unique : pas de décalage");
  const RN = evs => M.rejouer(evs, catN, {maintenant:now});
  const cf = RN(Array.from({length:5}, (_, k) => exo("f"+k, k, .5))).modules.d.elo.cote, chd = RN(Array.from({length:5}, (_, k) => exo("h"+k, k, .5))).modules.d.elo.cote;
  ok(cf === 850 && chd === 1150, `placement contre Facile / Difficile : ${cf} / ${chd} au lieu de 850 / 1150`);
  return ko;
}

/* v2 (site/next/) : invisible tant que la bascule n'a pas eu lieu (claude/REFONTE.md) */
const jourIso = k => { const d = new Date(Date.now() + k*864e5); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`; };
const hubPret = pg => pg.waitForFunction(() => document.documentElement.dataset.hub === "pret", null, {timeout:15000});
/* données de démo du hub v2 : calendrier (évals aux noms v1), Elo publié par d'autres (champ futur « elo »),
   et un journal d'Adam : 9 exos d'Électronique sur 4 jours (placement, puis variations) */
async function seedHub(pg){
  await pg.evaluate(async ({dates}) => {
    const {db} = await window.NEXT.pret, M = window.NEXT_MOTEUR;
    await db.doc("calendrier/principal").set({maj:1, vacances:[{debut:dates.v0, fin:dates.v1}], evals:[
      {id:"t1", date:dates.e3, module:"complement-electronique", nom:"DS", chapitres:[]},
      {id:"t2", date:dates.e6, module:"programmation-c", nom:"DS1", chapitres:[]},
      {id:"t3", date:dates.e10, module:"maths-analyse", nom:"CC", chapitres:[]},
      {id:"t4", date:dates.e25, module:"php", nom:"Partiel", chapitres:[]}]});
    const elo = {kenza:[1290, 1310], yanis:[1150, 1170], sami:[1040, 990], lucas:[1105, 1120]};
    for(const [uid, [g, el]] of Object.entries(elo)){
      const s = await db.doc("classement/" + uid).get();
      await db.doc("classement/" + uid).set(Object.assign({}, s.exists ? s.data() : {}, {elo:{global:g, modules:{electronique:el}}}));
    }
    const cat = await M.chargerCatalogue();
    const exos = Object.entries(cat.items).filter(([id, it]) => it.module === "electronique" && it.forme === "exo" && it.brique).slice(0, 9);
    const ev = []; let n = 0;
    exos.forEach(([id, it], k) => {
      const jour = [3, 3, 3, 3, 3, 2, 2, 1, 0][k], t0 = Date.now() - jour*864e5 - 3600e3 + k*60e3;
      it.etapes.forEach((e, ei) => ev.push({i:"h" + (n++), t:t0 + ei*1000, q:id, ok:k % 3 ? 1 : 0, e:ei, r:"run" + k}));
    });
    await db.doc("data/users/adam/j_test_hub").set({appareil:"hub", v:1, ev});
  }, {dates:{v0:jourIso(12), v1:jourIso(20), e3:jourIso(3), e6:jourIso(6), e10:jourIso(10), e25:jourIso(25)}});
}
/* panneau admin v2 (claude/REFONTE.md, sous-tâche 7) : #admin du hub, sur le simulateur.
   Onglets Classe (demandes, joueurs), Calendrier, Modules (masquer), Annonces (fil + bulle), Signalements ;
   aucune écriture du résumé de classement ni de la fiche joueur d'Adam ; règles : refus pour un non-admin. */
async function testAdmin(pg, app, err){
  await pg.goto(URL0 + "next/index.html?mock=adam#modules"); await hubPret(pg);
  await pg.evaluate(async () => {
    const {db} = await window.NEXT.pret;
    await db.doc("config/annonce").set({texte:"Annonce de l'ancien site", image:"", active:true, maj:Date.now() - 864e5});
    await db.doc("signalements/lucas").set({items:[{q:"e4-001", m:"complement-electronique", message:"La réponse attendue est fausse", envoye:Date.now() - 3600e3, enonce:"Calcule R_th.", rep:[{k:1, donnee:"5 kΩ", ok:false}]},
      {q:"e4-002", m:"complement-electronique", message:"Coquille", envoye:Date.now() - 1800e3}]});
    localStorage.removeItem("bic2.next.annonceLue");
  });
  const avant = await pg.evaluate(() => JSON.stringify([window.__mock.base()["classement/adam"] || null, window.__mock.base()["joueurs/adam"]]));
  /* bulle d'annonces : clignote à l'arrivée sur Modules (annonce non lue), fil au clic, lue ensuite */
  await pg.reload(); await hubPret(pg);
  if(!(await pg.$(".statut .bulle.non-lue"))) err("annonces : pas de point « non lue » sur la bulle");
  if(!(await pg.$(".statut .bulle.clignote"))) err("annonces : la bulle ne clignote pas à l'arrivée sur Modules");
  await pg.click(".statut .bulle"); await pg.waitForSelector(".fil-annonces .annonce");
  if(!/ancien site/.test(await pg.textContent(".fil-annonces"))) err("annonces : l'annonce v1 n'est pas dans le fil");
  await attendre(300); await capture(pg, `next-15-annonces-${app}`);
  await pg.keyboard.press("Escape");
  if(await pg.$(".fil-annonces")) err("annonces : Échap ne ferme pas le fil");
  if(await pg.$(".statut .bulle.non-lue")) err("annonces : encore « non lue » après lecture");

  /* entrée du panneau : lien Admin de la barre (ordi) ou Réglages (téléphone) */
  if(app === "ordi") await pg.click('.statut nav a[href$="#admin"]');
  else { await pg.click(".statut .moi"); await pg.click(".reglages .reg-admin"); }
  await pg.waitForFunction(() => window.NEXT_ADMIN && window.NEXT_ADMIN.etat().charge, null, {timeout:10000});
  await pg.waitForFunction(() => window.NEXT_ADMIN.etat().demandes === 2, null, {timeout:5000}).catch(() => err("Classe : demandes en attente non lues"));
  const ong = await pg.$$eval(".adm-onglets [role=tab]", x => x.map(b => b.textContent.replace(/\d+$/, "")));
  if(ong.join() !== "Classe,Calendrier,Modules,Annonces,Signalements") err(`onglets : ${ong}`);
  if(await pg.$('.adm-onglets [data-onglet="reglages"], .adm-onglets [data-onglet="saisons"]')) err("onglets retirés encore présents");
  if(!(await pg.$('.adm-ancien a[href$="../admin.html"]'))) err("lien vers l'ancien panneau absent");
  const nbJ = await pg.$$eval("[data-joueur]", x => x.length);
  if(nbJ < 6) err(`Classe : ${nbJ} joueurs listés`);
  if(await pg.$('[data-retirer="adam"]')) err("Classe : « Retirer l'accès » proposé sur ton propre compte");
  await capture(pg, `next-16-admin-classe-${app}`);
  /* valider une demande (Omar) ; refuser (Léa) : double clic de confirmation */
  await pg.click('[data-valider="omar"]');
  await pg.waitForFunction(() => window.__mock.base()["membres/omar"], null, {timeout:5000}).catch(() => err("Valider : membres/omar non créé"));
  await pg.click('[data-refuser="lea"]');
  if(await pg.evaluate(() => window.__mock.base()["demandes/lea"].statut) !== "attente") err("Refuser : le 1er clic a suffi (pas de confirmation)");
  await pg.click('[data-refuser="lea"]');
  await pg.waitForFunction(() => window.__mock.base()["demandes/lea"].statut === "refusee", null, {timeout:5000}).catch(() => err("Refuser : demande non refusée"));
  /* promo d'un joueur */
  await pg.selectOption('[data-promo="mia"]', "BIC3");
  await pg.waitForFunction(() => window.__mock.base()["identites/mia"].promo === "BIC3", null, {timeout:5000}).catch(() => err("promo non enregistrée"));

  /* Calendrier : remarque traitée, éval ajoutée (module v1), vacances par le calendrier */
  await pg.click('[data-onglet="calendrier"]'); await pg.waitForSelector(".adm-jours .j");
  await pg.click('[data-rem-ok="lucas"]');
  await pg.waitForFunction(() => !(window.__mock.base()["remarques_cal/lucas"].items || []).length, null, {timeout:5000}).catch(() => err("remarque non traitée"));
  const j1 = await pg.$$eval(".adm-mois:not(.second) .j", x => x[x.length - 3].dataset.jour);
  await pg.click(`.adm-mois:not(.second) [data-jour="${j1}"]`);
  await pg.selectOption("[data-module]", "maths-logique"); await pg.fill("[data-nom-eval]", "Contrôle logique");
  await pg.waitForSelector("[data-chapitres] input[type=checkbox]", {timeout:5000}).catch(() => err("chapitres du module non listés"));
  await capture(pg, `next-17-admin-calendrier-${app}`);
  await pg.click('[data-form="eval"] [type=submit]');
  await pg.waitForFunction(j => (window.__mock.base()["calendrier/principal"].evals || []).some(e => e.date === j && e.module === "maths-logique" && e.nom === "Contrôle logique"), j1, {timeout:5000}).catch(() => err("éval non enregistrée"));
  await pg.click('[data-calmode="vac"]');
  const jours = await pg.$$eval(".adm-mois:not(.second) .j", x => x.slice(-6).map(b => b.dataset.jour));
  await pg.click(`[data-jour="${jours[0]}"]`); await pg.click(`[data-jour="${jours[3]}"]`);
  await pg.fill("[data-nom-vac]", "Vacances test"); await pg.click('[data-form="vac"] [type=submit]');
  await pg.waitForFunction(([a, b]) => (window.__mock.base()["calendrier/principal"].vacances || []).some(v => v.debut === a && v.fin === b), [jours[0], jours[3]], {timeout:5000}).catch(() => err("vacances non enregistrées"));

  /* Modules : état en lecture seule, masquer PHP → disparaît pour la classe, reste visible (étiqueté) pour toi */
  await pg.click('[data-onglet="modules"]'); await pg.waitForSelector('[data-mod="electronique"]');
  if(!/relu · Elo depuis/.test(await pg.textContent('[data-mod="electronique"]'))) err("Modules : état « relu » d'Électronique absent");
  if(!/relu · Elo depuis/.test(await pg.textContent('[data-mod="php"]'))) err("Modules : état « relu » de PHP absent");
  if(!/pas encore relu/.test(await pg.textContent('[data-mod="maths-analyse"]'))) err("Modules : état « pas encore relu » d'Analyse absent");
  await pg.click('[data-masque="php"]');
  await pg.waitForFunction(() => ((window.__mock.base()["config/next"] || {}).masques || []).includes("php"), null, {timeout:5000}).catch(() => err("masquer : config/next non écrit"));
  await capture(pg, `next-18-admin-modules-${app}`);

  /* Annonces : publier → fil + champs v1 (popup) */
  await pg.click('[data-onglet="annonces"]'); await pg.waitForSelector("[data-texte]");
  await pg.fill("[data-texte]", "Partiels : le hub v2 arrive bientôt");
  await pg.click('[data-form="annonce"] [type=submit]');
  await pg.waitForFunction(() => { const a = window.__mock.base()["config/annonce"]; return a.fil && a.fil.length === 2 && a.texte === "Partiels : le hub v2 arrive bientôt" && a.active; }, null, {timeout:5000}).catch(() => err("annonce non publiée dans le fil"));
  if(!(await pg.$(".statut .bulle.non-lue"))) err("annonces : la nouvelle annonce n'est pas marquée non lue");

  /* Signalements : envoyer à Claude (copie), accepter (item faux), rejeter (sans raison) */
  await pg.click('[data-onglet="signalements"]'); await pg.waitForSelector(".adm-signal");
  await pg.evaluate(() => { window.__copie = ""; navigator.clipboard.writeText = async t => { window.__copie = t; }; });
  await pg.click('.adm-signal [data-claude][data-q="e4-001"]');
  if(!/e4-001[\s\S]*site\/next\/banques/.test(await pg.evaluate(() => window.__copie))) err("Envoyer à Claude : rapport incomplet");
  await capture(pg, `next-19-admin-signalements-${app}`);
  await pg.click('[data-accepter][data-q="e4-001"]'); await pg.click('[data-accepter][data-q="e4-001"]');
  await pg.waitForFunction(() => { const b = window.__mock.base(); return (b["config/corrections"] || {}).items && b["config/corrections"].items["e4-001"] && b["decisions/lucas"].signalements["e4-001"].statut === "faux"; }, null, {timeout:5000}).catch(() => err("Accepter : correction non enregistrée"));
  await pg.click('[data-rejeter][data-q="e4-002"]'); await pg.click('[data-rejeter][data-q="e4-002"]');
  await pg.waitForFunction(() => { const b = window.__mock.base(); return b["decisions/lucas"].signalements["e4-002"] && b["decisions/lucas"].signalements["e4-002"].statut === "rejete" && !(b["signalements/lucas"].items || []).length; }, null, {timeout:5000}).catch(() => err("Rejeter : décision non enregistrée"));

  /* PHP masqué : l'admin le voit étiqueté ; la classe (hub sans droits admin) ne le verrait pas */
  await pg.goto(URL0 + "next/index.html?mock=adam#modules"); await hubPret(pg);
  if(!(await pg.$('.carte-module.masque[data-m="php"] .etiquette-masque'))) err("module masqué : pas d'étiquette pour l'admin");
  const ap = await pg.evaluate(() => JSON.stringify([window.__mock.base()["classement/adam"] || null, window.__mock.base()["joueurs/adam"]]));
  if(ap !== avant) err("le panneau a écrit le résumé de classement ou la fiche joueur d'Adam");
  if(await pg.evaluate(() => !!window.moteur)) err("xp.js chargé par le panneau");
}
/* règles : un membre non admin ne lit ni n'écrit rien de ce que touche le panneau */
async function testAdminRefuse(pg, err){
  await pg.goto(URL0 + "index.html?mock=mia"); await pg.waitForFunction(() => window.claude, null, {timeout:8000});
  const r = await pg.evaluate(async () => {
    const db = await window.claude.use("db"), refus = p => p.then(() => "ok", e => e.code || "refus");
    return {next: await refus(db.doc("config/next").set({masques:[]})), sig: await refus(db.collection("signalements").get()),
      dem: await refus(db.collection("demandes").get()), corr: await refus(db.doc("config/corrections").set({items:{}})),
      cal: await refus(db.doc("calendrier/principal").set({evals:[], vacances:[]})), ann: await refus(db.doc("config/annonce").set({texte:"x"}))};
  });
  for(const [k, v] of Object.entries(r)) if(v === "ok") err(`non-admin : écriture / lecture « ${k} » acceptée`);
  await pg.goto(URL0 + "next/index.html?mock=mia#admin");
  await pg.waitForURL(u => !/\/next\//.test(u.pathname), {timeout:8000}).catch(() => err("non-admin : #admin pas renvoyé hors de la v2"));
}

/* pièces partagées v2 (claude/REFONTE.md, sous-tâche 6) : lecteur sur le simulateur
   (réponse juste, partielle, erreur typique, indice, passage abandonné, écriture du journal),
   Pas à pas, carte des notions, recherche, zone Contrôles (cachée si vide, DST), champs rep, texte riche */
const demoPrete = pg => pg.waitForFunction(() => document.documentElement.dataset.demo === "pret", null, {timeout:15000});
/* module PHP v2 (data-page="module") : sommaire, lecture, QCM chronométré, exo de code (vrai PHP), journal de session */
async function testModulePHP(pg, app, err){
  await pg.waitForFunction(() => document.documentElement.dataset.php === "pret", null, {timeout:20000}).catch(() => err("module PHP : pas chargé"));
  if(!(await pg.$("body .statut"))) err("module PHP : barre de statut absente");
  const e0 = await pg.evaluate(() => window.NEXT_PHP.etat());
  if(e0.notions < 60 || e0.qcm < 300 || e0.exos < 60) err(`module PHP : banque incomplète ${JSON.stringify(e0)}`);
  if((await pg.$$(".som .notions button")).length !== e0.notions) err("sommaire : notions manquantes");
  await capture(pg, `next-3-php-sommaire-${app}`);
  if(app !== "ordi") return;
  await pg.hover('.notions [data-n="4.6"]'); await pg.waitForSelector("#schema .noeud.centre", {timeout:3000}).catch(() => err("sommaire : schéma absent au survol"));
  await pg.evaluate(() => window.NEXT_PHP.aller("lire", {ch: 9}));
  if((await pg.$$(".papier section")).length !== 7) err("lecture : ch. 9 incomplet");
  await capture(pg, `next-3-php-lecture-${app}`);
  await pg.click(".papier [data-pap]");
  await pg.waitForSelector("dialog.pap-fen[open] .pap-titre", {timeout:3000}).catch(() => err("pas à pas : fenêtre absente"));
  if(await pg.$("dialog.pap-fen [data-pap=suiv]")){ await pg.keyboard.press("ArrowRight"); await pg.waitForTimeout(400); }
  if(!/écran 2 sur/.test(await pg.textContent(".pap-compte"))) err("pas à pas : la flèche droite ne passe pas à l'écran 2");
  await capture(pg, `next-3-php-pasapas-${app}`);
  await pg.keyboard.press("Escape");
  await pg.waitForSelector("dialog.pap-fen", {state:"detached", timeout:3000}).catch(() => err("pas à pas : Échap ne ferme pas la fenêtre"));
  await pg.evaluate(() => window.NEXT_PHP.lancerQcm({chaps: [4], n: 2}));
  await pg.waitForSelector(".qcm .carte", {timeout:3000});
  if(await pg.$(".choix button")) await pg.click('.choix button[data-k="0"]');
  else { const i = await pg.$("#champ input, #champ textarea"); if(i) await i.fill("x"); await pg.click("#valider-champ"); }
  await pg.waitForSelector(".multi-x, .verdict, #suivante", {timeout:4000}).catch(() => err("QCM : pas de correction après la réponse"));
  if(await pg.$("#valider-multi")) await pg.click("#valider-multi");
  await pg.waitForSelector("#suivante", {timeout:4000});
  await capture(pg, `next-3-php-qcm-${app}`);
  if((await pg.evaluate(() => window.NEXT_PHP.etat().session)) < 1) err("QCM : rien dans le journal de session");
  await pg.evaluate(() => window.NEXT_PHP.lancerExos(["php4-109"]));
  await pg.waitForSelector("#code", {timeout:3000});
  await pg.fill("#code", "<?php\nfor ($i = 0; $i < $size; $i++) {\n    echo $character;\n}\n");
  await pg.click("#valider");
  await pg.waitForSelector("#resultats .bravo", {timeout:90000}).catch(() => err("exo PHP : la bonne solution ne passe pas les tests"));
  await pg.waitForSelector("#bilanExo .bilan-exo", {timeout:3000}).catch(() => err("exo PHP : pas de bilan"));
  const ev = await pg.evaluate(() => window.NEXT_PHP.etat());
  if(!ev.exo || !ev.exo.finalFait || ev.session < 2) err(`exo PHP : réponse finale non notée ${JSON.stringify(ev)}`);
  await pg.click("#bloque"); await pg.waitForSelector(".plan li", {timeout:2000}).catch(() => err("exo PHP : guidage absent"));
  await capture(pg, `next-3-php-exo-${app}`);
  await pg.evaluate(() => window.NEXT_PHP.lancerExos(["php9-103"]));
  await pg.waitForSelector("#lecteurZone .lx", {timeout:5000}).catch(() => err("exo sans code : lecteur partagé absent"));
}

async function testPieces(pg, app, err){
  const CH = ["i", "t", "q", "ok", "s", "e", "h", "r", "mo"];
  await pg.goto(URL0 + "next/demo/index.html?mock=adam&reset#lecteur"); await demoPrete(pg);
  if(!(await pg.$('meta[name="robots"][content*="noindex"]'))) err("démo : noindex absent");
  if(await pg.evaluate(() => !!window.moteur)) err("démo : xp.js chargé");
  const ouvrir = async id => { await pg.click(".lx-tete [data-lx=choisir], .lx-actions [data-lx=choisir]"); await pg.click(`[data-ouvrir="${id}"]`); await pg.waitForSelector(`.lx[data-item="${id}"]`); await attendre(300); };
  /* réponse finale directe avec erreur typique (score partiel + message), puis étapes à la demande */
  await ouvrir("e4-101");
  if(await pg.$(".lx-etapes:not([hidden])")) err("lecteur : étapes affichées avant « Je bloque »");
  await pg.fill(".lx-reponse .rep-entree", "5"); await pg.click(".lx-reponse [data-lx=valider]");
  await pg.waitForSelector(".lx-reponse .retour.partiel", {timeout:4000}).catch(() => err("lecteur : erreur typique de la réponse finale non reconnue"));
  await pg.click("[data-lx=bloque]"); await pg.waitForSelector(".lx-etape[data-k='0']");
  await pg.click(".lx-etape[data-k='0'] [data-lx=indice]");
  if(!(await pg.$(".lx-etape[data-k='0'] .lx-indice"))) err("lecteur : indice non affiché");
  await pg.fill(".lx-etape[data-k='0'] .rep-entree", "5"); await pg.click(".lx-etape[data-k='0'] [data-lx=valider]");
  await pg.waitForSelector(".lx-etape[data-k='0'] .retour.juste", {timeout:4000}).catch(() => err("lecteur : réponse juste non reconnue"));
  await pg.waitForSelector(".lx-etape[data-k='1']");
  await pg.fill(".lx-etape[data-k='1'] .rep-entree", "250"); await pg.click(".lx-etape[data-k='1'] [data-lx=valider]");
  await pg.waitForSelector(".lx-etape[data-k='1'] .retour.partiel", {timeout:4000}).catch(() => err("lecteur : réponse partielle (erreur typique) non reconnue"));
  await capture(pg, `next-7-lecteur-${app}`);
  /* passage abandonné : bilan avec les étapes non tentées à 0, placement n/5 (module activé dans la démo) */
  await pg.click("[data-lx=abandon]"); await pg.waitForSelector(".lx-bilan:not([hidden])");
  const bil = await pg.textContent(".lx-bilan");
  if(!/sans répondre/.test(bil)) err("lecteur : bilan d'un passage abandonné");
  if(!/placement\s*1\/5/.test(bil)) err(`lecteur : « placement n/5 » absent du bilan (${bil.replace(/\s+/g, " ").slice(0, 80)})`);
  await capture(pg, `next-8-bilan-${app}`);
  /* journal : format exact, rien d'écrit tant que l'interrupteur est coupé */
  let L = (await pg.evaluate(() => window.NEXT_DEMO.etat().lignes)).slice().reverse();
  if(L.length !== 3) err(`journal : ${L.length} lignes au lieu de 3`);
  for(const l of L) if(Object.keys(l).some(k => !CH.includes(k)) || typeof l.i !== "string" || l.q !== "e4-101" || !l.r) err(`journal : ligne hors format ${JSON.stringify(l)}`);
  const [f, e0, e1] = L;
  if(!f || f.e !== "f" || f.s !== .25 || f.ok !== 0 || f.mo !== "libre") err(`journal : réponse finale ${JSON.stringify(f)}`);
  if(!e0 || e0.ok !== 1 || e0.h !== 1 || "e" in e0 || e0.mo !== "guide") err(`journal : étape 0 avec indice ${JSON.stringify(e0)}`);
  if(!e1 || e1.e !== 1 || e1.s !== .5 || e1.ok !== 0) err(`journal : étape 1 partielle ${JSON.stringify(e1)}`);
  const docs = () => pg.evaluate(() => Object.keys(window.__mock.base()).filter(k => /^data\/users\/adam\/j_.*_n/.test(k)));
  if((await docs()).length) err("journal : écrit alors que l'interrupteur est coupé");
  /* question juste (choix) */
  await ouvrir("e4-002");
  await pg.click(".lx-etape .choix:has-text('un fil')");
  await pg.waitForSelector(".lx-bilan:not([hidden])", {timeout:4000}).catch(() => err("lecteur : bilan de question absent"));
  if(!(await pg.$(".lx-etape .retour.juste"))) err("lecteur : choix juste non reconnu");
  /* écriture réelle : interrupteur, puis envoi (simulateur) */
  await pg.click("[data-ecrire]");
  await ouvrir("e4-003");
  await pg.fill(".lx-reponse .rep-entree", "3"); await pg.click(".lx-reponse [data-lx=valider]");
  await pg.waitForSelector(".lx-reponse .retour.partiel", {timeout:4000}).catch(() => err("lecteur : erreur d'unité non reconnue"));
  await pg.fill(".lx-reponse .rep-entree", "0,003"); await pg.click(".lx-reponse [data-lx=valider]");
  await pg.waitForSelector(".lx-bilan:not([hidden])", {timeout:4000}).catch(() => err("lecteur : bilan après la 2e réponse"));
  await pg.evaluate(() => window.NEXT_DEMO.journal().toutEnvoyer()); await attendre(400);
  const d = await docs();
  if(d.length !== 1) err(`journal : ${d.length} document(s) v2 écrit(s) au lieu de 1`);
  else {
    const doc = await pg.evaluate(k => window.__mock.base()[k], d[0]), dev = await pg.evaluate(() => window.NEXT_DEMO.etat().appareil);
    if(doc.appareil !== dev || !/^n/.test(dev) || doc.v !== 1 || Object.keys(doc).sort().join() !== "appareil,ev,v") err(`journal : document ${JSON.stringify(Object.keys(doc))} (${doc.appareil})`);
    if(!d[0].endsWith("_" + dev)) err("journal : identifiant d'appareil v2 absent du nom du document");
    const ev = doc.ev || [];
    if(ev.length !== 2 || ev.some(x => x.q !== "e4-003" || Object.keys(x).some(k => !CH.includes(k)))) err(`journal : événements écrits ${JSON.stringify(ev)}`);
    if(ev[0] && ev[0].s !== .75) err("journal : score de l'erreur typique (s) absent");
  }
  if(app === "ordi"){
    /* Pas à pas (mini-exercice → journal {q, ok, s}), carte, recherche, contrôles, champs, texte riche */
    await pg.click("[data-onglet=follow]"); await pg.waitForSelector(".pap");
    const n = await pg.$$eval(".pap-points i", x => x.length);
    for(let k = 1; k < n; k++){ await pg.click("[data-pap=suiv]"); await attendre(120); }
    if(!(await pg.$(".pap-q .rep"))) err("Pas à pas : mini-exercice absent au dernier écran");
    await capture(pg, `next-9-pas-a-pas-${app}`);
    await pg.click("[data-onglet=carte]"); await pg.waitForSelector(".cn-n");
    await pg.click('.cn-n[data-n="3.3"]'); await attendre(300);
    if(!(await pg.$('.cn-n.prep[data-n="4.2"]'))) err("carte : « prépare » non surligné");
    if(!/Prépare/.test(await pg.textContent(".cn-panneau"))) err("carte : panneau absent");
    if(!(await pg.$(".cn-traits path"))) err("carte : traits absents");
    await capture(pg, `next-10-carte-${app}`);
    await pg.click("[data-onglet=recherche]"); await pg.fill(".recherche input", "Thévenin");
    await pg.waitForSelector('.rech-res [data-n="4.1"]', {timeout:4000}).catch(() => err("recherche : 4.1 non trouvée"));
    await pg.fill(".recherche input", "diviseur");
    await pg.waitForSelector('.rech-autres a[data-module="capteurs-analogiques"]', {timeout:8000}).catch(() => err("recherche : ligne « Aussi dans » absente"));
    await capture(pg, `next-11-recherche-${app}`);
    await pg.click("[data-onglet=controles]"); await pg.waitForSelector(".ctl");
    if(await pg.$eval(".zone-ctl-vide", z => !z.hidden || z.innerHTML.trim() !== "")) err("Contrôles : zone vide non cachée");
    await pg.click("[data-lancer=dst]"); await pg.waitForSelector(".lx-chrono b");
    if(await pg.$("[data-lx=bloque], [data-lx=indice], [data-lx=cours]")) err("DST : aide disponible");
    await capture(pg, `next-12-dst-${app}`);
    await pg.click("[data-onglet=champs]"); await pg.waitForSelector(".demo-champ .rep-nombre");
    const nb = await pg.$('.demo-champ:has(.rep-nombre)');
    await (await nb.$("input")).fill("3"); await (await nb.$("[data-v]")).click(); await attendre(400);
    if(!/0\.75/.test(await (await nb.$(".demo-res")).textContent())) err("champs : erreur typique (score 0,75) non reconnue");
    const fr = await pg.$('.demo-champ:has(.rep-fragments)');
    for(const x of ["scanf", "%d", "printf"]){ await (await fr.$(`.frag[data-f="${x}"]`)).click(); }
    await (await fr.$("[data-v]")).click(); await attendre(300);
    if(!/0\.667/.test(await (await fr.$(".demo-res")).textContent())) err("champs : crédit partiel des fragments");
    /* php au format du prof (14 déc.) : variables d'entrée injectées sur la ligne de <?php, sortie brute, test caché, étape « depuis: final » */
    for(const m of await pg.evaluate(async () => {
      const P = window.BIC2_PIECES, ko = []; await P.rep.charger("php"); const C = P.rep.code;
      if(C.declarations({size: 4, character: "a", x: 1.5, ok: true, t: [1, 2], s: "l'a\\"}) !== "$size = 4; $character = 'a'; $x = 1.5; $ok = true; $t = [1, 2]; $s = 'l\\'a\\\\';") ko.push("déclarations : " + C.declarations({s: "l'a\\"}));
      if(C.injecter("<?php\necho 1;", "$a = 1;") !== "<?php $a = 1;\necho 1;") ko.push("injection hors de la ligne de <?php");
      if(C.injecter("<?php\ndeclare(strict_types=1);\necho 1;", "$a = 1;") !== "<?php\ndeclare(strict_types=1); $a = 1;\necho 1;") ko.push("injection avant declare(strict_types)");
      if(!C.memeSortieBrute("ab  \n  c\n\n", "ab\n  c") || C.memeSortieBrute(" c", "c")) ko.push("sortie brute : espaces de début / fin");
      const rep = {type: "php", vars: ["size", "character"], tests: [{v: {size: 3, character: "x"}, sortie: "xxx"}, {v: {size: -1, character: "x"}, sortie: "ERROR"}, {v: {size: 1, character: "*"}, sortie: "*", cache: true}]};
      if(!/<table class="code-es">/.test(C.tableauES(rep)) || /\*/.test(C.tableauES(rep).replace(/<p class="petit">[\s\S]*$/, ""))) ko.push("tableau Entrées / Sorties (test caché visible ?)");
      const et = P.rep.resoudre({type: "php", depuis: "final", tests: [1]}, {final: {rep}});
      if(et.tests.length !== 1 || et.tests[0].sortie !== "ERROR" || et.vars[0] !== "size") ko.push("étape depuis: final");
      const bon = "<?php\nif ($size < 0) { echo \"ERROR\"; } else { echo str_repeat($character, $size); }";
      const r1 = await P.rep.types.php.verifier(rep, bon), r2 = await P.rep.types.php.verifier(rep, "<?php\necho str_repeat($character, max($size, 0));");
      if(r1.score !== 1) ko.push(`exécution : bon programme à ${r1.score} (${r1.msg})`);
      if(Math.abs(r2.score - 2 / 3) > .01) ko.push(`exécution : crédit partiel ${r2.score} au lieu de 2/3 (${r2.msg})`);
      return ko;
    })) err("champs php (vars) : " + m);
    await capture(pg, `next-13-champs-${app}`);
    await pg.click("[data-onglet=texte]"); await pg.waitForSelector(".notion");
    if(!(await pg.$(".encadre.retenir")) || !(await pg.$(".encadre.bloque")) || !(await pg.$(".bloc-code .c-mot")) || !(await pg.$(".katex"))) err("texte riche : encadrés, code coloré ou KaTeX absents");
    await pg.click('.notion[data-n="démo"] .lien-notion[data-notion="3.3"]'); await pg.waitForSelector(".demo-notion:not([hidden]) .notion", {timeout:3000}).catch(() => err("texte riche : lien {{3.3}} sans effet"));
    await capture(pg, `next-14-texte-${app}`);
  }
}

SCENARIOS.next = async app => {
  const pg = await page(app);
  const err = m => erreurs.push(`[${app}] next : ${m}`);
  /* Électronique « relu » depuis 30 jours (modules.json réécrit à la volée) : Elo, placement, courbe */
  await pg.route(/\/next\/banques\/modules\.json/, async r => { const res = await r.fetch(); const j = await res.json(); j.electronique.elo = jourIso(-30); r.fulfill({response:res, json:j}); });
  await pg.goto(URL0 + "next/index.html?mock=adam&reset"); await hubPret(pg);
  if(!(await pg.$('meta[name="robots"][content*="noindex"]'))) err("balise noindex absente");
  if(await pg.evaluate(() => !!window.moteur)) err("xp.js chargé (publierait le classement)");
  await seedHub(pg);

  /* ----- accueil : pas de barre de statut, titre-bouton, éval la plus proche + flamme ----- */
  await pg.goto(URL0 + "next/index.html?mock=adam"); await hubPret(pg);
  await pg.waitForSelector(".accueil .titre-bic2");
  if(await pg.$(".statut")) err("barre de statut sur l'accueil");
  const haut = await pg.textContent(".accueil .acc-haut").catch(() => "");
  if(!/DS Électronique dans 3 jours/.test(haut)) err(`accueil : éval la plus proche absente (${haut})`);
  if(!(await pg.$(".accueil .acc-haut .flamme"))) err("accueil : flamme de série absente");
  if(!/fait par Adam/.test(await pg.textContent(".accueil .signature"))) err("accueil : signature absente");
  await attendre(500); await capture(pg, `next-1-accueil-${app}`);
  /* clic → onde + son + transition vers Modules */
  await pg.click(".accueil .titre-bic2");
  await pg.waitForFunction(() => location.hash === "#modules" && !document.getElementById("hub").hidden, null, {timeout:5000});
  await attendre(1300);
  if(await pg.$(".accueil")) err("transition : l'accueil n'est pas parti");

  /* ----- Modules : frise, cartes à habillage propre, Archives en ligne ----- */
  const nbPoints = await pg.$$eval(".frise .point:not(.auj)", x => x.length);
  if(nbPoints !== 4) err(`frise : ${nbPoints} évals au lieu de 4`);
  if(!(await pg.$(".frise .vacances")) && app === "ordi") err("frise : vacances absentes");
  const grandes = await pg.$$eval(".tuiles:not(.petites) .carte-module", x => x.map(c => c.dataset.m));
  const petites = await pg.$$eval(".tuiles.petites .carte-module", x => x.map(c => c.dataset.m));
  if(grandes.join() !== "electronique,maths-analyse") err(`« Éval bientôt » : ${grandes}`);
  if(petites.join() !== "php") err(`« Autres modules » : ${petites}`);
  const arch = await pg.$$eval(".archives a", x => x.map(a => a.textContent));
  if(!arch.includes("Programmation C") || !arch.includes("Développement durable") || arch.includes("PHP")) err(`Archives : ${arch}`);
  const chiffres = await pg.$$eval(".carte-module .st", x => x.map(e => e.textContent));
  if(!/Elo/.test(chiffres[0] || "")) err(`carte Électronique sans Elo (${chiffres[0]})`);
  if(!(await pg.$(".statut .elo"))) err("barre : Elo global absent");
  if(!(await pg.$(".statut .serie .flamme"))) err("barre : série absente");
  await capture(pg, `next-2-modules-${app}`);
  await pg.click('.frise .point[data-cible="maths-analyse"] > i');
  await pg.waitForSelector('.carte-module.vise[data-m="maths-analyse"]', {timeout:3000}).catch(() => err("frise : le clic ne vise pas la carte"));
  await pg.click('.carte-module[data-m="php"]');
  await testModulePHP(pg, app, err);

  /* ----- Classement : rang + Elo, podium 3D, course, courbe, menu des modules, bascule XP ----- */
  await pg.goto(URL0 + "next/index.html?mock=adam#classement"); await hubPret(pg);
  await pg.waitForSelector(".podium .marche", {timeout:8000});
  const nl = await pg.$$eval(".course li", x => x.length);
  if(nl < 5) err(`course : ${nl} joueurs classés`);
  if(!(await pg.$(".course li.moi"))) err("course : ta ligne manque");
  if(!(await pg.$(".moi-rang .rang"))) err("rang + Elo absents");
  if(!(await pg.$(".courbe-elo polyline"))) err("courbe d'Elo global absente");
  if(!(await pg.$(".joueurs .joueur"))) err("joueurs à droite absents");
  await attendre(900); await capture(pg, `next-4-classement-${app}`);
  await pg.click("[data-dd]"); await pg.click('[data-modc="electronique"]');
  if(!/Électronique/.test(await pg.textContent("[data-dd]"))) err("menu déroulant des modules");
  if(await pg.$(".courbe-elo")) err("courbe affichée hors Elo global");
  await pg.click('[data-mode="xp"]'); await pg.waitForSelector("[data-per]");
  await pg.click('[data-per="tout"]');
  if(!(await pg.$(".course li"))) err("classement XP vide");
  await attendre(600); await capture(pg, `next-5-classement-xp-${app}`);

  /* ----- Réglages : « Cacher l'Elo » masque partout sauf au classement ----- */
  await pg.click(".statut .moi"); await pg.waitForSelector(".reglages [data-cache]");
  await pg.click(".reglages [data-cache]");
  if(await pg.$(".statut .elo")) err("Cacher l'Elo : Elo encore dans la barre");
  await capture(pg, `next-6-reglages-${app}`);
  await pg.goto(URL0 + "next/index.html?mock=adam#modules"); await hubPret(pg); await pg.waitForSelector(".carte-module");
  if(/Elo/.test(await pg.textContent('.carte-module[data-m="electronique"] .st'))) err("Cacher l'Elo : Elo encore sur la carte");
  await pg.goto(URL0 + "next/index.html?mock=adam#classement"); await hubPret(pg); await pg.waitForSelector(".podium .marche", {timeout:8000});
  if(!(await pg.$(".note-cache"))) err("Cacher l'Elo : note du classement absente");
  if(!(await pg.$(".moi-rang .rang"))) err("Cacher l'Elo : Elo plus visible au classement");

  /* ----- moteur v2 : règles fixes, puis rejeu d'un vrai journal (sans réécriture de modules.json) ----- */
  if(app === "ordi"){
    for(const m of await pg.evaluate(testMoteurV2)) erreurs.push(`[${app}] next moteur : ${m}`);
    const p2 = await page(app);
    await p2.goto(URL0 + "next/index.html?mock=adam&reset"); await hubPret(p2);
    await p2.evaluate(async () => {
      const {db} = await window.NEXT.pret, t = Date.now() - 864e5;
      await db.doc("data/users/adam/j_test_x1").set({appareil:"x1", v:1, ev:[
        {i:"a1", t, q:"dd-1-qcm-01", ok:1}, {i:"a2", t:t+1, q:"e4-001", ok:1}, {i:"a3", t:t+2, q:"inconnu", ok:1},
        {i:"a4", t:t+3, q:"elec-4-thevenin-norton-ctl-3", ok:1}]});
    });
    await p2.goto(URL0 + "next/index.html?mock=adam#modules"); await hubPret(p2);
    const r = await p2.evaluate(() => window.NEXT_HUB.etat()), mo = r.modules || {};
    if(r.evenements !== 4) err(`moteur : ${r.evenements} événements lus au lieu de 4`);
    if(!mo["dev-durable"] || mo["dev-durable"].xp !== 5) err(`moteur : XP DD ${JSON.stringify(mo["dev-durable"])} au lieu de 5`);
    if(!mo.electronique || mo.electronique.xp !== 7 || mo.electronique.elo !== null) err(`moteur : électronique ${JSON.stringify(mo.electronique)} au lieu de 7 XP sans Elo`);
    if(await p2.$(".statut .elo")) err("Elo global affiché alors qu'aucun module n'est placé");
    await p2.context().close();
    /* moins de mouvement : pas de sillage WebGL, passage direct au hub */
    const ctx = await browser.newContext(Object.assign({reducedMotion:"reduce"}, ECRANS.ordi)); await ctx.addInitScript(MOCK);
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    const p3 = await ctx.newPage(); p3.on("pageerror", e => err("mouvement réduit : " + e.message));
    await p3.goto(URL0 + "next/index.html?mock=adam&reset"); await hubPret(p3); await p3.waitForSelector(".accueil .titre-bic2"); await attendre(300);
    if(await p3.$(".accueil canvas.liq")) err("mouvement réduit : sillage liquide monté");
    await p3.click(".accueil .titre-bic2"); await p3.waitForFunction(() => location.hash === "#modules" && !document.getElementById("hub").hidden, null, {timeout:3000});
    if(await p3.$(".accueil")) err("mouvement réduit : voile de transition");
    await p3.goto(URL0 + "next/demo/index.html?mock=adam#lecteur"); await demoPrete(p3); await p3.waitForSelector(".lx .choix, .lx .rep-entree");
    await p3.click(".lx-tete [data-lx=choisir]"); await p3.click('[data-ouvrir="e4-002"]'); await p3.click(".lx-etape .choix:has-text('un fil')");
    await p3.waitForSelector(".lx-bilan:not([hidden])");
    if(await p3.$eval(".lx-bilan", b => b.classList.contains("entre") || getComputedStyle(b).animationName !== "none")) err("mouvement réduit : bilan animé");
    await ctx.close();
  }
  /* ----- pièces partagées (sous-tâche 6) : page de démo admin, Électronique ch. 4 + couche de démo en mémoire ----- */
  await testPieces(pg, app, err);
  /* ----- panneau admin (sous-tâche 7) ----- */
  await testAdmin(pg, app, err);
  if(app === "ordi"){
    const ctx = await browser.newContext(Object.assign({reducedMotion:"reduce"}, ECRANS.ordi)); await ctx.addInitScript(MOCK);
    await ctx.route(/fonts\.(googleapis|gstatic)\.com/, r => r.abort());
    const p4 = await ctx.newPage(); p4.on("pageerror", e => err("mouvement réduit (admin) : " + e.message));
    await p4.goto(URL0 + "next/index.html?mock=adam#modules"); await hubPret(p4);
    await p4.evaluate(async () => { const {db} = await window.NEXT.pret; await db.doc("config/annonce").set({texte:"x", active:true, maj:Date.now()}); localStorage.removeItem("bic2.next.annonceLue"); });
    await p4.reload(); await hubPret(p4);
    if(await p4.$(".statut .bulle.clignote")) err("mouvement réduit : la bulle clignote");
    if(!(await p4.$(".statut .bulle.non-lue"))) err("mouvement réduit : point « non lue » absent");
    await p4.goto(URL0 + "next/index.html?mock=adam#admin"); await p4.waitForSelector(".adm-onglets");
    if(await p4.$eval(".adm-vue", v => getComputedStyle(v).animationName !== "none")) err("mouvement réduit : panneau animé");
    await ctx.close();
  }

  /* un membre qui n'est pas admin est renvoyé vers l'ancien site (hub et page de module) */
  await pg.goto(URL0 + "next/index.html?mock=mia");
  await pg.waitForURL(u => !/\/next\//.test(u.pathname), {timeout:8000});
  if(!/\/index\.html$/.test(new URL(pg.url()).pathname)) err(`membre non admin pas renvoyé vers l'ancien site (${pg.url()})`);
  await pg.goto(URL0 + "next/modules/php/index.html?mock=mia");
  await pg.waitForURL(u => !/\/next\//.test(u.pathname), {timeout:8000});
  if(new URL(pg.url()).pathname !== "/index.html") err(`page de module : non admin mal renvoyé (${pg.url()})`);
  await testAdminRefuse(pg, err);
  return pg;
};

const choisis = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SCENARIOS);
for(const s of choisis) for(const app of ["ordi", "tel"]){
  try{ const pg = await SCENARIOS[s](app); await pg.context().close(); console.log("✓", s, app); }
  catch(e){ console.log("✗", s, app, e.message.split("\n")[0], (e.stack.match(/captures\.mjs:\d+/g) || []).join(" ")); erreurs.push(`[${app}] ${s} : ${e.message.split("\n")[0]}`); }
}
await browser.close(); serveur.close();
if(erreurs.length){ console.log("\nErreurs :\n" + [...new Set(erreurs)].join("\n")); process.exitCode = 1; }

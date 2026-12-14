/* =====================================================================
   BIC2.exe v2 — next/demo/demo.js : démonstration ADMIN des pièces partagées
   claude/REFONTE.md, sous-tâche 6 · décisions d'Adam du 11 déc. :
   - couche de démo EN MÉMOIRE sur Électronique ch. 4 (Thévenin-Norton) : quelques réponses
     finales, erreurs typiques, poids d'étapes, « À quoi ça sert », un contrôle de démo, et le
     module traité comme activé pour l'Elo (aujourd'hui). La banque n'est PAS modifiée.
   - Journal : rien n'est écrit par défaut ; le panneau montre les lignes au format exact.
     L'interrupteur « Écrire dans mon journal » envoie pour de vrai (P.journal).
   Rien d'autre n'est écrit (ni classement, ni fiche joueur).
   ===================================================================== */
(() => {
"use strict";
const P = window.BIC2_PIECES, M = window.NEXT_MOTEUR, {esc, md, maths, ic} = P;
const MOD = "electronique", CH = "elec-4-thevenin-norton";
const NOMS = {electronique: "Électronique", "langage-c": "Langage C", "maths-analyse": "Maths analyse", php: "PHP", "capteurs-analogiques": "Capteurs analogiques", "maths-logique": "Maths logique"};
const nomModule = id => NOMS[id] || id;
const lire = u => fetch(u, {cache: "no-cache"}).then(r => r.ok ? r.json() : null).catch(() => null);
const D = {onglet: (location.hash || "#lecteur").slice(1), lignes: [], ecrire: false};

/* ---------- couche de démo (en mémoire seulement) ---------- */
function coucheDemo(ch){
  const it = id => ch.items.find(x => x.id === id), n = id => ch.notions.find(x => x.id === id);
  const t = it("e4-101");
  if(t){
    t.variantes.liste[0].UR = "3,3333 V";
    t.final = {question: "Tension $U_R$ aux bornes de $R$ (en V) ?", rep: {type: "nombre", attendu: "[[UR]]", unite: "V"},
      erreurs: [{si: "[[ETH]]", score: .25, msg: "C'est $E_{th}$ : il reste le diviseur de tension entre $R_{th}$ et $R$."}]};
    t.etapes[0].poids = 2; t.etapes[1].poids = 2; t.etapes[2].poids = 3;
    t.etapes[0].erreurs = [{si: "[[E]]", score: .25, msg: "C'est la tension de la source. À vide, $R_1$ et $R_2$ forment un diviseur de tension."}];
    t.etapes[1].erreurs = [{si: "[[RP]]", score: .5, msg: "Il manque $R_3$ : depuis B, on la traverse avant le bloc $R_1 \\parallel R_2$."}];
    t.etapes[2].erreurs = [{si: "[[ETH]]", score: .25, msg: "C'est $E_{th}$ : il reste le diviseur de tension entre $R_{th}$ et $R$."}];
    t.etapes[0].suite = "Garde $E_{th}$ : il sert à la dernière étape. Il te faut maintenant $R_{th}$.";
  }
  const no = it("e4-102");
  if(no){
    no.variantes.liste[0].UBM = "5 V";
    no.final = {question: "Tension $U_{BM}$ (en V) ?", rep: {type: "nombre", attendu: "[[UBM]]", unite: "V"}};
    no.etapes[0].erreurs = [{si: "[[E]]", score: .25, msg: "C'est le courant de la source : en court-circuit, $R_2$ et $R_3$ se le partagent (diviseur de courant)."}];
  }
  const u = it("e4-003");
  if(u) u.etapes[0].erreurs = [{si: 3, score: .75, msg: "Ton calcul est bon, vérifie l'unité : la réponse est en A (3 mA = 0,003 A)."}];
  const s1 = n("4.1"); if(s1) s1.sert = "Remplacer tout un circuit par **une source et une résistance** : c'est ce qui rend les exos de TD faisables en trois lignes.";
  const s2 = n("4.2"); if(s2) s2.sert = "C'est la méthode à dérouler dans **chaque** exo de Thévenin : deux valeurs, deux calculs indépendants.";
  return [{id: "demo-ctl", titre: "DS démo · Thévenin-Norton", source: "Démo : assemblage pour tester la zone, pas un vrai sujet du prof.", consignes: "Durée : 15 minutes. Calculatrice autorisée.",
    programme: [`${CH}-b-01`, "ch4"], sujet: {duree: 15, items: ["e4-101", "e4-003", "e4-007"]}, items: ["e4-101", "e4-102", "e4-003", "e4-005"]}];
}

/* ---------- chargement ---------- */
async function charger(){
  const {db, user} = await window.NEXT.pret;
  D.db = db; D.uid = await user.id();
  const mj = await lire("../banques/modules.json") || {};
  const def = mj[MOD] || {chapitres: []};
  D.chapitres = (await Promise.all((def.chapitres || []).map(c => lire(`../banques/${MOD}/${c}.json`)))).filter(Boolean);
  D.ch = D.chapitres.find(c => c.id === CH);
  D.controles = coucheDemo(D.ch);
  D.evs = await M.lireJournal(db, D.uid).catch(() => []);
  const mjDemo = JSON.parse(JSON.stringify(mj)); mjDemo[MOD].elo = M.jourDe(Date.now());        // activé aujourd'hui (démo)
  D.cat = M.construireCatalogue(mjDemo, {[MOD]: D.chapitres}, []);
  D.ext = await P.extensions(def.sources || []);
  D.mj = mj;
  D.J = P.journal.creer({db, uid: D.uid, ecrire: false, surLigne: (ev, info) => { D.lignes.unshift({ev, ecrit: info.ecrit, doc: info.doc}); peindreJournal(); }});
}
const autres = async () => Promise.all(Object.entries(D.mj).filter(([id]) => id !== MOD).map(async ([id, def]) =>
  ({module: id, nom: nomModule(id), chapitres: (await Promise.all((def.chapitres || []).map(c => lire(`../banques/${id}/${c}.json`)))).filter(Boolean)})));

/* ---------- squelette ---------- */
const ONGLETS = [["lecteur", "Lecteur"], ["follow", "Follow along"], ["carte", "Carte des notions"], ["recherche", "Recherche"], ["controles", "Contrôles"], ["champs", "Champs rep"], ["texte", "Texte riche"]];
function squelette(){
  document.getElementById("demo").innerHTML = `<header class="demo-tete"><a class="logo" href="../index.html#modules">BIC2<span>.exe</span></a><span class="petit">Démo des pièces partagées</span></header>
    <main class="page">
      <div class="demo-bandeau"><b>Démo</b><span>Électronique, ch. 4 · couche de démo en mémoire (réponses finales, erreurs typiques, module activé pour l'Elo). La banque n'est pas modifiée.</span></div>
      <nav class="demo-onglets" role="tablist">${ONGLETS.map(([k, l]) => `<button type="button" role="tab" data-onglet="${k}" aria-selected="${k === D.onglet}">${l}</button>`).join("")}</nav>
      <div class="demo-grille"><section id="scene"></section>
        <aside class="demo-journal"><h3>Journal</h3>
          <button type="button" class="reg-ligne" data-ecrire aria-pressed="false"><span>Écrire dans mon journal<small class="petit" style="display:block">Sinon, les lignes sont seulement affichées ici.</small></span><span class="interrupteur" aria-hidden="true"></span></button>
          <p class="petit" data-appareil>Appareil v2 : <code>${esc(D.J.appareil)}</code></p><ol></ol></aside></div>
    </main>`;
  peindreJournal();
}
function peindreJournal(){
  const ol = document.querySelector(".demo-journal ol"); if(!ol) return;
  ol.innerHTML = D.lignes.length ? D.lignes.slice(0, 60).map(x => `<li class="${x.ecrit ? "ecrit" : ""}" title="${esc(x.ecrit ? "écrit dans " + x.doc : "non écrit (démo)")}">${esc(JSON.stringify(x.ev))}</li>`).join("") : `<li class="vide">Aucune réponse pour l'instant.</li>`;
  const b = document.querySelector("[data-ecrire]"); if(b){ b.setAttribute("aria-pressed", D.ecrire); b.querySelector(".interrupteur").classList.toggle("on", D.ecrire); }
}

/* ---------- scènes ---------- */
let lecteur = null;
function scene(){
  const el = document.getElementById("scene"); if(lecteur){ lecteur.detruire(); lecteur = null; }
  el.className = ""; el.innerHTML = ""; el.hidden = false;
  document.querySelectorAll("[data-onglet]").forEach(b => b.setAttribute("aria-selected", b.dataset.onglet === D.onglet));
  ({lecteur: sLecteur, follow: sFollow, carte: sCarte, recherche: sRecherche, controles: sControles, champs: sChamps, texte: sTexte}[D.onglet] || sLecteur)(el);
}
const optsLecteur = extra => Object.assign({module: MOD, nomModule, chapitres: [D.ch], catalogue: D.cat, evs: () => D.evs, journal: D.J, ext: D.ext}, extra);
function sLecteur(el, items, opts = {}){
  el.innerHTML = `<div class="demo-lien-mode"><span class="petit">Série sur tout le ch. 4 (ordre : neufs → à reprendre → réussis, niveau croissant).</span></div><div class="zone-lecteur"></div>`;
  lecteur = P.lecteur.monter(el.querySelector(".zone-lecteur"), optsLecteur(Object.assign({items: items || D.ch.items.map(x => x.id)}, opts)));
  window.NEXT_DEMO.lecteur = lecteur;
}
function sFollow(el, id){
  const n = D.ch.notions.find(x => x.id === (id || "4.2"));
  el.innerHTML = `<div class="demo-lien-mode">${D.ch.notions.map(x => `<button type="button" class="btn ${x === n ? "btn-contour" : "btn-discret"}" data-follow="${esc(x.id)}">${esc(x.id)}</button>`).join("")}</div><div class="zone-pap"></div>`;
  P.followAlong.monter(el.querySelector(".zone-pap"), {notion: n, module: MOD, nomModule, journal: D.J, surFin: () => { D.onglet = "texte"; scene(); }});
}
function sCarte(el){
  P.carte.monter(el, {chapitres: D.chapitres.filter(c => c.ordre <= 5), module: MOD, nomModule, actuelle: "4.2", surAction: (a, id) => {
    if(a === "comprendre"){ D.onglet = "follow"; scene(); sFollow(document.getElementById("scene"), id); }
    else if(a === "lire"){ D.onglet = "texte"; scene(); }
    else { const ids = []; for(const c of D.chapitres) for(const it of c.items || []) if(!it.retire && (it.notion === id || (it.etapes || []).some(e => (e.notions || []).includes(id)))) ids.push(it.id);
      D.onglet = "lecteur"; document.querySelectorAll("[data-onglet]").forEach(b => b.setAttribute("aria-selected", b.dataset.onglet === "lecteur"));
      const sc = document.getElementById("scene"); const ch = D.chapitres.filter(c => (c.items || []).some(it => ids.includes(it.id)));
      sc.innerHTML = `<div class="zone-lecteur"></div>`; lecteur = P.lecteur.monter(sc.querySelector(".zone-lecteur"), optsLecteur({chapitres: ch, items: ids})); }
  }});
}
function sRecherche(el){
  el.innerHTML = `<div class="zone-rech"></div><p class="petit" style="margin-top:24px">Essaie « Thévenin », « Norton » ou « diviseur » (aussi présent dans d'autres modules). La ligne « Aussi dans » cherche dans les autres modules (chargés au premier caractère tapé).</p>`;
  P.recherche.monter(el.querySelector(".zone-rech"), {chapitres: D.chapitres, module: MOD, nomModule, autres,
    surNotion: id => panneau([id]), surExos: ids => { D.onglet = "lecteur"; const sc = document.getElementById("scene"); scene(); if(lecteur) lecteur.detruire();
      const ch = D.chapitres.filter(c => (c.items || []).some(it => ids.includes(it.id))); sc.innerHTML = `<div class="zone-lecteur"></div>`;
      lecteur = P.lecteur.monter(sc.querySelector(".zone-lecteur"), optsLecteur({chapitres: ch, items: ids})); },
    surModule: (m, q) => alerteDemo(`Ouvrirait ${nomModule(m)} sur « ${q} » (module pas encore en v2).`)});
}
function sControles(el){
  el.innerHTML = `<h2 class="titre-section">Contrôles</h2><div class="zone-ctl"></div><h2 class="titre-section" style="margin-top:32px">Module sans contrôle</h2><div class="zone-vide"><p class="petit">(zone cachée : rien ne s'affiche ci-dessous)</p><div class="zone-ctl-vide"></div></div>`;
  P.controles.monter(el.querySelector(".zone-ctl-vide"), {controles: [], chapitres: [D.ch]});
  P.controles.monter(el.querySelector(".zone-ctl"), {controles: D.controles, chapitres: [D.ch], module: MOD, nomModule,
    surProgramme: ref => alerteDemo(`Programme : ${ref}`),
    surLancer: ({items, dst}) => { el.innerHTML = `<div class="zone-lecteur"></div>`;
      lecteur = P.lecteur.monter(el.querySelector(".zone-lecteur"), optsLecteur(dst ? {items, mode: "dst", dst, surQuitter: () => scene()} : {items})); window.NEXT_DEMO.lecteur = lecteur; }});
}
function sTexte(el){
  el.innerHTML = D.ch.notions.map(n => P.notions.fiche(n, {module: MOD, nomModule})).join("")
    + P.notions.fiche({id: "démo", titre: "Encadrés, code, tableau et liens", corps: [
      "Lien vers une notion du module : {{3.3}}, avec texte : {{3.2|le pont diviseur}}, vers un chapitre : {{ch3}}, vers un autre module : {{capteurs-analogiques:2.1|une notion de Capteurs}}.",
      "", "> **À retenir** : $R_{th}$ se calcule **sources éteintes**.", "", "> **Piège** : ne pas oublier de débrancher la charge.", "", "> **Astuce** : deux mesures suffisent (voltmètre, ohmmètre).", "",
      "| Source éteinte | Devient |", "|---|---|", "| tension | un fil |", "| courant | un circuit ouvert |", "",
      "```c\n#include <stdio.h>\nint main(void) {\n    double eth = 10 * 500 / 1000.0; // diviseur\n    printf(\"%.2f V\\n\", eth);\n    return 0;\n}\n```",
      "", "$$E_{th} = E\\,\\frac{R_2}{R_1+R_2}$$"].join("\n")}, {module: MOD, nomModule});
  maths(el); P.monterLabos(el);
}
/* un exemple de chaque type de réponse (cœur + extensions) */
const CHAMPS = [
  ["choix (un seul)", {type: "choix", bon: "un fil", pieges: [{t: "un circuit ouvert", pourquoi: "C'est une source de courant éteinte qui devient un circuit ouvert."}, {t: "une résistance de 1 Ω"}]}, "Une source de tension éteinte devient…"],
  ["choix multi (prorata)", {type: "choix", multi: true, bon: ["$R_{th} = R_N$", "$E_{th} = R_N I_N$"], pieges: [{t: "$I_N = E_{th} R_{th}$"}]}, "Coche les relations justes."],
  ["choix · pool (« Coche les vérités »)", {type: "choix", pool: {tirer: 4, vrais: [{t: "Le modèle de Thévenin a deux grandeurs."}, {t: "$E_{th}$ se calcule à vide."}], faux: [{t: "On éteint aussi les sources liées."}, {t: "$R_{th}$ dépend de la charge."}]}}, "Coche les vérités."],
  ["fragments (part des trous justes)", {type: "fragments", fragments: ["printf", "scanf", "%d", "&x"], attendu: ["scanf", "%d", "&x"]}, "`[_](\"[_]\", [_]);` lit un entier dans x."],
  ["nombre + unité + erreur typique", {type: "nombre", attendu: .003, unite: "A"}, "$E_{th} = 12$ V, $R_{th} = 4$ kΩ, court-circuit : $I_N$ ? (tape 3 sans changer l'unité)", [{si: 3, score: .75, msg: "Ton calcul est bon, vérifie l'unité."}]],
  ["texte", {type: "texte", accepte: ["circuit ouvert", "interrupteur ouvert"]}, "Une source de courant éteinte devient un…"],
  ["points (auto-notation)", {type: "points", points: ["on débranche la charge", "on calcule la tension à vide"], seuil: .5}, "Explique comment trouver $E_{th}$.", null, "On débranche la charge, puis on calcule la tension à vide entre A et B."],
  ["auto", {type: "auto"}, "Dessine le modèle de Norton équivalent.", null, "Une source $I_N$ en parallèle avec $R_N$."],
  ["expr (extension)", {type: "expr", attendu: "x^2/2", var: "x", primitive: true, constante: true, exemple: "x^2/2 + C"}, "Une primitive de $x$ ?"],
  ["c (extension · part des tests)", {type: "c", tests: [{entree: "2 3", sortie: "5"}, {entree: "10 -4", sortie: "6"}], exemple: "#include <stdio.h>\nint main(void){ int a, b; scanf(\"%d %d\", &a, &b); printf(\"%d\", a + b); return 0; }"}, "Lis deux entiers et affiche leur somme."],
  ["php (extension)", {type: "php", tests: [{get: {n: "3"}, sortie: "9"}], exemple: "<?php echo $_GET['n'] ** 2;"}, "Affiche le carré de `$_GET['n']`."],
  ["php · variables d'entrée (format du prof)", {type: "php", vars: ["size", "character"], tests: [{v: {size: 4, character: "a"}, sortie: "aaaa"}, {v: {size: -10, character: "a"}, sortie: "ERROR"}, {v: {size: 0, character: "a"}, sortie: "EMPTY"}, {v: {size: 1, character: "*"}, sortie: "*", cache: true}], exemple: "<?php\nif ($size < 0) {\n    echo \"ERROR\";\n} elseif ($size == 0) {\n    echo \"EMPTY\";\n} else {\n    for ($i = 0; $i < $size; $i++) {\n        echo $character;\n    }\n}", depart: "<?php\n// size et character sont déjà définis\n\n"}, "Afficher `size` fois `character` ; `ERROR` si `size` est négatif, `EMPTY` s'il vaut 0."],
  ["bool (extension)", {type: "bool", attendu: "a + b", simplifie: true}, "Simplifie $a + \\bar{a}b$."],
  ["karnaugh (extension)", {type: "karnaugh", vars: ["a", "b"], attendu: "a + b"}, "Remplis le tableau de $a + b$."],
  ["table (extension)", {type: "table", vars: ["P", "Q"], cols: [{tex: "P \\Rightarrow Q", e: "P=>Q"}]}, "Table de vérité de $P \\Rightarrow Q$."],
  ["ensemble (extension)", {type: "ensemble", attendu: "{1, 3, 5}"}, "Les entiers impairs entre 0 et 6 ?"],
  ["sql (extension)", {type: "sql", base: "CREATE TABLE r(n TEXT, v INT); INSERT INTO r VALUES ('R1',500),('R2',500),('R3',250);", attendu: "SELECT n FROM r WHERE v = 500"}, "Les résistances de 500 Ω ?"],
  ["dom (extension)", {type: "dom", tests: [{sel: "h1", nb: 1}, {sel: "p", texte: "Thévenin"}]}, "Un titre h1 et un paragraphe qui parle de Thévenin."]
];
async function sChamps(el){
  el.innerHTML = CHAMPS.map((c, k) => `<div class="demo-champ" data-c="${k}"><h4>${esc(c[0])}</h4><div class="lx-question"></div><div class="z"></div><div class="lx-recours"><button type="button" class="btn btn-contour" data-v="${k}">Vérifier</button></div><div class="retour"></div><div class="demo-res"></div></div>`).join("");
  const ch = [];
  for(const [k, c] of CHAMPS.entries()){
    const box = el.querySelector(`[data-c="${k}"]`);
    ch[k] = await P.rep.creer(box.querySelector(".z"), c[1], {question: c[2], corrige: c[4], ctx: {module: MOD, nomModule}, surValider: () => box.querySelector("[data-v]").click()});
    if(!ch[k].remplaceQuestion){ const q = box.querySelector(".lx-question"); q.innerHTML = md(c[2]); maths(q); }
  }
  el.onclick = async e => { const b = e.target.closest("[data-v]"); if(!b) return; const k = +b.dataset.v, box = b.closest(".demo-champ");
    b.disabled = true; const r = await ch[k].corriger(CHAMPS[k][3]); b.disabled = false;
    const ret = box.querySelector(".retour"); ret.className = "retour " + (r.ok ? "juste" : r.score > 0 ? "partiel" : "faux"); ret.innerHTML = (r.ok ? "Juste." : r.score > 0 ? "Partiel." : "Faux.") + (r.msg ? " " + md(r.msg).replace(/^<p>|<\/p>$/g, "") : "") + (r.sortie || ""); maths(ret);
    box.querySelector(".demo-res").textContent = `score ${Math.round(r.score * 1000) / 1000}${r.erreur ? " · erreur typique reconnue" : ""}`; };
}

/* ---------- panneau de notion (liens {{…}}) ---------- */
function panneau(ids){
  let pn = document.querySelector(".demo-notion");
  if(!pn){ pn = document.createElement("aside"); pn.className = "lx-panneau demo-notion"; document.body.appendChild(pn); }
  const toutes = {}; for(const c of D.chapitres) for(const n of c.notions || []) toutes[n.id] = n;
  pn.innerHTML = `<div class="lx-panneau-tete"><b>${ic("livre")}Cours</b><button type="button" class="btn btn-discret" data-fermer aria-label="Fermer">${ic("croix")}</button></div>${ids.map(id => P.notions.fiche(toutes[id], {module: MOD, nomModule})).join("") || `<p class="petit">Notion introuvable.</p>`}`;
  pn.hidden = false; maths(pn); P.monterLabos(pn);
}
let tAlerte = 0;
function alerteDemo(t){ let a = document.querySelector(".demo-alerte"); if(!a){ a = document.createElement("div"); a.className = "demo-alerte demo-bandeau"; a.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:50;margin:0"; document.body.appendChild(a); } a.textContent = t; a.hidden = false; clearTimeout(tAlerte); tAlerte = setTimeout(() => a.hidden = true, 2600); }

/* ---------- interactions ---------- */
document.addEventListener("click", e => {
  const o = e.target.closest("[data-onglet]"); if(o){ D.onglet = o.dataset.onglet; history.replaceState(null, "", "#" + D.onglet); scene(); return; }
  if(e.target.closest("[data-ecrire]")){ D.ecrire = !D.ecrire; D.J.ecrit = D.ecrire; peindreJournal(); return; }
  const f = e.target.closest("[data-follow]"); if(f){ sFollow(document.getElementById("scene"), f.dataset.follow); return; }
  if(e.target.closest(".demo-notion [data-fermer]")) document.querySelector(".demo-notion").hidden = true;
});
document.addEventListener("bic2:notion", e => {
  const d = e.detail;
  if(d.module && d.module !== MOD) return alerteDemo(`Ouvrirait ${nomModule(d.module)} · ${d.notion || "ch. " + d.chapitre} (module pas encore en v2).`);
  if(d.chapitre){ const c = D.chapitres.find(x => String(x.ordre) === d.chapitre); return panneau(c ? (c.notions || []).map(n => n.id) : []); }
  panneau([d.notion]);
});
document.addEventListener("keydown", e => { if(e.key === "Escape"){ const p = document.querySelector(".demo-notion"); if(p) p.hidden = true; } });

window.NEXT_DEMO = {pret: charger().then(() => { squelette(); scene(); document.documentElement.dataset.demo = "pret"; })
  .catch(e => { console.error(e); document.getElementById("demo").innerHTML = `<main class="page"><p class="petit">Impossible de charger la démo : ${esc(e.message)}</p></main>`; }),
  etat: () => ({lignes: D.lignes.map(x => x.ev), ecrire: D.ecrire, appareil: D.J && D.J.appareil, lecteur: lecteur && lecteur.etat()}),
  journal: () => D.J};
})();

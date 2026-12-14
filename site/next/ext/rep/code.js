/* =====================================================================
   BIC2.exe v2 — next/ext/rep/code.js : réponses `c` et `php` (extension partagée)
   FORMAT-V2 § 5 et § 8. Branché sur les exécuteurs existants, inchangés :
   - C   : vendor/c-worker.js (PicoC en WebAssembly, source tools/c-worker/) ;
   - PHP : vendor/php/php-worker.js (PHP 8.5 WebAssembly, source tools/php-worker/).
   Options inchangées : tests, exemple, nombres, tol, exige, interdit (+ source pour PHP).
   Crédit partiel : part des tests passés (un programme qui ne compile pas vaut 0).
   PHP au format des exos du prof (14 déc., FORMAT-V2 § 5) : `vars` + tests `{v, sortie, cache?}` :
   les entrées sont posées en tête du programme (même ligne que <?php), la sortie est comparée
   en texte brut ; tableau Entrées / Sorties construit à partir des tests visibles.
   Messages d'erreur en français repris du lecteur v1.
   ===================================================================== */
(() => {
"use strict";
const P = window.BIC2_PIECES, {esc, hlC, hlPHP, maths} = P, {R, attrsSaisie} = P.rep;
const VENDOR = P.racine + "../vendor/";

/* ---------- exécuteurs (un worker réutilisé, tué en cas de boucle infinie) ---------- */
function executeur(url, opts, delai){
  let w = null, file = Promise.resolve(), n = 0, pret = false;
  const ouvrir = () => { if(!w){ try{ w = new Worker(url, opts); pret = false; }catch(_){ w = null; } } return w; };
  const lancer = msg => {
    const tache = file.then(() => new Promise(res => {
      const wk = ouvrir();
      if(!wk){ res({ok: false, out: "", err: "Exécuteur indisponible dans ce navigateur."}); return; }
      const id = ++n; let t = 0;
      const fin = r => { clearTimeout(t); wk.removeEventListener("message", recu); wk.removeEventListener("error", erreur); res(r); };
      const recu = e => { if(e.data && e.data.id === id){ pret = true; fin(e.data); } };
      const erreur = () => { w = null; wk.terminate(); fin({ok: false, out: "", err: "Exécuteur injoignable (réseau ?)."}); };
      wk.addEventListener("message", recu); wk.addEventListener("error", erreur);
      t = setTimeout(() => { wk.terminate(); if(w === wk) w = null; fin({ok: false, out: "", err: "Temps dépassé : boucle infinie ?"}); }, pret ? 8000 : delai);
      wk.postMessage(Object.assign({id}, msg));
    }));
    file = tache.catch(() => {});
    return tache;
  };
  return {lancer, ouvrir, pret: () => pret};
}
const EC = executeur(VENDOR + "c-worker.js", undefined, 8000);
const EP = executeur(VENDOR + "php/php-worker.js", {type: "module"}, 60000);
const executerC = (code, entree) => EC.lancer({code: String(code == null ? "" : code), stdin: String(entree == null ? "" : entree)});
const executerPHP = job => EP.lancer({code: String(job.code == null ? "" : job.code), get: job.get || {}, post: job.post || {}, fichiers: job.fichiers || {}, lire: job.lire || []});

/* ---------- messages d'erreur (repris du lecteur v1) ---------- */
function messageC(err){
  err = String(err || "");
  if(/Time limit exceeded|Temps dépassé/i.test(err)) return "Temps dépassé : boucle infinie ?";
  if(/sortie trop longue/.test(err)) return "Ton programme affiche sans s'arrêter : boucle infinie ?";
  const m = err.match(/Parsing Failure:\s*\n?line (\d+) \(column (\d+)\)/);
  if(m) return `Erreur de syntaxe ligne ${m[1]} (colonne ${m[2]}) : vérifie les ;, les accolades et les parenthèses.`;
  const ln = (err.match(/^(\d+):(\d+)\s/) || [])[1], ou = ln ? ` (ligne ${ln})` : "";
  let y = err.match(/^\d+:\d+\s+(.*)$/); const msg = y ? y[1] : err;
  if(/^';' expected/.test(msg)) return `Il manque un ;${ou} (ou à la fin de la ligne d'avant).`;
  y = msg.match(/^'(.+)' expected/); if(y) return `« ${y[1]} » attendu${ou} : vérifie les parenthèses, accolades et ;.`;
  y = msg.match(/VariableGet Ident: '(\w+)' is undefined/); if(y) return `${y[1]} n'existe pas${ou} : variable non déclarée, faute de frappe, fonction non définie ou #include manquant ?`;
  if(/non-pointer argument to scanf/.test(msg)) return `scanf a besoin de l'adresse de la variable${ou} : il manque le &.`;
  if(/NULL pointer dereference/.test(msg)) return `Accès à un pointeur NULL${ou} : le pointeur ne pointe sur rien.`;
  if(/no value returned/.test(msg)) return `Il manque un return${ou} : la fonction doit renvoyer une valeur.`;
  if(/memory access out of bounds|accès mémoire invalide/.test(msg)) return `Accès mémoire hors limites${ou} : indice de tableau ou pointeur qui sort de la zone réservée.`;
  if(/pile d'appels saturée|out of memory/i.test(msg)) return `Mémoire de pile saturée${ou} : récursion sans cas d'arrêt ?`;
  if(/method main is not defined/.test(err)) return "Il n'y a pas de fonction main : elle s'écrit en minuscules, int main(void) { … }.";
  if(/divid\w* by zero|division by zero/i.test(err)) return `Division par zéro${ou}.`;
  return err.replace(/^\d+:\d+\s/, ln ? `Ligne ${ln} : ` : "");
}
function messagePHP(err, ligne){
  err = String(err || "");
  if(/Temps dépassé|indisponible|injoignable/.test(err)) return err;
  const l1 = (err.split("\n").find(x => /PHP (Parse|Fatal|Warning|Notice|Deprecated)|Uncaught/.test(x)) || err.split("\n")[0]).replace(/^PHP\s+/, "");
  const ln = ligne || (l1.match(/on line (\d+)/) || l1.match(/index\.php:(\d+)/) || [])[1], ou = ln ? ` (ligne ${ln})` : "";
  let y;
  if(/syntax error, unexpected end of file/.test(l1)) return `Erreur de syntaxe${ou} : le fichier s'arrête trop tôt, une accolade } ou une parenthèse n'est pas refermée.`;
  if((y = l1.match(/syntax error, unexpected (.+?)(?:, expecting (.+?))? in /))) return `Erreur de syntaxe${ou} près de ${y[1].replace(/^token /, "")}${y[2] ? ` (PHP attendait ${y[2].replace(/ or /g, " ou ")})` : ""} : souvent un ; oublié à la fin de la ligne d'avant.`;
  if((y = l1.match(/Undefined variable \$(\w+)/))) return `$${y[1]} n'existe pas${ou} : tu l'utilises avant de lui donner une valeur.`;
  if((y = l1.match(/Undefined array key "?([^"]*?)"? in/))) return `La clé ${y[1]} n'existe pas dans le tableau${ou}. Vérifie-la avec isset() avant de la lire.`;
  if((y = l1.match(/Call to undefined function (\w+)\(/))) return `La fonction ${y[1]}() n'existe pas${ou} : nom mal écrit, ou fonction pas encore définie.`;
  if((y = l1.match(/Class "?(\w+)"? not found/))) return `La classe ${y[1]} n'existe pas${ou}.`;
  if(/Division by zero|Modulo by zero/.test(l1)) return `Division par zéro${ou}.`;
  if((y = l1.match(/Uncaught (\w+): (.*?) in /))) return `Exception ${y[1]} non attrapée${ou} : « ${y[2]} ».`;
  if(/Array to string conversion/.test(l1)) return `Tu affiches un tableau entier avec echo${ou} : utilise print_r() ou une boucle.`;
  return l1.replace(/ in \/app\/index\.php(:\d+)?/, "").replace(/ on line \d+/, "") + ou;
}

/* ---------- variables d'entrée (php, `vars`) ---------- */
function valeurPHP(x){
  if(x === null || x === undefined) return "null";
  if(typeof x === "boolean") return x ? "true" : "false";
  if(typeof x === "number") return Number.isInteger(x) ? String(x) : String(x).includes("e") ? x.toExponential() : String(x);
  if(Array.isArray(x)) return "[" + x.map(valeurPHP).join(", ") + "]";
  if(typeof x === "object") return "[" + Object.entries(x).map(([k, y]) => `${valeurPHP(isFinite(k) && k !== "" ? +k : k)} => ${valeurPHP(y)}`).join(", ") + "]";
  return "'" + String(x).replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'";
}
const declarations = v => Object.entries(v || {}).map(([k, x]) => `$${k} = ${valeurPHP(x)};`).join(" ");
/* entrées posées juste après <?php, sur la même ligne : les numéros de ligne des erreurs restent justes */
function injecter(code, decl){
  code = String(code == null ? "" : code);
  if(!decl) return code;
  const st = code.match(/^\s*<\?php\s*declare\s*\(\s*strict_types\s*=\s*1\s*\)\s*;/);   /* declare reste la 1re instruction */
  if(st) return st[0] + " " + decl + code.slice(st[0].length);
  return /^\s*<\?php/.test(code) ? code.replace(/<\?php/, "<?php " + decl) : "<?php " + decl + " ?>" + code;
}
/* « size = 4 » (une ligne par entrée, valeur écrite en PHP) → déclarations */
const declarationsTexte = t => String(t || "").split("\n").map(l => l.trim().replace(/;$/, "")).filter(l => /^\$?\w+\s*=/.test(l)).map(l => (l[0] === "$" ? l : "$" + l) + ";").join(" ");
const texteEntrees = v => Object.entries(v || {}).map(([k, x]) => `${k} = ${valeurPHP(x)}`).join("\n");
function tableauES(rep){
  const vis = (rep.tests || []).filter(t => t.v && !t.cache);
  if(!vis.length) return "";
  return `<table class="code-es"><thead><tr><th>Entrées</th><th>Sortie</th></tr></thead><tbody>${vis.map(t =>
    `<tr><td>${Object.entries(t.v).map(([k, x]) => `<code class="code-var">${esc(k)}</code> = ${esc(valeurPHP(x))}`).join("<br>")}</td><td><pre class="code-sortie-att">${esc(t.sortie)}</pre></td></tr>`).join("")}</tbody></table>`
    + ((rep.tests || []).some(t => t.cache) ? `<p class="petit">Un test de plus, caché, vérifie un autre cas.</p>` : "");
}
/* sortie brute : espaces de fin de ligne et lignes vides finales ignorés, espaces de début comptés */
const memeSortieBrute = (a, b) => { const f = s => String(s == null ? "" : s).replace(/\r/g, "").split("\n").map(l => l.replace(/[ \t]+$/, "")).join("\n").replace(/\n+$/, ""); return f(a) === f(b); };

/* ---------- comparaisons ---------- */
const nombresDe = s => (String(s == null ? "" : s).match(/[-+]?\d+(?:[.,]\d+)?/g) || []).map(x => +x.replace(",", "."));
function memeSortie(a, b, v){
  if(v.nombres){ const x = nombresDe(a), y = nombresDe(b), tol = v.tol != null ? +v.tol : 0.01; return x.length === y.length && x.every((q, i) => Math.abs(q - y[i]) <= tol + 1e-12); }
  const f = s => String(s == null ? "" : s).replace(/\r/g, "").replace(/[ \t]+\n/g, "\n").replace(/\s+$/, "").replace(/[ \t]+/g, " ");
  return f(a) === f(b);
}
function textePage(html){
  const t = String(html == null ? "" : html).replace(/\r/g, "").replace(/<br\s*\/?>\s*\n?/gi, "\n").replace(/<\/(p|div|h[1-6]|li|tr|table|ul|ol|pre)>\s*\n?/gi, "\n").replace(/<[^>]*>/g, "");
  const d = document.createElement("textarea"); d.innerHTML = t; return d.value;
}
function memeSortiePHP(a, b, v){
  if(v.nombres || v.source) return memeSortie(a, b, v);
  const f = s => String(s == null ? "" : s).split("\n").map(l => l.replace(/[ \t ]+/g, " ").trim()).filter(Boolean).join("\n");
  return f(textePage(a)) === f(textePage(b));
}
const memeFichier = (a, b) => String(a == null ? "" : a).replace(/\r/g, "").replace(/\s+$/, "") === String(b == null ? "" : b).replace(/\r/g, "").replace(/\s+$/, "");
const codeNu = c => String(c == null ? "" : c).replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, " ").replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, '""');
function contraintes(v, rep){
  const nu = codeNu(rep);
  for(const r of [].concat(v.interdit || [])) if(new RegExp(r.motif).test(nu)) return r.msg || "Ton code utilise quelque chose d'interdit par l'énoncé.";
  for(const r of [].concat(v.exige || [])) if(!new RegExp(r.motif).test(r.brut ? rep : nu)) return r.msg || "Ton code n'utilise pas ce que demande l'énoncé.";
  return "";
}
const bloc = (titre, txt) => `<small>${esc(titre)}</small><pre><code>${esc(String(txt == null ? "" : txt) || " ")}</code></pre>`;
const vuePHP = (out, titre) => `<div class="php-sortie"><small>${esc(titre || "Ton programme affiche")}</small><iframe class="php-page" sandbox="" title="Page produite par le programme" srcdoc="${esc(`<!DOCTYPE html><meta charset="utf-8"><style>body{margin:10px;font:15px/1.45 system-ui,sans-serif;color:#111;background:#fff}</style>` + String(out == null ? "" : out).replace(/<script[\s\S]*?(<\/script>|$)/gi, ""))}"></iframe><details><summary>Source</summary><pre><code>${esc(String(out == null ? "" : out) || " ")}</code></pre></details></div>`;

/* ---------- vérifications (crédit partiel = part des tests passés) ---------- */
async function verifierC(v, rep){
  const tests = v.tests || [];
  if(!String(rep == null ? "" : rep).trim()) return R(0, "Écris ton programme avant de valider.");
  const viol = contraintes(v, rep); if(viol) return R(0, viol);
  if(!tests.length) return R(0, "", {auto: true});
  let passes = 0, premier = null;
  for(let k = 0; k < tests.length; k++){
    const t = tests[k], r = await executerC(rep, t.entree);
    if(!r.ok){ if(passes === 0 && k === 0) return R(0, messageC(r.err), {sortie: r.out ? `<div class="c-sortie">${bloc("Affiché avant l'erreur", r.out)}</div>` : ""});
      if(!premier) premier = {msg: `Test ${k + 1} / ${tests.length} : ${messageC(r.err)}`, sortie: ""}; continue; }
    if(memeSortie(r.out, t.sortie, v)) passes++;
    else if(!premier) premier = {msg: `Test ${k + 1} / ${tests.length}${t.nom ? " (" + t.nom + ")" : ""} : la sortie ne correspond pas${v.nombres ? " (seuls les nombres affichés sont comparés)" : ""}.`,
      sortie: `<div class="c-sortie">${t.entree ? bloc("Entrée tapée", t.entree) : ""}${bloc("Ton programme affiche", r.out)}${bloc("Attendu", t.sortie)}</div>`};
  }
  return passes === tests.length ? R(1) : R(passes / tests.length, `${passes}/${tests.length} tests passés. ${premier.msg}`, {sortie: premier.sortie});
}
async function verifierPHP(v, rep){
  const tests = v.tests || [];
  if(!String(rep == null ? "" : rep).replace(/<\?php/, "").trim()) return R(0, "Écris ton programme avant de valider.");
  const viol = contraintes(v, rep); if(viol) return R(0, viol);
  if(!tests.length) return R(0, "", {auto: true});
  let passes = 0, premier = null;
  for(let k = 0; k < tests.length; k++){
    const t = tests[k], lire = Object.keys(t.fichiersApres || {}), brut = !!v.vars;
    const nomT = t.cache ? `Test caché` : `Test ${k + 1} / ${tests.length}${t.nom ? " (" + t.nom + ")" : ""}`;
    const r = await executerPHP({code: injecter(rep, declarations(t.v)), get: t.get, post: t.post, fichiers: t.fichiers, lire});
    const entrees = t.v && !t.cache ? bloc("Entrées", texteEntrees(t.v)) : "";
    const vue = titre => brut ? bloc(titre, r.out) : vuePHP(r.out, titre);
    if(!r.ok || r.err){ if(!premier) premier = {msg: `${nomT} : ${messagePHP(r.err, r.ligne)}`, sortie: t.cache ? "" : `<div class="c-sortie">${entrees}${vue(r.ok ? "Ton programme affiche" : "Affiché avant l'erreur")}</div>`}; continue; }
    if(brut && t.sortie != null && !memeSortieBrute(r.out, t.sortie)){ if(!premier) premier = {msg: `${nomT} : la sortie ne correspond pas${t.cache ? " (cas que les exemples ne montrent pas : relis l'énoncé)" : ""}.`, sortie: t.cache ? "" : `<div class="c-sortie">${entrees}${vue("Ton programme affiche")}${bloc("Attendu", t.sortie)}</div>`}; continue; }
    if(!brut && t.sortie != null && !memeSortiePHP(r.out, t.sortie, v)){ if(!premier) premier = {msg: `${nomT} : la page affichée ne correspond pas.`, sortie: `<div class="c-sortie">${vuePHP(r.out)}${bloc("Attendu (texte de la page)", v.source ? t.sortie : textePage(t.sortie))}</div>`}; continue; }
    const fauxF = lire.find(nom => !memeFichier(r.fichiers && r.fichiers[nom], t.fichiersApres[nom]));
    if(fauxF){ if(!premier) premier = {msg: `${nomT} : le fichier ${fauxF} n'a pas le contenu attendu.`, sortie: `<div class="c-sortie">${bloc("Contenu attendu", t.fichiersApres[fauxF])}</div>`}; continue; }
    passes++;
  }
  return passes === tests.length ? R(1) : R(passes / tests.length, `${passes}/${tests.length} tests passés. ${premier.msg}`, {sortie: premier.sortie});
}

/* ---------- éditeur : zone colorée (pre sous la textarea), indentation, Exécuter ---------- */
const SQ = {c: "#include <stdio.h>\n\nint main(void) {\n    \n    return 0;\n}", php: "<?php\n\n"};
const qsTexte = o => Object.entries(o || {}).map(([k, v]) => `${k}=${v}`).join("\n");
const texteQs = t => Object.fromEntries(String(t || "").split(/\n|&/).map(l => l.trim()).filter(l => l.includes("=")).map(l => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]));
function type(lang){
  const php = lang === "php", hl = php ? hlPHP : hlC;
  return {
    cle: null, avec: (rep, si) => ({tests: [].concat(si)}),
    html(rep, o){
      const t0 = (rep.tests || [])[0] || {};
      const donnees = php ? (() => {
        const tous = rep.tests || [], aG = tous.some(t => t.get), aP = tous.some(t => t.post);
        if(rep.vars){
          const t1 = tous.find(t => t.v && !t.cache) || tous[0] || {}, val = texteEntrees(t1.v);
          return (o.sansTableau ? "" : tableauES(rep)) + `<label class="php-d"><span class="aide">Entrées pour « Exécuter » (une par ligne, valeur écrite en PHP)</span><textarea class="php-vars" rows="${Math.min(Math.max(val.split("\n").length, 1), 6)}" ${attrsSaisie}>${esc(val)}</textarea></label>`;
        }
        const f = Object.assign({}, ...tous.map(t => Object.fromEntries(Object.keys(t.fichiers || {}).map(k => [k, ""]))), t0.fichiers || {});
        const z = (cls, lab, val, attrs) => `<label class="php-d"><span class="aide">${lab}</span><textarea class="${cls}" rows="${Math.min(Math.max(String(val).split("\n").length, 1), 6)}" ${attrsSaisie}${attrs || ""}>${esc(val)}</textarea></label>`;
        const h = (aG ? z("php-get", "$_GET (une ligne clé=valeur)", qsTexte(t0.get)) : "") + (aP ? z("php-post", "$_POST (une ligne clé=valeur)", qsTexte(t0.post)) : "")
          + Object.entries(f).map(([k, c]) => z("php-fichier", "Fichier " + esc(k), c, ` data-nom="${esc(k)}"`)).join("");
        return h ? `<details class="php-donnees"><summary>Données reçues par le programme (1er test, modifiables)</summary>${h}</details>` : "";
      })() : `<label class="aide">Entrée du programme (ce que tu tapes au clavier)</label><textarea class="c-stdin" rows="2" ${attrsSaisie}>${esc(t0.entree || "")}</textarea>`;
      return `<div class="code-wrap"><pre class="code-hl" aria-hidden="true"><code></code></pre><textarea class="rep-entree code-entree" ${attrsSaisie} wrap="off" aria-label="Ton programme ${php ? "PHP" : "C"}">${esc(o.depart || rep.depart || SQ[lang])}</textarea></div>
        <div class="code-run">${donnees}<div class="code-actions"><button type="button" class="btn btn-contour" data-executer>Exécuter</button><small class="aide">Ctrl + Entrée pour valider</small></div><div class="c-zone" aria-live="polite"></div></div>`;
    },
    brancher(el, rep){
      const z = el.querySelector(".code-entree"), hlEl = el.querySelector(".code-hl"), hc = hlEl.firstElementChild;
      const metriques = () => { const cs = getComputedStyle(z); for(const k of ["fontFamily", "fontSize", "lineHeight", "letterSpacing", "paddingTop", "paddingRight", "paddingBottom", "paddingLeft", "borderTopWidth", "borderRightWidth", "borderBottomWidth", "borderLeftWidth", "tabSize"]) hlEl.style[k] = cs[k]; };
      const peindre = () => { hc.innerHTML = hl(z.value) + "\n"; hlEl.scrollTop = z.scrollTop; hlEl.scrollLeft = z.scrollLeft; };
      const grandir = () => { z.style.height = "auto"; z.style.height = Math.min(Math.max(z.scrollHeight + 4, 220), Math.round(innerHeight * .7)) + "px"; };
      z.addEventListener("input", () => { peindre(); grandir(); });
      z.addEventListener("scroll", () => { hlEl.scrollTop = z.scrollTop; hlEl.scrollLeft = z.scrollLeft; });
      if(window.ResizeObserver) new ResizeObserver(() => { metriques(); peindre(); }).observe(z);
      z.addEventListener("keydown", e => {
        if(z.readOnly) return;
        const v0 = z.value, a = z.selectionStart, b = z.selectionEnd;
        if(e.key === "Enter" && !e.ctrlKey && !e.metaKey && !e.shiftKey){
          const debut = v0.lastIndexOf("\n", a - 1) + 1, ligne = v0.slice(debut, a); let ind = (ligne.match(/^[ \t]*/) || [""])[0];
          if(/[{(\[]\s*$/.test(ligne)) ind += "    "; e.preventDefault(); z.setRangeText("\n" + ind, a, b, "end"); peindre();
        } else if(e.key === "}" && a === b){ const debut = v0.lastIndexOf("\n", a - 1) + 1, avant = v0.slice(debut, a);
          if(/^ {4,}$/.test(avant)){ e.preventDefault(); z.setRangeText(avant.slice(4) + "}", debut, a, "end"); peindre(); }
        } else if(e.key === "Tab" && !e.shiftKey){ e.preventDefault(); z.setRangeText("    ", a, b, "end"); peindre(); }
      });
      metriques(); peindre(); grandir();
      if(!php) EC.ouvrir();                  // préchauffage du moteur C (PHP : au premier « Exécuter », ≈ 8 Mo)
      const zone = el.querySelector(".c-zone");
      el.querySelector("[data-executer]").onclick = async () => {
        if(php){
          zone.innerHTML = `<p class="petit">${EP.pret() ? "exécution…" : "chargement de PHP (≈ 8 Mo, une seule fois), puis exécution…"}</p>`;
          const g = el.querySelector(".php-get"), p = el.querySelector(".php-post"), fichiers = {};
          el.querySelectorAll(".php-fichier").forEach(t => fichiers[t.dataset.nom] = t.value);
          const vz = el.querySelector(".php-vars");
          const r = await executerPHP({code: injecter(z.value, vz ? declarationsTexte(vz.value) : ""), get: g ? texteQs(g.value) : {}, post: p ? texteQs(p.value) : {}, fichiers, lire: Object.keys(fichiers)});
          const titre = r.ok ? "Ton programme affiche" : "Affiché avant l'erreur";
          zone.innerHTML = (r.ok && !r.err ? "" : `<p class="retour faux">${esc(messagePHP(r.err, r.ligne))}</p>`) + `<div class="c-sortie">${rep.vars ? bloc(titre, r.out) : vuePHP(r.out, titre)}</div>`;
          return;
        }
        zone.innerHTML = `<p class="petit">exécution…</p>`;
        const r = await executerC(z.value, el.querySelector(".c-stdin").value);
        zone.innerHTML = r.ok ? `<div class="c-sortie">${bloc("Ton programme affiche", r.out)}</div>` : `<p class="retour faux">${esc(messageC(r.err))}</p>${r.out ? `<div class="c-sortie">${bloc("Affiché avant l'erreur", r.out)}</div>` : ""}`;
      };
      return {lire: () => z.value, vide: v => !String(v).replace(/<\?php/, "").trim(), focus: () => { if(!P.rep.petitEcran()) z.focus(); }};
    },
    verifier: (rep, val) => php ? verifierPHP(rep, val) : verifierC(rep, val),
    solution: rep => rep.exemple ? `<pre><code>${hl(rep.exemple)}</code></pre>` : ""
  };
}
P.rep.types.c = type("c");
P.rep.types.php = type("php");
P.rep.code = {executerC, executerPHP, messageC, messagePHP, memeSortie, memeSortieBrute, valeurPHP, declarations, declarationsTexte, injecter, tableauES};
})();

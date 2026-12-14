/* Outils communs de la réécriture v2 (banques site/next/banques/) : variantes, exécution PHP (même PHP 8.5 que le site,
   tools/php-worker), injection des variables d'entrée et comparaisons — mêmes règles que site/next/ext/rep/code.js. */
import {readFileSync, writeFileSync, readdirSync} from "node:fs";

export const RACINE = new URL("../../site/next/banques/", import.meta.url);
export const lireJSON = u => JSON.parse(readFileSync(u, "utf8"));
export const ecrireJSON = (u, o) => writeFileSync(u, JSON.stringify(o, null, 1) + "\n");
export const chapitres = mod => lireJSON(new URL("modules.json", RACINE))[mod].chapitres;
export const fichierChap = (mod, id) => new URL(`${mod}/${id}.json`, RACINE);

/* [[CLE]] → valeur, partout dans l'objet (valeurs échappées pour JSON) */
export function substituer(o, vals){
  const s = JSON.stringify(o).replace(/\[\[(\w+)\]\]/g, (m, k) => k in vals ? JSON.stringify(String(vals[k])).slice(1, -1) : m);
  return JSON.parse(s);
}
export const variantes = it => (it.variantes && it.variantes.liste && it.variantes.liste.length ? it.variantes.liste : [{}]);
export const restes = o => (JSON.stringify(o).match(/\[\[\w+\]\]/g) || []).filter(x => x !== "[[_]]");

/* ---------- PHP ---------- */
let mod = null;
export async function executerPHP(m){
  if(!mod) mod = await import("../php-worker/php-node.mjs");
  return mod.executerPHP(m);
}
export function valeurPHP(x){
  if(x === null || x === undefined) return "null";
  if(typeof x === "boolean") return x ? "true" : "false";
  if(typeof x === "number") return Number.isInteger(x) ? String(x) : String(x);
  if(Array.isArray(x)) return "[" + x.map(valeurPHP).join(", ") + "]";
  if(typeof x === "object") return "[" + Object.entries(x).map(([k, y]) => `${valeurPHP(isFinite(k) && k !== "" ? +k : k)} => ${valeurPHP(y)}`).join(", ") + "]";
  return "'" + String(x).replace(/\\/g, "\\\\").replace(/'/g, "\\'") + "'";
}
export const declarations = v => Object.entries(v || {}).map(([k, x]) => `$${k} = ${valeurPHP(x)};`).join(" ");
export function injecter(code, decl){
  code = String(code == null ? "" : code);
  if(!decl) return code;
  const st = code.match(/^\s*<\?php\s*declare\s*\(\s*strict_types\s*=\s*1\s*\)\s*;/);   /* declare reste la 1re instruction */
  if(st) return st[0] + " " + decl + code.slice(st[0].length);
  return /^\s*<\?php/.test(code) ? code.replace(/<\?php/, "<?php " + decl) : "<?php " + decl + " ?>" + code;
}
export const memeSortieBrute = (a, b) => { const f = s => String(s == null ? "" : s).replace(/\r/g, "").split("\n").map(l => l.replace(/[ \t]+$/, "")).join("\n").replace(/\n+$/, ""); return f(a) === f(b); };
export const brut = s => String(s == null ? "" : s).replace(/\r/g, "").split("\n").map(l => l.replace(/[ \t]+$/, "")).join("\n").replace(/\n+$/, "");
const ENT = {amp:"&", lt:"<", gt:">", quot:'"', apos:"'", nbsp:" ", eacute:"é", egrave:"è", agrave:"à", ecirc:"ê", ccedil:"ç"};
const entites = s => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e.toLowerCase()] ?? m);
export const textePage = html => entites(String(html ?? "").replace(/\r/g, "").replace(/<br\s*\/?>\s*\n?/gi, "\n").replace(/<\/(p|div|h[1-6]|li|tr|table|ul|ol|pre)>\s*\n?/gi, "\n").replace(/<[^>]*>/g, ""));
export function memeSortiePage(a, b){
  const f = s => String(s ?? "").split("\n").map(l => l.replace(/[ \t ]+/g, " ").trim()).filter(Boolean).join("\n");
  return f(textePage(a)) === f(textePage(b));
}
const memeFichier = (a, b) => String(a ?? "").replace(/\r/g, "").replace(/\s+$/, "") === String(b ?? "").replace(/\r/g, "").replace(/\s+$/, "");

/* exécute le code d'un test php (vars injectées) → {ok, out, err, fichiers} */
export const lancer = (code, t = {}) => executerPHP({code: injecter(code, declarations(t.v)), get: t.get, post: t.post, fichiers: t.fichiers, lire: Object.keys(t.fichiersApres || {})});

/* un test passe-t-il ? (rep php déjà résolue et substituée) */
export async function testPHP(code, t, rep){
  const r = await lancer(code, t);
  if(!r.ok || r.err) return {ok: false, detail: `erreur PHP : ${(r.err || "").split("\n")[0]}`};
  const bon = rep.vars ? memeSortieBrute(r.out, t.sortie) : memeSortiePage(r.out, t.sortie);
  if(t.sortie != null && !bon) return {ok: false, detail: `attendu ${JSON.stringify(t.sortie)}, obtenu ${JSON.stringify(r.out)}`};
  for(const k of Object.keys(t.fichiersApres || {})) if(!memeFichier(r.fichiers[k], t.fichiersApres[k])) return {ok: false, detail: `fichier ${k} : attendu ${JSON.stringify(t.fichiersApres[k])}, obtenu ${JSON.stringify(r.fichiers[k])}`};
  return {ok: true};
}
/* étape « depuis: final » → rep complète (même règle que P.rep.resoudre) */
export function resoudre(rep, it){
  if(!rep || rep.depuis !== "final" || !it.final) return rep;
  const f = it.final.rep, idx = [].concat(rep.tests || []);
  return Object.assign({}, f, {tests: idx.length ? idx.map(i => f.tests[i]) : f.tests}, rep.exemple ? {exemple: rep.exemple} : {});
}
/* code du 1er bloc ```php d'un texte */
export const blocPHP = s => { const m = String(s || "").match(/```php\n([\s\S]*?)```/); return m ? m[1] : null; };
export const sansTicks = s => String(s).replace(/^`+|`+$/g, "");

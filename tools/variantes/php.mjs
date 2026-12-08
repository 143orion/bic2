/* Exécute le même PHP 8.5 que le site (tools/php-worker, php-wasm) dans Node, et compare comme module.html.
   import {executerPHP, memeSortiePHP} from "./php.mjs";
   Prérequis : cd tools/php-worker && npm install (une fois). */
let mod = null;
export async function executerPHP(m){
  if(!mod) mod = await import("../php-worker/php-node.mjs");
  return mod.executerPHP(m);
}
const ENT = {amp:"&", lt:"<", gt:">", quot:'"', apos:"'", nbsp:" ", eacute:"é", egrave:"è", agrave:"à", ecirc:"ê", ccedil:"ç"};
const entites = s => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e.toLowerCase()] ?? m);
/* même règle que textePage() de module.html */
export const textePage = html => entites(String(html ?? "").replace(/\r/g, "").replace(/<br\s*\/?>\s*\n?/gi, "\n").replace(/<\/(p|div|h[1-6]|li|tr|table|ul|ol|pre)>\s*\n?/gi, "\n").replace(/<[^>]*>/g, ""));
import {memeSortieC} from "./commun.mjs";
export function memeSortiePHP(a, b, v){
  if(v.nombres || v.source) return memeSortieC(a, b, v);
  const f = s => String(s ?? "").split("\n").map(l => l.replace(/[ \t ]+/g, " ").trim()).filter(Boolean).join("\n");
  return f(textePage(a)) === f(textePage(b));
}
export const memeFichier = (a, b) => String(a ?? "").replace(/\r/g, "").replace(/\s+$/, "") === String(b ?? "").replace(/\r/g, "").replace(/\s+$/, "");
/* un test passe-t-il ? → {ok, detail} */
export async function testPHP(code, t, v){
  const lire = Object.keys(t.fichiersApres || {});
  const r = await executerPHP({code, get:t.get, post:t.post, fichiers:t.fichiers, lire});
  if(!r.ok || r.err) return {ok:false, r, detail:`erreur PHP : ${(r.err || "").split("\n")[0]}`};
  if(t.sortie != null && !memeSortiePHP(r.out, t.sortie, v)) return {ok:false, r, detail:`attendu ${JSON.stringify(textePage(t.sortie))}, obtenu ${JSON.stringify(textePage(r.out))}`};
  for(const k of lire) if(!memeFichier(r.fichiers[k], t.fichiersApres[k])) return {ok:false, r, detail:`fichier ${k} : attendu ${JSON.stringify(t.fichiersApres[k])}, obtenu ${JSON.stringify(r.fichiers[k])}`};
  return {ok:true, r};
}

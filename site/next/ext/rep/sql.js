/* =====================================================================
   BIC2.exe v2 — next/ext/rep/sql.js : réponse `sql` (extension partagée, encore jamais utilisée)
   FORMAT-V2 § 5 : { base, attendu, ordre?, controle? } — sql.js (SQLite) chargé à la demande,
   base neuve à chaque exécution ; `base` = script SQL ou nom de fichier banques/<module>/bases/<nom>.sql.
   ===================================================================== */
(() => {
"use strict";
const P = window.BIC2_PIECES, {esc} = P, {R} = P.rep;
let sqlP = null; const bases = {};
const charger = () => sqlP || (sqlP = P.chargerScript("https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.9.0/sql-asm.js").then(ok => ok && window.initSqlJs ? window.initSqlJs() : Promise.reject(new Error("moteur SQL injoignable (réseau ?)"))).catch(e => { sqlP = null; throw e; }));
function script(v, ctx){
  const b = v.base; if(!b) return Promise.resolve("");
  if(/\b(create|insert)\b/i.test(b)) return Promise.resolve(b);
  const k = (ctx && ctx.module) + "/" + b;
  return bases[k] || (bases[k] = fetch(`${P.racine}banques/${ctx && ctx.module}/bases/${b}.sql`).then(r => r.ok ? r.text() : Promise.reject(new Error("base introuvable : " + b))));
}
async function executer(v, req, ctx, controle){
  const [SQL, s] = await Promise.all([charger(), script(v, ctx)]), db = new SQL.Database();
  try{ if(s) db.run(s); const r = db.exec(req), out = controle ? db.exec(controle) : r; return out.length ? out[out.length - 1] : {columns: [], values: []}; } finally { db.close(); }
}
const cel = x => x == null ? "NULL" : typeof x === "number" ? String(Math.round(x * 1e6) / 1e6) : String(x);
const table = (r, max = 15) => !r || !r.columns.length ? `<p class="petit">Requête exécutée, aucune ligne renvoyée.</p>`
  : `<div class="md-tableau"><table><thead><tr>${r.columns.map(c => `<th>${esc(c)}</th>`).join("")}</tr></thead><tbody>${r.values.slice(0, max).map(l => `<tr>${l.map(x => `<td>${esc(cel(x))}</td>`).join("")}</tr>`).join("")}</tbody></table><small>${r.values.length} ligne${r.values.length > 1 ? "s" : ""}</small></div>`;
P.rep.types.sql = {
  cle: "attendu",
  html: (rep, o) => `<textarea class="rep-entree rep-zone code-simple" rows="4" ${P.rep.attrsSaisie} placeholder="SELECT …" aria-label="Ta requête">${esc(o.depart || rep.depart || "")}</textarea><div class="code-actions"><button type="button" class="btn btn-contour" data-executer>Exécuter</button><small class="aide">Ctrl + Entrée pour valider</small></div><div class="sql-zone"></div>`,
  brancher(el, rep, o){
    const z = el.querySelector(".rep-entree"), zone = el.querySelector(".sql-zone");
    el.querySelector("[data-executer]").onclick = async () => { zone.innerHTML = `<p class="petit">exécution…</p>`;
      try{ zone.innerHTML = table(await executer(rep, z.value, o.ctx)); }catch(e){ zone.innerHTML = `<p class="retour faux">Erreur SQL : ${esc(e.message || e)}</p>`; } };
    return {lire: () => z.value, vide: v => !String(v).trim(), focus: () => { if(!P.rep.petitEcran()) z.focus(); }};
  },
  async verifier(rep, val, o){
    let a, b;
    try{ a = await executer(rep, val, o.ctx, rep.controle); }catch(e){ return R(0, "Erreur SQL : " + (e.message || e)); }
    try{ b = await executer(rep, rep.attendu, o.ctx, rep.controle); }catch(e){ return R(0, "La requête de référence plante : signale l'item."); }
    const sortie = table(a);
    if(a.columns.length !== b.columns.length) return R(0, `Ta requête renvoie ${a.columns.length} colonne(s), il en faut ${b.columns.length}.`, {sortie});
    const lig = r => r.values.map(l => l.map(cel).join("\u0003")); let x = lig(a), y = lig(b);
    if(!rep.ordre){ x = x.slice().sort(); y = y.slice().sort(); }
    const ok = x.length === y.length && x.every((q, i) => q === y[i]);
    return R(ok ? 1 : 0, ok ? "" : x.length !== y.length ? `${x.length} ligne(s) obtenue(s), ${y.length} attendue(s).` : rep.ordre ? "Bonnes lignes ? Vérifie aussi l'ordre (ORDER BY)." : "Les lignes ne correspondent pas au résultat attendu.", {sortie});
  },
  solution: rep => `<pre><code>${P.hl(rep.attendu || "", "sql")}</code></pre>`
};
})();

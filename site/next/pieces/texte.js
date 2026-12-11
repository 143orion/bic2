/* =====================================================================
   BIC2.exe v2 — next/pieces/texte.js : texte riche et figures (pièce partagée)
   claude/REFONTE.md, sous-tâche 6 · format : claude/FORMAT-V2.md § 3, § 6, § 7
   Fabriqué une fois, disposé et habillé par chaque module (aucune mise en page imposée).
   - md(s, ctx) : Markdown du format v2 (paragraphes, **gras**, *italique*, `code`, listes,
     ### intertitres, tableaux | a | b |, blocs ```c colorés, encadrés « > **À retenir** : … »),
     maths $…$ / $$…$$ (KaTeX, rendues par maths(el)), liens {{2.1}}, {{2.1|texte}}, {{ch3}},
     {{module:2.1|texte}} → <a data-notion> ; un clic émet l'événement « bic2:notion »
     (detail {module, notion, chapitre}) : c'est le module qui décide où aller.
   - figure(fig, etat, ext) : image · svg · texte · modele (schémas paramétrés des extensions,
     moteur repris du lecteur v1) · labo (interactif, monté par monterLabos).
   - sub(x, vals) : variantes [[CLE]] partout (FORMAT-V2 § 7).
   - extensions(sources) : charge les fichiers v1 site/modules/<id>.js d'un module (figures,
     générateurs, labos), rangés sous les ids v1 jusqu'à leur regroupement.
   Aucune écriture, aucun état global hors window.BIC2_PIECES.
   ===================================================================== */
(() => {
"use strict";
const P = window.BIC2_PIECES = window.BIC2_PIECES || {};
const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const norm = s => String(s == null ? "" : s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’‘`]/g, "'").replace(/[“”«»]/g, '"')
  .toLowerCase().replace(/\s+/g, " ").trim().replace(/[\s;.]+$/, "");
const fmt = x => { const r = Math.round(+x * 1e6) / 1e6; return String(r).replace(".", ","); };
const calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/* racine de site/next/ (les pièces vivent dans next/pieces/) */
const RACINE = (() => { try{ return new URL("..", document.currentScript.src).href; }catch(_){ return ""; } })();
const V = (() => { try{ return new URL(document.currentScript.src).search; }catch(_){ return ""; } })();

const ICONES = {
  copie: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  retenir: '<path d="M22 11.1V12a10 10 0 1 1-5.9-9.1"/><path d="m22 4-10 10-3-3"/>',
  bloque: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  livre: '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>',
  ampoule: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5A5 5 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.8.8 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  de: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 8h.01M16 16h.01M12 12h.01M16 8h.01M8 16h.01" stroke-width="3"/>',
  cible: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  check: '<path d="M22 11.1V12a10 10 0 1 1-5.9-9.1"/><path d="m22 4-10 10-3-3"/>',
  croix: '<path d="M18 6 6 18M6 6l12 12"/>',
  loupe: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  liste: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  chrono: '<path d="M10 2h4"/><path d="M12 14l3-3"/><circle cx="12" cy="14" r="8"/>',
  fleche: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  retour: '<path d="M15 18l-6-6 6-6"/>',
  carte: '<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><circle cx="18" cy="6" r="3"/><path d="M9 6h6M8 8l8 8"/>'
};
const ic = n => ICONES[n] ? `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONES[n]}</svg>` : "";

/* ---------- KaTeX (même version figée que la v1, empreintes SRI), chargé une fois ---------- */
const KX = "https://cdn.jsdelivr.net/npm/katex@0.16.47/dist/";
let katexP = null;
function chargerKatex(){
  if(window.renderMathInElement) return Promise.resolve(true);
  if(katexP) return katexP;
  const ajouter = (tag, attrs) => new Promise(ok => { const e = document.createElement(tag); Object.assign(e, attrs); e.crossOrigin = "anonymous"; e.onload = () => ok(true); e.onerror = () => ok(false); document.head.appendChild(e); });
  katexP = (async () => {
    ajouter("link", {rel: "stylesheet", href: KX + "katex.min.css", integrity: "sha384-nH0MfJ44wi1dd7w6jinlyBgljjS8EJAh2JBoRad8a3VDw2K69vfaaqm4WnR+gXtA"});
    if(!window.katex) await ajouter("script", {src: KX + "katex.min.js", integrity: "sha384-CwjPRVHTvLiMBFjEoij+QZViMV5rhTOIp7CJzl24JEqpRDA1sJFHVXXLURktbYYp"});
    await ajouter("script", {src: KX + "contrib/auto-render.min.js", integrity: "sha384-bjyGPfbij8/NDKJhSGZNP/khQVgtHUE5exjm4Ydllo42FwIgYsdLO2lXGmRBf5Mz"});
    return !!window.renderMathInElement;
  })();
  return katexP;
}
/* rend les maths d'un élément (à appeler après chaque innerHTML) */
async function maths(el){
  if(!el || !(await chargerKatex())) return;
  window.renderMathInElement(el, {delimiters: [{left: "$$", right: "$$", display: true}, {left: "$", right: "$", display: false}], throwOnError: false,
    ignoredTags: ["script", "noscript", "style", "textarea", "pre", "code", "option", "input"]});
}
const tex = (t, display) => { try{ return window.katex ? window.katex.renderToString(String(t), {throwOnError: false, displayMode: !!display}) : esc(t); }catch(_){ return esc(t); } };

/* ---------- coloration du code (classes c-* de theme.css) ---------- */
const C_MOTS = new Set("if else for while do switch case break continue return default goto sizeof".split(" "));
const C_TYPES = new Set("int char float double void long short unsigned signed const static struct enum typedef union extern bool size_t FILE".split(" "));
const C_CONST = new Set("NULL true false EOF stdin stdout stderr".split(" "));
const RE_C = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|(?![\s\S])))|("(?:\\.|[^"\\\n])*"?)|('(?:\\.|[^'\\\n])*'?)|(^[ \t]*#[ \t]*include[ \t]*<[^>\n]*>?)|(^[ \t]*#[ \t]*[a-z]+)|(\b0[xX][0-9a-fA-F]+\b|\b\d+(?:\.\d*)?(?:[eE][+-]?\d+)?[uUlLfF]*\b|\B\.\d+\b)|([A-Za-z_]\w*)/gm;
const PHP_MOTS = new Set("if else elseif for foreach as while do switch case break continue return default match fn function class extends implements interface trait use new echo print try catch finally throw public private protected static abstract final const readonly instanceof declare require require_once include include_once namespace and or xor isset unset empty list array global yield parent self".split(" "));
const PHP_TYPES = new Set("int float string bool array void mixed object callable iterable null never".split(" "));
const PHP_CONST = new Set("true false null TRUE FALSE NULL PHP_EOL PHP_VERSION E_ALL".split(" "));
const RE_PHP = /(\/\/[^\n]*|#(?!\[)[^\n]*|\/\*[\s\S]*?(?:\*\/|(?![\s\S])))|("(?:\\.|[^"\\])*"?)|('(?:\\.|[^'\\])*'?)|(<\?php|<\?=|\?>)|(\$[A-Za-z_]\w*)|(\b0[xX][0-9a-fA-F]+\b|\b\d+(?:\.\d*)?(?:[eE][+-]?\d+)?\b)|([A-Za-z_]\w*)/g;
const RE_SQL = /(--[^\n]*)|('(?:''|[^'])*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g;
const SQL_MOTS = new Set("select from where and or not in is null as join inner left right outer on group by order having limit insert into values update set delete create table primary key foreign references distinct count sum avg min max like between asc desc union".split(" "));
const sp = (cls, x) => `<span class="${cls}">${esc(x)}</span>`;
function hlC(code){
  let out = "", i = 0, m; code = String(code == null ? "" : code); RE_C.lastIndex = 0;
  while((m = RE_C.exec(code))){
    if(m[0] === ""){ RE_C.lastIndex++; continue; }
    out += esc(code.slice(i, m.index)); i = m.index + m[0].length; const x = m[0];
    if(m[1]) out += sp("c-commentaire", x);
    else if(m[2] || m[3]) out += sp("c-chaine", x);
    else if(m[4]){ const k = x.indexOf("<"); out += sp("c-mot", x.slice(0, k)) + sp("c-chaine", x.slice(k)); }
    else if(m[5]) out += sp("c-mot", x);
    else if(m[6]) out += sp("c-nombre", x);
    else {
      const suite = /^\s*\(/.test(code.slice(i));
      out += C_MOTS.has(x) ? sp("c-mot", x) : C_TYPES.has(x) ? sp("c-type", x) : C_CONST.has(x) || /^[A-Z][A-Z0-9_]+$/.test(x) ? sp("c-nombre", x) : suite ? sp("c-fonction", x) : /^[A-Z]/.test(x) ? sp("c-type", x) : esc(x);
    }
  }
  return out + esc(code.slice(i));
}
function hlPHP(code){
  let out = "", i = 0, m; code = String(code == null ? "" : code); RE_PHP.lastIndex = 0;
  while((m = RE_PHP.exec(code))){
    if(m[0] === ""){ RE_PHP.lastIndex++; continue; }
    out += esc(code.slice(i, m.index)); i = m.index + m[0].length; const x = m[0];
    if(m[1]) out += sp("c-commentaire", x);
    else if(m[2] || m[3]) out += sp("c-chaine", x);
    else if(m[4]) out += sp("c-mot", x);
    else if(m[5]) out += esc(x);
    else if(m[6]) out += sp("c-nombre", x);
    else {
      const lc = x.toLowerCase(), suite = /^\s*\(/.test(code.slice(i));
      out += PHP_MOTS.has(lc) ? sp("c-mot", x) : PHP_CONST.has(x) ? sp("c-nombre", x) : PHP_TYPES.has(lc) && !suite ? sp("c-type", x) : /^[A-Z]/.test(x) ? sp("c-type", x) : suite ? sp("c-fonction", x) : esc(x);
    }
  }
  return out + esc(code.slice(i));
}
function hlSQL(code){
  let out = "", i = 0, m; code = String(code == null ? "" : code); RE_SQL.lastIndex = 0;
  while((m = RE_SQL.exec(code))){
    out += esc(code.slice(i, m.index)); i = m.index + m[0].length; const x = m[0];
    out += m[1] ? sp("c-commentaire", x) : m[2] ? sp("c-chaine", x) : m[3] ? sp("c-nombre", x) : SQL_MOTS.has(x.toLowerCase()) ? sp("c-mot", x) : esc(x);
  }
  return out + esc(code.slice(i));
}
const hl = (code, lang) => /^(c|h)$/i.test(lang || "") ? hlC(code) : /^php$/i.test(lang || "") ? hlPHP(code) : /^sql$/i.test(lang || "") ? hlSQL(code) : esc(code);
const blocCode = (lang, c) => `<div class="bloc-code">${lang ? `<span class="bc-lang">${esc(lang.toUpperCase())}</span>` : ""}<button type="button" class="bc-copier" data-copier aria-label="Copier le code">${ic("copie")}</button><pre><code>${hl(String(c).replace(/\n$/, ""), lang)}</code></pre></div>`;

/* ---------- Markdown v2 ---------- */
/* liens : {{2.1}} · {{2.1|texte}} · {{ch3}} · {{module:2.1|texte}} (module = id v2) */
function liens(t, ctx){
  return t.replace(/\{\{(?:([a-z][a-z0-9-]*):)?(ch)?(\d+(?:\.\d+)?)(?:\|([^}]+))?\}\}/g, (m, mod, ch, id, txt) => {
    const module = mod || (ctx && ctx.module) || "";
    const nom = mod && ctx && ctx.nomModule ? ctx.nomModule(mod) : "";
    const lib = txt || (ch ? `ch. ${id}` : (nom ? `${esc(nom)} ${id}` : id));
    return `<a class="lien-notion${mod ? " autre-module" : ""}" href="#" data-module="${esc(module)}" ${ch ? `data-chapitre="${esc(id)}"` : `data-notion="${esc(id)}"`}>${lib}</a>`;
  });
}
function inline(t, ctx){
  const codes = [], maths = [];
  t = String(t == null ? "" : t)
    .replace(/`([^`\n]+)`/g, (_, c) => (codes.push(c), `\u0001${codes.length - 1}\u0001`))
    .replace(/\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/g, x => (maths.push(x), `\u0003${maths.length - 1}\u0003`));   // maths protégées (les * et _ du LaTeX)
  t = esc(t).replace(/\*\*([^*\n]+)\*\*/g, "<b>$1</b>").replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g, "$1<i>$2</i>");
  t = liens(t, ctx);
  return t.replace(/\u0003(\d+)\u0003/g, (_, k) => esc(maths[k])).replace(/\u0001(\d+)\u0001/g, (_, k) => `<code>${esc(codes[k])}</code>`);
}
/* encadrés refaits (filet coloré + fond teinté, pas de bandeau) : retenir · bloque · info */
const ENCADRES = {"à retenir": "retenir", "a retenir": "retenir", "retenir": "retenir", "piège": "bloque", "piege": "bloque", "attention": "bloque",
  "si tu bloques": "bloque", "astuce": "info", "méthode": "info", "exemple": "info", "remarque": "info", "depuis le c": "info"};
function encadre(lignes, ctx){
  const txt = lignes.map(l => l.replace(/^\s*>\s?/, "")).join("\n");
  const m = txt.match(/^\*\*([^*]+)\*\*\s*:?\s*/), cle = m ? m[1].trim().toLowerCase() : "", type = ENCADRES[cle] || "info";
  const titre = m && ENCADRES[cle] ? m[1].trim() : "";
  let corps = titre ? txt.slice(m[0].length) : txt;
  if(titre) corps = corps.charAt(0).toUpperCase() + corps.slice(1);
  return boite(type, titre, md(corps, ctx));
}
const boite = (type, titre, html) => `<div class="encadre ${type}">${titre ? `<div class="tete">${ic(type === "retenir" ? "retenir" : type === "bloque" ? "bloque" : "info")}${esc(titre)}</div>` : ""}${html}</div>`;
function tableau(lignes, ctx){
  const cel = l => l.trim().replace(/\\\|/g, "\u0004").replace(/^\||\|$/g, "").split("|").map(c => c.trim().replace(/\u0004/g, "|"));
  const sep = lignes[1] && /^\s*\|?\s*:?-{2,}/.test(lignes[1]);
  const tete = sep ? cel(lignes[0]) : null, corps = (sep ? lignes.slice(2) : lignes).map(cel);
  return `<div class="md-tableau"><table>${tete ? `<thead><tr>${tete.map(c => `<th>${inline(c, ctx)}</th>`).join("")}</tr></thead>` : ""}<tbody>${corps.map(r => `<tr>${r.map(c => `<td>${inline(c, ctx)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function md(s, ctx){
  if(Array.isArray(s)) s = s.join("\n");
  const blocs = [];
  const t = String(s == null ? "" : s)
    .replace(/```([\w-]*)\n?([\s\S]*?)```/g, (_, lang, c) => (blocs.push(blocCode(lang, c)), `\n\u0002${blocs.length - 1}\u0002\n`))
    .replace(/\$\$([\s\S]+?)\$\$/g, x => x.replace(/\n/g, " "));                // un $$…$$ sur plusieurs lignes reste un bloc
  const out = [];
  for(const para of t.split(/\n\s*\n/)){
    const lignes = para.split("\n").filter(l => l.trim() !== "");
    if(!lignes.length) continue;
    if(lignes.every(l => /^\s*>/.test(l))){ out.push(encadre(lignes, ctx)); continue; }
    let html = "", liste = "", texte = [], tab = [];
    const vider = () => { if(texte.length){ html += `<p>${texte.join("<br>")}</p>`; texte = []; } };
    const fermer = () => { if(liste){ html += `</${liste}>`; liste = ""; } };
    const finTab = () => { if(tab.length){ html += tableau(tab, ctx); tab = []; } };
    for(const l of lignes){
      const b = l.match(/^\u0002(\d+)\u0002$/), li = l.match(/^\s*[-•]\s+(.*)$/), ol = l.match(/^\s*\d+[.)]\s+(.*)$/), h = l.match(/^\s*#{2,4}\s+(.*)$/);
      if(/^\s*\|.*\|\s*$/.test(l)){ vider(); fermer(); tab.push(l); continue; }
      finTab();
      if(b){ vider(); fermer(); html += blocs[b[1]]; }
      else if(h){ vider(); fermer(); html += `<h4 class="md-h">${inline(h[1], ctx)}</h4>`; }
      else if(li || ol){ const tg = li ? "ul" : "ol"; vider(); if(liste !== tg){ fermer(); html += `<${tg}>`; liste = tg; } html += `<li>${inline((li || ol)[1], ctx)}</li>`; }
      else { fermer(); texte.push(inline(l, ctx)); }
    }
    finTab(); vider(); fermer();
    out.push(html);
  }
  return out.join("");
}

/* clic sur un lien de notion : événement « bic2:notion », le module décide (cours, carte, autre module…) */
document.addEventListener("click", e => {
  const a = e.target.closest && e.target.closest("a.lien-notion");
  if(a){ e.preventDefault(); a.dispatchEvent(new CustomEvent("bic2:notion", {bubbles: true, detail: {module: a.dataset.module, notion: a.dataset.notion || null, chapitre: a.dataset.chapitre || null}})); return; }
  const c = e.target.closest && e.target.closest("[data-copier]");
  if(c){ const code = c.parentElement.querySelector("pre code"); try{ navigator.clipboard.writeText(code ? code.textContent : ""); c.classList.add("ok"); setTimeout(() => c.classList.remove("ok"), 1200); }catch(_){} }
});

/* ---------- variantes : [[CLE]] remplacé partout (textes, rep, erreurs, depart, vals de figure) ---------- */
function sub(x, vals){
  if(!vals) return x;
  const f = v => typeof v === "string" ? v.replace(/\[\[(\w+)\]\]/g, (m, k) => vals[k] != null ? vals[k] : m)
    : Array.isArray(v) ? v.map(f) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, w]) => [k, f(w)])) : v;
  return f(x);
}

/* ---------- figures (FORMAT-V2 § 6) : moteur de schémas repris du lecteur v1 ---------- */
const SV = {
  ml(s){ s = String(s == null ? "" : s); const m = /^([A-Za-z])_?([A-Za-z0-9]{1,3})?$/.exec(s); if(!m) return esc(s);
    const b = m[2] || ""; return `<tspan class="mi">${m[1]}</tspan>` + (b ? `<tspan class="${/^\d+$/.test(b) ? "sb" : "sbi"}" dy="4">${esc(b)}</tspan>` : ""); },
  line: pts => `<polyline class="w" points="${pts.map(p => p.join(",")).join(" ")}"/>`,
  geo(x1, y1, x2, y2, L){ const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, cx = (x1 + x2) / 2, cy = (y1 + y2) / 2;
    return {cx, cy, h: Math.abs(dy) < Math.abs(dx), ang: Math.atan2(dy, dx) * 180 / Math.PI, leads: SV.line([[x1, y1], [cx - ux * L, cy - uy * L]]) + SV.line([[cx + ux * L, cy + uy * L], [x2, y2]])}; },
  labels(g, o, defLp){
    const lp = o.lp || defLp, anc = lp === "right" ? "start" : lp === "left" ? "end" : "middle", src = !!o.kind, dh = src ? 17 : 0;
    const lx = g.h ? g.cx : g.cx + (lp === "left" ? -1 : 1) * (src ? 24 : 14), ly = g.h ? (lp === "bottom" ? g.cy + 24 + dh : g.cy - 13 - dh - (o.kind === "I" ? 8 : 0)) : g.cy - 3;
    const vy = g.h ? (lp === "bottom" ? g.cy + 38 + dh : g.cy + 22 + dh) : g.cy + 13;
    return (o.label ? `<text x="${lx}" y="${ly}" text-anchor="${anc}">${SV.ml(o.label)}</text>` : "") + (o.val != null && o.val !== "" ? `<text class="val" x="${lx}" y="${vy}" text-anchor="${anc}">${esc(o.val)}</text>` : "");
  },
  R(x1, y1, x2, y2, o = {}){ const g = SV.geo(x1, y1, x2, y2, 20);
    return `<g class="comp" data-id="${esc(o.id || "")}">${g.leads}<rect class="body" x="-20" y="-7" width="40" height="14" transform="translate(${g.cx} ${g.cy}) rotate(${g.ang})"/>${SV.labels(g, o, g.h ? "top" : "right")}</g>`; },
  S(x1, y1, x2, y2, o = {}){ const g = SV.geo(x1, y1, x2, y2, 16), T = `transform="translate(${g.cx} ${g.cy}) rotate(${g.ang})"`;
    const inner = o.kind === "I" ? `<g ${T}><line class="w" x1="0" y1="-16" x2="0" y2="16"/><line class="w" x1="-9" y1="-25" x2="8" y2="-25"/><path class="node" d="M13,-25 L6,-29 L6,-21Z"/></g>`
      : `<g ${T}><line class="w" x1="-10" y1="0" x2="7" y2="0"/><path class="node" d="M13,0 L5,-4.5 L5,4.5Z"/></g>`;
    return `<g class="comp src" data-id="${esc(o.id || "")}">${g.leads}<circle class="body" cx="${g.cx}" cy="${g.cy}" r="16"/>${inner}${SV.labels(g, Object.assign({kind: "E"}, o), g.h ? "top" : "left")}</g>`; },
  arrow(x1, y1, x2, y2, lab, lx, ly){ const a = Math.atan2(y2 - y1, x2 - x1), s = 7;
    return `<g class="fl"><line class="arr" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><path class="arrh" d="M${x2},${y2} L${x2 - s * Math.cos(a - .45)},${y2 - s * Math.sin(a - .45)} L${x2 - s * Math.cos(a + .45)},${y2 - s * Math.sin(a + .45)}Z"/>`
      + (lab ? `<text x="${lx == null ? (x1 + x2) / 2 : lx}" y="${ly == null ? Math.min(y1, y2) - 8 : ly}" text-anchor="middle">${SV.ml(lab)}</text>` : "") + `</g>`; },
  rendre(sc, etat = {}){
    if(!sc) return "";
    let base = sc;
    if(sc.modele){ const f = EXT.schemas[sc.modele]; if(!f) return `<p class="petit">(schéma « ${esc(sc.modele)} » indisponible)</p>`; base = f(sc.vals || {}); }
    const st = Object.assign({surligne: [], eteint: [], court: []}, sc.modele ? {surligne: sc.surligne || [], eteint: sc.eteint || [], court: sc.court || []} : {}, etat);
    if(typeof base.svg === "function") return `<div class="schema"><svg class="circ" viewBox="${esc(base.vb || "0 0 460 215")}" role="img" aria-label="Schéma">${base.svg(st)}</svg></div>`;
    const inL = (l, id) => id && (l || []).includes(id);
    const marque = (s, id) => { if(inL(st.surligne, id)) s = s.replace('class="comp', 'class="comp hl'); if(inL(st.eteint, id)) s = s.replace('class="comp', 'class="comp dim'); return s; };
    const parts = (base.el || []).map(e => {
      const [t, ...a] = e, o = (t === "R" || t === "S") ? (a[4] || {}) : {};
      if(t === "w") return SV.line(a[0]);
      if(t === "n") return `<circle class="node" cx="${a[0]}" cy="${a[1]}" r="3.2"/>`;
      if(t === "t") return `<text x="${a[0]}" y="${a[1]}" text-anchor="${(a[3] && a[3].a) || "middle"}" class="${(a[3] && a[3].cls) || ""}">${SV.ml(a[2])}</text>`;
      if(t === "a") return SV.arrow(...a);
      if(t === "g") return `<g class="gnd"><line class="w" x1="${a[0]}" y1="${a[1]}" x2="${a[0]}" y2="${a[1] + 6}"/><line class="w" x1="${a[0] - 11}" y1="${a[1] + 6}" x2="${a[0] + 11}" y2="${a[1] + 6}"/><line class="w" x1="${a[0] - 6}" y1="${a[1] + 11}" x2="${a[0] + 6}" y2="${a[1] + 11}"/></g>`;
      if(t === "c") return `<polyline class="${esc((a[1] && a[1].cls) || "tr")}" points="${a[0].map(p => p.join(",")).join(" ")}"/>`;
      if(t === "p") return `<polygon class="${esc((a[1] && a[1].cls) || "aire")}" points="${a[0].map(p => p.join(",")).join(" ")}"/>`;
      if(t === "o") return `<circle class="${esc((a[3] && a[3].cls) || "cercle")}" cx="${a[0]}" cy="${a[1]}" r="${a[2]}"/>`;
      if(t === "B"){ const ob = a[5] || {}; return marque(`<g class="comp" data-id="${esc(ob.id || "")}"><rect class="body" x="${a[0]}" y="${a[1]}" width="${a[2]}" height="${a[3]}" rx="4"/><text x="${a[0] + a[2] / 2}" y="${a[1] + a[3] / 2 + 4}" text-anchor="middle">${esc(a[4])}</text></g>`, ob.id); }
      if(t === "AO"){ const [x, y, oa = {}] = a, h = oa.haut === "+" ? ["+", "−"] : ["−", "+"];
        return marque(`<g class="comp ao" data-id="${esc(oa.id || "")}"><path class="body" d="M${x},${y - 40} L${x},${y + 40} L${x + 80},${y} Z"/><text class="sg" x="${x + 12}" y="${y - 15}" text-anchor="middle">${h[0]}</text><text class="sg" x="${x + 12}" y="${y + 26}" text-anchor="middle">${h[1]}</text></g>`, oa.id); }
      if(t === "C"){ const o2 = a[4] || {}, g = SV.geo(a[0], a[1], a[2], a[3], 5), T = `transform="translate(${g.cx} ${g.cy}) rotate(${g.ang})"`;
        return marque(`<g class="comp" data-id="${esc(o2.id || "")}">${g.leads}<g ${T}><line class="w" x1="-5" y1="-13" x2="-5" y2="13"/><line class="w" x1="5" y1="-13" x2="5" y2="13"/></g>${SV.labels(g, o2, g.h ? "top" : "right")}</g>`, o2.id); }
      if(t === "D" || t === "L" || t === "AC"){ const o3 = a[4] || {}, g = SV.geo(a[0], a[1], a[2], a[3], t === "D" ? 10 : t === "L" ? 20 : 16), T = `transform="translate(${g.cx} ${g.cy}) rotate(${g.ang})"`;
        const corps = t === "D" ? `<g ${T}><path class="body" d="M-10,-10 L10,0 L-10,10Z"/><polyline class="w" points="${o3.zener ? "6,-13 10,-10 10,10 14,13" : "10,-10 10,10"}"/>${o3.led ? `<path class="w" d="M2,-14 l7,-8 m-5,0 h5 v5 M9,-10 l7,-8 m-5,0 h5 v5"/>` : ""}</g>`
          : t === "L" ? `<path class="w" ${T} d="M-20,0 a5,6 0 0 1 10,0 a5,6 0 0 1 10,0 a5,6 0 0 1 10,0 a5,6 0 0 1 10,0"/>`
          : `<circle class="body" cx="${g.cx}" cy="${g.cy}" r="16"/><path class="w" ${T} d="M-9,0 q4.5,-9 9,0 t9,0"/>`;
        return marque(`<g class="comp${t === "AC" ? " src" : ""}" data-id="${esc(o3.id || "")}">${g.leads}${corps}${SV.labels(g, t === "AC" ? Object.assign({kind: "E"}, o3) : o3, g.h ? "top" : t === "AC" ? "left" : "right")}</g>`, o3.id); }
      if(inL(st.court, o.id)){ const g = SV.geo(a[0], a[1], a[2], a[3], 0); return SV.line([[a[0], a[1]], [a[2], a[3]]]) + `<text class="val" x="${g.h ? g.cx : g.cx - 10}" y="${g.h ? g.cy - 8 : g.cy}" text-anchor="${g.h ? "middle" : "end"}">${esc((o.label || "").replace(/_/g, ""))} = 0</text>`; }
      return marque(t === "R" ? SV.R(...a) : t === "S" ? SV.S(...a) : "", o.id);
    });
    return `<div class="schema"><svg class="circ" viewBox="${esc(base.vb || "0 0 460 215")}" role="img" aria-label="Schéma du circuit">${parts.join("")}</svg></div>`;
  }
};
/* extensions v1 d'un module (schémas, générateurs, labos), chargées une fois et fusionnées */
const EXT = {schemas: {}, generateurs: {}, labos: {}, tete: false};
const charges = {};
function chargerScript(src){ return new Promise(ok => { const s = document.createElement("script"); s.src = src; s.onload = () => ok(true); s.onerror = () => ok(false); document.head.appendChild(s); }); }
async function extensions(sources){
  for(const id of sources || []){
    if(charges[id]) { await charges[id]; continue; }
    charges[id] = (async () => {
      const avant = window.EXT_MODULE; window.EXT_MODULE = null;
      await chargerScript(`${RACINE}../modules/${id}.js${V}`);
      const x = window.EXT_MODULE || {}; window.EXT_MODULE = avant;
      for(const k of ["schemas", "generateurs", "labos"]) Object.assign(EXT[k], x[k] || {});
      if(x.tete) EXT.tete = true;
    })();
    await charges[id];
  }
  return EXT;
}
/* figure : fig = déclaration (notion, item) ; etat = état d'un écran ou d'une étape (surligne, eteint, court…) */
function figure(fig, etat){
  if(!fig) return "";
  const st = etat && typeof etat === "object" ? etat : {};
  switch(fig.type){
    case "image": return `<figure class="fig"><img src="${esc(fig.src)}" alt="${esc(fig.alt || "")}" loading="lazy"></figure>`;
    case "svg": return `<figure class="fig fig-svg">${String(fig.code || "").replace(/<script[\s\S]*?<\/script>/gi, "")}</figure>`;
    case "texte": return `<figure class="fig fig-texte"><span>${esc(fig.label || "")}</span></figure>`;
    case "labo": return `<div class="labo" data-labo="${esc(fig.id)}"></div>`;
    case "modele": default: return fig.modele || fig.el ? SV.rendre(Object.assign({}, fig), st) : "";
  }
}
function monterLabos(el){
  (el || document).querySelectorAll(".labo[data-labo]:not([data-monte])").forEach(b => {
    b.dataset.monte = "1"; const f = EXT.labos[b.dataset.labo];
    if(!f){ b.innerHTML = `<p class="petit">(labo « ${esc(b.dataset.labo)} » indisponible)</p>`; return; }
    try{ f(b, {SV, esc, fmt, ic: n => ic({check: "check", target: "cible"}[n] || n)}); maths(b); }catch(_){ b.textContent = "(labo indisponible)"; }
  });
}
/* rend un bloc de texte riche dans un élément (Markdown + maths + labos) */
function remplir(el, html){ el.innerHTML = html; maths(el); monterLabos(el); return el; }

Object.assign(P, {esc, norm, fmt, ic, calme, racine: RACINE, version: V, md, inline, boite, hl, hlC, hlPHP, maths, tex, chargerKatex, sub, SV, EXT, extensions, figure, monterLabos, remplir, chargerScript});
})();

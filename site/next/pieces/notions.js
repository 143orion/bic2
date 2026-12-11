/* =====================================================================
   BIC2.exe v2 — next/pieces/notions.js : pièces autour des notions (partagées)
   claude/REFONTE.md (Vision du 10 déc.) · FORMAT-V2 § 3 (notion, brique), § 4 (zone Contrôles)
   - fiche(n, ctx)                 : une notion lisible seule (corps, figure, À quoi ça sert, Si tu bloques)
   - followAlong.monter(el, o)     : Pas à pas façon W3Schools (écrans courts + mini-exercices où l'on
                                     produit) ; mini-exercice → journal {q, ok, s} (2 XP à la 1re réussite)
   - carte.monter(el, o)           : carte des notions, une colonne par chapitre ; au survol / clic,
                                     prérequis (orange) et ce que ça prépare (violet), reliés par des traits ;
                                     panneau : S'appuie sur · Prépare · Lire · Comprendre · S'entraîner
   - recherche.monter(el, o)       : dans le module (la notion, puis celles qui s'appuient dessus, puis les
                                     exos qui la mobilisent) + ligne « Aussi dans : … » (autres modules,
                                     chargés au premier caractère tapé) — décision d'Adam du 11 déc.
   - controles.monter(el, o)       : zone Contrôles, CACHÉE si vide (matière du prof seulement)
   Chaque module dispose et habille ces pièces (aucune mise en page imposée) ; les actions
   remontent par des fonctions de rappel (surAction, surNotion, surLancer…).
   ===================================================================== */
(() => {
"use strict";
const P = window.BIC2_PIECES, {esc, md, maths, ic, figure, norm, monterLabos} = P;
const ligne = (s, ctx) => md(s, ctx).replace(/^<p>|<\/p>$/g, "");
const indexer = chapitres => {
  const notions = {}, ordre = [], chap = {};
  for(const ch of chapitres || []) if(ch) for(const n of ch.notions || []){ notions[n.id] = n; ordre.push(n.id); chap[n.id] = ch; }
  const prepare = {}; for(const id of ordre) for(const p of notions[id].pre || []) (prepare[p] || (prepare[p] = [])).push(id);
  return {notions, ordre, chap, prepare};
};

/* ---------- fiche d'une notion ---------- */
function fiche(n, ctx = {}){
  if(!n) return "";
  const b = n.bloques || {};
  return `<article class="notion" data-n="${esc(n.id)}">
    <h3 class="notion-titre"><span class="notion-num num">${esc(n.id)}</span>${ligne(n.titre, ctx)}</h3>
    ${n.sert ? `<p class="notion-sert">${ligne(n.sert, ctx)}</p>` : ""}
    ${n.figure ? figure(n.figure) : ""}
    <div class="notion-corps">${md(n.corps, ctx)}</div>
    ${b.rappel || b.autre ? `<details class="encadre bloque notion-bloque"><summary class="tete">${ic("bloque")}Si tu bloques</summary>${b.rappel ? md(b.rappel, ctx) : ""}${b.autre ? `<p class="notion-autre-tete">Autre façon de voir :</p>${md(b.autre, ctx)}` : ""}</details>` : ""}
  </article>`;
}

/* ---------- follow along (Pas à pas) ---------- */
const followAlong = {
  monter(el, o){
    const n = o.notion, ctx = {module: o.module, nomModule: o.nomModule};
    const ecrans = [].concat(n.sert ? [{titre: "À quoi ça sert", texte: n.sert, sert: true}] : [], n.pasapas || []);
    let i = 0;
    el.classList.add("pas-a-pas");
    const peindre = async () => {
      const e = ecrans[i];
      el.innerHTML = `<div class="pap">
        <header class="pap-tete"><span class="notion-num num">${esc(n.id)}</span><b>${ligne(n.titre, ctx)}</b><span class="lx-espace"></span>
          <span class="pap-points" aria-label="Écran ${i + 1} sur ${ecrans.length}">${ecrans.map((x, k) => `<i class="${k === i ? "on" : k < i ? "fait" : ""}"></i>`).join("")}</span></header>
        <h4 class="pap-titre">${ligne(e.titre || "", ctx)}</h4>
        ${e.figure && n.figure ? `<div class="pap-fig">${figure(n.figure, e.figure)}</div>` : ""}
        <div class="pap-texte${e.sert ? " pap-sert" : ""}">${md(e.texte, ctx)}</div>
        ${e.q ? `<div class="pap-q"><div class="lx-question">${md(e.q.question, ctx)}</div><div class="lx-champ"></div><div class="retour" aria-live="polite"></div><div class="lx-solution" hidden></div><div class="lx-recours"><button type="button" class="btn btn-contour" data-pap="valider">Vérifier</button></div></div>` : ""}
        <nav class="pap-nav"><button type="button" class="btn btn-discret" data-pap="prec" ${i ? "" : "disabled"}>${ic("retour")}Précédent</button><span class="lx-espace"></span>
          ${i < ecrans.length - 1 ? `<button type="button" class="btn btn-plein" data-pap="suiv">Suivant${ic("fleche")}</button>` : `<button type="button" class="btn btn-plein" data-pap="fin">Terminer</button>`}</nav>
      </div>`;
      maths(el); monterLabos(el);
      if(!P.calme()) el.querySelector(".pap").classList.add("entre");
      if(e.q){
        const zone = el.querySelector(".pap-q");
        const ch = await P.rep.creer(zone.querySelector(".lx-champ"), e.q.rep, {question: e.q.question, ctx, surValider: () => verifier()});
        if(ch.remplaceQuestion) zone.querySelector(".lx-question").innerHTML = "";
        const verifier = async () => {
          if(zone.dataset.clos || ch.vide()) return;
          const r = await ch.corriger(e.q.erreurs);
          o.journal && o.journal.ajouter({q: e.q.id, ok: r.ok ? 1 : 0, s: r.score});
          const ret = zone.querySelector(".retour"); ret.className = "retour " + (r.ok ? "juste" : r.score > 0 ? "partiel" : "faux");
          ret.innerHTML = (r.ok ? "Juste." : "Pas tout à fait.") + (r.msg ? " " + ligne(r.msg, ctx) : ""); maths(ret);
          if(r.ok || ++zone._essais >= 2){ zone.dataset.clos = "1"; ch.figer(); const s = zone.querySelector(".lx-solution"); s.hidden = false; s.innerHTML = e.q.corrige ? md(e.q.corrige, ctx) : (r.ok ? "" : ch.solution()); maths(s); zone.querySelector("[data-pap=valider]").remove(); }
        };
        zone._essais = 0; zone.querySelector("[data-pap=valider]").onclick = verifier;
      }
    };
    el.onclick = ev => { const b = ev.target.closest("[data-pap]"); if(!b) return;
      if(b.dataset.pap === "prec" && i > 0){ i--; peindre(); } else if(b.dataset.pap === "suiv"){ i++; peindre(); } else if(b.dataset.pap === "fin") o.surFin && o.surFin(n.id); };
    peindre();
    return {aller(k){ i = Math.max(0, Math.min(ecrans.length - 1, k)); peindre(); }, nombre: ecrans.length};
  }
};

/* ---------- carte des notions ---------- */
const carte = {
  monter(el, o){
    const I = indexer(o.chapitres), ctx = {module: o.module, nomModule: o.nomModule};
    let sel = o.actuelle && I.notions[o.actuelle] ? o.actuelle : I.ordre[0];
    el.classList.add("carte-notions");
    el.innerHTML = `<div class="cn-defile"><div class="cn-colonnes">${(o.chapitres || []).filter(Boolean).map(ch => `<section class="cn-col"><h4>${esc(ch.titre)}</h4>${(ch.notions || []).map(n =>
      `<button type="button" class="cn-n" data-n="${esc(n.id)}"><span class="num">${esc(n.id)}</span><span>${ligne(n.titre, ctx)}</span></button>`).join("")}</section>`).join("")}</div><svg class="cn-traits" aria-hidden="true"></svg></div>
      <div class="cn-panneau" aria-live="polite"></div>`;
    maths(el);
    const def = el.querySelector(".cn-defile"), svg = el.querySelector(".cn-traits");
    const surligner = id => {
      const pre = new Set((I.notions[id] && I.notions[id].pre) || []), prep = new Set(I.prepare[id] || []);
      el.querySelectorAll(".cn-n").forEach(b => { const n = b.dataset.n; b.classList.toggle("sel", n === id); b.classList.toggle("pre", pre.has(n)); b.classList.toggle("prep", prep.has(n)); b.classList.toggle("loin", !!id && n !== id && !pre.has(n) && !prep.has(n)); });
      const r0 = def.querySelector(".cn-colonnes").getBoundingClientRect(), centre = b => { const r = b.getBoundingClientRect(); return [r.left - r0.left + r.width / 2, r.top - r0.top + r.height / 2]; };
      const de = el.querySelector(`.cn-n[data-n="${CSS.escape(id)}"]`); if(!de){ svg.innerHTML = ""; return; }
      const [x0, y0] = centre(de);
      svg.setAttribute("width", def.scrollWidth); svg.setAttribute("height", def.querySelector(".cn-colonnes").offsetHeight);
      svg.innerHTML = [...pre].map(p => ["pre", p]).concat([...prep].map(p => ["prep", p])).map(([c, n]) => {
        const b = el.querySelector(`.cn-n[data-n="${CSS.escape(n)}"]`); if(!b) return ""; const [x1, y1] = centre(b), mx = (x0 + x1) / 2;
        return `<path class="${c}" d="M${x0},${y0} C${mx},${y0} ${mx},${y1} ${x1},${y1}"/>`; }).join("");
    };
    const panneau = id => {
      const n = I.notions[id]; if(!n) return;
      const lien = x => `<button type="button" class="cn-lien" data-n="${esc(x)}"><span class="num">${esc(x)}</span> ${ligne(I.notions[x] ? I.notions[x].titre : x, ctx)}</button>`;
      el.querySelector(".cn-panneau").innerHTML = `<div class="cn-p-titre"><span class="notion-num num">${esc(id)}</span><b>${ligne(n.titre, ctx)}</b></div>
        <div class="cn-p-liens"><div><small>S'appuie sur</small>${(n.pre || []).filter(x => I.notions[x]).map(lien).join("") || `<span class="mut">rien</span>`}</div><div><small>Prépare</small>${(I.prepare[id] || []).map(lien).join("") || `<span class="mut">rien</span>`}</div></div>
        <div class="cn-p-actions"><button type="button" class="btn btn-contour" data-act="lire">Lire</button>${(n.pasapas || []).length ? `<button type="button" class="btn btn-contour" data-act="comprendre">Comprendre</button>` : ""}<button type="button" class="btn btn-plein" data-act="entrainer">S'entraîner</button></div>`;
      maths(el.querySelector(".cn-panneau"));
    };
    const choisir = (id, centrer) => { sel = id; surligner(id); panneau(id); if(centrer){ const b = el.querySelector(`.cn-n[data-n="${CSS.escape(id)}"]`); if(b) b.scrollIntoView({block: "nearest", inline: "center", behavior: P.calme() ? "auto" : "smooth"}); } };
    el.addEventListener("click", e => {
      const b = e.target.closest(".cn-n, .cn-lien"); if(b){ choisir(b.dataset.n, b.classList.contains("cn-lien")); return; }
      const a = e.target.closest("[data-act]"); if(a && o.surAction) o.surAction(a.dataset.act, sel);
    });
    el.addEventListener("pointerover", e => { const b = e.target.closest(".cn-n"); if(b && matchMedia("(hover:hover)").matches) surligner(b.dataset.n); });
    el.addEventListener("pointerleave", () => surligner(sel));
    def.addEventListener("wheel", e => { if(Math.abs(e.deltaY) > Math.abs(e.deltaX) && def.scrollWidth > def.clientWidth){ e.preventDefault(); def.scrollLeft += e.deltaY; } }, {passive: false});
    requestAnimationFrame(() => choisir(sel, true));
    addEventListener("resize", () => el.isConnected && surligner(sel));
    return {choisir};
  }
};

/* ---------- recherche ---------- */
function chercher(chapitres, q, ctxItems){
  const I = indexer(chapitres), t = norm(q).replace(/\$/g, "");
  if(t.length < 2) return {notions: [], appuis: [], exos: []};
  const brut = s => norm(String(s || "").replace(/\$|\\[a-z]+|[{}_^]/gi, " "));
  const score = n => brut(n.titre).includes(t) ? 2 : brut(n.corps).includes(t) ? 1 : 0;
  const trouvees = I.ordre.map(id => [id, score(I.notions[id])]).filter(x => x[1]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  const fortes = trouvees.filter(id => score(I.notions[id]) === 2), base = fortes.length ? fortes : trouvees.slice(0, 3);
  const appuis = [...new Set(base.flatMap(id => I.prepare[id] || []))].filter(id => !trouvees.includes(id));
  const set = new Set(base), exos = [];
  for(const ch of chapitres || []) if(ch) for(const it of ch.items || []){
    if(it.retire) continue;
    const ns = new Set([it.notion].concat(...(it.etapes || []).map(e => e.notions || [])));
    if([...ns].some(x => set.has(x)) || (it.titre && brut(it.titre).includes(t))) exos.push(it);
  }
  return {notions: trouvees, appuis, exos, I};
}
const recherche = {
  monter(el, o){
    const ctx = {module: o.module, nomModule: o.nomModule};
    el.classList.add("recherche");
    el.innerHTML = `<div class="champ rech-champ">${ic("loupe")}<input type="search" placeholder="Chercher une notion (ex. Thévenin)" aria-label="Chercher dans le module" ${P.rep ? P.rep.attrsSaisie : ""}></div><div class="rech-res" hidden></div>`;
    const inp = el.querySelector("input"), res = el.querySelector(".rech-res");
    let autres = null, t = 0;
    const peindre = async () => {
      const q = inp.value.trim();
      if(q.length < 2){ res.hidden = true; res.innerHTML = ""; return; }
      const r = chercher(o.chapitres, q);
      if(!autres && o.autres) autres = o.autres().catch(() => []);
      const n = id => `<button type="button" class="rech-l" data-n="${esc(id)}"><span class="num">${esc(id)}</span>${ligne(r.I.notions[id].titre, ctx)}</button>`;
      res.innerHTML = (r.notions.length ? `<div class="rech-g"><small>Notions</small>${r.notions.slice(0, 6).map(n).join("")}</div>` : `<p class="petit">Rien dans ce module.</p>`)
        + (r.appuis.length ? `<div class="rech-g"><small>S'appuient dessus</small>${r.appuis.slice(0, 6).map(n).join("")}</div>` : "")
        + (r.exos.length ? `<div class="rech-g"><small>Exos qui la mobilisent</small><button type="button" class="rech-l" data-exos="${esc(r.exos.map(x => x.id).join(","))}">${r.exos.length} exo${r.exos.length > 1 ? "s" : ""}${ic("fleche")}</button></div>` : "")
        + `<div class="rech-autres"></div>`;
      res.hidden = false; maths(res);
      const ax = await autres;
      if(inp.value.trim() !== q || !ax) return;
      const hors = ax.map(m => ({m, n: chercher(m.chapitres, q).notions.length})).filter(x => x.n);
      const z = res.querySelector(".rech-autres");
      if(z && hors.length) z.innerHTML = `<small>Aussi dans :</small> ${hors.map(x => `<a href="#" class="rech-mod" data-module="${esc(x.m.module)}" data-q="${esc(q)}">${esc(x.m.nom)} (${x.n})</a>`).join(" · ")}`;
    };
    inp.addEventListener("input", () => { clearTimeout(t); t = setTimeout(peindre, 120); });
    inp.addEventListener("keydown", e => { if(e.key === "Escape"){ inp.value = ""; peindre(); } });
    res.addEventListener("click", e => {
      const b = e.target.closest("[data-n]"); if(b){ o.surNotion && o.surNotion(b.dataset.n); return; }
      const x = e.target.closest("[data-exos]"); if(x){ o.surExos && o.surExos(x.dataset.exos.split(",")); return; }
      const m = e.target.closest(".rech-mod"); if(m){ e.preventDefault(); o.surModule && o.surModule(m.dataset.module, m.dataset.q); }
    });
    return {chercher: q => { inp.value = q; return peindre(); }};
  }
};

/* ---------- zone Contrôles : cachée si vide ---------- */
const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
const controles = {
  monter(el, o){
    const liste = (o.controles || []).filter(c => c && c.source);
    if(!liste.length){ el.hidden = true; el.innerHTML = ""; return null; }
    const ctx = {module: o.module, nomModule: o.nomModule}, ch = {}, br = {};
    for(const c of o.chapitres || []) if(c){ ch["ch" + c.ordre] = c; for(const b of c.briques || []) br[b.id] = Object.assign({_ch: c}, b); }
    const lib = ref => ch[ref] ? `Ch. ${ch[ref].ordre} · ${esc(ch[ref].titre)}` : br[ref] ? esc(br[ref]._ch.titre) : esc(ref);   // une brique se montre par son chapitre (briques internes)
    const uniques = refs => { const vus = new Set(); return refs.filter(r => { const l = lib(r); if(vus.has(l)) return false; vus.add(l); return true; }); };
    const dateF = d => { const x = new Date(d + "T12:00:00"); return isNaN(x) ? esc(d) : `${x.getDate()} ${MOIS[x.getMonth()]} ${x.getFullYear()}`; };
    el.hidden = false; el.classList.add("controles");
    el.innerHTML = liste.map(c => `<article class="ctl" data-c="${esc(c.id)}">
      <header><h4>${ligne(c.titre, ctx)}</h4>${c.date ? `<span class="ctl-date">${dateF(c.date)}</span>` : ""}</header>
      <p class="ctl-source petit">${ligne(c.source, ctx)}</p>
      ${c.consignes ? `<p class="ctl-consignes">${ligne(c.consignes, ctx)}</p>` : ""}
      ${(c.programme || []).length ? `<div class="ctl-prog"><small>Programme</small>${uniques(c.programme).map(r => `<button type="button" class="ctl-chip" data-prog="${esc(r)}">${lib(r)}</button>`).join("")}</div>` : ""}
      <div class="ctl-actions">${c.sujet && (c.sujet.items || []).length ? `<button type="button" class="btn btn-plein" data-lancer="dst">${ic("chrono")}Sujet en conditions réelles</button>` : ""}${(c.items || []).length ? `<button type="button" class="btn btn-contour" data-lancer="variantes">S'entraîner sur les variantes</button>` : ""}</div>
    </article>`).join("");
    maths(el);
    el.onclick = e => {
      const a = e.target.closest("[data-lancer]"), c = a && liste.find(x => x.id === a.closest(".ctl").dataset.c);
      if(a && c && o.surLancer) return o.surLancer(a.dataset.lancer === "dst" ? {controle: c, items: c.sujet.items, dst: {duree: c.sujet.duree, titre: c.titre}} : {controle: c, items: c.items});
      const p = e.target.closest("[data-prog]"); if(p && o.surProgramme) o.surProgramme(p.dataset.prog);
    };
    return {liste};
  }
};

P.notions = {fiche, indexer, chercher};
P.followAlong = followAlong;
P.carte = carte;
P.recherche = recherche;
P.controles = controles;
})();

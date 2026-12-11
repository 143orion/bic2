/* =====================================================================
   BIC2.exe v2 — next/ext/rep/dom.js : réponse `dom` (extension partagée, encore jamais utilisée)
   FORMAT-V2 § 5 : { tests: [ { sel, nb?, existe?, texte?, attr?, style?, msg? } ] }
   Aperçu dans une iframe sans scripts ; crédit partiel = part des tests passés.
   ===================================================================== */
(() => {
"use strict";
const P = window.BIC2_PIECES, {esc, norm} = P, {R} = P.rep;
const apercu = (fr, html) => new Promise(ok => { if(!fr) return ok(); const t = setTimeout(ok, 800); fr.onload = () => { clearTimeout(t); ok(); }; fr.srcdoc = html; });
P.rep.types.dom = {
  cle: null, avec: (rep, si) => ({tests: [].concat(si)}),
  html: (rep, o) => `<textarea class="rep-entree rep-zone code-simple" rows="6" ${P.rep.attrsSaisie} placeholder="<h1>…</h1>" aria-label="Ton code HTML">${esc(o.depart || rep.depart || "")}</textarea><small class="aide">Aperçu en direct (scripts désactivés)</small><iframe class="dom-apercu" sandbox="allow-same-origin" title="Aperçu de ton code"></iframe>`,
  brancher(el, rep, o){
    const z = el.querySelector(".rep-entree"), fr = el.querySelector("iframe"); let t = 0; o._fr = fr;
    z.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => apercu(fr, z.value), 300); }); apercu(fr, z.value);
    z.addEventListener("keydown", e => { if(e.key === "Tab" && !e.shiftKey){ e.preventDefault(); z.setRangeText("  ", z.selectionStart, z.selectionEnd, "end"); } });
    return {lire: () => z.value, vide: v => !String(v).trim(), focus: () => { if(!P.rep.petitEcran()) z.focus(); }};
  },
  async verifier(rep, val, o){
    let doc = null, win = null;
    if(o._fr && !o.sonde){ await apercu(o._fr, val); try{ doc = o._fr.contentDocument; win = o._fr.contentWindow; }catch(_){} }
    if(!doc || !doc.body){ doc = new DOMParser().parseFromString(val, "text/html"); win = null; }
    const tests = rep.tests || [], echecs = [];
    for(const t of tests){
      let els; try{ els = [...doc.querySelectorAll(t.sel)]; }catch(_){ echecs.push(t.msg || "Sélecteur invalide dans la banque : " + t.sel); continue; }
      const q = "« " + t.sel + " »";
      if(t.nb != null){ if(els.length !== +t.nb){ echecs.push(t.msg || `Il faut ${t.nb} élément(s) ${q}, j'en trouve ${els.length}.`); continue; } }
      else if(t.existe === false){ if(els.length) echecs.push(t.msg || `Il ne devrait pas y avoir d'élément ${q}.`); continue; }
      else if(!els.length){ echecs.push(t.msg || `Aucun élément ${q}.`); continue; }
      if(t.texte != null && !els.some(e => norm(e.textContent).includes(norm(t.texte)))){ echecs.push(t.msg || `${q} devrait contenir « ${t.texte} ».`); continue; }
      if(t.attr && !Object.entries(t.attr).every(([k, v]) => els.some(e => e.hasAttribute(k) && (v === true || norm(e.getAttribute(k)) === norm(v))))){ echecs.push(t.msg || `${q} : attribut attendu manquant.`); continue; }
      if(t.style && win){ const s = doc.createElement("span"); doc.body.appendChild(s);
        const ok = Object.entries(t.style).every(([p, v]) => { s.style.setProperty(p, v); const voulu = win.getComputedStyle(s).getPropertyValue(p); s.style.removeProperty(p); return els.some(e => win.getComputedStyle(e).getPropertyValue(p) === voulu); });
        s.remove(); if(!ok){ echecs.push(t.msg || `${q} : style attendu manquant.`); continue; } }
    }
    const n = tests.length || 1;
    return R((n - echecs.length) / n, echecs.length ? `${n - echecs.length}/${n} tests passés. ${echecs[0]}` : "");
  },
  solution: () => ""
};
})();

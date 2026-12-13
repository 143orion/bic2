/* =====================================================================
   BIC2.exe v2 — next/admin.js : panneau admin v2 (claude/REFONTE.md, sous-tâche 7)
   Route #admin du hub (hub.js le charge à la demande, avec admin.css), admin seul :
   les règles Firestore refusent ces lectures et écritures à tout autre compte.
   Onglets : Classe (demandes + joueurs) · Calendrier · Modules · Annonces · Signalements.
   Retirés par rapport au panneau v1 (13 déc.) : réglages d'XP, historique, contestations,
   saisons, ordre / icône / XP des modules, placeholders (règles fixes du moteur v2).
   Mêmes collections que la v1, aucune nouvelle règle :
   - demandes/ (écoute tant que le panneau est ouvert), identites/, membres/, joueurs/,
     pseudos/ (via window.BIC2.acces, comme la v1) ; classement/ LU seulement (XP affichée) ;
   - calendrier/principal, remarques_cal/ ; config/annonce (+ champ fil) ; config/next
     (modules masqués) ; signalements/, decisions/, config/corrections ;
   - config/actuelle LU seulement (placeholders du menu des évals).
   Rien n'écrit le résumé de classement ni la fiche joueur d'Adam avant la bascule.
   Lectures : à l'ouverture du panneau, puis bouton ↻ (pas d'écoute en continu, sauf demandes/).
   ===================================================================== */
(() => {
"use strict";
let C = null, main = null, stopDemandes = null;
const S = {onglet: "classe", charge: false, edition: "", cal: {mode: "eval", mois: null, debut: "", fin: "", date: "", module: "", chs: []}, image: ""};
const L = {demandes: [], joueurs: {}, classement: {}, signalements: {}, remarques: {}, ids: {}, actuelle: null, titres: {}};
const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const A = () => window.BIC2 && window.BIC2.acces;
const ymd = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const dateFr = j => j ? new Date(j + "T12:00:00").toLocaleDateString("fr-FR", {weekday: "short", day: "numeric", month: "short"}) : "";
const depuis = t => { if(!t) return "—"; const m = (Date.now() - t) / 6e4; return m < 60 ? `il y a ${Math.max(1, Math.round(m))} min` : m < 1440 ? `il y a ${Math.round(m/60)} h` : `il y a ${Math.round(m/1440)} j`; };
const clone = o => JSON.parse(JSON.stringify(o || {}));
const une = q => q.lireUneFois ? q.lireUneFois() : q.get();
const pseudo = uid => (L.joueurs[uid] && L.joueurs[uid].pseudo) || ((L.demandes.find(d => d.uid === uid) || {}).pseudo) || uid.slice(0, 8) + "…";
const nomIdent = uid => { const i = L.ids[uid] || {}; return [i.prenom, i.nom].filter(Boolean).join(" "); };

/* ---------- petits outils d'interface ---------- */
function toast(txt){
  let t = document.querySelector(".adm-toast");
  if(!t){ t = document.createElement("div"); t.className = "adm-toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  t.textContent = txt; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 2600);
}
/* action à confirmer : 1er clic → « Sûr ? », 2e clic dans les 4 s → action */
function confirme(b){
  if(b.dataset.sur === "1") return true;
  b.dataset.sur = "1"; b._txt = b.textContent; b.textContent = b.dataset.question || "Sûr ?"; b.classList.add("sur");
  setTimeout(() => { if(b.isConnected && b.dataset.sur === "1"){ b.dataset.sur = ""; b.textContent = b._txt; b.classList.remove("sur"); } }, 4000);
  return false;
}
async function occupe(b, fn){
  if(b && b.disabled) return;
  if(b) b.disabled = true;
  try{ await fn(); }
  catch(e){ console.error(e); toast("Échec : " + (e.message || e.code || "erreur")); }
  finally{ if(b && b.isConnected) b.disabled = false; }
}
const copier = async txt => {
  try{ await navigator.clipboard.writeText(txt); }
  catch(e){ const a = document.createElement("textarea"); a.value = txt; document.body.appendChild(a); a.select(); document.execCommand("copy"); a.remove(); }
};

/* ---------- données ---------- */
async function lireTout(){
  const col = c => C.db.collection(c);
  const [js, cs, ss, rs] = await Promise.all(["joueurs", "classement", "signalements", "remarques_cal"].map(c => une(col(c)).catch(e => { console.warn(c, e); return {docs: []}; })));
  const versObj = s => { const o = {}; for(const d of s.docs) o[d.id] = d.data() || {}; return o; };
  L.joueurs = versObj(js); L.classement = versObj(cs); L.signalements = versObj(ss); L.remarques = versObj(rs);
  await identites(Object.keys(L.joueurs).concat(Object.keys(L.signalements), Object.keys(L.remarques)));
  S.charge = true;
}
async function identites(uids){
  const a = A(); if(!a) return;
  await Promise.all([...new Set(uids)].filter(u => !(u in L.ids)).map(async u => { try{ L.ids[u] = (await a.identite(u)) || {}; }catch(e){ L.ids[u] = {}; } }));
}
function ecouterDemandes(){
  const a = A(); if(!a || stopDemandes) return;
  let premiere = true;
  stopDemandes = a.ecouterDemandes(async ds => {
    if(!main || !main.isConnected){ arreter(); return; }
    L.demandes = ds; await identites(ds.map(d => d.uid));
    if(premiere){ premiere = false; if(ds.some(d => d.statut !== "refusee")) S.onglet = "classe"; }
    rendre();
  }, e => console.warn("demandes", e));
}
function arreter(){ if(stopDemandes){ try{ stopDemandes(); }catch(_){} stopDemandes = null; } }
const attente = () => L.demandes.filter(d => d.statut !== "refusee");
const listeSignalements = () => Object.entries(L.signalements).flatMap(([uid, d]) => (d.items || []).map(it => ({uid, it}))).sort((a, b) => (a.it.envoye || 0) - (b.it.envoye || 0));
const listeRemarques = () => Object.entries(L.remarques).flatMap(([uid, d]) => (d.items || []).map(it => ({uid, it}))).sort((a, b) => (b.it.envoye || 0) - (a.it.envoye || 0));

/* modules connus du calendrier : v1 (liste.json) + placeholders v1 + modules v2 sans équivalent v1 (ex. Modélisation & SQL) */
function modulesCal(){
  const v1 = (C.liste || []).filter(m => m && m.id).map(m => ({id: m.id, nom: m.nom, chapitres: m.chapitres || [], v: 1}));
  const ph = ((L.actuelle && L.actuelle.placeholders) || []).filter(p => p && p.id && !v1.some(m => m.id === p.id)).map(p => ({id: p.id, nom: p.nom, chapitres: [], v: 1, ph: true}));
  const connus = new Set(v1.map(m => m.id));
  const v2 = Object.entries(C.mj).filter(([id, d]) => !(d.sources || []).some(s => connus.has(s)) && !connus.has(id)).map(([id, d]) => ({id, nom: C.nomV2(id), chapitres: d.chapitres || [], v: 2}));
  return v1.concat(ph, v2);
}
const nomModule = id => { const m = modulesCal().find(x => x.id === id); return m ? m.nom : C.mj[id] ? C.nomV2(id) : id; };
async function titres(m){
  if(L.titres[m.id]) return L.titres[m.id];
  const base = m.v === 2 ? `${C.B}banques/${m.id}/` : `${C.B}../banques/${m.id}/`, t = {};
  await Promise.all(m.chapitres.map(ch => fetch(base + ch + ".json", {cache: "no-cache"}).then(r => r.ok ? r.json() : null).catch(() => null)
    .then(j => { if(j) t[ch] = (j.ordre != null ? j.ordre + ". " : "") + (j.titre || ch); })));
  return L.titres[m.id] = t;
}

/* =====================================================================
   RENDU
   ===================================================================== */
const ONGLETS = [["classe", "Classe"], ["calendrier", "Calendrier"], ["modules", "Modules"], ["annonces", "Annonces"], ["signalements", "Signalements"]];
function compteur(id){
  if(id === "classe") return attente().length;
  if(id === "calendrier") return listeRemarques().length;
  if(id === "signalements") return listeSignalements().length;
  return 0;
}
function rendre(){
  if(!main || !main.isConnected) return;
  const garde = {}; main.querySelectorAll("[data-garde]").forEach(x => garde[x.dataset.garde] = x.value);
  const tete = `<div class="adm-tete"><h1 class="titre-page">Admin</h1><button type="button" class="btn btn-discret" data-recharger title="Relire la base">↻ Relire</button></div>
    <nav class="adm-onglets" role="tablist" aria-label="Panneau admin">${ONGLETS.map(([id, nom]) => { const n = compteur(id);
      return `<button role="tab" type="button" data-onglet="${id}" aria-selected="${S.onglet === id}">${nom}${n ? `<span class="nb">${n}</span>` : ""}</button>`; }).join("")}</nav>`;
  const corps = !S.charge ? `<p class="petit">Lecture de la base…</p>`
    : {classe: vueClasse, calendrier: vueCalendrier, modules: vueModules, annonces: vueAnnonces, signalements: vueSignalements}[S.onglet]();
  main.innerHTML = tete + `<section class="adm-vue" data-vue="${S.onglet}">${corps}</section>`
    + `<p class="adm-ancien"><a href="${C.B}../admin.html">Ancien panneau (v1)</a> · réglages d'XP et contestations de l'ancien site, jusqu'à la bascule</p>`;
  main.querySelectorAll("[data-garde]").forEach(x => { if(garde[x.dataset.garde] != null) x.value = garde[x.dataset.garde]; });
  const nav = main.querySelector(".adm-onglets"), sel = nav.querySelector('[aria-selected="true"]');   // téléphone : l'onglet actif reste visible
  if(sel && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = sel.offsetLeft - nav.offsetLeft - (nav.clientWidth - sel.offsetWidth) / 2;
  if(S.onglet === "calendrier") peindreChapitres();
}

/* ---------- Classe : demandes + joueurs ---------- */
function identiteH(uid){
  const i = L.ids[uid] || {};
  if(S.edition === uid) return `<span class="adm-ident-edit"><input class="adm-champ" data-garde="prenom-${esc(uid)}" data-prenom value="${esc(i.prenom || "")}" maxlength="40" aria-label="Prénom"><input class="adm-champ" data-garde="nom-${esc(uid)}" data-nom value="${esc(i.nom || "")}" maxlength="40" aria-label="Nom"><button type="button" class="btn btn-discret" data-ident-ok="${esc(uid)}">OK</button></span>`;
  const n = nomIdent(uid);
  return `${esc(n || "—")}${i.prenom ? ` <button type="button" class="adm-crayon" data-ident="${esc(uid)}" title="Corriger le prénom et le nom" aria-label="Corriger le prénom et le nom">✎</button>` : ""}`;
}
function promoH(uid){
  const a = A(), i = L.ids[uid] || {};
  if(!a || !i.prenom) return esc(i.promo || "—");
  return `<select class="adm-champ" data-promo="${esc(uid)}" aria-label="Promo">${i.promo ? "" : `<option value="" selected disabled>—</option>`}${a.PROMOS.map(p => `<option${p === i.promo ? " selected" : ""}>${p}</option>`).join("")}</select>`;
}
function derniereActivite(uid){
  const j = Object.keys((L.classement[uid] && L.classement[uid].jours) || {}).filter(x => /^\d{4}-\d\d-\d\d$/.test(x)).sort().pop();
  if(!j) return {txt: "jamais", d: 1e9};
  const d = Math.round((new Date(ymd(new Date()) + "T12:00:00") - new Date(j + "T12:00:00")) / 864e5);
  return {txt: d <= 0 ? "aujourd'hui" : d === 1 ? "hier" : `il y a ${d} j`, d};
}
const xpTotale = uid => Math.round(Object.values((L.classement[uid] && L.classement[uid].jours) || {}).reduce((a, x) => a + Math.max(0, +(x && x.xp) || 0), 0));
function vueClasse(){
  const att = attente().sort((a, b) => (a.cree || 0) - (b.cree || 0));
  const ref = L.demandes.filter(d => d.statut === "refusee").sort((a, b) => (b.traite || 0) - (a.traite || 0));
  const dem = att.length ? `<div class="adm-liste">${att.map(d => { const i = L.ids[d.uid] || {};
    return `<div class="adm-ligne" data-demande="${esc(d.uid)}"><b class="adm-pseudo">${esc(String(d.pseudo || "").slice(0, 16))}</b><span>${identiteH(d.uid)}</span><span>${esc(i.promo || "—")}</span><span class="adm-mail">${esc(i.email || "—")}</span><span class="petit">${depuis(d.cree)}</span>
      <span class="adm-actions"><button type="button" class="btn btn-plein" data-valider="${esc(d.uid)}">Valider</button><button type="button" class="btn btn-contour adm-danger" data-refuser="${esc(d.uid)}" data-question="Refuser ?">Refuser</button></span></div>`; }).join("")}</div>`
    : `<p class="petit">Aucune demande en attente.</p>`;
  const refH = ref.length ? `<details class="adm-replie"><summary>${ref.length} demande${ref.length > 1 ? "s" : ""} refusée${ref.length > 1 ? "s" : ""}</summary><div class="adm-liste">${ref.slice(0, 20).map(d => { const i = L.ids[d.uid] || {};
    return `<div class="adm-ligne"><b class="adm-pseudo">${esc(d.pseudo)}</b><span>${esc(nomIdent(d.uid) || "—")}</span><span>${esc(i.promo || "—")}</span><span class="adm-mail">${esc(i.email || "—")}</span><span class="petit">refusée ${depuis(d.traite)}</span></div>`; }).join("")}</div></details>` : "";
  const js = Object.entries(L.joueurs).filter(([, j]) => j && typeof j.pseudo === "string")
    .map(([uid, j]) => ({uid, j, a: derniereActivite(uid)})).sort((x, y) => x.a.d - y.a.d || x.j.pseudo.localeCompare(y.j.pseudo));
  const joueurs = `<div class="adm-liste adm-joueurs">${js.map(({uid, j, a}) => { const i = L.ids[uid] || {};
    return `<div class="adm-ligne" data-joueur="${esc(uid)}"><b class="adm-pseudo">${esc(j.pseudo.slice(0, 24))}${uid === C.uid ? " · toi" : ""}</b><span>${identiteH(uid)}</span><span>${promoH(uid)}</span><span class="adm-mail">${esc(i.email || "—")}</span><span class="petit">${a.txt}</span><span class="num">${xpTotale(uid).toLocaleString("fr-FR")} XP</span>
      <span class="adm-actions">${uid === C.uid ? "" : `<button type="button" class="btn btn-discret adm-danger" data-retirer="${esc(uid)}" data-question="Retirer ? (re-clic)">Retirer l'accès</button>`}</span></div>`; }).join("")}</div>`;
  return `<h2 class="titre-section">Demandes d'accès</h2>${dem}${refH}
    <h2 class="titre-section">Joueurs · ${js.length}</h2>
    <p class="petit">Prénom, nom et e-mail : visibles par toi seul. Retirer l'accès efface le membre, la fiche, le résumé de classement, l'identité et le pseudo ; le journal privé reste (s'il revient, il retrouve sa progression).</p>${joueurs}`;
}

/* ---------- Calendrier ---------- */
function vueCalendrier(){
  const cal = C.cal, auj = ymd(new Date()), mods = modulesCal(), c = S.cal;
  if(!c.module || !mods.some(m => m.id === c.module)) c.module = (mods[0] || {}).id || "";
  const evs = cal.evals.slice().sort((a, b) => a.date < b.date ? -1 : 1), avenir = evs.filter(e => e.date >= auj), passees = evs.filter(e => e.date < auj);
  const ligneEv = e => `<div class="adm-ligne"><span class="num">${esc(dateFr(e.date))}</span><b>${esc(nomModule(e.module))}</b><span>${esc(e.nom || "—")}</span><span class="petit">${(e.chapitres || []).length ? (e.chapitres || []).length + " chapitre" + ((e.chapitres || []).length > 1 ? "s" : "") : "tout le module"}</span>
    <span class="adm-actions"><button type="button" class="btn btn-discret adm-danger" data-sup-eval="${esc(e.id || e.date + e.nom)}" data-question="Supprimer ?">supprimer</button></span></div>`;
  const rem = listeRemarques();
  const remH = rem.length ? `<h2 class="titre-section">Remarques de la classe</h2><div class="adm-liste">${rem.map(({uid, it}) => `<div class="adm-ligne"><b>${esc(pseudo(uid))}</b><span>${it.type === "manque" ? "Éval manquante" : "Mauvaise date"}${it.type === "date" ? ` · ${esc(it.nom || "?")} · ${esc(nomModule(it.m || ""))} · ${esc(dateFr(it.date))}` : ""}</span><span>${esc(it.texte || "")}</span><span class="petit">${depuis(it.envoye)}</span>
    <span class="adm-actions"><button type="button" class="btn btn-contour" data-rem-ok="${esc(uid)}" data-t="${esc(it.envoye)}">Traité ✓</button></span></div>`).join("")}</div>` : "";
  const vac = cal.vacances.slice().sort((a, b) => a.debut < b.debut ? -1 : 1);
  return `${remH}
    <h2 class="titre-section">Calendrier</h2>
    <div class="segments adm-mode" role="group" aria-label="Un clic sur un jour…"><button type="button" data-calmode="eval" aria-pressed="${c.mode === "eval"}">…choisit la date de l'éval</button><button type="button" data-calmode="vac" aria-pressed="${c.mode === "vac"}">…marque des vacances</button></div>
    <div class="adm-cal">${mois()}</div>
    ${c.mode === "eval" ? `<form class="adm-form" data-form="eval">
      <label>Date<input class="adm-champ" type="date" data-date value="${esc(c.date)}" required></label>
      <label>Module<select class="adm-champ" data-module>${mods.map(m => `<option value="${esc(m.id)}" ${m.id === c.module ? "selected" : ""}>${esc(m.nom)}${m.ph ? " (bientôt)" : m.v === 2 ? " (v2)" : ""}</option>`).join("")}</select></label>
      <label>Nom<input class="adm-champ" data-garde="eval-nom" data-nom-eval placeholder="DS1, CC2, partiel…" maxlength="40"></label>
      <fieldset class="adm-chapitres" data-chapitres><legend>Chapitres</legend></fieldset>
      <button type="submit" class="btn btn-plein">Ajouter l'éval</button></form>`
    : `<form class="adm-form" data-form="vac"><p class="petit">${!c.debut ? "Touche le 1er jour des vacances, puis le dernier." : !c.fin ? `Du ${esc(dateFr(c.debut))}… touche le dernier jour.` : `Du ${esc(dateFr(c.debut))} au ${esc(dateFr(c.fin))}`}</p>
      <label>Nom<input class="adm-champ" data-garde="vac-nom" data-nom-vac placeholder="Vacances de Noël" maxlength="40"></label>
      <button type="submit" class="btn btn-plein" ${c.debut ? "" : "disabled"}>Ajouter les vacances</button></form>`}
    <h2 class="titre-section">Évals à venir</h2>${avenir.length ? `<div class="adm-liste">${avenir.map(ligneEv).join("")}</div>` : `<p class="petit">Aucune.</p>`}
    ${passees.length ? `<details class="adm-replie"><summary>${passees.length} éval${passees.length > 1 ? "s" : ""} passée${passees.length > 1 ? "s" : ""}</summary><div class="adm-liste">${passees.reverse().map(ligneEv).join("")}</div></details>` : ""}
    <h2 class="titre-section">Vacances</h2>${vac.length ? `<div class="adm-liste">${vac.map((v, k) => `<div class="adm-ligne"><b>${esc(v.nom || "Vacances")}</b><span>${esc(dateFr(v.debut))} → ${esc(dateFr(v.fin))}</span><span class="adm-actions"><button type="button" class="btn btn-discret adm-danger" data-sup-vac="${esc(v.debut + "|" + v.fin)}" data-question="Supprimer ?">supprimer</button></span></div>`).join("")}</div>` : `<p class="petit">Aucune période (samedi et dimanche sont déjà neutres pour la série).</p>`}
    <p class="petit">La classe lit ce calendrier sur l'ancien site jusqu'à la bascule : les évals gardent les modules v1 (le hub v2 les ramène à ses modules). Chaque ajout ou suppression est enregistré tout de suite.</p>`;
}
function mois(){
  const c = S.cal, auj = ymd(new Date()), d0 = c.mois || (() => { const d = new Date(); d.setDate(1); return d; })(); c.mois = d0;
  const fin = c.fin || c.debut;
  let h = `<div class="adm-cal-nav"><button type="button" class="btn btn-discret" data-mois="-1" aria-label="Mois précédent">‹</button><button type="button" class="btn btn-discret" data-mois="1" aria-label="Mois suivant">›</button></div>`;
  for(let m = 0; m < 2; m++){
    const d = new Date(d0.getFullYear(), d0.getMonth() + m, 1), nb = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(), decal = (d.getDay() + 6) % 7;
    h += `<div class="adm-mois ${m ? "second" : ""}"><h4>${MOIS[d.getMonth()]} ${d.getFullYear()}</h4><div class="adm-jours">${["L","M","M","J","V","S","D"].map(x => `<span class="ent">${x}</span>`).join("")}${"<span></span>".repeat(decal)}`;
    for(let k = 1; k <= nb; k++){
      const j = ymd(new Date(d.getFullYear(), d.getMonth(), k)), w = new Date(j + "T12:00:00").getDay();
      const v = C.cal.vacances.find(p => j >= p.debut && j <= p.fin), ev = C.cal.evals.filter(e => e.date === j);
      const cl = ["j"]; if(w === 0 || w === 6) cl.push("we"); if(j < auj) cl.push("passe"); if(j === auj) cl.push("auj"); if(v) cl.push("vac"); if(ev.length) cl.push("ev");
      if(c.mode === "eval" && j === c.date) cl.push("choisi");
      if(c.mode === "vac" && c.debut && j >= c.debut && j <= fin) cl.push("choisi");
      const titre = [v && "Vacances : " + (v.nom || ""), ...ev.map(e => "Éval : " + e.nom + " (" + nomModule(e.module) + ")")].filter(Boolean).join(" · ");
      h += `<button type="button" class="${cl.join(" ")}" data-jour="${j}" ${titre ? `title="${esc(titre)}"` : ""}>${k}</button>`;
    }
    h += `</div></div>`;
  }
  return h;
}
async function peindreChapitres(){
  const z = main.querySelector("[data-chapitres]"); if(!z) return;
  const m = modulesCal().find(x => x.id === S.cal.module);
  if(!m || !m.chapitres.length){ z.innerHTML = `<legend>Chapitres</legend><p class="petit">Tout le module.</p>`; return; }
  const t = L.titres[m.id] || {};
  z.innerHTML = `<legend>Chapitres <small>(rien de coché = tout le module)</small></legend>` + m.chapitres.map(ch => `<label class="adm-coche"><input type="checkbox" data-ch="${esc(ch)}" ${S.cal.chs.includes(ch) ? "checked" : ""}><span>${esc(t[ch] || ch)}</span></label>`).join("");
  if(!L.titres[m.id]){ await titres(m); if(S.onglet === "calendrier" && S.cal.module === m.id) peindreChapitres(); }
}
async function ecrireCal(cal, msg){
  await C.db.doc("calendrier/principal").set({evals: cal.evals, vacances: cal.vacances, maj: Date.now()});
  C.cal = cal; C.maj({cal}); toast(msg); rendre();
}

/* ---------- Modules ---------- */
function vueModules(){
  const items = {}; for(const it of Object.values(C.cat.items || {})) items[it.module] = (items[it.module] || 0) + 1;
  const ligne = (id, nom, info, etat, lien) => { const m = C.masques.includes(id);
    return `<div class="adm-ligne adm-module ${m ? "masque" : ""}" data-mod="${esc(id)}"><b>${esc(nom)}<small class="petit"> ${esc(id)}</small></b><span class="petit">${info}</span><span>${etat}</span><span>${lien}</span>
      <span class="adm-actions"><button type="button" class="reg-bouton adm-interrupteur" data-masque="${esc(id)}" aria-pressed="${!m}" aria-label="${esc(nom)} : ${m ? "masqué" : "affiché"}"><span>${m ? "Masqué" : "Affiché"}</span><span class="interrupteur ${m ? "" : "on"}" aria-hidden="true"></span></button></span></div>`; };
  const v2 = Object.entries(C.mj).map(([id, d]) => {
    const elo = C.cat.modules[id] && C.cat.modules[id].elo;
    const etat = elo ? `<span class="adm-etat ok">relu · Elo depuis le ${esc(dateFr(elo))}</span>` : `<span class="adm-etat">pas encore relu</span>`;
    const info = `${(d.sources || []).length ? "v1 : " + (d.sources || []).map(esc).join(" + ") + " · " : ""}${(d.chapitres || []).length} ch. · ${items[id] || 0} items · ${d.carte ? "carte faite" : "pas de carte"}`;
    return ligne(id, C.nomV2(id), info, etat, d.carte ? `<a href="${C.B}modules/${esc(id)}/">page</a>` : "");
  }).join("");
  const avecCarte = new Set(Object.keys(C.mj).filter(id => C.mj[id].carte && C.carte(id)).flatMap(id => C.mj[id].sources || []));
  const arch = (C.liste || []).filter(m => m && m.id && !avecCarte.has(m.id)).map(m => ligne(m.id, m.nom, m.id === "dev-durable" ? "page dédiée, terminé" : "ancien affichage", `<span class="adm-etat">archives (v1)</span>`, `<a href="${C.B}../${esc(m.page || "module.html#" + m.id)}">page</a>`)).join("");
  return `<p class="petit">Un module masqué disparaît du hub pour la classe (carte, frise des évals, menu du Classement, recherche « Aussi dans ») ; toi, tu le vois toujours, étiqueté « masqué ». Ses réponses restent comptées. L'état d'un module (relu, date d'Elo, contenu) se change par Claude, pas ici.</p>
    <h2 class="titre-section">Modules v2</h2><div class="adm-liste">${v2}</div>
    ${arch ? `<h2 class="titre-section">Archives (v1)</h2><div class="adm-liste">${arch}</div>` : ""}`;
}
/* ---------- Annonces ---------- */
function fil(){
  const a = C.annonce || {};
  if(Array.isArray(a.fil)) return a.fil.filter(x => x && typeof x.texte === "string" && isFinite(+x.t)).slice();
  return a.texte || a.image ? [{t: +a.maj || Date.now(), texte: String(a.texte || ""), image: a.image || ""}] : [];   // annonce v1 seule : devient le 1er élément du fil
}
function vueAnnonces(){
  const f = fil().sort((a, b) => b.t - a.t), a = C.annonce || {};
  return `<form class="adm-form adm-annonce" data-form="annonce">
      <label class="large">Nouvelle annonce<textarea class="adm-champ" data-garde="annonce" data-texte rows="4" maxlength="2000" placeholder="Texte de l'annonce (colle une image avec Ctrl+V)"></textarea></label>
      <div class="adm-image">${S.image ? `<img src="${esc(S.image)}" alt="Aperçu"><button type="button" class="btn btn-discret" data-sans-image>Retirer l'image</button>` : `<label class="btn btn-contour">Ajouter une image<input type="file" accept="image/*" data-image hidden></label>`}</div>
      <label class="adm-coche"><input type="checkbox" data-popup checked><span>Aussi en popup sur l'ancien site (jusqu'à la bascule)</span></label>
      <button type="submit" class="btn btn-plein">Publier</button></form>
    <h2 class="titre-section">Fil · ${f.length}/20</h2>
    <p class="petit">Les 20 dernières annonces restent dans le fil (bulle de la barre de statut) ; l'image n'est gardée que sur les 5 plus récentes.${a.active ? " Popup de l'ancien site : active." : ""}</p>
    ${f.length ? `<div class="adm-liste">${f.map(x => `<div class="adm-ligne adm-annonce-ligne"><span class="petit">${esc(new Date(x.t).toLocaleDateString("fr-FR", {day: "numeric", month: "short", year: "numeric"}))}</span><span class="adm-texte">${esc(x.texte)}${x.image ? " · 🖼" : x.sansImage ? " · (image retirée)" : ""}</span>
      <span class="adm-actions"><button type="button" class="btn btn-discret adm-danger" data-sup-annonce="${esc(x.t)}" data-question="Supprimer ?">supprimer</button></span></div>`).join("")}</div>` : `<p class="petit">Aucune annonce.</p>`}`;
}
function prendreImage(f){
  if(!f || !/^image\//.test(f.type)) return;
  if(f.type === "image/gif"){
    if(f.size > 400*1024) return toast("GIF trop lourd (max 400 Ko)");
    const r = new FileReader(); r.onload = () => { S.image = r.result; rendre(); }; r.readAsDataURL(f); return;
  }
  const img = new Image(), url = URL.createObjectURL(f);
  img.onload = () => { const k = Math.min(1, 680 / Math.max(img.width, img.height)), c = document.createElement("canvas");
    c.width = Math.round(img.width*k); c.height = Math.round(img.height*k); const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
    S.image = c.toDataURL("image/jpeg", .82); URL.revokeObjectURL(url); rendre(); };
  img.onerror = () => URL.revokeObjectURL(url);
  img.src = url;
}
/* 20 annonces max, image sur les 5 plus récentes ; le document doit rester sous 1 Mo */
function borner(f){
  f = f.sort((a, b) => b.t - a.t).slice(0, 20).map((x, k) => k < 5 || !x.image ? x : {t: x.t, texte: x.texte, image: "", sansImage: true});
  for(let k = f.length - 1; JSON.stringify(f).length > 900e3 && k >= 0; k--) if(f[k].image) f[k] = {t: f[k].t, texte: f[k].texte, image: "", sansImage: true};
  return f;
}
async function ecrireAnnonces(f, popup){
  const der = f[0] || null;
  const doc = {fil: f, texte: der ? der.texte : "", image: der ? der.image || "" : "", active: !!(der && popup), maj: der ? der.t : Date.now()};   // champs v1 = la dernière annonce
  await C.db.doc("config/annonce").set(doc);
  C.annonce = doc; C.maj({annonce: doc});
}

/* ---------- Signalements ---------- */
function vueSignalements(){
  const ss = listeSignalements(), corr = C.corrections || {}, items = corr.items || {}, rej = corr.rejets || [];
  const detail = it => it.enonce == null ? "" : `<details class="adm-detail"><summary>Question et réponse du joueur</summary><pre>${esc(it.enonce)}</pre>${(it.rep || []).map(x => `<div>${x.k ? "Étape " + esc(x.k) + (x.txt ? " (" + esc(x.txt) + ")" : "") + " : " : "Réponse : "}<code>${esc(x.donnee || "(vide)")}</code> ${x.ok ? "✓" : "✗"}</div>`).join("")}</details>`;
  const lignes = ss.map(({uid, it}) => { const da = `data-uid="${esc(uid)}" data-q="${esc(it.q)}" data-t="${esc(it.envoye)}"`;
    return `<div class="adm-ligne adm-signal"><b>${esc(pseudo(uid))}</b><code>${esc(it.q)}</code><span class="petit">${esc(nomModule(it.m || ""))} · ${depuis(it.envoye)}</span><span class="adm-texte">${esc(it.message || "(pas de message)")}${detail(it)}</span>
      <span class="adm-actions"><button type="button" class="btn btn-contour" data-claude ${da}>Envoyer à Claude</button><button type="button" class="btn btn-plein" data-accepter ${da} data-question="Item faux ?">Accepter</button><button type="button" class="btn btn-discret adm-danger" data-rejeter ${da} data-question="Rejeter ?">Rejeter</button></span></div>`; }).join("");
  const log = Object.entries(items).sort((a, b) => b[1] - a[1]).map(([q, t]) => `<li><code>${esc(q)}</code> — item faux, accepté le ${esc(new Date(+t).toLocaleDateString("fr-FR"))}</li>`)
    .concat(rej.slice().reverse().map(r => `<li><code>${esc(r.q)}</code> — signalement de ${esc(r.pseudo)} rejeté le ${esc(new Date(+r.t).toLocaleDateString("fr-FR"))}</li>`)).join("");
  return `<div class="adm-barre"><button type="button" class="btn btn-contour" data-claude-tout ${ss.length ? "" : "disabled"}>Copier tout pour Claude</button><span class="petit">À copier avant d'accepter ou de rejeter : la ligne quitte la file.</span></div>
    ${ss.length ? `<div class="adm-liste">${lignes}</div>` : `<p class="petit">File vide ✓</p>`}
    <p class="petit">Accepter = item faux : ses réponses d'avant aujourd'hui ne comptent plus dans l'Elo (v2), l'ancien site rend l'XP ; il reste à corriger l'item par Claude. Le joueur voit la décision, sans raison écrite.</p>
    ${log ? `<details class="adm-replie"><summary>Décisions passées</summary><ul class="adm-log">${log}</ul></details>` : ""}`;
}
const rapportClaude = lst => {
  const lignes = lst.map(({uid, it}, i) => `${i + 1}. item \`${it.q}\` (module v1 \`${it.m}\`), signalé par ${pseudo(uid)} le ${new Date(+it.envoye || 0).toLocaleDateString("fr-FR")} : « ${String(it.message || "(pas de message)").replace(/\s+/g, " ")} »`
    + (it.enonce != null ? `\n   Énoncé tel que le joueur l'a vu :\n${String(it.enonce).split("\n").map(l => "   > " + l).join("\n")}\n` + (it.rep || []).map(x => `   Sa réponse${x.k ? " (étape " + x.k + (x.txt ? " « " + String(x.txt).replace(/\s+/g, " ") + " »" : "") + ")" : ""} : \`${String(x.donnee || "(vide)").replace(/\s+/g, " ")}\` → ${x.ok ? "jugée juste" : "jugée fausse"}`).join("\n") : "\n   (pas de réponse jointe : signalement fait sans avoir répondu)")).join("\n");
  return `Tweak/fix : corriger ${lst.length > 1 ? "ces " + lst.length + " items signalés" : "un item signalé"} dans les banques.\n\n${lignes}\n\n`
    + "Pour chaque item : retrouve-le avec grep sur son id dans site/banques/<module v1>/ et dans site/next/banques/ (même id en v2 ; ne lis pas les fichiers en entier), vérifie l'énoncé, la réponse attendue et l'explication, puis teste la réponse du joueur (est-elle vraiment équivalente à une bonne réponse ? alors élargis la tolérance ou les formes acceptées), explique-moi ce qui était faux, puis corrige-le en gardant le même id dans les deux banques (ne supprime jamais un item). Montre-moi le avant/après, puis commit + push. Si le signalement est infondé, dis-le sans modifier la banque.";
};
async function decider(b, statut){
  const {uid, q, t} = b.dataset, now = Date.now();
  const ref = C.db.doc("decisions/" + uid), snap = await ref.get(), d = clone(snap.exists ? snap.data() : {});
  d.signalements = Object.assign({}, d.signalements, {[q]: {statut, t: now}}); d.maj = now;
  await ref.set(d);
  const cs = await C.db.doc("config/corrections").get(), cur = clone(cs.exists ? cs.data() : {});
  const items = Object.assign({}, cur.items), raisons = Object.assign({}, cur.raisons), rejets = (cur.rejets || []).slice();
  if(statut === "faux"){ items[q] = now; delete raisons[q]; }
  else rejets.push({q, pseudo: pseudo(uid), raison: "", t: now});
  const doc = {items, raisons, rejets: rejets.slice(-100), maj: now};
  await C.db.doc("config/corrections").set(doc);
  C.corrections = doc; C.maj({corrections: doc});
  const sref = C.db.doc("signalements/" + uid), s2 = await sref.get();
  const restants = ((s2.exists && s2.data().items) || []).filter(it => !(it.q === q && String(it.envoye) === t));
  await sref.set({items: restants});
  L.signalements[uid] = {items: restants};
  toast(statut === "faux" ? "Accepté : item faux. À corriger par Claude." : "Signalement rejeté");
  rendre();
}

/* =====================================================================
   ÉVÉNEMENTS (délégués sur le panneau)
   ===================================================================== */
function brancher(el){
  el.addEventListener("click", async e => {
    const t = e.target, b = t.closest("button");
    if(!b) return;
    if(b.dataset.onglet){ S.onglet = b.dataset.onglet; S.edition = ""; rendre(); return; }
    if(b.hasAttribute("data-recharger")) return occupe(b, async () => { S.charge = false; rendre(); L.ids = {}; await lireTout(); rendre(); toast("Base relue"); });
    /* Classe */
    if(b.dataset.valider) return occupe(b, async () => { const d = L.demandes.find(x => x.uid === b.dataset.valider); await A().valider(b.dataset.valider);
      L.joueurs[b.dataset.valider] = {pseudo: d ? d.pseudo : ""}; toast(`${d ? d.pseudo : "Joueur"} a maintenant accès`); rendre(); });
    if(b.dataset.refuser){ if(!confirme(b)) return; return occupe(b, async () => { await A().refuser(b.dataset.refuser); toast("Demande refusée"); }); }
    if(b.dataset.retirer){ if(!confirme(b)) return; return occupe(b, async () => { const uid = b.dataset.retirer; await A().retirer(uid);
      delete L.joueurs[uid]; delete L.classement[uid]; toast("Accès retiré"); rendre(); }); }
    if(b.dataset.ident){ S.edition = b.dataset.ident; rendre(); const p = el.querySelector("[data-prenom]"); if(p){ p.focus(); p.select(); } return; }
    if(b.dataset.identOk) return occupe(b, async () => { const uid = b.dataset.identOk, z = b.closest(".adm-ident-edit");
      const r = await A().definirIdentite(uid, z.querySelector("[data-prenom]").value, z.querySelector("[data-nom]").value);
      L.ids[uid] = Object.assign({}, L.ids[uid], r); S.edition = ""; toast("Identité corrigée"); rendre(); });
    /* Calendrier */
    if(b.dataset.calmode){ S.cal.mode = b.dataset.calmode; S.cal.debut = S.cal.fin = ""; rendre(); return; }
    if(b.dataset.mois){ const m = S.cal.mois; S.cal.mois = new Date(m.getFullYear(), m.getMonth() + +b.dataset.mois, 1); el.querySelector(".adm-cal").innerHTML = mois(); return; }
    if(b.dataset.jour){
      const j = b.dataset.jour, c = S.cal;
      if(c.mode === "eval"){ c.date = j; const i = el.querySelector("[data-date]"); if(i) i.value = j; el.querySelector(".adm-cal").innerHTML = mois(); return; }
      if(!c.debut || c.fin){ c.debut = j; c.fin = ""; } else if(j < c.debut) c.debut = j; else c.fin = j;
      rendre(); return;
    }
    if(b.dataset.supEval){ if(!confirme(b)) return; return occupe(b, async () => { const cal = clone(C.cal); cal.evals = cal.evals.filter(x => (x.id || x.date + x.nom) !== b.dataset.supEval); await ecrireCal(cal, "Éval supprimée"); }); }
    if(b.dataset.supVac){ if(!confirme(b)) return; return occupe(b, async () => { const cal = clone(C.cal); cal.vacances = cal.vacances.filter(v => v.debut + "|" + v.fin !== b.dataset.supVac); await ecrireCal(cal, "Vacances supprimées"); }); }
    if(b.dataset.remOk) return occupe(b, async () => { const uid = b.dataset.remOk, ref = C.db.doc("remarques_cal/" + uid), s = await ref.get();
      const items = ((s.exists && s.data().items) || []).filter(it => String(it.envoye) !== b.dataset.t);
      await ref.set({items}); L.remarques[uid] = {items}; toast("Remarque traitée"); rendre(); });
    /* Modules */
    if(b.dataset.masque) return occupe(b, async () => { const id = b.dataset.masque, m = new Set(C.masques);
      m.has(id) ? m.delete(id) : m.add(id);
      const masques = [...m].sort();
      await C.db.doc("config/next").set({masques, maj: Date.now()}, {merge: true});
      C.masques = masques; C.maj({masques}); toast(`${m.has(id) ? "Masqué" : "Affiché"} pour la classe`); rendre(); });
    /* Annonces */
    if(b.hasAttribute("data-sans-image")){ S.image = ""; rendre(); return; }
    if(b.dataset.supAnnonce){ if(!confirme(b)) return; return occupe(b, async () => { const t0 = +b.dataset.supAnnonce, f = fil().filter(x => +x.t !== t0).sort((a, c) => c.t - a.t);
      const etaitDer = !f.length || f[0].t < t0;
      await ecrireAnnonces(f, etaitDer ? false : !!(C.annonce && C.annonce.active)); toast("Annonce supprimée"); rendre(); }); }
    /* Signalements */
    if(b.hasAttribute("data-claude-tout")){ const l = listeSignalements(); if(!l.length) return; await copier(rapportClaude(l)); toast("Copié : colle-le dans une conversation du projet"); return; }
    if(b.hasAttribute("data-claude")){ const {uid, q, t: tt} = b.dataset, l = listeSignalements().filter(x => x.uid === uid && x.it.q === q && String(x.it.envoye) === tt);
      if(l.length){ await copier(rapportClaude(l)); toast("Copié : colle-le dans une conversation du projet"); } return; }
    if(b.hasAttribute("data-accepter")){ if(!confirme(b)) return; return occupe(b, () => decider(b, "faux")); }
    if(b.hasAttribute("data-rejeter")){ if(!confirme(b)) return; return occupe(b, () => decider(b, "rejete")); }
  });
  el.addEventListener("change", e => {
    const t = e.target;
    if(t.dataset.promo){ const uid = t.dataset.promo, avant = (L.ids[uid] || {}).promo || ""; t.disabled = true;
      A().definirPromo(uid, t.value).then(() => { L.ids[uid] = Object.assign({}, L.ids[uid], {promo: t.value}); toast(`${pseudo(uid)} → ${t.value}`); })
        .catch(err => { t.value = avant; toast("Échec : " + (err.message || err.code)); }).finally(() => { t.disabled = false; }); return; }
    if(t.hasAttribute("data-module")){ S.cal.module = t.value; S.cal.chs = []; peindreChapitres(); return; }
    if(t.hasAttribute("data-date")){ S.cal.date = t.value; if(t.value){ const d = new Date(t.value + "T12:00:00"); S.cal.mois = new Date(d.getFullYear(), d.getMonth(), 1); } el.querySelector(".adm-cal").innerHTML = mois(); return; }
    if(t.dataset.ch != null){ const s = new Set(S.cal.chs); t.checked ? s.add(t.dataset.ch) : s.delete(t.dataset.ch); S.cal.chs = [...s]; return; }
    if(t.hasAttribute("data-image")) prendreImage(t.files[0]);
  });
  el.addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target, b = f.querySelector("[type=submit]");
    if(f.dataset.form === "eval") return occupe(b, async () => {
      const c = S.cal, nom = f.querySelector("[data-nom-eval]").value.trim();
      if(!c.date) return toast("Choisis la date de l'éval");
      if(!c.module) return toast("Choisis le module");
      const m = modulesCal().find(x => x.id === c.module) || {chapitres: []};
      const cal = clone(C.cal); cal.evals.push({id: Date.now().toString(36), date: c.date, module: c.module, nom, chapitres: m.chapitres.filter(ch => c.chs.includes(ch))});
      f.querySelector("[data-nom-eval]").value = ""; c.date = ""; c.chs = [];
      await ecrireCal(cal, "Éval ajoutée");
    });
    if(f.dataset.form === "vac") return occupe(b, async () => {
      const c = S.cal; if(!c.debut) return toast("Choisis les dates dans le calendrier");
      const cal = clone(C.cal); cal.vacances.push({nom: f.querySelector("[data-nom-vac]").value.trim() || "Vacances", debut: c.debut, fin: c.fin || c.debut});
      cal.vacances.sort((a, x) => a.debut < x.debut ? -1 : 1);
      f.querySelector("[data-nom-vac]").value = ""; c.debut = c.fin = "";
      await ecrireCal(cal, "Vacances ajoutées");
    });
    if(f.dataset.form === "annonce") return occupe(b, async () => {
      const texte = f.querySelector("[data-texte]").value.trim();
      if(!texte && !S.image) return toast("Écris un texte ou ajoute une image");
      await ecrireAnnonces(borner(fil().concat({t: Date.now(), texte, image: S.image})), f.querySelector("[data-popup]").checked);
      f.querySelector("[data-texte]").value = ""; S.image = ""; toast("Annonce publiée"); rendre();
    });
  });
  el.addEventListener("pointerover", e => {               // survol : aperçu de la plage de vacances
    const b = e.target.closest && e.target.closest("[data-jour]"), c = S.cal;
    if(!b || c.mode !== "vac" || !c.debut || c.fin || e.pointerType !== "mouse") return;
    el.querySelectorAll(".adm-jours .j").forEach(x => x.classList.toggle("choisi", x.dataset.jour >= c.debut && x.dataset.jour <= b.dataset.jour));
  });
}
/* coller une image (Ctrl+V) tant que l'onglet Annonces est ouvert */
document.addEventListener("paste", e => {
  if(!main || !main.isConnected || S.onglet !== "annonces") return;
  const it = [...(e.clipboardData ? e.clipboardData.items : [])].find(i => i.kind === "file" && /^image\//.test(i.type));
  if(it){ e.preventDefault(); prendreImage(it.getAsFile()); }
});

/* =====================================================================
   MONTAGE (appelé par hub.js à chaque arrivée sur #admin)
   ===================================================================== */
window.NEXT_ADMIN = {
  async monter(el, ctx){
    C = ctx; main = el; S.charge = false; S.edition = "";
    brancher(el); rendre();
    ecouterDemandes();
    await Promise.all([lireTout(), C.db.doc("config/actuelle").get().then(s => { L.actuelle = s.exists ? s.data() : {}; }).catch(() => { L.actuelle = {}; })]);
    rendre();
  },
  /* état lisible par les tests */
  etat: () => ({onglet: S.onglet, demandes: attente().length, joueurs: Object.keys(L.joueurs).length, signalements: listeSignalements().length, remarques: listeRemarques().length, charge: S.charge})
};
addEventListener("hashchange", () => { if(!/^#admin/.test(location.hash)) arreter(); });
})();

/* =====================================================================
   BIC2.exe v2 — next/pieces/journal.js : écriture du journal (pièce partagée)
   claude/REFONTE.md (« Moteur v2 », « Invisibilité de site/next/ ») · FORMAT-V2 § 9
   - MÊME FORMAT que la v1 : un événement = {i, t, q, ok, s?, e?, h?, r?, mo?}, rien d'autre.
     i = identifiant unique (la v1 ignore un événement sans i, et la file d'envoi s'en sert).
     ok = 1 seulement si la réponse est entièrement juste (la v1 ne lit que ok) ; s = score 0-1
     quand il est partiel ; e = index d'étape ou "f" (réponse finale directe) ; r = passage ;
     mo = guide | libre | dst ; h = indices utilisés.
   - Document data/users/<uid>/j_<jour>_<appareil> ({ev, appareil, v}, règles inchangées),
     avec un identifiant d'appareil PROPRE à la v2 (bic2.next.dev) : un onglet de l'ancien site
     (même adresse, même bic2.dev) ne peut jamais écraser les réponses de la v2.
   - Budget : paquets au plus toutes les ~50 s, tout de suite quand la page passe en arrière-plan ;
     file locale bic2.next.envoi.<uid> pour ce qui n'est pas encore confirmé (renvoyée au chargement
     suivant puis vidée) ; 1 lecture du document du jour avant sa première écriture.
   - Rien d'autre : ni classement, ni fiche joueur (avant la bascule).
   - ecrire: false → rien ne part (page de démo) ; chaque ligne est passée à surLigne.
   Usage : const J = P.journal.creer({db, uid, ecrire, surLigne}); J.ajouter({q, ok, s, e, h, r, mo});
   ===================================================================== */
(() => {
"use strict";
const P = window.BIC2_PIECES;
const DELAI = 50e3, HEURE_JOUR = 4;
const LS = {get(k){ try{ return localStorage.getItem(k); }catch(_){ return null; } }, set(k, v){ try{ if(v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); return true; }catch(_){ return false; } }};
const appareil = () => { let d = LS.get("bic2.next.dev"); if(!d || !/^[A-Za-z0-9]+$/.test(d)){ d = "n" + Math.random().toString(36).slice(2, 9); LS.set("bic2.next.dev", d); } return d; };
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const jourDe = t => ymd(new Date(t - HEURE_JOUR * 36e5));
const nouvelId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const CHAMPS = ["i", "t", "q", "ok", "s", "e", "h", "r", "mo"];

/* événement propre : seulement les champs du format, bornés */
function propre(x){
  const ev = {i: x.i || nouvelId(), t: x.t || Date.now(), q: String(x.q).slice(0, 120), ok: x.ok ? 1 : 0};
  if(x.s != null && isFinite(+x.s)){ const s = Math.round(Math.max(0, Math.min(1, +x.s)) * 1000) / 1000; if(s > 0 && s < 1) ev.s = s; }
  if(x.e === "f") ev.e = "f"; else if(x.e != null && +x.e > 0) ev.e = Math.floor(+x.e);
  if(+x.h > 0) ev.h = Math.min(10, Math.floor(+x.h));
  if(x.r != null) ev.r = String(x.r).slice(0, 40);
  if(["guide", "libre", "dst"].includes(x.mo)) ev.mo = x.mo;
  for(const k of Object.keys(ev)) if(!CHAMPS.includes(k)) delete ev[k];
  return ev;
}

function creer({db, uid, ecrire = true, surLigne = null, surEtat = null} = {}){
  const dev = appareil(), cleFile = "bic2.next.envoi." + uid;
  const miens = {}, lus = {}, sales = new Set(), session = [];
  let tEcr = 0, enCours = false, etat = "ok", actif = !!ecrire;
  const signaler = e => { etat = e; surEtat && surEtat(e); };
  const lireFile = () => { try{ return JSON.parse(LS.get(cleFile) || "{}") || {}; }catch(_){ return {}; } };
  const ecrireFile = f => LS.set(cleFile, Object.keys(f).length ? JSON.stringify(f) : null);
  async function vider(){
    if(enCours || !actif || !db || !sales.size) return;
    enCours = true;
    try{
      for(const id of [...sales]){
        sales.delete(id);
        const ref = db.doc(`data/users/${uid}/${id}`);
        if(!lus[id]){                                     // 1 lecture : garder ce que cet appareil a déjà écrit ce jour-là
          const s = await ref.get().catch(() => null), deja = (s && s.exists && (s.data() || {}).ev) || [];
          const ids = new Set((miens[id] || []).map(e => e.i));
          miens[id] = deja.filter(e => e && !ids.has(e.i)).concat(miens[id] || []).sort((a, b) => a.t - b.t);
          lus[id] = true;
        }
        const envoi = miens[id].slice();
        await ref.set({ev: envoi, appareil: dev, v: 1});
        const f = lireFile(), ok = new Set(envoi.map(e => e.i));
        if(f[id]){ f[id] = f[id].filter(e => !ok.has(e.i)); if(!f[id].length) delete f[id]; ecrireFile(f); }
      }
      signaler("ok");
    }catch(err){
      const code = err && err.code;
      for(const id of Object.keys(miens)) sales.add(id);
      if(code === "quota_exceeded"){ signaler("plein"); setTimeout(vider, 10 * 60e3); }
      else if(["invalid_argument", "not_granted", "revoked", "capability_disabled"].includes(code)){ actif = false; signaler("lecture"); }
      else { signaler("erreur"); setTimeout(vider, 15e3); }
    }finally{ enCours = false; if(sales.size && actif) planifier(); }
  }
  function planifier(){ if(!tEcr) tEcr = setTimeout(() => { tEcr = 0; vider(); }, DELAI); if(etat === "ok") signaler("envoi"); }
  function toutEnvoyer(){ clearTimeout(tEcr); tEcr = 0; return vider(); }
  /* reprise de la file locale (réponses non confirmées d'une visite précédente) */
  if(actif){
    const f = lireFile();
    for(const [id, evs] of Object.entries(f)){ if(!/^j_[0-9-]+_[A-Za-z0-9]+$/.test(id) || !Array.isArray(evs)) continue; miens[id] = (miens[id] || []).concat(evs.filter(e => e && e.i)); sales.add(id); }
    if(sales.size) planifier();
  }
  addEventListener("visibilitychange", () => { if(document.visibilityState === "hidden") toutEnvoyer(); });
  addEventListener("pagehide", toutEnvoyer);

  function ajouter(x){
    const ev = propre(x), id = `j_${jourDe(ev.t)}_${dev}`;
    session.push(ev);
    surLigne && surLigne(ev, {doc: id, ecrit: actif});
    if(actif){
      (miens[id] || (miens[id] = [])).push(ev);
      const f = lireFile(); (f[id] || (f[id] = [])).push(ev); ecrireFile(f);
      sales.add(id); planifier();
    }
    return ev;
  }
  return {ajouter, toutEnvoyer, session: () => session.slice(), appareil: dev, etat: () => etat,
    get ecrit(){ return actif; }, set ecrit(v){ actif = !!v; if(actif && sales.size) planifier(); }, nouvelId};
}
P.journal = {creer, propre, jourDe, appareil, nouvelId, CHAMPS};
})();

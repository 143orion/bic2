/* =====================================================================
   BIC2.exe v2 — next/porte.js
   Garde site/next/ invisible tant que la v2 n'a pas basculé (claude/REFONTE.md) :
   - seul le compte admin (BIC2_FIREBASE.adminUid) entre ; tout autre membre
     est renvoyé vers l'ancien site ;
   - ce n'est PAS une sécurité (le code est public) : les données restent
     protégées par firestore.rules ;
   - avant la bascule, la v2 n'écrit que dans le journal : elle ne charge
     jamais xp.js (qui publie le classement et la fiche joueur).
   À charger après firebase-config.js et firebase-adapter.js.
   Usage : const {db, user} = await window.NEXT.pret;
   ===================================================================== */
(() => {
"use strict";
if(window.moteur) console.error("next/ : xp.js ne doit pas être chargé avant la bascule (il publie le classement)");
const ANCIEN = ((document.body && document.body.dataset.base) || "") + "../index.html";   // pages de module : data-base="../../"
const pret = (async () => {
  const user = await window.claude.use("user");
  if(!(await user.isOwner())){ location.replace(ANCIEN); return new Promise(() => {}); }
  const db = await window.claude.use("db");
  document.documentElement.classList.add("next-ok");
  return {db, user};
})();
window.NEXT = {pret};
})();

/* Aides d'écriture des banques du module PHP (une spec par chapitre : php-<n>-….mjs).
   Chaque spec exporte `chapitre` (le chapitre complet) et, par défaut, {banque, items:{<id>: {tirer, deriver, set}}} pour les variantes.
   Génération : node tools/variantes/generer.mjs tools/variantes/specs/php-<n>-….mjs
   Vérification : node tools/variantes/verifier.mjs php
   Règle : ne jamais retirer un item ni changer un id (le journal d'XP y fait référence). */
export const num = xs => xs.map((x, i) => `${i + 1}. ${x}`).join("\n");
export const BLOC = (...ps) => ps.filter(Boolean).join("\n\n");
export const but = s => "Le but : " + s;
export const recoit = (...xs) => "**Données reçues** :\n" + xs.map(x => "- " + x).join("\n");
export const rienRecu = "**Données reçues** : rien, le programme travaille sur ses propres variables.";
export const fait = (...xs) => "**Ce qu'il fait** :\n" + num(xs);
export const affiche = s => "**Ce qu'il affiche** : " + s;
export const laFonction = s => "**La fonction** : " + s;
export const laClasse = s => "**La classe** : " + s;
export const exemple = (donnees, page) => "**Exemple**\n```text\n" + (donnees ? "Données : " + donnees + "\n" : "") + "Page :\n" + page + "\n```";
export const sortieAttendue = s => "**Page attendue**\n```text\n" + s + "\n```";
export const corriger = s => "**À corriger** : " + s;
export const php = c => "```php\n" + c + "\n```";

/* questions courtes */
export const qcm = (id, notion, enonce, choix, explication, o = {}) => ({id, type:"qcm", notion, origine:o.origine || "cours", enonce, choix,
  verif:{mode:"exact", attendu:[o.bon ?? 0]}, duree:o.duree ?? 0.33, explication});
export const multi = (id, notion, enonce, choix, bons, explication, o = {}) => ({id, type:"qcm-multi", notion, origine:o.origine || "cours", enonce, choix,
  verif:{mode:"exact", attendu:bons}, duree:o.duree ?? 0.5, explication});
export const saisie = (id, notion, enonce, attendu, explication, o = {}) => ({id, type:"saisie", notion, origine:o.origine || "cours", enonce,
  verif:o.motif ? {mode:"regex", motif:o.motif, exemple:o.exemple ?? [].concat(attendu)[0], ...(o.flags != null ? {flags:o.flags} : {})}
    : o.num != null ? {mode:"numerique", attendu:o.num, ...(o.tol != null ? {tol:o.tol} : {})} : {mode:"exact", attendu:[].concat(attendu)},
  duree:o.duree ?? 0.67, explication, ...(o.indices ? {indices:o.indices} : {})});
export const trous = (id, notion, enonce, fragments, attendu, explication, o = {}) => ({id, type:"trous", notion, origine:o.origine || "cours", enonce, fragments,
  verif:{mode:"trous", attendu}, duree:o.duree ?? 0.5, explication});

/* exos : étapes courtes (guideSeul par défaut) + étape de code PHP */
export const etape = (consigne, question, verif, corrige, o = {}) => ({consigne, question, verif, corrige, ...(o.indices ? {indices:o.indices} : {}), duree:o.duree ?? 0.5, ...(o.final ? {} : {guideSeul:true})});
export const ex = attendu => ({mode:"exact", attendu:[].concat(attendu)});
export const re = (motif, exemple, flags) => ({mode:"regex", motif, exemple, ...(flags != null ? {flags} : {})});
export const nb = (attendu, tol) => ({mode:"numerique", attendu, ...(tol != null ? {tol} : {})});
/* étape de code : tests = [{nom?, get?, post?, fichiers?, sortie:"@auto"|texte, fichiersApres?}] */
export const code = (consigne, question, exemple, tests, o = {}) => ({consigne, question,
  verif:{mode:"php", tests, exemple, ...(o.exige ? {exige:o.exige} : {}), ...(o.interdit ? {interdit:o.interdit} : {}), ...(o.nombres ? {nombres:true} : {}), ...(o.source ? {source:true} : {})},
  corrige:(o.corrige ? o.corrige + "\n\n" : "") + "Une solution possible :\n```php\n" + exemple + "\n```",
  ...(o.depart != null ? {depart:o.depart} : {}), ...(o.indices ? {indices:o.indices} : {}), duree:o.duree ?? 4, ...(o.guideSeul ? {guideSeul:true} : {})});
export const exo = (id, notion, titre, o) => ({id, type:"exo", notion, origine:o.origine || "td", titre, enonce:o.enonce, ...(o.guidage ? {guidage:o.guidage} : {}),
  duree:o.duree ?? +o.etapes.reduce((s, e) => s + (e.duree || 0), 0).toFixed(1), etapes:o.etapes});
export const T = (o = {}) => ({sortie:"@auto", ...o});

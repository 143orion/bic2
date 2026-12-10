// Plan de la migration v1 → v2 (refonte, étape 1, sous-tâche 2).
// Lu par migrer.mjs et verifier.mjs. Voir claude/FORMAT-V2.md § 12.

export const V1 = "site/banques";
export const V2 = "site/next/banques";

// Module v2 → parties v1, dans l'ordre. decalage = ce qu'on ajoute au numéro de
// chapitre des notions (« 2.1 » → « 7.1 ») et aux renvois {{chN}}.
export const MODULES = {
  "electronique": [
    { v1: "complement-electronique", decalage: 0 },   // ch. 0-5
    { v1: "electron-analogique", decalage: 5 },       // ch. 1-9 → 6-14
  ],
  "langage-c": [
    { v1: "programmation-c", decalage: 0 },           // ch. 1-10
    { v1: "sdd-c", decalage: 11 },                    // ch. 0-7 → 11-18
  ],
  "maths-analyse": [{ v1: "maths-analyse", decalage: 0 }],
  "php": [{ v1: "php", decalage: 0 }],
  "capteurs-analogiques": [{ v1: "capteurs-analogiques", decalage: 0 }],
  "maths-logique": [{ v1: "maths-logique", decalage: 0 }],
  // dev-durable : module terminé, pas migré (décision du 10 déc. 2026).
};

// Examens dont le sujet vient du prof → controles.json. Les autres examens
// (DS assemblé, TD joué en épreuve) deviennent des items retire: true.
export const SUJETS_PROF = ["ma3-301", "ma6-301", "ma6-302"];

// Clés parasites connues (une chaîne étalée en clés "0", "1", …) : ignorées.
export const PARASITES = ["c5-113"];

// Types de réponse connus : cœur + extensions partagées.
export const TYPES_REP = ["choix", "fragments", "nombre", "texte", "points", "auto",
  "expr", "c", "sql", "dom", "php", "bool", "karnaugh", "ensemble", "table"];

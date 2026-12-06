/* Variantes du chapitre 2 (algèbre de Boole) du module maths-logique.
   Les réponses sont calculées par le moteur du site (site/bool.js) : forme minimale, tableau de Karnaugh. */
await import(new URL("../../../site/bool.js", import.meta.url));
const B = globalThis.BOOL;
const tex = s => B.latex(B.lire(s));
const ABC = ["a", "b", "c"];

/* simplifications « de tête » : [expression, réponse, corrigé] */
const SIMP = [["ab + a!b", "a", "$a(b + \\bar{b}) = a \\cdot 1 = a$."], ["(a+b)(a+!b)", "a", "Distributivité de $+$ : $a + b\\bar{b} = a + 0 = a$."],
  ["a + abc", "a", "Absorption : $a(1 + bc) = a$."], ["a(!a + b)", "ab", "$a\\bar{a} + ab = 0 + ab = ab$."], ["!a + ab", "!a + b", "$\\bar{a} + \\bar{\\bar{a}}b = \\bar{a} + b$ (règle $x + \\bar{x}y = x + y$)."],
  ["a!b + !a!b", "!b", "$\\bar{b}(a + \\bar{a}) = \\bar{b}$."], ["(a+b)(!a+b)", "b", "$b + a\\bar{a} = b$ (distributivité de $+$)."], ["abc + ab!c", "ab", "$ab(c + \\bar{c}) = ab$."],
  ["a + !ab", "a + b", "Règle $x + \\bar{x}y = x + y$."], ["ab + !a!b + a!b", "a + !b", "$ab + a\\bar{b} = a$, puis $a + \\bar{a}\\bar{b} = a + \\bar{b}$."],
  ["a(a + b + c)", "a", "Absorption : $a \\cdot (a + \\dots) = a$."], ["!(!a) + ab", "a", "Involution puis absorption : $a + ab = a$."], ["ab + !ac + bc", "ab + !ac", "Le terme $bc$ est couvert par $ab + \\bar{a}c$ (consensus) : $E = ab + \\bar{a}c$."]];
const REP = [["a + a + b", "a + b", "Idempotence : $a + a = a$."], ["a . a . b", "ab", "Idempotence : $aa = a$."], ["a + b + a + b", "a + b", "Idempotence, deux fois."],
  ["a . b . a . c", "abc", "$aa = a$ : $abc$."], ["a + a + a", "a", "$a + a + a = a$."], ["ab + ab", "ab", "Idempotence : $x + x = x$ avec $x = ab$."]];
const MORG = [["!(a+b)", "!a.!b"], ["!(ab)", "!a + !b"], ["!(a + !b)", "!a.b"], ["!(!a b)", "a + !b"], ["!(!a + !b)", "ab"], ["!(a!b!c)", "!a + b + c"], ["!(a + b + c)", "!a!b!c"]];
const PROP = [["$a + ab = a$", "Absorption", "Idempotence", "De Morgan", "Involution"], ["$\\overline{\\overline{a}} = a$", "Involution", "Absorption", "Idempotence", "De Morgan"],
  ["$a + a = a$", "Idempotence", "Absorption", "Involution", "Élément absorbant"], ["$\\overline{ab} = \\bar{a} + \\bar{b}$", "De Morgan", "Distributivité", "Involution", "Absorption"],
  ["$a + 1 = 1$", "Élément absorbant", "Élément neutre", "Idempotence", "Tiers exclu"], ["$a(a + b) = a$", "Absorption", "Distributivité", "Idempotence", "Associativité"],
  ["$a + \\bar{a} = 1$", "Tiers exclu", "Élément absorbant", "Involution", "Non-contradiction"]];
const KARN = ["ab + !a!c", "a!b + bc", "!a + bc", "b!c + !ab!c + abc", "a + !b!c", "!ac + a!b", "c + ab", "!b + a!c", "ab!c + !a!bc + bc"];
/* [terme, nb de cases, nb de lettres, variables libres] */
const TERMES = [["a", 4, 1, "$b$ et $c$"], ["\\bar{b}", 4, 1, "$a$ et $c$"], ["c", 4, 1, "$a$ et $b$"], ["ab", 2, 2, "$c$"], ["\\bar{a}c", 2, 2, "$b$"], ["b\\bar{c}", 2, 2, "$a$"], ["a\\bar{b}c", 1, 3, "aucune"], ["\\bar{a}\\bar{b}\\bar{c}", 1, 3, "aucune"]];
/* [phrase, bonne réponse, pièges…, pourquoi de chaque piège] */
const PHR = [["moins de 5 ans d'ancienneté mais parle anglais", "\\bar{a}c", "a\\bar{c}", "\\bar{a} + c", "\\overline{ac}"],
  ["plus de 5 ans d'ancienneté et un BTS-IG", "ab", "a + b", "\\bar{a}b", "a\\bar{b}"], ["ne parle pas anglais mais possède un BTS-IG", "b\\bar{c}", "\\bar{b}c", "b + \\bar{c}", "\\overline{bc}"],
  ["n'a ni BTS-IG ni anglais", "\\bar{b}\\bar{c}", "\\overline{bc}", "\\bar{b} + \\bar{c}", "bc"], ["remplit les trois conditions", "abc", "a + b + c", "\\overline{abc}", "\\bar{a}\\bar{b}\\bar{c}"]];
const PARC = [["graveur sans scanner, ou ni graveur ni imprimante", "a!c + !a!b"], ["imprimante et scanner, ou graveur sans imprimante", "bc + a!b"],
  ["ni scanner ni imprimante, ou graveur et scanner", "!b!c + ac"], ["scanner sans graveur, ou imprimante sans scanner", "!ac + b!c"], ["les trois appareils, ou aucun", "abc + !a!b!c"]];
const NAND = [["a \\uparrow a", "!a", "$\\overline{aa} = \\bar{a}$ (idempotence)."], ["\\bar{a} \\uparrow \\bar{b}", "a + b", "$\\overline{\\bar{a}\\bar{b}} = a + b$ (De Morgan + involution)."],
  ["a \\uparrow 1", "!a", "$\\overline{a \\cdot 1} = \\bar{a}$."], ["a \\uparrow 0", "1", "$\\overline{a \\cdot 0} = \\bar{0} = 1$."], ["a \\uparrow \\bar{a}", "1", "$\\overline{a\\bar{a}} = \\bar{0} = 1$."],
  ["(a \\uparrow b) \\uparrow (a \\uparrow b)", "ab", "$x \\uparrow x = \\bar{x}$ avec $x = \\overline{ab}$ : $\\overline{\\overline{ab}} = ab$."]];
/* tableau de Karnaugh d'une fonction (lignes a / ā) en markdown */
function lignes(t){ const g = B.grille(ABC), L = g.lignes.map((l, li) => g.cols.map((c, ci) => t[B.caseIdx(ABC, li, ci)]).join(" | ")); return {L1: L[0], L2: L[1]}; }
function decrire(t){
  const mn = B.minimal(t, ABC);
  return mn.termes.map(x => `$${x.tex}$ (${x.cubes.length} case${x.cubes.length > 1 ? "s" : ""})`).join(" + ");
}

/* propriétés : nom → ce qu'elle dit */
const DEF = {"Absorption": "$x + xy = x$ et $x(x + y) = x$ : le second terme ne rajoute rien", "Idempotence": "$x + x = x$ et $x \\cdot x = x$ : répéter ne change rien",
  "De Morgan": "$\\overline{x + y} = \\bar{x}\\bar{y}$ et $\\overline{xy} = \\bar{x} + \\bar{y}$ : on casse la barre et on échange $+$ et $\\cdot$", "Involution": "$\\bar{\\bar{x}} = x$ : deux barres s'annulent",
  "Élément absorbant": "$x + 1 = 1$ et $x \\cdot 0 = 0$ : 1 « absorbe » tout dans une somme, 0 dans un produit", "Élément neutre": "$x + 0 = x$ et $x \\cdot 1 = x$ : ne change rien",
  "Tiers exclu": "$x + \\bar{x} = 1$ : l'un des deux est forcément vrai", "Non-contradiction": "$x\\bar{x} = 0$", "Distributivité": "$x(y + z) = xy + xz$ et $x + yz = (x + y)(x + z)$",
  "Associativité": "$(x + y) + z = x + (y + z)$ : on peut regrouper comme on veut"};
const PIEGE_PHR = {"\\bar{a}c": ["$a\\bar{c}$ : barres inversées (« plus de 5 ans sans anglais »).", "$\\bar{a} + c$ : « ou » au lieu de « et », trop large.", "$\\overline{ac}$ : « pas (les deux à la fois) », ce n'est pas la même chose."],
  "ab": ["$a + b$ : « ou » au lieu de « et ».", "$\\bar{a}b$ : la barre dit « moins de 5 ans ».", "$a\\bar{b}$ : la barre dit « pas de BTS-IG »."],
  "b\\bar{c}": ["$\\bar{b}c$ : barres inversées.", "$b + \\bar{c}$ : « ou » au lieu de « et ».", "$\\overline{bc}$ : « pas les deux à la fois », trop large."],
  "\\bar{b}\\bar{c}": ["$\\overline{bc}$ : « pas les deux à la fois » : vrai aussi pour quelqu'un qui a le BTS-IG mais pas l'anglais.", "$\\bar{b} + \\bar{c}$ : c'est $\\overline{bc}$ (De Morgan), même erreur.", "$bc$ : c'est le contraire, « les deux »."],
  "abc": ["$a + b + c$ : « au moins une condition », pas les trois.", "$\\overline{abc}$ : « pas les trois à la fois ».", "$\\bar{a}\\bar{b}\\bar{c}$ : « aucune des trois »."]};
const PARC_T = {"a!c + !a!b": "« graveur sans scanner » = $a\\bar{c}$ ; « ni graveur ni imprimante » = $\\bar{a}\\bar{b}$", "bc + a!b": "« imprimante et scanner » = $bc$ ; « graveur sans imprimante » = $a\\bar{b}$",
  "!b!c + ac": "« ni scanner ni imprimante » = $\\bar{b}\\bar{c}$ ; « graveur et scanner » = $ac$", "!ac + b!c": "« scanner sans graveur » = $\\bar{a}c$ ; « imprimante sans scanner » = $b\\bar{c}$",
  "abc + !a!b!c": "« les trois appareils » = $abc$ ; « aucun » = $\\bar{a}\\bar{b}\\bar{c}$"};
const ART = {"Absorption": "l'", "Idempotence": "l'", "De Morgan": "la loi de", "Involution": "l'", "Élément absorbant": "l'", "Élément neutre": "l'", "Tiers exclu": "le", "Non-contradiction": "la", "Distributivité": "la", "Associativité": "l'"};
/* description des cases d'un terme dans le tableau à 3 variables */
const NOMS = ["a", "b", "c"];
function cases(term){
  const t = B.table(B.lire(term), ABC), g = B.grille(ABC), L = [];
  g.lignes.forEach((l, li) => { const cols = g.cols.filter((c, ci) => t[B.caseIdx(ABC, li, ci)]).map(c => `$${B.lab(c)}$`); if(cols.length) L.push(`ligne $${B.lab(l)}$, colonne${cols.length > 1 ? "s" : ""} ${cols.join(" et ")}`); });
  const n = t.filter(Boolean).length;
  return `${L.join(" ; ")} (${n} case${n > 1 ? "s" : ""})`;
}
function rangs(t){ const g = B.grille(ABC); return g.lignes.map((l, li) => `ligne $${B.lab(l)}$ : ${g.cols.map((c, ci) => t[B.caseIdx(ABC, li, ci)]).join(" ")}`).join(" ; "); }

export default { banque: "maths-logique/ml-2-boole.json", n: 6, items: {
  "ml2-007": {tirer: R => { const [E, A, C] = R.un(REP); return {E, ET: tex(E), A, AT: tex(A),
    EXPL: `${C} Donc $${tex(E)} = ${tex(A)}$.\n> En algèbre de Boole, il n'y a ni coefficient ni exposant : pas de « $2a$ » ni de « $a^2$ ». Vérifie avec $a = 1$ puis $a = 0$ : répéter une lettre ne change pas la valeur.`}; }},
  "ml2-011": {n: 7, tirer: R => { const [E, A] = R.un(MORG); return {E: tex(E), ET: tex(E), A, AT: tex(A),
    EXPL: `De Morgan : on casse la barre longue, on met une barre sur **chaque** lettre et on **échange** $+$ et $\\cdot$ ; puis deux barres sur la même lettre s'annulent ($\\bar{\\bar{x}} = x$). $${tex(E)} = ${tex(A)}$.\n> **Piège** : garder le même signe ($+$ reste $+$) ; vérifie sur une valeur : ta réponse doit toujours valoir l'inverse de ce qu'il y a sous la barre.`}; }},
  "ml2-012": {n: 7, tirer: R => { const [F, P, F1, F2, F3] = R.un(PROP); return {F, P, F1, F2, F3,
    EXPL: `${F} : c'est ${ART[P]}${ART[P].endsWith("'") ? "" : " "}**${P.toLowerCase()}** : ${DEF[P]}.\n${[F1, F2, F3].map(x => `- ${x} : ${DEF[x]}.`).join("\n")}`}; }},
  "ml2-015": {n: 10, tirer: R => { const [E, A, C] = R.un(SIMP); return {E, ET: tex(E), A,
    EXPL: `${C} Donc $E = ${tex(A)}$.\n> **Méthode** : cherche deux termes qui ne diffèrent que par une lettre ($xy + x\\bar{y} = x$), puis applique l'absorption ($x + xy = x$) et $x + \\bar{x}y = x + y$. Vérifie sur une valeur ou deux.`}; }},
  "ml2-020": {n: 8, tirer: R => { const E = R.un(KARN), t = B.table(B.lire(E), ABC), termes = E.split("+").map(x => x.trim());
    return {E, ET: tex(E), EXPL: `On place chaque produit (3 lettres → 1 case, 2 lettres → 2 cases, 1 lettre → 4 cases) :\n${termes.map(x => `- $${tex(x)}$ : ${cases(x)}`).join("\n")}\n\nRésultat : ${rangs(t)}. Une case couverte deux fois reste simplement à 1.`}; }},
  "ml2-023": {n: 8, tirer: R => { const [T, N, nl, libres] = R.un(TERMES), f = [1, 2, 4, 8].filter(x => x !== N);
    return {T, N, F1: f[0], F2: f[1], EXPL: `$${T}$ fixe ${nl} variable${nl > 1 ? "s" : ""} sur 3. ${3 - nl ? `${3 - nl > 1 ? "Les variables libres" : "La variable libre"} (${libres}) ${3 - nl > 1 ? "prennent" : "prend"} les valeurs 0 et 1 : $2^{${3 - nl}} = ${N}$ cases.` : "Aucune variable n'est libre : le terme désigne une seule case."}\n> **Règle** : chaque lettre absente double le nombre de cases (3 lettres → 1, 2 → 2, 1 → 4).`}; }},
  "ml2-025": {n: 10, tirer: R => { for(;;){ const t = Array.from({length: 8}, () => R.un([0, 1])), n = t.filter(Boolean).length; if(n < 2 || n > 6) continue;
    const mn = B.minimal(t, ABC); if(mn.termes.length > 3) continue;
    return {...lignes(t), BITS: t.join(""), A: mn.expr, EXPL: `On entoure les 1 avec les **plus grandes** boucles possibles (2 ou 4 cases voisines, bords compris), en couvrant tous les 1 : ${decrire(t)}. Dans chaque boucle, on garde les variables qui ne changent pas. Donc $E = ${mn.tex}$.\n> **Piège** : faire des boucles trop petites (des cases seules) : le résultat est juste mais pas simplifié.`}; } }},
  "ml2-030": {n: 5, tirer: R => { const [P, A, F1, F2, F3] = R.un(PHR); return {P, A, F1, F2, F3,
    EXPL: `On traduit mot à mot : « et » / « mais » → produit, « ne … pas » / « ni » → barre sur la lettre. « ${P} » s'écrit donc $${A}$.\n${PIEGE_PHR[A].map(x => `- ${x}`).join("\n")}`}; }},
  "ml2-032": {n: 5, tirer: R => { const [P, A] = R.un(PARC); return {P, A,
    EXPL: `Chaque cas est un **produit** (« et », « sans » = barre), et le « ou » entre les cas devient une **somme** : ${PARC_T[A]}. Donc $${tex(A)}$.`}; }},
  "ml2-035": {n: 6, tirer: R => { const [E, A, C] = R.un(NAND); return {E, A, C,
    EXPL: `On remplace le nand par sa définition, $x \\uparrow y = \\overline{xy}$, puis on simplifie : ${C}\n> **Rappel** : le nand vaut 0 seulement quand ses deux entrées valent 1.`}; }}
}};

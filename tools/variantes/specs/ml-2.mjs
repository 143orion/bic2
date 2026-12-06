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
const TERMES = [["a", 4], ["\\bar{b}", 4], ["c", 4], ["ab", 2], ["\\bar{a}c", 2], ["b\\bar{c}", 2], ["a\\bar{b}c", 1], ["\\bar{a}\\bar{b}\\bar{c}", 1]];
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

export default { banque: "maths-logique/ml-2-boole.json", n: 6, items: {
  "ml2-007": {tirer: R => { const [E, A, C] = R.un(REP); return {E, ET: tex(E), A, AT: tex(A), C}; }},
  "ml2-011": {n: 7, tirer: R => { const [E, A] = R.un(MORG); return {E: tex(E), ET: tex(E), A, AT: tex(A)}; }},
  "ml2-012": {n: 7, tirer: R => { const [F, P, F1, F2, F3] = R.un(PROP); return {F, P, F1, F2, F3, EX: `${F} : ${P.toLowerCase()}.`}; }},
  "ml2-015": {n: 10, tirer: R => { const [E, A, C] = R.un(SIMP); return {E, ET: tex(E), A, C}; }},
  "ml2-020": {n: 8, tirer: R => { const E = R.un(KARN), t = B.table(B.lire(E), ABC), n = t.filter(Boolean).length;
    return {E, ET: tex(E), C: `${n} case${n > 1 ? "s" : ""} à 1 : on place chaque produit (3 lettres → 1 case, 2 lettres → 2 cases, 1 lettre → 4 cases).`}; }},
  "ml2-023": {n: 8, tirer: R => { const [T, N] = R.un(TERMES), f = [1, 2, 4, 8].filter(x => x !== N); const nl = (T.match(/[a-c]/g) || []).length;
    return {T, N, F1: f[0], F2: f[1], EX: `${nl} lettre${nl > 1 ? "s" : ""} sur 3 : ${3 - nl} variable${3 - nl > 1 ? "s" : ""} libre${3 - nl > 1 ? "s" : ""}, donc $2^{${3 - nl}} = ${N}$ case${N > 1 ? "s" : ""}.`}; }},
  "ml2-025": {n: 10, tirer: R => { for(;;){ const t = Array.from({length: 8}, () => R.un([0, 1])), n = t.filter(Boolean).length; if(n < 2 || n > 6) continue;
    const mn = B.minimal(t, ABC); if(mn.termes.length > 3) continue;
    return {...lignes(t), A: mn.expr, C: `Boucles : ${decrire(t)}. $E = ${mn.tex}$.`}; } }},
  "ml2-030": {n: 5, tirer: R => { const [P, A, F1, F2, F3] = R.un(PHR); return {P, A, F1, F2, F3, EX: `On traduit mot à mot (« mais » = et, « ne … pas » = barre) : $${A}$.`}; }},
  "ml2-032": {n: 5, tirer: R => { const [P, A] = R.un(PARC); return {P, A, EX: `Un produit par cas, puis la somme : $${tex(A)}$.`}; }},
  "ml2-035": {n: 6, tirer: R => { const [E, A, C] = R.un(NAND); return {E, A, C}; }}
}};

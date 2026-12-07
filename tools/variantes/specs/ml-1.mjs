/* Variantes du chapitre 1 (langage logique, ensembliste, applications) du module maths-logique.
   Chaque item à variantes a une correction propre à ses valeurs : clé EXPL (explication = "[[EXPL]]"). */
const ens = a => a.length ? "{" + [...a].sort((x, y) => x - y).join(", ") + "}" : "∅";
const ensT = a => a.length ? "\\{" + [...a].sort((x, y) => x - y).join(", ") + "\\}" : "\\varnothing";
const inter = (a, b) => a.filter(x => b.includes(x)), union = (a, b) => [...new Set([...a, ...b])], moins = (a, b) => a.filter(x => !b.includes(x));
const partie = (R, E, kmin, kmax) => R.melange(E).slice(0, R.entre(kmin, kmax)).sort((x, y) => x - y);
const E7 = [1, 2, 3, 4, 5, 6, 7];
const tri = a => [...a].sort((x, y) => x - y);
/* parcours commenté d'un ensemble : « 3 ✓, 5 ✗ » */
const parcours = (a, ok) => tri(a).map(x => `$${x}$ ${ok(x) ? "✓" : "✗"}`).join(", ");
/* polynôme a2 x² + a1 x + a0 écrit proprement (« 3x^2 - 2 ») ; tex : même chose (x^2 lisible par KaTeX et par expr.js) */
function poly(c, v = "x"){
  const t = [[c[0], v + "^2"], [c[1], v], [c[2], ""]].filter(([k]) => k !== 0);
  if(!t.length) return "0";
  return t.map(([k, m], i) => { const s = k < 0 ? "-" : "+", a = Math.abs(k), coef = m && a === 1 ? "" : String(a);
    return (i === 0 ? (k < 0 ? "-" : "") : ` ${s} `) + coef + m; }).join("");
}
const signe = (v, k) => k < 0 ? `${v} - ${-k}` : `${v} + ${k}`;   /* « t + 2 », « t - 3 » */
const pgcd = (a, b) => b ? pgcd(b, a % b) : Math.abs(a);
const frac = (n, d) => { if(d < 0){ n = -n; d = -d; } const g = pgcd(n, d) || 1; n /= g; d /= g; return d === 1 ? String(n) : `${n < 0 ? "-" : ""}\\frac{${Math.abs(n)}}{${d}}`; };

/* composées avec fonctions usuelles : [f, g, f∘g (expr.js), f∘g (tex), g∘f (tex)] */
const COMPO = [["e^x - 1", "x^2", "e^(x^2) - 1", "e^{x^2} - 1", "(e^x - 1)^2"], ["3x - \\pi", "\\sin x", "3sin(x) - pi", "3\\sin x - \\pi", "\\sin(3x - \\pi)"],
  ["\\sqrt{x}", "x^2 + 1", "sqrt(x^2 + 1)", "\\sqrt{x^2 + 1}", "(\\sqrt{x})^2 + 1 = x + 1"], ["\\ln x", "x^2 + 1", "ln(x^2 + 1)", "\\ln(x^2 + 1)", "(\\ln x)^2 + 1"],
  ["\\dfrac{1}{x}", "2x + 3", "1/(2x + 3)", "\\dfrac{1}{2x + 3}", "\\dfrac{2}{x} + 3"], ["\\cos x", "2x", "cos(2x)", "\\cos(2x)", "2\\cos x"], ["e^x", "3x - 2", "e^(3x - 2)", "e^{3x - 2}", "3e^x - 2"]];
/* décomposition, u inconnu : [h, v, u (expr.js), u (tex)] ; v inconnu : [h, u, v (expr.js), v (tex)] */
const DECU = [["\\sqrt{x^2 + 5}", "x^2 + 5", "sqrt(x)", "\\sqrt{x}"], ["(2x - 1)^4", "2x - 1", "x^4", "x^4"], ["\\dfrac{1}{x^2 + 1}", "x^2 + 1", "1/x", "\\dfrac{1}{x}"],
  ["e^{3x + 2}", "3x + 2", "e^x", "e^x"], ["\\ln(x^2 + 1)", "x^2 + 1", "ln(x)", "\\ln x"], ["\\cos(5x)", "5x", "cos(x)", "\\cos x"]];
const DECV = [["\\sqrt{4x + 1}", "\\sqrt{x}", "4x + 1", "4x + 1"], ["(x^2 - 3)^5", "x^5", "x^2 - 3", "x^2 - 3"], ["e^{x^2 + 1}", "e^x", "x^2 + 1", "x^2 + 1"],
  ["\\sin(2x - 1)", "\\sin x", "2x - 1", "2x - 1"], ["\\dfrac{1}{3x + 2}", "\\dfrac{1}{x}", "3x + 2", "3x + 2"], ["\\ln(5x)", "\\ln x", "5x", "5x"]];
/* deux bijections affines f(x) = ax + b, g(x) = cx + d et tout ce qu'il faut pour (g∘f)^-1 ; null si le piège g^-1∘f^-1 donne la même chose */
function recip(R){
  const a = R.un([2, 3, 4, -2]), b = R.un([1, -1, 3, -2]), c = R.un([1, 2, 3]), d = R.un([2, -3, 1, -1]);
  const M = a * c, K = c * b + d, P = b + a * d; if(K === P) return null;
  const q = (num, den) => den === 1 ? num : `\\dfrac{${num}}{${den}}`;
  const F = poly([0, a, b]), G = poly([0, c, d]), GF = poly([0, M, K]), FIT = q(poly([0, 1, -b]), a), GIT = q(poly([0, 1, -d]), c);
  return {F, G, GF, GFT: `${c === 1 ? "" : c}(${F}) ${d < 0 ? "-" : "+"} ${Math.abs(d)} = ${GF}`,
    FI: `(x - (${b}))/(${a})`, FIT, GI: `(x - (${d}))/(${c})`, GIT, R: `(x - (${K}))/(${M})`,
    RT: `\\dfrac{${GIT} ${b < 0 ? "+" : "-"} ${Math.abs(b)}}{${a}} = ${q(poly([0, 1, -K]), M)}`, PT: q(poly([0, 1, -P]), M)};
}

/* négations de comparaisons : [X, N, F1, F2, F3, frontière, pièges] */
const NEG = [
  ["x \\le 7", "x > 7", "x \\ge 7", "x < 7", "x \\neq 7", "7", ["$x \\ge 7$ : en $x = 7$, « $x \\le 7$ » est vrai ; sa négation doit y être fausse.", "$x < 7$ : contient $x = 0$, qui vérifie déjà $x \\le 7$.", "$x \\neq 7$ : c'est la négation de $x = 7$."]],
  ["x < 3", "x \\ge 3", "x > 3", "x \\le 3", "x \\neq 3", "3", ["$x > 3$ : oublie $x = 3$, où « $x < 3$ » est faux, donc où sa négation doit être vraie.", "$x \\le 3$ : contient $x = 0$, qui vérifie déjà $x < 3$.", "$x \\neq 3$ : c'est la négation de $x = 3$."]],
  ["x \\ge -2", "x < -2", "x \\le -2", "x > -2", "x \\neq -2", "-2", ["$x \\le -2$ : en $x = -2$, « $x \\ge -2$ » est vrai ; sa négation doit y être fausse.", "$x > -2$ : contient $x = 0$, qui vérifie déjà $x \\ge -2$.", "$x \\neq -2$ : c'est la négation de $x = -2$."]],
  ["x > 5", "x \\le 5", "x < 5", "x \\ge 5", "x = 5", "5", ["$x < 5$ : oublie $x = 5$, où « $x > 5$ » est faux, donc où sa négation doit être vraie.", "$x \\ge 5$ : contient $x = 6$, qui vérifie déjà $x > 5$.", "$x = 5$ : oublie tous les $x < 5$."]],
  ["x = 4", "x \\neq 4", "x > 4", "x < 4", "x \\le 4", "4", ["$x > 4$ : oublie les $x < 4$, qui rendent aussi « $x = 4$ » faux.", "$x < 4$ : oublie les $x > 4$.", "$x \\le 4$ : contient $x = 4$ lui-même."]],
  ["x \\neq 0", "x = 0", "x > 0", "x < 0", "x \\ge 0", "0", ["$x > 0$ : pour $x = 1$, « $x \\neq 0$ » est vrai ; sa négation ne peut pas l'être aussi.", "$x < 0$ : même problème avec $x = -1$.", "$x \\ge 0$ : contient $x = 1$, qui vérifie $x \\neq 0$."]]];
const NEGS = [["x \\le 7", "x\\s*>\\s*7", "x > 7", "x > 7", "7"], ["x < 3", "x\\s*(>=|≥)\\s*3", "x >= 3", "x \\ge 3", "3"], ["x \\ge -2", "x\\s*<\\s*-\\s*2", "x < -2", "x < -2", "-2"],
  ["x > 5", "x\\s*(<=|≤)\\s*5", "x <= 5", "x \\le 5", "5"], ["x = 4", "x\\s*(!=|≠|<>)\\s*4", "x != 4", "x \\neq 4", "4"], ["x \\le 0", "x\\s*>\\s*0", "x > 0", "x > 0", "0"]];
const PROPS = [["2 \\le 7", true], ["5 \\text{ est pair}", false], ["2^{10} = 1024", true], ["3 > 8", false], ["7 \\text{ est premier}", true], ["\\sqrt{9} = 4", false], ["10 \\text{ est pair}", true], ["2 + 2 = 5", false]];
const MORGAN = [["P \\wedge Q", "!P + !Q", "\\overline{P \\wedge Q} \\iff \\overline{P} \\vee \\overline{Q}", "la barre passe sur chaque lettre et $\\wedge$ devient $\\vee$"],
  ["P \\vee Q", "!P . !Q", "\\overline{P \\vee Q} \\iff \\overline{P} \\wedge \\overline{Q}", "la barre passe sur chaque lettre et $\\vee$ devient $\\wedge$"],
  ["P \\wedge \\overline{Q}", "!P + Q", "\\overline{P \\wedge \\overline{Q}} \\iff \\overline{P} \\vee \\overline{\\overline{Q}} \\iff \\overline{P} \\vee Q", "De Morgan, puis deux barres s'annulent sur $Q$"],
  ["\\overline{P} \\vee Q", "P . !Q", "\\overline{\\overline{P} \\vee Q} \\iff \\overline{\\overline{P}} \\wedge \\overline{Q} \\iff P \\wedge \\overline{Q}", "De Morgan, puis deux barres s'annulent sur $P$"],
  ["P \\vee \\overline{Q}", "!P . Q", "\\overline{P \\vee \\overline{Q}} \\iff \\overline{P} \\wedge Q", "De Morgan, puis deux barres s'annulent sur $Q$"],
  ["\\overline{P} \\wedge \\overline{Q}", "P + Q", "\\overline{\\overline{P} \\wedge \\overline{Q}} \\iff P \\vee Q", "De Morgan, puis deux barres s'annulent sur chaque lettre"]];
const CONTRA = [["x = 2 \\Rightarrow x^2 = 4", "x^2 \\neq 4 \\Rightarrow x \\neq 2", "x^2 = 4 \\Rightarrow x = 2", "x \\neq 2 \\Rightarrow x^2 \\neq 4", "x = 2", "x^2 = 4"],
  ["n \\text{ pair} \\Rightarrow n^2 \\text{ pair}", "n^2 \\text{ impair} \\Rightarrow n \\text{ impair}", "n^2 \\text{ pair} \\Rightarrow n \\text{ pair}", "n \\text{ impair} \\Rightarrow n^2 \\text{ impair}", "n \\text{ pair}", "n^2 \\text{ pair}"],
  ["x > 3 \\Rightarrow x > 1", "x \\le 1 \\Rightarrow x \\le 3", "x > 1 \\Rightarrow x > 3", "x \\le 3 \\Rightarrow x \\le 1", "x > 3", "x > 1"],
  ["\\text{il pleut} \\Rightarrow \\text{le sol est mouillé}", "\\text{le sol est sec} \\Rightarrow \\text{il ne pleut pas}", "\\text{le sol est mouillé} \\Rightarrow \\text{il pleut}", "\\text{il ne pleut pas} \\Rightarrow \\text{le sol est sec}", "\\text{il pleut}", "\\text{le sol est mouillé}"]];
const PRED = [["x \\ge 2", "x < 2", "x \\le 2", "0"], ["x^2 > 0", "x^2 \\le 0", "x^2 < 0", "0"], ["x + 1 \\neq 0", "x + 1 = 0", "x + 1 > 0", "-1"], ["e^x > 1", "e^x \\le 1", "e^x < 1", "0"], ["x < 10", "x \\ge 10", "x > 10", "10"]];
const QV = [["\\forall", "x \\ge 2", false, "un contre-exemple suffit : $x = 0$ ne vérifie pas $x \\ge 2$."], ["\\exists", "x \\ge 2", true, "un seul exemple suffit : $x = 3$ convient."],
  ["\\forall", "x^2 \\ge 0", true, "un carré de réel est toujours positif ou nul, aucun contre-exemple n'existe."], ["\\exists", "x^2 = -1", false, "un carré de réel n'est jamais négatif : aucun $x$ ne convient."],
  ["\\forall", "x + 1 > x", true, "on ajoute 1 à $x$ : le résultat est toujours plus grand, pour tout réel."], ["\\exists", "x^2 = 2", true, "un seul exemple suffit : $x = \\sqrt{2}$ convient."], ["\\forall", "x^2 > 0", false, "un contre-exemple suffit : pour $x = 0$, $x^2 = 0$, qui n'est pas $> 0$."]];
const INJ = [["-2x + 3", true, "$f(x_1) = f(x_2) \\Rightarrow -2x_1 + 3 = -2x_2 + 3 \\Rightarrow x_1 = x_2$."], ["3x^2 - 1", false, "$f(1) = f(-1) = 2$ avec $1 \\neq -1$ : le carré donne la même image à $x$ et $-x$."],
  ["5x - 4", true, "$5x_1 - 4 = 5x_2 - 4 \\Rightarrow 5x_1 = 5x_2 \\Rightarrow x_1 = x_2$."], ["|x|", false, "$f(2) = f(-2) = 2$ avec $2 \\neq -2$."], ["x^3", true, "$x_1^3 = x_2^3 \\Rightarrow x_1 = x_2$ (la fonction cube est strictement croissante : deux réels différents ont des cubes différents)."],
  ["\\cos x", false, "$f(0) = f(2\\pi) = 1$ avec $0 \\neq 2\\pi$ : le cosinus est périodique."], ["x^2 + 4", false, "$f(1) = f(-1) = 5$ avec $1 \\neq -1$."], ["e^x", true, "$e^{x_1} = e^{x_2} \\Rightarrow x_1 = x_2$ (on prend le logarithme des deux côtés)."]];
const liste = a => a.map(x => `- ${x}`).join("\n");

export default { banque: "maths-logique/ml-1-langages.json", n: 6, items: {
  "ml1-001": {tirer: R => { const [X, N, F1, F2, F3, k, pieges] = R.un(NEG); return {X, N, F1, F2, F3,
    EXPL: `Nier « $${X}$ », c'est garder **tous** les réels pour lesquels « $${X}$ » est faux : c'est $${N}$. Vérifie toujours la valeur frontière $x = ${k}$ : la proposition et sa négation ne doivent jamais être vraies (ou fausses) en même temps.\n${liste(pieges)}`}; }},
  "ml1-003": {tirer: R => { const [X, M, EX, NT, k] = R.un(NEGS); return {X, M, EX, NT,
    EXPL: `On prend tous les réels pour lesquels « $${X}$ » est faux : $${NT}$. Change le symbole et vérifie la frontière $x = ${k}$ : elle doit être d'un seul côté.\n> **Rappel** : $\\le$ ↔ $>$, $<$ ↔ $\\ge$, $=$ ↔ $\\neq$. Au clavier : \`>=\`, \`<=\`, \`!=\`.`}; }},
  "ml1-012": {n: 8, tirer: R => { const [[A, a], [B, b]] = R.melange(PROPS).slice(0, 2), v = a && b;
    const vf = x => x ? "vraie (1)" : "fausse (0)";
    return {A, B, R: v ? "vraie" : "fausse", NR: v ? "fausse" : "vraie", VP: a ? "vraie" : "fausse", VQ: b ? "vraie" : "fausse",
      EXPL: `On évalue chaque proposition : $P$ est ${vf(a)}, $Q$ est ${vf(b)}. Le ET n'est vrai que si **les deux** sont vraies : $P \\wedge Q = ${+a} \\wedge ${+b} = ${+v}$, donc $P \\wedge Q$ est **${v ? "vraie" : "fausse"}**.${v ? "" : `\n> **Piège** : ${a || b ? "une proposition vraie ne suffit pas pour un ET (ça suffirait pour un OU)." : "les deux sont fausses, le ET l'est forcément."}`}`}; }},
  "ml1-030": {tirer: R => { const [E, A, C, comment] = R.un(MORGAN); return {E, A, C,
    EXPL: `$${C}$ : ${comment}.\n> **Piège** : garder le même connecteur, ou oublier la barre sur une des lettres. Vérifie sur une ligne de la table : ta réponse doit toujours valoir l'inverse de $${E}$.`}; }},
  "ml1-032": {n: 4, tirer: R => { const [I, C, Rr, F, P, Q] = R.un(CONTRA); return {I, C, R: Rr, F,
    EXPL: `Ici $P$ : « $${P}$ » et $Q$ : « $${Q}$ ». La contraposée de $P \\Rightarrow Q$ est $\\overline{Q} \\Rightarrow \\overline{P}$ : on **échange** les deux côtés **et** on les **nie**. Elle est équivalente à l'implication de départ.\n- $${Rr}$ est la **réciproque** ($Q \\Rightarrow P$) : on a échangé sans nier, ce n'est pas équivalent.\n- $${F}$ ($\\overline{P} \\Rightarrow \\overline{Q}$) : on a nié sans échanger, ce n'est pas équivalent non plus (c'est la contraposée de la réciproque).`}; }},
  "ml1-040": {n: 5, tirer: R => { const [P, NP, FP, k] = R.un(PRED); return {P, NP, FP,
    EXPL: `Contredire « pour tout $x$, $${P}$ », c'est trouver **un** $x$ pour lequel $${P}$ est faux. On change $\\forall$ en $\\exists$ **et** on nie le prédicat : $\\exists x \\in \\mathbb{R},\\ ${NP}$.\n- $\\forall x,\\ ${NP}$ : quantificateur pas changé, c'est beaucoup plus fort qu'une négation.\n- $\\exists x,\\ ${P}$ : prédicat pas nié ; cette phrase peut être vraie en même temps que l'originale.\n- $\\forall x,\\ ${FP}$ : quantificateur pas changé, et $${FP}$ n'est pas la négation de $${P}$ (regarde $x = ${k}$).`}; }},
  "ml1-042": {n: 7, tirer: R => { const [Q, P, v, pourq] = R.un(QV); return {Q, P, R: v ? "vraie" : "fausse", NR: v ? "fausse" : "vraie", POURQ: pourq,
    EXPL: `${Q === "\\forall" ? "« Pour tout » : il faut que **tous** les réels vérifient le prédicat ; un seul contre-exemple rend la phrase fausse." : "« Il existe » : il suffit d'**un** réel qui vérifie le prédicat ; la phrase n'est fausse que si aucun ne convient."} Ici, ${pourq} La proposition est donc **${v ? "vraie" : "fausse"}**.\n> Avec un quantificateur, ce n'est plus un prédicat : c'est bien une proposition, qui a une valeur.`}; }},
  "ml1-045": {tirer: R => { const n = R.entre(3, 6), a = R.distincts(n, -9, 30), dbl = R.un([true, false]);
    const l = dbl ? [...a, a[0]] : a; return {E: "\\{" + R.melange(l).join(", ") + "\\}", C: n,
      EXPL: `Le cardinal est le nombre d'éléments **distincts**. Ici ${dbl ? `$${a[0]}$ est écrit deux fois, mais ne compte qu'une fois : ` : ""}les éléments sont $${ensT(a)}$, soit **${n}** éléments.${dbl ? `\n> **Piège** : compter les écritures (${n + 1}) au lieu des éléments.` : `\n> L'ordre d'écriture et le signe des nombres ne changent rien : on compte simplement.`}`}; }},
  "ml1-050": {tirer: R => { const n = R.entre(2, 6), a = tri(R.distincts(n, 0, 12));
    return {E: ensT(a), N: n, C: 2 ** n, EXPL: `$E$ a ${n} éléments. Pour fabriquer une partie, on décide pour **chaque** élément : dedans ou dehors, 2 choix. Donc $\\mathrm{Card}\\,\\mathcal{P}(E) = ${Array(n).fill(2).join(" \\times ")} = 2^{${n}} = ${2 ** n}$ (en comptant $\\varnothing$ et $E$).\n> **Piège** : calculer $${n}^2 = ${n * n}$ ou $2 \\times ${n} = ${2 * n}$.`}; }},
  "ml1-056": {tirer: R => { const B = partie(R, E7, 3, 5), inclus = R.un([true, false]);
    const A = inclus ? tri(R.melange(B).slice(0, 2)) : tri([R.un(B), R.un(moins(E7, B))]);
    const hors = moins(A, B); return {A: A.join(", "), B: B.join(", "), R: inclus ? "Oui" : "Non", NR: inclus ? "Non" : "Oui",
      EXPL: `$A \\subset B$ si **chaque** élément de $A$ est dans $B$. On vérifie les éléments de $A$ un par un : ${parcours(A, x => B.includes(x))}. ${inclus ? "Tous y sont : **oui**, $A \\subset B$." : `$${hors[0]}$ n'est pas dans $B$ : **non**, un seul élément manquant suffit.`}${inclus ? "" : "\n> **Piège** : un élément commun ne suffit pas, il les faut tous."}`}; }},
  "ml1-060": {tirer: R => { for(;;){ const A = partie(R, E7, 3, 4), B = partie(R, E7, 3, 4), I = inter(A, B); if(!I.length) continue;
    return {A: ensT(A), B: ensT(B), I: ens(I), IT: ensT(I),
      EXPL: `$A \\cap B$ : les éléments de $A$ **qui sont aussi** dans $B$. On parcourt $A$ : ${parcours(A, x => B.includes(x))}. Donc $A \\cap B = ${ensT(I)}$.\n> **Piège** : ne pas réunir les deux ensembles : $${ensT(union(A, B))}$, c'est $A \\cup B$.`}; } }},
  "ml1-061": {tirer: R => { const A = partie(R, E7, 2, 4), B = partie(R, E7, 2, 4), U = union(A, B), c = inter(A, B);
    return {A: ensT(A), B: ensT(B), U: ens(U), UT: ensT(U),
      EXPL: `$A \\cup B$ : tout ce qui est dans $A$ **ou** dans $B$. On écrit $A$, puis on ajoute les éléments de $B$ qui manquent (${moins(B, A).length ? moins(tri(B), A).map(x => `$${x}$`).join(", ") : "aucun"}) : $A \\cup B = ${ensT(U)}$.${c.length ? `\n> ${c.map(x => `$${x}$`).join(", ")} ${c.length > 1 ? "sont" : "est"} dans les deux, mais ne s'écri${c.length > 1 ? "vent" : "t"} qu'une fois.` : ""}`}; }},
  "ml1-062": {tirer: R => { const N = R.entre(6, 9), E = [...Array(N).keys()].map(k => k + 1), A = partie(R, E, 2, 5), C = moins(E, A);
    return {N, A: ensT(A), C: ens(C), CT: ensT(C),
      EXPL: `Le complémentaire de $A$ dans $E$ contient les éléments de $E$ **qui ne sont pas** dans $A$. On parcourt $E$ de 1 à ${N} et on garde ceux qui manquent à $A$ : $\\overline{A} = ${ensT(C)}$.\n> **Vérification** : $\\mathrm{Card}\\,A + \\mathrm{Card}\\,\\overline{A} = ${A.length} + ${C.length} = ${N} = \\mathrm{Card}\\,E$.`}; }},
  "ml1-080": {tirer: R => { for(;;){ const A = partie(R, E7, 3, 5), B = partie(R, E7, 3, 4), D = moins(A, B); if(!D.length || D.length === A.length) continue;
    return {A: ensT(A), B: ensT(B), D: ens(D), DT: ensT(D),
      EXPL: `$A \\setminus B$ : on part de $A$ et on **retire** ce qui est dans $B$. On parcourt $A$ (✓ = gardé) : ${parcours(A, x => !B.includes(x))}. Donc $A \\setminus B = ${ensT(D)}$.\n> **Piège** : ajouter les éléments de $B$ qui ne sont pas dans $A$ ; ça, c'est la différence symétrique.`}; } }},
  "ml1-081": {tirer: R => { for(;;){ const A = partie(R, E7, 3, 5), B = partie(R, E7, 3, 4), D = moins(union(A, B), inter(A, B)); if(!D.length || !inter(A, B).length) continue;
    return {A: ensT(A), B: ensT(B), D: ens(D), DT: ensT(D),
      EXPL: `$A \\Delta B$ : les éléments qui sont dans **un seul** des deux ensembles. $A \\setminus B = ${ensT(moins(A, B))}$ et $B \\setminus A = ${ensT(moins(B, A))}$, donc $A \\Delta B = ${ensT(D)}$.\n> **Piège** : garder la partie commune $${ensT(inter(A, B))}$ ; elle est justement exclue.`}; } }},
  "ml1-085": {tirer: R => { const N = R.entre(2, 9), M = R.entre(2, 9); return {N, M, P: N * M,
    EXPL: `Chacun des ${N} éléments de $E$ forme un couple avec chacun des ${M} éléments de $F$ : $${N} \\times ${M} = ${N * M}$ couples. Imagine un tableau de ${N} lignes et ${M} colonnes, une case par couple.\n> **Piège** : additionner ($${N} + ${M} = ${N + M}$).`}; }},
  "ml1-086": {tirer: R => { const E = tri(R.distincts(2, 0, 5)), F = tri(R.distincts(R.entre(2, 3), 0, 6)), P = E.flatMap(x => F.map(y => `(${x},${y})`));
    return {E: ensT(E), F: ensT(F), P: "{" + P.join(", ") + "}", PT: "\\{" + P.join(", ") + "\\}",
      EXPL: `On fixe le 1er élément de $E$ ($${E[0]}$) et on l'associe à chaque élément de $F$, puis on recommence avec $${E[1]}$ : $E \\times F = \\{${P.join(", ")}\\}$, soit $2 \\times ${F.length} = ${P.length}$ couples.\n> **Piège** : écrire un couple à l'envers. La 1re coordonnée vient toujours de $E$.`}; }},
  "ml1-096": {tirer: R => { const X = R.entre(-3, 6), A = frac(X + 1, 3), I = 3 * X - 1, F = 3 * X + 1;
    return {X, I, A, F, EXPL: `L'**image** de $${X}$, c'est $f(${X})$ : on remplace $x$ par $${X}$. $f(${X}) = 3 \\times ${X < 0 ? `(${X})` : X} - 1 = ${I}$.\n- $${A}$ est l'**antécédent** de $${X}$ : la solution de $3x - 1 = ${X}$. On a inversé les rôles.\n- $${F}$ : erreur de signe ($3 \\times ${X < 0 ? `(${X})` : X} + 1$).`}; }},
  "ml1-100": {tirer: R => { const a = R.un([2, 3, 4, 5, -2, -3]), b = R.un([1, 2, 3, 5, -1, -4]), F = poly([0, a, b]), num = poly([0, 1, -b], "y");
    return {F, X: `(y - (${b}))/(${a})`, XT: `\\dfrac{${num}}{${a}}`,
      EXPL: `On isole $x$ : $y = ${F} \\iff ${a}x = ${num} \\iff x = \\dfrac{${num}}{${a}}$. Ce $x$ est un réel pour tout $y$ réel : chaque $y$ a un antécédent, $f$ est **surjective**.\n> **Vérification** : $f\\left(\\frac{${num}}{${a}}\\right) = ${a} \\cdot \\frac{${num}}{${a}} ${b < 0 ? "-" : "+"} ${Math.abs(b)} = y$ ✓.`}; }},
  "ml1-105": {n: 8, tirer: R => { const [F, v, pourq] = R.un(INJ); return {F, R: v ? "Oui" : "Non", NR: v ? "Non" : "Oui", POURQ: pourq,
    EXPL: v ? `Pour montrer l'injectivité, on part de $f(x_1) = f(x_2)$ et on doit arriver à $x_1 = x_2$ : ${pourq} $f$ est **injective**.` : `Pour montrer que $f$ n'est **pas** injective, un seul contre-exemple suffit : deux réels différents de même image. ${pourq}\n> **Astuce** : carré, valeur absolue, cosinus… donnent souvent la même image à deux réels différents.`}; }},
  "ml1-106": {tirer: R => { const X = R.un([1, 2, 3, 4, 5, -1, -2, -3]), v = 3 * X * X - 1; return {X, O: -X,
    EXPL: `$f(x) = 3x^2 - 1$ ne dépend que de $x^2$, et $x$ et $-x$ ont le même carré. Donc $f(${-X}) = 3 \\times ${X * X} - 1 = ${v} = f(${X})$, avec $${-X} \\neq ${X}$ : $x_2 = ${-X}$ convient, et $f$ n'est **pas injective**.`}; }},
  "ml1-110": {tirer: R => { const a = R.un([2, 3, 4, 5, -2]), b = R.un([1, 2, 3, -1, -5]), F = poly([0, a, b]);
    return {F, R: `(x - (${b}))/(${a})`, RY: `\\frac{${poly([0, 1, -b], "y")}}{${a}}`, RT: `\\dfrac{${poly([0, 1, -b])}}{${a}}`,
      EXPL: `1. On résout $y = f(x)$ en $x$ : $y = ${F} \\iff x = \\dfrac{${poly([0, 1, -b], "y")}}{${a}}$.\n2. C'est $f^{-1}(y)$. On renomme la variable : $f^{-1}(x) = \\dfrac{${poly([0, 1, -b])}}{${a}}$.\n> **Vérification** : $f(f^{-1}(x)) = x$ ✓. **Piège** : $f^{-1}$ n'est pas $\\frac{1}{f}$.`}; }},
  "ml1-115": {tirer: R => { const a = R.un([2, 3, -1, 5]), b = R.un([1, -1, 2, -3]), k = R.un([2, 4, 3, -1]);
    const G = poly([k, 0, 0]), FG = poly([a * k, 0, b]), GF = poly([k * a * a, 2 * k * a * b, k * b * b]);
    return {F: poly([0, a, b]), G, FG, FGT: `${a}(${G}) ${b < 0 ? "-" : "+"} ${Math.abs(b)} = ${FG}`,
      EXPL: `$f \\circ g(x) = f(g(x))$ : on calcule $g$ d'abord, puis on remplace $x$ par $g(x) = ${G}$ dans $f$ : $f(${G}) = ${a}(${G}) ${b < 0 ? "-" : "+"} ${Math.abs(b)} = ${FG}$.\n> **Piège** : calculer $g \\circ f(x) = g(f(x)) = ${GF}$, qui est différent.`}; }},
  "ml1-159": {n: 8, tirer: R => { const a = R.un([2, 3, -1, 4]), b = R.un([1, -1, 2, -3]), c = R.un([1, -1, 2, 3]), A = R.un([-2, -1, 1, 2, 3]);
    const GA = A * A + c, Rr = a * GA + b, FA = a * A + b, GF = FA * FA + c, AP = A < 0 ? `(${A})` : A, GAP = GA < 0 ? `(${GA})` : GA, FAP = FA < 0 ? `(${FA})` : FA;
    const fx = k => a === 1 ? `${k}` : a === -1 ? `-${k}` : `${a} \\times ${k}`;
    return {F: poly([0, a, b]), G: poly([1, 0, c]), A, R: Rr,
      EXPL: `$f \\circ g(${A}) = f(g(${A}))$ : on calcule $g$ d'abord.\n1. $g(${A}) = ${AP}^2 ${c < 0 ? "-" : "+"} ${Math.abs(c)} = ${GA}$.\n2. Puis $f$ : $f(${GA}) = ${fx(GAP)} ${b < 0 ? "-" : "+"} ${Math.abs(b)} = ${Rr}$.\n> **Piège** : commencer par $f$ donne $g(f(${A})) = g(${FA}) = ${FAP}^2 ${c < 0 ? "-" : "+"} ${Math.abs(c)} = ${GF}$ : c'est $g \\circ f(${A})$.`}; }},
  "ml1-161": {n: 8, tirer: R => { const a = R.un([2, 3, -2, 4, 5]), b = R.un([1, -1, 2, -3, 3]), F = poly([0, a, b]), FF = poly([0, a * a, a * b + b]);
    return {F, FF, EXPL: `$f \\circ f(x) = f(f(x))$ : on remplace $x$ par $f(x) = ${F}$ dans $f$ : $f(${F}) = ${a}(${F}) ${b < 0 ? "-" : "+"} ${Math.abs(b)} = ${FF}$.\n> **Piège** : $f \\circ f$ n'est pas $f^2 = f \\times f$ : $(${F})^2 = ${poly([a * a, 2 * a * b, b * b])}$, c'est une autre fonction.`}; }},
  "ml1-162": {n: 7, tirer: R => { const [F, G, FG, FGT, GF] = R.un(COMPO);
    return {F, G, FG, EXPL: `$f \\circ g(x) = f(g(x))$ : on calcule $g$ d'abord, puis on remplace la variable de $f$ par **toute** l'expression $g(x) = ${G}$ : $f \\circ g(x) = ${FGT}$.\n> **Piège** : $g \\circ f(x) = ${GF}$, c'est l'autre ordre ($f$ d'abord).`}; }},
  "ml1-170": {n: 6, tirer: R => { const [H, V, U, UT] = R.un(DECU);
    return {H, V, U, EXPL: `Dans $h(x) = ${H}$, on calcule d'abord $${V}$ (c'est $v$), puis on applique au résultat la dernière opération : $u(x) = ${UT}$.\nVérification : $u(v(x)) = u(${V}) = ${H}$ ✓.\n> **Piège** : écrire $u(x) = ${H}$. $u$ ne reçoit que le résultat de $v$ : on l'écrit avec la variable $x$.`}; }},
  "ml1-171": {n: 6, tirer: R => { const [H, U, V, VT] = R.un(DECV);
    return {H, U, V, EXPL: `La dernière opération de $h(x) = ${H}$ est celle de $u(x) = ${U}$. Elle porte sur $${VT}$ : c'est l'intérieur, donc $v(x) = ${VT}$.\nVérification : $u(v(x)) = u(${VT}) = ${H}$ ✓.\n> **Piège** : redonner toute l'expression $${H}$ : $v$ n'est que l'intérieur.`}; }},
  "ml1-174": {n: 8, tirer: R => { for(;;){ const o = recip(R); if(o) return {F: o.F, G: o.G, R: o.R,
    EXPL: `1. On calcule les réciproques : $f^{-1}(x) = ${o.FIT}$ et $g^{-1}(x) = ${o.GIT}$.\n2. $(g \\circ f)^{-1} = f^{-1} \\circ g^{-1}$ ($g^{-1}$ agit d'abord) : $f^{-1}(g^{-1}(x)) = ${o.RT}$.\n> **Vérification** : $g \\circ f(x) = ${o.GF}$, et en y remplaçant $x$ par ce résultat on retrouve $x$ ✓. **Piège** : $g^{-1} \\circ f^{-1}$ donne $${o.PT}$, faux.`}; } }},
  /* ---- exos ---- */
  "ml1-150": {n: 8, tirer: R => { for(;;){
    const [A, B, C, D] = [0, 1, 2, 3].map(() => partie(R, E7, 3, 5));
    const AB = inter(A, B), CD = inter(C, D), R1 = union(AB, CD), AC = union(A, C), BD = union(B, D), R2 = inter(AC, BD);
    const NA = moins(E7, A), NAD = inter(NA, D), NNAD = moins(E7, NAD), BC = union(B, C), NBC = moins(E7, BC), R3 = inter(NNAD, NBC), AUB = union(A, B), R4 = moins(AUB, AB);
    if(!AB.length || !R1.length || !R4.length || R2.length === 7 || !NA.length) continue;
    const o = {A, B, C, D, AB, CD, R1, AC, BD, R2, NA, NAD, NNAD, BC, NBC, R3, AUB, R4}, v = {};
    for(const [k, x] of Object.entries(o)){ v[k + "T"] = ensT(x); v[k] = ens(x); }
    for(const k of ["A", "B", "C", "D"]) v[k] = ensT(o[k]);
    return v; } }},
  "ml1-151": {tirer: R => { const E = tri(R.distincts(2, 0, 7)), F = tri(R.distincts(R.entre(2, 3), 0, 9)), L = E.flatMap(x => F.map(y => `(${x},${y})`));
    return {E: ensT(E), F: ensT(F), NE: E.length, NF: F.length, P: E.length * F.length, L: "{" + L.join(", ") + "}", LT: "\\{" + L.join(", ") + "\\}"}; }},
  "ml1-152": {n: 8, tirer: R => { const A = R.entre(2, 5), P = R.un([1, 2, 3, -1, -2]), K = R.un([1, 2, 3, -1, -2, -3]), Q = A * P - K;
    return {A, P, Q, K, PP: P < 0 ? `(${P})` : P, QP: Q < 0 ? `(${Q})` : Q, KP: K < 0 ? `(${K})` : K, XP: signe("t", P), YQ: poly([0, A, Q], "t"), TX: signe("x", -P)}; }},
  "ml1-154": {tirer: R => { for(;;){ const A = R.entre(1, 6), B = R.entre(1, 6); if(A === B) continue; const d = pgcd(A, B), n = A / d, m = B / d;
    return {A, B, S: A + B, F0: m === 1 ? String(-n) : `-\\frac{${n}}{${m}}`}; } }},
  "ml1-157": {tirer: R => { const a = R.un([2, 3, -2, 4]), b = R.un([1, -1, 2, 3]), c = R.un([-1, 1, -2, 3]);
    const F = poly([0, a, b]), G = poly([1, 0, c]);
    return {F, G, FG: poly([a, 0, a * c + b]), FGT: `${a}(${G}) ${b < 0 ? "-" : "+"} ${Math.abs(b)} = ${poly([a, 0, a * c + b])}`, FGD: `f(${G}) = ${a}(${G}) ${b < 0 ? "-" : "+"} ${Math.abs(b)}`,
      GF: poly([a * a, 2 * a * b, b * b + c]), GFD: `(${F})^2 ${c < 0 ? "-" : "+"} ${Math.abs(c)}`, GFT: poly([a * a, 2 * a * b, b * b + c])}; }},
  "ml1-176": {n: 8, tirer: R => { for(;;){ const o = recip(R); if(o) return {F: o.F, G: o.G, GF: o.GF, GFT: o.GFT, FI: o.FI, FIT: o.FIT, GI: o.GI, GIT: o.GIT, R: o.R, RT: o.RT}; } }}
}};

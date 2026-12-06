/* Variantes du chapitre 1 (langage logique, ensembliste, applications) du module maths-logique. */
const ens = a => a.length ? "{" + [...a].sort((x, y) => x - y).join(", ") + "}" : "∅";
const ensT = a => a.length ? "\\{" + [...a].sort((x, y) => x - y).join(", ") + "\\}" : "\\varnothing";
const inter = (a, b) => a.filter(x => b.includes(x)), union = (a, b) => [...new Set([...a, ...b])], moins = (a, b) => a.filter(x => !b.includes(x));
const partie = (R, E, kmin, kmax) => R.melange(E).slice(0, R.entre(kmin, kmax)).sort((x, y) => x - y);
const E7 = [1, 2, 3, 4, 5, 6, 7];
/* polynôme a2 x² + a1 x + a0 écrit proprement (« 3x^2 - 2 ») ; tex : même chose (x^2 lisible par KaTeX et par expr.js) */
function poly(c, v = "x"){
  const t = [[c[0], v + "^2"], [c[1], v], [c[2], ""]].filter(([k]) => k !== 0);
  if(!t.length) return "0";
  return t.map(([k, m], i) => { const s = k < 0 ? "-" : "+", a = Math.abs(k), coef = m && a === 1 ? "" : String(a);
    return (i === 0 ? (k < 0 ? "-" : "") : ` ${s} `) + coef + m; }).join("");
}
const signe = (v, k) => k < 0 ? `${v} - ${-k}` : `${v} + ${k}`;   /* « t + 2 », « t - 3 » */
const pgcd = (a, b) => b ? pgcd(b, a % b) : Math.abs(a);

const NEG = [["x \\le 7", "x > 7", "x \\ge 7", "x < 7", "x \\neq 7"], ["x < 3", "x \\ge 3", "x > 3", "x \\le 3", "x \\neq 3"], ["x \\ge -2", "x < -2", "x \\le -2", "x > -2", "x \\neq -2"],
  ["x > 5", "x \\le 5", "x < 5", "x \\ge 5", "x = 5"], ["x = 4", "x \\neq 4", "x > 4", "x < 4", "x \\le 4"], ["x \\neq 0", "x = 0", "x > 0", "x < 0", "x \\ge 0"]];
const NEGS = [["x \\le 7", "x\\s*>\\s*7", "x > 7", "x > 7"], ["x < 3", "x\\s*(>=|≥)\\s*3", "x >= 3", "x \\ge 3"], ["x \\ge -2", "x\\s*<\\s*-\\s*2", "x < -2", "x < -2"],
  ["x > 5", "x\\s*(<=|≤)\\s*5", "x <= 5", "x \\le 5"], ["x = 4", "x\\s*(!=|≠|<>)\\s*4", "x != 4", "x \\neq 4"], ["x \\le 0", "x\\s*>\\s*0", "x > 0", "x > 0"]];
const PROPS = [["2 \\le 7", true], ["5 \\text{ est pair}", false], ["2^{10} = 1024", true], ["3 > 8", false], ["7 \\text{ est premier}", true], ["\\sqrt{9} = 4", false], ["10 \\text{ est pair}", true], ["2 + 2 = 5", false]];
const MORGAN = [["P \\wedge Q", "!P + !Q", "De Morgan : $\\overline{P \\wedge Q} \\iff \\overline{P} \\vee \\overline{Q}$."],
  ["P \\vee Q", "!P . !Q", "De Morgan : $\\overline{P \\vee Q} \\iff \\overline{P} \\wedge \\overline{Q}$."],
  ["P \\wedge \\overline{Q}", "!P + Q", "De Morgan, puis $\\overline{\\overline{Q}} = Q$ : $\\overline{P} \\vee Q$."],
  ["\\overline{P} \\vee Q", "P . !Q", "De Morgan, puis $\\overline{\\overline{P}} = P$ : $P \\wedge \\overline{Q}$."],
  ["P \\vee \\overline{Q}", "!P . Q", "De Morgan : $\\overline{P} \\wedge Q$."],
  ["\\overline{P} \\wedge \\overline{Q}", "P + Q", "De Morgan : $P \\vee Q$."]];
const CONTRA = [["x = 2 \\Rightarrow x^2 = 4", "x^2 \\neq 4 \\Rightarrow x \\neq 2", "x^2 = 4 \\Rightarrow x = 2", "x \\neq 2 \\Rightarrow x^2 \\neq 4"],
  ["n \\text{ pair} \\Rightarrow n^2 \\text{ pair}", "n^2 \\text{ impair} \\Rightarrow n \\text{ impair}", "n^2 \\text{ pair} \\Rightarrow n \\text{ pair}", "n \\text{ impair} \\Rightarrow n^2 \\text{ impair}"],
  ["x > 3 \\Rightarrow x > 1", "x \\le 1 \\Rightarrow x \\le 3", "x > 1 \\Rightarrow x > 3", "x \\le 3 \\Rightarrow x \\le 1"],
  ["\\text{il pleut} \\Rightarrow \\text{le sol est mouillé}", "\\text{le sol est sec} \\Rightarrow \\text{il ne pleut pas}", "\\text{le sol est mouillé} \\Rightarrow \\text{il pleut}", "\\text{il ne pleut pas} \\Rightarrow \\text{le sol est sec}"]];
const PRED = [["x \\ge 2", "x < 2", "x \\le 2"], ["x^2 > 0", "x^2 \\le 0", "x^2 < 0"], ["x + 1 \\neq 0", "x + 1 = 0", "x + 1 > 0"], ["e^x > 1", "e^x \\le 1", "e^x < 1"], ["x < 10", "x \\ge 10", "x > 10"]];
const QV = [["\\forall", "x \\ge 2", false, "Un contre-exemple suffit : $x = 0$ ne vérifie pas $x \\ge 2$."], ["\\exists", "x \\ge 2", true, "$x = 3$ convient."],
  ["\\forall", "x^2 \\ge 0", true, "Un carré est toujours positif ou nul."], ["\\exists", "x^2 = -1", false, "Un carré réel n'est jamais négatif : aucun $x$ ne convient."],
  ["\\forall", "x + 1 > x", true, "Vrai pour tout réel."], ["\\exists", "x^2 = 2", true, "$x = \\sqrt{2}$ convient."], ["\\forall", "x^2 > 0", false, "Contre-exemple : $x = 0$."]];
const INJ = [["-2x + 3", true, "$f(x_1) = f(x_2) \\Rightarrow -2x_1 = -2x_2 \\Rightarrow x_1 = x_2$."], ["3x^2 - 1", false, "$f(1) = f(-1) = 2$ avec $1 \\neq -1$."],
  ["5x - 4", true, "$5x_1 - 4 = 5x_2 - 4 \\Rightarrow x_1 = x_2$."], ["|x|", false, "$f(2) = f(-2) = 2$."], ["x^3", true, "$x_1^3 = x_2^3 \\Rightarrow x_1 = x_2$ (la fonction cube est strictement croissante)."],
  ["\\cos x", false, "$f(0) = f(2\\pi) = 1$."], ["x^2 + 4", false, "$f(1) = f(-1) = 5$."], ["e^x", true, "$e^{x_1} = e^{x_2} \\Rightarrow x_1 = x_2$ (on prend le logarithme)."]];

export default { banque: "maths-logique/ml-1-langages.json", n: 6, items: {
  "ml1-001": {tirer: R => { const [X, N, F1, F2, F3] = R.un(NEG); return {X, N, F1, F2, F3, POURQ: /=/.test(X) || /neq/.test(X) ? "égal devient différent, et inversement" : "le cas d'égalité change de camp"}; }},
  "ml1-003": {tirer: R => { const [X, M, EX, NT] = R.un(NEGS); return {X, M, EX, NT}; }},
  "ml1-012": {n: 8, tirer: R => { const [[A, a], [B, b]] = R.melange(PROPS).slice(0, 2), v = a && b;
    return {A, B, R: v ? "vraie" : "fausse", NR: v ? "fausse" : "vraie", VP: a ? "vraie" : "fausse", VQ: b ? "vraie" : "fausse"}; }},
  "ml1-030": {tirer: R => { const [E, A, C] = R.un(MORGAN); return {E, A, C}; }},
  "ml1-032": {n: 4, tirer: R => { const [I, C, Rr, F] = R.un(CONTRA); return {I, C, R: Rr, F}; }},
  "ml1-040": {n: 5, tirer: R => { const [P, NP, FP] = R.un(PRED); return {P, NP, FP}; }},
  "ml1-042": {n: 7, tirer: R => { const [Q, P, v, POURQ] = R.un(QV); return {Q, P, R: v ? "vraie" : "fausse", NR: v ? "fausse" : "vraie", POURQ}; }},
  "ml1-045": {tirer: R => { const n = R.entre(3, 6), a = R.distincts(n, -9, 30), dbl = R.un([true, false]);
    const liste = dbl ? [...a, a[0]] : a; return {E: "\\{" + R.melange(liste).join(", ") + "\\}", C: n, DET: dbl ? `${n} éléments ($${a[0]}$ écrit deux fois ne compte qu'une fois)` : `${n} éléments`}; }},
  "ml1-050": {tirer: R => { const n = R.entre(2, 6), a = R.distincts(n, 0, 12).sort((x, y) => x - y); return {E: ensT(a), N: n, C: 2 ** n}; }},
  "ml1-056": {tirer: R => { const B = partie(R, E7, 3, 5), inclus = R.un([true, false]);
    const A = inclus ? R.melange(B).slice(0, 2).sort((x, y) => x - y) : [R.un(B), R.un(moins(E7, B))].sort((x, y) => x - y);
    const hors = moins(A, B); return {A: A.join(", "), B: B.join(", "), R: inclus ? "Oui" : "Non", NR: inclus ? "Non" : "Oui", POURQ: inclus ? `Tous les éléments de $A$ sont dans $B$.` : `$${hors[0]} \\in A$ mais $${hors[0]} \\notin B$.`}; }},
  "ml1-060": {tirer: R => { for(;;){ const A = partie(R, E7, 3, 4), B = partie(R, E7, 3, 4), I = inter(A, B); if(!I.length) continue; return {A: ensT(A), B: ensT(B), I: ens(I), IT: ensT(I)}; } }},
  "ml1-061": {tirer: R => { const A = partie(R, E7, 2, 4), B = partie(R, E7, 2, 4), U = union(A, B); return {A: ensT(A), B: ensT(B), U: ens(U), UT: ensT(U)}; }},
  "ml1-062": {tirer: R => { const N = R.entre(6, 9), E = [...Array(N).keys()].map(k => k + 1), A = partie(R, E, 2, 5), C = moins(E, A); return {N, A: ensT(A), C: ens(C), CT: ensT(C)}; }},
  "ml1-080": {tirer: R => { for(;;){ const A = partie(R, E7, 3, 5), B = partie(R, E7, 3, 4), D = moins(A, B); if(!D.length || D.length === A.length) continue; return {A: ensT(A), B: ensT(B), D: ens(D), DT: ensT(D)}; } }},
  "ml1-081": {tirer: R => { for(;;){ const A = partie(R, E7, 3, 5), B = partie(R, E7, 3, 4), D = moins(union(A, B), inter(A, B)); if(!D.length || !inter(A, B).length) continue; return {A: ensT(A), B: ensT(B), D: ens(D), DT: ensT(D)}; } }},
  "ml1-085": {tirer: R => { const N = R.entre(2, 9), M = R.entre(2, 9); return {N, M, P: N * M}; }},
  "ml1-086": {tirer: R => { const E = R.distincts(2, 0, 5).sort((x, y) => x - y), F = R.distincts(R.entre(2, 3), 0, 6).sort((x, y) => x - y), P = E.flatMap(x => F.map(y => `(${x},${y})`));
    return {E: ensT(E), F: ensT(F), P: "{" + P.join(", ") + "}", PT: "\\{" + P.join(", ") + "\\}"}; }},
  "ml1-096": {tirer: R => { const X = R.entre(-3, 6); return {X, I: 3 * X - 1, A: (X + 1) / 3 === Math.round((X + 1) / 3) ? (X + 1) / 3 : `\\frac{${X + 1}}{3}`, F: 3 * X + 1}; }},
  "ml1-100": {tirer: R => { const a = R.un([2, 3, 4, 5, -2, -3]), b = R.un([1, 2, 3, 5, -1, -4]), F = poly([0, a, b]);
    return {F, X: `(y - (${b}))/(${a})`, XT: `\\dfrac{${poly([0, 1, -b], "y")}}{${a}}`}; }},
  "ml1-105": {n: 8, tirer: R => { const [F, v, POURQ] = R.un(INJ); return {F, R: v ? "Oui" : "Non", NR: v ? "Non" : "Oui", POURQ}; }},
  "ml1-106": {tirer: R => { const X = R.un([1, 2, 3, 4, 5, -1, -2, -3]); return {X, O: -X}; }},
  "ml1-110": {tirer: R => { const a = R.un([2, 3, 4, 5, -2]), b = R.un([1, 2, 3, -1, -5]), F = poly([0, a, b]);
    return {F, R: `(x - (${b}))/(${a})`, RY: `\\frac{${poly([0, 1, -b], "y")}}{${a}}`, RT: `\\dfrac{${poly([0, 1, -b])}}{${a}}`}; }},
  "ml1-115": {tirer: R => { const a = R.un([2, 3, -1, 5]), b = R.un([1, -1, 2, -3]), k = R.un([2, 4, 3, -1]);
    return {F: poly([0, a, b]), G: poly([k, 0, 0]), FG: poly([a * k, 0, b]), FGT: `${a}(${poly([k, 0, 0])}) ${b < 0 ? "-" : "+"} ${Math.abs(b)} = ${poly([a * k, 0, b])}`}; }},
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
  "ml1-151": {tirer: R => { const E = R.distincts(2, 0, 7).sort((x, y) => x - y), F = R.distincts(R.entre(2, 3), 0, 9).sort((x, y) => x - y), L = E.flatMap(x => F.map(y => `(${x},${y})`));
    return {E: ensT(E), F: ensT(F), NE: E.length, NF: F.length, P: E.length * F.length, L: "{" + L.join(", ") + "}", LT: "\\{" + L.join(", ") + "\\}"}; }},
  "ml1-152": {n: 8, tirer: R => { const A = R.entre(2, 5), P = R.un([1, 2, 3, -1, -2]), K = R.un([1, 2, 3, -1, -2, -3]), Q = A * P - K;
    return {A, P, Q, K, PP: P < 0 ? `(${P})` : P, QP: Q < 0 ? `(${Q})` : Q, KP: K < 0 ? `(${K})` : K, XP: signe("t", P), YQ: poly([0, A, Q], "t"), TX: signe("x", -P)}; }},
  "ml1-154": {tirer: R => { for(;;){ const A = R.entre(1, 6), B = R.entre(1, 6); if(A === B) continue; const d = pgcd(A, B), n = A / d, m = B / d;
    return {A, B, S: A + B, F0: m === 1 ? String(-n) : `-\\frac{${n}}{${m}}`}; } }},
  "ml1-157": {tirer: R => { const a = R.un([2, 3, -2, 4]), b = R.un([1, -1, 2, 3]), c = R.un([-1, 1, -2, 3]);
    const F = poly([0, a, b]), G = poly([1, 0, c]);
    return {F, G, FG: poly([a, 0, a * c + b]), FGT: `${a}(${G}) ${b < 0 ? "-" : "+"} ${Math.abs(b)} = ${poly([a, 0, a * c + b])}`, FGD: `f(${G}) = ${a}(${G}) ${b < 0 ? "-" : "+"} ${Math.abs(b)}`,
      GF: poly([a * a, 2 * a * b, b * b + c]), GFD: `(${F})^2 ${c < 0 ? "-" : "+"} ${Math.abs(c)}`, GFT: poly([a * a, 2 * a * b, b * b + c])}; }}
}};

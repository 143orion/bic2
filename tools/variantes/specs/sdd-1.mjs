/* Chapitre 1 de SDD C (Tableaux ou listes ?) : variantes. Les textes et les sorties « @auto » sont dans la banque.
   node tools/variantes/generer.mjs tools/variantes/specs/sdd-1.mjs */
export default {
  banque: "sdd-c/sdd-1-pourquoi.json",
  n: 6,
  items: {
    "s1-001": {tirer: R => ({N: R.entre(5, 40)})},
    "s1-002": {tirer: R => { const N = R.entre(6, 30); return {N, I: R.entre(0, N - 2)}; },
      deriver: v => ({R: v.N - v.I - 1, I1: v.I + 1, N1: v.N - 1})},
    "s1-007": {tirer: R => { const N = R.entre(5, 15); return {N, K: R.entre(2, N)}; },
      deriver: v => ({R: v.K - 1})},
    "s1-010": {tirer: R => ({N: R.un([20, 50, 100, 150, 200, 300, 1000])}),
      deriver: v => ({N1: v.N - 1, R: v.N * (v.N - 1) / 2})},
    "s1-101": {tirer: R => { const l = n => n + "\n" + Array.from({length: n}, () => R.entre(1, 99)).join(" "); return {E0: l(R.entre(4, 7)) + "\n" + R.entre(1, 99), E1: l(R.entre(1, 3)) + "\n" + R.entre(-9, 9), V: R.entre(1, 99)}; }},
    "s1-102": {tirer: R => ({E0: String(R.un([20, 40, 80, 100, 250, 500])), E1: String(R.entre(2, 30))})}
  }
};

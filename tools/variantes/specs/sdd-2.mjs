/* Chapitre 2 de SDD C (Node, List et parcours) : variantes. Les textes et les sorties « @auto » sont dans la banque.
   node tools/variantes/generer.mjs tools/variantes/specs/sdd-2.mjs */
export default {
  banque: "sdd-c/sdd-2-node-list.json",
  n: 6,
  items: {
    "s2-004": {tirer: R => { const A = R.entre(1, 40); let B; do B = R.entre(1, 40); while(B === A); return {A, B}; }},
    "s2-011": {tirer: R => ({A: R.entre(1, 30), B: R.entre(1, 30), C: R.entre(1, 30)})},
    "s2-014": {tirer: R => { const n = R.entre(2, 7), v = Array.from({length: n}, () => R.entre(1, 20)); return {L: v.join(" → ") + " → NULL", N: n}; }},
    "s2-015": {tirer: R => { const n = R.entre(4, 6), v = Array.from({length: n}, () => R.entre(1, 20)); return {L: v.join(" → ") + " → NULL", S: v.filter(x => x % 2 === 0).reduce((a, b) => a + b, 0)}; }},
    "s2-101": {tirer: R => ({E0: R.entre(1, 50) + " " + R.entre(1, 50), E1: R.entre(-30, 0) + " " + R.entre(51, 99)})},
    "s2-102": {tirer: R => { const l = (n, a, b) => n + "\n" + Array.from({length: n}, () => R.entre(a, b)).join(" "); return {E0: l(R.entre(3, 6), 1, 50), E1: l(1, 1, 50), E2: l(R.entre(2, 8), -20, 20)}; }},
    "s2-103": {tirer: R => { const l = (n, a, b) => n + "\n" + Array.from({length: n}, () => R.entre(a, b)).join(" "); return {E0: l(R.entre(3, 6), 1, 50), E1: l(1, 1, 50), E2: l(R.entre(2, 8), -20, 20)}; }},
    "s2-104": {tirer: R => { const l = (n, a, b) => n + "\n" + Array.from({length: n}, () => R.entre(a, b)).join(" "); return {E0: l(R.entre(3, 6), 1, 50), E1: l(1, 1, 50), E2: l(R.entre(2, 8), -20, 20)}; }},
    "s2-105": {tirer: R => { const v = Array.from({length: R.entre(4, 7)}, () => R.entre(1, 30)); const k = R.entre(0, v.length - 1); const absent = (() => { let a; do a = R.entre(31, 60); while(v.includes(a)); return a; })();
    const w = [7, 3, 7, 9]; return {E0: v.length + "\n" + v.join(" ") + "\n" + v[k], E1: v.length + "\n" + v.join(" ") + "\n" + absent, E2: "4\n" + w.join(" ") + "\n7"}; }},
    "s2-106": {tirer: R => { const l = (n, a, b) => n + "\n" + Array.from({length: n}, () => R.entre(a, b)).join(" "); return {E0: l(R.entre(3, 7), 1, 60), E1: l(R.entre(3, 6), -50, -1), E2: l(1, -9, 9)}; }},
    "s2-107": {tirer: R => ({E0: String(R.entre(1, 99)), E1: String(R.entre(-99, 0))})},
    "s2-108": {tirer: R => { const l = (n, a, b) => n + "\n" + Array.from({length: n}, () => R.entre(a, b)).join(" "); return {E0: l(R.entre(3, 6), 1, 50), E1: l(1, 1, 50), E2: l(R.entre(2, 8), -20, 20)}; }}
  }
};

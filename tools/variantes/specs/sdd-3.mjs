/* Chapitre 3 de SDD C (Insertions) : variantes. Les textes et les sorties « @auto » sont dans la banque.
   node tools/variantes/generer.mjs tools/variantes/specs/sdd-3.mjs */
export default {
  banque: "sdd-c/sdd-3-insertions.json",
  n: 6,
  items: {
    "s3-002": {tirer: R => { const [A, B, C] = R.melange([5, 10, 15, 20, 25, 30, 40, 50, 60, 70]).slice(0, 3); return {A, B, C}; }},
    "s3-006": {tirer: R => { const [A, B, C] = R.melange([5, 10, 15, 20, 25, 30, 40, 50, 60, 70]).slice(0, 3); return {A, B, C}; }},
    "s3-009": {tirer: R => { const v = R.distincts(4, 1, 30), k = R.entre(0, 3); let V; do V = R.entre(31, 60); while(v.includes(V)); const r = v.slice(0, k + 1).concat([V], v.slice(k + 1)); return {L: v.join(" → ") + " → NULL", T: v[k], V, RE: r.join(" -> "), R: r.join("\\s*->\\s*")}; }},
    "s3-012": {tirer: R => { const v = R.distincts(4, 1, 40).sort((a, b) => a - b); let V; do V = R.entre(0, 45); while(v.includes(V)); const r = v.concat([V]).sort((a, b) => a - b); return {L: v.join(" → ") + " → NULL", V, RE: r.join(" -> "), R: r.join("\\s*->\\s*")}; }},
    "s3-101": {tirer: R => { const l = (n, a, b) => n + "\n" + Array.from({length: n}, () => R.entre(a, b)).join(" "); return {E0: l(R.entre(3, 6), 1, 50), E1: l(1, 1, 50), E2: l(R.entre(2, 7), -20, 20)}; }},
    "s3-102": {tirer: R => { const l = (n, a, b) => n + "\n" + Array.from({length: n}, () => R.entre(a, b)).join(" "); return {E0: l(R.entre(3, 6), 1, 50), E1: l(1, 1, 50), E2: l(R.entre(2, 7), -20, 20)}; }},
    "s3-103": {tirer: R => { const v = R.distincts(R.entre(3, 6), 1, 30), k = R.entre(0, v.length - 1); let a; do a = R.entre(31, 60); while(v.includes(a));
    return {E0: v.length + "\n" + v.join(" ") + "\n" + v[k] + " " + R.entre(61, 99), E1: v.length + "\n" + v.join(" ") + "\n" + v[v.length - 1] + " " + R.entre(61, 99), E2: v.length + "\n" + v.join(" ") + "\n" + a + " " + R.entre(61, 99)}; }},
    "s3-104": {tirer: R => { const l = (n, a, b) => n + "\n" + Array.from({length: n}, () => R.entre(a, b)).join(" "); return {E0: l(R.entre(4, 7), 1, 40), E1: "5\n" + R.melange([1, 2, 3, 4, 5]).join(" "), E2: l(R.entre(5, 8), -9, 9)}; }},
    "s3-105": {tirer: R => { const l = (n, a, b) => n + "\n" + Array.from({length: n}, () => R.entre(a, b)).join(" "); return {E0: l(R.entre(3, 6), 1, 50), E1: l(1, 1, 50), E2: l(R.entre(2, 7), -20, 20)}; }}
  }
};

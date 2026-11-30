/* Chapitre 0 de SDD C (Rappels C) : variantes. Les textes et les sorties « @auto » sont dans la banque.
   node tools/variantes/generer.mjs tools/variantes/specs/sdd-0.mjs */
export default {
  banque: "sdd-c/sdd-0-rappels.json",
  n: 6,
  items: {
    "s0-001": {tirer: R => ({A: R.entre(2, 12), B: R.entre(2, 5)}),
      deriver: v => ({R: v.A * v.B})},
    "s0-101": {tirer: R => { const p = () => { const a = R.entre(-20, 50); let b; do b = R.entre(-20, 50); while(b === a); return a + " " + b; }; return {E0: p(), E1: p()}; }},
    "s0-102": {tirer: R => ({E0: R.entre(-9, 30) + " " + R.entre(-9, 30), E1: R.entre(-50, 50) + " " + R.entre(-50, 50)})},
    "s0-103": {tirer: R => ({E0: `${R.entre(2, 9)} ${R.entre(2, 9)} ${R.entre(2, 4)}`, E1: `${R.entre(1, 20)} ${R.entre(1, 20)} ${R.entre(2, 5)}`})}
  }
};

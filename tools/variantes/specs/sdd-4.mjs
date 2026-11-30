/* Chapitre 4 de SDD C (Suppressions) : variantes. Les textes et les sorties « @auto » sont dans la banque.
   node tools/variantes/generer.mjs tools/variantes/specs/sdd-4.mjs */
export default {
  banque: "sdd-c/sdd-4-suppressions.json",
  n: 6,
  items: {
    "s4-003": {tirer: R => { const v = R.distincts(R.entre(4, 6), 1, 50); const r = v.slice(2); return {L: v.join(" → ") + " → NULL", RE: r.join(" -> "), R: r.join("\\s*->\\s*")}; }},
    "s4-010": {tirer: R => { const v = R.distincts(5, 1, 50), k = R.entre(1, 4); const r = v.filter((x, i) => i !== k); return {L: v.join(" → ") + " → NULL", V: v[k], RE: r.join(" -> "), R: r.join("\\s*->\\s*")}; }},
    "s4-013": {tirer: R => { const v = Array.from({length: R.entre(6, 9)}, () => R.un([-1, 1]) * R.entre(1, 20)); v[0] = -R.entre(1, 9); v[3] = -R.entre(1, 9); v[4] = -R.entre(1, 9); return {L: v.join(" → ") + " → NULL", N: v.filter(x => x < 0).length}; }},
    "s4-101": {tirer: R => { const v = R.distincts(R.entre(4, 6), 1, 60); return {E0: v.length + "\n" + v.join(" ") + "\n" + R.entre(1, 2), E1: "2\n" + R.entre(1, 9) + " " + R.entre(10, 20) + "\n3"}; }},
    "s4-102": {tirer: R => { const v = R.distincts(R.entre(4, 6), 1, 60); return {E0: v.length + "\n" + v.join(" ") + "\n" + R.entre(1, 2), E1: "2\n" + R.entre(1, 9) + " " + R.entre(10, 20) + "\n3", A: R.entre(1, 99)}; }},
    "s4-103": {tirer: R => { const v = R.distincts(5, 1, 60); let a; do a = R.entre(61, 99); while(false); const L = "5\n" + v.join(" ") + "\n";
    return {E0: L + v[R.entre(1, 3)], E1: L + v[0], E2: L + v[4], E3: L + a}; }},
    "s4-104": {tirer: R => { const x = R.entre(1, 9); const o = () => { let a; do a = R.entre(1, 20); while(a === x); return a; };
    const a = [x, o(), x, x, o(), o(), x], b = [x, x, x], c = [o(), o(), x, o()];
    return {E0: a.length + "\n" + a.join(" ") + "\n" + x, E1: b.length + "\n" + b.join(" ") + "\n" + x, E2: c.length + "\n" + c.join(" ") + "\n" + x}; }},
    "s4-105": {tirer: R => { const p = () => R.entre(1, 30), m = () => -R.entre(1, 30);
    const a = [p(), m(), m(), p(), m()], b = [m(), m(), p(), p()], c = [p(), m(), m(), m(), p()];
    return {E0: a.length + "\n" + a.join(" "), E1: b.length + "\n" + b.join(" "), E2: c.length + "\n" + c.join(" ")}; }}
  }
};

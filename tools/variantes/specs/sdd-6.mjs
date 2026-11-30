/* Chapitre 6 de SDD C (File (FIFO)) : variantes. Les textes et les sorties « @auto » sont dans la banque.
   node tools/variantes/generer.mjs tools/variantes/specs/sdd-6.mjs */
export default {
  banque: "sdd-c/sdd-6-file.json",
  n: 6,
  items: {
    "s6-002": {tirer: R => { const v = R.distincts(4, 1, 50); return {OPS: `enqueue(${v[0]}), enqueue(${v[1]}), dequeue(), enqueue(${v[2]}), enqueue(${v[3]}), dequeue()`, R: v[1]}; }},
    "s6-007": {tirer: R => { const v = Array.from({length: 5}, () => R.entre(150, 250) / 10); const l = v.slice(-3); return {V: v.map(x => x.toFixed(1)).join(", "), L3: l.map(x => x.toFixed(1)).join(", "), M: (l.reduce((a, b) => a + b, 0) / 3).toFixed(2)}; }},
    "s6-010": {tirer: R => ({X: R.un([-40, -30, -20]), N: R.un([10, 5, 8]), M: R.un([18.6, 20, 21.5, 19])}),
      deriver: v => ({R: ((v.M - v.X) / v.N).toFixed(2)})},
    "s6-101": {tirer: R => { const ops = () => { const o = []; let s = 0; for(let i = 0; i < 9; i++){ const r = R.entre(0, 9); if(r < 5 || s === 0 && r < 7){ o.push("E " + R.entre(1, 60)); s++; } else if(r < 8){ o.push("D"); s = Math.max(0, s - 1); } else o.push("P"); } return o.length + "\n" + o.join("\n"); };
  return {E0: ops(), E1: "4\nE " + R.entre(1, 9) + "\nD\nD\nP", E2: ops()}; }},
    "s6-102": {tirer: R => { const ops = () => { const o = []; let s = 0; for(let i = 0; i < 9; i++){ const r = R.entre(0, 9); if(r < 5 || s === 0 && r < 7){ o.push("E " + R.entre(1, 60)); s++; } else if(r < 8){ o.push("D"); s = Math.max(0, s - 1); } else o.push("P"); } return o.length + "\n" + o.join("\n"); };
  return {E0: ops(), E1: "4\nE " + R.entre(1, 9) + "\nD\nD\nP", E2: ops()}; }},
    "s6-103": {tirer: R => { const flux = (n, w, base, anom) => { const l = []; let t = base; for(let m = 1; m <= n; m++){ t = Math.round((t + R.entre(-5, 5) / 10) * 10) / 10; let v = t; if(anom.includes(m)) v = R.un([-40.0, 31.5, 8.2, 29.8]); l.push(m + " " + v.toFixed(1)); } return n + "\n" + l.join("\n"); };
  const w = R.entre(3, 4); return {W: w, E0: `${w} 4\n` + flux(12, w, R.entre(180, 220) / 10, [7, 10, 11]), E1: `${w} 4\n` + flux(8, w, R.entre(150, 250) / 10, [])}; }},
    "s6-104": {tirer: R => { const flux = (n, w, base, anom) => { const l = []; let t = base; for(let m = 1; m <= n; m++){ t = Math.round((t + R.entre(-5, 5) / 10) * 10) / 10; let v = t; if(anom.includes(m)) v = R.un([-40.0, 31.5, 8.2, 29.8]); l.push(m + " " + v.toFixed(1)); } return n + "\n" + l.join("\n"); };
  const w = R.entre(3, 4); return {W: w, E0: `${w} 4\n` + flux(12, w, R.entre(180, 220) / 10, [7, 10, 11]), E1: `${w} 4\n` + flux(8, w, R.entre(150, 250) / 10, [])}; }}
  }
};

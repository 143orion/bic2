/* Chapitre 5 de SDD C (Liste head/tail et liste triée) : variantes. Les textes et les sorties « @auto » sont dans la banque.
   node tools/variantes/generer.mjs tools/variantes/specs/sdd-5.mjs */
export default {
  banque: "sdd-c/sdd-5-head-tail.json",
  n: 6,
  items: {
    "s5-004": {tirer: R => ({N: R.un([10, 50, 150, 1000])}),
      deriver: v => ({N1: v.N - 1})},
    "s5-007": {tirer: R => { const K = R.entre(5, 8); return {N: R.entre(20, 150), K, F: K - 1}; },
      deriver: v => ({R: v.K - v.F})},
    "s5-008": {tirer: R => { const v = Array.from({length: 4}, () => R.entre(10, 70) / 10); return {V: v.map(x => x.toFixed(1)).join(", "), M: (v.reduce((a, b) => a + b, 0) / 4).toFixed(2)}; }},
    "s5-009": {tirer: R => { const m = R.entre(3, 7), e = R.un([[1, 1, 1, 1], [2, 2, 2, 2], [1, 3, 1, 3], [0, 2, 0, 2], [3, 1, 1, 3]]); const v = e.map((d, i) => m + (i % 2 ? d : -d)); const mean = v.reduce((a, b) => a + b, 0) / 4; const s = Math.sqrt(v.reduce((a, x) => a + (x - mean) ** 2, 0) / 4);
    return {V: v.join(", "), M: mean.toFixed(2), D: v.map(x => (x - mean).toFixed(0)).join(", "), S: s.toFixed(2)}; }},
    "s5-011": {tirer: R => ({N: R.un([20, 23, 50, 99, 143, 150, 37])}),
      deriver: v => { const R2 = Math.floor((v.N + 1) / 5); return {R: R2, T: v.N - R2, L: 5 * R2 - 1}; }},
    "s5-013": {tirer: R => { const K = R.entre(2, 4), d = R.distincts(6, 1, 40).map(x => x / 10); const r = d.slice().sort((a, b) => a - b).slice(0, K).map(x => x.toFixed(1)); return {K, D: d.map(x => x.toFixed(1)).join(", "), RE: r.join(" -> "), R: r.map(x => x.replace(".", "\\.")).join("\\s*->\\s*")}; }},
    "s5-016": {tirer: R => { const a = Array.from({length: 4}, () => R.entre(1, 8)), b = a.map(x => x + R.entre(-2, 2)); const s = a.reduce((t, x, i) => t + (x - b[i]) ** 2, 0); return {A: a.join(", "), B: b.join(", "), C: a.map((x, i) => `(${x} - ${b[i]})^2`).join(" + ").replace(/- -/g, "+ "), R: Math.sqrt(s).toFixed(2)}; }},
    "s5-101": {tirer: R => {
  const C = [[5.0, 3.4, 1.5, 0.2], [5.9, 2.8, 4.3, 1.3], [6.6, 3.0, 5.6, 2.0]];
  const fl = s => C[s].map(c => Math.max(0.1, Math.round((c + (R.entre(-4, 4)) / 10) * 10) / 10).toFixed(1)).join(" ") + " " + s;
  const bad = () => { const s = R.entre(0, 2), v = C[s].map(c => (Math.round((c + R.entre(-3, 3) / 10) * 10) / 10).toFixed(1)); const k = R.entre(0, 4); if(k < 4) v[k] = R.un(["-1.0", "0.0", "31.5"]); return v.join(" ") + " " + (k === 4 ? R.un([3, -1, 7]) : s); };
  const ds = n => Array.from({length: n}, () => fl(R.entre(0, 2)));
  /* jeu piège : invalide en tête, deux à la suite au milieu, invalide en dernier */
  const piege = [bad(), fl(0), fl(1), bad(), bad(), fl(2), fl(1), bad()];
  return {E0: piege.length + "\n" + piege.join("\n"), E1: "6\n" + ds(6).join("\n"), E2: "3\n" + [bad(), bad(), bad()].join("\n"), E3: "4\n" + [fl(2), bad(), fl(0), bad()].join("\n")};
}},
    "s5-102": {tirer: R => {
  const C = [[5.0, 3.4, 1.5, 0.2], [5.9, 2.8, 4.3, 1.3], [6.6, 3.0, 5.6, 2.0]];
  const fl = s => C[s].map(c => Math.max(0.1, Math.round((c + (R.entre(-4, 4)) / 10) * 10) / 10).toFixed(1)).join(" ") + " " + s;
  const bad = () => { const s = R.entre(0, 2), v = C[s].map(c => (Math.round((c + R.entre(-3, 3) / 10) * 10) / 10).toFixed(1)); const k = R.entre(0, 4); if(k < 4) v[k] = R.un(["-1.0", "0.0", "31.5"]); return v.join(" ") + " " + (k === 4 ? R.un([3, -1, 7]) : s); };
  const ds = n => Array.from({length: n}, () => fl(R.entre(0, 2)));
  /* jeu piège : invalide en tête, deux à la suite au milieu, invalide en dernier */
  const piege = [bad(), fl(0), fl(1), bad(), bad(), fl(2), fl(1), bad()];
  return {E0: piege.length + "\n" + piege.join("\n"), E1: "6\n" + ds(6).join("\n"), E2: "3\n" + [bad(), bad(), bad()].join("\n"), E3: "4\n" + [fl(2), bad(), fl(0), bad()].join("\n")};
}},
    "s5-103": {tirer: R => { const t = (() => { const C = [[5.0, 3.4, 1.5, 0.2], [5.9, 2.8, 4.3, 1.3], [6.6, 3.0, 5.6, 2.0]]; const fl = s => C[s].map(c => Math.max(0.1, Math.round((c + (R.entre(-4, 4)) / 10) * 10) / 10).toFixed(1)).join(" ") + " " + s; return {E1: "6\n" + Array.from({length: 6}, () => fl(R.entre(0, 2))).join("\n")}; })(); const c = R.entre(0, 3); return {E1: t.E1, C: c, C2: (c + 2) % 4}; }},
    "s5-104": {tirer: R => { const C = [[5.0, 3.4, 1.5, 0.2], [5.9, 2.8, 4.3, 1.3], [6.6, 3.0, 5.6, 2.0]]; const fl = s => C[s].map(c => (Math.round((c + R.entre(-4, 4) / 10) * 10) / 10).toFixed(1)).join(" ") + " " + s;
    return {E1: "7\n" + Array.from({length: 7}, () => fl(R.entre(0, 2))).join("\n"), E3: "3\n" + [fl(2), fl(2), fl(2)].join("\n")}; }},
    "s5-105": {tirer: R => { const C = [[5.0, 3.4, 1.5, 0.2], [5.9, 2.8, 4.3, 1.3], [6.6, 3.0, 5.6, 2.0]]; const fl = s => C[s].map(c => (Math.round((c + R.entre(-4, 4) / 10) * 10) / 10).toFixed(1)).join(" ") + " " + s; const ds = n => n + "\n" + Array.from({length: n}, () => fl(R.entre(0, 2))).join("\n");
    return {E0: ds(R.entre(10, 12)), E1: ds(R.entre(4, 6))}; }},
    "s5-106": {tirer: R => { const ln = (k, m) => k + " " + m + "\n" + R.distincts(m, 1, 60).map(d => (d / 10).toFixed(1) + " " + R.entre(0, 2)).join("\n"); return {E0: ln(R.entre(2, 4), 6), E1: ln(1, 4)}; }},
    "s5-107": {tirer: R => { const C = [[5.0, 3.4, 1.5, 0.2], [5.9, 2.8, 4.3, 1.3], [6.6, 3.0, 5.6, 2.0]]; const v = (s, a) => C[s].map(c => (Math.round((c + R.entre(-a, a) / 10) * 10) / 10).toFixed(1));
    const train = n => { const t = []; for(let i = 0; i < n; i++){ const s = i % 3; t.push(v(s, 3).join(" ") + " " + s); } return n + "\n" + R.melange(t).join("\n"); };
    const q = () => { const s = R.entre(0, 2); return v(s, 2).join(" ") + " " + R.un([1, 3, 5]); };
    return {E0: train(12) + "\n3\n" + [q(), q(), q()].join("\n"), E1: train(9) + "\n2\n" + [q(), q()].join("\n")}; }}
  }
};

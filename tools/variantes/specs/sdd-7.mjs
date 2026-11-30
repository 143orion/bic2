/* Chapitre 7 de SDD C (Pile (LIFO)) : variantes. Les textes et les sorties « @auto » sont dans la banque.
   node tools/variantes/generer.mjs tools/variantes/specs/sdd-7.mjs */
export default {
  banque: "sdd-c/sdd-7-pile.json",
  n: 6,
  items: {
    "s7-002": {tirer: R => { const c = R.melange(["a", "b", "c", "d", "e", "x", "y", "z"]).slice(0, 4); return {OPS: `push('${c[0]}'), push('${c[1]}'), pop(), push('${c[2]}'), push('${c[3]}'), pop(), pop()`, R: c[2]}; }},
    "s7-008": {tirer: R => { const o = R.entre(1, 3); const s = "{ \"a\": [1, 2], " + "{ [ ".slice(0, 0) + Array.from({length: o}, (_, i) => i % 2 ? "[" : "{").join(" ") + " \"b\": 3"; return {J: s, R: o + 1}; }},
    "s7-101": {tirer: R => { const ops = () => { const o = []; let s = 0; for(let i = 0; i < 9; i++){ const r = R.entre(0, 9); if(r < 5 || s === 0 && r < 7){ o.push("+ " + R.un("abcdefxyz{[".split(""))); s++; } else if(r < 8){ o.push("-"); s = Math.max(0, s - 1); } else o.push("?"); } return o.length + "\n" + o.join("\n"); };
    return {E0: ops(), E1: "4\n+ " + R.un(["a", "b", "z"]) + "\n-\n-\n?"}; }},
    "s7-102": {tirer: R => ({E0: R.un(["liste", "pointeur", "malloc", "structure", "donnees", "classifieur", "fenetre"]), E1: R.un(["kayak", "radar", "pile", "file", "noeud"])})},
    "s7-103": {tirer: R => {
  const k = R.un(["k", "voisins", "valeurs", "ratios"]), a = R.distincts(3, 1, 15);
  const ok = `{\n  "split": { "test_ratio": 0.${R.entre(1, 3)} },\n  "model": { "type": "knn", "${k}": [${a.join(", ")}] }\n}`;
  const ko1 = `{\n  "data": "flowers.csv",\n  "model": { "${k}": [${a.join(", ")}] }\n`;
  const ko2 = `{\n  "split": { "test_ratio": 0.2 },\n  "model": {\n    "${k}": [${a.join(", ")}\n  }\n}`;
  const tricky = `{\n  "nom": "exp${R.entre(1, 9)}",\n  "motif": "a{b",\n  "${k}": [${a[0]}]\n}`;
  const tricky2 = `{ "nom": "x[y", "liste": [${a[1]}, ${a[2]}] }`;
  const esc = `{ "note": "il dit \\"{\\"", "${k}": [${a[0]}] }`;
  const neg = `]\n{ }`;
  return {OK: ok, KO1: ko1, KO2: ko2, TR: tricky, TR2: tricky2, ESC: esc, NEG: neg};
}},
    "s7-104": {tirer: R => {
  const k = R.un(["k", "voisins", "valeurs", "ratios"]), a = R.distincts(3, 1, 15);
  const ok = `{\n  "split": { "test_ratio": 0.${R.entre(1, 3)} },\n  "model": { "type": "knn", "${k}": [${a.join(", ")}] }\n}`;
  const ko1 = `{\n  "data": "flowers.csv",\n  "model": { "${k}": [${a.join(", ")}] }\n`;
  const ko2 = `{\n  "split": { "test_ratio": 0.2 },\n  "model": {\n    "${k}": [${a.join(", ")}\n  }\n}`;
  const tricky = `{\n  "nom": "exp${R.entre(1, 9)}",\n  "motif": "a{b",\n  "${k}": [${a[0]}]\n}`;
  const tricky2 = `{ "nom": "x[y", "liste": [${a[1]}, ${a[2]}] }`;
  const esc = `{ "note": "il dit \\"{\\"", "${k}": [${a[0]}] }`;
  const neg = `]\n{ }`;
  return {OK: ok, KO1: ko1, KO2: ko2, TR: tricky, TR2: tricky2, ESC: esc, NEG: neg};
}}
  }
};

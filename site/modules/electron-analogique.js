/* =====================================================================
   BIC2.exe — extension du module « Électronique analogique » (id electron-analogique)
   Chargée par module.html quand liste.json a ext:true. Fournit :
   - schemas    : circuits (diodes, bobines, sources ~) et graphes (sinusoïdes, Bode, caractéristiques)
   - generateurs: variantes « mêmes questions, autres valeurs » → {vals, rep, corr}
   - labos      : oscillo (déphasage), Bode, diode + droite de charge, redressement (cours, sans XP)
   ===================================================================== */
(function(){
"use strict";
/* ---------- formats ---------- */
const PFX = [[1e6,"M"],[1e3,"k"],[1,""],[1e-3,"m"],[1e-6,"µ"],[1e-9,"n"]];
function parts(v, u){
  const a = Math.abs(v); const p = a === 0 ? [1,""] : (u === "Ω" && a >= 0.1 && a < 1) ? [1,""] : PFX.find(([m]) => a >= m*0.9995) || PFX[PFX.length-1];
  const n = v/p[0], s = (Math.abs(n) >= 100 ? n.toFixed(0) : Math.abs(n) >= 10 ? n.toFixed(1) : n.toFixed(2)).replace(/(\.\d*?)0+$/,"$1").replace(/\.$/,"");
  return [s, p[1]];
}
const f = (v, u) => { const [s, p] = parts(v, u); return s.replace(".", ",") + " " + p + u; };                     /* 4,7 kΩ */
const t = (v, u) => { const [s, p] = parts(v, u); const pre = p === "" ? "" : p === "µ" ? "\\mu " : "\\text{" + p + "}";
  return s.replace(".", "{,}") + "\\ " + pre + (u === "Ω" ? "\\Omega" : u === "°" ? "^\\circ" : "\\text{" + u + "}"); };      /* 4{,}7\ \text{k}\Omega */
const nb = (x, d = 3) => String(Math.round(x*10**d)/10**d).replace(".", ",");          /* 2,639 */
const nt = (x, d = 3) => String(Math.round(x*10**d)/10**d).replace(".", "{,}");        /* 2{,}639 (LaTeX) */
const num = s => typeof s === "number" ? s : parseFloat(String(s ?? "").replace(",", ".").replace(/[^0-9.\-e]/g, ""));
const rnd = a => a[Math.floor(Math.random()*a.length)];
const deg = r => r*180/Math.PI, rad = d => d*Math.PI/180;
const tex = el => { if(window.renderMathInElement) renderMathInElement(el, {delimiters:[{left:"$$",right:"$$",display:true},{left:"$",right:"$",display:false}], throwOnError:false}); };
/* complexes [re, im] */
const C = {add:(a, b) => [a[0]+b[0], a[1]+b[1]], mul:(a, b) => [a[0]*b[0]-a[1]*b[1], a[0]*b[1]+a[1]*b[0]],
  div:(a, b) => { const d = b[0]**2 + b[1]**2; return [(a[0]*b[0]+a[1]*b[1])/d, (a[1]*b[0]-a[0]*b[1])/d]; }, mod:a => Math.hypot(a[0], a[1]), arg:a => Math.atan2(a[1], a[0])};

/* ---------- graphes (éléments du lecteur : "c" courbe, "t" texte) ---------- */
function axes(W, H, m, xr, yr, gx, gy, fx, fy){
  const X = x => m.l + (x - xr[0])/(xr[1] - xr[0])*(W - m.l - m.r), Y = y => H - m.b - (y - yr[0])/(yr[1] - yr[0])*(H - m.t - m.b);
  const el = [];
  gx.forEach(x => { el.push(["c", [[X(x), m.t], [X(x), H - m.b]], {cls:"gr"}]); if(fx) el.push(["t", X(x), H - m.b + 15, fx(x), {cls:"val"}]); });
  gy.forEach(y => { el.push(["c", [[m.l, Y(y)], [W - m.r, Y(y)]], {cls:"gr"}]); if(fy) el.push(["t", m.l - 6, Y(y) + 4, fy(y), {a:"end", cls:"val"}]); });
  const y0 = Y(Math.min(Math.max(0, yr[0]), yr[1]));
  el.push(["c", [[m.l, y0], [W - m.r, y0]], {cls:"ax"}], ["c", [[m.l, m.t], [m.l, H - m.b]], {cls:"ax"}]);
  return {X, Y, el};
}
const courbe = (n, x0, x1, fn) => { const p = []; for(let i = 0; i <= n; i++){ const x = x0 + (x1 - x0)*i/n; p.push([x, fn(x)]); } return p; };
const fx1 = x => +x.toFixed(1);

/* ---------- schémas ---------- */
const schemas = {
  /* oscillogramme à deux voies (TD1 ex. 1) : A, B amplitudes (V), T période (ms), P déphasage de B (°), N périodes affichées */
  "oscillo2": v => {
    const A = num(v.A), B = num(v.B), T = num(v.T), P = num(v.P), N = num(v.N) || 2.5, M = Math.max(A, B), ech = M <= 5 ? 1 : M <= 10 ? 2 : M <= 15 ? 3 : 5;
    const top = Math.ceil(M*1.15/ech)*ech, gy = []; for(let y = -top; y <= top + 1e-9; y += ech) gy.push(y);
    const pas = T/4, gx = []; for(let x = 0; x <= N*T + 1e-9; x += pas) gx.push(+x.toFixed(6));
    const G = axes(520, 260, {l:40, r:12, t:26, b:22}, [0, N*T], [-top, top], gx, gy, (x, i) => (Math.round(x/pas) % 2 === 0) ? nb(x, 3) + " ms" : "", y => (Math.round(y/ech) % 2 === 0) ? String(y) : "");
    const w = 2*Math.PI/T;
    return {vb:"0 0 520 260", el:G.el.concat([
      ["c", courbe(300, 0, N*T, x => A*Math.sin(w*x)).map(([x, y]) => [G.X(x), G.Y(y)]), {cls:"tr2"}],
      ["c", courbe(300, 0, N*T, x => B*Math.sin(w*x + rad(P))).map(([x, y]) => [G.X(x), G.Y(y)]), {cls:"tr"}],
      ["t", 508, 14, "v_A (violet) · v_B (accent) · 1 carreau = " + nb(pas, 3) + " ms × " + ech + " V", {a:"end", cls:"val"}]])};
  },
  /* une sinusoïde avec amplitude, période, moyenne (notion 1.2) */
  "sinus": v => {
    const U = num(v.U) || 10, T = num(v.T) || 20, O = num(v.O) || 0, top = Math.abs(O) + U*1.25;
    const G = axes(520, 230, {l:40, r:12, t:12, b:22}, [0, 2*T], [-top, top], [0, T/2, T, 3*T/2, 2*T], [-U + O, O, U + O], x => nb(x, 2) + " ms", y => nb(y, 1));
    const el = G.el.concat([["c", courbe(240, 0, 2*T, x => O + U*Math.sin(2*Math.PI*x/T)).map(([x, y]) => [G.X(x), G.Y(y)]), {cls:"tr"}]]);
    el.push(["a", G.X(T/4) + 14, G.Y(O), G.X(T/4) + 14, G.Y(O + U) + 4, "Um", G.X(T/4) + 34, G.Y(O + U/2)]);
    el.push(["a", G.X(T/4), G.Y(-U*1.12 + O), G.X(5*T/4), G.Y(-U*1.12 + O), "T", G.X(3*T/4), G.Y(-U*1.12 + O) + 16]);
    return {vb:"0 0 520 230", el};
  },
  /* plan complexe : point a + jb (notions 2.2-2.3) */
  "plan": v => {
    const a = num(v.a), b = num(v.b), R = Math.max(Math.abs(a), Math.abs(b), 1)*1.3, k = 95/R, cx = 230, cy = 115;
    const el = [["c", [[cx - 110, cy], [cx + 110, cy]], {cls:"ax"}], ["c", [[cx, cy + 105], [cx, cy - 105]], {cls:"ax"}],
      ["t", cx + 116, cy + 4, "réel", {a:"start", cls:"val"}], ["t", cx + 6, cy - 98, "imag.", {a:"start", cls:"val"}],
      ["c", [[cx + a*k, cy], [cx + a*k, cy - b*k]], {cls:"pt"}], ["c", [[cx, cy - b*k], [cx + a*k, cy - b*k]], {cls:"pt"}],
      ["a", cx, cy, cx + a*k, cy - b*k], ["o", cx + a*k, cy - b*k, 4, {cls:"pz"}],
      ["t", cx + a*k + (a >= 0 ? 8 : -8), cy - b*k - 8, v.lab || "Z", {a:a >= 0 ? "start" : "end"}],
      ["t", cx + a*k, cy + (b >= 0 ? 16 : -8), v.la || "a", {cls:"val"}], ["t", cx + (a >= 0 ? -6 : 6), cy - b*k + 4, v.lb || "b", {a:a >= 0 ? "end" : "start", cls:"val"}]];
    if(v.arc){ const th = Math.atan2(b, a), r = 30, n = 20, p = []; for(let i = 0; i <= n; i++) p.push([cx + r*Math.cos(th*i/n), cy - r*Math.sin(th*i/n)]);
      el.push(["c", p, {cls:"tr2"}], ["t", cx + 38*Math.cos(th/2) + 4, cy - 38*Math.sin(th/2) + 4, "φ", {a:"start"}]); }
    return {vb:"0 0 460 230", el};
  },
  /* circuits */
  "rc": v => ({vb:"0 0 420 200", el:[["AC",50,160,50,40,{id:"E",label:v.e || "ve"}],["w",[[50,40],[90,40]]],["R",90,40,220,40,{id:"R",label:"R",val:v.R}],["w",[[220,40],[300,40]]],["n",300,40],
    ["C",300,40,300,160,{id:"C",label:"C",val:v.C}],["w",[[300,160],[50,160]]],["n",300,160],["w",[[300,40],[360,40]]],["w",[[300,160],[360,160]]],["a",360,150,360,52,v.s || "vs",380,104]]}),
  "rl-serie": v => ({vb:"0 0 420 200", el:[["AC",50,160,50,40,{id:"E",label:"e"}],["w",[[50,40],[80,40]]],["R",80,40,190,40,{id:"R",label:"R",val:v.R}],["L",190,40,320,40,{id:"L",label:"L",val:v.L}],
    ["w",[[320,40],[350,40],[350,160],[50,160]]],["a",230,70,130,70,"",0,0],["t",180,92,"i",{cls:"val"}]]}),
  "rlc-serie": v => ({vb:"0 0 460 200", el:[["AC",50,160,50,40,{id:"E",label:v.e || "ve"}],["w",[[50,40],[70,40]]],["R",70,40,170,40,{id:"R",label:"R",val:v.R}],["L",170,40,290,40,{id:"L",label:"L",val:v.L}],
    ["w",[[290,40],[340,40]]],["C",340,40,340,160,{id:"C",label:"C",val:v.C}],["w",[[340,160],[50,160]]],["n",340,40],["n",340,160],["w",[[340,40],[400,40]]],["w",[[340,160],[400,160]]],["a",400,150,400,52,"vs",420,104]]}),
  /* TD1 ex. 2 : R en série avec (L ∥ C) */
  "td1-ex2": v => ({vb:"0 0 440 210", el:[["AC",50,170,50,40,{id:"E",label:"Ve",val:v.E}],["w",[[50,40],[80,40]]],["R",80,40,200,40,{id:"R",label:"R",val:v.R}],["w",[[200,40],[340,40]]],
    ["n",250,40],["n",340,40],["L",250,40,250,170,{id:"L",label:"L",val:v.L,lp:"left"}],["C",340,40,340,170,{id:"C",label:"C",val:v.C}],["w",[[340,170],[50,170]]],["n",250,170],["n",340,170],
    ["a",262,70,262,100,"iL",280,90],["a",100,24,140,24,"iR",120,14],["a",395,160,395,52,"vs",412,108],["w",[[340,40],[395,40]]],["w",[[340,170],[395,170]]]]}),
  /* TD1 ex. 3 : R puis (R1 ∥ C), e(t) = Em cos(ωt) */
  "td1-ex3": v => ({vb:"0 0 440 210", el:[["AC",50,170,50,40,{id:"E",label:"e",val:v.E}],["w",[[50,40],[80,40]]],["R",80,40,200,40,{id:"R",label:"R",val:v.R}],["w",[[200,40],[340,40]]],
    ["n",250,40],["n",340,40],["R",250,40,250,170,{id:"R1",label:"R1",val:v.R1,lp:"left"}],["C",340,40,340,170,{id:"C",label:"C",val:v.C}],["w",[[340,170],[50,170]]],["n",250,170],["n",340,170],
    ["a",395,160,395,52,"s",412,108],["w",[[340,40],[395,40]]],["w",[[340,170],[395,170]]]]}),
  /* deux dipôles en série / en parallèle (notion 2.6) */
  "assoc": v => v.mode === "par"
    ? {vb:"0 0 420 190", el:[["w",[[40,40],[340,40]]],["w",[[40,160],[340,160]]],["n",40,40],["n",40,160],["t",28,44,"A"],["t",28,166,"B"],
       [v.a1 || "R",160,40,160,160,{id:"Z1",label:v.l1 || "R",lp:"right"}],[v.a2 || "C",280,40,280,160,{id:"Z2",label:v.l2 || "C",lp:"right"}],["n",160,40],["n",160,160]]}
    : {vb:"0 0 420 120", el:[["n",30,60],["t",22,64,"A",{a:"end"}],["w",[[30,60],[60,60]]],[v.a1 || "R",60,60,190,60,{id:"Z1",label:v.l1 || "R"}],[v.a2 || "L",190,60,320,60,{id:"Z2",label:v.l2 || "L"}],
       ["w",[[320,60],[380,60]]],["n",380,60],["t",388,64,"B",{a:"start"}]]},
  "rc-ordre1": v => schemas.rc(v)
};

/* ---------- générateurs ---------- */
const FREQ = [50, 100, 200, 250, 400, 500, 1000, 2000, 2500, 5000, 10000];
const unite = (v, u) => f(v, u);
const generateurs = {
  /* ch. 1 */
  "freq": () => { const F = rnd(FREQ), T = 1/F, W = 2*Math.PI*F;
    return {vals:{F:f(F, "Hz"), FT:t(F, "Hz"), FN:String(F), TN:String(T), TT:t(T, "s"), W:String(W), WT:nt(W, 0), WPI:String(2*F)}}; },
  "omega": () => { const F = rnd([50, 100, 500, 1000, 2000]), W = 2*Math.PI*F;
    return {vals:{W:nb(W, 0), WT:nt(W, 0), FN:String(F), FT:t(F, "Hz")}}; },
  "eff": () => { const U = rnd([10, 12, 15, 20, 24, 50, 100, 325]), E = U/Math.SQRT2;
    return {vals:{UM:nb(U, 1), UMT:nt(U, 1), EN:String(E), ET:nt(E, 2)}}; },
  "eff-inv": () => { const E = rnd([230, 12, 6, 10, 24, 110]), U = E*Math.SQRT2;
    return {vals:{UE:nb(E, 1), UET:nt(E, 1), UM:String(U), UMT:nt(U, 1)}}; },
  "dephasage": () => { const T = rnd([2, 4, 8, 10, 20]), P = rnd([30, 45, 60, 90, 120, 180]), dt = P/360*T;
    return {vals:{T:nb(T, 2), DT:nb(dt, 3), P:String(P), TT:nt(T, 2), DTT:nt(dt, 3)}}; },
  "dt": () => { const F = rnd([50, 100, 250, 500, 1000]), P = rnd([30, 45, 60, 90, 180]), dt = P/360/F;
    return {vals:{F:f(F, "Hz"), P:String(P), DTN:String(dt), DTT:t(dt, "s"), TT:t(1/F, "s")}}; },
  "lire-u": () => { const U = rnd([5, 10, 12, 20, 311]), F = rnd([50, 100, 500]), K = rnd([2, 3, 4, 6]), sg = rnd([1, -1]);
    return {vals:{UM:String(U), WPI:String(2*F), K:String(K), SG:sg > 0 ? "+" : "-", P:String(sg*180/K), FN:String(F), UE:String(U/Math.SQRT2)}}; },
  "td1-ex1": () => { const T = rnd([0.2, 0.4, 0.5, 1, 2]), A = rnd([4, 6, 8, 10, 12]), B = rnd([2, 3, 5, 6, 8].filter(x => x !== A)), P = rnd([-90, -60, -45, -30, 30, 45, 60, 90]);
    const Fq = 1000/T, W = 2*Math.PI*Fq, dt = Math.abs(P)/360*T;
    return {vals:{A:String(A), B:String(B), T:String(T), P:String(P), AR:P < 0 ? "retard" : "avance", AR2:P < 0 ? "en retard" : "en avance", S:P < 0 ? "-" : "+",
        TS:t(T*1e-3, "s"), FT:t(Fq, "Hz"), WT:nt(W, 0), DTT:t(dt*1e-3, "s"), PA:String(Math.abs(P))},
      rep:[A, B, T*1e-3, Fq, W, null, dt*1e-3, P], corr:[
      `Le sommet de la voie violette est à $\\mathbf{${A}\\ \\text{V}}$ : c'est l'amplitude $V_{Am}$.`,
      `La voie accent culmine à $\\mathbf{${B}\\ \\text{V}}$ : $V_{Bm} = ${B}\\ \\text{V}$.`,
      `Entre deux sommets de la même voie, on compte $T = \\mathbf{${t(T*1e-3, "s")}}$ (les deux voies ont la même période).`,
      `$f = \\dfrac{1}{T} = \\dfrac{1}{${t(T*1e-3, "s")}} = \\mathbf{${t(Fq, "Hz")}}$`,
      `$\\omega = 2\\pi f = 2\\pi \\times ${t(Fq, "Hz")} \\approx \\mathbf{${nt(W, 0)}\\ \\text{rad/s}}$`,
      null,
      `Les sommets sont décalés de $\\Delta t = \\dfrac{${Math.abs(P)}}{360} \\times T = \\mathbf{${t(dt*1e-3, "s")}}$.`,
      `$|\\varphi| = 360^\\circ \\times \\dfrac{\\Delta t}{T} = ${Math.abs(P)}^\\circ$ ; $v_B$ est ${P < 0 ? "en retard" : "en avance"} donc $\\varphi = \\mathbf{${P}^\\circ}$ : $v_B(t) = ${B}\\sin(\\omega t ${P < 0 ? "-" : "+"} ${Math.abs(P)}^\\circ)$.`]};
  },
  "ecrire-u": () => { const U = rnd([5, 10, 12, 20, 100]), F = rnd([50, 100, 500, 1000]), K = rnd([2, 3, 4, 6]), sg = rnd([1, -1]);
    return {vals:{UM:String(U), FN:String(F), FT:t(F, "Hz"), P:String(sg*180/K), K:String(K), SG:sg > 0 ? "+" : "-", WPI:String(2*F), W:String(2*Math.PI*F)},
      rep:[2*Math.PI*F, sg*Math.PI/K, null], corr:[
      `$\\omega = 2\\pi f = 2\\pi \\times ${F} = ${2*F}\\pi \\approx \\mathbf{${nt(2*Math.PI*F, 0)}\\ \\text{rad/s}}$`,
      `$\\varphi = ${sg*180/K}^\\circ = ${sg > 0 ? "" : "-"}\\dfrac{\\pi}{${K}} \\approx \\mathbf{${nt(sg*Math.PI/K, 3)}\\ \\text{rad}}$`,
      `$u(t) = \\mathbf{${U}\\sin(${2*F}\\pi t ${sg > 0 ? "+" : "-"} \\tfrac{\\pi}{${K}})}$`]};
  },
  "eff-calc": () => { const U = rnd([4, 6, 10, 12, 20]);
    return {vals:{UM:String(U), U2:String(U*U), U22:String(U*U/2), UE:String(U/Math.SQRT2)}, rep:[null, U*U/2, U/Math.SQRT2]}; },
  /* ch. 2 */
  "module": () => { const [a, b] = rnd([[3,4],[6,8],[5,12],[8,6],[1,1],[2,2],[4,3],[12,5]]), sa = rnd([1, -1]), sb = rnd([1, -1]);
    return {vals:{A:String(sa*a), B:(sb < 0 ? "- " : "+ ") + b, BN:String(sb*b), M:String(Math.hypot(a, b)), ARG:String(deg(Math.atan2(sb*b, sa*a)))}}; },
  "arg": () => { const [a, b, d] = rnd([[1,1,45],[1,-1,-45],[0,1,90],[0,-1,-90],[2,2,45],[3,-3,-45],[1,0,0],[5,0,0]]);
    return {vals:{Z:a === 0 ? (b > 0 ? "" : "-") + "j" + (Math.abs(b) !== 1 ? Math.abs(b) : "") : b === 0 ? String(a) : a + (b > 0 ? " + " : " - ") + "j" + (Math.abs(b) !== 1 ? Math.abs(b) : ""), ARG:String(d)}}; },
  "zc": () => { const Cn = rnd([1, 2, 5, 10, 100]), F = rnd([50, 100, 1000, 10000]), Z = 1/(2*Math.PI*F*Cn*1e-6);
    return {vals:{C:f(Cn*1e-6, "F"), F:f(F, "Hz"), ZN:String(Z), ZT:t(Z, "Ω")}}; },
  "zl": () => { const Ln = rnd([1, 2, 5, 10, 100]), F = rnd([50, 100, 1000, 10000]), Z = 2*Math.PI*F*Ln*1e-3;
    return {vals:{L:f(Ln*1e-3, "H"), F:f(F, "Hz"), ZN:String(Z), ZT:t(Z, "Ω")}}; },
  "rl-mod": () => { const [R, X] = rnd([[30,40],[60,80],[300,400],[50,120],[100,100],[80,60]]);
    return {vals:{R:String(R), X:String(X), Z:String(Math.hypot(R, X)), ARG:String(deg(Math.atan2(X, R)))}}; },
  "rc-par": () => { const R = rnd([100, 1000, 10000]), Cn = rnd([1, 10, 100]), W = 1/(R*Cn*1e-9), k = rnd([1]);
    const Zm = R/Math.SQRT2; return {vals:{R:f(R, "Ω"), C:f(Cn*1e-9, "F"), W:nb(W, 0), ZN:String(Zm), ZT:t(Zm, "Ω")}}; },
  "td1-ex3": () => {
    const sets = [[180, 320, 10, 628], [100, 100, 10, 1000], [200, 300, 10, 500], [150, 400, 5, 628], [50, 100, 20, 1000]];
    const [R, R1, Cu, w] = rnd(sets), Em = rnd([5, 10]), Y = [1/R1, w*Cu*1e-6], Z = C.div([1, 0], Y), S = C.mul([Em, 0], C.div(Z, C.add([R, 0], Z)));
    const zm = C.mod(Z), za = deg(C.arg(Z)), sm = C.mod(S), sa = deg(C.arg(S)), rcw = R1*w*Cu*1e-6;
    return {vals:{R:String(R), R1:String(R1), C:String(Cu), W:String(w), EM:String(Em), RCW:nb(rcw, 3)},
      rep:[rcw, zm, za, sm, sa], corr:[
      `$R_1 C\\omega = ${R1} \\times ${Cu}\\times 10^{-6} \\times ${w} = \\mathbf{${nt(rcw, 3)}}$`,
      `$|\\underline Z| = \\dfrac{R_1}{\\sqrt{1 + (R_1C\\omega)^2}} = \\dfrac{${R1}}{\\sqrt{1 + ${nt(rcw, 3)}^2}} = \\mathbf{${t(zm, "Ω")}}$`,
      `$\\arg \\underline Z = -\\arctan(R_1C\\omega) = -\\arctan(${nt(rcw, 3)}) = \\mathbf{${nt(za, 1)}^\\circ}$`,
      `$\\underline S = \\underline E\\,\\dfrac{\\underline Z}{R + \\underline Z}$ : $|\\underline S| = \\mathbf{${t(sm, "V")}}$ (amplitude)`,
      `$\\arg \\underline S = \\arg \\underline Z - \\arg(R + \\underline Z) = \\mathbf{${nt(sa, 1)}^\\circ}$ : $s(t) = ${nt(sm, 2)}\\cos(${w}t ${sa < 0 ? "-" : "+"} ${nt(Math.abs(rad(sa)), 3)})$`]};
  },
  "td1-ex2": () => {
    const sets = [[100, 10, 10, 1000], [100, 20, 25, 1000], [50, 5, 10, 2000], [200, 50, 5, 1000], [100, 100, 1, 2000]];   /* R (Ω), L (mH), C (µF), ω */
    const [R, Lm, Cu, w] = rnd(sets), Ve = rnd([5, 10, 12]), L = Lm*1e-3, Cf = Cu*1e-6, X = L*w/(1 - L*Cf*w*w), Zrz = Math.hypot(R, X);
    const Vs = Ve*Math.abs(X)/Zrz, IL = Vs/(L*w), IR = Ve/Zrz;
    return {vals:{R:String(R), L:String(Lm), C:String(Cu), W:String(w), VE:String(Ve), LW:nb(L*w, 2), LCW:nb(L*Cf*w*w, 3)},
      rep:[L*w, X, Vs, IL, IR], corr:[
      `$L\\omega = ${Lm}\\times 10^{-3} \\times ${w} = \\mathbf{${t(L*w, "Ω")}}$`,
      `$\\underline Z_{LC} = \\dfrac{jL\\omega}{1 - LC\\omega^2}$, avec $LC\\omega^2 = ${nt(L*Cf*w*w, 3)}$ : $X = \\dfrac{${nt(L*w, 2)}}{1 - ${nt(L*Cf*w*w, 3)}} = \\mathbf{${nt(X, 2)}\\ \\Omega}$`,
      `$|V_s| = V_e\\,\\dfrac{|X|}{\\sqrt{R^2 + X^2}} = ${Ve} \\times \\dfrac{${nt(Math.abs(X), 2)}}{${nt(Zrz, 2)}} = \\mathbf{${t(Vs, "V")}}$`,
      `$|I_L| = \\dfrac{|V_s|}{L\\omega} = \\dfrac{${nt(Vs, 3)}}{${nt(L*w, 2)}} = \\mathbf{${t(IL, "A")}}$`,
      `$|I_R| = \\dfrac{V_e}{|R + \\underline Z_{LC}|} = \\dfrac{${Ve}}{${nt(Zrz, 2)}} = \\mathbf{${t(IR, "A")}}$`]};
  },
  "rc-transfert": () => {
    const R = rnd([1, 2, 5, 10])*1e3, Cn = rnd([10, 22, 47, 100]), Fq = rnd([100, 500, 1000, 2000]), Ve = rnd([5, 10]);
    const w = 2*Math.PI*Fq, x = R*Cn*1e-9*w, m = 1/Math.sqrt(1 + x*x), a = -deg(Math.atan(x));
    return {vals:{R:f(R, "Ω"), C:f(Cn*1e-9, "F"), F:f(Fq, "Hz"), VE:String(Ve)}, rep:[w, x, m, a, m*Ve], corr:[
      `$\\omega = 2\\pi f = \\mathbf{${nt(w, 0)}\\ \\text{rad/s}}$`,
      `$RC\\omega = ${t(R, "Ω")} \\times ${t(Cn*1e-9, "F")} \\times ${nt(w, 0)} = \\mathbf{${nt(x, 3)}}$`,
      `$|\\underline T| = \\dfrac{1}{\\sqrt{1 + (RC\\omega)^2}} = \\dfrac{1}{\\sqrt{1 + ${nt(x, 3)}^2}} = \\mathbf{${nt(m, 3)}}$`,
      `$\\arg \\underline T = -\\arctan(RC\\omega) = \\mathbf{${nt(a, 1)}^\\circ}$`,
      `$V_{Sm} = |\\underline T|\\,V_{Em} = ${nt(m, 3)} \\times ${Ve} = \\mathbf{${t(m*Ve, "V")}}$ ; la sortie est en retard de $${nt(-a, 1)}^\\circ$.`]};
  },
  "rlc-z": () => {
    const sets = [[30, 100, 10, 1000], [40, 50, 20, 1000], [100, 200, 5, 1000], [60, 20, 100, 500], [80, 10, 50, 1000]];   /* R, L (mH), C (µF), ω */
    const [R, Lm, Cu, w] = rnd(sets), E = rnd([10, 12, 20]), XL = Lm*1e-3*w, XC = 1/(Cu*1e-6*w), X = XL - XC, Z = Math.hypot(R, X), ph = deg(Math.atan2(X, R));
    return {vals:{R:String(R), L:String(Lm), C:String(Cu), W:String(w), E:String(E)}, rep:[XL, XC, X, Z, ph, E/Z], corr:[
      `$X_L = L\\omega = ${Lm}\\times 10^{-3}\\times ${w} = \\mathbf{${t(XL, "Ω")}}$`,
      `$X_C = \\dfrac{1}{C\\omega} = \\dfrac{1}{${Cu}\\times 10^{-6}\\times ${w}} = \\mathbf{${t(XC, "Ω")}}$`,
      `$X = X_L - X_C = ${nt(XL, 1)} - ${nt(XC, 1)} = \\mathbf{${nt(X, 1)}\\ \\Omega}$ (${X > 0 ? "inductif" : X < 0 ? "capacitif" : "résonance"})`,
      `$|\\underline Z| = \\sqrt{R^2 + X^2} = \\sqrt{${R}^2 + ${nt(X, 1)}^2} = \\mathbf{${t(Z, "Ω")}}$`,
      `$\\arg \\underline Z = \\arctan\\dfrac{X}{R} = \\mathbf{${nt(ph, 1)}^\\circ}$`,
      `$I_m = \\dfrac{E_m}{|\\underline Z|} = \\dfrac{${E}}{${nt(Z, 1)}} = \\mathbf{${t(E/Z, "A")}}$`]};
  }
};

/* ---------- labos (cours, sans XP) ---------- */
function slider(el, id, lib, min, max, step, v){
  const d = document.createElement("div"); d.className = "sl";
  d.innerHTML = `<label for="${id}"><span>${lib}</span><b></b></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${v}">`;
  el.appendChild(d); return d;
}
function choix(el, id, lib, opts){
  const d = document.createElement("div"); d.className = "sl";
  d.innerHTML = `<label for="${id}"><span>${lib}</span></label><select id="${id}">${opts.map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select>`;
  el.appendChild(d); return d.querySelector("select");
}
function coche(el, id, lib, on){
  const d = document.createElement("label"); d.className = "lab-coche"; d.innerHTML = `<input type="checkbox" id="${id}"${on ? " checked" : ""}> ${lib}`; el.appendChild(d); return d.querySelector("input");
}
const val = s => +s.querySelector("input").value;
const lib = (s, txt) => { s.querySelector("b").textContent = txt; };
const graphe = (W, H, body) => `<div class="schema"><svg class="circ" viewBox="0 0 ${W} ${H}" role="img" aria-label="Graphe">${body}</svg></div>`;
const pl = (pts, cls) => `<polyline class="${cls}" points="${pts.map(p => p.map(x => (+x).toFixed(1)).join(",")).join(" ")}"/>`;
function axesSVG(W, H, m, xr, yr, gx, gy, fx, fy){
  const X = x => m.l + (x - xr[0])/(xr[1] - xr[0])*(W - m.l - m.r), Y = y => H - m.b - (y - yr[0])/(yr[1] - yr[0])*(H - m.t - m.b);
  let s = "";
  gx.forEach(x => s += `<line class="gr" x1="${X(x)}" x2="${X(x)}" y1="${m.t}" y2="${H-m.b}"/>` + (fx ? `<text class="val" x="${X(x)}" y="${H-m.b+15}" text-anchor="middle">${fx(x)}</text>` : ""));
  gy.forEach(y => s += `<line class="gr" x1="${m.l}" x2="${W-m.r}" y1="${Y(y)}" y2="${Y(y)}"/>` + (fy ? `<text class="val" x="${m.l-6}" y="${Y(y)+4}" text-anchor="end">${fy(y)}</text>` : ""));
  const y0 = Y(Math.min(Math.max(0, yr[0]), yr[1]));
  s += `<line class="ax" x1="${m.l}" x2="${W-m.r}" y1="${y0}" y2="${y0}"/><line class="ax" x1="${m.l}" x2="${m.l}" y1="${m.t}" y2="${H-m.b}"/>`;
  return {X, Y, s};
}
const legende = s => `<text class="val" x="10" y="14">${s}</text>`;
const brancher = (el, maj) => { el.querySelectorAll("input, select").forEach(i => i.oninput = maj); maj(); };

const labos = {
  /* 1.3 · deux sinusoïdes : déphasage, avance/retard, vecteurs de Fresnel, écriture complexe */
  "oscillo"(el){
    el.innerHTML = `<div class="fc-2col"><div class="lab-sch"></div><div class="lab-ctl"></div></div><div class="lab-f"></div>`;
    const c = el.querySelector(".lab-ctl");
    const sA = slider(c, "lo-a", "Amplitude de $v_A$", 1, 12, 1, 10), sB = slider(c, "lo-b", "Amplitude de $v_B$", 1, 12, 1, 5);
    const sP = slider(c, "lo-p", "Déphasage $\\varphi$ de $v_B$", -180, 180, 15, -45), sF = slider(c, "lo-f", "Fréquence $f$", .5, 10, .5, 2.5);
    tex(c);
    brancher(el, () => {
      const A = val(sA), B = val(sB), P = val(sP), F = val(sF), T = 1/F, w = 2*Math.PI*F;
      lib(sA, A + " V"); lib(sB, B + " V"); lib(sP, (P > 0 ? "+" : "") + P + "°"); lib(sF, nb(F, 1) + " kHz");
      const W = 540, H = 250, G = axesSVG(W, H, {l:34, r:150, t:18, b:22}, [0, 1], [-13, 13], [0, .25, .5, .75, 1], [-10, 0, 10], x => nb(x, 2) + " ms", y => y);
      const pa = [], pb = []; for(let i = 0; i <= 400; i++){ const x = i/400; pa.push([G.X(x), G.Y(A*Math.sin(w*x))]); pb.push([G.X(x), G.Y(B*Math.sin(w*x + rad(P)))]); }
      const cx = W - 72, cy = H/2 - 4, k = 5.2;
      const s = G.s + pl(pa, "tr2") + pl(pb, "tr") + `<circle class="gr" cx="${cx}" cy="${cy}" r="${k*12}"/><line class="ax" x1="${cx-k*12}" x2="${cx+k*12}" y1="${cy}" y2="${cy}"/>`
        + `<line class="tr2" x1="${cx}" y1="${cy}" x2="${cx + k*A}" y2="${cy}"/><line class="tr" x1="${cx}" y1="${cy}" x2="${cx + k*B*Math.cos(rad(P))}" y2="${cy - k*B*Math.sin(rad(P))}"/>`
        + `<circle class="node" cx="${cx + k*B*Math.cos(rad(P))}" cy="${cy - k*B*Math.sin(rad(P))}" r="3.5"/><text class="val" x="${cx}" y="${H - 6}" text-anchor="middle">Fresnel</text>`
        + legende("v_A (violet) · v_B (accent)");
      el.querySelector(".lab-sch").innerHTML = graphe(W, H, s);
      const dt = Math.abs(P)/360*T, z = el.querySelector(".lab-f");
      z.innerHTML = `$$T = \\frac{1}{f} = ${nt(T, 3)}\\ \\text{ms} \\qquad \\omega = 2\\pi f = ${nt(w*1000, 0)}\\ \\text{rad/s}$$`
        + `$$v_A(t) = ${A}\\sin(\\omega t) \\qquad v_B(t) = ${B}\\sin(\\omega t ${P >= 0 ? "+" : "-"} ${Math.abs(P)}^\\circ)$$`
        + `$$\\Delta t = \\frac{|\\varphi|}{360^\\circ}\\,T = \\frac{${Math.abs(P)}}{360} \\times ${nt(T, 3)} = ${nt(dt, 3)}\\ \\text{ms}$$`
        + `<p>${P === 0 ? "Les deux signaux sont <b>en phase</b>." : `$v_B$ est <b>${P > 0 ? "en avance" : "en retard"}</b> sur $v_A$${Math.abs(P) === 180 ? " (opposition de phase)" : Math.abs(P) === 90 ? " (quadrature)" : ""} : son sommet arrive ${P > 0 ? "avant" : "après"}.`}</p>`
        + `<p>Grandeurs complexes (valeurs efficaces) : $\\underline V_A = ${nt(A/Math.SQRT2, 2)}\\,e^{j0}$ · $\\underline V_B = ${nt(B/Math.SQRT2, 2)}\\,e^{j${nt(rad(P), 2)}}$</p>`;
      tex(z);
    });
  },
  /* 4.x à 6.x · Bode : RC passe-bas, CR passe-haut, RLC (2e ordre) */
  "bode"(el, o){
    el.innerHTML = `<div class="lab-sch2"></div><div class="fc-2col"><div class="lab-sch"></div><div class="lab-ctl"></div></div><div class="lab-f"></div>`;
    const c = el.querySelector(".lab-ctl");
    const ty = choix(c, "lb-t", "Circuit", [["pb","RC passe-bas (sortie sur C)"],["ph","CR passe-haut (sortie sur R)"],["rlc","RLC série (sortie sur C)"]]);
    const sR = slider(c, "lb-r", "$R$", 0, 2, .1, 0), sC = slider(c, "lb-c", "$C$", 1, 200, 1, 100), sM = slider(c, "lb-m", "$m$ (amortissement)", .05, 2, .05, .3);
    const as = coche(c, "lb-as", "Asymptotes", true);
    tex(c);
    brancher(el, () => {
      const ty2 = ty.value, R = 10**val(sR)*1e3, Cf = val(sC)*1e-9, m = val(sM), Lh = 1e-3;
      lib(sR, f(R, "Ω")); lib(sC, val(sC) + " nF"); lib(sM, nb(m, 2));
      sR.style.opacity = ty2 === "rlc" ? .35 : 1; sM.style.opacity = ty2 === "rlc" ? 1 : .35;
      el.querySelector(".lab-sch2").innerHTML = o.SV.rendre(ty2 === "rlc" ? {modele:"rlc-serie", vals:{L:"1 mH", C:val(sC) + " nF", R:"R = 2m√(L/C)"}} : ty2 === "pb" ? {modele:"rc", vals:{R:f(R, "Ω"), C:val(sC) + " nF"}} : {modele:"cr", vals:{R:f(R, "Ω"), C:val(sC) + " nF"}});
      const w0 = ty2 === "rlc" ? 1/Math.sqrt(Lh*Cf) : 1/(R*Cf), f0 = w0/(2*Math.PI);
      const gain = x => ty2 === "pb" ? -10*Math.log10(1 + x*x) : ty2 === "ph" ? 20*Math.log10(x) - 10*Math.log10(1 + x*x) : -10*Math.log10((1 - x*x)**2 + (2*m*x)**2);
      const phase = x => ty2 === "pb" ? -Math.atan(x) : ty2 === "ph" ? Math.PI/2 - Math.atan(x) : -Math.atan2(2*m*x, 1 - x*x);
      const asy = x => ty2 === "pb" ? (x < 1 ? 0 : -20*Math.log10(x)) : ty2 === "ph" ? (x < 1 ? 20*Math.log10(x) : 0) : (x < 1 ? 0 : -40*Math.log10(x));
      const asp = x => ty2 === "pb" ? (x < 1 ? 0 : -90) : ty2 === "ph" ? (x < 1 ? 90 : 0) : (x < 1 ? 0 : -180);
      const W = 540, l0 = Math.log10(f0) - 2.5, l1 = Math.log10(f0) + 2.5, gx = []; for(let k = Math.ceil(l0); k <= l1; k++) gx.push(k);
      const u = v => v >= 6 ? nb(10**(v-6), 0) + " MHz" : v >= 3 ? nb(10**(v-3), 0) + " kHz" : nb(10**v, 0) + " Hz";
      const G = axesSVG(W, 190, {l:46, r:10, t:18, b:20}, [l0, l1], [-60, 20], gx, [-60, -40, -20, 0, 20], u, y => y + " dB");
      const P = axesSVG(W, 110, {l:46, r:10, t:6, b:4}, [l0, l1], [-180, 90], gx, [-180, -90, 0, 90], null, y => y + "°");
      const pg = [], pp = [], pa = [], pq = [];
      for(let i = 0; i <= 400; i++){ const lf = l0 + (l1 - l0)*i/400, x = 10**lf/f0;
        pg.push([G.X(lf), G.Y(Math.max(-60, Math.min(20, gain(x))))]); pp.push([P.X(lf), P.Y(deg(phase(x)))]); pa.push([G.X(lf), G.Y(Math.max(-60, Math.min(20, asy(x))))]); pq.push([P.X(lf), P.Y(asp(x))]); }
      const xf = G.X(Math.log10(f0));
      let s = G.s + (as.checked ? pl(pa, "pt") : "") + pl(pg, "tr") + `<line class="pt" x1="${xf}" x2="${xf}" y1="18" y2="170"/><text class="val" x="${xf + 5}" y="30">${ty2 === "rlc" ? "f0" : "fc"}</text>` + legende("gain (dB) · phase (°) dessous · pointillés = asymptotes");
      s += `<g transform="translate(0 190)">${P.s}${as.checked ? pl(pq, "pt") : ""}${pl(pp, "tr2")}</g>`;
      el.querySelector(".lab-sch").innerHTML = graphe(W, 300, s);
      const z = el.querySelector(".lab-f");
      z.innerHTML = ty2 === "rlc"
        ? `$$\\underline T = \\frac{1}{1 + 2m\\,j\\frac{\\omega}{\\omega_0} + \\left(j\\frac{\\omega}{\\omega_0}\\right)^2} \\qquad \\omega_0 = \\frac{1}{\\sqrt{LC}} \\Rightarrow f_0 = ${t(f0, "Hz")}$$`
          + `<p>Asymptotes : 0 dB puis <b>−40 dB/décade</b> ; phase de 0° à −180°. En $\\omega_0$ : $G = -20\\log(2m) = ${nt(-20*Math.log10(2*m), 1)}\\ \\text{dB}$, $\\varphi = -90^\\circ$.</p>`
          + (m < Math.SQRT1_2 ? `<p><b>Résonance</b> ($m < 0{,}707$) : maximum $|T|_{max} = \\frac{1}{2m\\sqrt{1-m^2}}$ soit $${nt(-20*Math.log10(2*m*Math.sqrt(1 - m*m)), 1)}\\ \\text{dB}$ en $\\omega_R = \\omega_0\\sqrt{1-2m^2}$.</p>` : `<p>Pas de résonance ($m \\geq 0{,}707$) : la courbe reste sous les asymptotes.</p>`)
        : `$$\\underline T = ${ty2 === "pb" ? "\\frac{1}{1 + j\\frac{\\omega}{\\omega_c}}" : "\\frac{j\\frac{\\omega}{\\omega_c}}{1 + j\\frac{\\omega}{\\omega_c}}"} \\qquad \\omega_c = \\frac{1}{RC} \\Rightarrow f_c = \\frac{1}{2\\pi RC} = ${t(f0, "Hz")}$$`
          + `<p>Asymptotes : ${ty2 === "pb" ? "0 dB puis <b>−20 dB/décade</b>" : "<b>+20 dB/décade</b> puis 0 dB"}. En $f_c$ : $G = -3\\ \\text{dB}$ et $\\varphi = ${ty2 === "pb" ? "-45" : "+45"}^\\circ$. Filtre <b>${ty2 === "pb" ? "passe-bas" : "passe-haut"}</b>.</p>`;
      tex(z);
    });
  },
  /* 8.x · diode : caractéristique réelle, modèle, droite de charge, point de fonctionnement */
  "diode"(el){
    el.innerHTML = `<div class="fc-2col"><div class="lab-sch"></div><div class="lab-ctl"></div></div><div class="lab-f"></div>`;
    const c = el.querySelector(".lab-ctl");
    const mo = choix(c, "ld-m", "Modèle de la diode", [["rd","Seuil + résistance $r_d$"],["v0","Seuil $V_0$ seul"],["id","Idéale"]]);
    const sE = slider(c, "ld-e", "$E$", .2, 6, .1, 3), sR = slider(c, "ld-r", "$R$", .2, 3, .05, .5);
    tex(c); [...mo.options].forEach(op => op.textContent = op.textContent.replace(/\$/g, "").replace("r_d", "r_d").replace("V_0", "V₀"));
    const V0 = .6, rd = .05, nVT = .05, Is = 10*Math.exp(-1.1/nVT);
    brancher(el, () => {
      const E = val(sE), R = val(sR), m = mo.value; lib(sE, nb(E, 1) + " V"); lib(sR, nb(R, 2) + " Ω");
      const Imax = Math.max(1, E/R*1.1), Vx = Math.max(1.4, E*1.05), W = 540, H = 280;
      const G = axesSVG(W, H, {l:48, r:12, t:20, b:24}, [0, Vx], [0, Imax], [0, .6, 1.2, 2, 3, 4, 5, 6].filter(v => v <= Vx), [0, Imax/2, Imax], v => nb(v, 1) + " V", v => nb(v, 1) + " A");
      const reel = []; for(let i = 0; i <= 400; i++){ const v = i/400*Vx, I = Is*(Math.exp(v/nVT) - 1); if(I > Imax) break; reel.push([G.X(v), G.Y(I)]); }
      const vm = m === "id" ? 0 : V0, rr = m === "rd" ? rd : 0, Iend = Imax, Vend = vm + rr*Iend;
      const mod = [[G.X(0), G.Y(0)], [G.X(vm), G.Y(0)], [G.X(Vend), G.Y(Iend)]];
      const I = Math.max(0, (E - vm)/(R + rr)), V = E < vm ? E : vm + rr*I;
      const s = G.s + pl(reel, "pt") + pl(mod, "tr2") + `<line class="tr" x1="${G.X(0)}" y1="${G.Y(E/R)}" x2="${G.X(E)}" y2="${G.Y(0)}"/>`
        + `<circle class="node" cx="${G.X(V)}" cy="${G.Y(I)}" r="5"/><text x="${G.X(V) + 8}" y="${G.Y(I) - 8}">M</text>` + legende("pointillés = diode réelle · violet = modèle · accent = droite de charge");
      el.querySelector(".lab-sch").innerHTML = graphe(W, H, s);
      const z = el.querySelector(".lab-f");
      z.innerHTML = `<p>Droite de charge (loi des mailles) : $E = R\\,I_{AK} + V_{AK}$. Elle coupe les axes en $(0\\ ;\\ E/R = ${nt(E/R, 2)}\\ \\text{A})$ et $(E = ${nt(E, 1)}\\ \\text{V}\\ ;\\ 0)$.</p>`
        + (m !== "id" && E <= vm ? `<p>$E < V_0$ : la diode est <b>bloquée</b>, $I_{AK} = 0$ et $V_{AK} = E$.</p>`
        : `$$I_{AK} = \\frac{E - ${m === "id" ? "0" : "V_0"}}{R${rr ? " + r_d" : ""}} = \\frac{${nt(E, 1)} - ${m === "id" ? "0" : nt(V0, 1)}}{${nt(R + rr, 2)}} = ${nt(I, 2)}\\ \\text{A}$$`
          + `<p>Point de fonctionnement $M$ : $V_{AK} = ${nt(V, 2)}\\ \\text{V}$, $I_{AK} = ${nt(I, 2)}\\ \\text{A}$, puissance dissipée $P_D = V_{AK} I_{AK} = ${nt(V*I, 2)}\\ \\text{W}$.</p>`)
        + `<p>Modèle : $V_0 = 0{,}6\\ \\text{V}$, $r_d = 0{,}05\\ \\Omega$ (TD diodes ex. 5).</p>`;
      tex(z);
    });
  },
  /* 9.x · redressement : mono / double alternance, seuil, filtrage par condensateur */
  "redressement"(el){
    el.innerHTML = `<div class="fc-2col"><div class="lab-sch"></div><div class="lab-ctl"></div></div><div class="lab-f"></div>`;
    const c = el.querySelector(".lab-ctl");
    const ty = choix(c, "lr-t", "Montage", [["mono","Mono-alternance (1 diode)"],["pont","Double alternance (pont de Graetz)"]]);
    const sA = slider(c, "lr-a", "Amplitude $E$", 2, 20, 1, 10), sd = coche(c, "lr-s", "Seuil $V_0 = 0{,}7$ V par diode", true);
    const cf = coche(c, "lr-c", "Condensateur de filtrage", false), sT = slider(c, "lr-tau", "$\\tau = RC$ (en périodes $T$)", .1, 10, .1, 2);
    tex(c);
    brancher(el, () => {
      const E = val(sA), pont = ty.value === "pont", Vd = sd.checked ? .7*(pont ? 2 : 1) : 0, filt = cf.checked, tv = val(sT);
      lib(sA, E + " V"); lib(sT, nb(tv, 1) + " T"); sT.style.opacity = filt ? 1 : .35;
      const W = 540, H = 250, G = axesSVG(W, H, {l:36, r:10, t:18, b:22}, [0, 3], [-E*1.1, E*1.1], [0, 1, 2, 3], [-E, 0, E], x => x + " T", y => y + " V");
      const N = 900, pe = [], ps = []; let vs = 0, som = 0, nn = 0, mn = Infinity, mx = 0;
      for(let i = 0; i <= N; i++){ const x = 3*i/N, ve = E*Math.sin(2*Math.PI*x), src = Math.max(0, (pont ? Math.abs(ve) : ve) - Vd);
        vs = filt ? Math.max(src, vs*Math.exp(-(3/N)/tv)) : src;
        pe.push([G.X(x), G.Y(ve)]); ps.push([G.X(x), G.Y(vs)]); if(x >= 1){ som += vs; nn++; mn = Math.min(mn, vs); mx = Math.max(mx, vs); } }
      const moy = som/nn;
      el.querySelector(".lab-sch").innerHTML = graphe(W, H, G.s + pl(pe, "tr2") + pl(ps, "tr") + `<line class="pt" x1="${G.X(0)}" x2="${G.X(3)}" y1="${G.Y(moy)}" y2="${G.Y(moy)}"/>` + legende("v_e (violet) · v_s (accent) · pointillés = valeur moyenne"));
      const th = (pont ? 2 : 1)*(E - Vd)/Math.PI, z = el.querySelector(".lab-f");
      z.innerHTML = `<p>${pont ? "Pont de Graetz : deux diodes conduisent à chaque alternance ($D_1$-$D_3$ puis $D_2$-$D_4$) ; la sortie reste positive." : `Une diode : elle conduit quand $v_e > ${sd.checked ? "V_0" : "0"}$, sinon elle est bloquée et $v_s = 0$.`}</p>`
        + `$$\\langle v_s\\rangle = \\frac{${pont ? "2" : ""}(E - ${pont ? "2" : ""}V_0)}{\\pi} = \\frac{${pont ? "2 \\times " : ""}(${E} - ${nt(Vd, 1)})}{\\pi} = ${nt(th, 2)}\\ \\text{V} \\quad \\text{(sans filtrage)}$$`
        + (filt ? `<p>Avec $C$ : entre deux sommets, $C$ se décharge dans $R$ avec la constante de temps $\\tau = RC$. Ondulation mesurée $\\Delta V = ${nt(mx - mn, 2)}\\ \\text{V}$ (${tv >= 3 ? "faible : τ ≫ T" : "forte : C trop petite"}), moyenne $${nt(moy, 2)}\\ \\text{V}$.</p>` : "");
      tex(z);
    });
  }
};
schemas.cr = v => ({vb:"0 0 420 200", el:[["AC",50,160,50,40,{id:"E",label:"ve"}],["w",[[50,40],[90,40]]],["C",90,40,220,40,{id:"C",label:"C",val:v.C}],["w",[[220,40],[300,40]]],["n",300,40],
  ["R",300,40,300,160,{id:"R",label:"R",val:v.R}],["w",[[300,160],[50,160]]],["n",300,160],["w",[[300,40],[360,40]]],["w",[[300,160],[360,160]]],["a",360,150,360,52,"vs",380,104]]});

window.EXT_MODULE = {schemas, generateurs, labos, _test:{C, num}};
})();

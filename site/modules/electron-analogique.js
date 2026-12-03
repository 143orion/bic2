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
  "dephasage": () => { const T = rnd([2, 4, 8, 10, 20]), P = rnd([30, 45, 60, 90, 120, 180]), dt = P/360*T;
    return {vals:{T:nb(T, 2), DT:nb(dt, 3), P:String(P), TT:nt(T, 2), DTT:nt(dt, 3)}}; },
  "dt": () => { const F = rnd([50, 100, 250, 500, 1000]), P = rnd([30, 45, 60, 90, 180]), dt = P/360/F;
    return {vals:{F:f(F, "Hz"), P:String(P), DTN:String(dt), DTT:t(dt, "s"), TT:t(1/F, "s")}}; },
  "lire-u": () => { const U = rnd([5, 10, 12, 20, 311]), F = rnd([50, 100, 500]), K = rnd([2, 3, 4, 6]), sg = rnd([1, -1]);
    return {vals:{UM:String(U), WPI:String(2*F), K:String(K), SG:sg > 0 ? "+" : "-", P:String(sg*180/K), FN:String(F), UE:String(U/Math.SQRT2)}}; },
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
  "rc-par": () => { const R = rnd([100, 1000, 10000]), Cn = rnd([1, 10, 100]), W = 1/(R*Cn*1e-9), k = rnd([1]);
    const Zm = R/Math.SQRT2; return {vals:{R:f(R, "Ω"), C:f(Cn*1e-9, "F"), W:nb(W, 0), ZN:String(Zm), ZT:t(Zm, "Ω")}}; },
};

/* ---------- générateurs des ch. 3 à 9 ---------- */
const E12 = [1, 2.2, 4.7, 10, 22, 47];
Object.assign(generateurs, {
  /* ch. 3 · puissances */
  "energie": () => { const P = rnd([60, 100, 500, 1000, 2000]), h = rnd([0.5, 1, 2, 3, 10]);
    return {vals:{P:String(P), H:nb(h, 1), WH:String(P*h), J:String(P*h*3600), JT:nt(P*h*3600, 0)}}; },
  "q-l": () => { const X = rnd([10, 20, 50, 100]), I = rnd([0.5, 1, 2, 3]);
    return {vals:{X:String(X), I:nb(I, 1), Q:String(X*I*I), QT:nt(X*I*I, 2)}}; },
  /* ch. 4 · gain, décibels, Bode */
  "decades": () => { const f1 = rnd([10, 20, 50, 100]), k = rnd([1, 2, 3]), p = rnd([20, 40]);
    return {vals:{F1:f(f1, "Hz"), F2:f(f1*10**k, "Hz"), K:String(k), P:String(p), D:String(-p*k)}}; },
  "bode2": () => { const A = rnd([1, 10, 100]), f1 = rnd([10, 100, 1000]), f2 = f1*100, G0 = 20*Math.log10(A);
    return {vals:{A:String(A), F1:f(f1, "Hz"), F2:f(f2, "Hz")}, rep:[G0, -20, G0 - 40, -40, G0 - 80, -180], corr:[
      `Avant $f_1$, les deux facteurs valent 1 : $G = 20\\log ${A} = \\mathbf{${nt(G0, 0)}\\ \\text{dB}}$`,
      `Entre $f_1$ et $f_2$, seul le premier facteur coupe : pente $\\mathbf{-20\\ \\text{dB/décade}}$`,
      `De $f_1$ à $f_2 = 100 f_1$ : deux décades à −20 → $G(f_2) = ${nt(G0, 0)} - 40 = \\mathbf{${nt(G0 - 40, 0)}\\ \\text{dB}}$`,
      `Après $f_2$ : $-20 - 20 = \\mathbf{-40\\ \\text{dB/décade}}$`,
      `Une décade après $f_2$ : $G = ${nt(G0 - 40, 0)} - 40 = \\mathbf{${nt(G0 - 80, 0)}\\ \\text{dB}}$`,
      `Chaque facteur apporte −90° en haute fréquence : $\\mathbf{-180^\\circ}$`]};
  },
  /* ch. 5 · premier ordre */
  "fc": () => { const R = rnd(E12), Cn = rnd([10, 22, 47, 100]), fc = 1/(2*Math.PI*R*1e3*Cn*1e-9); return {vals:{R:f(R*1e3, "Ω"), C:f(Cn*1e-9, "F"), FN:String(fc), FT:t(fc, "Hz")}}; },
  "tau": () => { const R = rnd([1, 2, 5, 10, 100]), Cn = rnd([1, 10, 100, 1000]), tau = R*1e3*Cn*1e-9; return {vals:{R:f(R*1e3, "Ω"), C:f(Cn*1e-9, "F"), TN:String(tau), TT:t(tau, "s"), T5:t(5*tau, "s"), T5N:String(5*tau)}}; },
  "charge": () => { const E = rnd([5, 10, 12]), k = rnd([1, 2, 3, 5]), dech = rnd([0, 1]), v = dech ? E*Math.exp(-k) : E*(1 - Math.exp(-k));
    return {vals:{E:String(E), K:String(k), MODE:dech ? "se décharge (il était chargé sous $E$)" : "se charge (il était déchargé)", VN:String(v), VT:nt(v, 2), F:dech ? "E\\,e^{-t/\\tau}" : "E(1 - e^{-t/\\tau})"}}; },
  "tp2-charge": () => { const R = rnd([1, 2, 5]), Cn = rnd([22, 47, 100]), E = 5, F = rnd([200, 500, 1000]), tau = R*1e3*Cn*1e-9, Fh = rnd([10000, 20000]);
    return {vals:{R:f(R*1e3, "Ω"), C:f(Cn*1e-9, "F"), FR:f(F, "Hz"), FH:f(Fh, "Hz"), E:String(E)}, rep:[tau, E*(1 - Math.exp(-1)), 2.2*tau, 1/(2*F)/tau, null], corr:[
      `$\\tau = RC = ${t(R*1e3, "Ω")} \\times ${t(Cn*1e-9, "F")} = \\mathbf{${t(tau, "s")}}$`,
      `$u_C(\\tau) = E(1 - e^{-1}) \\approx 0{,}63 \\times 5 = \\mathbf{3{,}16\\ \\text{V}}$`,
      `Temps de montée (10 % → 90 %) : $t_m = \\tau(\\ln 0{,}9 - \\ln 0{,}1) = \\tau\\ln 9 \\approx 2{,}2\\tau = \\mathbf{${t(2.2*tau, "s")}}$`,
      `Demi-période $\\dfrac{T}{2} = ${t(1/(2*F), "s")}$, soit $\\mathbf{${nt(1/(2*F)/tau, 1)}\\,\\tau}$ : ${1/(2*F) > 5*tau ? "plus de 5τ, le condensateur a le temps de se charger complètement" : "moins de 5τ, la charge n'est pas complète"}.`, null]};
  },
  /* ch. 6 · second ordre */
  /* ch. 8 · diodes */
  "td8-ex1": () => { const Vg = rnd([5, 10, 12, 15]), RL = rnd([1000, 500, 2000]), Vd = 0.7, rd = 0.25, I3 = (Vg - Vd)/(RL + rd), I4 = (Vg - Vd)/(10 + rd);
    return {vals:{VG:String(Vg), RL:f(RL, "Ω"), RLN:String(RL)}, rep:[Vg/RL, (Vg - Vd)/RL, I3, Vd*I3 + rd*I3*I3, I4, Vd*I4 + rd*I4*I4], corr:[
      `Diode idéale passante (court-circuit) : $I = \\dfrac{V_g}{R_L} = \\dfrac{${Vg}}{${RL}} = \\mathbf{${t(Vg/RL, "A")}}$, $V_{R_L} = ${Vg}\\ \\text{V}$`,
      `Avec seuil : $I = \\dfrac{V_g - V_d}{R_L} = \\dfrac{${nt(Vg - Vd, 1)}}{${RL}} = \\mathbf{${t((Vg - Vd)/RL, "A")}}$`,
      `Avec $r_d$ : $I = \\dfrac{V_g - V_d}{R_L + r_d} = \\dfrac{${nt(Vg - Vd, 1)}}{${nt(RL + rd, 2)}} \\approx \\mathbf{${t(I3, "A")}}$`,
      `$P_D = V_d I + r_d I^2 \\approx \\mathbf{${t(Vd*I3 + rd*I3*I3, "W")}}$`,
      `Avec $R_L = 10\\ \\Omega$ : $I = \\dfrac{${nt(Vg - Vd, 1)}}{10{,}25} \\approx \\mathbf{${t(I4, "A")}}$ (là, $r_d$ compte)`,
      `$P_D = V_d I + r_d I^2 \\approx \\mathbf{${t(Vd*I4 + rd*I4*I4, "W")}}$ : il faut une diode de puissance !`]};
  },
  "led-r": () => { const E = rnd([5, 9, 12]), VL = rnd([1.2, 1.8, 2, 3]), I = rnd([10, 15, 20]), R = (E - VL)/(I*1e-3);
    return {vals:{E:String(E), VL:nb(VL, 1), I:String(I), RN:String(R), RT:t(R, "Ω")}, rep:[E - VL, R, (E - VL)*I*1e-3], corr:[
      `Loi des mailles : $U_R = E - V_d = ${E} - ${nt(VL, 1)} = \\mathbf{${nt(E - VL, 1)}\\ \\text{V}}$`,
      `$R = \\dfrac{E - V_d}{I_d} = \\dfrac{${nt(E - VL, 1)}}{${I}\\times 10^{-3}} \\approx \\mathbf{${t(R, "Ω")}}$ (on prend la valeur normalisée juste au-dessus)`,
      `$P_R = U_R\\,I_d = ${nt(E - VL, 1)} \\times ${I}\\times 10^{-3} = \\mathbf{${t((E - VL)*I*1e-3, "W")}}$`]};
  },
  "td8-ex5": () => { const E = rnd([2, 3, 4]), R = rnd([0.5, 1, 0.25]), V0 = 0.6, V1 = rnd([1.1, 0.9, 1.6]), I1 = 10, rd = (V1 - V0)/I1, I = (E - V0)/(R + rd), V = V0 + rd*I;
    return {vals:{E:String(E), R:nb(R, 2), V1:nb(V1, 1)}, rep:[rd, I, V, V*I], corr:[
      `Pente de la caractéristique : $r_d = \\dfrac{${nt(V1, 1)} - 0{,}6}{10} = \\mathbf{${t(rd, "Ω")}}$ ; modèle : source $V_0 = 0{,}6\\ \\text{V}$ + $r_d$ en série`,
      `$I_{AK0} = \\dfrac{E - V_0}{R + r_d} = \\dfrac{${E} - 0{,}6}{${nt(R + rd, 3)}} \\approx \\mathbf{${t(I, "A")}}$`,
      `$V_{AK0} = V_0 + r_d I_{AK0} \\approx \\mathbf{${t(V, "V")}}$`,
      `$P_D = V_{AK0} I_{AK0} \\approx \\mathbf{${t(V*I, "W")}}$`]};
  },
  "td8-ex7": () => { const VL = 2, I = rnd([10, 15, 20]), e = rnd([5, 9, 12]);
    return {vals:{I:String(I), E:String(e)}, rep:[VL, (e - VL)/(I*1e-3)], corr:[
      `La LED (en série avec $R$) conduit dès que $e$ dépasse son seuil : éteinte si $e < \\mathbf{2\\ \\text{V}}$, allumée si $e \\geq 2\\ \\text{V}$.`,
      `$R = \\dfrac{e - V_D}{I_D} = \\dfrac{${e} - 2}{${I}\\times 10^{-3}} = \\mathbf{${t((e - VL)/(I*1e-3), "Ω")}}$`]};
  },
  "rd": () => { const I = rnd([1, 2, 5, 10, 26, 50]); return {vals:{I:String(I), RD:String(26/I), RDT:nt(26/I, 2)}}; },
  "temp": () => { const dT = rnd([10, 20, 30, 50]), V0 = 0.6, dV = -2e-3*dT; return {vals:{DT:String(dT), V:String(V0 + dV), VT:nt(V0 + dV, 2), K:String(2**(dT/10))}}; },
  /* ch. 9 · applications */
  "transfo": () => { const V1 = rnd([230, 240]), N1 = V1*rnd([5, 10]), V2 = rnd([6, 12, 15, 24]);
    return {vals:{V1:String(V1), V2:String(V2), N1:String(N1), N2:String(N1*V2/V1), M:String(V2/V1)}}; },
  "mono-moy": () => { const E = rnd([10, 15, 20, 30, 100]); return {vals:{E:String(E), M:String(E/Math.PI), MT:nt(E/Math.PI, 2), M2:String(2*E/Math.PI), M2T:nt(2*E/Math.PI, 2)}}; },
  "td9-ex3": () => { const Vcc = rnd([4, 5, 6, 10]), Vm = Vcc/2, Vd = 0.7, th = deg(Math.asin(Vd/Vm));
    return {vals:{VCC:String(Vcc)}, rep:[Vm, Vm - Vd, th, 180 - th, null], corr:[
      `Amplitude = crête à crête / 2 = $\\dfrac{${Vcc}}{2} = \\mathbf{${t(Vm, "V")}}$`,
      `Diode passante au sommet : $v_s = V_m - V_d = ${nt(Vm, 1)} - 0{,}7 = \\mathbf{${t(Vm - Vd, "V")}}$`,
      `Elle devient passante quand $V_m\\sin\\theta = V_d$ : $\\theta_1 = \\arcsin\\dfrac{0{,}7}{${nt(Vm, 1)}} \\approx \\mathbf{${nt(th, 1)}^\\circ}$`,
      `Par symétrie elle se bloque à $\\theta_2 = 180^\\circ - \\theta_1 \\approx \\mathbf{${nt(180 - th, 1)}^\\circ}$`, null]};
  },
  "td9-ex4": () => { const V1 = rnd([240, 230]), V2 = rnd([15, 12, 24]);
    return {vals:{V1:String(V1), V2:String(V2)}, rep:[V2/V1, V2, 2*V2/Math.PI, 100, null], corr:[
      `$\\dfrac{N_2}{N_1} = \\dfrac{V_2}{V_1} = \\dfrac{${V2}}{${V1}} \\approx \\mathbf{${nt(V2/V1, 4)}}$`,
      `Diodes idéales : $v_s = |v_2|$, maximum $\\mathbf{${V2}\\ \\text{V}}$`,
      `$\\langle v_s\\rangle = \\dfrac{2V_{2m}}{\\pi} = \\dfrac{2\\times ${V2}}{\\pi} \\approx \\mathbf{${t(2*V2/Math.PI, "V")}}$`,
      `$v_s$ reproduit chaque alternance : sa période est $T/2$, donc $\\mathbf{100\\ \\text{Hz}}$`, null]};
  },
  "zener": () => { const [E, VZ, R, RL] = rnd([[12, 5, 100, 500], [15, 9, 200, 1000], [20, 12, 400, 1200], [12, 6, 120, 600], [24, 12, 300, 1000], [9, 5, 50, 250]]);
    const IR = (E - VZ)/R, IL = VZ/RL, IZ = IR - IL;
    return {vals:{E:String(E), VZ:String(VZ), R:String(R), RL:String(RL), IRN:String(IR), IRT:t(IR, "A")}, rep:[IR, IL, IZ, VZ*IZ], corr:[
      `$I_R = \\dfrac{E - V_Z}{R} = \\dfrac{${E} - ${VZ}}{${R}} = \\mathbf{${t(IR, "A")}}$`,
      `$I_L = \\dfrac{V_Z}{R_L} = \\dfrac{${VZ}}{${RL}} = \\mathbf{${t(IL, "A")}}$`,
      `Loi des nœuds : $I_Z = I_R - I_L = \\mathbf{${t(IZ, "A")}}$ (positif : la Zener régule bien)`,
      `$P_Z = V_Z I_Z = \\mathbf{${t(VZ*IZ, "W")}}$`]};
  }
});

/* ---------- générateurs des ch. 1 à 6 : « Faisable de tête » (o.tete, activé par défaut) ----------
   Activé : jeux de valeurs choisis pour un calcul à la main (pulsations rondes, triangles 3-4-5, RCω = 1…).
   Les résultats qui gardent π, √ ou arctan se tapent comme un calcul (« 10/√2 », « 100π », « arctan(4/3) ») : module.html les évalue.
   Désactivé (o.tete === false) : valeurs quelconques (calculatrice). */
const deTete = o => !o || o.tete !== false;
const W_PI = w => `${w}\\pi`;
Object.assign(generateurs, {
  /* ch. 1 */
  "freq": o => { const F = deTete(o) ? rnd([50, 100, 200, 250, 500, 1000, 2000]) : rnd([60, 125, 440, 1500, 3300, 8000]), T = 1/F, W = 2*Math.PI*F;
    return {vals:{F:f(F, "Hz"), FT:t(F, "Hz"), FN:String(F), TN:String(T), TT:t(T, "s"), W:String(W), WT:nt(W, 0), WPI:String(2*F)}}; },
  "omega": o => { const F = deTete(o) ? rnd([50, 100, 500, 1000, 2000]) : rnd([60, 125, 440, 1500]), W = 2*Math.PI*F;
    return {vals:{W:deTete(o) ? W_PI(2*F) : nt(W, 0), WT:deTete(o) ? W_PI(2*F) : nt(W, 0), FN:String(F), FT:t(F, "Hz")}}; },
  "eff": o => { const U = deTete(o) ? rnd([10, 20, 12, 6, 100]) : rnd([7.5, 15, 24, 33, 325]), E = U/Math.SQRT2;
    return {vals:{UM:nb(U, 1), UMT:nt(U, 1), EN:String(E), ET:`\\frac{${nt(U, 1)}}{\\sqrt 2} \\approx ${nt(E, 2)}`}}; },
  "eff-inv": o => { const E = deTete(o) ? rnd([230, 10, 6, 100]) : rnd([12, 24, 110, 48]), U = E*Math.SQRT2;
    return {vals:{UE:nb(E, 1), UET:nt(E, 1), UM:String(U), UMT:nt(U, 1)}}; },
  "td1-ex1": o => { const T = rnd([0.2, 0.4, 0.5, 1, 2]), A = rnd([4, 6, 8, 10, 12]), B = rnd([2, 3, 5, 6, 8].filter(x => x !== A)),
      P = deTete(o) ? rnd([-90, -45, 45, 90, -180]) : rnd([-90, -60, -45, -30, 30, 45, 60, 90]);
    const Fq = 1000/T, W = 2*Math.PI*Fq, dt = Math.abs(P)/360*T;
    return {vals:{A:String(A), B:String(B), T:String(T), P:String(P), AR:P < 0 ? "retard" : "avance", AR2:P < 0 ? "en retard" : "en avance", S:P < 0 ? "-" : "+",
        TS:t(T*1e-3, "s"), FT:t(Fq, "Hz"), WT:nt(W, 0), DTT:t(dt*1e-3, "s"), PA:String(Math.abs(P))},
      rep:[A, B, T*1e-3, Fq, W, null, dt*1e-3, P], corr:[
      `Le sommet de la voie violette est à $\\mathbf{${A}\\ \\text{V}}$ : c'est l'amplitude $V_{Am}$.`,
      `La voie accent culmine à $\\mathbf{${B}\\ \\text{V}}$ : $V_{Bm} = ${B}\\ \\text{V}$.`,
      `Entre deux sommets de la même voie, on compte $T = \\mathbf{${t(T*1e-3, "s")}}$.`,
      `$f = \\dfrac{1}{T} = \\mathbf{${t(Fq, "Hz")}}$`,
      `$\\omega = 2\\pi f = \\mathbf{${2*Fq}\\pi} \\approx ${nt(W, 0)}\\ \\text{rad/s}$ (on peut répondre « ${2*Fq}π »)`,
      null,
      `Les sommets sont décalés de $\\Delta t = \\dfrac{${Math.abs(P)}}{360} \\times T = \\mathbf{${t(dt*1e-3, "s")}}$.`,
      `$|\\varphi| = 360^\\circ \\times \\dfrac{\\Delta t}{T} = ${Math.abs(P)}^\\circ$ ; $v_B$ est ${P < 0 ? "en retard" : "en avance"} donc $\\varphi = \\mathbf{${P}^\\circ}$.`]};
  },
  /* ch. 2 */
  "zc": o => { let Cn, F, W, ph;
    if(deTete(o)){ [Cn, W] = rnd([[10, 1000], [1, 1000], [100, 1000], [10, 100], [1, 10000], [2, 1000]]); ph = `à la pulsation $\\omega = ${W}$ rad/s`; }
    else { Cn = rnd([1, 2.2, 4.7, 10, 47]); F = rnd([50, 100, 1000, 10000]); W = 2*Math.PI*F; ph = `à la fréquence $f = ${f(F, "Hz")}$`; }
    const Z = 1/(W*Cn*1e-6); return {vals:{C:f(Cn*1e-6, "F"), PH:ph, ZN:String(Z), ZT:t(Z, "Ω")}}; },
  "zl": o => { let Ln, F, W, ph;
    if(deTete(o)){ [Ln, W] = rnd([[10, 1000], [100, 1000], [1, 10000], [50, 1000], [20, 500]]); ph = `à la pulsation $\\omega = ${W}$ rad/s`; }
    else { Ln = rnd([1, 2.2, 4.7, 10, 47]); F = rnd([50, 100, 1000, 10000]); W = 2*Math.PI*F; ph = `à la fréquence $f = ${f(F, "Hz")}$`; }
    const Z = W*Ln*1e-3; return {vals:{L:f(Ln*1e-3, "H"), PH:ph, ZN:String(Z), ZT:t(Z, "Ω")}}; },
  "rl-mod": o => { const [R, X] = deTete(o) ? rnd([[30, 40], [60, 80], [300, 400], [100, 100], [50, 50], [40, 30]]) : rnd([[47, 33], [120, 75], [220, 470], [15, 82]]);
    return {vals:{R:String(R), X:String(X), Z:String(Math.hypot(R, X)), ARG:String(deg(Math.atan2(X, R)))}}; },
  "td1-ex3": o => {
    const sets = deTete(o) ? [[50, 100, 10, 1000], [100, 100, 10, 1000], [100, 200, 5, 1000], [50, 100, 100, 100]] : [[180, 320, 10, 628], [200, 300, 10, 500], [150, 400, 5, 628], [220, 470, 4.7, 1000]];
    const [R, R1, Cu, w] = rnd(sets), Em = rnd([5, 10]), Y = [1/R1, w*Cu*1e-6], Z = C.div([1, 0], Y), S = C.mul([Em, 0], C.div(Z, C.add([R, 0], Z)));
    const zm = C.mod(Z), za = deg(C.arg(Z)), sm = C.mod(S), sa = deg(C.arg(S)), rcw = R1*w*Cu*1e-6, den = C.add([R, 0], Z);
    return {vals:{R:String(R), R1:String(R1), C:String(Cu), W:String(w), EM:String(Em), RCW:nb(rcw, 3)},
      rep:[rcw, zm, za, sm, sa], corr:[
      `$R_1 C\\omega = ${R1} \\times ${nt(Cu, 1)}\\times 10^{-6} \\times ${w} = \\mathbf{${nt(rcw, 3)}}$`,
      `$|\\underline Z| = \\dfrac{R_1}{\\sqrt{1 + (R_1C\\omega)^2}} = \\dfrac{${R1}}{\\sqrt{${nt(1 + rcw*rcw, 3)}}} = \\mathbf{${t(zm, "Ω")}}$`,
      `$\\arg \\underline Z = -\\arctan(R_1C\\omega) = \\mathbf{${nt(za, 1)}^\\circ}$`,
      `$\\underline Z = ${nt(Z[0], 1)} ${Z[1] < 0 ? "-" : "+"} ${nt(Math.abs(Z[1]), 1)}j$, $R + \\underline Z = ${nt(den[0], 1)} ${den[1] < 0 ? "-" : "+"} ${nt(Math.abs(den[1]), 1)}j$ ; $|\\underline S| = ${Em}\\,\\dfrac{|\\underline Z|}{|R + \\underline Z|} = \\mathbf{${t(sm, "V")}}$`,
      `$\\arg \\underline S = \\arg \\underline Z - \\arg(R + \\underline Z) = \\mathbf{${nt(sa, 1)}^\\circ}$ (on peut écrire « −π/4 + arctan(…) »)`]};
  },
  "td1-ex2": o => {
    const sets = deTete(o) ? [[40, 20, 25, 1000], [100, 50, 10, 1000], [20, 20, 100, 1000], [100, 10, 10, 1000]] : [[100, 20, 25, 1000], [50, 5, 10, 2000], [200, 50, 5, 1000], [100, 100, 1, 2000]];
    const [R, Lm, Cu, w] = rnd(sets), Ve = rnd([5, 10, 20]), L = Lm*1e-3, Cf = Cu*1e-6, X = L*w/(1 - L*Cf*w*w), Zrz = Math.hypot(R, X);
    const Vs = Ve*Math.abs(X)/Zrz, IL = Vs/(L*w), IR = Ve/Zrz;
    return {vals:{R:String(R), L:String(Lm), C:String(Cu), W:String(w), VE:String(Ve), LW:nb(L*w, 2), LCW:nb(L*Cf*w*w, 3)},
      rep:[L*w, X, Vs, IL, IR], corr:[
      `$L\\omega = ${Lm}\\times 10^{-3} \\times ${w} = \\mathbf{${t(L*w, "Ω")}}$`,
      `$LC\\omega^2 = ${nt(L*Cf*w*w, 3)}$ : $X = \\dfrac{L\\omega}{1 - LC\\omega^2} = \\dfrac{${nt(L*w, 2)}}{${nt(1 - L*Cf*w*w, 3)}} = \\mathbf{${nt(X, 2)}\\ \\Omega}$`,
      `$|V_s| = V_e\\,\\dfrac{|X|}{\\sqrt{R^2 + X^2}} = \\mathbf{${t(Vs, "V")}}$`,
      `$|I_L| = \\dfrac{|V_s|}{L\\omega} = \\mathbf{${t(IL, "A")}}$`,
      `$|I_R| = \\dfrac{V_e}{\\sqrt{R^2 + X^2}} = \\mathbf{${t(IR, "A")}}$`]};
  },
  "rc-transfert": o => {
    let R, Cn, w, ph;
    if(deTete(o)){ [R, Cn, w] = rnd([[1e3, 1000, 1000], [1e4, 100, 1000], [1e3, 100, 10000], [2e3, 1000, 1000], [1e3, 100, 20000]]); ph = `pulsation $\\omega = ${w}$ rad/s`; }
    else { R = rnd([1, 2.2, 4.7, 10])*1e3; Cn = rnd([10, 22, 47, 100]); const Fq = rnd([100, 500, 1000, 2000]); w = 2*Math.PI*Fq; ph = `fréquence $f = ${f(Fq, "Hz")}$`; }
    const Ve = rnd([5, 10]), x = R*Cn*1e-9*w, m = 1/Math.sqrt(1 + x*x), a = -deg(Math.atan(x));
    return {vals:{R:f(R, "Ω"), C:f(Cn*1e-9, "F"), PH:ph, VE:String(Ve)}, rep:[w, x, m, a, m*Ve], corr:[
      `$\\omega = \\mathbf{${nt(w, 0)}\\ \\text{rad/s}}$`,
      `$RC\\omega = \\mathbf{${nt(x, 3)}}$`,
      `$|\\underline T| = \\dfrac{1}{\\sqrt{1 + ${nt(x, 3)}^2}} = \\mathbf{${nt(m, 3)}}$`,
      `$\\arg \\underline T = -\\arctan(${nt(x, 3)}) = \\mathbf{${nt(a, 1)}^\\circ}$`,
      `$V_{Sm} = ${nt(m, 3)} \\times ${Ve} = \\mathbf{${t(m*Ve, "V")}}$`]};
  },
  "rlc-z": o => {
    const sets = deTete(o) ? [[30, 140, 10, 1000], [60, 180, 10, 1000], [40, 70, 10, 1000], [100, 100, 5, 1000], [30, 100, 10, 1000]] : [[30, 100, 10, 1000], [40, 50, 20, 1000], [60, 20, 100, 500], [80, 10, 50, 1000]];
    const [R, Lm, Cu, w] = rnd(sets), E = rnd([10, 20, 100]), XL = Lm*1e-3*w, XC = 1/(Cu*1e-6*w), X = XL - XC, Z = Math.hypot(R, X), ph = deg(Math.atan2(X, R));
    return {vals:{R:String(R), L:String(Lm), C:String(Cu), W:String(w), E:String(E)}, rep:[XL, XC, X, Z, ph, E/Z], corr:[
      `$X_L = L\\omega = \\mathbf{${t(XL, "Ω")}}$`, `$X_C = \\dfrac{1}{C\\omega} = \\mathbf{${t(XC, "Ω")}}$`,
      `$X = X_L - X_C = \\mathbf{${nt(X, 1)}\\ \\Omega}$ (${X > 0 ? "inductif" : X < 0 ? "capacitif" : "résonance"})`,
      `$|\\underline Z| = \\sqrt{${R}^2 + (${nt(X, 1)})^2} = \\mathbf{${t(Z, "Ω")}}$`,
      `$\\arg \\underline Z = \\arctan\\dfrac{${nt(X, 1)}}{${R}} = \\mathbf{${nt(ph, 1)}^\\circ}$`, `$I_m = \\dfrac{${E}}{${nt(Z, 1)}} = \\mathbf{${t(E/Z, "A")}}$`]};
  },
  /* ch. 3 */
  "puiss": o => { const U = rnd([230, 100, 24, 12]), I = rnd([0.5, 1, 2, 5, 10]), P = deTete(o) ? rnd([0, 60, 90, -60, 30, -90]) : rnd([15, 25, 37, -40, 75]);
    return {vals:{U:String(U), I:nb(I, 1), PH:String(P), PN:String(U*I*Math.cos(rad(P))), QN:String(U*I*Math.sin(rad(P))), PT:nt(U*I*Math.cos(rad(P)), 1), QT:nt(U*I*Math.sin(rad(P)), 1), S:nt(U*I, 1)}}; },
  "p-r": o => { const U = deTete(o) ? rnd([10, 12, 20, 100]) : rnd([24, 48, 230]), R = deTete(o) ? rnd([10, 20, 50, 100]) : rnd([33, 47, 68]);
    return {vals:{U:String(U), R:String(R), P:String(U*U/R), PT:nt(U*U/R, 2)}}; },
  "q-bob": o => { let R, L, W, ph;
    if(deTete(o)){ [R, L, W] = rnd([[5, 10, 1000], [2, 10, 10000], [10, 100, 1000], [4, 20, 1000]]); ph = `à la pulsation $\\omega = ${W}$ rad/s`; }
    else { R = rnd([2, 5, 10, 20]); L = rnd([10, 22, 47, 100]); const F = rnd([50, 1000, 10000]); W = 2*Math.PI*F; ph = `à la fréquence $f = ${f(F, "Hz")}$`; }
    const Q = W*L*1e-3/R; return {vals:{R:String(R), L:String(L), PH:ph, Q:String(Q), QT:nt(Q, 2), LW:nt(W*L*1e-3, 1)}}; },
  "rl-puiss": o => {
    let R, X, U, Lm, w, wt;
    if(deTete(o)){ [R, X] = rnd([[30, 40], [60, 80], [40, 30], [12, 16], [80, 60], [24, 32]]); U = rnd([50, 100, 200]); w = 1000; Lm = X; wt = "1000"; }
    else { [R, X] = rnd([[30, 40], [47, 33], [100, 82]]); U = rnd([110, 230]); w = 100*Math.PI; Lm = Math.round(X/w*1e4)/10; wt = "100\\pi"; }
    const Xr = w*Lm*1e-3, Z = Math.hypot(R, Xr), I = U/Z, ph = deg(Math.atan2(Xr, R));
    return {vals:{R:String(R), L:nb(Lm, 1), U:String(U), W:wt}, rep:[Xr, Z, I, ph, R*I*I, Xr*I*I, Xr/R], corr:[
      `$X_L = L\\omega = \\mathbf{${t(Xr, "Ω")}}$`, `$|\\underline Z| = \\sqrt{${R}^2 + ${nt(Xr, 1)}^2} = \\mathbf{${t(Z, "Ω")}}$`,
      `$I = \\dfrac{U}{|\\underline Z|} = \\dfrac{${U}}{${nt(Z, 1)}} = \\mathbf{${t(I, "A")}}$`, `$\\varphi = \\arctan\\dfrac{X_L}{R} = \\mathbf{${nt(ph, 1)}^\\circ}$`,
      `$P = RI^2 = \\mathbf{${t(R*I*I, "W")}}$`, `$P_R = X_L I^2 = \\mathbf{${nt(Xr*I*I, 1)}\\ \\text{var}}$`, `$Q = \\dfrac{X_L}{R} = \\mathbf{${nt(Xr/R, 2)}}$`]};
  },
  "ui-puiss": o => { const Um = rnd([10, 20, 100]), Im = rnd([1, 2, 4]), pu = rnd([0, 30, 60]), pi = deTete(o) ? rnd([pu, pu - 60, pu - 90, pu + 60, pu - 30]) : rnd([0, -30, -60, 30, 90].filter(x => x !== pu));
    const U = Um/Math.SQRT2, I = Im/Math.SQRT2, ph = pu - pi, P = U*I*Math.cos(rad(ph)), Q = U*I*Math.sin(rad(ph));
    return {vals:{UM:String(Um), IM:String(Im), PU:String(pu), PI:String(pi), NAT:ph > 0 ? "inductif" : ph < 0 ? "capacitif" : "résistif"}, rep:[U, I, ph, P, Q, null], corr:[
      `$U = \\dfrac{${Um}}{\\sqrt 2} \\approx \\mathbf{${t(U, "V")}}$`, `$I = \\dfrac{${Im}}{\\sqrt 2} \\approx \\mathbf{${t(I, "A")}}$`,
      `$\\varphi = ${pu} - (${pi}) = \\mathbf{${ph}^\\circ}$`,
      `$P = UI\\cos\\varphi = \\dfrac{${Um} \\times ${Im}}{2}\\cos(${ph}^\\circ) = \\mathbf{${t(P, "W")}}$`, `$P_R = \\dfrac{${Um} \\times ${Im}}{2}\\sin(${ph}^\\circ) = \\mathbf{${nt(Q, 2)}\\ \\text{var}}$`, null]};
  },
  /* ch. 4 */
  "db": o => { const T = deTete(o) ? rnd([0.01, 0.1, 0.5, 2, 10, 100, 1000, 20, 0.2]) : rnd([0.3, 3, 7, 50, 0.07]); return {vals:{T:nb(T, 3), G:String(20*Math.log10(T)), GT:nt(20*Math.log10(T), 1)}}; },
  "db-inv": o => { const G = deTete(o) ? rnd([-40, -20, -6, 6, 20, 26, 40, 60, 14]) : rnd([-13, 3, 9, 33]); return {vals:{G:String(G), T:String(10**(G/20)), TT:nt(10**(G/20), 3)}}; },
  "bode1": o => { const A = deTete(o) ? rnd([1, 10, 100, 2]) : rnd([3, 5, 50]), R = rnd([1, 2, 5, 10]), Cn = rnd([10, 100]), fc = 1/(2*Math.PI*R*1e3*Cn*1e-9), G0 = 20*Math.log10(A);
    return {vals:{A:String(A), R:R + " kΩ", C:Cn + " nF"}, rep:[G0, fc, G0 - 10*Math.log10(2), -45, G0 - 10*Math.log10(101), -deg(Math.atan(10))], corr:[
      `$G_0 = 20\\log ${A} = \\mathbf{${nt(G0, 1)}\\ \\text{dB}}$`,
      `$f_c = \\dfrac{1}{2\\pi RC} = \\dfrac{1}{2\\pi \\times ${R}\\times 10^3 \\times ${Cn}\\times 10^{-9}} \\approx \\mathbf{${t(fc, "Hz")}}$ (on peut taper le calcul)`,
      `$G(f_c) = G_0 - 3 = \\mathbf{${nt(G0 - 3.01, 1)}\\ \\text{dB}}$`, `$\\varphi(f_c) = \\mathbf{-45^\\circ}$`,
      `$G(10f_c) \\approx G_0 - 20 = \\mathbf{${nt(G0 - 20.04, 1)}\\ \\text{dB}}$`, `$\\varphi(10f_c) = -\\arctan 10 \\approx \\mathbf{-84{,}3^\\circ}$ (presque −90°)`]};
  },
  /* ch. 5 */
  "td-ph": o => { const [R1, R2, Cn] = deTete(o) ? rnd([[1, 1, 100], [4, 1, 25], [9, 1, 100], [19, 1, 20], [3, 1, 100]]) : rnd([[4.7, 1, 22], [10, 2.2, 47], [22, 4.7, 10]]);
    const Av = R2/(R1 + R2), w1 = 1/(R1*1e3*Cn*1e-9), w2 = (R1 + R2)/(R1*R2*1e3*Cn*1e-9), wc = w2*Math.sqrt(1 - 2*Av*Av);
    return {vals:{R1:String(R1), R2:String(R2), C:String(Cn)}, rep:[null, Av, w1, w2, 20*Math.log10(Av), 0, wc], corr:[null,
      `$A_v = \\dfrac{${R2}}{${nt(R1 + R2, 1)}} = \\mathbf{${nt(Av, 3)}}$`,
      `$\\omega_1 = \\dfrac{1}{R_1C} = \\dfrac{1}{${R1}\\times 10^3 \\times ${Cn}\\times 10^{-9}} \\approx \\mathbf{${nt(w1, 0)}\\ \\text{rad/s}}$`,
      `$\\omega_2 = \\dfrac{\\omega_1}{A_v} \\approx \\mathbf{${nt(w2, 0)}\\ \\text{rad/s}}$`,
      `$G_{BF} = 20\\log A_v = \\mathbf{${nt(20*Math.log10(Av), 1)}\\ \\text{dB}}$`, `$G_{HF} = \\mathbf{0\\ \\text{dB}}$ ($\\underline T \\to 1$)`,
      `$\\omega_c = \\omega_2\\sqrt{1 - 2A_v^2} \\approx \\mathbf{${nt(wc, 0)}\\ \\text{rad/s}}$`]};
  },
  "tp2-rc": o => { const R = rnd([1, 2.2, 4.7]), Cn = rnd([47, 100, 220]), fc = 1/(2*Math.PI*R*1e3*Cn*1e-9), k = deTete(o) ? rnd([0.1, 1, 10, 100]) : rnd([0.5, 2, 5]), x = k;
    return {vals:{R:f(R*1e3, "Ω"), C:f(Cn*1e-9, "F"), F:k === 1 ? "f_c" : `${nb(k, 1)}\\,f_c`}, rep:[fc, 1/Math.sqrt(1 + x*x), -10*Math.log10(1 + x*x), -deg(Math.atan(x)), null], corr:[
      `$f_c = \\dfrac{1}{2\\pi RC} \\approx \\mathbf{${t(fc, "Hz")}}$`, `$|\\underline T| = \\dfrac{1}{\\sqrt{1 + ${nt(x, 2)}^2}} \\approx \\mathbf{${nt(1/Math.sqrt(1 + x*x), 3)}}$`,
      `$G \\approx \\mathbf{${nt(-10*Math.log10(1 + x*x), 1)}\\ \\text{dB}}$`, `$\\varphi = -\\arctan(${nt(x, 2)}) \\approx \\mathbf{${nt(-deg(Math.atan(x)), 1)}^\\circ}$`, null]};
  },
  "tp2-cr": o => { const R = rnd([1, 2.2, 4.7]), Cn = rnd([47, 100, 220]), fc = 1/(2*Math.PI*R*1e3*Cn*1e-9), k = deTete(o) ? rnd([0.1, 1, 10, 0.01]) : rnd([0.5, 2, 5]), x = k;
    return {vals:{R:f(R*1e3, "Ω"), C:f(Cn*1e-9, "F"), F:k === 1 ? "f_c" : `${nb(k, 2)}\\,f_c`}, rep:[fc, x/Math.sqrt(1 + x*x), 20*Math.log10(x/Math.sqrt(1 + x*x)), 90 - deg(Math.atan(x)), null], corr:[
      `$f_c \\approx \\mathbf{${t(fc, "Hz")}}$`, `$|\\underline T| = \\dfrac{${nt(x, 2)}}{\\sqrt{1 + ${nt(x, 2)}^2}} \\approx \\mathbf{${nt(x/Math.sqrt(1 + x*x), 3)}}$`,
      `$G \\approx \\mathbf{${nt(20*Math.log10(x/Math.sqrt(1 + x*x)), 1)}\\ \\text{dB}}$`, `$\\varphi = 90^\\circ - \\arctan(${nt(x, 2)}) \\approx \\mathbf{${nt(90 - deg(Math.atan(x)), 1)}^\\circ}$`, null]};
  },
  /* ch. 6 */
  "w0": o => { const [Lm, Cn] = deTete(o) ? rnd([[10, 1000], [100, 100], [1, 10000], [1, 100]]) : rnd([[4.7, 220], [22, 47], [1, 330]]), w0 = 1/Math.sqrt(Lm*1e-3*Cn*1e-9);
    return {vals:{L:f(Lm*1e-3, "H"), C:f(Cn*1e-9, "F"), FN:String(w0/(2*Math.PI)), FT:t(w0/(2*Math.PI), "Hz")}}; },
  "rlc2": o => { const [Lm, Cn, R] = deTete(o) ? rnd([[10, 1000, 20], [10, 1000, 100], [10, 1000, 400], [100, 100, 200], [100, 100, 1000], [100, 100, 4000]]) : rnd([[10, 100, 20], [10, 100, 400], [1, 100, 20], [22, 47, 150]]);
    const L = Lm*1e-3, Cf = Cn*1e-9, w0 = 1/Math.sqrt(L*Cf), m = R/2*Math.sqrt(Cf/L), res = m < Math.SQRT1_2;
    return {vals:{R:String(R), L:String(Lm), C:String(Cn), REG:res ? "oui" : "non"}, rep:[w0, w0/(2*Math.PI), m, -20*Math.log10(2*m), null, res ? w0*Math.sqrt(1 - 2*m*m) : 0], corr:[
      `$\\omega_0 = \\dfrac{1}{\\sqrt{LC}} = \\mathbf{${nt(w0, 0)}\\ \\text{rad/s}}$`, `$f_0 = \\dfrac{\\omega_0}{2\\pi} \\approx \\mathbf{${t(w0/(2*Math.PI), "Hz")}}$`,
      `$m = \\dfrac{R}{2}\\sqrt{\\dfrac{C}{L}} = \\mathbf{${nt(m, 3)}}$`, `$G(\\omega_0) = -20\\log(2m) = \\mathbf{${nt(-20*Math.log10(2*m), 1)}\\ \\text{dB}}$`,
      `$m ${res ? "<" : "\\geq"} 0{,}707$ : ${res ? "**résonance**" : "**pas de résonance**"}.`,
      res ? `$\\omega_R = \\omega_0\\sqrt{1 - 2m^2} \\approx \\mathbf{${nt(w0*Math.sqrt(1 - 2*m*m), 0)}\\ \\text{rad/s}}$ (on peut taper « ${nt(w0, 0).replace("{,}", ",")}·√(1 − 2m²) »)` : `Pas de résonance : on répond $\\mathbf{0}$.`]};
  },
  "m-sup1": o => { const [m, mt] = deTete(o) ? rnd([[1.25, "1{,}25"], [5/3, "\\tfrac{5}{3}"], [2.125, "2{,}125"]]) : rnd([[1.5, "1{,}5"], [2.5, "2{,}5"], [5, "5"]]), w0 = rnd([1000, 2000, 10000]), r = Math.sqrt(m*m - 1);
    return {vals:{M:mt, W0:String(w0)}, rep:[w0*(m - r), w0*(m + r), 1], corr:[
      `$\\sqrt{m^2 - 1} = ${nt(r, 3)}$ : $\\omega_1 = ${w0}\\,(${nt(m, 3)} - ${nt(r, 3)}) \\approx \\mathbf{${nt(w0*(m - r), 0)}\\ \\text{rad/s}}$`,
      `$\\omega_2 = ${w0}\\,(${nt(m, 3)} + ${nt(r, 3)}) \\approx \\mathbf{${nt(w0*(m + r), 0)}\\ \\text{rad/s}}$`, `$\\dfrac{\\omega_1\\omega_2}{\\omega_0^2} = \\mathbf{1}$`]};
  }
});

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

/* ---------- schémas des ch. 3 à 9 ---------- */
Object.assign(schemas, {
  /* gain d'une fonction élémentaire de Bode (ch. 4) : type A | j | invj | 1pj | inv1pj, A (constante) */
  "bode-el": v => {
    const ty = v.type || "inv1pj", A = num(v.A) || 10, W = 520, H = 220;
    const G = axes(W, H, {l:46, r:30, t:14, b:22}, [-2, 2], [-40, 40], [-2, -1, 0, 1, 2], [-40, -20, 0, 20, 40], x => ({"-2":"ω0/100", "-1":"ω0/10", "0":"ω0", "1":"10 ω0", "2":"100 ω0"})[String(x)], y => y + " dB");
    const g = lx => { const x = 10**lx; return ty === "A" ? 20*Math.log10(A) : ty === "j" ? 20*lx : ty === "invj" ? -20*lx : ty === "1pj" ? 10*Math.log10(1 + x*x) : -10*Math.log10(1 + x*x); };
    const a = lx => ty === "1pj" ? Math.max(0, 20*lx) : ty === "inv1pj" ? Math.min(0, -20*lx) : g(lx);
    const el = G.el.concat([["c", courbe(200, -2, 2, a).map(([x, y]) => [G.X(x), G.Y(Math.max(-40, Math.min(40, y)))]), {cls:"pt"}],
      ["c", courbe(200, -2, 2, g).map(([x, y]) => [G.X(x), G.Y(Math.max(-40, Math.min(40, y)))]), {cls:"tr"}],
      ["t", W - 14, 12, "trait plein = gain réel · pointillés = asymptotes", {a:"end", cls:"val"}]]);
    return {vb:`0 0 ${W} ${H}`, el};
  },
  /* spectre : raies (Dirac) aux fréquences données (ch. 4) */
  "spectre": v => {
    const raies = String(v.raies || "1:1,3:0.33,5:0.2").split(",").map(x => x.split(":").map(Number)), fm = Math.max(...raies.map(r => r[0]))*1.2;
    const G = axes(520, 200, {l:40, r:12, t:14, b:22}, [0, fm], [0, 1.15], [], [], null, null);
    return {vb:"0 0 520 200", el:G.el.concat(raies.flatMap(([fr, a]) => [["c", [[G.X(fr), G.Y(0)], [G.X(fr), G.Y(a)]], {cls:"tr"}], ["o", G.X(fr), G.Y(a), 4, {cls:"pz"}], ["t", G.X(fr), G.Y(0) + 15, fr === 1 ? "f1" : fr + " f1", {cls:"val"}]]))
      .concat([["t", 508, 190, "f", {a:"end"}], ["t", 46, 22, "amplitude", {a:"start", cls:"val"}]])};
  },
  /* charge (ou décharge) d'un condensateur sous échelon E (ch. 5) */
  "charge": v => {
    const dech = v.mode === "decharge", G = axes(520, 220, {l:40, r:12, t:14, b:22}, [0, 6], [0, 1.15], [0, 1, 2, 3, 4, 5, 6], [0, .63, 1], x => x === 0 ? "0" : x + "τ", y => y === 1 ? "E" : y === .63 ? "0,63E" : "0");
    const fn = x => dech ? Math.exp(-x) : 1 - Math.exp(-x);
    return {vb:"0 0 520 220", el:G.el.concat([["c", courbe(200, 0, 6, fn).map(([x, y]) => [G.X(x), G.Y(y)]), {cls:"tr"}],
      ["c", [[G.X(0), G.Y(dech ? 1 : 0)], [G.X(1), G.Y(dech ? 0 : 1)]], {cls:"pt"}], ["o", G.X(1), G.Y(fn(1)), 4, {cls:"pz"}],
      ["t", G.X(1) + 8, G.Y(fn(1)) - 8, dech ? "0,37E en τ" : "0,63E en τ", {a:"start", cls:"val"}]])};
  },
  /* redressement (formes d'onde, ch. 9) : mode mono | pont, filtre 0|1 */
  "redresse": v => {
    const pont = v.mode === "pont", filt = v.filtre === "1", G = axes(520, 220, {l:40, r:12, t:14, b:22}, [0, 2], [-1.15, 1.15], [0, .5, 1, 1.5, 2], [-1, 0, 1], x => x + " T", y => y === 1 ? "E" : y === -1 ? "−E" : "0");
    let vs = 0; const ps = courbe(400, 0, 2, x => { const s = Math.sin(2*Math.PI*x), src = Math.max(0, pont ? Math.abs(s) : s); vs = filt ? Math.max(src, vs*Math.exp(-(2/400)/1.5)) : src; return vs; });
    return {vb:"0 0 520 220", el:G.el.concat([["c", courbe(300, 0, 2, x => Math.sin(2*Math.PI*x)).map(([x, y]) => [G.X(x), G.Y(y)]), {cls:"tr2"}],
      ["c", ps.map(([x, y]) => [G.X(x), G.Y(y)]), {cls:"tr"}], ["t", 508, 12, "v_e (violet) · v_s (accent)", {a:"end", cls:"val"}]])};
  },
  /* caractéristique d'une diode par segments (TD diodes ex. 5) */
  "caract-diode": v => {
    const V0 = num(v.V0) || .6, V1 = num(v.V1) || 1.1, I1 = num(v.I1) || 10, G = axes(460, 220, {l:46, r:14, t:14, b:24}, [0, V1*1.25], [0, I1*1.2], [0, V0, V1], [0, I1], x => nb(x, 2) + " V", y => nb(y, 1) + " A");
    const el = G.el.concat([["c", [[G.X(0), G.Y(0)], [G.X(V0), G.Y(0)], [G.X(V1*1.15), G.Y(I1*(V1*1.15 - V0)/(V1 - V0))]], {cls:"tr"}],
      ["c", [[G.X(V1), G.Y(0)], [G.X(V1), G.Y(I1)], [G.X(0), G.Y(I1)]], {cls:"pt"}], ["t", 446, 210, "V_AK", {a:"end", cls:"val"}], ["t", 52, 22, "I_AK", {a:"start", cls:"val"}]]);
    if(v.E){ const E = num(v.E), R = num(v.R); el.push(["c", [[G.X(0), G.Y(Math.min(I1*1.2, E/R))], [G.X(Math.min(E, V1*1.25)), G.Y(Math.max(0, (E - Math.min(E, V1*1.25))/R))]], {cls:"tr2"}]); }
    return {vb:"0 0 460 220", el};
  },
  /* jonction PN (ch. 7) : mode equilibre | directe | inverse */
  "jonction": v => {
    const m = v.mode || "equilibre", el = [["B",60,50,170,90,"P",{id:"P"}],["B",230,50,170,90,"N",{id:"N"}]];
    const z = m === "inverse" ? 48 : m === "directe" ? 8 : 26;
    for(let i = 0; i < 3; i++){ el.push(["t", 80 + i*26, 76, "+", {cls:"val"}], ["t", 80 + i*26, 128, "+", {cls:"val"}], ["t", 330 + i*24, 76, "−", {cls:"val"}], ["t", 330 + i*24, 128, "−", {cls:"val"}]); }
    if(z > 10) el.push(["t", 230 - z/2, 104, "⊖", {}], ["t", 230 + z/2, 104, "⊕", {}]);
    el.push(["c", [[230 - z, 50], [230 - z, 140]], {cls:"pt"}], ["c", [[230 + z, 50], [230 + z, 140]], {cls:"pt"}], ["t", 230, 162, m === "directe" ? "zone de transition réduite" : m === "inverse" ? "zone de transition élargie" : "zone de transition (≈ 0,6 V)", {cls:"val"}]);
    if(m !== "equilibre"){ el.push(["w", [[60, 95], [30, 95], [30, 200], [430, 200], [430, 95], [400, 95]]], ["S", m === "directe" ? 260 : 200, 200, m === "directe" ? 200 : 260, 200, {id:"G", label:"E"}],
      ["t", 30, 88, m === "directe" ? "A (+)" : "A (−)", {a:"start"}], ["t", 430, 88, m === "directe" ? "K (−)" : "K (+)", {a:"end"}],
      ["t", 230, 36, m === "directe" ? "passante si E > 0,6 V" : "bloquée", {cls:"live"}]); }
    else el.push(["t", 60, 40, "A", {a:"start"}], ["t", 400, 40, "K", {a:"end"}]);
    return {vb:"0 0 460 220", el};
  },
  "td-ph": v => ({vb:"0 0 460 220", el:[["AC",50,180,50,40,{id:"E",label:"Ve"}],["w",[[50,40],[110,40]]],["n",110,40],["R",110,40,290,40,{id:"R1",label:"R1",val:v.R1}],
    ["w",[[110,40],[110,90],[180,90]]],["C",180,90,220,90,{id:"C",label:"C",val:v.C}],["w",[[220,90],[290,90],[290,40]]],["n",290,90],["w",[[290,90],[290,110]]],
    ["R",290,110,290,180,{id:"R2",label:"R2",val:v.R2}],["w",[[50,180],[400,180]]],["w",[[290,90],[400,90]]],["a",400,170,400,100,"Vs",420,140]]}),
  "rl-q": v => schemas["rl-serie"](v),
  /* diode + charge (TD diodes ex. 1, 3 et redressement mono-alternance) */
  "diode-rl": v => ({vb:"0 0 420 200", el:[[v.ac ? "AC" : "S",50,160,50,40,{id:"E",label:v.e || "Vg",val:v.E}],["w",[[50,40],[100,40]]],["D",100,40,220,40,{id:"D",label:"D1"}],["w",[[220,40],[300,40]]],
    ["R",300,40,300,160,{id:"RL",label:"RL",val:v.RL}],["w",[[300,160],[50,160]]],["w",[[300,40],[360,40]]],["w",[[300,160],[360,160]]],["a",360,150,360,52,v.s || "vs",380,104],["a",180,24,140,24,"",0,0],["t",160,14,"VAK",{cls:"val"}]]}),
  /* résistance + LED (TD diodes ex. 2 et 7) */
  "led": v => ({vb:"0 0 400 200", el:[["S",50,160,50,40,{id:"E",label:v.e || "E",val:v.E}],["w",[[50,40],[80,40]]],["R",80,40,220,40,{id:"R",label:"R",val:v.R}],["w",[[220,40],[300,40]]],
    ["D",300,40,300,160,{id:"D",label:"D1",led:1,lp:"right"}],["w",[[300,160],[50,160]]],["a",340,150,340,52,"VD",360,104],["a",230,24,270,24,"ID",250,14]]}),
  /* E, R, diode (TD diodes ex. 5) */
  "e-r-d": v => ({vb:"0 0 400 200", el:[["S",50,160,50,40,{id:"E",label:"E",val:v.E}],["w",[[50,40],[80,40]]],["R",80,40,220,40,{id:"R",label:"R",val:v.R}],["w",[[220,40],[300,40]]],
    ["D",300,40,300,160,{id:"D",label:"D",lp:"right"}],["w",[[300,160],[50,160]]],["a",345,150,345,52,"VAK",368,104],["a",230,24,270,24,"IAK",250,14]]}),
  /* pont de Graetz avec transformateur (TD diodes ex. 4) */
  "pont": v => ({vb:"0 0 500 230", el:[["AC",40,170,40,60,{id:"V1",label:"v1"}],["L",80,60,80,170,{id:"T1"}],["L",110,170,110,60,{id:"T2"}],["w",[[40,60],[80,60]]],["w",[[40,170],[80,170]]],
    ["t",95,40,"T",{cls:"val"}],["w",[[110,60],[230,60],[230,40]]],["w",[[110,170],[230,170],[230,190]]],["n",230,40],["n",230,190],
    ["D",230,40,300,115,{id:"D1",label:"D1",lp:"right"}],["D",230,190,300,115,{id:"D2",label:"D2",lp:"right"}],["D",160,115,230,40,{id:"D3",label:"D3",lp:"left"}],["D",160,115,230,190,{id:"D4",label:"D4",lp:"left"}],
    ["n",300,115],["n",160,115],["w",[[300,115],[420,115]]],["R",420,115,420,210,{id:"RL",label:"RL",lp:"right"}],["w",[[420,210],[160,210],[160,115]]],["a",470,200,470,125,"vs",488,165],["t",125,115,"v2",{cls:"val"}]]}),
  /* régulateur à diode Zener */
  "zener": v => ({vb:"0 0 440 200", el:[["S",50,160,50,40,{id:"E",label:"E",val:v.E}],["w",[[50,40],[80,40]]],["R",80,40,200,40,{id:"R",label:"R",val:v.R}],["w",[[200,40],[340,40]]],["n",260,40],
    ["D",260,160,260,40,{id:"DZ",label:"DZ",zener:1,lp:"left"}],["R",340,40,340,160,{id:"RL",label:"RL",val:v.RL}],["w",[[340,160],[50,160]]],["n",260,160],["a",385,150,385,52,"VZ",405,104],["a",215,24,250,24,"IR",232,14]]}),
  /* détecteur de crête */
  "crete": v => ({vb:"0 0 420 200", el:[["AC",50,160,50,40,{id:"E",label:"ve"}],["w",[[50,40],[90,40]]],["D",90,40,200,40,{id:"D",label:"D"}],["w",[[200,40],[330,40]]],["n",250,40],["n",330,40],
    ["C",250,40,250,160,{id:"C",label:"C"}],["R",330,40,330,160,{id:"R",label:"R"}],["w",[[330,160],[50,160]]],["n",250,160],["n",330,160],["a",375,150,375,52,"vs",395,104],["w",[[330,40],[375,40]]],["w",[[330,160],[375,160]]]]}),
  /* écrêteur : R série, diode + source E en dérivation */
  "ecreteur": v => ({vb:"0 0 420 210", el:[["AC",50,170,50,40,{id:"E",label:"ve"}],["w",[[50,40],[80,40]]],["R",80,40,200,40,{id:"R",label:"R"}],["w",[[200,40],[340,40]]],["n",260,40],
    ["D",260,40,260,105,{id:"D",label:"D",lp:"left"}],["S",260,170,260,105,{id:"E0",label:"E",lp:"left"}],["w",[[340,40],[340,170],[50,170]]],["n",260,170],["a",380,160,380,52,"vs",400,104]]})
});
schemas.cr = v => ({vb:"0 0 420 200", el:[["AC",50,160,50,40,{id:"E",label:"ve"}],["w",[[50,40],[90,40]]],["C",90,40,220,40,{id:"C",label:"C",val:v.C}],["w",[[220,40],[300,40]]],["n",300,40],
  ["R",300,40,300,160,{id:"R",label:"R",val:v.R}],["w",[[300,160],[50,160]]],["n",300,160],["w",[[300,40],[360,40]]],["w",[[300,160],[360,160]]],["a",360,150,360,52,"vs",380,104]]});

window.EXT_MODULE = {schemas, generateurs, labos, tete:true, _test:{C, num}};
})();

/* =====================================================================
   BIC2.exe v2 — next/accueil.js : comportements de l'accueil
   Repris de tools/proto-da/d-reference.html (variante D validée le 11/12/2026) :
   - sillage liquide WebGL2 sur le titre (la souris laisse un sillage qui déforme
     le texte puis se résorbe) + onde en anneaux au clic ;
   - sans WebGL2 : onde par filtre SVG (carte de déplacement) ;
   - inclinaison 3D qui suit la souris (rapprochement exponentiel, retour lent, sans rebond) ;
   - son du clic (site/sons/titre.mp3) ;
   - transition : l'accueil part en voile par-dessus le hub déjà rendu.
   Tout est coupé si l'appareil demande moins de mouvement (sauf le son).
   Usage : NEXT_ACCUEIL.monter(sectionAccueil, {versHub}) · NEXT_ACCUEIL.son
   ===================================================================== */
(() => {
"use strict";
const calme = matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- son du titre (clic fourni par Adam, métadonnées retirées, 1,3 s) ---------- */
let sonEl = null, base = "";
function son(){
  try{ sonEl = sonEl || new Audio(base + "../sons/titre.mp3"); sonEl.volume = .7; sonEl.currentTime = 0; const p = sonEl.play(); p && p.catch(() => {}); }catch(_){}
}

/* ---------- onde SVG (repli sans WebGL2) ---------- */
let filtreMonte = false;
function monterFiltre(){
  if(filtreMonte) return; filtreMonte = true;
  const d = document.createElement("div");
  d.innerHTML = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="onde" x="-15%" y="-25%" width="130%" height="150%" color-interpolation-filters="sRGB"><feFlood flood-color="rgb(128,128,128)" result="gris"/><feImage id="ondeImg" x="0" y="0" width="0" height="0" preserveAspectRatio="none" result="rond"/><feComposite in="rond" in2="gris" operator="over" result="c0"/><feGaussianBlur in="c0" stdDeviation="3" result="carte"/><feDisplacementMap id="ondeDisp" in="SourceGraphic" in2="carte" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></svg>`;
  document.body.appendChild(d.firstChild);
  document.getElementById("ondeImg").setAttribute("href", "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><radialGradient id="r" r="17%" spreadMethod="repeat"><stop offset="0" stop-color="rgb(60,60,60)"/><stop offset=".5" stop-color="rgb(200,200,200)"/><stop offset="1" stop-color="rgb(60,60,60)"/></radialGradient><radialGradient id="m"><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="k"><circle cx="50" cy="50" r="50" fill="url(#m)"/></mask></defs><circle cx="50" cy="50" r="50" fill="url(#r)" mask="url(#k)"/></svg>'));
}
const onde = (() => {
  let x = 0, y = 0, tx = 0, ty = 0, force = 0, burst = null, raf = 0, last = null;
  const img = () => document.getElementById("ondeImg"), disp = () => document.getElementById("ondeDisp");
  const pose = (cx, cy, w) => { const i = img(); i.setAttribute("x", cx - w/2); i.setAttribute("y", cy - w/2); i.setAttribute("width", w); i.setAttribute("height", w); };
  function loc(el, e){ const t = el.querySelector(".tbi"), r = t.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * t.offsetWidth, (e.clientY - r.top) / r.height * t.offsetHeight]; }
  function tick(t){
    if(!img()){ raf = 0; return; }
    let w, sc;
    if(burst){ const p = Math.min((t - burst.t0) / 700, 1), ease = 1 - Math.pow(1 - p, 3); w = 60 + ease * 1100; sc = 42 * Math.pow(1 - p, 1.4); x = burst.x; y = burst.y; if(p >= 1) burst = null; }
    else { x += (tx - x) * .25; y += (ty - y) * .25; force *= .92; w = 230 * (1 + .12 * Math.sin(t / 180)); sc = force; }
    pose(x, y, w); disp().setAttribute("scale", sc.toFixed(2));
    raf = (burst || force > .3) ? requestAnimationFrame(tick) : (disp().setAttribute("scale", 0), 0);
  }
  const lance = () => { if(!raf) raf = requestAnimationFrame(tick); };
  return {
    survol(el, e){ monterFiltre(); const [lx, ly] = loc(el, e); if(last){ force = Math.min(force + Math.hypot(lx - last[0], ly - last[1]) * .35, 20); } else { x = lx; y = ly; } last = [lx, ly]; tx = lx; ty = ly; lance(); },
    sortie(){ last = null; },
    clic(el, e){ monterFiltre(); const [lx, ly] = loc(el, e); burst = {x: lx, y: ly, t0: performance.now()}; lance(); }
  };
})();

/* ---------- sillage liquide (WebGL2) ---------- */
const liquide = (() => {
  const inst = new Map();
  const VS = "#version 300 es\nin vec2 p;out vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0,1);}";
  const SIM = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D V;uniform vec2 px,a,b,f,c;uniform float r,asp,cl;
float seg(vec2 q,vec2 a,vec2 b){vec2 ab=b-a;float t=clamp(dot(q-a,ab)/max(dot(ab,ab),1e-6),0.,1.);vec2 d=q-a-ab*t;d.x*=asp;return length(d);}
void main(){vec2 v=texture(V,uv).xy;vec2 w=texture(V,uv-v*.6).xy;
vec2 n=(texture(V,uv+vec2(px.x,0)).xy+texture(V,uv-vec2(px.x,0)).xy+texture(V,uv+vec2(0,px.y)).xy+texture(V,uv-vec2(0,px.y)).xy)*.25;
w=mix(w,n,.22)*.962;float d=seg(uv,a,b);w+=f*exp(-d*d/(r*r));
if(cl>0.){vec2 q=uv-c;q.x*=asp;float l=length(q);w+=normalize(q+1e-5)*cl*exp(-pow((l-.05)/.07,2.));}
o=vec4(w,0,1);}`;
  const OUT = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D V,T;uniform float t,rt,asp;uniform vec2 rc;
vec3 pal(float x){x=fract(x);vec3 a=vec3(.663,.545,1.),b=vec3(.235,.706,1.),c=vec3(1.,.478,.784);return x<.33?mix(a,b,x/.33):x<.66?mix(b,c,(x-.33)/.33):mix(c,a,(x-.66)/.34);}
void main(){vec2 v=texture(V,uv).xy;float m=length(v);
vec2 off=v*3.2+m*1.4*vec2(sin(uv.y*38.+t*2.6),cos(uv.x*24.+t*2.1))*.02;
if(rt>=0.){vec2 q=uv-rc;q.x*=asp;float d=length(q);float R=rt*.75;float bd=d-R;float w=sin(bd*70.)*exp(-bd*bd*60.)*exp(-rt*2.4)*.018*smoothstep(0.,.08,rt);vec2 n=q/max(d,1e-4);n.x/=asp;off+=n*w;}
vec4 tx=texture(T,uv-off);vec4 tr=texture(T,uv-off*1.15);vec4 tb=texture(T,uv-off*.85);
float A=tx.r;float h=uv.x*.9-t*.11+m*2.;
vec3 col=vec3(pal(h).r*tr.r,pal(h+.03).g*A,pal(h+.06).b*tb.r)/max(A,1e-3);
o=vec4(col*A,A);}`;
  function sh(gl, src, ty){ const s = gl.createShader(ty); gl.shaderSource(s, src); gl.compileShader(s); if(!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw gl.getShaderInfoLog(s); return s; }
  function prog(gl, fs){ const p = gl.createProgram(); gl.attachShader(p, sh(gl, VS, gl.VERTEX_SHADER)); gl.attachShader(p, sh(gl, fs, gl.FRAGMENT_SHADER)); gl.bindAttribLocation(p, 0, "p"); gl.linkProgram(p); if(!gl.getProgramParameter(p, gl.LINK_STATUS)) throw gl.getProgramInfoLog(p); const u = {}; return {p, u: n => u[n] ?? (u[n] = gl.getUniformLocation(p, n))}; }
  function monter(el){
    if(inst.has(el) || calme.matches) return false;
    const tbi = el.querySelector(".tbi"), cv = document.createElement("canvas"); cv.className = "liq";
    let gl = null; try{ gl = cv.getContext("webgl2", {premultipliedAlpha: true, alpha: true, preserveDrawingBuffer: true}); }catch(_){}
    if(!gl || !gl.getExtension("EXT_color_buffer_float")) return false;
    let S1, S2; try{ S1 = prog(gl, SIM); S2 = prog(gl, OUT); }catch(err){ console.warn(err); return false; }
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    const me = {el, cv, gl, S1, S2, fbo: [], tex: [], cur: 0, W: 0, H: 0, sw: 0, sh: 0, txt: gl.createTexture(), last: null, a: [0,0], b: [0,0], f: [0,0], clic: null, energie: 0, raf: 0, rt0: 0, rc: null};
    inst.set(el, me); el.classList.add("liq"); el.appendChild(cv);
    const M = .18;
    const place = () => {
      const w = tbi.offsetWidth, h = tbi.offsetHeight, sy = parseFloat(getComputedStyle(el).getPropertyValue("--titre-etire")) || 1, H2 = h * sy;
      const L = tbi.offsetLeft - w*M, T = tbi.offsetTop + (h - H2)/2 - H2*M, W = w*(1 + 2*M), HH = H2*(1 + 2*M);
      Object.assign(cv.style, {left: L + "px", top: T + "px", width: W + "px", height: HH + "px"});
      const dpr = Math.min((devicePixelRatio || 1) * 1.5, 4);
      me.W = Math.max(2, Math.round(W*dpr)); me.H = Math.max(2, Math.round(HH*dpr)); cv.width = me.W; cv.height = me.H; me.sw = Math.max(1, Math.round(me.W/4)); me.sh = Math.max(1, Math.round(me.H/4));
      for(let i = 0; i < 2; i++){
        if(me.tex[i]) gl.deleteTexture(me.tex[i]);
        const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, me.sw, me.sh, 0, gl.RGBA, gl.HALF_FLOAT, null);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        me.tex[i] = t; if(!me.fbo[i]) me.fbo[i] = gl.createFramebuffer();
        gl.bindFramebuffer(gl.FRAMEBUFFER, me.fbo[i]); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      /* texte « BIC2 » dessiné en rouge (canal lu par le shader), étiré comme le titre */
      const c2d = document.createElement("canvas"); c2d.width = me.W; c2d.height = me.H;
      const x = c2d.getContext("2d"), st = getComputedStyle(el);
      x.font = `${st.fontWeight} ${parseFloat(st.fontSize)*dpr}px ${st.fontFamily}`; x.textBaseline = "alphabetic";
      const ls = parseFloat(st.letterSpacing) || 0; try{ x.letterSpacing = (ls*dpr) + "px"; }catch(_){}
      const mt = x.measureText("BIC2"), asc = mt.actualBoundingBoxAscent, des = mt.actualBoundingBoxDescent;
      x.save(); x.translate(me.W/2, me.H/2); x.scale(1, sy); x.fillStyle = "#f00"; x.fillText("BIC2", -mt.width/2, (asc - des)/2); x.restore();
      gl.bindTexture(gl.TEXTURE_2D, me.txt); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c2d);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      me.energie = 1; lance(me);
    };
    me.place = place;
    const st = getComputedStyle(el);
    (document.fonts ? document.fonts.load(`${st.fontWeight} 40px ${st.fontFamily}`) : Promise.resolve()).then(place, place);
    return true;
  }
  function pas(me, t){
    const {gl} = me;
    if(!me.el.isConnected){ inst.delete(me.el); try{ gl.getExtension("WEBGL_lose_context")?.loseContext(); }catch(_){} return; }
    gl.viewport(0, 0, me.sw, me.sh); gl.useProgram(me.S1.p); gl.bindFramebuffer(gl.FRAMEBUFFER, me.fbo[1 - me.cur]); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, me.tex[me.cur]);
    const u = me.S1.u; gl.uniform1i(u("V"), 0); gl.uniform2f(u("px"), 1/me.sw, 1/me.sh); gl.uniform2fv(u("a"), me.a); gl.uniform2fv(u("b"), me.b); gl.uniform2fv(u("f"), me.f); gl.uniform1f(u("r"), .085); gl.uniform1f(u("asp"), me.W/me.H);
    gl.uniform2fv(u("c"), me.clic ? me.clic : [0,0]); gl.uniform1f(u("cl"), me.clic ? .035 : 0); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); me.cur = 1 - me.cur; me.f = [0,0]; me.a = me.b.slice(); me.clic = null;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, me.W, me.H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(me.S2.p); const v = me.S2.u;
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, me.tex[me.cur]); gl.uniform1i(v("V"), 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, me.txt); gl.uniform1i(v("T"), 1);
    gl.uniform1f(v("t"), t/1000); gl.uniform1f(v("rt"), me.rt0 ? (t - me.rt0)/1000 : -1); gl.uniform2fv(v("rc"), me.rc || [0,0]); gl.uniform1f(v("asp"), me.W/me.H); if(me.rt0 && t - me.rt0 > 1600) me.rt0 = 0;
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    me.energie *= .975;
    me.raf = requestAnimationFrame(tt => pas(me, tt));             // le dégradé irisé tourne en continu
  }
  const lance = me => { if(!me.raf) me.raf = requestAnimationFrame(t => pas(me, t)); };
  function uv(me, e){ const r = me.cv.getBoundingClientRect(); return [(e.clientX - r.left)/r.width, 1 - (e.clientY - r.top)/r.height]; }
  return {
    monter, actif: el => inst.has(el),
    replacer(){ for(const me of inst.values()) me.place && me.place(); },
    bouge(e){ for(const me of inst.values()){ if(!me.el.isConnected) continue; const q = uv(me, e); if(me.last){ me.f = [(q[0] - me.last[0])*1.3, (q[1] - me.last[1])*1.3]; me.a = me.last; me.b = q; me.energie = 1; lance(me); } else { me.a = q; me.b = q; } me.last = q; } },
    quitte(){ for(const me of inst.values()) me.last = null; },
    clic(el, e){ const me = inst.get(el); if(!me) return false; me.rc = uv(me, e); me.rt0 = performance.now(); me.energie = 1; lance(me); return true; }
  };
})();

/* ---------- inclinaison 3D du titre (rapprochement exponentiel, lent au retour, sans rebond) ---------- */
const anim = new Map(); let rafT = 0;
function tickT(){
  let encore = false;
  for(const [el, a] of anim){
    if(!el.isConnected){ anim.delete(el); continue; }
    const k = a.dedans ? .14 : .045;
    for(const p of ["rx", "ry"]){ const f = a.cible[p] - a[p]; a[p] += f*k; if(Math.abs(f) > .0008) encore = true; }
    el.style.transform = `perspective(1000px) rotateX(${a.rx.toFixed(3)}deg) rotateY(${a.ry.toFixed(3)}deg)`;
  }
  rafT = encore ? requestAnimationFrame(tickT) : 0;
}
const etat = el => { if(!anim.has(el)) anim.set(el, {rx: 0, ry: 0, dedans: false, cible: {rx: 0, ry: 0}}); return anim.get(el); };

/* ---------- montage de l'accueil ---------- */
function monter(sec, opts = {}){
  base = opts.base || "";
  const titre = sec.querySelector(".titre-bic2");
  if(!titre) return;
  requestAnimationFrame(() => liquide.monter(titre));
  let partie = false;
  sec.addEventListener("pointermove", e => {
    if(calme.matches || partie) return;
    liquide.bouge(e);
    const t = e.target.closest(".titre-bic2");
    if(t){
      const r = t.getBoundingClientRect(), px = (e.clientX - r.left)/r.width - .5, py = (e.clientY - r.top)/r.height - .5;
      const a = etat(t); a.dedans = true; a.cible = {rx: -py*14, ry: px*18}; if(!rafT) rafT = requestAnimationFrame(tickT);
      if(!liquide.actif(t)) onde.survol(t, e);
    }
  });
  sec.addEventListener("pointerout", e => {
    const t = e.target.closest(".titre-bic2");
    if(t && !t.contains(e.relatedTarget) && anim.has(t)){ const a = anim.get(t); a.dedans = false; a.cible = {rx: 0, ry: 0}; if(!rafT) rafT = requestAnimationFrame(tickT); onde.sortie(); }
  });
  sec.addEventListener("pointerleave", () => liquide.quitte());
  addEventListener("resize", () => liquide.replacer());
  titre.addEventListener("click", e => {
    if(partie) return; partie = true;
    son();
    if(calme.matches){ sec.remove(); opts.versHub && opts.versHub(); return; }     // moins de mouvement : passage direct, sans voile
    const liq = liquide.clic(titre, e); if(!liq) onde.clic(titre, e);
    setTimeout(() => {
      /* le hub est rendu dessous ; l'accueil part en voile par-dessus (titre qui monte, grossit, se floute) */
      sec.style.transform = "";
      sec.classList.add("voile", "sortie");
      opts.versHub && opts.versHub();
      setTimeout(() => sec.remove(), 1000);
    }, liq ? 720 : 380);
  });
}

window.NEXT_ACCUEIL = {monter, son};
})();

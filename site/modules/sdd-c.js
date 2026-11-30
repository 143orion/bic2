/* =====================================================================
   Extension du module « SDD C » (structures de données en C)
   Chargée par module.html (liste.json : ext:true) → window.EXT_MODULE
   - labos : « Maillons » (opérations du cours pas à pas : code surligné +
             pointeurs qui bougent, D.A. « Tableau d'enquête ») et « Pile & File »
   Aucune XP ici (labos du cours).
   ===================================================================== */
(function(){
"use strict";
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- styles (une seule fois), couleurs du module via --m-* ---------- */
function styles(){
  if(document.getElementById("sdd-styles")) return;
  const st = document.createElement("style"); st.id = "sdd-styles";
  st.textContent = `
.sddl{display:grid;gap:10px;margin:8px 0;font-family:var(--m-font)}
.sddl .row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.sddl select,.sddl input[type=number]{font:16px var(--m-font);color:var(--m-fg);background:color-mix(in srgb,var(--m-fg) 8%,transparent);border:1px solid color-mix(in srgb,var(--m-fg) 28%,transparent);border-radius:8px;height:40px;padding:0 10px}
.sddl input[type=number]{width:76px}.sddl select option{background:var(--m-bg)}
.sddl .b{all:unset;cursor:pointer;min-height:40px;padding:0 14px;display:inline-flex;align-items:center;border-radius:999px;border:1px solid color-mix(in srgb,var(--m-fg) 30%,transparent);font:13px var(--m-font);color:var(--m-fg)}
.sddl .b:hover{border-color:var(--m-ac)}.sddl .b:focus-visible{outline:2px solid var(--m-ac);outline-offset:2px}
.sddl .b.plein{background:var(--m-ac);border-color:var(--m-ac);color:var(--m-on-ac);font-weight:700}
.sddl .b[disabled]{opacity:.35;pointer-events:none}
.sddl label.tg{display:inline-flex;gap:6px;align-items:center;font-size:13px;cursor:pointer}
.sddl .grille{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1.1fr);gap:12px}
.sddl .scene{border-radius:10px;background:color-mix(in srgb,var(--m-fg) 4%,transparent);border:1px dashed color-mix(in srgb,var(--m-fg) 18%,transparent);overflow-x:auto;min-height:260px;cursor:grab}
.sddl .scene.tire{cursor:grabbing;user-select:none}
.sddl .scene svg{display:block;height:270px}
.sddl .code{margin:0;border-radius:10px;padding:12px 0;background:#0d0f13;color:#d4d4d4;font:12.5px/1.65 var(--m-font);overflow-x:auto}
.sddl .code div{padding:0 14px;white-space:pre;border-left:3px solid transparent}
.sddl .code div.on{background:color-mix(in srgb,var(--m-ac) 22%,transparent);border-left-color:var(--m-ac)}
.sddl .code .k{color:#569cd6}.sddl .code .t{color:#4ec9b0}.sddl .code .c{color:#6a9955}
.sddl .narr{padding:10px 12px;border-radius:8px;background:color-mix(in srgb,var(--m-ac) 12%,transparent);font-size:14px;min-height:44px}
.sddl .narr b{color:var(--m-ac)}.sddl .warn{color:#ff6b6b}
.sddl .etat{font-size:12px;color:color-mix(in srgb,var(--m-fg) 60%,transparent)}
.sddl svg .fiche{fill:var(--m-fg);filter:drop-shadow(0 4px 5px rgba(0,0,0,.45))}
.sddl svg .val{fill:var(--m-bg);font:600 19px var(--m-font)}
.sddl svg .pin,.sddl svg .ac{fill:var(--m-ac)}
.sddl svg .fil{fill:none;stroke:var(--m-ac);stroke-width:2.5}
.sddl svg .mut{fill:color-mix(in srgb,var(--m-fg) 50%,transparent);font:13px var(--m-font)}
.sddl svg .tag{font:700 13px var(--m-font)}
.sddl svg .tag.h{fill:var(--m-ac)}.sddl svg .tag.p{fill:var(--m-fg)}
.sddl svg .fleche{stroke:var(--m-fg);stroke-width:1.5}
.sddl svg .bad{stroke:#ff6b6b}
.sddl .pf{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:14px}
.sddl .pile{display:flex;flex-direction:column-reverse;gap:6px;min-height:220px;padding:10px;border:2px solid color-mix(in srgb,var(--m-fg) 30%,transparent);border-top:0;border-radius:0 0 10px 10px;width:150px;margin:8px auto 0}
.sddl .case{position:relative;padding:8px;text-align:center;border-radius:6px;background:color-mix(in srgb,var(--m-fg) 10%,transparent);font-weight:700;animation:sdd-in .25s ease}
.sddl .case.top{background:var(--m-ac);color:var(--m-on-ac)}
.sddl .case .tag{position:absolute;left:calc(100% + 8px);top:50%;transform:translateY(-50%);font-size:11px;color:var(--m-ac);white-space:nowrap;font-weight:400}
.sddl .file{display:flex;gap:6px;align-items:center;min-height:70px;padding:34px 10px 10px;overflow-x:auto;border:2px solid color-mix(in srgb,var(--m-fg) 30%,transparent);border-left:0;border-right:0;margin-top:8px}
.sddl .file .case{min-width:54px;flex:none}.sddl .file .case .tag{left:0;top:auto;bottom:calc(100% + 6px);transform:none}
.sddl .file .case.queue{background:color-mix(in srgb,var(--m-ac) 45%,transparent)}
.sddl .vide{color:color-mix(in srgb,var(--m-fg) 55%,transparent);font-size:12px;margin:auto}
@keyframes sdd-in{from{opacity:0;transform:scale(.85)}}
@media(max-width:860px){.sddl .grille,.sddl .pf{grid-template-columns:minmax(0,1fr)}}
@media(prefers-reduced-motion:reduce){.sddl *{animation:none!important}}`;
  document.head.appendChild(st);
}

/* ---------- les opérations du cours, ligne par ligne ---------- */
const CODES = {
  display_list:["void display_list(List* list) {","    if (list->head == NULL) { printf(\"Liste vide\\n\"); return; }","    Node* current = list->head;","    while (current != NULL) {","        printf(\"%d -> \", current->value);","        current = current->next;","    }","    printf(\"NULL\\n\");","}"],
  add_at_head:["void add_at_head(List* list, int value) {","    Node* new_node = create_node(value);","    new_node->next = list->head;","    list->head = new_node;","}"],
  add_at_tail:["void add_at_tail(List* list, int value) {","    Node* new_node = create_node(value);","    if (list->head == NULL) {","        list->head = new_node; return;","    }","    Node* current = list->head;","    while (current->next != NULL)","        current = current->next;","    current->next = new_node;","}"],
  insert_after:["void insert_after(List* list, int target, int value) {","    Node* current = list->head;","    while (current != NULL && current->value != target)","        current = current->next;","    if (current == NULL) return;   // non trouvée","    Node* new_node = create_node(value);","    new_node->next = current->next;","    current->next = new_node;","}"],
  push_back:["int list_push_back(List *list, int value) {","    Node *node = create_node(value);","    if (list->tail == NULL)","        list->head = node;","    else","        list->tail->next = node;","    list->tail = node;","    list->size++;","    return 1;","}"],
  remove_head:["void remove_head(List* list) {","    if (list->head == NULL) return;","    Node* to_delete = list->head;","    list->head = list->head->next;","    free(to_delete);","}"],
  remove_tail:["void remove_tail(List* list) {","    if (list->head == NULL) return;","    if (list->head->next == NULL) {","        free(list->head); list->head = NULL; return;","    }","    Node* current = list->head;","    while (current->next->next != NULL)","        current = current->next;","    free(current->next);","    current->next = NULL;","}"],
  remove_value:["void remove_value(List* list, int value) {","    if (list->head == NULL) return;","    if (list->head->value == value) { remove_head(list); return; }","    Node* previous = list->head;","    Node* current = list->head->next;","    while (current != NULL && current->value != value) {","        previous = current; current = current->next;","    }","    if (current == NULL) return;   // non trouvée","    previous->next = current->next;","    free(current);","}"]
};
const ARGS = {display_list:0, add_at_head:1, add_at_tail:1, push_back:1, insert_after:2, remove_head:0, remove_tail:0, remove_value:1};
const colorer = l => esc(l).replace(/(\/\/.*)$/, '<span class="c">$1</span>').replace(/\b(void|int|if|else|while|return)\b/g, '<span class="k">$1</span>').replace(/\b(Node|List|NULL)\b/g, '<span class="t">$1</span>');

function maillons(el, cfg){
  styles();
  el.innerHTML = `<div class="sddl" tabindex="0" aria-label="Labo maillons : flèches gauche et droite pour avancer">
    <div class="row">
      <select class="op" aria-label="Opération"></select>
      <input type="number" class="v1" value="4" aria-label="Valeur">
      <input type="number" class="v2" value="3" aria-label="Valeur cible" title="Valeur cible">
      ${cfg.ops.includes("push_back") || cfg.tail ? `<label class="tg"><input type="checkbox" class="tl"${cfg.tail ? " checked" : ""}> avec <code>tail</code> + <code>size</code></label>` : ""}
      <button class="b plein go">Lancer</button>
      <button class="b prev" aria-label="Étape précédente">◀</button>
      <button class="b next" aria-label="Étape suivante">▶</button>
      <button class="b play">Lecture</button>
      <button class="b reset">Réinitialiser</button>
    </div>
    <div class="grille"><div><div class="scene"></div><div class="etat"></div></div><pre class="code"></pre></div>
    <div class="narr"></div>
  </div>`;
  const $ = s => el.querySelector(s), tl = () => !!(el.querySelector(".tl") && el.querySelector(".tl").checked);
  $(".op").innerHTML = cfg.ops.map(o => `<option value="${o}">${o}</option>`).join("");
  let S, steps = [], k = 0, uid = 0, timer = null, opCourante = null;
  const nouveau = v => { const id = ++uid; S.n[id] = {v, next:null, freed:false}; return id; };
  const snap = (line, msg) => JSON.parse(JSON.stringify({n:S.n, head:S.head, tail:S.tail, size:S.size, p:S.p, line, msg}));
  function init(){
    uid = 0; S = {n:{}, head:null, tail:null, size:0, p:{}}; let prev = null;
    (cfg.depart || [1, 3, 5]).forEach(v => { const id = nouveau(v); if(prev) S.n[prev].next = id; else S.head = id; prev = id; S.tail = id; S.size++; });
    steps = [snap(-1, "Liste de départ : <b>" + (cfg.depart || [1, 3, 5]).join(" → ") + " → NULL</b>. Choisis une opération, puis avance pas à pas.")]; k = 0; opCourante = null;
  }
  function lancer(){
    const op = $(".op").value, v = +$(".v1").value, t = +$(".v2").value; opCourante = op;
    S = JSON.parse(JSON.stringify(steps[k])); S.p = {};
    const st = [snap(0, `Appel de <b>${op}</b>.`)], ps = (l, m) => st.push(snap(l, m)), N = id => S.n[id], free = id => { N(id).freed = true; };
    if(op === "display_list"){
      if(S.head === null) ps(1, "head vaut NULL : <b>Liste vide</b>.");
      else { let c = S.head; S.p.current = c; ps(2, "current part de la tête (on ne touche pas à head)."); const vus = [];
        while(c !== null){ ps(3, "current n'est pas NULL : on continue."); vus.push(N(c).v); ps(4, `On affiche <b>${N(c).v}</b> → ${vus.join(" -> ")} -> …`); c = N(c).next; S.p.current = c; ps(5, "current = current->next"); }
        ps(3, "current vaut NULL : on a dépassé le dernier maillon."); ps(7, `Affichage complet : <b>Liste : ${vus.join(" -> ")} -> NULL</b>.`); } }
    if(op === "add_at_head"){ const nn = nouveau(v); S.p.new_node = nn; ps(1, `<b>create_node</b> réserve un maillon (${v}) ; son next vaut NULL.`);
      N(nn).next = S.head; ps(2, "Le nouveau pointe vers l'ancienne tête : <b>on accroche avant de déplacer head</b>.");
      S.head = nn; ps(3, "head pointe sur le nouveau maillon. Aucun parcours : <b>O(1)</b>."); }
    if(op === "add_at_tail"){ const nn = nouveau(v); S.p.new_node = nn; ps(1, `Nouveau maillon ${v}, next = NULL.`);
      if(S.head === null){ ps(2, "La liste est vide…"); S.head = nn; ps(3, "…le nouveau maillon devient la tête."); }
      else { ps(2, "Liste non vide : il faut trouver le dernier maillon."); let c = S.head; S.p.current = c; ps(5, "current part de la tête.");
        while(N(c).next !== null){ ps(6, "current->next n'est pas NULL : on avance."); c = N(c).next; S.p.current = c; ps(7, "current = current->next"); }
        ps(6, "current->next vaut NULL : current est le dernier."); N(c).next = nn; ps(8, "On accroche derrière. Parcours complet : <b>O(n)</b>."); } }
    if(op === "push_back"){ const nn = nouveau(v); S.p.node = nn; ps(1, `Nouveau maillon ${v}.`);
      if(S.tail === null){ ps(2, "tail vaut NULL : liste vide."); S.head = nn; ps(3, "Le maillon devient head…"); }
      else { ps(2, "tail existe : pas besoin de parcourir."); N(S.tail).next = nn; ps(5, "On accroche derrière tail."); }
      S.tail = nn; ps(6, "…et devient le nouveau tail."); S.size++; ps(7, "size++ : <b>O(1)</b> quelle que soit la taille."); }
    if(op === "insert_after"){ let c = S.head; S.p.current = c; ps(1, "current part de la tête.");
      while(c !== null && N(c).v !== t){ ps(2, `${N(c).v} ≠ ${t} : on continue.`); c = N(c).next; S.p.current = c; ps(3, "current = current->next"); }
      if(c === null){ ps(4, `<span class="warn">${t} n'est pas dans la liste</span> : on s'arrête sans rien changer.`); }
      else { ps(2, `Trouvé : current contient ${t}.`); const nn = nouveau(v); S.p.new_node = nn; ps(5, `Nouveau maillon ${v}.`);
        N(nn).next = N(c).next; ps(6, "D'abord, le nouveau pointe vers le suivant de current…");
        N(c).next = nn; ps(7, "…puis current pointe vers le nouveau. <b>Dans l'autre ordre, on perdrait la suite.</b>"); } }
    if(op === "remove_head"){ if(S.head === null) ps(1, "Liste vide : rien à supprimer.");
      else { const d = S.head; S.p.to_delete = d; ps(2, "On garde l'adresse de la tête dans to_delete."); S.head = N(d).next; ps(3, "head avance d'un maillon.");
        free(d); delete S.p.to_delete; ps(4, "<b>free</b> : le maillon est rendu. Sans to_delete, on n'aurait plus son adresse."); } }
    if(op === "remove_tail"){ if(S.head === null) ps(1, "Liste vide.");
      else if(N(S.head).next === null){ ps(2, "Un seul maillon…"); free(S.head); S.head = null; ps(3, "…on le libère et head repasse à NULL."); }
      else { let c = S.head; S.p.current = c; ps(5, "Il faut l'<b>avant-dernier</b> : current part de la tête.");
        while(N(N(c).next).next !== null){ ps(6, "current->next->next n'est pas NULL : on avance."); c = N(c).next; S.p.current = c; ps(7, "current = current->next"); }
        ps(6, "current->next est le dernier."); free(N(c).next); ps(8, '<span class="warn">Le dernier est libéré, mais current->next pointe encore dessus</span> (pointeur pendant).');
        N(c).next = null; ps(9, "current->next = NULL : la chaîne est propre. <b>O(n)</b>."); } }
    if(op === "remove_value"){ if(S.head === null) ps(1, "Liste vide.");
      else if(N(S.head).v === v){ ps(2, `${v} est en tête : on délègue à remove_head.`); const d = S.head; S.head = N(d).next; free(d); ps(2, "Tête retirée et libérée."); }
      else { let pr = S.head, c = N(pr).next; S.p.previous = pr; ps(3, "previous = tête…"); S.p.current = c; ps(4, "…current = le suivant.");
        while(c !== null && N(c).v !== v){ ps(5, `${N(c).v} ≠ ${v} : les deux pointeurs avancent ensemble.`); pr = c; c = N(c).next; S.p.previous = pr; S.p.current = c; ps(6, "previous = current ; current = current->next"); }
        if(c === null) ps(8, `<span class="warn">${v} introuvable</span>.`);
        else { ps(5, `Trouvé : current contient ${v}.`); N(pr).next = N(c).next; ps(9, "previous->next <b>saute par-dessus</b> current : il n'est plus dans la chaîne."); free(c); ps(10, "On libère current."); } } }
    ps(-1, st[st.length - 1].msg + " <b>Fin.</b>");
    steps = st; k = 0; rendre();
  }
  function ordre(s){ const o = [], vu = new Set(); let c = s.head; while(c !== null && !vu.has(c)){ o.push(c); vu.add(c); c = s.n[c].next; } return o; }
  function rendre(){
    const s = steps[k], o = ordre(s), sx = 150, x0 = 70, y = 115, yb = 220, pos = {};
    o.forEach((id, i) => pos[id] = [x0 + i*sx, y]);
    const refs = new Set([...Object.values(s.p), ...Object.values(s.n).filter(m => !m.freed).map(m => m.next)]);
    const libres = Object.keys(s.n).map(Number).filter(id => !(id in pos) && (!s.n[id].freed || refs.has(id)));
    libres.forEach((id, j) => { const t = s.n[id].next; pos[id] = [t in pos ? pos[t][0] - sx/2 : x0 + (o.length + j)*sx, yb]; });
    const W = Math.max(620, x0 + (o.length + libres.length)*sx + 60), dernier = o.length ? o[o.length - 1] : null;
    let g = `<defs><marker id="sdd-fl" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="ac"/></marker><marker id="sdd-fb" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#ff6b6b"/></marker></defs>`;
    Object.entries(pos).forEach(([id, [x, yy]]) => { const m = s.n[id]; if(m.freed && !libres.includes(+id) && !(id in pos)) return;
      const bad = m.next !== null && s.n[m.next].freed;
      if(m.next !== null && pos[m.next]){ const [tx, ty0] = pos[m.next], dif = ty0 !== yy, x1 = x + 34, x2 = dif ? tx + (tx > x ? -8 : 8) : tx - 34, ty = dif ? ty0 + (ty0 > yy ? -26 : 26) : ty0;
        g += `<path d="M${x1} ${yy}Q${(x1 + x2)/2} ${Math.max(yy, ty) + 28} ${x2} ${ty}" class="fil${bad ? " bad" : ""}" marker-end="url(#${bad ? "sdd-fb" : "sdd-fl"})"/>`; }
      else if(m.next === null && !m.freed && (+id === dernier || libres.includes(+id))) g += `<text x="${x + (+id === dernier ? 78 : 60)}" y="${yy + 5}" class="mut">NULL</text>`; });
    Object.entries(pos).forEach(([id, [x, yy]]) => { const m = s.n[id], fr = m.freed, r = ((+id*37) % 7) - 3;
      g += `<g opacity="${fr ? .35 : 1}" transform="rotate(${r} ${x} ${yy})"><rect x="${x - 34}" y="${yy - 24}" width="68" height="48" rx="3" class="fiche"${fr ? ' stroke="#ff6b6b" stroke-width="2"' : ""}/><circle cx="${x}" cy="${yy - 24}" r="5" class="pin"/><text x="${x}" y="${yy + 7}" text-anchor="middle" class="val">${esc(m.v)}</text>${fr ? `<line x1="${x - 30}" y1="${yy - 20}" x2="${x + 30}" y2="${yy + 20}" stroke="#ff6b6b" stroke-width="2"/>` : ""}</g>`; });
    const tags = {}, add = (id, nom, cls) => { if(id === null || id === undefined || !pos[id]) return; (tags[id] = tags[id] || []).push([nom, cls]); };
    add(s.head, "head", "h"); if(tl()) add(s.tail, "tail", "h"); Object.entries(s.p).forEach(([nm, id]) => add(id, nm, "p"));
    Object.entries(tags).forEach(([id, l]) => { const [x, yy] = pos[id]; l.forEach(([nm, cls], j) => { g += `<text x="${x}" y="${yy - 50 - j*20}" text-anchor="middle" class="tag ${cls}">${nm}</text>`; });
      g += `<line x1="${x}" y1="${yy - 46}" x2="${x}" y2="${yy - 31}" class="fleche" marker-end="url(#sdd-fl)"/>`; });
    if(s.head === null) g += `<text x="${x0 - 40}" y="${y + 5}" class="mut">head → NULL (liste vide)</text>`;
    Object.entries(s.p).forEach(([nm, id]) => { if(id === null) g += `<text x="${x0 - 40}" y="${yb + 40}" class="mut">${nm} → NULL</text>`; });
    $(".scene").innerHTML = `<svg viewBox="0 0 ${W} 270" width="${W}" role="img" aria-label="Schéma de la liste chaînée">${g}</svg>`;
    $(".code").innerHTML = (opCourante ? CODES[opCourante] : ["// choisis une opération"]).map((l, i) => `<div class="${i === s.line ? "on" : ""}">${colorer(l)}</div>`).join("");
    $(".narr").innerHTML = s.msg;
    const tlm = s.tail !== null && s.n[s.tail], incoh = tl() && (s.head === null ? s.tail !== null : (!tlm || tlm.freed || tlm.next !== null));
    $(".etat").innerHTML = `étape ${k + 1} / ${steps.length}` + (tl() ? ` · size = ${s.size}` + (incoh ? ' · <span class="warn">tail n\'est plus le dernier maillon : ces fonctions du cours ne le mettent pas à jour (cf. 5.2)</span>' : "") : "");
    $(".prev").disabled = k === 0; $(".next").disabled = k >= steps.length - 1;
  }
  const majArgs = () => { const n = ARGS[$(".op").value]; $(".v1").style.display = n >= 1 ? "" : "none"; $(".v2").style.display = n === 2 ? "" : "none";
    [...$(".op").options].forEach(o => o.disabled = o.value === "push_back" && !tl()); if($(".op").selectedOptions[0] && $(".op").selectedOptions[0].disabled) $(".op").value = cfg.ops.find(x => x !== "push_back"); };
  const stop = () => { clearInterval(timer); timer = null; $(".play").textContent = "Lecture"; };
  $(".op").onchange = majArgs;
  if(el.querySelector(".tl")) el.querySelector(".tl").onchange = () => { majArgs(); rendre(); };
  $(".go").onclick = () => { stop(); k = steps.length - 1; lancer(); };
  $(".next").onclick = () => { stop(); if(k < steps.length - 1){ k++; rendre(); } };
  $(".prev").onclick = () => { stop(); if(k > 0){ k--; rendre(); } };
  $(".play").onclick = () => { if(timer){ stop(); return; } if(k >= steps.length - 1) k = 0; $(".play").textContent = "Pause"; rendre();
    timer = setInterval(() => { if(!el.isConnected){ stop(); return; } if(k >= steps.length - 1){ stop(); return; } k++; rendre(); }, 1100); };
  $(".reset").onclick = () => { stop(); init(); rendre(); };
  el.querySelector(".sddl").addEventListener("keydown", e => { if(e.target.matches("input,select")) return; if(e.key === "ArrowRight"){ e.preventDefault(); $(".next").click(); } if(e.key === "ArrowLeft"){ e.preventDefault(); $(".prev").click(); } });
  /* faire défiler le schéma en le glissant (souris) */
  { const sc = $(".scene"); let px = null, sl = 0;
    sc.addEventListener("pointerdown", e => { if(e.pointerType !== "mouse") return; px = e.clientX; sl = sc.scrollLeft; sc.classList.add("tire"); });
    sc.addEventListener("pointermove", e => { if(px !== null) sc.scrollLeft = sl - (e.clientX - px); });
    const fin = () => { px = null; sc.classList.remove("tire"); }; sc.addEventListener("pointerup", fin); sc.addEventListener("pointerleave", fin); }
  if(cfg.op0) $(".op").value = cfg.op0;
  init(); majArgs(); rendre();
}

function pileFile(el){
  styles();
  el.innerHTML = `<div class="sddl"><div class="pf">
    <div><div class="row"><button class="b plein push">stack_push</button><button class="b pop">stack_pop</button></div><div class="pile"></div><div class="etat pm" aria-live="polite"></div></div>
    <div><div class="row"><button class="b plein enq">queue_enqueue</button><button class="b deq">queue_dequeue</button></div><div class="file"></div><div class="etat fm" aria-live="polite"></div></div>
  </div></div>`;
  const $ = s => el.querySelector(s); let P = [7, 2], F = [4, 9, 1], cpt = 10;
  const pile = () => { $(".pile").innerHTML = P.length ? P.map((v, i) => `<div class="case ${i === P.length - 1 ? "top" : ""}">${v}${i === P.length - 1 ? '<span class="tag">← top</span>' : ""}</div>`).join("") : '<span class="vide">pile vide</span>'; };
  const file = () => { $(".file").innerHTML = F.length ? F.map((v, i) => `<div class="case ${i === 0 ? "top" : i === F.length - 1 ? "queue" : ""}">${v}${i === 0 ? '<span class="tag">head (sortie)</span>' : i === F.length - 1 ? '<span class="tag">tail (entrée)</span>' : ""}</div>`).join("") : '<span class="vide">file vide</span>'; };
  $(".push").onclick = () => { const v = cpt++ % 50; P.push(v); $(".pm").textContent = `stack_push(${v}) : posé au sommet.`; pile(); };
  $(".pop").onclick = () => { $(".pm").textContent = P.length ? `stack_pop() renvoie ${P.pop()} : le dernier arrivé.` : "Pile vide : stack_pop est interdit (teste avant !)."; pile(); };
  $(".enq").onclick = () => { const v = cpt++ % 50; F.push(v); $(".fm").textContent = `queue_enqueue(${v}) : ajouté derrière tail.`; file(); };
  $(".deq").onclick = () => { $(".fm").textContent = F.length ? `queue_dequeue() renvoie ${F.shift()} : le plus ancien.` : "File vide : queue_dequeue est interdit."; file(); };
  pile(); file();
}

const labos = {
  "maillons": el => maillons(el, {ops: ["display_list", "add_at_head", "add_at_tail", "insert_after", "remove_head", "remove_tail", "remove_value"]}),
  "maillons-vue": el => maillons(el, {ops: ["display_list", "add_at_head", "remove_head"]}),
  "maillons-parcours": el => maillons(el, {ops: ["display_list"], depart: [4, 7, 2, 9]}),
  "maillons-insertion": el => maillons(el, {ops: ["add_at_head", "add_at_tail", "insert_after"]}),
  "maillons-suppression": el => maillons(el, {ops: ["remove_head", "remove_tail", "remove_value"], depart: [5, 10, 15, 20]}),
  "maillons-tail": el => maillons(el, {ops: ["push_back", "add_at_tail", "remove_tail", "remove_value"], tail: true, op0: "push_back"}),
  "pile-file": el => pileFile(el)
};

window.EXT_MODULE = {schemas: {}, generateurs: {}, labos};
})();

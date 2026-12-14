/* Petits constructeurs pour les specs de réécriture du module PHP (format v2, FORMAT-V2.md). */
export const code = s => "```php\n" + s.replace(/^\n|\n$/g, "") + "\n```";
export const C = (bon, ...pieges) => ({type: "choix", bon, pieges: pieges.map(t => ({t}))});
export const CM = (bons, ...pieges) => ({type: "choix", multi: true, bon: bons, pieges: pieges.map(t => ({t}))});
export const T = (...accepte) => ({type: "texte", accepte});

/* question à une étape */
export const Q = (id, notion, niveau, question, rep, corrige, extra = {}) =>
  Object.assign({id, notion, niveau, origine: "cours", forme: "question", duree: 0.5}, extra,
    {etapes: [{notions: [notion], question, rep, corrige}]});

/* « Qu'affiche ce code ? » : la bonne réponse [[R]] est calculée en exécutant le code (verif: "sortie") ;
   rep = "texte" (réponse tapée) ou une liste de pièges (choix, bonne réponse `[[R]]`) */
export const LIT = (id, notion, niveau, src, corrige, pieges = null, extra = {}) =>
  Q(id, notion, niveau, "Qu'affiche ce code ?\n" + code(src), pieges ? C("`[[R]]`", ...pieges) : T("[[R]]"), corrige,
    Object.assign({verif: "sortie", calcul: {R: "@question"}}, extra));

/* exo de code au format du prof : `final` = programme complet ; étapes testables (depuis: final) ou de réflexion */
export const EXO = o => {
  const it = {id: o.id, notion: o.notion, niveau: o.niveau, origine: o.origine || "cours", forme: "exo", titre: o.titre,
    enonce: o.enonce, duree: o.duree || 8};
  if(o.source) it.source = o.source;
  if(o.guidage) it.guidage = o.guidage;
  if(o.raisonnement) it.raisonnement = o.raisonnement;
  if(o.exemple != null) it.final = {question: "Écris le programme complet.", rep: Object.assign({type: "php"}, o.vars ? {vars: o.vars} : {},
    {tests: o.tests, exemple: String(o.exemple).replace(/^\n/, "")}, o.depart != null ? {depart: o.depart} : {},
    o.exige ? {exige: o.exige} : {}, o.interdit ? {interdit: o.interdit} : {}, o.get ? {} : {})};
  it.etapes = o.etapes.map(e => {
    const x = {plan: e.plan};
    if(e.notions) x.notions = e.notions; else x.notions = [o.notion];
    if(e.consigne) x.consigne = e.consigne;
    x.question = e.question || "Teste cette étape.";
    x.rep = e.rep || {type: "php", depuis: "final", tests: e.tests};
    if(e.guide) x.guide = true; else x.poids = e.poids || 2;
    if(e.indices) x.indices = e.indices;
    x.corrige = e.corrige;
    if(e.suite) x.suite = e.suite;
    if(e.erreurs) x.erreurs = e.erreurs;
    return x;
  });
  return it;
};
/* test : v = entrées ; sortie explicite (exemple du prof) ou "@auto" (sortie de l'exemple) */
export const t = (v, sortie = "@auto", o = {}) => Object.assign({v, sortie}, o);

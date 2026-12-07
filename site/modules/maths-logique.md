# Module « Maths logique » (id `maths-logique`)

Cours ESILV de mathématiques (S. Fathi) : chapitre 1 *Langage logique, langage ensembliste, applications*, chapitre 2 *Algèbre de Boole* ; TD Langage ensembliste, TD Applications, TD 1 et TD 2 d'algèbre de Boole. Pas d'annale : le Mock compose ses sujets depuis les exos de TD. Créé le 06/12/2026.

## Chapitres (`banques/maths-logique/`)
| ordre | id | titre | sources |
|---|---|---|---|
| 1 | `ml-1-langages` | Langage logique, ensembliste, applications | Cours ch. 1 · TD ensembles ex. 1 à 4 · TD Applications ex. 1 à 4 |
| 2 | `ml-2-boole` | Algèbre de Boole | Cours ch. 2 · TD 1 ex. 1 à 3 · TD 2 ex. 1 à 3 |

30 notions (1.1-1.22 · 2.1-2.8), 141 items (61 QCM, 3 QCM multi, 38 saisies, 8 trous, 31 exos).
- Ch. 1 : logique (1.1-1.7 : proposition, ET/OU, XOR, ⇒, ⇔, De Morgan et contraposée, quantificateurs), ensembles (1.8-1.14 : cardinal, P(E), inclusion, ∩ ∪ complémentaire, différence et Δ, produit cartésien, propriétés), applications (1.15-1.22 : définition, surjection, injection, bijection et réciproque ; composée : calcul, existence, décomposition, réciproque d'une composée).
- Ch. 2 : axiomes, priorités, propriétés, simplification par le calcul, Karnaugh (représenter, simplifier), traduction d'un énoncé, nand.

Ids des items : `ml<chapitre>-0xx` (questions courtes), `ml<chapitre>-1xx` (exos de TD). Checks : id par défaut `<chapitre>-ctl-<n° de notion>`. Ne jamais réutiliser un id.

## D.A. retenue : « A · Framboise » (06/12/2026)
- Aubergine profond, accent framboise (le « 1 » qui s'allume dans une table), police étroite d'afficheur.
- `theme` : `bg #1a1625` · `fg #ECE6F5` · `ac #FF5C8A` · `onAc #22050f` (texte sombre sur l'accent) · police Share Tech Mono · icône `¬`.
- Contrastes : texte 14,5:1 · accent 6,0:1 · texte sur accent 6,5:1.
- Prototype : artefact « Proto – Maths logique » (directions A Framboise / B Surligneur / C Glacier ; saisie booléenne, Karnaugh cliquable, table de vérité, labo Karnaugh).

## Moteur booléen `site/bool.js` (partagé, `window.BOOL`) et modes de vérification ajoutés au lecteur
- **`bool`** : `{mode:"bool", attendu, simplifie?, elementaire?, logique?, vars?, exemple?, essais?, refus?}`. Saisie au clavier avec barre de symboles et aperçu LaTeX. Écriture acceptée : variables d'une lettre, `0` `1` ; ET = juxtaposition, `.`, `*`, `∧` ; OU = `+`, `∨` ; NON = `a'`, `!a`, `¬a`, `~a`, `(…)'`, barre combinante (ā) ; `=>` `<=>` `xor` (chapitre 1 ; boutons ⇒ ⇔ ⊕ affichés si l'attendu en contient ou si `logique: true`). Juste = **même table de vérité** ; message avec un contre-exemple sinon.
  - `simplifie: true` : refusée si la réponse a plus de lettres que l'attendu (« équivalente, mais pas assez simplifiée »). L'attendu est toujours la **somme de produits minimale** (le vérificateur le contrôle) : une forme factorisée plus courte, comme $c(a + b)$, reste acceptée.
  - `elementaire: true` : seulement ET, OU et des barres sur une seule lettre (pas de barre longue, pas de ⇒). Posé sur toutes les réponses « simplifiées » et sur les négations (De Morgan), pour refuser l'énoncé recopié.
  - `kmap: "abc"` (2 à 4 lettres) : la correction ajoute le tableau de Karnaugh de l'attendu avec ses boucles minimales. Posé sur les réponses simplifiées issues d'un Karnaugh.
- **`karnaugh`** : `{mode:"karnaugh", vars:[2 à 4 lettres], attendu}`. Grille cliquable 0 ↔ 1 dans l'ordre du cours (colonnes $bc, b\bar{c}, \bar{b}\bar{c}, \bar{b}c$ ; 4 variables : lignes $ab, a\bar{b}, \bar{a}\bar{b}, \bar{a}b$). Cases fausses entourées après validation ; la correction affiche la grille juste (dessinée en SVG).
- **`table`** : `{mode:"table", vars:["P","Q"], cols:[{tex, e}]}`. Table de vérité à compléter (clic : ? → 1 → 0), lignes de 1…1 à 0…0 comme au cours.
- **`ensemble`** : `{mode:"ensemble", attendu:"{1, 3, 5}"}`. Ensemble écrit en extension, ordre et doublons ignorés, couples `(0,2)` acceptés, `∅` pour le vide ; message « il manque n éléments / n en trop ».
- Réponse enregistrée (journal, correction) : texte lisible (`a → 1110 · ā → 1100` pour Karnaugh, `1 0 · 1 1 · …` pour une table).
- `tools/variantes/verifier.mjs` contrôle ces modes (attendu lisible, `essais` acceptés, `refus` refusés, attendu minimal).

## Extension `modules/maths-logique.js` (`ext: true`)
- **schemas** : `venn` (univers $E$, ensembles $A$, $B$, $C$ ; `vals.pts` = points nommés, par défaut ceux du TD ensembles ex. 4 ; `vals.deux` = seulement $A$ et $B$) ; `kmap` (tableau de Karnaugh dessiné par `BOOL.schemaKarnaugh` : `vars` 2 à 4 lettres ; `e` (expression), `cases` (bits dans l'ordre du tableau) ou `vide` ; `boucles` = `"auto"` ou liste de termes (`["b","a!c"]`) ; `termes` = cases à colorer). États Follow-along : `surligne` `b1`, `b2`… met une boucle en avant, `t1`, `t2`… colore les cases d'un terme.
- **labos** : `karnaugh` (notion 2.6 : on coche des cases, le labo colore les boucles et donne la forme minimale ; 3 ou 4 variables ; exemples $E_1$ à $E_4$ du cours).
- Pas de `generateurs` : variantes écrites par les specs `tools/variantes/specs/ml-1.mjs` et `ml-2.mjs` (ensembles tirés au hasard, listes « de tête » ; réponses booléennes calculées par `bool.js`).

## Rédaction des corrections (revue du 06/12/2026)
- **QCM et checks** : la méthode appliquée aux valeurs de la question, puis une ligne par mauvais choix qui nomme l'erreur typique qu'il représente.
- **Saisies** : la démarche pas à pas, une vérification sur une valeur, puis le piège le plus fréquent.
- **Items à variantes** : correction calculée par la spec pour chaque jeu de valeurs (clé `[[EXPL]]`, specs `ml-1.mjs` / `ml-2.mjs`).
- **Étapes « Tableau de Karnaugh »** : placement de chaque terme, puis les deux lignes du tableau.
- **Follow-along** : autant d'écrans que la notion en demande selon sa difficulté (« À quoi ça sert », un exemple fil rouge déroulé, puis le piège).

## Rédaction des exos
- Exos de TD en Guidé : étapes intermédiaires `guideSeul` (tableau de Karnaugh, sous-calculs), réponse finale avec 2 indices. Classique / Mock : énoncé + réponse(s) finale(s).
- Questions « oui / non » (injective ? surjective ?) en `exact` (oui, o, vrai / non, n, faux).

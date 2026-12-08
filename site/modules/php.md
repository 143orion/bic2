# Module « PHP » (id `php`)

Cours ESILV de Florent Diedler (BIC, 2026-2027) : PHP 8 de base puis POO. Créé le 08/12/2026. Sources : `Partie 1 - Découverte du PHP (2026-2027).pdf` (49 slides), `Partie 2 - Découverte du PHP orienté objet.pdf` (96 slides). La Partie 3 (Symfony, Composer, Doctrine, MVC, EasyAdmin) n'est pas encore fournie : elle viendra en « nouvel ajout » (chapitres 13 et suivants).

Évaluations du cours (pour mémoire, les dates sont dans le hub) : QCM de la semaine (20 %, ~30 s par question), projet en équipe de 3-4 (50 %, soutenance déc./janv.), QCM du partiel début janvier (30 %). IA générative autorisée sauf aux examens. Choix d'Adam : layout standard (pas de QCM chronométré spécifique).

## Chapitres (`banques/php/`)
| ordre | id | titre | items | sources |
|---|---|---|---|---|
| 1 | `php-1-premiers-pas` | Premiers pas avec PHP 8 | 18 | P1 slides 11-25 |
| 2 | `php-2-variables` | Variables, constantes et chaînes | 30 | P1 slides 26-28 |
| 3 | `php-3-entrees-sorties` | Entrées et sorties | 20 | P1 slides 26, 29 |
| 4 | `php-4-conditions-boucles` | Conditions et boucles | 26 | P1 slides 30-32 |
| 5 | `php-5-fichiers` | Fichiers | 19 | P1 slides 33-34 |
| 6 | `php-6-tableaux` | Tableaux 1D et 2D | 26 | P1 slides 35-39 |
| 7 | `php-7-associatifs` | Tableaux associatifs | 18 | P1 slides 40-41 |
| 8 | `php-8-fonctions` | Fonctions et lambdas | 24 | P1 slides 26, 42-49 |
| 9 | `php-9-poo-concepts` | POO : concepts et diagramme de classes | 23 | P2 slides 36-55 |
| 10 | `php-10-classes-objets` | Classes et objets | 24 | P2 slides 56-82 |
| 11 | `php-11-heritage` | Héritage et polymorphisme | 20 | P2 slides 83-122 |
| 12 | `php-12-exceptions` | Exceptions | 16 | P2 slides 123-131 |

Total au 08/12/2026 : **12 chapitres, 65 notions, 264 items** (107 QCM, 16 QCM multi, 80 saisies, 25 trous, 36 exos), 535 variantes. Chaque notion a au moins un item ; chaque chapitre a au moins deux exos (sauf le ch. 9, conceptuel : un exo de modélisation). Ids : `php<ch>-0xx` (questions courtes), `php<ch>-1xx` (exos), checks `<chapitre>-ctl-<n°>`. Ne jamais réutiliser ni supprimer un id.

## Notions (ids figés)
1.1 langage serveur · 1.2 `<?php`, `;`, commentaires · 1.3 `echo` et `<br />` · 1.4 `php -S`, php.ini, doc · 2.1 variables et types · 2.2 constantes · 2.3 guillemets doubles / simples · 2.4 concaténation · 2.5 fonctions de chaînes · 2.6 opérateurs et conversions · 3.1 echo / print / printf · 3.2 var_dump / print_r · 3.3 `$_GET` / `$_POST` · 3.4 lire prudemment (`??`, `(int)`, `htmlspecialchars`) · 4.1 if / elseif · 4.2 `==` / `===` · 4.3 `&&` `||` `!` · 4.4 switch · 4.5 while / do-while · 4.6 for · 4.7 break / continue · 5.1 fopen et modes · 5.2 lire · 5.3 écrire · 5.4 chercher dans un fichier · 6.1 créer, ajouter · 6.2 for / foreach · 6.3 explode / implode · 6.4 unset et fonctions utiles · 6.5 algorithmes à la main · 6.6 2D · 7.1 clé => valeur · 7.2 ajouter / tester / supprimer · 7.3 foreach clé => valeur · 7.4 listes d'enregistrements · 8.1 définir / appeler · 8.2 return · 8.3 portée, par valeur / référence · 8.4 typage, strict_types · 8.5 lambdas, callbacks · 8.6 closures `use` · 9.1 classe / objet / instance · 9.2 attributs, méthodes, encapsulation · 9.3 diagramme et visibilité · 9.4 cardinalités · 9.5 agrégation / composition · 9.6 héritage · 9.7 modéliser un énoncé · 10.1 déclarer une classe · 10.2 new, `->`, `$this` · 10.3 constructeur · 10.4 destructeur · 10.5 getters / setters · 10.6 méthodes, `$this`, `self::` statique · 10.7 composition en code · 11.1 extends · 11.2 protected, `parent::__construct` · 11.3 redéfinir, `parent::` · 11.4 polymorphisme, instanceof · 11.5 classes abstraites · 11.6 héritage multiple, traits · 12.1 pourquoi des exceptions · 12.2 throw · 12.3 try / catch / finally · 12.4 non attrapée, handler, Error / Throwable.

## D.A. retenue : « Manuel php.net » nocturne + Courier Prime
- Choisie le 08/12/2026 dans « Proto – PHP » : couleurs de la direction B (lavande sur nuit), style de la direction C (police machine à écrire). Fenêtres **sombres** (une version à fenêtres claires a été essayée puis écartée).
- `theme` de `liste.json` : `bg:#1b1c2e` · `fg:#e7e7f5` · `ac:#9A9EF0` · `onAc:#10112a` · police `Courier Prime` (Google Fonts).
- Icône de carte : `=>`.

## Exécuteur PHP (mode de vérification `php`)
- **Moteur** : vrai PHP **8.5** compilé en WebAssembly (projet php-wasm de WordPress Playground, GPL), dans un Web Worker module : `site/vendor/php/php-worker.js` + `site/vendor/php/8_5_<n>/php_8_5.wasm` (≈ 21 Mo, ≈ 8 Mo compressés), **générés** par `tools/php-worker/` (voir son README). Téléchargé au **premier** « Exécuter » ou à la première validation, puis en cache ; quelques ms par exécution ensuite. Le lecteur tue le worker après 8 s (60 s pour le premier chargement).
- **Pas de clavier** : le programme reçoit des **données simulées** : `$_GET`, `$_POST` et des fichiers sur un disque virtuel `/app` (vidé à chaque exécution, le script tourne dans `/app`). Réglages : `display_errors`, `html_errors`, `E_ALL`, fuseau Europe/Paris.
- Item : `verif:{mode:"php", tests:[{nom?, get?:{clé:valeur}, post?:{…}, fichiers?:{nom:contenu}, sortie?, fichiersApres?:{nom:contenu}}], exemple, exige?, interdit?, nombres?, source?}`.
  - `sortie` est comparée en **texte de page** : `<br>` et fins de blocs (`</p>`, `</tr>`, `</li>`…) = retour à la ligne, autres balises retirées, entités décodées, espaces normalisés, lignes vides ignorées. `source:true` → comparaison du texte brut ; `nombres:true` → seuls les nombres comptent.
  - `fichiersApres` : contenu attendu des fichiers **après** l'exécution (exos d'écriture, mode `a` / `w`).
  - Tout avertissement ou erreur PHP fait échouer le test (message traduit en français, ligne comprise : variable inconnue, clé absente, syntaxe, TypeError, attribut privé, classe abstraite, exception non attrapée…).
  - `exige` / `interdit` : comme le mode `c` (regex sur le code sans commentaires ni chaînes, `brut:true` sinon).
- **Champ** : éditeur coloré (même composant que le C, coloration PHP), squelette `<?php`, panneau **Données reçues** prérempli avec le 1er test (`$_GET` / `$_POST` en lignes `clé=valeur`, un champ par fichier), sortie en deux vues **Page** (HTML rendu dans une iframe sans scripts) / **Source** (texte brut), fichiers modifiés affichés après l'exécution.
- **Bac à sable** du panneau latéral : bouton « Essayer » sur chaque bloc ```` ```php ```` du cours (`<?php` ajouté s'il manque), données reçues facultatives (repliées). Aucune XP.
- **Onglet « Sur ton PC »** du panneau latéral : installation de PHP sur Windows (slides 13-25), hors chapitres, sans XP ni check. Texte dans `site/modules/php.js` (`surTonPC`).
- Tests du site : scénario `editeurPHP` de `tests/captures.mjs` (exo « corrige le script » en Classique, erreur traduite, Page / Source, validation, bac à sable).

## Extension `site/modules/php.js`
- `schemas.uml` : diagramme de classes (ch. 9 à 11). `vals = {classes:[{id, nom, x, y, w?, attrs?, meths?, stereo?:"abstract"|"trait"}], liens:[{de, a, type:"herite"|"compose"|"agrege"|"assoc"|"use", cards?:[près de « de », près de « a »], label?}], notes?:[{x, y, texte}]}`. `herite` : de = fille, a = mère (triangle vide côté mère) ; `compose` / `agrege` : de = le tout (losange plein / vide côté tout) ; `use` : trait (pointillés). Surlignage Follow-along : ids de classes ou de liens `"de>a"`.
- `surTonPC` : texte markdown de l'onglet « Sur ton PC ».

## Rédaction
- Encadré propre au module : `> **Depuis le C** : …` (couleur lavande), là où le passage du C au PHP piège (`$`, typage dynamique, `.`, `/` réel, `==` / `===`, tableaux dynamiques, pas de `scanf`, copie des tableaux en paramètre, `->`…).
- Énoncés des exos : « Le but » + **Données reçues** (ou « rien ») + **Ce qu'il fait** + **Ce qu'il affiche** + **Exemple** (Données / Page) ; classes et fonctions imposées dans **La classe** / **La fonction**. Aides : `tools/variantes/specs/php-outils.mjs`.
- Exos de TD repris : login (slide 32), nombres premiers (32), films et identités (34), tableaux aléatoires (38, avec `mt_srand(graine)` pour un tirage reproductible), matrice des pairs (39), fonctions sur tableaux et tri sans `sort` (48), Rectangle (81), Point / Ligne (82), véhicules (101-103), RPG (119-121, combat déterministe), mini RPG à modéliser (55).
- Écarts au cours signalés aux élèves : `function (int $value) -> bool` des slides s'écrit `: bool` ; `$this->getMaxspeed` sans parenthèses dans l'exemple « correct » ; `0 == "abc"` faux depuis PHP 8.

## Variantes et vérification
- Une spec par chapitre : `tools/variantes/specs/php-<n>-….mjs`. Elle exporte `chapitre` (le chapitre complet : notions, TL;DR, items) **et** la spec de variantes. `node tools/variantes/generer.mjs tools/variantes/specs/php-<n>-….mjs` réécrit la banque puis tire les variantes ; les sorties `"@auto"` (et `fichiersApres: {f: "@auto"}`) sont calculées en exécutant l'`exemple` avec le même PHP que le site (`tools/php-worker/php-node.mjs`) ; `calculPHP: {CLE: {etape, test}}` met la page produite dans un énoncé. **Ne jamais retirer un item ni changer un id dans un `chapitre`.**
- `node tools/variantes/verifier.mjs php` : 0 erreur exigé (au 08/12 : 535 variantes, 580 exécutions). Prérequis : `cd tools/php-worker && npm install`.

# Module « SDD C » (id `sdd-c`)

Structures de données en C (ESILV, BIC) : listes chaînées, liste head / tail, liste triée, file, pile. Créé le 30/11/2026. Sources : `Introduction-aux-Listes-Chainees-en-Langage-C` et `To-fill-Implementation-des-Listes-Chainees-en-Langage-C_V2` (S. Chendeb), TD applicatif « Structures de données appliquées au Big Data & Machine Learning » (dossier `td_flower` : énoncé + sources). Pas d'annale : un examen blanc « TD complet » est composé à partir des exos du TD.

## Chapitres (`banques/sdd-c/`)
| ordre | id | titre | items | sources |
|---|---|---|---|---|
| 0 | `sdd-0-rappels` | Rappels C | 16 (3 exos) | prérequis du TD |
| 1 | `sdd-1-pourquoi` | Tableaux ou listes ? | 16 (2 exos) | Introduction aux listes · TD Q1.2 |
| 2 | `sdd-2-node-list` | Node, List et parcours | 27 (8 exos) | Implémentation p. 2-10 |
| 3 | `sdd-3-insertions` | Insertions | 19 (5 exos) | Implémentation p. 11-13 · TD Q3.3 |
| 4 | `sdd-4-suppressions` | Suppressions | 19 (5 exos) | Implémentation p. 14-16 · TD Q2.2 |
| 5 | `sdd-5-head-tail` | Liste head/tail et liste triée | 26 (7 exos) | TD parties 1 à 3 |
| 6 | `sdd-6-file` | File (FIFO) | 16 (4 exos) | TD partie 4 |
| 7 | `sdd-7-pile` | Pile (LIFO) | 17 (4 exos) + examen `s7-exam-td` | TD partie 5 + « pour aller plus loin » n° 4 |

Total : **156 items** (63 QCM, 5 QCM multi, 35 saisies, 15 code à trous, 38 exos), 36 notions, 66 items à variantes. Ids des items : `s<chapitre>-0xx` (questions courtes), `s<chapitre>-1xx` (exos), `s7-exam-td` (examen). Ids des checks : `<chapitre>-ctl-<n°>`. Ne jamais réutiliser un id.

## Notions (ids figés)
0.1 pointeurs `&` `*` `NULL` · 0.2 `struct`, `typedef`, `->` · 0.3 `malloc` / `free` · 0.4 modules `.h` / `.c` · 1.1 forces et limites des tableaux · 1.2 le maillon · 1.3 complexité $O(1)$ / $O(n)$ · 1.4 bilan tableau / liste · 2.1 `struct Node` et `create_node` · 2.2 `struct List` et `create_list` · 2.3 `is_empty` et cas limites · 2.4 parcours `display_list` · 2.5 chercher, compter, sommer · 2.6 `free_node(Node**)`, `free_list` · 3.1 insérer en tête · 3.2 insérer en fin · 3.3 insérer après une valeur · 3.4 insertion triée · 4.1 retirer la tête · 4.2 retirer la queue · 4.3 retirer une valeur (`previous` / `current`) · 4.4 supprimer tous les maillons d'un critère · 5.1 `tail` + `size`, `list_push_back` · 5.2 garder `tail` juste en supprimant · 5.3 statistiques par parcours · 5.4 split train / test · 5.5 liste triée limitée à $k$ · 5.6 KNN · 6.1 file FIFO · 6.2 file chaînée · 6.3 fenêtre glissante · 6.4 anomalies · 7.1 pile LIFO · 7.2 pile chaînée · 7.3 JSON bien formé · 7.4 chaînes et `\"`.

## D.A. retenue : « Tableau d'enquête », couleurs « Ligne de métro »
- Gabarit commun (voir `GAMIFICATION.md` § D.A.) : fond, header et header du lecteur = hub.
- `theme` de `liste.json` : `bg:#16181D` (graphite) · `fg:#ECEDEF` · `ac:#FF8A1F` (orange) · `onAc:#16181D` · police `IBM Plex Mono`.
- Icône de carte : `->`.
- Dans les labos : maillons = fiches claires punaisées (punaise orange), pointeurs `next` = ficelle orange courbe, étiquettes de pointeurs (`head` orange, `current` / `previous` / `new_node`… en clair), maillon libéré = fiche barrée en rouge, pointeur pendant = ficelle rouge.
- Choix fait le 30/11/2026 à partir de 3 directions (Ligne de métro, Vidage du tas, Tableau d'enquête) : formes du Tableau d'enquête + couleurs de Ligne de métro. Prototype : artefact « Proto – SDD C ».
- Scrollbars des fenêtres du lecteur à la couleur `--m-ac` du module (règle ajoutée dans `theme.css`, valable pour tous les modules).

## Extension `modules/sdd-c.js`
- `labos` (aucune XP), styles injectés une fois (`#sdd-styles`), couleurs via `--m-*` :
  - `maillons-vue` (1.2), `maillons-parcours` (2.4), `maillons-insertion` (3.1), `maillons-suppression` (4.1), `maillons-tail` (5.1), `maillons` (toutes les opérations, non placé) : liste de départ, choix de l'opération, pas à pas ◀ ▶ (flèches du clavier), Lecture ; code du cours avec la ligne courante surlignée, pointeurs de travail affichés, maillons libérés et pointeurs pendants en rouge. Mode « avec `tail` + `size` » : signale quand une fonction du cours laisse `tail` faux (cf. 5.2).
  - `pile-file` (6.1, 7.1) : pile verticale (`top`) et file horizontale (`head` sortie, `tail` entrée).
- Pas de générateur : les variantes sont dans les banques (specs `tools/variantes/specs/sdd-<n>.mjs`).

## Exos de code (mode `c`)
- Même éditeur et même exécuteur que Programmation C. Les exos « écris la fonction » donnent un programme complet : briques **fournies** (types, `create_node`, `read_list`, `display_list`, `free_list`… recopiées du cours), la fonction **à écrire** (corps vide), et un `main` fixe qui lit les données **au clavier** (`n` puis les `n` valeurs). Le `depart` de l'étape finale est cette trame (différente des jalons : conservée en Classique et Mock).
- TD : les fichiers (`flowers.csv`, `sensor.csv`, `config_*.json`) sont remplacés par de petits jeux de données tapés au clavier (fleurs au format « 4 mesures puis l'espèce », minutes et températures, JSON lu avec `getchar()` jusqu'à `EOF`). Les jeux de test reprennent les pièges du TD (invalide en tête, deux à la suite, en dernier ; accolade dans une chaîne…), et le nettoyage vérifie `tail` en ajoutant une fleur après coup.
- `exige` / `interdit` imposent ce que la sortie ne prouve pas : `free` présent, `next = current->next` avant `free(current)`, `fabs`, `continue`, `getchar`…
- Messages affichés sans accents (comme le TD).

## Exécuteur C : corrections faites pour ce module (30/11/2026, voir `tools/c-worker/README.md`)
- **Court-circuit `&&` / `||`** : `current != NULL && current->value != x` déréférençait `NULL` (erreur « NULL pointer dereference ») ; le membre droit d'un `&&` / `||` déjà décidé est maintenant sauté. Comparé à gcc (effets de bord, tableaux, appels, ternaires) ; Programmation C revérifié (4 855 exécutions, 0 erreur).
- **`scanf("%f")` dans un `float`** ne remplissait rien (float stocké en double) : `%f` est réécrit en `%lf`.
- Limites restantes utiles ici : pas de `for (Node *c = ...)` (déclarer `c` avant la boucle), pas de membres séparés par des virgules dans une `struct` (`float min, max;` → une ligne par champ), pas de `sqrtf` / `fabsf` (`sqrt` / `fabs`).

## Règles de correction propres au module
- Réponses de code en `regex` (toute la réponse, insensible à la casse sauf `flags: ""` quand des caractères comptent), `exemple` = forme canonique.
- Listes écrites par l'élève : forme `a -> b -> c`, `-> NULL` final facultatif.
- Statistiques et moyennes : 2 décimales, tolérance 0,01.

## Choix et réserves
- Exercices bonus du cours non repris pour l'instant (inverser en place, fusionner deux listes triées, détecter un cycle, liste doublement chaînée) : à ajouter plus tard comme chapitre 8 si besoin. La copie inversée (`s3-105`) couvre l'idée de l'inversion.
- Bonus du TD : « split sans copie » expliqué en 5.4 (QCM `s5-012`), « guillemets échappés » traité en 7.4 (`s7-104`) ; normalisation et écart-type mobile non repris.
- Questions d'analyse du TD (Q0.x, Q3.5, Q3.6, Q4.3, Q4.4) en QCM / saisies.
- Durées théoriques à vérifier dans le panel après les premiers passages (exos de 3 à 12 min ; examen TD 75 min).

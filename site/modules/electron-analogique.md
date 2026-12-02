# Module « Électronique analogique » (id `electron-analogique`)

Cours ESILV Électronique II : Cours 5 (lois en régime sinusoïdal, analyse fréquentielle), CA3 Diodes, TD1 (régime alternatif), TD filtre passe-haut, TD diodes et applications, TP2 filtres électroniques. Créé le 02/12/2026. Reprend l'id du placeholder du panel (carte et évals conservées).

## Chapitres (`banques/electron-analogique/`)
| ordre | id | titre | sources |
|---|---|---|---|
| 1 | `ea-1-sinus` | Le régime sinusoïdal | Cours 5 · Généralités · TD1 ex. 1 |
| 2 | `ea-2-complexes` | Représentation complexe et impédances | Cours 5 · Représentation complexe, loi d'Ohm généralisée · TD1 ex. 2, 3 |
| 3 | `ea-3-puissance` | Puissance en régime sinusoïdal | Cours 5 · Puissance et relation énergie / puissance |
| 4 | `ea-4-bode` | Fonction de transfert et diagramme de Bode | Cours 5 · Méthodes d'analyse (introduction, spectre, fonction de transfert, Bode) |

Ids des items : `ea<chapitre>-0xx` (questions courtes), `ea<chapitre>-1xx` (exos). Checks : id par défaut `<chapitre>-ctl-<n° de notion>`. Ne jamais réutiliser un id.

## D.A. retenue : « B · Papier semi-log » (02/12/2026)
- Papier de Bode : bleu cyan de traceur sur bleu nuit, grille fine (celle du lecteur), aucun effet de plus.
- `theme` : `bg #141d28` · `fg #e3e9f1` · `ac #5CC8FF` · `onAc #04131d` (texte sombre sur l'accent clair) · police Martian Mono · icône `▷|` (symbole de diode).
- Prototype : artefact « Proto – Électronique analogique » (directions A Scope phosphore / B Papier semi-log / C Jonction PN, 4 labos).

## Lecteur (module.html) : 3 symboles ajoutés pour ce module, utilisables par tous
- `["D",x1,y1,x2,y2,{id,label,val,lp,led,zener}]` diode (anode en 1, cathode en 2 ; `led` ajoute les flèches de lumière, `zener` les becs de la barre).
- `["L",x1,y1,x2,y2,{…}]` bobine · `["AC",x1,y1,x2,y2,{…}]` source de tension sinusoïdale.

## Extension `modules/electron-analogique.js` (`ext: true`)
- **schemas** : circuits `rc`, `cr`, `rl-serie`, `rlc-serie`, `td1-ex2`, `td1-ex3`, `assoc` (`mode:"serie"|"par"`, `a1`/`a2` = type R|L|C, `l1`/`l2` = étiquettes) · graphes `oscillo2` (A, B, T en ms, P en °), `sinus` (U, T, O), `plan` (point a + jb, `arc` pour l'angle).
- **generateurs** (bouton 🎲, valeurs calculables) : ch. 1 `freq`, `omega`, `eff`, `eff-inv`, `dephasage`, `dt`, `lire-u`, `td1-ex1`, `ecrire-u`, `eff-calc` · ch. 2 `module`, `arg`, `zc`, `zl`, `rl-mod`, `rc-par`, `td1-ex3`, `td1-ex2`, `rc-transfert`, `rlc-z`. Les `vals` par défaut des items de la banque sont un tirage du générateur (banque toujours cohérente).
- **labos** (cours, sans XP) : `oscillo` (1.3 : déphasage, Δt, Fresnel, écriture complexe), `bode` (RC, CR, RLC : gain et phase réels + asymptotes), `diode` (droite de charge, point de fonctionnement selon le modèle), `redressement` (mono / pont, seuil, condensateur de filtrage).

## Règles de correction propres au module
- Réponses numériques avec `unite` (V, A, Ω, Hz, s) : préfixes SI acceptés, ±1 %. Angles en **degrés** (sans unité, tolérance absolue 0,3 à 2°), avec leur signe (retard = négatif).
- $\omega$ en rad/s sans unité, tolérance ±1 %.
- Les expressions $u(t)$ se tapent avec `pi` (mode `expr`, variable `t`).

## Choix et réserves
- **TD1 ex. 1** : l'oscillogramme du TD (scanné) n'est pas lisible au carreau près ; l'exo redessine deux sinusoïdes à chaque tirage (amplitudes, période, déphasage tirés), avec les valeurs par défaut 10 V / 5 V / 0,4 ms / −45°.
- **TD1 ex. 2** : sans valeurs numériques dans le TD ; l'exo est chiffré (jeux de valeurs) et travaille en amplitudes.
- **TD1 ex. 3** : $e(t) = 5\cos(\omega t)$, on prend $\underline E = 5$ (module = amplitude, comme l'énoncé).
- Durées théoriques à vérifier dans le panel après les premiers passages (exos 4 à 12 min).

# Module « Électronique analogique » (id `electron-analogique`)

Cours ESILV Électronique II : Cours 5 (lois en régime sinusoïdal, analyse fréquentielle), CA3 Diodes, TD1 (régime alternatif), TD filtre passe-haut, TD diodes et applications, TP2 filtres électroniques. Créé le 02/12/2026. Reprend l'id du placeholder du panel (carte et évals conservées).

## Chapitres (`banques/electron-analogique/`)
| ordre | id | titre | sources |
|---|---|---|---|
| 1 | `ea-1-sinus` | Le régime sinusoïdal | Cours 5 · Généralités · TD1 ex. 1 |
| 2 | `ea-2-complexes` | Représentation complexe et impédances | Cours 5 · Représentation complexe, loi d'Ohm généralisée · TD1 ex. 2, 3 |
| 3 | `ea-3-puissance` | Puissance en régime sinusoïdal | Cours 5 · Puissance et relation énergie / puissance |
| 4 | `ea-4-bode` | Fonction de transfert et diagramme de Bode | Cours 5 · Méthodes d'analyse (introduction, spectre, fonction de transfert, Bode) |
| 5 | `ea-5-ordre1` | Filtres du premier ordre | Cours 5 · Circuits du 1er ordre · TD filtre passe-haut · TP2 (RC, CR, réponse à un créneau) |
| 6 | `ea-6-ordre2` | Filtres du second ordre | Cours 5 · Circuits du 2nd ordre |
| 7 | `ea-7-jonction` | Semi-conducteurs et jonction PN | CA3 · Étude physique de la jonction P-N |
| 8 | `ea-8-diode` | La diode : caractéristique et modèles | CA3 · caractéristique, droite de charge, modélisation, LED · TD diodes ex. 1, 2, 5, 7 |
| 9 | `ea-9-applications` | Applications des diodes | CA3 · applications, Zener, LED, photodiode · TD diodes ex. 3, 4 |

55 notions, 177 items (83 QCM, 45 saisies, 14 trous, 10 QCM multi, 25 exos).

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
- **schemas** (suite) : `bode-el` (type A | j | invj | 1pj | inv1pj), `spectre` (raies « f:a,… »), `charge` (`mode:"decharge"`), `redresse` (mono | pont, filtre), `caract-diode` (V0, V1, I1 ; E, R pour la droite de charge), `jonction` (equilibre | directe | inverse), `td-ph`, `diode-rl` (`ac` pour une source ~), `led`, `e-r-d`, `pont` (transformateur + Graetz, ids D1-D4), `zener`, `crete`, `ecreteur`.
- **generateurs** (bouton 🎲, valeurs calculables) : ch. 1 `freq`, `omega`, `eff`, `eff-inv`, `dephasage`, `dt`, `lire-u`, `td1-ex1`, `ecrire-u`, `eff-calc` · ch. 2 `module`, `arg`, `zc`, `zl`, `rl-mod`, `rc-par`, `td1-ex3`, `td1-ex2`, `rc-transfert`, `rlc-z` · ch. 3 `puiss`, `energie`, `p-r`, `q-l`, `q-bob`, `rl-puiss`, `ui-puiss` · ch. 4 `db`, `db-inv`, `decades`, `bode1`, `bode2` · ch. 5 `fc`, `tau`, `charge`, `td-ph`, `tp2-rc`, `tp2-cr`, `tp2-charge` · ch. 6 `w0`, `rlc2`, `m-sup1` · ch. 8 `temp`, `rd`, `td8-ex1`, `led-r`, `td8-ex5`, `td8-ex7` · ch. 9 `transfo`, `mono-moy`, `td9-ex3`, `td9-ex4`, `zener`. Les `vals` par défaut des items de la banque sont un tirage du générateur (banque toujours cohérente).
- **labos** (cours, sans XP) : `oscillo` (1.3 : déphasage, Δt, Fresnel, écriture complexe), `bode` (RC, CR, RLC : gain et phase réels + asymptotes), `diode` (droite de charge, point de fonctionnement selon le modèle), `redressement` (mono / pont, seuil, condensateur de filtrage).

## Règles de correction propres au module
- Réponses numériques avec `unite` (V, A, Ω, Hz, s) : préfixes SI acceptés, ±1 %. Angles en **degrés** (sans unité, tolérance absolue 0,3 à 2°), avec leur signe (retard = négatif).
- $\omega$ en rad/s sans unité, tolérance ±1 %.
- Les expressions $u(t)$ se tapent avec `pi` (mode `expr`, variable `t`).
- **Sans calculatrice** (03/12/2026, DST) : l'extension exporte `tete: true` → interrupteur « Faisable de tête », activé par défaut. Activé, les générateurs des ch. 1 à 6 tirent des jeux de valeurs calculables à la main (pulsations rondes en rad/s, triangles 3-4-5, $RC\omega = 1$, $LC = 10^{-8}$…) ; désactivé, des valeurs quelconques. Les ch. 7 à 9 n'ont pas encore de jeux « de tête ».
- Tout champ numérique accepte un **calcul** (lecteur, `calculNum`) : « 10/√2 », « 100π », « 1/(2π·50·10^-6) », « arctan(4/3) », « 20log(2) » (log décimal). Champ en degrés (`deg: true`, posé automatiquement quand la question dit « degrés ») : un calcul avec π ou arctan est lu en radians et converti.

## Choix et réserves
- **TD1 ex. 1** : l'oscillogramme du TD (scanné) n'est pas lisible au carreau près ; l'exo redessine deux sinusoïdes à chaque tirage (amplitudes, période, déphasage tirés), avec les valeurs par défaut 10 V / 5 V / 0,4 ms / −45°.
- **TD1 ex. 2** : sans valeurs numériques dans le TD ; l'exo est chiffré (jeux de valeurs) et travaille en amplitudes.
- **TD1 ex. 3** : $e(t) = 5\cos(\omega t)$, on prend $\underline E = 5$ (module = amplitude, comme l'énoncé).
- **CA3, dopage N** : le diaporama cite l'aluminium comme pentavalent ; c'est une erreur (trivalent). Le module enseigne le phosphore et signale l'erreur (notion 7.4).
- **TD diodes ex. 6** non repris : les valeurs des résistances de la question 1 et le sens des diodes des schémas ne sont pas lisibles sans ambiguïté. À ajouter avec le corrigé du prof.
- **TD diodes ex. 5** : la caractéristique du TD (0,6 V → 1,1 V à 10 A) donne $r_d = 0{,}05\ \Omega$ ; l'exo tire aussi d'autres pentes.
- **Pas d'annale** fournie : pas d'examen blanc pour l'instant (à créer quand un sujet sera déposé).
- Durées théoriques à vérifier dans le panel après les premiers passages (exos 4 à 12 min).

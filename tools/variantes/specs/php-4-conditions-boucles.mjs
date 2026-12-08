/* Chapitre 4 : Conditions et boucles (Partie 1, slides 30 à 32). */
import {BLOC, but, recoit, rienRecu, fait, affiche, exemple, sortieAttendue, corriger, php, qcm, multi, saisie, trous, etape, ex, re, nb, code, exo, T} from "./php-outils.mjs";

export const chapitre = {
  id: "php-4-conditions-boucles", module: "php", titre: "Conditions et boucles", ordre: 4,
  sources: ["Partie 1 - Découverte du PHP (slides 30 à 32)"],
  tldr: [
    "`if (…) { } elseif (…) { } else { }` : une seule branche s'exécute, la première dont la condition est vraie.",
    "`==` compare **après conversion** (`\"18\" == 18` vrai), `===` compare valeur **et** type (`\"18\" === 18` faux). Différent : `!=` / `<>` et `!==`. Par défaut : `===`.",
    "`&&` (et), `||` (ou), `!` (non) ; évaluation paresseuse : à gauche d'abord.",
    "`switch ($x) { case 1: …; break; default: … }` : sans `break`, on « tombe » dans le cas suivant.",
    "`while` (teste avant), `do { } while (…);` (au moins une fois), `for ($i = 0; $i < $n; $i++)` (compteur), `foreach` pour les tableaux (ch. 6).",
    "`break` sort de la boucle, `continue` passe au tour suivant.",
  ],
  notions: [
    {id: "4.1", titre: "if, elseif, else",
      corps: `\`if\` exécute un bloc **seulement si** sa condition est vraie. On enchaîne d'autres cas avec \`elseif\` et un cas « sinon » avec \`else\` :

${php(`<?php
$note = 14;
if ($note >= 16) {
    echo "Très bien";
} elseif ($note >= 12) {
    echo "Assez bien";      // ← affiché : 14 >= 12
} elseif ($note >= 10) {
    echo "Passable";
} else {
    echo "Insuffisant";
}`)}

- Les conditions sont testées **dans l'ordre** ; **une seule** branche s'exécute : la première vraie.
- D'où l'ordre « du plus exigeant au plus large » : si on testait \`>= 10\` en premier, 14 et 18 donneraient « Passable ».
- \`elseif\` s'écrit en un mot (\`else if\` en deux marche aussi).

### Une condition, deux valeurs : le ternaire
${php(`<?php
$age = 17;
$statut = ($age >= 18) ? "majeur" : "mineur";
echo $statut;   // mineur`)}

> **Depuis le C** : même syntaxe, même accolades. Seul ajout : le mot-clé \`elseif\` collé.

> **Piège** : \`if ($x = 5)\` **range** 5 dans \`$x\` (et la condition est toujours vraie). Pour comparer : \`==\` ou \`===\`.`,
      rec: "Une condition est une expression qui vaut vrai ou faux, par exemple `$note >= 10`. Les accolades délimitent le bloc à exécuter.",
      alt: "C'est un aiguillage : le train prend la première voie dont le feu est vert. Les voies suivantes sont ignorées, même si leur feu est vert aussi. `else` est la voie de garage par défaut.",
      pre: ["2.6"],
      ecrans: [
        {titre: "Choisir", texte: "```php\n<?php\nif ($age >= 18) {\n    echo \"Majeur\";\n}\n```\nLe bloc ne s'exécute que si la condition est vraie."},
        {titre: "Sinon", texte: "```php\n<?php\nif ($age >= 18) {\n    echo \"Majeur\";\n} else {\n    echo \"Mineur\";\n}\n```\nExactement un des deux blocs s'exécute."},
        {titre: "Plusieurs cas", texte: "```php\n<?php\nif ($t > 30) { echo \"chaud\"; }\nelseif ($t > 15) { echo \"doux\"; }\nelse { echo \"froid\"; }\n```\nTesté dans l'ordre ; seule la première branche vraie compte."},
        {titre: "L'ordre compte", texte: "Avec `$t = 35` : `$t > 15` est vrai aussi, mais on n'y arrive jamais, la branche `$t > 30` a déjà été prise."},
        {titre: "Le ternaire", texte: "```php\n<?php\n$msg = ($n % 2 == 0) ? \"pair\" : \"impair\";\n```\n`condition ? si_vrai : si_faux`."},
      ],
      check: {enonce: "Avec `$t = 20`, qu'affiche ce code ?\n```php\n<?php\nif ($t > 10) { echo \"A\"; }\nelseif ($t > 15) { echo \"B\"; }\nelse { echo \"C\"; }\n```", choix: ["`A`", "`B`", "`AB`", "`C`"], verif: {attendu: [0]},
        explication: "20 > 10 est vrai : la 1re branche est prise, les autres sont ignorées.\n- `B` : jamais testé, la branche A a déjà été prise.\n- `AB` : une seule branche s'exécute.\n- `C` : seulement si tout est faux."}},

    {id: "4.2", titre: "Comparer : == ou === ?",
      corps: `| Opérateur | Vrai si… |
|---|---|
| \`==\` | égaux **après conversion** |
| \`===\` | égaux **et** de même type |
| \`!=\` ou \`<>\` | différents (après conversion) |
| \`!==\` | différents en valeur **ou** en type |
| \`<\`, \`>\`, \`<=\`, \`>=\` | ordre |

\`==\` essaie de rendre les deux côtés du même type avant de comparer ; \`===\` ne convertit rien :
${php(`<?php
$age = "18";              // une chaîne (ex. reçue par $_GET)
var_dump($age == 18);     // bool(true)  : "18" converti en 18
var_dump($age === 18);    // bool(false) : string ≠ int`)}

### Quelques résultats à connaître (PHP 8)
| Comparaison | \`==\` | \`===\` |
|---|---|---|
| \`"18"\` et \`18\` | true | false |
| \`"1e1"\` et \`"10"\` | true (deux nombres) | false |
| \`0\` et \`"abc"\` | **false** (changé en PHP 8) | false |
| \`null\` et \`false\` | true | false |
| \`"abc"\` et \`"ABC"\` | false | false |

> **À retenir** : utilise \`===\` par défaut. \`==\` est pratique pour comparer une saisie (\`$_GET\`) à un nombre, mais c'est une source classique de bugs et de failles (un \`==\` laxiste sur un mot de passe…).

> **Depuis le C** : en C, deux valeurs comparées ont un type déclaré. En PHP, \`"18"\` et \`18\` peuvent être « égaux ».`,
      rec: "Le type d'une valeur (int, string…) se voit avec `var_dump` (chapitre 3). Ce qui arrive de `$_GET` est toujours une chaîne.",
      alt: "`==` compare deux montants en convertissant les devises ; `===` exige en plus la même devise. « 18 € » et « 18 $ » : égaux pour `==` après conversion, différents pour `===`.",
      pre: ["2.1", "3.2"],
      ecrans: [
        {titre: "Deux égalités", texte: "`==` : même valeur après conversion. `===` : même valeur **et** même type."},
        {titre: "L'exemple qui piège", texte: "```php\n<?php\nvar_dump(\"18\" == 18);   // bool(true)\nvar_dump(\"18\" === 18);  // bool(false)\n```"},
        {titre: "Différent", texte: "`!=` (ou `<>`) est le contraire de `==` ; `!==` le contraire de `===`.\n```php\n<?php\nvar_dump(\"5\" !== 5);   // bool(true)\n```"},
        {titre: "PHP 8 a corrigé un piège", texte: "Avant PHP 8, `0 == \"abc\"` valait true ! En PHP 8, c'est false. Les vieux tutoriels sur Internet peuvent donc se tromper."},
        {titre: "La règle", texte: "Par défaut `===`. Si tu compares une donnée reçue à un nombre, convertis-la d'abord (`(int)`) puis utilise `===`."},
      ],
      check: {enonce: "Que donne `var_dump(\"10\" === 10);` ?", choix: ["`bool(false)`", "`bool(true)`", "`int(10)`", "une erreur"], verif: {attendu: [0]},
        explication: "`===` exige le même type : string contre int → false.\n- `true` : ce serait avec `==`.\n- Une comparaison renvoie toujours un booléen, jamais une erreur ici."}},

    {id: "4.3", titre: "Opérateurs logiques : &&, ||, !",
      corps: `Pour combiner des conditions :
| Opérateur | Sens | Vrai si… |
|---|---|---|
| \`&&\` | et | les deux sont vraies |
| \`\\|\\|\` | ou | au moins une est vraie |
| \`!\` | non | la condition est fausse |

${php(`<?php
$age = 20; $inscrit = true;
if ($age >= 18 && $inscrit) { echo "Accès OK"; }
if ($age < 12 || $age > 65) { echo "Tarif réduit"; }
if (!$inscrit) { echo "Inscris-toi"; }`)}

### Évaluation paresseuse
PHP s'arrête dès qu'il connaît le résultat : dans \`A && B\`, si A est faux, B n'est **pas** évalué. C'est utile pour protéger une lecture :
${php(`<?php
if (isset($_GET['n']) && $_GET['n'] > 0) { /* … */ }   // pas d'avertissement si n manque`)}

### Un intervalle
\`5 <= $x <= 10\` n'existe pas : on écrit \`$x >= 5 && $x <= 10\`.

> **Piège** : PHP a aussi \`and\` et \`or\`, mais avec une priorité **plus faible** que \`=\` : \`$ok = true and false;\` range \`true\` dans \`$ok\` ! Utilise toujours \`&&\` et \`||\`.`,
      rec: "Une condition vaut `true` ou `false` (chapitre 4.1). `isset($x)` vaut true si la variable (ou la clé) existe (chapitre 3.4).",
      alt: "`&&` est un videur exigeant : il faut le billet ET la carte d'identité. `||` est plus souple : l'un OU l'autre suffit. `!` retourne la réponse.",
      pre: ["4.1"],
      ecrans: [
        {titre: "Et", texte: "```php\n<?php\nif ($note >= 10 && $absences < 3) { echo \"validé\"; }\n```\nLes deux conditions doivent être vraies."},
        {titre: "Ou", texte: "```php\n<?php\nif ($jour == \"samedi\" || $jour == \"dimanche\") { echo \"week-end\"; }\n```\nUne seule suffit."},
        {titre: "Non", texte: "```php\n<?php\n$connecte = false;\nif (!$connecte) { echo \"Connecte-toi\"; }\n```"},
        {titre: "Un intervalle", texte: "« entre 5 et 10 » : `$x >= 5 && $x <= 10`. Jamais `5 <= $x <= 10`."},
        {titre: "Paresseux", texte: "Dans `A && B`, si A est faux, B n'est pas calculé. `isset($_GET['n']) && $_GET['n'] > 0` ne lit jamais une clé absente."},
      ],
      check: {enonce: "Avec `$x = 12`, quelle condition est vraie ?", choix: ["`$x > 10 && $x < 20`", "`$x < 10 || $x > 20`", "`!($x == 12)`", "`$x > 10 && $x > 20`"], verif: {attendu: [0]},
        explication: "12 est bien entre 10 et 20.\n- `||` : 12 n'est ni < 10 ni > 20 → faux.\n- `!($x == 12)` : `$x == 12` est vrai, son contraire est faux.\n- `$x > 20` est faux, donc le `&&` aussi."}},

    {id: "4.4", titre: "switch : choisir parmi des valeurs",
      corps: `Quand on compare **une même variable** à plusieurs valeurs précises, \`switch\` est plus lisible qu'une suite de \`elseif\` :

${php(`<?php
$jour = 3;
switch ($jour) {
    case 1:
        echo "Lundi";
        break;
    case 2:
        echo "Mardi";
        break;
    case 3:
        echo "Mercredi";   // ← affiché
        break;
    default:
        echo "Autre jour";
}`)}

- PHP saute au \`case\` dont la valeur est égale (**comparaison \`==\`**) puis exécute la suite.
- \`break\` **sort** du switch. Sans \`break\`, l'exécution **continue dans le cas suivant** (c'est voulu quand plusieurs valeurs partagent le même code).
- \`default\` : si aucun cas ne correspond.

${php(`<?php
switch ($jour) {
    case 6:
    case 7:
        echo "Week-end";   // 6 et 7 partagent ce code
        break;
    default:
        echo "Semaine";
}`)}

> **Astuce** : PHP 8 propose aussi \`match\`, qui **renvoie** une valeur et compare avec \`===\` : \`$nom = match($jour) { 1 => "Lundi", 2 => "Mardi", default => "?" };\`. Le cours utilise \`switch\`.

> **Depuis le C** : identique, mais \`case\` accepte aussi des chaînes (\`case "admin":\`).`,
      rec: "`break` interrompt un bloc et reprend après lui. `default` joue le rôle du `else`.",
      alt: "Un switch est un ascenseur : tu appuies sur l'étage (la valeur), il s'arrête au bon `case`. Sans `break`, il continue de descendre et ouvre les portes des étages suivants.",
      pre: ["4.1", "4.2"],
      ecrans: [
        {titre: "Une variable, plusieurs valeurs", texte: "```php\n<?php\nswitch ($choix) {\n    case \"a\": echo \"Ajouter\"; break;\n    case \"s\": echo \"Supprimer\"; break;\n    default: echo \"?\";\n}\n```"},
        {titre: "Le rôle de break", texte: "`break` sort du switch. Sans lui, PHP exécute aussi le code des `case` suivants."},
        {titre: "Oublier break", texte: "```php\n<?php\n$n = 1;\nswitch ($n) {\n    case 1: echo \"un \";\n    case 2: echo \"deux\";\n}\n```\nAffiche `un deux` : on « tombe » dans le cas 2."},
        {titre: "Regrouper des cas", texte: "```php\n<?php\ncase 6:\ncase 7:\n    echo \"Week-end\";\n    break;\n```\nDeux valeurs, un même code."},
        {titre: "default", texte: "Si aucun `case` ne correspond, PHP exécute `default` (s'il existe)."},
      ],
      check: {enonce: "Avec `$n = 2`, qu'affiche ce code ?\n```php\n<?php\nswitch ($n) {\n    case 1: echo \"A\";\n    case 2: echo \"B\";\n    case 3: echo \"C\"; break;\n    default: echo \"D\";\n}\n```", choix: ["`BC`", "`B`", "`BCD`", "`ABC`"], verif: {attendu: [0]},
        explication: "On entre au `case 2`, pas de `break` : on continue dans le `case 3`, puis `break`.\n- `B` : il faudrait un `break` après B.\n- `BCD` : le `break` du cas 3 empêche d'aller à `default`.\n- `ABC` : on n'entre pas par le cas 1."}},

    {id: "4.5", titre: "while et do … while",
      corps: `Une **boucle** répète un bloc. \`while\` répète **tant que** la condition est vraie ; elle est testée **avant** chaque tour :

${php(`<?php
$n = 1;
while ($n <= 5) {
    echo $n . " ";
    $n++;          // sans ça, boucle infinie !
}
// 1 2 3 4 5`)}

\`do … while\` teste **après** le tour : le bloc s'exécute **au moins une fois**.
${php(`<?php
$n = 10;
do {
    echo $n;       // affiché une fois, même si la condition est fausse
    $n++;
} while ($n <= 5);   // ← point-virgule final`)}

### Quand utiliser while ?
Quand on **ne sait pas à l'avance** combien de tours il faudra : diviser jusqu'à atteindre 0, lire un fichier jusqu'à la fin (chapitre 5)…
${php(`<?php
$x = 1234; $chiffres = 0;
while ($x > 0) {
    $x = intdiv($x, 10);   // on enlève le dernier chiffre
    $chiffres++;
}
echo $chiffres;   // 4`)}

> **Piège** : oublier de faire évoluer la variable de la condition → **boucle infinie** (l'éditeur du site l'arrête au bout de quelques secondes).`,
      rec: "`$n++` ajoute 1 à `$n` (chapitre 2.6). `intdiv($x, 10)` enlève le dernier chiffre d'un entier positif.",
      alt: "`while` : « tant qu'il reste des assiettes sales, laves-en une ». `do … while` : « goûte la soupe, et tant qu'elle est fade, ajoute du sel » (on goûte au moins une fois).",
      pre: ["4.1"],
      ecrans: [
        {titre: "Répéter", texte: "```php\n<?php\n$i = 1;\nwhile ($i <= 3) {\n    echo $i;\n    $i++;\n}\n```\nAffiche 123."},
        {titre: "Tour par tour", texte: "Test `1 <= 3` vrai → affiche 1, `$i` = 2 → test vrai → 2 → … → `$i` = 4 : test faux, on sort."},
        {titre: "La boucle infinie", texte: "Sans `$i++`, `$i` reste à 1 et la condition reste vraie pour toujours."},
        {titre: "Au moins une fois", texte: "```php\n<?php\n$i = 10;\ndo { echo $i; } while ($i < 5);\n```\nAffiche 10 : le test arrive après le premier tour."},
        {titre: "Nombre de tours inconnu", texte: "Compter les chiffres de 1234 : on divise par 10 tant que le nombre est positif. 4 tours, mais on ne le savait pas d'avance."},
      ],
      check: {enonce: "Combien de fois `echo \"x\";` est-il exécuté ?\n```php\n<?php\n$i = 5;\ndo { echo \"x\"; $i++; } while ($i < 3);\n```", choix: ["1 fois", "0 fois", "3 fois", "à l'infini"], verif: {attendu: [0]},
        explication: "`do … while` exécute le bloc avant de tester : une fois, puis `6 < 3` est faux.\n- 0 fois : ce serait un `while` simple.\n- 3 fois / infini : la condition est fausse dès le premier test."}},

    {id: "4.6", titre: "for : boucler avec un compteur",
      corps: `Quand on connaît le nombre de tours, \`for\` regroupe les trois morceaux du compteur sur une ligne :

${php(`<?php
for ($i = 1; $i <= 5; $i++) {
    echo $i . " ";
}
// 1 2 3 4 5`)}

\`for (initialisation; condition; mise à jour)\` :
1. **initialisation** : une fois, au début (\`$i = 1\`) ;
2. **condition** : testée avant chaque tour (\`$i <= 5\`) ;
3. **mise à jour** : après chaque tour (\`$i++\`).

### Exemples classiques
${php(`<?php
// table de 7
for ($i = 1; $i <= 10; $i++) {
    echo "7 x $i = " . (7 * $i) . "<br />";
}
// somme de 1 à 100
$somme = 0;
for ($i = 1; $i <= 100; $i++) {
    $somme += $i;
}
echo $somme;   // 5050`)}

On peut aussi compter à rebours (\`$i--\`) ou par pas (\`$i += 2\`), et **imbriquer** deux boucles (une ligne, puis chaque colonne).

> **Depuis le C** : identique, avec \`$\` devant le compteur. Pas besoin de déclarer \`int i\`.

> **Piège** : \`$i <= 10\` fait 10 tours en partant de 1, mais **11** en partant de 0. Vérifie toujours le premier et le dernier tour.`,
      rec: "Un accumulateur (`$somme`) commence à 0 avant la boucle et grossit à chaque tour avec `+=`.",
      alt: "`for` est un tour de piste avec un compteur au poignet : on part à 1, on fait un tour, on appuie sur le bouton (+1), et on s'arrête quand le compteur dépasse le nombre prévu.",
      pre: ["4.5"],
      ecrans: [
        {titre: "Trois morceaux", texte: "```php\n<?php\nfor ($i = 0; $i < 3; $i++) {\n    echo $i;\n}\n```\nAffiche 012 : départ à 0, on s'arrête avant 3."},
        {titre: "Équivalent while", texte: "```php\n<?php\n$i = 0;\nwhile ($i < 3) {\n    echo $i;\n    $i++;\n}\n```\nMême chose, éclaté sur plusieurs lignes."},
        {titre: "Accumuler", texte: "```php\n<?php\n$s = 0;\nfor ($i = 1; $i <= 4; $i++) { $s += $i; }\necho $s;   // 10\n```\n1 + 2 + 3 + 4 = 10."},
        {titre: "À rebours, par pas", texte: "```php\n<?php\nfor ($i = 10; $i >= 0; $i -= 2) { echo $i . \" \"; }\n```\n10 8 6 4 2 0."},
        {titre: "Boucles imbriquées", texte: "```php\n<?php\nfor ($l = 1; $l <= 2; $l++) {\n    for ($c = 1; $c <= 3; $c++) { echo \"*\"; }\n    echo \"<br />\";\n}\n```\nDeux lignes de trois étoiles."},
      ],
      check: {enonce: "Combien de tours fait `for ($i = 0; $i <= 10; $i++)` ?", choix: ["11", "10", "9", "infini"], verif: {attendu: [0]},
        explication: "De 0 à 10 inclus : 11 valeurs.\n- 10 : ce serait `$i < 10` ou un départ à 1.\n- 9 : aucune borne ne donne 9 ici.\n- `$i++` fait bien avancer le compteur."}},

    {id: "4.7", titre: "break et continue",
      corps: `Deux instructions pour interrompre une boucle :
- **\`break\`** : sort **immédiatement** de la boucle ;
- **\`continue\`** : abandonne **le tour en cours** et passe au suivant.

${php(`<?php
for ($i = 1; $i <= 10; $i++) {
    if ($i % 2 == 0) {
        continue;          // on saute les pairs
    }
    if ($i > 7) {
        break;             // on s'arrête après 7
    }
    echo $i . " ";
}
// 1 3 5 7`)}

### Usage typique : chercher
Dès qu'on a trouvé, inutile de continuer :
${php(`<?php
$n = 91;
$premier = true;
for ($d = 2; $d < $n; $d++) {
    if ($n % $d == 0) {
        $premier = false;   // un diviseur trouvé
        break;              // inutile de tester les autres
    }
}
echo $premier ? "premier" : "pas premier";   // pas premier (91 = 7 × 13)`)}

> **Astuce** : \`break 2;\` sort de **deux** boucles imbriquées d'un coup.

> **Depuis le C** : identique.`,
      rec: "`%` donne le reste : `$n % $d == 0` signifie « $d divise $n ». Le ternaire `? :` est en 4.1.",
      alt: "Dans une file d'attente : `continue`, c'est « pas toi, au suivant ! » ; `break`, c'est « guichet fermé, tout le monde rentre ».",
      pre: ["4.6", "4.4"],
      ecrans: [
        {titre: "Sortir : break", texte: "```php\n<?php\nfor ($i = 1; $i <= 100; $i++) {\n    if ($i * $i > 50) { break; }\n    echo $i . \" \";\n}\n```\n1 2 3 4 5 6 7 : à 8, 64 > 50, on sort."},
        {titre: "Sauter : continue", texte: "```php\n<?php\nfor ($i = 1; $i <= 5; $i++) {\n    if ($i == 3) { continue; }\n    echo $i;\n}\n```\n1245 : le tour de 3 est abandonné."},
        {titre: "Chercher un diviseur", texte: "On teste les diviseurs un par un ; au premier trouvé, `break` : le nombre n'est pas premier, inutile d'aller plus loin."},
        {titre: "Après un break", texte: "L'exécution reprend **juste après** la boucle. Une variable « drapeau » (`$premier`) dit ce qui s'est passé."},
      ],
      check: {enonce: "Qu'affiche ce code ?\n```php\n<?php\nfor ($i = 1; $i <= 5; $i++) {\n    if ($i == 4) { break; }\n    echo $i;\n}\n```", choix: ["`123`", "`1235`", "`1234`", "`12345`"], verif: {attendu: [0]},
        explication: "À `$i = 4`, `break` sort avant l'affichage.\n- `1235` : ce serait `continue`.\n- `1234` : le echo de 4 n'est jamais atteint.\n- `12345` : la boucle est interrompue."}},
  ],
  items: [
    qcm("php4-001", "4.1", "Dans `if / elseif / else`, combien de blocs s'exécutent au plus ?", ["un seul", "tous ceux dont la condition est vraie", "deux", "aucun"],
      "Dès qu'une condition est vraie, son bloc s'exécute et les suivants sont ignorés.\n- Plusieurs blocs : seulement avec plusieurs `if` indépendants."),
    saisie("php4-002", "4.1", "Avec `$t = [[T]]`, qu'affiche ce code ?\n```php\n<?php\nif ($t > 30) { echo \"chaud\"; }\nelseif ($t > 15) { echo \"doux\"; }\nelse { echo \"froid\"; }\n```", ["[[R]]"],
      "On teste dans l'ordre avec [[T]] : la première condition vraie donne **[[R]]**.", {motif: "[[R]]", exemple: "[[R]]"}),
    trous("php4-003", "4.1", "<?php\n$age = 20;\n$statut = ($age >= 18) [_] \"majeur\" [_] \"mineur\";", ["?", ":", "&&", "else"], ["?", ":"],
      "Ternaire : `condition ? si_vrai : si_faux`."),
    qcm("php4-004", "4.1", "Que fait `if ($x = 0) { echo \"zéro\"; }` ?", ["Range 0 dans `$x` et n'affiche jamais rien", "Affiche zéro si `$x` vaut 0", "Provoque une erreur de syntaxe", "Affiche toujours zéro"],
      "`=` affecte : `$x` reçoit 0, et la condition vaut 0, donc faux.\n- Pour comparer : `==` ou `===`.\n- C'est une syntaxe valide (d'où le piège)."),
    saisie("php4-005", "4.2", "Que donne `var_dump(\"[[N]]\" == [[N]]);` ?", ["bool(true)"], "`==` convertit la chaîne en nombre avant de comparer : **bool(true)**.", {motif: "bool\\(true\\)", exemple: "bool(true)"}),
    saisie("php4-006", "4.2", "Que donne `var_dump(\"[[N]]\" === [[N]]);` ?", ["bool(false)"], "`===` exige aussi le même type (string ≠ int) : **bool(false)**.", {motif: "bool\\(false\\)", exemple: "bool(false)"}),
    multi("php4-007", "4.2", "En PHP 8, coche les comparaisons qui valent `true`.", ["`\"5\" == 5`", "`null == false`", "`0 == \"abc\"`", "`\"5\" === 5`"], [0, 1],
      "`\"5\" == 5` (conversion) et `null == false` (deux « vides ») sont vrais.\n- `0 == \"abc\"` : faux depuis PHP 8.\n- `===` : types différents."),
    qcm("php4-008", "4.2", "Quel opérateur signifie « différent en valeur **ou** en type » ?", ["`!==`", "`!=`", "`<>`", "`=!`"],
      "`!==` est le contraire de `===`.\n- `!=` et `<>` : contraires de `==` (après conversion).\n- `=!` n'existe pas."),
    saisie("php4-009", "4.3", "Écris la condition « `$x` est compris entre 1 et 100 inclus ».", ["$x >= 1 && $x <= 100"], "On combine deux comparaisons avec `&&` : `$x >= 1 && $x <= 100`.",
      {motif: "\\(?\\s*(\\$x\\s*>=\\s*1|1\\s*<=\\s*\\$x)\\s*&&\\s*(\\$x\\s*<=\\s*100|100\\s*>=\\s*\\$x)\\s*\\)?", exemple: "$x >= 1 && $x <= 100"}),
    qcm("php4-010", "4.3", "Avec `$a = true; $b = false;`, que vaut `!$a || $b` ?", ["`false`", "`true`", "erreur", "`null`"],
      "`!$a` vaut false, `$b` vaut false : false OU false = **false**.\n- `true` : il faudrait au moins une condition vraie."),
    qcm("php4-011", "4.3", "Pourquoi écrire `isset($_GET['n']) && $_GET['n'] > 0` dans cet ordre ?", ["Si `n` manque, la 2e partie n'est pas évaluée (pas d'avertissement)", "Parce que `&&` lit de droite à gauche", "Pour aller plus vite uniquement", "L'ordre n'a aucune importance"],
      "Évaluation paresseuse : `isset` faux → PHP ne lit pas `$_GET['n']`.\n- `&&` lit de gauche à droite.\n- Dans l'autre ordre, une clé absente déclencherait *Undefined array key*."),
    saisie("php4-012", "4.4", "Avec `$c = \"[[C]]\"`, qu'affiche ce code ?\n```php\n<?php\nswitch ($c) {\n    case \"a\": echo \"Ajouter\"; break;\n    case \"s\": echo \"Supprimer\"; break;\n    case \"q\": echo \"Quitter\"; break;\n    default: echo \"Inconnu\";\n}\n```", ["[[R]]"],
      "On saute au `case` égal à `\"[[C]]\"` (ou à `default`) : **[[R]]**.", {motif: "[[R]]", exemple: "[[R]]"}),
    qcm("php4-013", "4.4", "À quoi sert `break` dans un `switch` ?", ["Sortir du switch au lieu d'exécuter les cas suivants", "Arrêter tout le script", "Passer au cas suivant", "Rien, il est facultatif et sans effet"],
      "Sans `break`, l'exécution « tombe » dans le cas suivant.\n- Arrêter le script : c'est `exit`.\n- Passer au cas suivant : c'est ce qui arrive **sans** `break`."),
    trous("php4-014", "4.4", "<?php\nswitch ($note) {\n    [_] 20:\n        echo \"Parfait\";\n        [_];\n    [_]:\n        echo \"Pas parfait\";\n}", ["case", "break", "default", "else", "continue"], ["case", "break", "default"],
      "`case valeur:` pour un cas, `break;` pour en sortir, `default:` pour tous les autres."),
    saisie("php4-015", "4.5", "Qu'affiche ce code ?\n```php\n<?php\n$n = [[N]];\nwhile ($n > 0) {\n    echo $n;\n    $n -= [[P]];\n}\n```", ["[[R]]"],
      "On affiche puis on retire [[P]] tant que `$n` est positif : **[[R]]**.", {motif: "[[R]]", exemple: "[[R]]"}),
    qcm("php4-016", "4.5", "Quelle boucle exécute son bloc **au moins une fois** ?", ["`do … while`", "`while`", "`for`", "aucune"],
      "`do … while` teste la condition après le bloc.\n- `while` et `for` testent avant : 0 tour possible."),
    saisie("php4-017", "4.6", "Combien de tours fait `for ($i = [[D]]; $i < [[F]]; $i++)` ?", ["[[R]]"], "De [[D]] à [[F]] − 1 : [[F]] − [[D]] = **[[R]]** tours.", {num: "[[R]]"}),
    saisie("php4-018", "4.6", "Qu'affiche ce code ?\n```php\n<?php\n$s = 0;\nfor ($i = 1; $i <= [[N]]; $i++) {\n    $s += $i;\n}\necho $s;\n```", ["[[R]]"], "1 + 2 + … + [[N]] = **[[R]]**.", {num: "[[R]]"}),
    trous("php4-019", "4.6", "<?php\n// affiche 10 9 8 … 1\nfor ($i = 10; $i [_] 1; $i[_]) {\n    echo $i . \" \";\n}", [">=", "<=", "--", "++", ">"], [">=", "--"],
      "On part de 10 et on descend (`$i--`) tant que `$i >= 1`."),
    saisie("php4-020", "4.7", "Qu'affiche ce code ?\n```php\n<?php\nfor ($i = 1; $i <= [[N]]; $i++) {\n    if ($i % [[K]] == 0) { continue; }\n    echo $i;\n}\n```", ["[[R]]"],
      "Les multiples de [[K]] sont sautés : **[[R]]**.", {motif: "[[R]]", exemple: "[[R]]"}),
    qcm("php4-021", "4.7", "Où reprend l'exécution après un `break` dans une boucle `for` ?", ["Juste après la boucle", "Au tour suivant", "Au début du script", "Au `case` suivant"],
      "`break` sort de la boucle : on continue avec l'instruction qui suit son `}`.\n- Tour suivant : c'est `continue`."),

    exo("php4-101", "4.3", "Accès autorisé ?", {origine: "td",
      enonce: BLOC(but("vérifier un login et un mot de passe envoyés par un formulaire. (Cours, exercice slide 32)"),
        recoit("`$_POST['login']` : le login tapé", "`$_POST['mdp']` : le mot de passe tapé"),
        fait("range le bon couple dans deux variables : `$bonLogin = \"[[L]]\"` et `$bonMdp = \"[[M]]\"` ;", "compare **strictement** les deux valeurs reçues aux bonnes."),
        affiche("`accès autorisé` si le login **et** le mot de passe sont justes, sinon `accès refusé`."), exemple("login=[[L]], mdp=[[M]]", "accès autorisé")),
      guidage: "**Plan** : 1. deux variables pour le bon couple → 2. lire les deux valeurs reçues → 3. un `if` avec `===` et `&&` → 4. un `else`.\n\n**Piège** : un mot de passe se compare avec `===`, jamais `==` (comparaisons laxistes).",
      etapes: [
        etape("Les deux conditions doivent être vraies à la fois. Quel opérateur logique les relie ?", "Opérateur ?", ex(["&&", "and"]), "`&&` : login juste **et** mot de passe juste.", {indices: ["« et » en PHP s'écrit avec deux caractères identiques."]}),
        etape("Écris la condition complète du `if` (sans le `if` ni les parenthèses extérieures), avec `$login` et `$mdp` déjà lus.", "Condition ?",
          re(`\\$login\\s*===\\s*\\$bonLogin\\s*&&\\s*\\$mdp\\s*===\\s*\\$bonMdp|\\$bonLogin\\s*===\\s*\\$login\\s*&&\\s*\\$bonMdp\\s*===\\s*\\$mdp`, "$login === $bonLogin && $mdp === $bonMdp", ""),
          "`$login === $bonLogin && $mdp === $bonMdp`", {indices: ["Deux comparaisons strictes `===`, reliées par `&&`."], duree: 0.8}),
        code("Écris le script :\n1. `$bonLogin` et `$bonMdp` ;\n2. `$login = $_POST['login'];` et `$mdp = $_POST['mdp'];` ;\n3. `if (…) { echo \"accès autorisé\"; } else { echo \"accès refusé\"; }`.", "Écris le script complet.",
          `<?php\n$bonLogin = "[[L]]";\n$bonMdp = "[[M]]";\n$login = $_POST['login'];\n$mdp = $_POST['mdp'];\nif ($login === $bonLogin && $mdp === $bonMdp) {\n    echo "accès autorisé";\n} else {\n    echo "accès refusé";\n}`,
          [T({nom: "bons identifiants", post: {login: "[[L]]", mdp: "[[M]]"}}), T({nom: "mauvais mot de passe", post: {login: "[[L]]", mdp: "1234"}}), T({nom: "mauvais login", post: {login: "invite", mdp: "[[M]]"}}), T({nom: "les deux faux", post: {login: "x", mdp: "y"}})],
          {exige: [{motif: "===", msg: "Compare avec === (comparaison stricte)."}, {motif: "&&|\\band\\b", msg: "Les deux conditions doivent être vraies : relie-les avec &&."}],
            indices: ["Un seul `if` avec deux comparaisons reliées par `&&`.", "`if ($login === $bonLogin && $mdp === $bonMdp) { … } else { … }`"], duree: 4}),
      ]}),
    exo("php4-102", "4.6", "Table de multiplication", {origine: "cours",
      enonce: BLOC(but("afficher la table de multiplication d'un nombre reçu dans l'adresse."), recoit("`$_GET['n']` : un entier"),
        fait("lit `n` (converti en entier) ;", "pour `i` de 1 à 10, affiche une ligne."), affiche("10 lignes de la forme `[[N]] x i = résultat`."),
        exemple("n=[[N]]", `[[N]] x 1 = [[N]]\n[[N]] x 2 = [[N2]]\n…\n[[N]] x 10 = [[N10]]`)),
      guidage: "**Plan** : 1. `$n = (int) $_GET['n'];` → 2. `for ($i = 1; $i <= 10; $i++)` → 3. une ligne par tour, terminée par `<br />`.",
      etapes: [
        etape("Écris l'en-tête de la boucle `for` qui fait varier `$i` de 1 à 10 inclus.", "En-tête du for ?", re(`for\\s*\\(\\s*\\$i\\s*=\\s*1\\s*;\\s*\\$i\\s*(<=\\s*10|<\\s*11)\\s*;\\s*(\\$i\\+\\+|\\+\\+\\$i|\\$i\\s*\\+=\\s*1)\\s*\\)`, "for ($i = 1; $i <= 10; $i++)", ""),
          "`for ($i = 1; $i <= 10; $i++)`", {indices: ["Initialisation ; condition ; mise à jour.", "La borne 10 est incluse : `<=`."]}),
        etape("Pour `n = [[N]]`, quelle est la 7e ligne affichée ?", "7e ligne ?", re("[[N]]\\s*x\\s*7\\s*=\\s*[[N7]]", "[[N]] x 7 = [[N7]]"), "`[[N]] x 7 = [[N7]]`.", {indices: ["Multiplie [[N]] par 7."]}),
        code("Écris le script :\n1. `$n = (int) $_GET['n'];` ;\n2. une boucle `for` de 1 à 10 ;\n3. dans la boucle : `echo $n . \" x \" . $i . \" = \" . ($n * $i) . \"<br />\";`.", "Écris le script complet.",
          `<?php\n$n = (int) $_GET['n'];\nfor ($i = 1; $i <= 10; $i++) {\n    echo $n . " x " . $i . " = " . ($n * $i) . "<br />";\n}`,
          [T({get: {n: "[[N]]"}}), T({get: {n: "[[M]]"}})], {exige: [{motif: "\\bfor\\s*\\(|\\bwhile\\s*\\(", msg: "Utilise une boucle."}],
            indices: ["Les parenthèses autour de `$n * $i` sont importantes avec le point.", "Tu peux aussi écrire `echo \"$n x $i = \" . ($n * $i) . \"<br />\";`"], duree: 4}),
      ]}),
    exo("php4-103", "4.7", "Nombres premiers", {origine: "td",
      enonce: BLOC(but("afficher tous les nombres premiers jusqu'à une borne. (Cours, exercice slide 32 : de 1 à 100)"), recoit("`$_GET['max']` : la borne (entier, au moins 2)"),
        fait("pour chaque nombre `n` de 2 à `max`, cherche un diviseur `d` entre 2 et `n - 1` ;", "s'il n'en trouve aucun, `n` est premier."),
        affiche("les nombres premiers séparés par une espace."), exemple("max=[[MAX]]", "[[PR]]")),
      guidage: "**Plan** : 1. une boucle sur `n` → 2. à l'intérieur, une boucle sur `d` avec une variable `$premier` → 3. `break` dès qu'un diviseur est trouvé → 4. afficher si `$premier` est resté vrai.\n\n**Piège** : 1 n'est pas premier : on commence à 2.",
      etapes: [
        etape("Comment savoir en PHP que `d` divise `n` ? Écris la condition.", "Condition « d divise n » ?", re(`\\$n\\s*%\\s*\\$d\\s*(==|===)\\s*0`, "$n % $d == 0", ""), "`$n % $d == 0` : le reste de la division est nul.", {indices: ["Utilise le reste `%`."]}),
        etape("Une fois un diviseur trouvé, que faut-il écrire pour arrêter de chercher ? (un mot)", "Instruction ?", ex(["break", "break;"]), "`break` : le nombre n'est pas premier, inutile de tester les autres diviseurs.", {indices: ["Elle sort de la boucle la plus proche."]}),
        code("Jalon : affiche seulement **si [[J]] est premier** (`premier` ou `pas premier`), sans lire `$_GET`.\n1. `$n = [[J]];` et `$premier = true;` ;\n2. `for ($d = 2; $d < $n; $d++)` : si `$n % $d == 0`, `$premier = false;` puis `break;` ;\n3. affiche selon `$premier`.", "Jalon : [[J]] est-il premier ?",
          `<?php\n$n = [[J]];\n$premier = true;\nfor ($d = 2; $d < $n; $d++) {\n    if ($n % $d == 0) {\n        $premier = false;\n        break;\n    }\n}\nif ($premier) {\n    echo "premier";\n} else {\n    echo "pas premier";\n}`, [T()],
          {exige: [{motif: "\\bbreak\\b", msg: "Arrête la recherche avec break dès qu'un diviseur est trouvé."}], indices: ["`$premier` commence à `true` ; il passe à `false` au premier diviseur."], duree: 3, guideSeul: true}),
        code("Écris le script complet :\n1. `$max = (int) $_GET['max'];` ;\n2. une boucle `for ($n = 2; $n <= $max; $n++)` qui contient le test du jalon ;\n3. si `$premier`, `echo $n . \" \";`.", "Écris le script complet.",
          `<?php\n$max = (int) $_GET['max'];\nfor ($n = 2; $n <= $max; $n++) {\n    $premier = true;\n    for ($d = 2; $d < $n; $d++) {\n        if ($n % $d == 0) {\n            $premier = false;\n            break;\n        }\n    }\n    if ($premier) {\n        echo $n . " ";\n    }\n}`,
          [T({get: {max: "[[MAX]]"}}), T({get: {max: "100"}}), T({get: {max: "2"}})],
          {depart: `<?php\n$n = [[J]];\n$premier = true;\nfor ($d = 2; $d < $n; $d++) {\n    if ($n % $d == 0) {\n        $premier = false;\n        break;\n    }\n}\nif ($premier) {\n    echo "premier";\n} else {\n    echo "pas premier";\n}`,
            exige: [{motif: "\\bbreak\\b", msg: "Arrête la recherche avec break dès qu'un diviseur est trouvé."}],
            indices: ["Enveloppe le jalon dans une boucle sur `$n` ; remets `$premier = true` au début de **chaque** tour.", "Remplace le `if/else` final par : `if ($premier) { echo $n . \" \"; }`."], duree: 6}),
      ]}),
    exo("php4-104", "4.4", "Jour de la semaine", {origine: "cours",
      enonce: BLOC(but("traduire un numéro de jour en nom avec `switch`."), recoit("`$_GET['j']` : un numéro (entier)"),
        fait("lit `j` en entier ;", "1 → `Lundi`, 2 → `Mardi`, …, 5 → `Vendredi`, 6 et 7 → `Week-end`, autre → `Numéro invalide`."),
        affiche("le texte correspondant."), exemple("j=[[J]]", "[[NOMJ]]")),
      guidage: "**Plan** : un `switch` sur `$j`, un `case` par jour avec `break`, les cas 6 et 7 regroupés, `default` pour le reste.",
      etapes: [
        etape("Si on oublie le `break` après `case 1: echo \"Lundi\";`, qu'affiche le script pour `j = 1` ? (début de la sortie)", "Ce qui s'affiche ?", re("LundiMardi.*", "LundiMardi…"), "Sans `break`, on tombe dans le `case 2` : `LundiMardi`… jusqu'au prochain `break`.", {indices: ["L'exécution continue dans le cas suivant."]}),
        code("Écris le script :\n1. `$j = (int) $_GET['j'];` ;\n2. `switch ($j)` avec `case 1:` à `case 5:` (un `echo` et un `break` chacun) ;\n3. `case 6:` et `case 7:` regroupés pour `Week-end` ;\n4. `default:` pour `Numéro invalide`.", "Écris le script complet.",
          `<?php\n$j = (int) $_GET['j'];\nswitch ($j) {\n    case 1:\n        echo "Lundi";\n        break;\n    case 2:\n        echo "Mardi";\n        break;\n    case 3:\n        echo "Mercredi";\n        break;\n    case 4:\n        echo "Jeudi";\n        break;\n    case 5:\n        echo "Vendredi";\n        break;\n    case 6:\n    case 7:\n        echo "Week-end";\n        break;\n    default:\n        echo "Numéro invalide";\n}`,
          [T({get: {j: "[[J]]"}}), T({get: {j: "6"}}), T({get: {j: "7"}}), T({get: {j: "9"}}), T({get: {j: "1"}})],
          {exige: [{motif: "\\bswitch\\s*\\(", msg: "Utilise un switch."}, {motif: "\\bdefault\\s*:", msg: "Prévois le cas default."}],
            indices: ["Chaque `case` se termine par `break;`, sauf `case 6:` qui tombe volontairement dans `case 7:`.", "`default: echo \"Numéro invalide\";`"], duree: 4}),
      ]}),
    exo("php4-105", "4.5", "Compter les chiffres", {origine: "cours",
      enonce: BLOC(but("compter les chiffres d'un entier positif avec une boucle `while`."), recoit("`$_GET['n']` : un entier positif"),
        fait("tant que le nombre est supérieur à 0, le divise par 10 (division entière) et compte un chiffre."), affiche("`[[N]] a [[C]] chiffres` (avec les valeurs)."), exemple("n=[[N]]", "[[N]] a [[C]] chiffres")),
      guidage: "**Plan** : garde une copie du nombre pour l'affichage, un compteur à 0, puis `while ($x > 0)` avec `intdiv($x, 10)`.\n\n**Piège** : on divise une **copie** ; sinon on ne peut plus afficher le nombre de départ.",
      etapes: [
        etape("Que vaut `intdiv([[N]], 10)` ?", "Résultat ?", nb("[[D]]"), "On enlève le dernier chiffre : **[[D]]**.", {indices: ["Division entière par 10."]}),
        code("Écris le script :\n1. `$n = (int) $_GET['n'];` et `$x = $n;` ;\n2. `$c = 0;` ;\n3. `while ($x > 0) { $x = intdiv($x, 10); $c++; }` ;\n4. `echo $n . \" a \" . $c . \" chiffres\";`.", "Écris le script complet.",
          `<?php\n$n = (int) $_GET['n'];\n$x = $n;\n$c = 0;\nwhile ($x > 0) {\n    $x = intdiv($x, 10);\n    $c++;\n}\necho $n . " a " . $c . " chiffres";`,
          [T({get: {n: "[[N]]"}}), T({get: {n: "7"}}), T({get: {n: "100000"}})],
          {exige: [{motif: "\\bwhile\\s*\\(", msg: "Utilise une boucle while."}], interdit: [{motif: "strlen", msg: "Ici, on compte avec une boucle, pas avec strlen."}],
            indices: ["Le compteur `$c` augmente de 1 à chaque tour.", "`while ($x > 0) { $x = intdiv($x, 10); $c++; }`"], duree: 4}),
      ]}),
  ],
};

const premiers = m => { const r = []; for(let n = 2; n <= m; n++){ let p = true; for(let d = 2; d < n; d++) if(n % d === 0){ p = false; break; } if(p) r.push(n); } return r; };
const JOURS = ["", "Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Week-end", "Week-end"];
export default {
  banque: "php/php-4-conditions-boucles.json", n: 6,
  items: {
    "php4-002": {tirer: R => ({T: R.un([5, 12, 16, 22, 28, 31, 38, -2, 15, 30])}), deriver: v => ({R: v.T > 30 ? "chaud" : v.T > 15 ? "doux" : "froid"})},
    "php4-005": {tirer: R => ({N: R.entre(1, 999)})},
    "php4-006": {tirer: R => ({N: R.entre(1, 999)})},
    "php4-012": {tirer: R => ({C: R.un(["a", "s", "q", "x", "z"])}), deriver: v => ({R: {a: "Ajouter", s: "Supprimer", q: "Quitter"}[v.C] || "Inconnu"})},
    "php4-015": {tirer: R => ({N: R.entre(5, 12), P: R.entre(2, 4)}), deriver: v => { let s = "", n = v.N; while(n > 0){ s += n; n -= v.P; } return {R: s}; }},
    "php4-017": {tirer: R => ({D: R.entre(0, 5), F: R.entre(8, 20)}), deriver: v => ({R: v.F - v.D})},
    "php4-018": {tirer: R => ({N: R.entre(4, 20)}), deriver: v => ({R: v.N * (v.N + 1) / 2})},
    "php4-020": {tirer: R => ({N: R.entre(6, 9), K: R.entre(2, 3)}), deriver: v => { let s = ""; for(let i = 1; i <= v.N; i++) if(i % v.K) s += i; return {R: s}; }},
    "php4-101": {tirer: R => ({L: R.un(["admin", "adam", "prof", "esilv", "root"]), M: R.un(["esilv2026", "Php!8", "motdepasse", "B1c2", "azerty123"])})},
    "php4-102": {tirer: R => { const N = R.entre(2, 12); let M; do M = R.entre(2, 15); while(M === N); return {N, M}; }, deriver: v => ({N2: v.N * 2, N7: v.N * 7, N10: v.N * 10})},
    "php4-103": {tirer: R => ({MAX: R.entre(15, 40), J: R.un([21, 23, 29, 35, 37, 41, 49, 51, 53, 57, 59, 91, 97])}), deriver: v => ({PR: premiers(v.MAX).join(" ")})},
    "php4-104": {tirer: R => ({J: R.entre(1, 5)}), deriver: v => ({NOMJ: JOURS[v.J]})},
    "php4-105": {tirer: R => ({N: R.un([42, 305, 1234, 98765, 7001, 123456, 90])}), deriver: v => ({C: String(v.N).length, D: Math.floor(v.N / 10)})},
  },
};

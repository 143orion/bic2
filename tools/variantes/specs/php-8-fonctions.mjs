/* Chapitre 8 : Fonctions et lambdas (Partie 1, slides 42 à 49 ; portée des variables slide 26). */
import {BLOC, but, recoit, rienRecu, fait, affiche, laFonction, exemple, sortieAttendue, corriger, php, qcm, multi, saisie, trous, etape, ex, re, nb, code, exo, T} from "./php-outils.mjs";

export const chapitre = {
  id: "php-8-fonctions", module: "php", titre: "Fonctions et lambdas", ordre: 8,
  sources: ["Partie 1 - Découverte du PHP (slides 26, 42 à 49)"],
  tldr: [
    "`function nom($a, $b) { …; return $r; }` puis `nom(1, 2);`. Sans `return`, la fonction renvoie `null` (procédure).",
    "Portée : une variable créée hors de la fonction **n'existe pas** dedans (et inversement). On passe ce qu'il faut en **paramètres** et on récupère par `return`. Constantes et superglobales sont visibles partout.",
    "Paramètres **par valeur** : la fonction travaille sur une copie (même pour un tableau). `&$t` = par référence (la fonction modifie l'original).",
    "Typage : `function f(int $n, string $s): float`. Avec `declare(strict_types=1);` **en 1re ligne**, un mauvais type déclenche une `TypeError` au lieu d'une conversion silencieuse.",
    "Lambda : `$f = function (int $v): bool { return $v > 5; };` ou `fn($v) => $v > 5`. `use ($max)` capture une variable. Utiles comme callbacks : `array_filter`, `array_map`, `usort`.",
  ],
  notions: [
    {id: "8.1", titre: "Définir et appeler une fonction",
      corps: `Une **fonction** regroupe des instructions sous un nom, pour les réutiliser et rendre le code **modulaire**.

${php(`<?php
function direBonjour() {
    echo "Bonjour !<br />";
}

direBonjour();     // appel
direBonjour();     // et on peut recommencer`)}

### Avec des paramètres
Les **paramètres** sont des variables qui reçoivent les valeurs données à l'appel (les **arguments**), dans l'ordre :
${php(`<?php
function afficher($entier, $mot) {
    echo "$mot : $entier<br />";
}
afficher(123, "hello");    // hello : 123`)}

### Valeurs par défaut
Un paramètre peut avoir une valeur par défaut, utilisée si l'argument est omis :
${php(`<?php
function ligne($n = 10, $car = "-") {
    echo str_repeat($car, $n) . "<br />";
}
ligne();          // ----------
ligne(3, "*");    // ***`)}

- Le nom d'une fonction commence par une lettre (convention : \`camelCase\`, verbe d'action).
- On peut appeler une fonction **avant** sa définition dans le même fichier.

> **Depuis le C** : pas de prototype à déclarer, pas de type obligatoire (on en ajoutera en 8.4). Mot-clé \`function\` devant le nom.`,
      rec: "On a déjà appelé des fonctions toutes faites : `strlen($s)`, `count($t)`. On apprend ici à écrire les siennes.",
      alt: "Une fonction est une recette écrite une fois sur une fiche (la définition). Chaque fois qu'on dit « fais-moi la recette » (l'appel), on la suit avec les ingrédients du jour (les arguments).",
      pre: ["2.4", "4.6"],
      ecrans: [
        {titre: "Définir", texte: "```php\n<?php\nfunction saluer() {\n    echo \"Salut\";\n}\n```\nRien ne s'affiche encore : on a seulement écrit la recette."},
        {titre: "Appeler", texte: "```php\n<?php\nsaluer();\nsaluer();\n```\nChaque appel exécute le corps de la fonction : SalutSalut."},
        {titre: "Un paramètre", texte: "```php\n<?php\nfunction saluer($nom) {\n    echo \"Salut $nom<br />\";\n}\nsaluer(\"Léa\");\nsaluer(\"Tom\");\n```"},
        {titre: "Plusieurs, dans l'ordre", texte: "`afficher(123, \"hello\")` : `$entier` reçoit 123, `$mot` reçoit \"hello\". L'ordre des arguments suit celui des paramètres."},
        {titre: "Par défaut", texte: "`function ligne($n = 10)` : `ligne()` utilise 10, `ligne(3)` utilise 3."},
      ],
      check: {enonce: "Qu'affiche ce code ?\n```php\n<?php\nfunction f($a, $b) { echo $b . $a; }\nf(\"x\", \"y\");\n```", choix: ["`yx`", "`xy`", "`ab`", "une erreur"], verif: {attendu: [0]},
        explication: "`$a` reçoit \"x\", `$b` reçoit \"y\", et on affiche `$b . $a`.\n- `xy` : l'ordre de l'affichage est inversé dans la fonction.\n- `ab` : ce sont les noms des paramètres, pas leurs valeurs."}},

    {id: "8.2", titre: "return : renvoyer une valeur",
      corps: `Une fonction peut **renvoyer** un résultat avec \`return\`. L'appel « vaut » alors ce résultat : on peut l'afficher, le ranger, le réutiliser.

${php(`<?php
function calculerMin($tab, $taille) {
    // Trouver le minimum d'un tableau 1D (exemple du cours)
    $min = $tab[0];
    for ($i = 1; $i < $taille; $i++) {
        if ($min > $tab[$i]) $min = $tab[$i];
    }
    return $min;
}
$tab = [8, 3, 5];
$minimum = calculerMin($tab, 3);
echo $minimum;       // 3`)}

- \`return\` **termine** la fonction immédiatement : les lignes suivantes ne s'exécutent pas.
- Une fonction **sans** \`return\` (une « procédure ») renvoie \`null\`.
- Pour renvoyer **plusieurs** valeurs, on renvoie un tableau : \`return [$min, $max];\` puis \`[$a, $b] = minMax($t);\`.

### Afficher ou renvoyer ?
Une fonction qui **calcule** devrait **renvoyer** (pas faire \`echo\`) : c'est l'appelant qui décide quoi faire du résultat (l'afficher, le comparer, le stocker…).

> **Piège** : \`function carre($x) { echo $x * $x; }\` puis \`$y = carre(3) + 1;\` : la fonction affiche 9 mais renvoie \`null\` ; \`$y\` vaut 1.

> **Depuis le C** : identique ; une fonction PHP peut en plus renvoyer un tableau entier.`,
      rec: "Une fonction est définie avec `function` et appelée avec des arguments (8.1).",
      alt: "`echo` dans une fonction, c'est le cuisinier qui crie le résultat dans la salle. `return`, c'est le cuisinier qui te tend l'assiette : tu en fais ce que tu veux (la servir, la goûter, la mettre au frigo).",
      pre: ["8.1"],
      ecrans: [
        {titre: "Renvoyer", texte: "```php\n<?php\nfunction double($x) {\n    return $x * 2;\n}\necho double(4);   // 8\n```"},
        {titre: "Ranger le résultat", texte: "```php\n<?php\n$d = double(4);\necho $d + 1;   // 9\n```\nL'appel vaut la valeur renvoyée."},
        {titre: "return arrête tout", texte: "```php\n<?php\nfunction signe($x) {\n    if ($x < 0) return \"négatif\";\n    return \"positif ou nul\";\n}\n```\nLe 2e `return` n'est atteint que si le 1er ne l'a pas été."},
        {titre: "Plusieurs valeurs", texte: "```php\n<?php\nfunction minMax($t) { return [min($t), max($t)]; }\n[$a, $b] = minMax([4, 9, 1]);   // $a = 1, $b = 9\n```"},
        {titre: "Le piège de echo", texte: "Si la fonction fait `echo` au lieu de `return`, son appel vaut `null` : impossible de réutiliser le résultat."},
      ],
      check: {enonce: "Que vaut `$y` après ce code ?\n```php\n<?php\nfunction f($x) { echo $x * 2; }\n$y = f(5);\n```", choix: ["`null`", "10", "5", "`\"10\"`"], verif: {attendu: [0]},
        explication: "`f` affiche 10 mais ne renvoie rien : l'appel vaut `null`.\n- 10 : il aurait fallu `return $x * 2;`.\n- 5 : c'est l'argument."}},

    {id: "8.3", titre: "Portée des variables et passage des paramètres",
      corps: `### Chaque fonction a ses propres variables
Une variable créée **dans** une fonction est **locale** : elle disparaît à la fin de l'appel. Et une variable créée **hors** de la fonction n'est **pas visible** dedans :
${php(`<?php
$tva = 0.2;
function ttc($ht) {
    return $ht * (1 + $tva);   // Warning: Undefined variable $tva !
}`)}
La bonne pratique : **passer en paramètre** ce dont la fonction a besoin (\`function ttc($ht, $tva)\`), ou utiliser une **constante** (\`TVA\`), visible partout. Le mot-clé \`global $tva;\` existe mais rend le code difficile à suivre.

Les **superglobales** (\`$_GET\`, \`$_POST\`, \`$_SESSION\`…) et les **constantes** sont visibles dans toutes les fonctions.

### Par valeur : la fonction reçoit une copie
${php(`<?php
function mettreAZero($t) {
    $t[0] = 0;          // modifie la COPIE
}
$notes = [12, 15];
mettreAZero($notes);
echo $notes[0];         // 12 : l'original n'a pas changé`)}
Pour qu'une fonction modifie l'original, on la fait **renvoyer** le nouveau tableau (\`$notes = trier($notes);\`), ou on passe le paramètre **par référence** avec \`&\` :
${php(`<?php
function mettreAZero(array &$t) { $t[0] = 0; }   // & : travaille sur l'original`)}

> **Depuis le C** : en C, un tableau passé à une fonction est modifié par elle (on passe son adresse). En PHP, un tableau est **copié** : sans \`&\`, l'original ne bouge pas.`,
      rec: "Une constante (chapitre 2.2) est visible partout ; une superglobale comme `$_GET` aussi (3.3).",
      alt: "Une fonction est une pièce fermée : elle ne voit que ce qu'on lui passe par le guichet (les paramètres) et ne rend que ce qu'elle met dans le guichet de sortie (le `return`). Ce qu'on lui passe est une photocopie : elle peut griffonner dessus sans abîmer l'original.",
      pre: ["8.2", "2.2"],
      ecrans: [
        {titre: "Locale", texte: "```php\n<?php\nfunction f() { $x = 5; }\nf();\necho $x;   // Warning : $x n'existe pas ici\n```"},
        {titre: "Extérieur invisible", texte: "```php\n<?php\n$taux = 2;\nfunction g($v) { return $v * $taux; }   // $taux inconnu\n```\nPasse `$taux` en paramètre."},
        {titre: "Visible partout", texte: "Constantes (`TVA`) et superglobales (`$_GET`) sont lisibles dans toutes les fonctions."},
        {titre: "Une copie", texte: "```php\n<?php\nfunction f($t) { $t[] = 9; }\n$a = [1];\nf($a);\n// $a vaut toujours [1]\n```"},
        {titre: "Renvoyer ou &", texte: "Pour modifier : `$a = ajouter($a);` (la fonction renvoie le nouveau tableau) ou `function f(&$t)`."},
      ],
      check: {enonce: "Pourquoi ce code affiche-t-il un avertissement ?\n```php\n<?php\n$nom = \"Léa\";\nfunction saluer() { echo \"Salut $nom\"; }\nsaluer();\n```", choix: ["`$nom` n'est pas visible dans la fonction", "il manque un `return`", "les guillemets doubles sont interdits dans une fonction", "`saluer` est appelée avant d'être définie"], verif: {attendu: [0]},
        explication: "Une variable extérieure n'existe pas dans la fonction : *Undefined variable $nom*. Il faut la passer en paramètre.\n- Pas besoin de `return` pour afficher.\n- Les guillemets doubles sont permis.\n- Ici la fonction est définie avant l'appel (et ce serait permis de toute façon)."}},

    {id: "8.4", titre: "Typer ses fonctions : strict_types",
      corps: `PHP convertit volontiers les valeurs : \`afficher("12", 3)\` peut passer là où on attendait des entiers. Ces **conversions implicites** cachent des bugs, voire des **failles de sécurité**.

On indique donc le **type** des paramètres et de la valeur renvoyée :
${php(`<?php
declare(strict_types=1);          // ← doit être la PREMIÈRE instruction du fichier

function moyenne(int $a, int $b): float {
    return ($a + $b) / 2;
}
echo moyenne(12, 15);       // 13.5
echo moyenne("12", 15);     // TypeError : Argument #1 ($a) must be of type int, string given`)}

- Le type se met **devant** le paramètre (\`int $a\`), le type de retour **après** les parenthèses (\`: float\`).
- Types usuels : \`int\`, \`float\`, \`string\`, \`bool\`, \`array\`, \`void\` (ne renvoie rien), \`?int\` (un int **ou** null).
- **Sans** \`strict_types\`, PHP tente de convertir (\`"12"\` → 12). **Avec**, il refuse et déclenche une \`TypeError\`.

Le cours le dit : **à partir de maintenant, on type toujours** (lisibilité, rigueur, sécurité).

> **Piège** : \`declare(strict_types=1);\` placé ailleurs qu'en tout début de fichier provoque une erreur fatale.

> **Piège** : dans le cours, une lambda est écrite \`function (int $value) -> bool\`. La vraie syntaxe PHP est \`function (int $value): bool\` (deux-points, pas flèche).

> **Astuce** : avec \`strict_types\`, une donnée de \`$_GET\` (toujours une chaîne) doit être convertie avant l'appel : \`moyenne((int) $_GET['a'], (int) $_GET['b'])\`.`,
      rec: "Les types de base (int, float, string, bool) sont au chapitre 2.1 ; `(int)` convertit (2.6).",
      alt: "Typer une fonction, c'est mettre une étiquette « 220 V uniquement » sur une prise. Sans `strict_types`, PHP branche un adaptateur en douce ; avec, il refuse la mauvaise prise et te prévient tout de suite.",
      pre: ["8.2", "2.6"],
      ecrans: [
        {titre: "Le problème", texte: "```php\n<?php\nfunction double($x) { return $x * 2; }\necho double(\"3 pommes\");\n```\nPHP convertit en silence (avec un simple avertissement) : on ne voit pas qu'on a passé n'importe quoi."},
        {titre: "Typer", texte: "```php\n<?php\nfunction double(int $x): int {\n    return $x * 2;\n}\n```\nParamètre `int`, retour `int`."},
        {titre: "strict_types", texte: "```php\n<?php\ndeclare(strict_types=1);\n```\nEn toute première ligne. Ensuite, `double(\"3\")` déclenche une `TypeError`."},
        {titre: "void et ?", texte: "`: void` pour une fonction qui ne renvoie rien. `?string` accepte une chaîne ou `null`."},
        {titre: "Convertir les entrées", texte: "`$_GET` ne donne que des chaînes : `double((int) $_GET['n'])`."},
      ],
      check: {enonce: "Avec `declare(strict_types=1);` et `function f(int $x): int { return $x; }`, que fait `f(\"5\")` ?", choix: ["Une TypeError", "Renvoie 5", "Renvoie \"5\"", "Renvoie 0"], verif: {attendu: [0]},
        explication: "En mode strict, une chaîne n'est pas acceptée là où on attend un int.\n- Renvoie 5 : c'est ce qui se passe **sans** `strict_types` (conversion).\n- Pas de chaîne renvoyée : le type de retour est `int`."}},

    {id: "8.5", titre: "Lambdas : des fonctions dans des variables",
      corps: `Une **lambda** (fonction **anonyme**) est une fonction **sans nom**, créée à la volée et rangée dans une variable :
${php(`<?php
$estGrand = function (int $value): bool {
    return $value > 5;
};                                // ← point-virgule : c'est une affectation
var_dump($estGrand(7));           // bool(true)`)}

Écriture courte (**fonction fléchée**, PHP 7.4+), pour une seule expression :
${php(`<?php
$double = fn($x) => $x * 2;
echo $double(4);                  // 8`)}

### À quoi ça sert ? Les callbacks
Beaucoup de fonctions de PHP prennent **une fonction en argument** (un *callback*) :
| Fonction | Rôle | Exemple |
|---|---|---|
| \`array_filter($t, $f)\` | garde les éléments où \`$f\` renvoie vrai | les notes ≥ 10 |
| \`array_map($f, $t)\` | applique \`$f\` à chaque élément | doubler chaque valeur |
| \`usort($t, $f)\` | trie avec une règle de comparaison | trier des élèves par moyenne |

${php(`<?php
$notes = [12, 7, 15, 9];
$admis = array_filter($notes, fn($n) => $n >= 10);   // [0 => 12, 2 => 15]
$bonus = array_map(fn($n) => $n + 1, $notes);        // [13, 8, 16, 10]
usort($notes, fn($a, $b) => $b <=> $a);              // [15, 12, 9, 7]`)}

\`<=>\` (« vaisseau spatial ») renvoie -1, 0 ou 1 selon l'ordre : pratique dans \`usort\`.

> **Piège** : \`array_filter\` **garde les clés** d'origine (\`[0 => 12, 2 => 15]\`) : utilise \`array_values\` pour renuméroter.`,
      rec: "Une fonction (8.1) qui renvoie une valeur (8.2). Ici, on range la fonction elle-même dans une variable pour la passer à une autre fonction.",
      alt: "Une lambda est une consigne écrite sur un post-it plutôt que dans le livre de recettes : on la tend à `array_filter` (« garde seulement ce qui respecte ce post-it ») sans avoir besoin de lui donner un nom.",
      pre: ["8.4", "6.4"],
      ecrans: [
        {titre: "Une fonction sans nom", texte: "```php\n<?php\n$carre = function ($x) {\n    return $x * $x;\n};\necho $carre(5);   // 25\n```"},
        {titre: "La version courte", texte: "```php\n<?php\n$carre = fn($x) => $x * $x;\n```\nUne seule expression, pas de `return` ni d'accolades."},
        {titre: "Filtrer", texte: "```php\n<?php\n$pairs = array_filter([1, 2, 3, 4], fn($n) => $n % 2 == 0);\n// [1 => 2, 3 => 4]\n```"},
        {titre: "Transformer", texte: "```php\n<?php\n$maj = array_map(fn($s) => strtoupper($s), [\"a\", \"b\"]);\n// [\"A\", \"B\"]\n```"},
        {titre: "Trier à sa façon", texte: "```php\n<?php\nusort($t, fn($a, $b) => $a <=> $b);   // croissant\n```"},
      ],
      check: {enonce: "Que donne `array_values(array_filter([3, 8, 1, 9], fn($n) => $n > 2))` ?", choix: ["`[3, 8, 9]`", "`[8, 9]`", "`[1]`", "`[true, true, false, true]`"], verif: {attendu: [0]},
        explication: "On garde les valeurs strictement supérieures à 2 : 3, 8, 9.\n- `[8, 9]` : oublie le 3 (3 > 2).\n- `[1]` : c'est l'inverse.\n- `array_filter` renvoie les éléments, pas les booléens (ça, c'est `array_map`)."}},

    {id: "8.6", titre: "Closures : capturer une variable avec use",
      corps: `Une lambda ne voit pas les variables extérieures (même règle de portée qu'en 8.3). Pour en **capturer** une, on l'annonce avec \`use\` :
${php(`<?php
$seuil = 10;
$admis = array_filter($notes, function ($n) use ($seuil) {
    return $n >= $seuil;
});`)}
La valeur de \`$seuil\` est **copiée** dans la lambda au moment de sa création. (Les fonctions fléchées \`fn\` capturent automatiquement : \`fn($n) => $n >= $seuil\`.)

### Une fonction qui fabrique des fonctions (exemple du cours)
${php(`<?php
$comparator = function ($max) {
    return function ($value) use ($max) {
        return ($value > $max);
    };
};
$input = array(1, 2, 3, 4, 5, 6, 7);
$output = array_filter($input, $comparator(2));   // garde 3, 4, 5, 6, 7`)}
\`$comparator(2)\` **renvoie une fonction** qui teste « > 2 ». \`$comparator(5)\` en fabriquerait une autre, qui teste « > 5 ». Une fonction qui garde ainsi une valeur capturée s'appelle une **closure** (fermeture).

> **Piège** : sans \`use ($seuil)\`, la lambda affiche *Undefined variable $seuil* et compare à \`null\`.`,
      rec: "Portée : une fonction ne voit pas les variables extérieures (8.3). Lambdas et `array_filter` : 8.5.",
      alt: "`use` glisse une photo de la variable dans la poche de la lambda au moment où on la crée : elle peut la regarder plus tard, même loin de là où elle est née.",
      pre: ["8.5", "8.3"],
      ecrans: [
        {titre: "Le problème", texte: "```php\n<?php\n$min = 10;\n$f = function ($n) { return $n >= $min; };   // $min inconnu ici\n```"},
        {titre: "use", texte: "```php\n<?php\n$f = function ($n) use ($min) { return $n >= $min; };\n```\n`$min` est capturé à la création de la lambda."},
        {titre: "fn capture seule", texte: "`fn($n) => $n >= $min` voit `$min` sans `use`."},
        {titre: "Fabriquer des tests", texte: "```php\n<?php\n$plusGrandQue = fn($m) => fn($v) => $v > $m;\n$f = $plusGrandQue(2);\nvar_dump($f(5));   // bool(true)\n```"},
      ],
      check: {enonce: "Avec la fonction `$comparator` du cours, que garde `array_filter([1, 4, 6, 9], $comparator(5))` ?", choix: ["6 et 9", "1 et 4", "4, 6 et 9", "rien"], verif: {attendu: [0]},
        explication: "`$comparator(5)` renvoie une fonction qui teste « > 5 » : seuls 6 et 9 passent.\n- 1 et 4 : c'est l'inverse.\n- 4 n'est pas > 5."}},
  ],
  items: [
    qcm("php8-001", "8.1", "Quelle ligne définit une fonction `aire` à deux paramètres ?", ["`function aire($l, $h) { … }`", "`aire($l, $h) { … }`", "`function aire { $l, $h }`", "`def aire($l, $h):`"],
      "Mot-clé `function`, nom, paramètres entre parenthèses, corps entre accolades.\n- Sans `function` : PHP croit à un appel.\n- `def` : c'est du Python."),
    saisie("php8-002", "8.1", "Qu'affiche ce code ?\n```php\n<?php\nfunction etoiles($n = [[D]]) {\n    echo str_repeat(\"*\", $n);\n}\netoiles();\netoiles([[N]]);\n```", ["[[R]]"],
      "1er appel : la valeur par défaut [[D]] ; 2e appel : [[N]]. En tout **[[T]]** étoiles collées.", {motif: "\\*{[[T]]}", exemple: "[[R]]"}),
    qcm("php8-003", "8.1", "Peut-on appeler une fonction **avant** sa définition dans le même fichier PHP ?", ["Oui", "Non, jamais", "Seulement avec un prototype", "Seulement si elle n'a pas de paramètre"],
      "PHP lit tout le fichier avant de l'exécuter : les fonctions qui y sont définies sont disponibles partout.\n- Pas de prototype en PHP (contrairement au C)."),
    saisie("php8-004", "8.2", "Qu'affiche ce code ?\n```php\n<?php\nfunction f($x) {\n    if ($x > [[S]]) return \"grand\";\n    return \"petit\";\n}\necho f([[X]]);\n```", ["[[R]]"], "[[X]] > [[S]] ? → **[[R]]** (le 1er `return` atteint termine la fonction).", {motif: "[[R]]", exemple: "[[R]]"}),
    qcm("php8-005", "8.2", "Que renvoie une fonction PHP qui n'a pas de `return` ?", ["`null`", "`0`", "`false`", "une erreur"],
      "Sans `return`, l'appel vaut `null`."),
    trous("php8-006", "8.2", "<?php\nfunction minMax(array $t): array {\n    [_] [min($t), max($t)];\n}\n[$a, $b] = [_]([4, 9, 1]);", ["return", "minMax", "echo", "array"], ["return", "minMax"],
      "On renvoie un tableau de deux valeurs, puis on le « déballe » dans `$a` et `$b` à l'appel."),
    saisie("php8-007", "8.2", "Que vaut `$y` ?\n```php\n<?php\nfunction carre($x) { echo $x * $x; }\n$y = carre([[N]]) + 1;\n```", ["1"], "`carre` affiche [[C]] mais renvoie `null` ; `null + 1` vaut **1**.", {num: 1}),
    qcm("php8-008", "8.3", "Qu'affiche ce code ?\n```php\n<?php\nfunction ajouter($t) { $t[] = 4; }\n$a = [1, 2, 3];\najouter($a);\necho count($a);\n```", ["3", "4", "0", "une erreur"],
      "Le tableau est passé **par valeur** : la fonction modifie une copie. `$a` garde 3 éléments.\n- 4 : il faudrait `function ajouter(&$t)` ou `$a = ajouter($a)` avec un `return`."),
    multi("php8-009", "8.3", "Coche ce qui est visible **dans** une fonction sans le passer en paramètre.", ["une constante `TVA`", "`$_GET`", "une variable `$x` créée avant la fonction", "`$_POST`"], [0, 1, 3],
      "Constantes et superglobales sont visibles partout. Une variable ordinaire extérieure ne l'est pas."),
    trous("php8-010", "8.3", "<?php\nfunction raz(array [_]$t): void {\n    $t[0] = 0;\n}\n$notes = [12, 15];\nraz($notes);\necho $notes[0];   // 0", ["&", "$", "*", "@"], ["&"],
      "`&$t` : passage par référence, la fonction modifie le tableau d'origine."),
    qcm("php8-011", "8.4", "Où doit se trouver `declare(strict_types=1);` ?", ["En toute première instruction du fichier", "Juste avant la fonction concernée", "À la fin du fichier", "Dans chaque fonction"],
      "C'est une directive pour tout le fichier : première instruction, juste après `<?php`. Ailleurs, erreur fatale."),
    qcm("php8-012", "8.4", "Sans `strict_types`, que fait `function f(int $x) { return $x; }` avec `f(\"7\")` ?", ["Convertit `\"7\"` en 7 et renvoie 7", "TypeError", "Renvoie `\"7\"`", "Renvoie 0"],
      "Sans le mode strict, PHP convertit la chaîne numérique en int.\n- TypeError : seulement avec `strict_types=1`."),
    saisie("php8-013", "8.4", "Écris l'en-tête d'une fonction `aire` qui prend deux `float` `$l` et `$h` et renvoie un `float` (sans le corps).", ["function aire(float $l, float $h): float"], "`function aire(float $l, float $h): float` : types devant les paramètres, `: float` après les parenthèses.",
      {motif: "function\\s+aire\\s*\\(\\s*float\\s+\\$l\\s*,\\s*float\\s+\\$h\\s*\\)\\s*:\\s*float\\s*\\{?", exemple: "function aire(float $l, float $h): float"}),
    qcm("php8-014", "8.4", "Quel type de retour pour une fonction qui affiche mais ne renvoie rien ?", ["`void`", "`null`", "`none`", "`empty`"],
      "`: void` signale qu'aucune valeur n'est renvoyée."),
    saisie("php8-015", "8.5", "Qu'affiche ce code ?\n```php\n<?php\n$f = fn($x) => $x * [[K]];\necho $f([[N]]);\n```", ["[[R]]"], "La fonction fléchée multiplie par [[K]] : [[N]] × [[K]] = **[[R]]**.", {num: "[[R]]"}),
    saisie("php8-016", "8.5", "Que donne `implode(\",\", array_map(fn($n) => $n + [[K]], [[[L]]]))` ?", ["[[R]]"], "`array_map` applique `+ [[K]]` à chaque élément : **[[R]]**.", {motif: "[[R]]", exemple: "[[R]]"}),
    trous("php8-017", "8.5", "<?php\n$notes = [12, 7, 15];\n$ok = [_]($notes, fn($n) [_] $n >= 10);", ["array_filter", "=>", "array_map", "->", ":"], ["array_filter", "=>"],
      "`array_filter` garde les éléments pour lesquels la lambda renvoie vrai ; une fonction fléchée s'écrit `fn($n) => expression`."),
    qcm("php8-018", "8.5", "Quel opérateur renvoie -1, 0 ou 1 selon que `$a` est plus petit, égal ou plus grand que `$b` ?", ["`$a <=> $b`", "`$a <> $b`", "`$a => $b`", "`$a ?: $b`"],
      "`<=>` (spaceship) sert dans les fonctions de comparaison de `usort`.\n- `<>` : différent.\n- `=>` : dans les tableaux et les `fn`."),
    saisie("php8-019", "8.6", "Qu'affiche ce code ?\n```php\n<?php\n$m = [[M]];\n$t = array_filter([[[L]]], function ($v) use ($m) { return $v > $m; });\necho count($t);\n```", ["[[R]]"], "On garde les valeurs strictement supérieures à [[M]] : **[[R]]** élément(s).", {num: "[[R]]"}),
    qcm("php8-020", "8.6", "Que se passe-t-il si on oublie `use ($m)` dans la lambda de la question précédente ?", ["Avertissement *Undefined variable $m* et comparaison avec `null`", "Erreur de syntaxe", "Ça marche quand même", "La lambda garde tout le tableau sans avertissement"],
      "Sans `use`, `$m` n'existe pas dans la lambda : avertissement, et `$v > null` est vrai pour tout nombre positif."),

    exo("php8-101", "8.2", "Fonctions sur un tableau", {origine: "td",
      enonce: BLOC(but("découper le travail sur un tableau en fonctions. (Cours, exercice slide 48)"),
        laFonction("écris trois fonctions :\n- `remplir(int $n, int $graine): array` : `mt_srand($graine)` puis renvoie un tableau de `$n` entiers `mt_rand(0, 1000)` ;\n- `minimum(array $t): int` : le plus petit élément, **calculé avec une boucle** ;\n- `moyenne(array $t): float` : la moyenne des éléments."),
        recoit("`$_GET['n']` et `$_GET['graine']`"),
        fait("appelle `remplir` avec les données reçues ;", "affiche les valeurs (séparées par une espace), puis le minimum et la moyenne arrondie à 2 décimales."),
        affiche("3 lignes : les valeurs, `Min : …`, `Moyenne : …`."), exemple("n=5, graine=[[G]]", "[[PAGE]]")),
      guidage: "**Plan** : écris et teste une fonction à la fois. `declare(strict_types=1);` en tête, et convertis `$_GET` avec `(int)` avant les appels.",
      etapes: [
        code("Jalon : écris seulement `remplir` et affiche son résultat.\n1. `declare(strict_types=1);` ;\n2. `function remplir(int $n, int $graine): array { … return $t; }` ;\n3. `$t = remplir((int) $_GET['n'], (int) $_GET['graine']);` puis `echo implode(\" \", $t);`.", "Jalon : la fonction remplir.",
          `<?php\ndeclare(strict_types=1);\n\nfunction remplir(int $n, int $graine): array {\n    mt_srand($graine);\n    $t = [];\n    for ($i = 0; $i < $n; $i++) {\n        $t[] = mt_rand(0, 1000);\n    }\n    return $t;\n}\n\n$t = remplir((int) $_GET['n'], (int) $_GET['graine']);\necho implode(" ", $t);`,
          [T({get: {n: "5", graine: "[[G]]"}})], {exige: [{motif: "function\\s+remplir\\s*\\(", msg: "Écris une fonction remplir."}], indices: ["La fonction **renvoie** le tableau ; c'est l'appelant qui l'affiche."], duree: 4, guideSeul: true}),
        etape("Dans `minimum`, par quelle valeur faut-il initialiser `$min` ?", "Initialisation ?", re(`\\$t\\[\\s*0\\s*\\]`, "$t[0]"), "`$t[0]` : une vraie valeur du tableau.", {indices: ["La première case."]}),
        code("Complète : ajoute `minimum` (boucle, sans `min`) et `moyenne`, puis affiche les 3 lignes (`<br />` après les deux premières).", "Écris le script complet.",
          `<?php\ndeclare(strict_types=1);\n\nfunction remplir(int $n, int $graine): array {\n    mt_srand($graine);\n    $t = [];\n    for ($i = 0; $i < $n; $i++) {\n        $t[] = mt_rand(0, 1000);\n    }\n    return $t;\n}\n\nfunction minimum(array $t): int {\n    $min = $t[0];\n    foreach ($t as $v) {\n        if ($v < $min) {\n            $min = $v;\n        }\n    }\n    return $min;\n}\n\nfunction moyenne(array $t): float {\n    return array_sum($t) / count($t);\n}\n\n$t = remplir((int) $_GET['n'], (int) $_GET['graine']);\necho implode(" ", $t) . "<br />";\necho "Min : " . minimum($t) . "<br />";\necho "Moyenne : " . round(moyenne($t), 2);`,
          [T({get: {n: "5", graine: "[[G]]"}}), T({get: {n: "100", graine: "[[G2]]"}})],
          {depart: `<?php\ndeclare(strict_types=1);\n\nfunction remplir(int $n, int $graine): array {\n    mt_srand($graine);\n    $t = [];\n    for ($i = 0; $i < $n; $i++) {\n        $t[] = mt_rand(0, 1000);\n    }\n    return $t;\n}\n\n$t = remplir((int) $_GET['n'], (int) $_GET['graine']);\necho implode(" ", $t);`,
            exige: [{motif: "function\\s+minimum\\s*\\(", msg: "Écris une fonction minimum."}, {motif: "function\\s+moyenne\\s*\\(", msg: "Écris une fonction moyenne."}, {motif: "minimum\\s*\\(\\s*\\$", msg: "Appelle minimum pour afficher le minimum."}],
            interdit: [{motif: "\\bmin\\s*\\(", msg: "Calcule le minimum avec une boucle, sans la fonction min."}],
            indices: ["`minimum` : `$min = $t[0];` puis une boucle qui le remplace par plus petit.", "`moyenne` : `return array_sum($t) / count($t);`"], duree: 8}),
      ]}),
    exo("php8-102", "8.3", "Trier sans sort, dans une fonction", {origine: "td",
      enonce: BLOC(but("écrire une fonction de tri **décroissant** sans `sort` ni `rsort`. (Cours, exercice slide 48)"),
        laFonction("`trierDecroissant(array $t): array` renvoie un **nouveau** tableau trié du plus grand au plus petit (tri à bulles)."),
        recoit("`$_GET['t']` : des entiers séparés par des virgules"),
        fait("découpe la liste, convertit chaque valeur en entier (`array_map('intval', …)`) ;", "appelle `trierDecroissant` ;", "affiche la liste **d'origine** puis la liste triée."),
        affiche("`Avant : …` puis `Après : …` (valeurs séparées par une espace)."), exemple("t=[[CSV]]", "Avant : [[AV]]\nAprès : [[AP]]")),
      guidage: "**Plan** : reprends le tri à bulles (ch. 6.5) dans une fonction qui **renvoie** le tableau.\n\n**Remarque** : le paramètre est une copie ; l'original reste intact, d'où la ligne « Avant ».",
      etapes: [
        etape("La fonction reçoit une copie du tableau. Pour que l'appelant récupère le résultat, quelle instruction termine la fonction ?", "Dernière instruction ?", re(`return\\s+\\$t\\s*;?`, "return $t;", ""), "`return $t;` : on renvoie la copie triée.", {indices: ["Sans elle, le tri serait perdu."]}),
        code("Écris le script :\n1. `declare(strict_types=1);` ;\n2. la fonction `trierDecroissant` (deux boucles, échange si `$t[$j] < $t[$j + 1]`, `return $t;`) ;\n3. `$t = array_map('intval', explode(\",\", $_GET['t']));` ;\n4. `$tri = trierDecroissant($t);` et les deux lignes d'affichage.", "Écris le script complet.",
          `<?php\ndeclare(strict_types=1);\n\nfunction trierDecroissant(array $t): array {\n    $n = count($t);\n    for ($i = 0; $i < $n - 1; $i++) {\n        for ($j = 0; $j < $n - 1 - $i; $j++) {\n            if ($t[$j] < $t[$j + 1]) {\n                $tmp = $t[$j];\n                $t[$j] = $t[$j + 1];\n                $t[$j + 1] = $tmp;\n            }\n        }\n    }\n    return $t;\n}\n\n$t = array_map('intval', explode(",", $_GET['t']));\n$tri = trierDecroissant($t);\necho "Avant : " . implode(" ", $t) . "<br />";\necho "Après : " . implode(" ", $tri);`,
          [T({get: {t: "[[CSV]]"}}), T({get: {t: "1,2,3"}}), T({get: {t: "42"}})],
          {exige: [{motif: "function\\s+trierDecroissant\\s*\\(", msg: "Écris la fonction trierDecroissant."}, {motif: "trierDecroissant\\s*\\(\\s*\\$", msg: "Appelle trierDecroissant."}],
            interdit: [{motif: "\\b(r?sort|usort|uasort|arsort|asort|krsort|ksort)\\s*\\(", msg: "Trie sans les fonctions de tri de PHP."}],
            indices: ["Copie le tri à bulles du chapitre 6 dans la fonction.", "`$tri = trierDecroissant($t);` : `$t` reste dans l'ordre d'origine."], duree: 7}),
      ]}),
    exo("php8-103", "8.4", "La moyenne typée", {origine: "cours",
      enonce: BLOC(but("comprendre ce que change `strict_types` en corrigeant un script."), recoit("`$_GET['a']` et `$_GET['b']` : deux notes entières"),
        "Le script :\n" + php(`<?php\ndeclare(strict_types=1);\n\nfunction moyenne(int $a, int $b): float {\n    return ($a + $b) / 2;\n}\n\necho "Moyenne : " . moyenne($_GET['a'], $_GET['b']);`),
        affiche("`Moyenne : …`."), corriger("le script plante avec une `TypeError`. Corrige-le **sans retirer** `strict_types` ni les types de la fonction."), exemple("a=[[A]], b=[[B]]", "Moyenne : [[M]]")),
      etapes: [
        etape("Quel est le type de `$_GET['a']` ? (un mot)", "Type ?", ex(["string", "chaîne", "chaine", "une chaîne"]), "Tout ce qui arrive de la requête est une **chaîne** (string).", {indices: ["Rappelle-toi `var_dump($_GET['a'])`."]}),
        code("Corrige l'appel : convertis chaque argument avec `(int)`.", "Corrige le script.",
          `<?php\ndeclare(strict_types=1);\n\nfunction moyenne(int $a, int $b): float {\n    return ($a + $b) / 2;\n}\n\necho "Moyenne : " . moyenne((int) $_GET['a'], (int) $_GET['b']);`,
          [T({get: {a: "[[A]]", b: "[[B]]"}}), T({get: {a: "10", b: "11"}})],
          {depart: `<?php\ndeclare(strict_types=1);\n\nfunction moyenne(int $a, int $b): float {\n    return ($a + $b) / 2;\n}\n\necho "Moyenne : " . moyenne($_GET['a'], $_GET['b']);`,
            exige: [{motif: "declare\\s*\\(\\s*strict_types\\s*=\\s*1\\s*\\)", msg: "Garde declare(strict_types=1)."}, {motif: "int\\s+\\$a\\s*,\\s*int\\s+\\$b", msg: "Garde les types int des paramètres."}],
            indices: ["L'erreur dit : *must be of type int, string given*.", "`moyenne((int) $_GET['a'], (int) $_GET['b'])`"], duree: 2.5}),
      ]}),
    exo("php8-104", "8.6", "Filtrer avec une closure", {origine: "cours",
      enonce: BLOC(but("utiliser `array_filter` avec une lambda qui capture une variable."), recoit("`$_GET['notes']` : des notes séparées par des virgules", "`$_GET['seuil']` : la note minimale"),
        fait("découpe les notes et les convertit en entiers ;", "garde celles qui sont **supérieures ou égales** au seuil, avec `array_filter` et une lambda qui capture `$seuil` (`use`) ;", "renumérote le résultat avec `array_values`."),
        affiche("les notes retenues séparées par une espace, puis à la ligne `[n] note(s) retenue(s)`."), exemple("notes=[[CSV]], seuil=[[S]]", "[[PAGE]]")),
      guidage: "**Plan** : `array_map('intval', explode(…))` → `array_filter($notes, function ($n) use ($seuil) { … })` → `array_values` → `implode`.",
      etapes: [
        etape("Écris la lambda passée à `array_filter` (avec `function` et `use`), qui renvoie vrai si `$n` atteint `$seuil`.", "Lambda ?",
          re(`function\\s*\\(\\s*(int\\s+)?\\$n\\s*\\)\\s*use\\s*\\(\\s*\\$seuil\\s*\\)\\s*(:\\s*bool\\s*)?\\{\\s*return\\s+\\(?\\s*\\$n\\s*>=\\s*\\$seuil\\s*\\)?\\s*;\\s*\\}`, "function ($n) use ($seuil) { return $n >= $seuil; }", ""),
          "`function ($n) use ($seuil) { return $n >= $seuil; }`", {indices: ["`use ($seuil)` se place entre les paramètres et l'accolade."], duree: 1}),
        code("Écris le script :\n1. `$notes = array_map('intval', explode(\",\", $_GET['notes']));` et `$seuil = (int) $_GET['seuil'];` ;\n2. `$ok = array_values(array_filter($notes, function ($n) use ($seuil) { … }));` ;\n3. `echo implode(\" \", $ok) . \"<br />\";` puis `echo count($ok) . \" note(s) retenue(s)\";`.", "Écris le script complet.",
          `<?php\n$notes = array_map('intval', explode(",", $_GET['notes']));\n$seuil = (int) $_GET['seuil'];\n$ok = array_values(array_filter($notes, function ($n) use ($seuil) {\n    return $n >= $seuil;\n}));\necho implode(" ", $ok) . "<br />";\necho count($ok) . " note(s) retenue(s)";`,
          [T({get: {notes: "[[CSV]]", seuil: "[[S]]"}}), T({get: {notes: "5,6,7", seuil: "20"}})],
          {exige: [{motif: "array_filter\\s*\\(", msg: "Filtre avec array_filter."}, {motif: "\\buse\\s*\\(\\s*\\$seuil|\\bfn\\s*\\(", msg: "La lambda doit capturer $seuil (use, ou une fonction fléchée fn)."}],
            interdit: [{motif: "\\bforeach\\b|\\bfor\\s*\\(", msg: "Ici, pas de boucle : array_filter s'en charge."}],
            indices: ["`array_filter` garde les clés : `array_values` renumérote.", "Une fonction fléchée marche aussi : `fn($n) => $n >= $seuil`."], duree: 5}),
      ]}),
  ],
};

const bulles = t => { const x = t.slice(); for(let i = 0; i < x.length - 1; i++) for(let j = 0; j < x.length - 1 - i; j++) if(x[j] < x[j + 1]) [x[j], x[j + 1]] = [x[j + 1], x[j]]; return x; };
export default {
  banque: "php/php-8-fonctions.json", n: 6,
  items: {
    "php8-002": {tirer: R => ({D: R.entre(2, 5), N: R.entre(1, 4)}), deriver: v => ({T: v.D + v.N, R: "*".repeat(v.D + v.N)})},
    "php8-004": {tirer: R => ({S: R.entre(5, 50), X: R.entre(1, 60)}), deriver: v => ({R: v.X > v.S ? "grand" : "petit"})},
    "php8-007": {tirer: R => ({N: R.entre(2, 12)}), deriver: v => ({C: v.N * v.N})},
    "php8-015": {tirer: R => ({K: R.entre(2, 9), N: R.entre(2, 15)}), deriver: v => ({R: v.K * v.N})},
    "php8-016": {tirer: R => { const t = R.melange([1, 2, 3, 4, 5, 6, 7]).slice(0, 3); const K = R.entre(1, 9); return {K, L: t.join(", "), R: t.map(x => x + K).join(",")}; }},
    "php8-019": {tirer: R => { const t = R.melange([1, 3, 4, 6, 8, 9, 12]).slice(0, 5); const M = R.entre(2, 9); return {M, L: t.join(", "), R: t.filter(x => x > M).length}; }},
    "php8-101": {tirer: R => ({G: R.entre(1, 999), G2: R.entre(1000, 9999)}), calculPHP: {PAGE: {etape: 2, test: 0}}},
    "php8-102": {tirer: R => { const t = R.melange([3, 41, 7, 18, 26, 5, 12, 33, 9]).slice(0, R.entre(4, 6)); return {CSV: t.join(","), AV: t.join(" "), AP: bulles(t).join(" ")}; }},
    "php8-103": {tirer: R => ({A: R.entre(5, 20), B: R.entre(5, 20)}), deriver: v => ({M: (v.A + v.B) / 2})},
    "php8-104": {tirer: R => { const t = R.melange([8, 11, 12, 14, 15, 16, 9, 13, 6, 18]).slice(0, R.entre(4, 7)); const S = R.un([10, 12, 14]);
        const ok = t.filter(x => x >= S); return {CSV: t.join(","), S, PAGE: (ok.length ? ok.join(" ") + "\n" : "") + ok.length + " note(s) retenue(s)"}; }},
  },
};

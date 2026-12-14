/* Brique 4 du module PHP : Fonctions et lambdas (ch. 8). Réécriture du 15 déc. 2026. */
import {code, C, CM, T, Q, LIT, EXO, t} from "./outils.mjs";

const B = "php-b-fonctions";
const carte = (id, recto, verso) => ({id, recto, verso});
const lit = src => "Qu'affiche ce code ?\n" + code(src);
const err = src => "Quelle est l'erreur dans ce code ?\n" + code(src);
const conv = (notion, niveau, src, rep, corrige, calcul) => ({forme: "question", niveau, enonce: null, verif: "sortie", calcul,
  etapes: [{notions: [notion], question: lit(src), rep, corrige}]});
const SANS_TRI = [{motif: "\\b(sort|rsort|usort|asort|arsort|ksort|krsort|uasort|uksort|array_multisort)\\s*\\(", msg: "Il est interdit d'utiliser une fonction de tri."}];

const ch8 = {
  briques: [{id: B, titre: "Fonctions et lambdas", notions: ["8.1", "8.2", "8.3", "8.4", "8.5", "8.6"]}],
  retirerBriques: ["php-8-fonctions-b-01"],
  brique: B,
  notions: {
    "8.1": {sert: "Découper un exo en fonctions (`calculerMin`, `afficher`…) est exactement ce que demandent les exercices des slides 48 et 49.",
      cartes: [carte("php8-c-01", "Définir une fonction `afficher` à un paramètre ?", "`function afficher($param) { … }`, appelée par `afficher(\"coucou\");`")]},
    "8.2": {sert: "Une fonction qui **renvoie** son résultat (au lieu de l'afficher) se réutilise : on peut l'afficher, la comparer, la passer à une autre fonction.",
      cartes: [carte("php8-c-02", "Différence entre `echo` et `return` dans une fonction ?", "`echo` affiche tout de suite ; `return` renvoie la valeur à l'appelant (et quitte la fonction)."),
               carte("php8-c-03", "Que renvoie une fonction sans `return` ?", "`null`")], methode: "php8-101"},
    "8.3": {sert: "Comprendre qu'une fonction travaille sur des **copies** évite le bug classique « mon tableau n'a pas changé après l'appel ».",
      cartes: [carte("php8-c-04", "Une variable créée hors d'une fonction est-elle visible dedans ?", "Non (sauf constantes et superglobales) : il faut la passer en paramètre.")]},
    "8.4": {sert: "Le cours demande de toujours typer : les erreurs de type sont détectées tout de suite au lieu de produire un résultat faux.",
      cartes: [carte("php8-c-05", "Activer le typage strict ?", "`declare(strict_types=1);` en toute première ligne du fichier"),
               carte("php8-c-06", "En-tête typé : `aire` prend deux `float`, renvoie un `float` ?", "`function aire(float $l, float $h): float`")]},
    "8.5": {sert: "Les lambdas servent de « critère » passé à une fonction comme `array_filter` : garder les notes ≥ 10, les mots longs…",
      cartes: [carte("php8-c-07", "Une lambda qui teste si une valeur dépasse 5 ?", "`$f = function (int $v): bool { return $v > 5; };`")]},
    "8.6": {sert: "Quand le critère dépend d'une valeur extérieure (un seuil), la lambda doit la **capturer** avec `use`.",
      cartes: [carte("php8-c-08", "Utiliser `$max` (extérieure) dans une fonction anonyme ?", "`function ($v) use ($max) { return $v > $max; }`")]},
  },
  items: {
    "php8-001": {niveau: 1}, "php8-002": {niveau: 2}, "php8-003": {niveau: 2}, "php8-004": {niveau: 2}, "php8-005": {niveau: 2}, "php8-006": {niveau: 2},
    "php8-007": conv("8.2", 2, `<?php
function carre($x) { echo $x * $x; }
$y = carre([[N]]) + 1;
echo " / " . $y;`, T("[[R]]"), "`carre` **affiche** le carré mais ne renvoie rien (`null`) : l'appel écrit le carré, puis `$y` vaut `null + 1` = 1. D'où **[[R]]**. Avec `return $x * $x;`, `$y` vaudrait le carré + 1.", {R: "@question"}),
    "php8-008": {niveau: 2}, "php8-009": {niveau: 3}, "php8-010": {niveau: 3},
    "php8-011": {niveau: 1}, "php8-012": {niveau: 2}, "php8-013": {niveau: 1}, "php8-014": {niveau: 1},
    "php8-015": conv("8.5", 3, `<?php
$f = fn($x) => $x * [[K]];
echo $f([[N]]);`, T("[[R]]"), "`fn($x) => …` est une lambda courte : `$f([[N]])` calcule [[N]] × [[K]] = **[[R]]**.", {R: "@question"}),
    "php8-016": {niveau: 3}, "php8-017": {niveau: 2}, "php8-018": {niveau: 3},
    "php8-019": conv("8.6", 2, `<?php
$m = [[M]];
$t = array_filter([[[L]]], function ($v) use ($m) { return $v > $m; });
echo count($t);`, T("[[R]]"), "`use ($m)` donne accès au seuil ; `array_filter` garde les valeurs strictement supérieures à [[M]] : il en reste **[[R]]**.", {R: "@question"}),
    "php8-020": {niveau: 2},
    "php8-101": EXO({id: "php8-101", notion: "8.2", niveau: 2, origine: "td", source: "Slides, exercice « fonctions sur les tableaux » (slide 48)", titre: "Fonctions sur un tableau", duree: 12,
      enonce: "Le but : découper un programme en fonctions qui **renvoient** leur résultat.\n\nSoit un tableau de nombres `numbers`. Écrire trois fonctions : `calculerMin(array $t)`, `calculerMax(array $t)` et `calculerMoyenne(array $t)`, qui renvoient le minimum, le maximum et la moyenne de `$t` (à la main, sans `min`, `max` ni `array_sum`). Afficher ensuite trois lignes : `min …`, `max …`, `moyenne …`.\nSi `numbers` est vide, afficher `EMPTY`.",
      vars: ["numbers"],
      tests: [t({numbers: [5, 10, -4, 0]}, "min -4\nmax 10\nmoyenne 2.75"), t({numbers: []}, "EMPTY"), t({numbers: [7]}, "min 7\nmax 7\nmoyenne 7"), t({numbers: [3, 9, 6, 2]}, "@auto", {cache: true})],
      exemple: `<?php
function calculerMin(array $t) {
    $min = $t[0];
    for ($i = 1; $i < count($t); $i++) {
        if ($t[$i] < $min) $min = $t[$i];
    }
    return $min;
}
function calculerMax(array $t) {
    $max = $t[0];
    for ($i = 1; $i < count($t); $i++) {
        if ($t[$i] > $max) $max = $t[$i];
    }
    return $max;
}
function calculerMoyenne(array $t) {
    $s = 0;
    foreach ($t as $v) {
        $s += $v;
    }
    return $s / count($t);
}
if (count($numbers) == 0) {
    echo "EMPTY";
} else {
    echo "min " . calculerMin($numbers) . "\\n";
    echo "max " . calculerMax($numbers) . "\\n";
    echo "moyenne " . calculerMoyenne($numbers);
}`,
      depart: "<?php\n// numbers est déjà défini\n\nfunction calculerMin(array $t) {\n    // …\n}\n\n",
      exige: [{motif: "function\\s+calculerMin\\s*\\(", msg: "Écris la fonction calculerMin."}, {motif: "function\\s+calculerMax\\s*\\(", msg: "Écris la fonction calculerMax."}, {motif: "function\\s+calculerMoyenne\\s*\\(", msg: "Écris la fonction calculerMoyenne."}, {motif: "return", msg: "Les fonctions renvoient leur résultat avec return."}],
      interdit: [{motif: "\\b(min|max|array_sum)\\s*\\(", msg: "À la main : sans min, max ni array_sum."}],
      guidage: "Chaque fonction reprend un algorithme déjà vu (min, max, moyenne) et se termine par `return`. Le programme principal appelle les trois et affiche.",
      raisonnement: "Une fonction reçoit le tableau en paramètre et **renvoie** son résultat : elle n'affiche rien. Le minimum est celui de l'exo « min / max » (départ `$t[0]`), la moyenne celle de l'exo « moyenne ». Le programme principal teste le cas vide (les fonctions ne sont pas appelées : `$t[0]` n'existerait pas), puis affiche les trois valeurs renvoyées.",
      etapes: [
        {plan: "calculerMin", consigne: "Écris `calculerMin`, puis affiche seulement `min …` pour vérifier. (Le test sera complet à l'étape suivante.)", question: "Instruction qui termine la fonction ?", guide: true,
          rep: {type: "texte", motif: "^\\s*return\\s+\\$min\\s*;?\\s*$", exemple: "return $min;"}, indices: ["La fonction ne doit rien afficher."], corrige: "`return $min;` : la valeur est renvoyée à l'appelant."},
        {plan: "Les trois fonctions", tests: [0, 2], poids: 3, indices: ["`calculerMax` est `calculerMin` avec `>`.", "`calculerMoyenne` : somme dans une boucle, puis `return $s / count($t);`"],
          corrige: "```php\nfunction calculerMax(array $t) {\n    $max = $t[0];\n    for ($i = 1; $i < count($t); $i++) {\n        if ($t[$i] > $max) $max = $t[$i];\n    }\n    return $max;\n}\nfunction calculerMoyenne(array $t) {\n    $s = 0;\n    foreach ($t as $v) {\n        $s += $v;\n    }\n    return $s / count($t);\n}\necho \"min \" . calculerMin($numbers) . \"\\n\";\necho \"max \" . calculerMax($numbers) . \"\\n\";\necho \"moyenne \" . calculerMoyenne($numbers);\n```"},
        {plan: "Tableau vide", tests: [1], poids: 1, indices: ["Teste `count($numbers) == 0` **avant** d'appeler les fonctions."], corrige: "`if (count($numbers) == 0) { echo \"EMPTY\"; } else { … }`"},
      ]}),
    "php8-102": EXO({id: "php8-102", notion: "8.2", niveau: 2, origine: "td", source: "Slides, exercice « fonctions sur les tableaux » (slide 48)", titre: "Trier sans sort, dans une fonction", duree: 12,
      enonce: "Soit un tableau `numbers`. Écrire une fonction `trierDecroissant(array $t): array` qui **renvoie** le tableau trié par ordre décroissant, sans fonction de tri. Afficher le résultat entre crochets, valeurs séparées par `, `.\nSi `numbers` est vide, afficher `EMPTY`.",
      vars: ["numbers"],
      tests: [t({numbers: [5, 10, -4, 0]}, "[10, 5, 0, -4]"), t({numbers: []}, "EMPTY"), t({numbers: [1, 1, 2]}, "[2, 1, 1]"), t({numbers: [3.5, -2, 8]}, "@auto", {cache: true})],
      exemple: `<?php
function trierDecroissant(array $t): array {
    $n = count($t);
    for ($i = 0; $i < $n - 1; $i++) {
        for ($j = 0; $j < $n - 1 - $i; $j++) {
            if ($t[$j] < $t[$j + 1]) {
                $tmp = $t[$j];
                $t[$j] = $t[$j + 1];
                $t[$j + 1] = $tmp;
            }
        }
    }
    return $t;
}
if (count($numbers) == 0) {
    echo "EMPTY";
} else {
    echo "[" . implode(", ", trierDecroissant($numbers)) . "]";
}`,
      depart: "<?php\n// numbers est déjà défini\n\nfunction trierDecroissant(array $t): array {\n    // …\n}\n\n",
      exige: [{motif: "function\\s+trierDecroissant\\s*\\(", msg: "Écris la fonction trierDecroissant."}, {motif: "return\\s+\\$\\w+", msg: "La fonction renvoie le tableau trié."}], interdit: SANS_TRI,
      guidage: "Le tri à bulles de l'exo « Tableau & tri », avec la comparaison inversée, dans une fonction qui renvoie `$t`.",
      raisonnement: "Le tableau passé en paramètre est une **copie** : la fonction peut le trier librement, mais doit le **renvoyer** pour que l'appelant récupère le résultat. Pour un ordre décroissant, on échange quand `$t[$j] < $t[$j + 1]` (la plus petite valeur descend vers la fin).",
      etapes: [
        {plan: "Le sens de l'échange", consigne: "Pour un tri **décroissant**, on échange `$t[$j]` et `$t[$j + 1]` quand… ?", question: "Condition ?", guide: true,
          rep: {type: "texte", motif: "^\\s*\\(?\\s*(\\$t\\[\\s*\\$j\\s*\\]\\s*<\\s*\\$t\\[\\s*\\$j\\s*\\+\\s*1\\s*\\]|\\$t\\[\\s*\\$j\\s*\\+\\s*1\\s*\\]\\s*>\\s*\\$t\\[\\s*\\$j\\s*\\])\\s*\\)?\\s*$", exemple: "$t[$j] < $t[$j + 1]"},
          indices: ["La plus grande doit passer devant."], corrige: "`$t[$j] < $t[$j + 1]` : la plus petite des deux part vers la fin."},
        {plan: "La fonction", tests: [0, 2], poids: 3, indices: ["Reprends le tri à bulles et termine par `return $t;`.", "`echo \"[\" . implode(\", \", trierDecroissant($numbers)) . \"]\";`"],
          corrige: "```php\nfunction trierDecroissant(array $t): array {\n    $n = count($t);\n    for ($i = 0; $i < $n - 1; $i++) {\n        for ($j = 0; $j < $n - 1 - $i; $j++) {\n            if ($t[$j] < $t[$j + 1]) {\n                $tmp = $t[$j];\n                $t[$j] = $t[$j + 1];\n                $t[$j + 1] = $tmp;\n            }\n        }\n    }\n    return $t;\n}\n```"},
        {plan: "Tableau vide", tests: [1], poids: 1, indices: ["`count($numbers) == 0`"], corrige: "`if (count($numbers) == 0) { echo \"EMPTY\"; } else { … }`"},
      ]}),
    "php8-103": EXO({id: "php8-103", notion: "8.4", niveau: 2, titre: "La moyenne typée", duree: 10,
      enonce: "Le but : écrire des fonctions typées.\n\nSoit un tableau de notes `notes`. Avec `declare(strict_types=1);`, écrire `moyenne(array $notes): float` et `mention(float $m): string`, qui renvoie `TB` (≥ 16), `B` (≥ 14), `AB` (≥ 12), `Passable` (≥ 10) ou `Ajourné`. Afficher la moyenne puis la mention, séparées par un espace.\nSi `notes` est vide, afficher `EMPTY`.",
      vars: ["notes"],
      tests: [t({notes: [12, 15]}, "13.5 AB"), t({notes: [16, 18, 17]}, "17 TB"), t({notes: [8, 11]}, "9.5 Ajourné"), t({notes: []}, "EMPTY"), t({notes: [10, 10, 10]}, "@auto", {cache: true})],
      exemple: `<?php
declare(strict_types=1);

function moyenne(array $notes): float {
    $s = 0;
    foreach ($notes as $n) {
        $s += $n;
    }
    return $s / count($notes);
}
function mention(float $m): string {
    if ($m >= 16) return "TB";
    if ($m >= 14) return "B";
    if ($m >= 12) return "AB";
    if ($m >= 10) return "Passable";
    return "Ajourné";
}
if (count($notes) == 0) {
    echo "EMPTY";
} else {
    $m = moyenne($notes);
    echo $m . " " . mention($m);
}`,
      depart: "<?php\ndeclare(strict_types=1);\n// notes est déjà défini\n\n",
      exige: [{motif: "function\\s+moyenne\\s*\\(\\s*array\\s+\\$\\w+\\s*\\)\\s*:\\s*float", msg: "En-tête attendu : function moyenne(array $notes): float"}, {motif: "function\\s+mention\\s*\\(\\s*float\\s+\\$\\w+\\s*\\)\\s*:\\s*string", msg: "En-tête attendu : function mention(float $m): string"}],
      guidage: "Deux fonctions typées ; la mention se décide par une suite de `if` du plus haut seuil au plus bas, chacun avec son `return`.",
      raisonnement: "`moyenne` additionne et divise : elle renvoie un `float`. `mention` teste les seuils **du plus haut au plus bas** : le premier vrai renvoie sa mention et quitte la fonction (`return`), donc pas besoin d'`elseif`. Avec `strict_types`, appeler `mention` avec autre chose qu'un nombre déclencherait une `TypeError`. Note : un `int` est accepté là où un `float` est attendu.",
      etapes: [
        {plan: "Le type de retour de mention", consigne: "Quel type de retour pour `mention` ?", question: "Type ?", guide: true, rep: T("string"), indices: ["Elle renvoie un texte comme `AB`."], corrige: "`string`."},
        {plan: "La moyenne", tests: [0, 1], poids: 2, indices: ["`function moyenne(array $notes): float { … return $s / count($notes); }`"],
          corrige: "```php\nfunction moyenne(array $notes): float {\n    $s = 0;\n    foreach ($notes as $n) {\n        $s += $n;\n    }\n    return $s / count($notes);\n}\n```"},
        {plan: "La mention", tests: [0, 1, 2], poids: 2, indices: ["Du plus haut seuil au plus bas : `if ($m >= 16) return \"TB\";` …"],
          corrige: "```php\nfunction mention(float $m): string {\n    if ($m >= 16) return \"TB\";\n    if ($m >= 14) return \"B\";\n    if ($m >= 12) return \"AB\";\n    if ($m >= 10) return \"Passable\";\n    return \"Ajourné\";\n}\n```"},
        {plan: "Tableau vide", tests: [3], poids: 1, indices: ["`count($notes) == 0`"], corrige: "`if (count($notes) == 0) { echo \"EMPTY\"; } else { … }`"},
      ]}),
    "php8-104": EXO({id: "php8-104", notion: "8.6", niveau: 2, titre: "Filtrer avec une closure", duree: 7,
      enonce: "Soit un tableau `numbers` et un seuil `threshold`. Avec `array_filter` et une fonction anonyme qui **capture** `threshold`, garder les valeurs strictement supérieures au seuil. Afficher le résultat entre crochets, valeurs séparées par `, ` (tableau vide : `[]`).",
      vars: ["numbers", "threshold"],
      tests: [t({numbers: [1, 2, 3, 4, 5, 6, 7], threshold: 2}, "[3, 4, 5, 6, 7]"), t({numbers: [12, 7, 15, 9], threshold: 10}, "[12, 15]"), t({numbers: [1, 2], threshold: 5}, "[]"), t({numbers: [-3, 0, 3], threshold: 0}, "@auto", {cache: true})],
      exemple: `<?php
$garder = function ($v) use ($threshold) {
    return $v > $threshold;
};
$resultat = array_filter($numbers, $garder);
echo "[" . implode(", ", $resultat) . "]";`,
      depart: "<?php\n// numbers et threshold sont déjà définis\n\n",
      exige: [{motif: "array_filter\\s*\\(", msg: "Utilise array_filter."}, {motif: "use\\s*\\(\\s*\\$threshold\\s*\\)", msg: "La fonction anonyme doit capturer $threshold avec use."}],
      guidage: "Une fonction anonyme qui renvoie `true` pour les valeurs à garder ; `use ($threshold)` pour y avoir accès.",
      raisonnement: "`array_filter($t, $f)` appelle `$f` sur chaque valeur et garde celles pour lesquelles elle renvoie `true`. Dans la fonction anonyme, `$threshold` (définie dehors) n'existe pas : `use ($threshold)` la capture. `implode` ignore les indices conservés par `array_filter`.",
      etapes: [
        {plan: "La closure", consigne: "Écris la fonction anonyme qui renvoie `true` quand `$v` dépasse `$threshold`.", question: "Fonction anonyme ?", guide: true,
          rep: {type: "texte", motif: "function\\s*\\(\\s*(int\\s+|float\\s+)?\\$v\\s*\\)\\s*use\\s*\\(\\s*\\$threshold\\s*\\)\\s*(:\\s*bool\\s*)?\\{\\s*return\\s+\\$v\\s*>\\s*\\$threshold\\s*;?\\s*\\}", exemple: "function ($v) use ($threshold) { return $v > $threshold; }"},
          indices: ["`use (…)` se place entre les paramètres et l'accolade."], corrige: "`function ($v) use ($threshold) { return $v > $threshold; }`"},
        {plan: "Filtrer et afficher", tests: [0, 1, 2], poids: 3, indices: ["`$resultat = array_filter($numbers, $garder);`"],
          corrige: "```php\n$garder = function ($v) use ($threshold) {\n    return $v > $threshold;\n};\n$resultat = array_filter($numbers, $garder);\necho \"[\" . implode(\", \", $resultat) . \"]\";\n```"},
      ]}),
  },
  ajouter: [
    LIT("php8-q-01", "8.1", 1, `<?php
function salut($nom) {
    echo "Salut $nom ";
}
salut("Léa");
salut("Tom");`, "La fonction est appelée deux fois, avec un argument différent à chaque appel.\n- *Salut Léa* : le 2e appel s'exécute aussi.\n- *$nom* : guillemets doubles, la variable est remplacée.",
      ["`Salut Léa`", "`Salut $nom Salut $nom`", "Rien : la fonction n'est pas appelée"]),
    Q("php8-q-02", "8.1", 2, err(`<?php
function double($x) {
    return $x * 2;
}
echo double();`), C("L'appel ne donne pas d'argument alors que `$x` est obligatoire", "`return` doit être remplacé par `echo`", "Il faut appeler `function double(5)`", "Une fonction ne peut pas s'appeler `double`"),
      "`double()` est appelée sans argument : *ArgumentCountError*. Il faut `double(5)`, ou une valeur par défaut `$x = 0`.\n- `return` est le bon choix (on affiche avec `echo` à l'appel).\n- On n'écrit `function` qu'à la définition.\n- `double` n'est pas un mot réservé en PHP."),
    LIT("php8-q-03", "8.1", 2, `<?php
function f($a, $b = 10) {
    return $a + $b;
}
echo f(1) . " " . f(1, 2);`, "Sans 2e argument, `$b` prend sa valeur par défaut (10) ; avec, il la remplace.\n- *11 12* : le 2e appel donne `$b = 2`.\n- *1 3* : la valeur par défaut est bien utilisée.",
      ["`11 12`", "`1 3`", "`3 3`"]),
    LIT("php8-q-04", "8.2", 2, `<?php
function test($n) {
    if ($n > 0) {
        return "positif";
    }
    echo "fin ";
    return "négatif";
}
echo test(5);`, "`return` **quitte** la fonction : avec 5, on renvoie `positif` et la suite (`echo \"fin \"`) n'est jamais exécutée.",
      ["`fin positif`", "`positif négatif`", "`fin négatif`"]),
    LIT("php8-q-05", "8.2", 2, `<?php
function carre($x) {
    return $x * $x;
}
echo carre(carre(2));`, "L'appel intérieur se fait d'abord : `carre(2)` = 4, puis `carre(4)` = 16.\n- *4* : il y a deux appels.\n- *8* : c'est le carré, pas le double.",
      ["`4`", "`8`", "`44`"]),
    LIT("php8-q-06", "8.3", 2, `<?php
$x = 5;
function f() {
    $x = 10;
}
f();
echo $x;`, "Le `$x` de la fonction est une **autre** variable, locale : le `$x` du programme garde 5.\n- *10* : la fonction ne voit pas (et ne modifie pas) les variables extérieures.",
      ["`10`", "Rien", "`510`"]),
    LIT("php8-q-07", "8.3", 2, `<?php
function inc($n) {
    $n++;
    return $n;
}
$a = 1;
$b = inc($a);
echo $a . $b;`, "La fonction reçoit une **copie** de `$a` : `$a` reste 1, `$b` reçoit la valeur renvoyée, 2.\n- *22* : `$a` n'est pas modifié (pas de `&`).",
      ["`22`", "`11`", "`21`"]),
    Q("php8-q-08", "8.3", 1, "Une variable `$total` est créée **dans** une fonction. Peut-on l'afficher en dehors, après l'appel ?",
      C("Non : elle n'existe que dans la fonction ; il faut la renvoyer avec `return`", "Oui : toutes les variables sont globales en PHP", "Oui, si on l'écrit en majuscules", "Seulement si la fonction a été appelée deux fois"),
      "Les variables d'une fonction sont **locales** : elles disparaissent à la fin de l'appel. On récupère un résultat avec `return` (et `$t = f();`).\n- PHP n'a pas de variables globales par défaut dans les fonctions.\n- La casse ne change pas la portée."),
    Q("php8-q-09", "8.4", 2, "Avec `declare(strict_types=1);`, que fait `function f(int $x): int { return $x * 2; }` appelée par `f(\"3\")` ?",
      C("Une `TypeError` : `\"3\"` n'est pas un `int`", "Elle renvoie 6", "Elle renvoie `\"33\"`", "Elle renvoie 0"),
      "En mode strict, PHP refuse de convertir : une chaîne n'est pas un entier, même si elle en a l'air.\n- *6* : c'est ce qui se passe **sans** `strict_types`.\n- *\"33\"* / *0* : jamais, le type est vérifié avant l'exécution."),
    Q("php8-q-10", "8.4", 2, err(`<?php
declare(strict_types=1);
function moyenne(array $t): float {
    return array_sum($t) / count($t);
}
echo moyenne(12, 15);`), C("On passe deux entiers au lieu d'un tableau : il faut `moyenne([12, 15])`", "`float` n'est pas un type valide", "`declare` doit être placé après la fonction", "`array_sum` n'existe pas"),
      "`moyenne` attend **un** paramètre de type `array` : `moyenne(12, 15)` lui donne un `int` (*TypeError*).\n- `float` est un type valide.\n- `declare(strict_types=1)` doit être la **première** instruction.\n- `array_sum` existe (somme d'un tableau)."),
    LIT("php8-q-11", "8.5", 1, `<?php
$plus = function ($a, $b) {
    return $a + $b;
};
echo $plus(2, 3);`, "Une fonction anonyme rangée dans une variable s'appelle avec des parenthèses : `$plus(2, 3)` renvoie 5.\n- *23* : `+` additionne.\n- *Erreur* : une variable peut contenir une fonction.",
      ["`23`", "`$plus`", "Une erreur : une variable ne peut pas contenir une fonction"]),
    LIT("php8-q-12", "8.5", 2, `<?php
$t = array_filter([3, 8, 1, 12], function ($v) { return $v > 5; });
echo count($t);`, "`array_filter` garde les valeurs pour lesquelles la fonction renvoie `true` : 8 et 12.\n- *4* : `array_filter` enlève les autres.\n- *2* valeurs, pas les indices.",
      ["`4`", "`3`", "`1`"]),
    LIT("php8-q-13", "8.6", 3, `<?php
$comparator = function ($max) {
    return function ($value) use ($max) {
        return $value > $max;
    };
};
$t = array_filter([1, 2, 3, 4, 5, 6, 7], $comparator(4));
echo count($t);`, "C'est l'exemple du cours : `$comparator(4)` **fabrique** une fonction qui garde les valeurs > 4 (5, 6, 7). Le 4 est capturé par `use ($max)`.",
      ["`4`", "`7`", "`0`"]),
    Q("php8-q-14", "8.6", 1, "À quoi sert `use ($max)` dans `function ($v) use ($max) { … }` ?",
      C("À rendre la variable extérieure `$max` visible dans la fonction anonyme", "À déclarer un paramètre de plus", "À importer un fichier nommé max", "À rendre `$max` modifiable partout"),
      "Une fonction anonyme ne voit pas les variables extérieures : `use` en **capture** une copie.\n- Les paramètres sont entre les premières parenthèses.\n- `use` n'importe aucun fichier ici.\n- La copie capturée ne modifie pas `$max` dehors."),
    Q("php8-q-15", "8.6", 3, lit(`<?php
$seuil = 10;
$f = function ($v) use ($seuil) { return $v >= $seuil; };
$seuil = 0;
var_dump($f(5));`), T("bool(false)"),
      "`use` copie la valeur **au moment où la fonction est créée** (10) ; changer `$seuil` ensuite n'y fait rien : 5 >= 10 est faux.", {verif: "sortie"}),
    Q("php8-q-16", "8.6", 2, err(`<?php
$min = 3;
$t = array_filter([1, 5, 7], function ($v) { return $v > $min; });`), C("Il manque `use ($min)` : `$min` n'existe pas dans la fonction", "`array_filter` attend la fonction en premier", "Une fonction anonyme ne peut pas avoir de paramètre", "Il faut un `;` après l'accolade de la fonction, avant `)`"),
      "Sans `use ($min)`, `$min` est inconnue dans la fonction (*Undefined variable*) et vaut `null` : la comparaison est fausse.\n- `array_filter(tableau, fonction)` : l'ordre est bon.\n- Une fonction anonyme a des paramètres comme les autres.\n- Pas de `;` à l'intérieur de l'appel."),
    EXO({id: "php8-105", notion: "8.1", niveau: 1, titre: "Puissance", duree: 5,
      enonce: "Soit deux entiers `base` et `exponent`. Écrire une fonction `puissance(int $base, int $exp): int` qui calcule `base` à la puissance `exp` avec une boucle (sans `**` ni `pow`), et afficher son résultat.\nSi `exponent` est négatif, afficher `ERROR`.",
      vars: ["base", "exponent"],
      tests: [t({base: 2, exponent: 10}, "1024"), t({base: 5, exponent: 0}, "1"), t({base: -3, exponent: 3}, "-27"), t({base: 2, exponent: -1}, "ERROR"), t({base: 7, exponent: 2}, "@auto", {cache: true})],
      exemple: `<?php
function puissance(int $base, int $exp): int {
    $r = 1;
    for ($i = 0; $i < $exp; $i++) {
        $r *= $base;
    }
    return $r;
}
if ($exponent < 0) {
    echo "ERROR";
} else {
    echo puissance($base, $exponent);
}`,
      depart: "<?php\n// base et exponent sont déjà définis\n\nfunction puissance(int $base, int $exp): int {\n    // …\n}\n\n",
      exige: [{motif: "function\\s+puissance\\s*\\(", msg: "Écris la fonction puissance."}], interdit: [{motif: "\\*\\*|pow\\s*\\(", msg: "Avec une boucle : sans ** ni pow."}],
      guidage: "Un résultat qui part de 1 et qu'on multiplie `exp` fois par la base.",
      raisonnement: "`base^exp` = base × base × … (`exp` fois). On part de 1 (le neutre de la multiplication, et la bonne réponse pour `exp = 0`) et on multiplie `exp` fois. La fonction renvoie le résultat ; le programme principal gère le cas `ERROR` avant de l'appeler.",
      etapes: [
        {plan: "Le départ", consigne: "Par quelle valeur initialiser le résultat `$r` ?", question: "Valeur ?", guide: true, rep: T("1"), indices: ["Avec 0, toute multiplication donne 0."], corrige: "**1** : c'est aussi le résultat pour un exposant nul."},
        {plan: "La fonction", tests: [0, 1, 2], poids: 3, indices: ["`for ($i = 0; $i < $exp; $i++) { $r *= $base; }` puis `return $r;`"],
          corrige: "```php\nfunction puissance(int $base, int $exp): int {\n    $r = 1;\n    for ($i = 0; $i < $exp; $i++) {\n        $r *= $base;\n    }\n    return $r;\n}\n```"},
        {plan: "Exposant négatif", tests: [3], poids: 1, indices: ["Dans le programme principal, avant l'appel."], corrige: "`if ($exponent < 0) { echo \"ERROR\"; } else { echo puissance($base, $exponent); }`"},
      ]}),
    EXO({id: "php8-106", notion: "8.5", niveau: 3, titre: "Classement des élèves", duree: 8,
      enonce: "Soit `students`, une liste d'élèves `['nom' => …, 'moy' => …]`. Afficher les élèves du meilleur au moins bon, un par ligne, au format `nom (moyenne)`. Utiliser `usort` avec une fonction anonyme (et l'opérateur `<=>`).\nSi la liste est vide, afficher `EMPTY`.",
      vars: ["students"],
      tests: [t({students: [{nom: "Tom", moy: 8}, {nom: "Léa", moy: 15}, {nom: "Inès", moy: 12}]}, "Léa (15)\nInès (12)\nTom (8)"), t({students: []}, "EMPTY"), t({students: [{nom: "A", moy: 10}]}, "A (10)"),
              t({students: [{nom: "B", moy: 9.5}, {nom: "C", moy: 17}]}, "@auto", {cache: true})],
      exemple: `<?php
if (count($students) == 0) {
    echo "EMPTY";
} else {
    usort($students, function ($a, $b) {
        return $b['moy'] <=> $a['moy'];
    });
    foreach ($students as $e) {
        echo $e['nom'] . " (" . $e['moy'] . ")\\n";
    }
}`,
      depart: "<?php\n// students est déjà défini\n\n",
      exige: [{motif: "usort\\s*\\(", msg: "Utilise usort."}],
      guidage: "`usort` trie avec une fonction de comparaison : elle reçoit deux élèves et renvoie un nombre négatif, nul ou positif.",
      raisonnement: "`usort($t, $f)` trie `$t` sur place en appelant `$f($a, $b)` : un résultat négatif met `$a` avant `$b`. `$a['moy'] <=> $b['moy']` trie par moyenne croissante ; on inverse (`$b <=> $a`) pour avoir le meilleur en tête. Hors des slides : la notion de fonction de comparaison va au-delà du cours.",
      etapes: [
        {plan: "Le sens", consigne: "Pour trier du **meilleur** au moins bon, la fonction renvoie `$a['moy'] <=> $b['moy']` ou `$b['moy'] <=> $a['moy']` ?", question: "Laquelle ?", guide: true,
          rep: {type: "texte", motif: "^\\s*\\$b\\[\\s*['\"]moy['\"]\\s*\\]\\s*<=>\\s*\\$a\\[\\s*['\"]moy['\"]\\s*\\]\\s*;?\\s*$", exemple: "$b['moy'] <=> $a['moy']"},
          indices: ["`$a <=> $b` donne l'ordre croissant."], corrige: "`$b['moy'] <=> $a['moy']` : l'ordre décroissant."},
        {plan: "Trier et afficher", tests: [0, 2], poids: 3, indices: ["`usort($students, function ($a, $b) { return $b['moy'] <=> $a['moy']; });`"],
          corrige: "```php\nusort($students, function ($a, $b) {\n    return $b['moy'] <=> $a['moy'];\n});\nforeach ($students as $e) {\n    echo $e['nom'] . \" (\" . $e['moy'] . \")\\n\";\n}\n```"},
        {plan: "Liste vide", tests: [1], poids: 1, indices: ["`count($students) == 0`"], corrige: "`if (count($students) == 0) { echo \"EMPTY\"; } else { … }`"},
      ]}),
  ],
};

export default {module: "php", chapitres: {"php-8-fonctions": ch8}};

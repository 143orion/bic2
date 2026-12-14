/* Brique 3 du module PHP : Tableaux (ch. 6 et 7). Réécriture du 15 déc. 2026. */
import {code, C, CM, T, Q, LIT, EXO, t} from "./outils.mjs";

const B = "php-b-tableaux";
const carte = (id, recto, verso) => ({id, recto, verso});
const lit = src => "Qu'affiche ce code ?\n" + code(src);
const err = src => "Quelle est l'erreur dans ce code ?\n" + code(src);
const conv = (notion, niveau, src, rep, corrige, calcul) => ({forme: "question", niveau, enonce: null, verif: "sortie", calcul,
  etapes: [{notions: [notion], question: lit(src), rep, corrige}]});
const NUM = "<?php\n// numbers et size sont déjà définis\n\n";
const MAT = "<?php\n// matrix, nbRow et nbCol sont déjà définis\n\n";
const SANS_TRI = [{motif: "\\b(sort|rsort|usort|asort|arsort|ksort|krsort|uasort|uksort|array_multisort)\\s*\\(", msg: "Il est interdit d'utiliser une fonction de tri."}];

const ch6 = {
  briques: [{id: B, titre: "Tableaux", notions: ["6.1", "6.2", "6.3", "6.4", "6.5", "6.6", "7.1", "7.2", "7.3", "7.4"]}],
  retirerBriques: ["php-6-tableaux-b-01"],
  brique: B,
  notions: {
    "6.1": {sert: "La moitié des exos du prof reçoivent un tableau `numbers` : lire `$numbers[$i]` et connaître sa taille est le point de départ.",
      cartes: [carte("php6-c-01", "Indice de la première et de la dernière case de `$t` ?", "`0` et `count($t) - 1`"), carte("php6-c-02", "Ajouter une valeur à la fin de `$t` ?", "`$t[] = $valeur;`")]},
    "6.2": {sert: "Min, max, moyenne, tri : chacun commence par un parcours du tableau, avec `for` (on a besoin de l'indice) ou `foreach` (seulement les valeurs).",
      cartes: [carte("php6-c-03", "Parcourir `$t` avec indice et valeur ?", "`foreach ($t as $i => $v)` (ou `for ($i = 0; $i < count($t); $i++)`)")]},
    "6.3": {sert: "Afficher un tableau au format attendu (`[1, 2, 3]`) ou découper une ligne `a;b;c` se fait avec `implode` et `explode`.",
      cartes: [carte("php6-c-04", "`explode(\",\", \"a,b\")` et `implode(\"-\", [\"a\", \"b\"])` ?", "`[\"a\", \"b\"]` (un tableau) et `\"a-b\"` (une chaîne)")]},
    "6.4": {sert: "Les fonctions toutes faites (`count`, `in_array`, `sort`…) servent partout, sauf quand l'exo les interdit pour te faire écrire l'algorithme.",
      cartes: [carte("php6-c-05", "`sort($t)` renvoie-t-il le tableau trié ?", "Non : il trie `$t` **sur place** et renvoie `true`.")]},
    "6.5": {sert: "Min / max, moyenne et tri à bulles écrits à la main sont exactement les exos types du prof sur les tableaux.",
      cartes: [carte("php6-c-06", "Initialiser `$min` pour chercher le minimum de `$t` ?", "`$min = $t[0];` (jamais 0 : faux si toutes les valeurs sont positives)"),
               carte("php6-c-07", "Tri à bulles croissant : quand échanger `$t[$j]` et `$t[$j + 1]` ?", "Quand `$t[$j] > $t[$j + 1]`")], methode: "php6-103"},
    "6.6": {sert: "Les exos « tableau 2D » et « produit matriciel » parcourent une matrice avec deux boucles imbriquées : lignes puis colonnes.",
      cartes: [carte("php6-c-08", "Nombre de lignes et de colonnes d'une matrice `$m` ?", "`count($m)` et `count($m[0])`"), carte("php6-c-09", "Case ligne `i`, colonne `j` ?", "`$m[$i][$j]`")], methode: "php6-107"},
  },
  items: {
    "php6-001": conv("6.1", 1, `<?php
$t = [[L]];
echo $t[[[I]]];`, T("[[R]]"), "Les indices commencent à **0** : `$t[[[I]]]` est la case n° [[I]] en partant de 0, soit **[[R]]**.", {R: "@question"}),
    "php6-002": {niveau: 1}, "php6-003": {niveau: 1}, "php6-004": {niveau: 2},
    "php6-005": conv("6.2", 2, `<?php
$t = [[L]];
$s = 0;
foreach ($t as $v) {
    $s += $v;
}
echo $s;`, T("[[S]]"), "`foreach` passe sur chaque valeur et l'ajoute à `$s` : la somme vaut **[[S]]**.", {S: "@question"}),
    "php6-006": {niveau: 2}, "php6-007": {niveau: 1}, "php6-008": {niveau: 2},
    "php6-009": conv("6.3", 2, `<?php
echo count(explode("[[SEP]]", "[[CH]]"));`, T("[[N]]"), "`explode` coupe la chaîne à chaque `[[SEP]]` : on obtient **[[N]]** morceaux (un de plus que de séparateurs).", {N: "@question"}),
    "php6-010": {niveau: 1}, "php6-011": {niveau: 2}, "php6-012": {niveau: 2},
    "php6-013": conv("6.4", 2, `<?php
$t = [[L]];
echo max($t) - min($t);`, T("[[R]]"), "`max($t)` donne la plus grande valeur, `min($t)` la plus petite : leur écart est **[[R]]**.", {R: "@question"}),
    "php6-014": {niveau: 3}, "php6-015": {niveau: 3}, "php6-016": {niveau: 2},
    "php6-017": {niveau: 2}, "php6-018": {niveau: 1}, "php6-019": {niveau: 3},
    "php6-020": conv("6.6", 2, `<?php
$m = [[M]];
echo $m[[[I]]][[[J]]];`, T("[[R]]"), "Le 1er indice choisit la **ligne** (à partir de 0), le 2e la **colonne** : **[[R]]**.", {R: "@question"}),
    "php6-021": {niveau: 1}, "php6-022": {niveau: 1},
    "php6-101": EXO({id: "php6-101", notion: "6.3", niveau: 2, titre: "Liste de courses", duree: 6,
      enonce: "Soit une entrée `list`, une chaîne d'articles séparés par des virgules (ex. `pain,lait,oeufs`). Afficher `N article(s) : ` suivi des articles **triés par ordre alphabétique**, séparés par `, `.\nSi `list` est vide, afficher `EMPTY`.",
      vars: ["list"],
      tests: [t({list: "pain,lait,oeufs"}, "3 article(s) : lait, oeufs, pain"), t({list: "beurre"}, "1 article(s) : beurre"), t({list: ""}, "EMPTY"), t({list: "thé,café,riz,ail"}, "@auto", {cache: true})],
      exemple: `<?php
if ($list == "") {
    echo "EMPTY";
} else {
    $articles = explode(",", $list);
    sort($articles);
    echo count($articles) . " article(s) : " . implode(", ", $articles);
}`,
      depart: "<?php\n// list est déjà défini\n\n",
      guidage: "`explode` pour passer de la chaîne au tableau, `sort` pour trier, `count` pour compter, `implode` pour réécrire.",
      raisonnement: "La chaîne devient un tableau avec `explode(\",\", $list)`. `sort` le trie sur place (il ne renvoie pas le tableau trié). `count` donne le nombre d'articles et `implode(\", \", …)` les recolle avec le bon séparateur. Attention : `explode` sur une chaîne vide donne un tableau d'**une** case vide, d'où le test `EMPTY` en premier.",
      etapes: [
        {plan: "Découper", consigne: "Que donne `count(explode(\",\", \"\"))` ?", question: "Résultat ?", guide: true, rep: T("1"),
          indices: ["`explode` renvoie toujours au moins une case."], corrige: "**1** : `explode` renvoie `[\"\"]`. Il faut donc tester la chaîne vide à part."},
        {plan: "Trier et afficher", tests: [0, 1], poids: 3,
          indices: ["`$articles = explode(\",\", $list); sort($articles);`", "`echo count($articles) . \" article(s) : \" . implode(\", \", $articles);`"],
          corrige: "```php\n$articles = explode(\",\", $list);\nsort($articles);\necho count($articles) . \" article(s) : \" . implode(\", \", $articles);\n```"},
        {plan: "Liste vide", tests: [2], poids: 1, indices: ["`if ($list == \"\")` avant tout."], corrige: "`if ($list == \"\") { echo \"EMPTY\"; } else { … }`"},
      ]}),
    "php6-102": EXO({id: "php6-102", notion: "6.3", niveau: 1, titre: "Afficher un tableau", duree: 3,
      enonce: "Soit un tableau `numbers`, l'afficher entre crochets, valeurs séparées par `, ` (comme `[5, 10, -4]`).\nSi `numbers` est vide, afficher `[]`.",
      vars: ["numbers"],
      tests: [t({numbers: [5, 10, -4, 0]}, "[5, 10, -4, 0]"), t({numbers: [7]}, "[7]"), t({numbers: []}, "[]"), t({numbers: [1.5, 2]}, "@auto", {cache: true})],
      exemple: `<?php
echo "[" . implode(", ", $numbers) . "]";`,
      depart: "<?php\n// numbers est déjà défini\n\n",
      guidage: "`implode` colle les valeurs avec le séparateur ; il ne reste qu'à ajouter les crochets.",
      raisonnement: "`implode(\", \", $numbers)` met `, ` **entre** les valeurs (pas après la dernière) et renvoie une chaîne vide pour un tableau vide : les crochets autour suffisent pour tous les cas. C'est le format de sortie de l'exo « Tableau & tri ».",
      etapes: [
        {plan: "Le format", tests: [0, 1, 2], poids: 3, indices: ["`implode(\", \", $numbers)`", "`echo \"[\" . implode(\", \", $numbers) . \"]\";`"],
          corrige: "```php\necho \"[\" . implode(\", \", $numbers) . \"]\";\n```"},
      ]}),
    "php6-103": EXO({id: "php6-103", notion: "6.5", niveau: 2, origine: "td", source: "Exo type du prof « Tableau & tri »", titre: "Tableau & tri", duree: 12,
      enonce: "Soit un tableau de réels `numbers` et `size` représentant la taille du tableau, trier le tableau par ordre croissant. Vous pouvez utiliser un tri à bulle ou un tri par insertion.\nSi `numbers` est vide, afficher `EMPTY`.\n\n**Il est interdit d'utiliser une fonction de tri.**\n\nAffichage : le tableau trié entre crochets, valeurs séparées par `, `.",
      vars: ["size", "numbers"],
      tests: [t({size: 3, numbers: [100, 10.8, -50.2]}, "[-50.2, 10.8, 100]"), t({size: 0, numbers: []}, "EMPTY"), t({size: 5, numbers: [3, 1, 2, 3, -1]}, "[-1, 1, 2, 3, 3]"),
              t({size: 1, numbers: [4]}, "[4]"), t({size: 6, numbers: [9, 8, 7, 6, 5, 4]}, "@auto", {cache: true})],
      exemple: `<?php
if ($size == 0) {
    echo "EMPTY";
} else {
    for ($i = 0; $i < $size - 1; $i++) {
        for ($j = 0; $j < $size - 1 - $i; $j++) {
            if ($numbers[$j] > $numbers[$j + 1]) {
                $tmp = $numbers[$j];
                $numbers[$j] = $numbers[$j + 1];
                $numbers[$j + 1] = $tmp;
            }
        }
    }
    echo "[" . implode(", ", $numbers) . "]";
}`,
      depart: NUM, interdit: SANS_TRI,
      guidage: "Tri à bulles : on parcourt le tableau en comparant chaque case à sa voisine et en les échangeant si elles sont dans le mauvais ordre ; on recommence `size − 1` fois.",
      raisonnement: "À chaque passage de la boucle intérieure, la plus grande valeur restante « remonte » jusqu'à sa place définitive, en fin de tableau. Après `size − 1` passages, tout est trié ; la boucle intérieure peut s'arrêter `i` cases plus tôt, puisque les `i` dernières sont déjà en place. L'échange passe par une variable temporaire, sinon on écraserait une des deux valeurs.",
      etapes: [
        {plan: "Le cas vide", tests: [1], poids: 1, indices: ["`if ($size == 0) { echo \"EMPTY\"; } else { … }`"], corrige: "Le cas `EMPTY` d'abord, tout le tri dans le `else`."},
        {plan: "Échanger deux cases", consigne: "Écris les trois instructions qui échangent `$numbers[$j]` et `$numbers[$j + 1]`.", question: "Échange ?", guide: true,
          rep: {type: "texte", motif: "\\$tmp\\s*=\\s*\\$numbers\\[\\s*\\$j\\s*\\]\\s*;\\s*\\$numbers\\[\\s*\\$j\\s*\\]\\s*=\\s*\\$numbers\\[\\s*\\$j\\s*\\+\\s*1\\s*\\]\\s*;\\s*\\$numbers\\[\\s*\\$j\\s*\\+\\s*1\\s*\\]\\s*=\\s*\\$tmp\\s*;?", exemple: "$tmp = $numbers[$j]; $numbers[$j] = $numbers[$j + 1]; $numbers[$j + 1] = $tmp;"},
          indices: ["Il faut une variable temporaire `$tmp`.", "`$tmp = $numbers[$j];` puis on recopie la voisine, puis `$tmp`."],
          corrige: "`$tmp = $numbers[$j]; $numbers[$j] = $numbers[$j + 1]; $numbers[$j + 1] = $tmp;`"},
        {plan: "Le tri complet", tests: [0, 2, 3], poids: 3,
          indices: ["Boucle extérieure `$i` de 0 à `$size - 2`, intérieure `$j` de 0 à `$size - 2 - $i`.", "Échange si `$numbers[$j] > $numbers[$j + 1]`, puis affiche avec `implode`."],
          corrige: "```php\nfor ($i = 0; $i < $size - 1; $i++) {\n    for ($j = 0; $j < $size - 1 - $i; $j++) {\n        if ($numbers[$j] > $numbers[$j + 1]) {\n            $tmp = $numbers[$j];\n            $numbers[$j] = $numbers[$j + 1];\n            $numbers[$j + 1] = $tmp;\n        }\n    }\n}\necho \"[\" . implode(\", \", $numbers) . \"]\";\n```"},
      ]}),
    "php6-104": EXO({id: "php6-104", notion: "6.6", niveau: 2, origine: "td", source: "Slides, exercice « tableau 2D » (slide 39)", titre: "Matrice des pairs", duree: 8,
      enonce: "Soit une matrice d'entiers `matrix` avec `nbRow` lignes et `nbCol` colonnes. Afficher uniquement les nombres pairs ; les nombres impairs sont remplacés par le symbole `X`. Une ligne de la matrice par ligne, valeurs séparées par un espace.\nSi `matrix` est vide, afficher `EMPTY`.",
      vars: ["nbRow", "nbCol", "matrix"],
      tests: [t({nbRow: 2, nbCol: 3, matrix: [[1, 2, 3], [4, -5, 6]]}, "X 2 X\n4 X 6"), t({nbRow: 0, nbCol: 0, matrix: []}, "EMPTY"), t({nbRow: 1, nbCol: 4, matrix: [[0, -2, 7, 10]]}, "0 -2 X 10"),
              t({nbRow: 3, nbCol: 2, matrix: [[9, 8], [-100, 33], [1, 1]]}, "@auto", {cache: true})],
      exemple: `<?php
if ($nbRow == 0) {
    echo "EMPTY";
} else {
    for ($i = 0; $i < $nbRow; $i++) {
        $ligne = [];
        for ($j = 0; $j < $nbCol; $j++) {
            if ($matrix[$i][$j] % 2 == 0) {
                $ligne[] = $matrix[$i][$j];
            } else {
                $ligne[] = "X";
            }
        }
        echo implode(" ", $ligne) . "\\n";
    }
}`,
      depart: MAT,
      guidage: "Deux boucles (lignes, colonnes) ; pour chaque case, la valeur ou `X` ; une ligne de sortie par ligne de la matrice.",
      raisonnement: "On parcourt ligne par ligne. Pour chaque case, `% 2 == 0` dit si elle est paire (y compris les négatifs : `-2 % 2` vaut 0, `-5 % 2` vaut -1). On construit la ligne dans un petit tableau puis `implode(\" \", …)` met les espaces au bon endroit, sans espace final.",
      etapes: [
        {plan: "Pair ou impair", consigne: "Que vaut `-5 % 2` en PHP ?", question: "Résultat ?", guide: true, rep: T("-1"),
          indices: ["Le reste garde le signe du nombre divisé."], corrige: "**-1** : d'où le test `% 2 == 0` (pair) plutôt que `% 2 == 1` (qui raterait les impairs négatifs)."},
        {plan: "Les lignes", tests: [0, 2], poids: 3,
          indices: ["Dans la boucle des colonnes : `$ligne[] = … ;` (la valeur ou `\"X\"`).", "Après : `echo implode(\" \", $ligne) . \"\\n\";`"],
          corrige: "```php\nfor ($i = 0; $i < $nbRow; $i++) {\n    $ligne = [];\n    for ($j = 0; $j < $nbCol; $j++) {\n        if ($matrix[$i][$j] % 2 == 0) {\n            $ligne[] = $matrix[$i][$j];\n        } else {\n            $ligne[] = \"X\";\n        }\n    }\n    echo implode(\" \", $ligne) . \"\\n\";\n}\n```"},
        {plan: "Matrice vide", tests: [1], poids: 1, indices: ["`if ($nbRow == 0)`"], corrige: "`if ($nbRow == 0) { echo \"EMPTY\"; } else { … }`"},
      ]}),
  },
  ajouter: [
    LIT("php6-q-01", "6.1", 2, `<?php
$t = [4, 8, 15];
$t[] = 16;
echo $t[3] + $t[0];`, "`$t[] = 16` ajoute 16 **à la fin**, à l'indice 3 ; `$t[0]` vaut 4 : 16 + 4 = 20.\n- *19* : `$t[3]` n'est pas 15 (15 est à l'indice 2).\n- *416* : `+` additionne, il ne colle pas.",
      ["`19`", "`12`", "`416`"]),
    Q("php6-q-02", "6.1", 1, err(`<?php
$notes = [12, 15, 9];
echo $notes[3];`), C("L'indice 3 n'existe pas : les indices vont de 0 à 2", "Il faut des parenthèses : `$notes(3)`", "Un tableau ne peut pas contenir d'entiers", "Il faut appeler `count($notes)` avant"),
      "3 valeurs → indices **0, 1, 2** : `$notes[3]` donne *Warning: Undefined array key 3*.\n- On accède avec des crochets.\n- Un tableau contient n'importe quoi.\n- `count` n'est pas obligatoire pour lire une case."),
    LIT("php6-q-03", "6.2", 2, `<?php
$t = ["a", "b", "c"];
for ($i = count($t) - 1; $i >= 0; $i--) {
    echo $t[$i];
}`, "Le compteur part du dernier indice (2) et descend jusqu'à 0 : le tableau est lu à l'envers.\n- *abc* : ce serait un parcours croissant.\n- *cb* : `>= 0` inclut l'indice 0.",
      ["`abc`", "`cb`", "`ba`"]),
    LIT("php6-q-04", "6.2", 2, `<?php
$t = [3, 6, 9];
foreach ($t as $i => $v) {
    echo $i;
}`, "Avec `$i => $v`, `$i` reçoit l'**indice** (0, 1, 2) et `$v` la valeur ; on n'affiche que `$i`.\n- *369* : ce sont les valeurs.\n- *123* : les indices commencent à 0.",
      ["`369`", "`123`", "`036`"]),
    LIT("php6-q-05", "6.3", 1, `<?php
$mots = explode(" ", "le chat dort");
echo $mots[1];`, "`explode` coupe à chaque espace : `[\"le\", \"chat\", \"dort\"]` ; l'indice 1 est la **deuxième** case.\n- *le* : c'est l'indice 0.",
      ["`le`", "`dort`", "`le chat`"]),
    LIT("php6-q-06", "6.3", 1, `<?php
echo implode(", ", [1, 2, 3]);`, "`implode` met le séparateur `, ` **entre** les valeurs : `1, 2, 3`.\n- *123* : ce serait avec un séparateur vide.\n- *[1, 2, 3]* : `implode` n'ajoute pas les crochets.",
      ["`123`", "`1,2,3`", "`[1, 2, 3]`"]),
    Q("php6-q-07", "6.3", 1, "`$s` vaut `\"12,15,9\"`. Quelle instruction donne le tableau `[\"12\", \"15\", \"9\"]` ?",
      C("`explode(\",\", $s)`", "`implode(\",\", $s)`", "`explode($s, \",\")`", "`str_split($s)`"),
      "`explode(séparateur, chaîne)` découpe une chaîne en tableau.\n- `implode` fait l'inverse (tableau → chaîne).\n- `explode($s, \",\")` : paramètres dans le mauvais ordre.\n- `str_split` coupe caractère par caractère."),
    LIT("php6-q-08", "6.4", 2, `<?php
$t = [5, 3, 8];
sort($t);
echo implode(" ", $t);`, "`sort` trie `$t` **sur place**, par ordre croissant.\n- *5 3 8* : `sort` a bien modifié `$t`.\n- *1* : c'est ce que donnerait `echo sort($t);` (la valeur renvoyée).",
      ["`5 3 8`", "`8 5 3`", "`1`"]),
    Q("php6-q-09", "6.5", 1, "On cherche le minimum d'un tableau non vide `$t` à la main. Par quoi initialiser `$min` ?",
      C("`$t[0]`", "`0`", "`count($t)`", "`$t[count($t)]`"),
      "On part de la **première valeur**, puis on la remplace par chaque valeur plus petite.\n- *0* : faux si toutes les valeurs sont positives (on trouverait 0).\n- *count($t)* : c'est la taille, pas une valeur.\n- *$t[count($t)]* : cette case n'existe pas."),
    LIT("php6-q-10", "6.5", 2, `<?php
$t = [7, 2, 9, 4];
$m = $t[0];
foreach ($t as $v) {
    if ($v > $m) { $m = $v; }
}
echo $m;`, "`$m` est remplacé à chaque valeur **plus grande** : c'est la recherche du **maximum**, 9.\n- *2* : ce serait avec `<` (le minimum).\n- *4* : `$m` ne prend pas la dernière valeur, seulement les plus grandes.",
      ["`2`", "`7`", "`4`"]),
    Q("php6-q-11", "6.5", 2, err(`<?php
$t = [];
$s = 0;
foreach ($t as $v) { $s += $v; }
echo $s / count($t);`), C("Division par zéro : le tableau est vide, il faut tester `count($t) == 0` avant", "`foreach` ne marche pas sur un tableau vide", "Il faut initialiser `$s` à `null`", "`count` ne marche que sur les chaînes"),
      "`count($t)` vaut 0 : `0 / 0` déclenche *DivisionByZeroError*. C'est le cas limite « tableau vide » des exos.\n- `foreach` sur un tableau vide fait simplement 0 tour.\n- `$s = 0` est le bon départ d'une somme.\n- `count` compte les cases d'un tableau."),
    LIT("php6-q-12", "6.6", 1, `<?php
$m = [[1, 2], [3, 4], [5, 6]];
echo count($m) . " " . count($m[0]);`, "`count($m)` compte les **lignes** (3), `count($m[0])` les cases de la première ligne, donc les **colonnes** (2).\n- *2 3* : l'ordre est inversé.\n- *6 2* : `count` ne descend pas dans les sous-tableaux.",
      ["`2 3`", "`6 2`", "`3 3`"]),
    LIT("php6-q-13", "6.6", 2, `<?php
$m = [[1, 2, 3], [4, 5, 6]];
$s = 0;
for ($i = 0; $i < 2; $i++) {
    $s += $m[$i][$i];
}
echo $s;`, "On additionne `$m[0][0]` (1) et `$m[1][1]` (5) : la diagonale, 6.\n- *5* : on part de `$i = 0`, la case 1 compte.\n- *15* : seule la diagonale est lue, pas toute la matrice.",
      ["`5`", "`7`", "`15`"]),
    Q("php6-q-14", "6.6", 1, err(`<?php
$m = [[1, 2], [3, 4]];
echo $m[1, 0];`), C("On écrit `$m[1][0]` : un crochet par dimension", "Les indices commencent à 1", "Il faut `count($m)` avant de lire", "Une matrice ne peut pas contenir d'entiers"),
      "Une matrice est un tableau de tableaux : `$m[1]` est la 2e ligne, `$m[1][0]` sa 1re case (3).\n- Les indices commencent à 0.\n- `count` n'est pas nécessaire pour lire.\n- Une matrice contient ce qu'on veut."),
    EXO({id: "php6-109", notion: "6.2", niveau: 1, titre: "Compter les positifs", duree: 4,
      enonce: "Soit un tableau d'entiers `numbers`, afficher combien de ses valeurs sont **strictement** positives.",
      vars: ["numbers"],
      tests: [t({numbers: [5, -2, 0, 8]}, "2"), t({numbers: [-1, -7]}, "0"), t({numbers: []}, "0", {nom: "tableau vide"}), t({numbers: [1, 2, 3, 0, 4]}, "@auto", {cache: true})],
      exemple: `<?php
$nb = 0;
foreach ($numbers as $v) {
    if ($v > 0) {
        $nb++;
    }
}
echo $nb;`,
      depart: "<?php\n// numbers est déjà défini\n\n",
      guidage: "Un compteur, un `foreach`, un `if` : c'est le squelette de presque tous les exos sur les tableaux.",
      raisonnement: "On passe sur chaque valeur avec `foreach` ; quand elle est strictement positive (`> 0`, donc 0 exclu), on ajoute 1 au compteur. Un tableau vide fait 0 tour : le compteur reste à 0, sans cas particulier.",
      etapes: [
        {plan: "Compter", tests: [0, 1, 2], poids: 3, indices: ["`foreach ($numbers as $v)`", "`if ($v > 0) { $nb++; }`"], corrige: "```php\n$nb = 0;\nforeach ($numbers as $v) {\n    if ($v > 0) {\n        $nb++;\n    }\n}\necho $nb;\n```"},
      ]}),
    EXO({id: "php6-105", notion: "6.5", niveau: 2, origine: "td", source: "Exo type du prof « min / max »", titre: "Minimum et maximum", duree: 8,
      enonce: "Soit un tableau `numbers` de `size` valeurs, trouver le minimum et le maximum (affichés séparés par un espace).\nSi `numbers` est vide, afficher `EMPTY`.\n\nÀ faire à la main, sans `min` ni `max`.",
      vars: ["size", "numbers"],
      tests: [t({size: 4, numbers: [5, 10, -4, 0]}, "-4 10"), t({size: 0, numbers: []}, "EMPTY"), t({size: 1, numbers: [7]}, "7 7"), t({size: 3, numbers: [-3, -8, -1]}, "-8 -1"),
              t({size: 5, numbers: [2, 9, 9, -6, 4]}, "@auto", {cache: true})],
      exemple: `<?php
if ($size == 0) {
    echo "EMPTY";
} else {
    $min = $numbers[0];
    $max = $numbers[0];
    for ($i = 1; $i < $size; $i++) {
        if ($numbers[$i] < $min) {
            $min = $numbers[$i];
        }
        if ($numbers[$i] > $max) {
            $max = $numbers[$i];
        }
    }
    echo $min . " " . $max;
}`,
      depart: NUM, interdit: [{motif: "\\b(min|max)\\s*\\(", msg: "À la main : n'utilise pas min ni max."}],
      guidage: "On part de la 1re valeur pour les deux, puis on compare chaque valeur suivante.",
      raisonnement: "Le minimum et le maximum démarrent à `$numbers[0]` (pas à 0 : avec des valeurs toutes négatives, 0 serait un faux maximum). On parcourt les autres valeurs ; une plus petite remplace le minimum, une plus grande le maximum. Ce sont deux `if` séparés : une valeur peut changer l'un ou l'autre. Le cas vide d'abord, car `$numbers[0]` n'existerait pas.",
      etapes: [
        {plan: "Le cas vide", tests: [1], poids: 1, indices: ["`if ($size == 0)`"], corrige: "`if ($size == 0) { echo \"EMPTY\"; } else { … }`"},
        {plan: "Le départ", consigne: "Avec `numbers = [-3, -8, -1]`, si on initialisait `$max` à 0, quel maximum trouverait-on ?", question: "Maximum trouvé ?", guide: true, rep: T("0"),
          indices: ["Aucune valeur n'est plus grande que 0."], corrige: "**0**, qui n'est même pas dans le tableau : on initialise avec `$numbers[0]`."},
        {plan: "Le parcours", tests: [0, 2, 3], poids: 3,
          indices: ["`$min = $numbers[0]; $max = $numbers[0];`", "Dans la boucle : un `if` pour le min, un autre pour le max."],
          corrige: "```php\n$min = $numbers[0];\n$max = $numbers[0];\nfor ($i = 1; $i < $size; $i++) {\n    if ($numbers[$i] < $min) {\n        $min = $numbers[$i];\n    }\n    if ($numbers[$i] > $max) {\n        $max = $numbers[$i];\n    }\n}\necho $min . \" \" . $max;\n```"},
      ]}),
    EXO({id: "php6-106", notion: "6.5", niveau: 2, origine: "td", source: "Exo type du prof « Moyenne tableau »", titre: "Moyenne tableau", duree: 6,
      enonce: "Soit un tableau de réels `numbers` et `size` représentant le nombre d'éléments dans le tableau, afficher la moyenne des éléments du tableau.\nSi `numbers` est vide, afficher `0`.",
      vars: ["size", "numbers"],
      tests: [t({size: 3, numbers: [5.5, 10.8, -50.2]}, "-11.3"), t({size: 0, numbers: []}, "0"), t({size: 4, numbers: [10, 12, 14, 16]}, "13"), t({size: 3, numbers: [1, 2, 2]}, "@auto", {cache: true})],
      exemple: `<?php
if ($size == 0) {
    echo "0";
} else {
    $somme = 0;
    for ($i = 0; $i < $size; $i++) {
        $somme += $numbers[$i];
    }
    echo $somme / $size;
}`,
      depart: NUM,
      guidage: "Une somme dans une boucle, puis une division par `size`… sauf si `size` vaut 0.",
      raisonnement: "La moyenne est la somme divisée par le nombre de valeurs. On additionne dans `$somme` (départ 0), puis on divise par `$size`. Si le tableau est vide, `$size` vaut 0 et la division planterait : c'est le cas limite qui affiche `0`.",
      etapes: [
        {plan: "Le cas vide", tests: [1], poids: 1, indices: ["`if ($size == 0) { echo \"0\"; }`"], corrige: "Tester `$size == 0` avant de diviser."},
        {plan: "Somme et division", tests: [0, 2], poids: 3, indices: ["`$somme += $numbers[$i];`", "`echo $somme / $size;`"],
          corrige: "```php\n$somme = 0;\nfor ($i = 0; $i < $size; $i++) {\n    $somme += $numbers[$i];\n}\necho $somme / $size;\n```"},
      ]}),
    EXO({id: "php6-110", notion: "6.5", niveau: 2, titre: "Inverser un tableau", duree: 6,
      enonce: "Soit un tableau `numbers`, afficher le tableau **inversé** (dernière valeur en premier) au format `[a, b, c]`, **sans** utiliser `array_reverse`.\nSi `numbers` est vide, afficher `[]`.",
      vars: ["numbers"],
      tests: [t({numbers: [1, 2, 3]}, "[3, 2, 1]"), t({numbers: [5]}, "[5]"), t({numbers: []}, "[]"), t({numbers: [4, -1, 0, 9]}, "@auto", {cache: true})],
      exemple: `<?php
$inverse = [];
for ($i = count($numbers) - 1; $i >= 0; $i--) {
    $inverse[] = $numbers[$i];
}
echo "[" . implode(", ", $inverse) . "]";`,
      depart: "<?php\n// numbers est déjà défini\n\n", interdit: [{motif: "array_reverse\\s*\\(", msg: "Sans array_reverse."}],
      guidage: "Parcours le tableau du dernier indice au premier et ajoute chaque valeur à un nouveau tableau.",
      raisonnement: "Le dernier indice est `count($numbers) - 1`. Une boucle qui descend jusqu'à 0 lit le tableau à l'envers ; chaque valeur est ajoutée à la fin d'un nouveau tableau avec `[] =`. On l'affiche ensuite avec le format habituel.",
      etapes: [
        {plan: "Le dernier indice", consigne: "Pour un tableau de 4 valeurs, quel est l'indice de la dernière ?", question: "Indice ?", guide: true, rep: T("3"), indices: ["Les indices commencent à 0."], corrige: "**3** = `count($numbers) - 1`."},
        {plan: "À l'envers", tests: [0, 1, 2], poids: 3, indices: ["`for ($i = count($numbers) - 1; $i >= 0; $i--)`", "`$inverse[] = $numbers[$i];`"],
          corrige: "```php\n$inverse = [];\nfor ($i = count($numbers) - 1; $i >= 0; $i--) {\n    $inverse[] = $numbers[$i];\n}\necho \"[\" . implode(\", \", $inverse) . \"]\";\n```"},
      ]}),
    EXO({id: "php6-111", notion: "6.6", niveau: 1, titre: "Somme de chaque ligne", duree: 5,
      enonce: "Soit une matrice d'entiers `matrix` avec `nbRow` lignes et `nbCol` colonnes, afficher la somme de chaque ligne, une par ligne.",
      vars: ["nbRow", "nbCol", "matrix"],
      tests: [t({nbRow: 2, nbCol: 3, matrix: [[1, 2, 3], [4, 5, 6]]}, "6\n15"), t({nbRow: 1, nbCol: 1, matrix: [[-7]]}, "-7"), t({nbRow: 3, nbCol: 2, matrix: [[0, 0], [10, -10], [5, 5]]}, "@auto", {cache: true})],
      exemple: `<?php
for ($i = 0; $i < $nbRow; $i++) {
    $somme = 0;
    for ($j = 0; $j < $nbCol; $j++) {
        $somme += $matrix[$i][$j];
    }
    echo $somme . "\\n";
}`,
      depart: MAT,
      guidage: "Deux boucles ; la somme repart de 0 **à chaque ligne**.",
      raisonnement: "Pour chaque ligne `i`, on additionne les cases `$matrix[$i][$j]` de toutes les colonnes. La somme doit être remise à 0 au début de chaque ligne (dans la boucle des lignes), sinon on cumulerait les lignes précédentes.",
      etapes: [
        {plan: "Où remettre à zéro ?", consigne: "`$somme = 0;` doit être placé avant les deux boucles, ou au début de la boucle des lignes ?", question: "Où ?", guide: true, rep: T("au début de la boucle des lignes", "dans la boucle des lignes", "boucle des lignes"),
          indices: ["Avant les deux boucles, la 2e somme contiendrait aussi la 1re."], corrige: "**Au début de la boucle des lignes** : une somme neuve par ligne."},
        {plan: "Les sommes", tests: [0, 1], poids: 3, indices: ["`$somme += $matrix[$i][$j];` dans la boucle des colonnes, `echo` après."],
          corrige: "```php\nfor ($i = 0; $i < $nbRow; $i++) {\n    $somme = 0;\n    for ($j = 0; $j < $nbCol; $j++) {\n        $somme += $matrix[$i][$j];\n    }\n    echo $somme . \"\\n\";\n}\n```"},
      ]}),
    EXO({id: "php6-107", notion: "6.6", niveau: 2, origine: "td", source: "Exo type du prof « Tableau 2D »", titre: "Tableau 2D", duree: 8,
      enonce: "Soit un tableau 2D d'entiers `matrix` avec `nbRow` le nombre de lignes, `nbCol` le nombre de colonnes, remplace tous les nombres >= 10 et tous les nombres négatifs par un `X`.\nSi `matrix` est vide, afficher `EMPTY`.\n\nAffichage : une ligne de la matrice par ligne, valeurs séparées par un espace.",
      vars: ["nbRow", "nbCol", "matrix"],
      tests: [t({nbRow: 3, nbCol: 4, matrix: [[-1, 0, 1, 2], [11, 10, 0, 0], [-100, 10, 9, 88]]}, "X 0 1 2\nX X 0 0\nX X 9 X"), t({nbRow: 0, nbCol: 0, matrix: []}, "EMPTY"),
              t({nbRow: 1, nbCol: 3, matrix: [[9, 10, -1]]}, "9 X X"), t({nbRow: 2, nbCol: 2, matrix: [[5, 50], [0, -5]]}, "@auto", {cache: true})],
      exemple: `<?php
if ($nbRow == 0) {
    echo "EMPTY";
} else {
    for ($i = 0; $i < $nbRow; $i++) {
        for ($j = 0; $j < $nbCol; $j++) {
            if ($matrix[$i][$j] >= 10 || $matrix[$i][$j] < 0) {
                $matrix[$i][$j] = "X";
            }
        }
        echo implode(" ", $matrix[$i]) . "\\n";
    }
}`,
      depart: MAT,
      guidage: "Deux boucles ; une case est remplacée si elle est `>= 10` **ou** `< 0` ; on affiche chaque ligne avec `implode`.",
      raisonnement: "On parcourt la matrice case par case. La condition de remplacement réunit deux cas avec `||` : trop grand (`>= 10`, 10 compris) ou négatif (`< 0`, 0 non compris). On modifie la case en place, puis on affiche la ligne terminée avec `implode(\" \", $matrix[$i])`.",
      etapes: [
        {plan: "La condition", consigne: "Écris la condition « la case `$v` doit être remplacée ».", question: "Condition ?", guide: true,
          rep: {type: "texte", motif: "^\\s*\\(?\\s*(\\$v\\s*>=\\s*10\\s*\\|\\|\\s*\\$v\\s*<\\s*0|\\$v\\s*<\\s*0\\s*\\|\\|\\s*\\$v\\s*>=\\s*10)\\s*\\)?\\s*$", exemple: "$v >= 10 || $v < 0"},
          indices: ["« ou » : `||`.", "10 est remplacé, 0 ne l'est pas."], corrige: "`$v >= 10 || $v < 0`"},
        {plan: "Remplacer et afficher", tests: [0, 2], poids: 3, indices: ["`$matrix[$i][$j] = \"X\";` dans le `if`.", "`echo implode(\" \", $matrix[$i]) . \"\\n\";` après la boucle des colonnes."],
          corrige: "```php\nfor ($i = 0; $i < $nbRow; $i++) {\n    for ($j = 0; $j < $nbCol; $j++) {\n        if ($matrix[$i][$j] >= 10 || $matrix[$i][$j] < 0) {\n            $matrix[$i][$j] = \"X\";\n        }\n    }\n    echo implode(\" \", $matrix[$i]) . \"\\n\";\n}\n```"},
        {plan: "Matrice vide", tests: [1], poids: 1, indices: ["`if ($nbRow == 0)`"], corrige: "`if ($nbRow == 0) { echo \"EMPTY\"; } else { … }`"},
      ]}),
    EXO({id: "php6-108", notion: "6.6", niveau: 3, origine: "td", source: "Exo type du prof « Produit matriciel »", titre: "Produit matriciel", duree: 12,
      enonce: "Soit une matrice d'entiers `matrix` avec `nbRow` le nombre de lignes et `nbCol` le nombre de colonnes.\n\nSoit un vecteur `vector` avec `size` la longueur du vecteur, calculer le produit matriciel, c'est-à-dire (matrix).(vector). Afficher le résultat du produit matriciel si possible sinon afficher `ERROR`.\n\nAffichage : le vecteur résultat entre crochets, valeurs séparées par `, `.",
      vars: ["nbRow", "nbCol", "matrix", "size", "vector"],
      tests: [t({nbRow: 2, nbCol: 3, matrix: [[1, 2, 3], [4, 5, 6]], size: 3, vector: [1, 0, 0]}, "[1, 4]"), t({nbRow: 2, nbCol: 3, matrix: [[1, 2, 3], [4, 5, 6]], size: 2, vector: [1, 1]}, "ERROR", {nom: "tailles incompatibles"}),
              t({nbRow: 2, nbCol: 2, matrix: [[2, -1], [0, 3]], size: 2, vector: [4, 5]}, "[3, 15]"), t({nbRow: 3, nbCol: 2, matrix: [[1, 1], [2, 0], [0, 5]], size: 2, vector: [3, -2]}, "@auto", {cache: true})],
      exemple: `<?php
if ($nbCol != $size) {
    echo "ERROR";
} else {
    $resultat = [];
    for ($i = 0; $i < $nbRow; $i++) {
        $s = 0;
        for ($j = 0; $j < $nbCol; $j++) {
            $s += $matrix[$i][$j] * $vector[$j];
        }
        $resultat[] = $s;
    }
    echo "[" . implode(", ", $resultat) . "]";
}`,
      depart: "<?php\n// matrix, nbRow, nbCol, vector et size sont déjà définis\n\n",
      guidage: "Le produit est possible si le nombre de colonnes de la matrice égale la longueur du vecteur. Chaque case du résultat = une ligne de la matrice « multipliée » par le vecteur.",
      raisonnement: "Une matrice `nbRow × nbCol` ne se multiplie que par un vecteur de longueur `nbCol` : sinon `ERROR`. La case `i` du résultat est la somme des `matrix[i][j] × vector[j]` pour toutes les colonnes `j` (ligne i « fois » le vecteur). Le résultat a donc `nbRow` cases. Avec `[[1, 2, 3], [4, 5, 6]]` et `[1, 0, 0]` : 1×1 + 2×0 + 3×0 = 1, puis 4.",
      etapes: [
        {plan: "Possible ou pas ?", tests: [1], poids: 1, consigne: "Affiche `ERROR` quand le produit est impossible.",
          indices: ["Compare le nombre de colonnes de la matrice et la longueur du vecteur."], corrige: "`if ($nbCol != $size) { echo \"ERROR\"; } else { … }`"},
        {plan: "Une case à la main", consigne: "Avec la ligne `[4, 5, 6]` et le vecteur `[1, 0, 2]`, que vaut la case correspondante du résultat ?", question: "Valeur ?", guide: true, rep: T("16"),
          indices: ["4×1 + 5×0 + 6×2."], corrige: "4 + 0 + 12 = **16**."},
        {plan: "Le produit", tests: [0, 2], poids: 3, indices: ["Boucle sur les lignes `$i` ; dedans, une somme `$s` sur les colonnes `$j` : `$s += $matrix[$i][$j] * $vector[$j];`", "`$resultat[] = $s;` puis affichage avec `implode`."],
          corrige: "```php\n$resultat = [];\nfor ($i = 0; $i < $nbRow; $i++) {\n    $s = 0;\n    for ($j = 0; $j < $nbCol; $j++) {\n        $s += $matrix[$i][$j] * $vector[$j];\n    }\n    $resultat[] = $s;\n}\necho \"[\" . implode(\", \", $resultat) . \"]\";\n```"},
      ]}),
  ],
};

const ch7 = {
  retirerBriques: ["php-7-associatifs-b-01"],
  brique: B,
  notions: {
    "7.1": {sert: "Ranger des informations par nom (`'nom' => 'Roy'`) plutôt que par numéro : c'est la base des listes d'élèves, de prix ou de notes.",
      cartes: [carte("php7-c-01", "Déclarer un tableau associatif avec les clés `nom` et `age` ?", "`$p = ['nom' => 'Roy', 'age' => 19];`")]},
    "7.2": {sert: "Compter des occurrences, mettre à jour un stock, vérifier qu'une clé existe : on modifie un tableau associatif case par case.",
      cartes: [carte("php7-c-02", "Lire `$t['k']` avec 0 si la clé manque ?", "`$t['k'] ?? 0` (ou tester `isset($t['k'])`)"), carte("php7-c-03", "Supprimer la clé `k` ?", "`unset($t['k']);`")]},
    "7.3": {sert: "`foreach ($t as $cle => $valeur)` est la seule façon simple de parcourir un tableau dont les clés ne sont pas 0, 1, 2…",
      cartes: [carte("php7-c-04", "Parcourir clés et valeurs de `$t` ?", "`foreach ($t as $cle => $valeur) { … }`")]},
    "7.4": {sert: "Une liste d'enregistrements (tableau de tableaux associatifs) est la forme des données d'une vraie application : élèves, produits, utilisateurs.",
      cartes: [carte("php7-c-05", "Nom du 2e élève de `$eleves` (liste de `['nom' => …, 'moy' => …]`) ?", "`$eleves[1]['nom']`")]},
  },
  items: {
    "php7-001": conv("7.1", 1, `<?php
$prix = ['café' => [[C]], 'thé' => [[T]], 'jus' => [[J]]];
echo $prix['thé'];`, T("[[T]]"), "On lit une case par sa **clé** : `$prix['thé']` vaut **[[T]]**.", {T: "@question"}),
    "php7-002": {niveau: 2}, "php7-003": {niveau: 3}, "php7-004": {niveau: 1}, "php7-005": {niveau: 1},
    "php7-006": conv("7.2", 2, `<?php
$s = ['a' => [[A]], 'b' => [[B]]];
$s['a'] += [[K]];
$s['c'] = 1;
echo array_sum($s);`, T("[[R]]"), "`$s['a']` devient [[A]] + [[K]], `'c'` est ajoutée avec 1 ; `array_sum` additionne toutes les valeurs : **[[R]]**.", {R: "@question"}),
    "php7-007": {niveau: 2}, "php7-008": {niveau: 3}, "php7-009": {niveau: 1}, "php7-010": {niveau: 2}, "php7-011": {niveau: 3}, "php7-012": {niveau: 2},
    "php7-013": conv("7.4", 1, `<?php
$e = [['nom' => '[[N0]]', 'moy' => [[M0]]], ['nom' => '[[N1]]', 'moy' => [[M1]]]];
echo $e[1]['moy'];`, T("[[M1]]"), "`$e[1]` est le **2e** élève (indice 1), et `['moy']` sa moyenne : **[[M1]]**.", {M1: "@question"}),
    "php7-014": {niveau: 1}, "php7-015": {niveau: 3},
    "php7-101": EXO({id: "php7-101", notion: "7.2", niveau: 1, titre: "Carte des prix", duree: 4,
      enonce: "Soit un tableau associatif `prices` (produit => prix) et une entrée `product`. Afficher `product : prix €`.\nSi le produit n'est pas dans la carte, afficher `NONE`.",
      vars: ["prices", "product"],
      tests: [t({prices: {"café": 1.5, "thé": 2, "jus": 3.2}, product: "thé"}, "thé : 2 €"), t({prices: {"café": 1.5, "thé": 2}, product: "soda"}, "NONE", {nom: "produit absent"}),
              t({prices: {"café": 1.5}, product: "café"}, "café : 1.5 €"), t({prices: {"eau": 0.8, "jus": 3.2}, product: "jus"}, "@auto", {cache: true})],
      exemple: `<?php
if (isset($prices[$product])) {
    echo $product . " : " . $prices[$product] . " €";
} else {
    echo "NONE";
}`,
      depart: "<?php\n// prices et product sont déjà définis\n\n",
      guidage: "On lit le prix par sa clé, après avoir vérifié qu'elle existe.",
      raisonnement: "Le produit cherché est une **clé** du tableau : `$prices[$product]` donne son prix. Si la clé n'existe pas, cette lecture produirait un avertissement : on teste d'abord avec `isset`.",
      etapes: [
        {plan: "La clé existe ?", consigne: "Écris la condition « `$product` est une clé de `$prices` ».", question: "Condition ?", guide: true,
          rep: {type: "texte", motif: "isset\\s*\\(\\s*\\$prices\\[\\s*\\$product\\s*\\]\\s*\\)|array_key_exists\\s*\\(\\s*\\$product\\s*,\\s*\\$prices\\s*\\)", exemple: "isset($prices[$product])"},
          indices: ["`isset(…)` sur la case."], corrige: "`isset($prices[$product])` (ou `array_key_exists($product, $prices)`)."},
        {plan: "Le prix", tests: [0, 1, 2], poids: 3, indices: ["`echo $product . \" : \" . $prices[$product] . \" €\";`"],
          corrige: "```php\nif (isset($prices[$product])) {\n    echo $product . \" : \" . $prices[$product] . \" €\";\n} else {\n    echo \"NONE\";\n}\n```"},
      ]}),
    "php7-102": EXO({id: "php7-102", notion: "7.2", niveau: 2, titre: "Compter les mots", duree: 7,
      enonce: "Soit une phrase `sentence` (mots séparés par un espace), afficher chaque mot différent suivi de son nombre d'apparitions, au format `mot : n`, un par ligne, dans l'ordre de première apparition.\nSi `sentence` est vide, afficher `EMPTY`.",
      vars: ["sentence"],
      tests: [t({sentence: "le chat et le chien"}, "le : 2\nchat : 1\net : 1\nchien : 1"), t({sentence: "oui oui oui"}, "oui : 3"), t({sentence: ""}, "EMPTY"), t({sentence: "a b a c b a"}, "@auto", {cache: true})],
      exemple: `<?php
if ($sentence == "") {
    echo "EMPTY";
} else {
    $compte = [];
    foreach (explode(" ", $sentence) as $mot) {
        $compte[$mot] = ($compte[$mot] ?? 0) + 1;
    }
    foreach ($compte as $mot => $n) {
        echo "$mot : $n\\n";
    }
}`,
      depart: "<?php\n// sentence est déjà défini\n\n",
      guidage: "Un tableau associatif mot => compteur : la 1re fois qu'on voit un mot, sa case n'existe pas encore.",
      raisonnement: "On découpe la phrase en mots avec `explode`. Chaque mot sert de **clé** : `$compte[$mot]` compte ses apparitions. La première fois, la clé n'existe pas : `?? 0` donne 0 avant d'ajouter 1. Un tableau associatif garde l'ordre d'insertion, donc le second `foreach` affiche les mots dans l'ordre où ils sont apparus.",
      etapes: [
        {plan: "Compter un mot", consigne: "Écris l'instruction qui ajoute 1 au compteur de `$mot`, même s'il n'existe pas encore.", question: "Instruction ?", guide: true,
          rep: {type: "texte", motif: "\\$compte\\[\\s*\\$mot\\s*\\]\\s*=\\s*\\(\\s*\\$compte\\[\\s*\\$mot\\s*\\]\\s*\\?\\?\\s*0\\s*\\)\\s*\\+\\s*1\\s*;?", exemple: "$compte[$mot] = ($compte[$mot] ?? 0) + 1;"},
          indices: ["`??` donne une valeur par défaut si la case n'existe pas."], corrige: "`$compte[$mot] = ($compte[$mot] ?? 0) + 1;`"},
        {plan: "Compter et afficher", tests: [0, 1], poids: 3, indices: ["`foreach (explode(\" \", $sentence) as $mot)`", "Puis `foreach ($compte as $mot => $n) { echo \"$mot : $n\\n\"; }`"],
          corrige: "```php\n$compte = [];\nforeach (explode(\" \", $sentence) as $mot) {\n    $compte[$mot] = ($compte[$mot] ?? 0) + 1;\n}\nforeach ($compte as $mot => $n) {\n    echo \"$mot : $n\\n\";\n}\n```"},
        {plan: "Phrase vide", tests: [2], poids: 1, indices: ["Tester `$sentence == \"\"` avant tout."], corrige: "`if ($sentence == \"\") { echo \"EMPTY\"; } else { … }`"},
      ]}),
    "php7-103": EXO({id: "php7-103", notion: "7.4", niveau: 2, titre: "Liste des admis", duree: 6,
      enonce: "Soit `students`, une liste d'élèves (chacun est un tableau `['nom' => …, 'moy' => …]`), et un seuil `threshold`. Afficher le nom de chaque élève dont la moyenne est supérieure ou égale au seuil, un par ligne.\nSi personne n'est admis, afficher `NONE`.",
      vars: ["students", "threshold"],
      tests: [t({students: [{nom: "Léa", moy: 14}, {nom: "Tom", moy: 8}, {nom: "Inès", moy: 10}], threshold: 10}, "Léa\nInès"), t({students: [{nom: "Tom", moy: 8}], threshold: 10}, "NONE"),
              t({students: [], threshold: 10}, "NONE", {nom: "liste vide"}), t({students: [{nom: "A", moy: 12}, {nom: "B", moy: 15}], threshold: 12.5}, "@auto", {cache: true})],
      exemple: `<?php
$nb = 0;
foreach ($students as $e) {
    if ($e['moy'] >= $threshold) {
        echo $e['nom'] . "\\n";
        $nb++;
    }
}
if ($nb == 0) {
    echo "NONE";
}`,
      depart: "<?php\n// students et threshold sont déjà définis\n\n",
      guidage: "`foreach` sur les élèves : chaque `$e` est un tableau associatif, on lit `$e['moy']` et `$e['nom']`.",
      raisonnement: "Chaque élément de la liste est lui-même un tableau associatif. On le parcourt avec `foreach ($students as $e)`, on compare `$e['moy']` au seuil (`>=` : le seuil est admis) et on affiche `$e['nom']`. Un compteur permet d'afficher `NONE` après la boucle si personne n'a été affiché.",
      etapes: [
        {plan: "Les admis", tests: [0], poids: 3, indices: ["`if ($e['moy'] >= $threshold)`"], corrige: "```php\nforeach ($students as $e) {\n    if ($e['moy'] >= $threshold) {\n        echo $e['nom'] . \"\\n\";\n    }\n}\n```"},
        {plan: "Personne", tests: [1, 2], poids: 1, indices: ["Un compteur `$nb` incrémenté à chaque admis, testé après la boucle."], corrige: "`if ($nb == 0) { echo \"NONE\"; }` après la boucle."},
      ]}),
  },
  ajouter: [
    LIT("php7-q-01", "7.1", 1, `<?php
$age = ["Léa" => 19, "Noah" => 21];
echo $age["Noah"] - $age["Léa"];`, "On lit chaque valeur par sa clé : 21 − 19 = 2.\n- *-2* : l'ordre de la soustraction compte.\n- *21* : on soustrait bien l'âge de Léa.",
      ["`21`", "`-2`", "`NoahLéa`"]),
    Q("php7-q-02", "7.1", 1, err(`<?php
$p = ["nom" => "Roy", "age" => 19];
echo $p[0];`), C("La clé `0` n'existe pas : on lit `$p[\"nom\"]`", "`=>` doit s'écrire `->`", "Les clés d'un tableau doivent être des nombres", "Il faut `print_r` pour afficher une chaîne"),
      "Un tableau associatif n'a que ses clés (`nom`, `age`) : pas d'indice 0, d'où *Undefined array key 0*.\n- `=>` est la bonne syntaxe.\n- Les clés peuvent être des chaînes.\n- `echo` affiche une chaîne très bien."),
    LIT("php7-q-03", "7.2", 2, `<?php
$stock = ["pomme" => 3];
$stock["poire"] = 5;
$stock["pomme"] += 2;
unset($stock["poire"]);
echo count($stock) . " " . $stock["pomme"];`, "`poire` est ajoutée puis supprimée : il reste une clé, `pomme`, qui vaut 3 + 2 = 5.\n- *2 5* : `unset` a retiré `poire`.\n- *1 3* : `+= 2` a modifié la pomme.",
      ["`2 5`", "`1 3`", "`2 3`"]),
    LIT("php7-q-04", "7.2", 1, `<?php
$t = ["a" => 1];
if (isset($t["b"])) { echo "oui"; } else { echo "non"; }`, "`isset` teste l'existence de la clé sans avertissement : `b` n'existe pas → `non`.",
      ["`oui`", "`1`", "Une erreur : la clé b n'existe pas"]),
    LIT("php7-q-05", "7.3", 2, `<?php
$notes = ["maths" => 12, "php" => 16];
foreach ($notes as $m => $n) {
    echo "$m:$n ";
}`, "Avec `$m => $n`, `$m` reçoit la **clé** et `$n` la valeur, dans l'ordre d'insertion.\n- *12:maths* : l'ordre clé / valeur est celui de `=>`.\n- *0:12* : les clés sont les noms, pas des numéros.",
      ["`12:maths 16:php`", "`maths php`", "`0:12 1:16`"]),
    Q("php7-q-06", "7.3", 1, "Quelle boucle affiche les clés **et** les valeurs d'un tableau associatif `$t` ?",
      C("`foreach ($t as $k => $v)`", "`foreach ($t as $v => $k)`", "`for ($k = 0; $k < count($t); $k++)`", "`foreach ($k => $v as $t)`"),
      "`foreach ($t as $cle => $valeur)` : le tableau d'abord, puis `as`, puis clé `=>` valeur.\n- `$v => $k` : `$v` contiendrait la clé (noms trompeurs).\n- `for` : suppose des clés 0, 1, 2…\n- La dernière écriture n'est pas du PHP."),
    LIT("php7-q-07", "7.4", 2, `<?php
$e = [["nom" => "Léa", "moy" => 14], ["nom" => "Tom", "moy" => 8]];
foreach ($e as $x) {
    if ($x["moy"] >= 10) { echo $x["nom"]; }
}`, "Chaque `$x` est un élève ; seule Léa a au moins 10.\n- *LéaTom* : Tom a 8.\n- *14* : on affiche le nom, pas la moyenne.",
      ["`LéaTom`", "`Tom`", "`14`"]),
    LIT("php7-q-08", "7.4", 2, `<?php
$e = [["nom" => "Léa", "moy" => 14], ["nom" => "Tom", "moy" => 8]];
echo $e[1]["nom"] . count($e);`, "`$e[1]` est le 2e élève (Tom) ; `count($e)` compte les élèves (2), pas les clés d'un élève.",
      ["`Léa2`", "`Tom1`", "`Tom4`"]),
    Q("php7-q-09", "7.4", 1, "`$eleves` est une liste de `[\"nom\" => …, \"moy\" => …]`. Comment ajouter Noah, 12 de moyenne ?",
      C("`$eleves[] = [\"nom\" => \"Noah\", \"moy\" => 12];`", "`$eleves[\"Noah\"] = 12;`", "`$eleves = [\"nom\" => \"Noah\", \"moy\" => 12];`", "`$eleves[] = \"Noah\", 12;`"),
      "`[] =` ajoute un élément à la fin ; cet élément est un tableau associatif de la même forme que les autres.\n- `$eleves[\"Noah\"] = 12` : change la forme de la liste.\n- `$eleves = …` : écrase toute la liste.\n- La dernière ligne n'est pas du PHP valide."),
    EXO({id: "php7-104", notion: "7.3", niveau: 2, titre: "Meilleure matière", duree: 6,
      enonce: "Soit un tableau associatif `grades` (matière => note), afficher la matière qui a la meilleure note, au format `matière (note)`. En cas d'égalité, garder la première rencontrée.\nSi `grades` est vide, afficher `EMPTY`.",
      vars: ["grades"],
      tests: [t({grades: {maths: 12, php: 16, anglais: 14}}, "php (16)"), t({grades: {elec: 9}}, "elec (9)"), t({grades: {}}, "EMPTY"), t({grades: {a: 10, b: 18, c: 18}}, "@auto", {cache: true})],
      exemple: `<?php
if (count($grades) == 0) {
    echo "EMPTY";
} else {
    $meilleure = "";
    $max = -1;
    foreach ($grades as $matiere => $note) {
        if ($note > $max) {
            $max = $note;
            $meilleure = $matiere;
        }
    }
    echo "$meilleure ($max)";
}`,
      depart: "<?php\n// grades est déjà défini\n\n",
      guidage: "La recherche du maximum, mais on retient aussi la **clé** de la meilleure note.",
      raisonnement: "On parcourt avec `foreach ($grades as $matiere => $note)` pour avoir la clé et la valeur. Comme pour un maximum, on garde la meilleure note vue jusque-là… et la matière correspondante. `>` (strict) garde la première en cas d'égalité. On part de -1, plus petit que toute note.",
      etapes: [
        {plan: "Le vide", tests: [2], poids: 1, indices: ["`count($grades) == 0`"], corrige: "`if (count($grades) == 0) { echo \"EMPTY\"; } else { … }`"},
        {plan: "Le maximum et sa clé", tests: [0, 1], poids: 3, indices: ["`foreach ($grades as $matiere => $note)`", "Quand `$note > $max` : on retient `$max` **et** `$meilleure`."],
          corrige: "```php\n$meilleure = \"\";\n$max = -1;\nforeach ($grades as $matiere => $note) {\n    if ($note > $max) {\n        $max = $note;\n        $meilleure = $matiere;\n    }\n}\necho \"$meilleure ($max)\";\n```"},
      ]}),
  ],
};

export default {module: "php", chapitres: {"php-6-tableaux": ch6, "php-7-associatifs": ch7}};

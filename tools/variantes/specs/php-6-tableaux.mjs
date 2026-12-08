/* Chapitre 6 : Tableaux 1D et 2D (Partie 1, slides 35 à 39). */
import {BLOC, but, recoit, rienRecu, fait, affiche, exemple, sortieAttendue, corriger, php, qcm, multi, saisie, trous, etape, ex, re, nb, code, exo, T} from "./php-outils.mjs";

export const chapitre = {
  id: "php-6-tableaux", module: "php", titre: "Tableaux 1D et 2D", ordre: 6,
  sources: ["Partie 1 - Découverte du PHP (slides 35 à 39)"],
  tldr: [
    "`$t = [];` puis `$t[] = 12;` ajoute à la fin. `$t = [12, 15, 9];` d'un coup. Indices à partir de **0**, `count($t)` éléments.",
    "Parcourir : `for ($i = 0; $i < count($t); $i++)` ou, plus simple, `foreach ($t as $v)`.",
    "`explode(\",\", \"12,15,9\")` → tableau de chaînes ; `implode(\", \", $t)` → chaîne.",
    "`unset($t[$i])` supprime **sans renuméroter** (trou dans les indices) → `foreach` ou `array_values`.",
    "Fonctions : `min`, `max`, `array_sum`, `sort` (croissant), `rsort` (décroissant), `in_array`, `mt_rand(a, b)` (avec `mt_srand(graine)` pour un tirage reproductible).",
    "2D : `$m[$i][$j]` (ligne, colonne), boucles imbriquées ; `count($m)` lignes, `count($m[0])` colonnes.",
  ],
  notions: [
    {id: "6.1", titre: "Créer un tableau, ajouter, accéder",
      corps: `Un **tableau** range plusieurs valeurs dans **une seule** variable. Chaque case a un **indice**, qui commence à **0** :

${php(`<?php
$notes = [12, 15, 9];      // 3 cases : indices 0, 1, 2
echo $notes[0];            // 12
echo $notes[2];            // 9
$notes[1] = 16;            // on remplace la case 1
echo count($notes);        // 3`)}

### Partir d'un tableau vide
${php(`<?php
$t = [];                   // tableau vide
$t[] = "coucou";           // ajouté à l'indice 0
$t[] = "salut";            // ajouté à l'indice 1
echo count($t);            // 2`)}
\`$t[] = valeur;\` ajoute **à la fin** : PHP choisit l'indice suivant tout seul. (Ancienne écriture : \`array(12, 15, 9)\`.)

### Un tableau peut tout contenir
PHP est **très permissif** : un même tableau peut mélanger entiers, chaînes, booléens… et même d'autres tableaux (chapitre 6.6).

> **Depuis le C** : pas de taille à déclarer (\`int t[100]\`) : le tableau **grandit tout seul**. Mais la première case est bien l'indice 0, comme en C.

> **Piège** : lire une case qui n'existe pas (\`$notes[3]\` ici) donne *Warning: Undefined array key 3* et une valeur \`null\`.`,
      rec: "Une variable contient **une** valeur (chapitre 2.1). Un tableau en contient plusieurs, rangées dans des cases numérotées.",
      alt: "Un tableau, c'est une rangée de casiers numérotés à partir de 0. `$t[2]` ouvre le casier n° 2. `$t[] = …` pose un objet dans le premier casier libre au bout de la rangée.",
      pre: ["2.1"],
      ecrans: [
        {titre: "Plusieurs valeurs, un nom", texte: "```php\n<?php\n$jours = [\"lun\", \"mar\", \"mer\"];\necho $jours[1];   // mar\n```\nLes indices commencent à 0."},
        {titre: "Ajouter à la fin", texte: "```php\n<?php\n$t = [];\n$t[] = 5;\n$t[] = 8;\n// $t vaut [5, 8]\n```"},
        {titre: "Modifier une case", texte: "```php\n<?php\n$t = [5, 8];\n$t[0] = 7;\n// $t vaut [7, 8]\n```"},
        {titre: "Combien d'éléments ?", texte: "`count($t)` donne le nombre de cases. Le dernier indice vaut donc `count($t) - 1`."},
        {titre: "Case inexistante", texte: "`$t[10]` sur un tableau de 2 cases → *Warning: Undefined array key 10*."},
      ],
      check: {enonce: "Avec `$t = [4, 7, 1, 9];`, que vaut `$t[2]` ?", choix: ["1", "7", "9", "4"], verif: {attendu: [0]},
        explication: "Indices : 0 → 4, 1 → 7, **2 → 1**, 3 → 9.\n- 7 : c'est l'indice 1 (on compterait à partir de 1).\n- 9 : le dernier.\n- 4 : l'indice 0."}},

    {id: "6.2", titre: "Parcourir : for et foreach",
      corps: `### Avec for et count
${php(`<?php
$notes = [12, 15, 9];
for ($i = 0; $i < count($notes); $i++) {
    echo "Note $i : " . $notes[$i] . "<br />";
}`)}
Le compteur \`$i\` va de 0 à \`count - 1\` (d'où le \`<\` strict).

### Avec foreach (le plus simple)
\`foreach\` donne **chaque valeur**, l'une après l'autre, sans gérer d'indice :
${php(`<?php
$notes = [12, 15, 9];
$somme = 0;
foreach ($notes as $n) {
    $somme += $n;
}
echo $somme / count($notes);   // 12`)}
Si on a aussi besoin de l'indice : \`foreach ($notes as $i => $n)\`.

### Afficher un tableau « lisiblement »
${php(`<?php
echo implode(", ", $notes);   // 12, 15, 9  (chapitre 6.3)
echo "<pre>"; print_r($notes); echo "</pre>";   // pour déboguer`)}

> **Piège** : \`for ($i = 0; $i <= count($t); $i++)\` fait **un tour de trop** : \`$t[count($t)]\` n'existe pas.

> **Depuis le C** : \`foreach\` n'existe pas en C ; c'est la boucle la plus utilisée en PHP. \`echo $t;\` n'affiche pas le contenu (juste \`Array\` et un avertissement).`,
      rec: "La boucle `for` (chapitre 4.6) fait varier un compteur ; ici le compteur sert d'indice. `+=` ajoute à une variable (chapitre 2.6).",
      alt: "`for` : tu passes devant chaque casier en lisant son numéro. `foreach` : un tapis roulant te tend les objets un par un, sans que tu aies à connaître les numéros.",
      pre: ["6.1", "4.6"],
      ecrans: [
        {titre: "for + count", texte: "```php\n<?php\n$t = [\"a\", \"b\", \"c\"];\nfor ($i = 0; $i < count($t); $i++) {\n    echo $t[$i];\n}\n```\nabc"},
        {titre: "foreach", texte: "```php\n<?php\nforeach ($t as $v) {\n    echo $v;\n}\n```\nMême résultat, sans indice à gérer."},
        {titre: "Avec l'indice", texte: "```php\n<?php\nforeach ($t as $i => $v) {\n    echo \"$i=$v \";\n}\n```\n0=a 1=b 2=c"},
        {titre: "Une moyenne", texte: "```php\n<?php\n$s = 0;\nforeach ($notes as $n) { $s += $n; }\necho $s / count($notes);\n```"},
        {titre: "Pas d'echo de tableau", texte: "`echo $t;` affiche `Array` et un avertissement *Array to string conversion*. Utilise une boucle, `implode` ou `print_r`."},
      ],
      check: {enonce: "Quelle boucle affiche toutes les valeurs de `$t` sans risque d'erreur d'indice ?", choix: ["`foreach ($t as $v) { echo $v; }`", "`for ($i = 0; $i <= count($t); $i++) { echo $t[$i]; }`", "`for ($i = 1; $i < count($t); $i++) { echo $t[$i]; }`", "`echo $t;`"], verif: {attendu: [0]},
        explication: "`foreach` parcourt exactement les cases existantes.\n- `<= count` : un tour de trop (case inexistante).\n- Départ à 1 : oublie la case 0.\n- `echo $t` : affiche « Array »."}},

    {id: "6.3", titre: "Chaînes et tableaux : explode et implode",
      corps: `Deux fonctions font le pont entre une **chaîne** et un **tableau** :

| Fonction | De… vers… | Exemple |
|---|---|---|
| \`explode($sep, $chaine)\` | chaîne → tableau | \`explode(",", "12,15,9")\` → \`["12", "15", "9"]\` |
| \`implode($sep, $tableau)\` | tableau → chaîne | \`implode(" - ", [1, 2, 3])\` → \`"1 - 2 - 3"\` |

### Usage typique : une liste reçue
${php(`<?php
// adresse : index.php?notes=12,15,9
$notes = explode(",", $_GET['notes']);
echo count($notes) . " notes : " . implode(" | ", $notes);   // 3 notes : 12 | 15 | 9`)}

### Une ligne de fichier en champs
${php(`<?php
$ligne = "Durand;Lea;2005-11-02";
$champs = explode(";", $ligne);
echo $champs[1];   // Lea  → on peut enfin chercher par champ précis (chapitre 5.4)`)}

> **À retenir** : les morceaux produits par \`explode\` sont des **chaînes** (\`"12"\`). Les calculs marchent (conversion automatique), mais \`===\` contre un entier échoue : convertis avec \`(int)\` si besoin.

> **Piège** : l'ordre des arguments : le **séparateur d'abord** (\`explode(",", $s)\`, pas \`explode($s, ",")\`).`,
      rec: "Un tableau est une liste numérotée (6.1) ; une chaîne un texte (2.3). `$_GET` ne transporte que du texte : `explode` le découpe.",
      alt: "`explode` est une paire de ciseaux qui coupe le texte à chaque séparateur et range les morceaux dans des casiers ; `implode` est un tube de colle qui les rassemble, en mettant le séparateur entre chaque morceau.",
      pre: ["6.1", "3.3"],
      ecrans: [
        {titre: "Découper", texte: "```php\n<?php\n$t = explode(\" \", \"le chat dort\");\n// [\"le\", \"chat\", \"dort\"]\necho count($t);   // 3\n```"},
        {titre: "Recoller", texte: "```php\n<?php\necho implode(\", \", [\"PHP\", \"C\", \"SQL\"]);\n// PHP, C, SQL\n```"},
        {titre: "Depuis l'adresse", texte: "`?notes=12,15,9` → `$_GET['notes']` vaut `\"12,15,9\"`. `explode(\",\", …)` en fait un tableau de 3 notes."},
        {titre: "Des chaînes", texte: "`explode` produit `\"12\"`, pas `12`. `\"12\" + 1` marche, mais `\"12\" === 12` est faux."},
      ],
      check: {enonce: "Que donne `implode(\"-\", explode(\",\", \"a,b,c\"))` ?", choix: ["`a-b-c`", "`a,b,c`", "`abc`", "`a-,b-,c`"], verif: {attendu: [0]},
        explication: "`explode` donne `[\"a\", \"b\", \"c\"]`, `implode` les recolle avec `-`.\n- `a,b,c` : la chaîne de départ.\n- `abc` : avec un séparateur vide.\n- Les virgules ont disparu lors du découpage."}},

    {id: "6.4", titre: "Supprimer et fonctions utiles",
      corps: `### unset : supprimer une case
${php(`<?php
$t = ["a", "b", "c"];
unset($t[1]);          // supprime "b"
print_r($t);           // [0] => a  [2] => c   ← l'indice 1 a disparu !
echo count($t);        // 2`)}
\`unset\` **ne renumérote pas** : il reste un trou. Un \`for\` de 0 à \`count - 1\` lirait \`$t[1]\` (inexistant). Solutions : parcourir avec \`foreach\`, ou renuméroter avec \`$t = array_values($t);\`.

### Les fonctions à connaître
| Fonction | Rôle |
|---|---|
| \`count($t)\` | nombre d'éléments |
| \`min($t)\`, \`max($t)\` | plus petite / plus grande valeur |
| \`array_sum($t)\` | somme |
| \`sort($t)\` / \`rsort($t)\` | trie **le tableau lui-même**, croissant / décroissant |
| \`in_array($x, $t)\` | \`true\` si \`$x\` est dans \`$t\` |
| \`array_search($x, $t)\` | indice de \`$x\` (ou \`false\`) |
| \`array_reverse($t)\` | nouveau tableau à l'envers |
| \`range(1, 5)\` | \`[1, 2, 3, 4, 5]\` |
| \`mt_rand($a, $b)\` | entier aléatoire entre \`$a\` et \`$b\` inclus |

${php(`<?php
$t = [12, 5, 18, 9];
sort($t);                    // $t vaut maintenant [5, 9, 12, 18]
echo implode(" ", $t);
echo max($t) - min($t);      // 13`)}

> **Piège** : \`sort($t)\` **ne renvoie pas** le tableau trié (elle renvoie \`true\`) : elle modifie \`$t\`. \`$t = sort($t);\` détruit ton tableau !

> **Astuce** : pour un tirage aléatoire **reproductible** (utile pour tester), appelle d'abord \`mt_srand(42);\` : la suite de nombres tirés sera toujours la même.`,
      rec: "`foreach` parcourt les cases existantes, quels que soient leurs indices (6.2).",
      alt: "`unset` retire un casier de la rangée sans renuméroter les autres : il reste un trou, et le casier n° 1 n'existe plus. `array_values` repeint les numéros de 0 à n − 1.",
      pre: ["6.2"],
      ecrans: [
        {titre: "unset laisse un trou", texte: "```php\n<?php\n$t = [10, 20, 30];\nunset($t[0]);\n// indices restants : 1 et 2\n```"},
        {titre: "Renuméroter", texte: "```php\n<?php\n$t = array_values($t);\n// [20, 30], indices 0 et 1\n```"},
        {titre: "Statistiques", texte: "```php\n<?php\n$t = [4, 8, 6];\necho min($t), max($t), array_sum($t);   // 4 8 18\n```"},
        {titre: "Trier", texte: "```php\n<?php\n$t = [3, 1, 2];\nsort($t);    // [1, 2, 3]\nrsort($t);   // [3, 2, 1]\n```\nLe tableau lui-même est modifié."},
        {titre: "Chercher", texte: "```php\n<?php\nif (in_array(\"admin\", $roles)) { echo \"accès\"; }\n```"},
        {titre: "Aléatoire", texte: "```php\n<?php\nmt_srand(7);\n$de = mt_rand(1, 6);\n```\nAvec la même graine, on obtient toujours le même tirage."},
      ],
      check: {enonce: "Après `$t = [5, 6, 7]; unset($t[0]);`, quels sont les indices de `$t` ?", choix: ["1 et 2", "0 et 1", "0, 1 et 2", "aucun"], verif: {attendu: [0]},
        explication: "`unset` supprime la case 0 sans renuméroter : il reste les indices 1 et 2.\n- 0 et 1 : seulement après `array_values`.\n- La case 0 n'existe plus."}},

    {id: "6.5", titre: "Algorithmes classiques à la main",
      corps: `Les fonctions toutes faites existent, mais savoir les **réécrire** est attendu (le cours demande par exemple un tri **sans** \`sort\`).

### Minimum
${php(`<?php
$min = $t[0];                       // on suppose que le 1er est le plus petit
for ($i = 1; $i < count($t); $i++) {
    if ($t[$i] < $min) {
        $min = $t[$i];              // on a trouvé plus petit
    }
}`)}
Même idée pour le maximum (avec \`>\`). Pour la **moyenne** : une somme accumulée, divisée par \`count($t)\`.

### Tri à bulles (décroissant)
On compare les voisins et on les échange s'ils sont dans le mauvais ordre ; on recommence jusqu'à ce que tout soit rangé :
${php(`<?php
$n = count($t);
for ($i = 0; $i < $n - 1; $i++) {
    for ($j = 0; $j < $n - 1 - $i; $j++) {
        if ($t[$j] < $t[$j + 1]) {          // < : ordre décroissant
            $tmp = $t[$j];                  // échange en 3 temps
            $t[$j] = $t[$j + 1];
            $t[$j + 1] = $tmp;
        }
    }
}`)}
Après le 1er passage, la plus petite valeur est tout au bout ; après le 2e, l'avant-dernière… d'où le \`- $i\`.

> **Astuce** : PHP sait échanger en une ligne : \`[$t[$j], $t[$j + 1]] = [$t[$j + 1], $t[$j]];\`.

> **Depuis le C** : mêmes algorithmes qu'en C ; seule la syntaxe change (\`$\`, \`count\`).`,
      rec: "Boucles imbriquées (4.6) et échange de deux valeurs avec une variable temporaire : sans `$tmp`, la 1re affectation écraserait une valeur.",
      alt: "Le tri à bulles, c'est ranger une file d'élèves par taille en ne faisant échanger que des voisins : à chaque passage, le plus petit « coule » jusqu'au bout de la file.",
      pre: ["6.2", "4.6"],
      ecrans: [
        {titre: "Le minimum", texte: "On garde un « champion » (`$min = $t[0]`) et on le compare à chaque valeur : s'il y a plus petit, il devient le champion."},
        {titre: "La moyenne", texte: "```php\n<?php\n$s = 0;\nforeach ($t as $v) { $s += $v; }\n$moy = $s / count($t);\n```"},
        {titre: "Échanger deux cases", texte: "```php\n<?php\n$tmp = $t[0];\n$t[0] = $t[1];\n$t[1] = $tmp;\n```\nSans `$tmp`, on perdrait l'ancienne valeur de `$t[0]`."},
        {titre: "Un passage", texte: "Sur `[3, 8, 5]` en décroissant : 3 < 8 → échange → `[8, 3, 5]` ; 3 < 5 → échange → `[8, 5, 3]`."},
        {titre: "Plusieurs passages", texte: "On répète les passages `n - 1` fois. À chaque passage, une valeur de plus est à sa place au bout : la boucle interne peut s'arrêter plus tôt (`- $i`)."},
      ],
      check: {enonce: "Pour trouver le maximum, par quoi initialise-t-on `$max` ?", choix: ["`$t[0]`", "`0`", "`count($t)`", "`null`"], verif: {attendu: [0]},
        explication: "On part d'une valeur réelle du tableau.\n- `0` : faux si toutes les valeurs sont négatives.\n- `count($t)` : c'est un nombre d'éléments, pas une valeur.\n- `null` : la comparaison serait faussée."}},

    {id: "6.6", titre: "Tableaux à 2 dimensions",
      corps: `Un tableau peut contenir des tableaux : c'est une **matrice** (lignes × colonnes).

${php(`<?php
$m = [
    [1, 2, 3],      // ligne 0
    [4, 5, 6],      // ligne 1
];
echo $m[1][2];      // 6 : ligne 1, colonne 2
echo count($m);     // 2 lignes
echo count($m[0]);  // 3 colonnes`)}

### Remplir avec deux boucles
${php(`<?php
$m = [];
for ($i = 0; $i < 3; $i++) {          // lignes
    for ($j = 0; $j < 4; $j++) {      // colonnes
        $m[$i][$j] = $i * $j;
    }
}`)}

### Afficher en tableau HTML
${php(`<?php
echo "<table>";
foreach ($m as $ligne) {
    echo "<tr>";
    foreach ($ligne as $v) {
        echo "<td>$v</td>";
    }
    echo "</tr>";
}
echo "</table>";`)}
L'onglet **Page** de l'éditeur montre un vrai tableau. \`unset($m[$i][$j])\` supprime une case.

> **Depuis le C** : pas de taille fixe (\`int m[10][15]\`) ; chaque ligne peut même avoir une longueur différente. Les indices restent \`[ligne][colonne]\` à partir de 0.`,
      rec: "Boucles imbriquées : la boucle intérieure fait tous ses tours pour **chaque** tour de la boucle extérieure (4.6). `foreach` donne chaque élément (6.2), ici chaque ligne.",
      alt: "Une matrice est un immeuble : `$m[2][3]` = étage 2, porte 3. Pour visiter toutes les portes, on prend chaque étage (boucle extérieure), puis chaque porte de l'étage (boucle intérieure).",
      pre: ["6.2"],
      ecrans: [
        {titre: "Un tableau de tableaux", texte: "```php\n<?php\n$m = [[1, 2], [3, 4]];\necho $m[0][1];   // 2\n```\nPremier indice : la ligne. Second : la colonne."},
        {titre: "Dimensions", texte: "`count($m)` = nombre de lignes ; `count($m[0])` = nombre de colonnes de la 1re ligne."},
        {titre: "Remplir", texte: "```php\n<?php\nfor ($i = 0; $i < 2; $i++) {\n    for ($j = 0; $j < 3; $j++) {\n        $m[$i][$j] = 0;\n    }\n}\n```"},
        {titre: "Parcourir", texte: "```php\n<?php\nforeach ($m as $ligne) {\n    foreach ($ligne as $v) { echo $v . \" \"; }\n    echo \"<br />\";\n}\n```"},
        {titre: "En tableau HTML", texte: "`<table>`, une `<tr>` par ligne, une `<td>` par valeur : l'onglet Page affiche une vraie grille."},
      ],
      check: {enonce: "Avec `$m = [[1, 2, 3], [4, 5, 6]];`, que vaut `$m[0][2]` ?", choix: ["3", "4", "2", "6"], verif: {attendu: [0]},
        explication: "Ligne 0 = `[1, 2, 3]`, colonne 2 = **3**.\n- 4 : `$m[1][0]`.\n- 2 : `$m[0][1]`.\n- 6 : `$m[1][2]`."}},
  ],
  items: [
    saisie("php6-001", "6.1", "Avec `$t = [[L]];`, que vaut `$t[[[I]]]` ?", ["[[R]]"], "Les indices commencent à 0 : la case [[I]] contient **[[R]]**.", {num: "[[R]]"}),
    qcm("php6-002", "6.1", "Après ce code, que vaut `count($t)` ?\n```php\n<?php\n$t = [];\n$t[] = \"a\";\n$t[] = \"b\";\n$t[] = \"c\";\n```", ["3", "2", "0", "1"],
      "Chaque `$t[] = …` ajoute une case à la fin : 3 cases.\n- 2 : ce serait le dernier **indice**, pas le nombre d'éléments."),
    trous("php6-003", "6.1", "<?php\n$fruits = [_];\n$fruits[_] = \"pomme\";\n$fruits[] = \"poire\";\necho [_]($fruits);   // 2", ["[]", "[]", "count", "strlen", "0"], ["[]", "[]", "count"],
      "`[]` crée un tableau vide ; `$fruits[] = …` ajoute à la fin ; `count` compte les éléments."),
    qcm("php6-004", "6.1", "Que se passe-t-il avec `echo $t[5];` si `$t` n'a que 3 cases ?", ["Avertissement *Undefined array key 5*, rien d'affiché", "Erreur fatale", "Affiche 0", "PHP agrandit le tableau"],
      "Lire une case absente donne un avertissement et `null` (affiché comme vide).\n- Le script continue.\n- Rien n'est créé en **lisant**."),
    saisie("php6-005", "6.2", "Qu'affiche ce code ?\n```php\n<?php\n$t = [[L]];\n$s = 0;\nforeach ($t as $v) {\n    $s += $v;\n}\necho $s;\n```", ["[[S]]"], "On additionne toutes les valeurs : **[[S]]**.", {num: "[[S]]"}),
    qcm("php6-006", "6.2", "Combien de tours fait `for ($i = 0; $i <= count($t); $i++)` sur un tableau de 4 éléments ?", ["5 (un de trop)", "4", "3", "0"],
      "De 0 à 4 inclus : 5 tours, et `$t[4]` n'existe pas.\n- Pour 4 tours : `$i < count($t)`."),
    trous("php6-007", "6.2", "<?php\n$villes = [\"Lyon\", \"Lille\", \"Nice\"];\n[_] ($villes [_] $i => $v) {\n    echo \"$i : $v<br />\";\n}", ["foreach", "as", "for", "in", "=>"], ["foreach", "as"],
      "`foreach ($tableau as $indice => $valeur)`."),
    qcm("php6-008", "6.2", "Qu'affiche `echo $t;` si `$t` est un tableau ?", ["`Array` et un avertissement", "toutes les valeurs", "la première valeur", "rien"],
      "`echo` ne sait pas afficher un tableau : *Array to string conversion*.\n- Utilise une boucle, `implode` ou `print_r`."),
    saisie("php6-009", "6.3", "Que vaut `count(explode(\"[[SEP]]\", \"[[CH]]\"))` ?", ["[[N]]"], "La chaîne est coupée à chaque `[[SEP]]` : **[[N]]** morceaux.", {num: "[[N]]"}),
    saisie("php6-010", "6.3", "Qu'affiche `echo implode(\"[[SEP]]\", [[[L]]]);` ?", ["[[R]]"], "Les valeurs sont recollées avec `[[SEP]]` entre elles : **[[R]]**.", {motif: "[[RM]]", exemple: "[[R]]", flags: ""}),
    qcm("php6-011", "6.3", "Quel est le type de `explode(\",\", \"1,2,3\")[0]` ?", ["string", "int", "array", "bool"],
      "`explode` produit des **chaînes** : `\"1\"`.\n- `int` : seulement après `(int)`.\n- `array` : c'est le type du résultat entier, pas de sa case 0."),
    qcm("php6-012", "6.4", "Après `$t = [10, 20, 30]; unset($t[1]);`, que donne `print_r($t)` ?", ["`[0] => 10, [2] => 30`", "`[0] => 10, [1] => 30`", "`[0] => 10, [1] => 20`", "`[1] => 20`"],
      "`unset` supprime la case 1 sans renuméroter : il reste les indices 0 et 2.\n- `[1] => 30` : seulement après `array_values`."),
    saisie("php6-013", "6.4", "Avec `$t = [[L]];`, que vaut `max($t) - min($t)` ?", ["[[R]]"], "Max [[MAX]], min [[MIN]] : [[MAX]] − [[MIN]] = **[[R]]**.", {num: "[[R]]"}),
    qcm("php6-014", "6.4", "Que fait `$t = sort($t);` ?", ["Remplace le tableau par `true` (on perd les données)", "Trie le tableau", "Renvoie une copie triée", "Provoque une erreur"],
      "`sort` trie le tableau **sur place** et renvoie `true` : on écrase donc `$t` avec `true`.\n- La bonne écriture : `sort($t);` seul."),
    multi("php6-015", "6.4", "Coche les fonctions qui **modifient le tableau passé** au lieu de renvoyer un nouveau tableau.", ["`sort`", "`rsort`", "`array_reverse`", "`array_values`"], [0, 1],
      "`sort` et `rsort` trient sur place. `array_reverse` et `array_values` renvoient un **nouveau** tableau."),
    saisie("php6-016", "6.4", "Avec `$t = [[L]];`, que renvoie `in_array([[X]], $t)` ? (true ou false)", ["[[R]]"], "[[X]] [[EST]] dans le tableau : **[[R]]**.", {motif: "[[R]]", exemple: "[[R]]"}),
    qcm("php6-017", "6.5", "Dans le tri à bulles décroissant, quand échange-t-on `$t[$j]` et `$t[$j + 1]` ?", ["Si `$t[$j] < $t[$j + 1]`", "Si `$t[$j] > $t[$j + 1]`", "Toujours", "Si `$j` est pair"],
      "En décroissant, le plus grand doit passer devant : on échange quand le premier est plus petit.\n- `>` : ce serait pour un tri croissant."),
    trous("php6-018", "6.5", "<?php\n// échanger $t[0] et $t[1]\n$tmp = $t[0];\n$t[0] = [_];\n$t[1] = [_];", ["$t[1]", "$tmp", "$t[0]"], ["$t[1]", "$tmp"],
      "On sauvegarde `$t[0]`, on y copie `$t[1]`, puis on met l'ancienne valeur (`$tmp`) dans `$t[1]`."),
    saisie("php6-019", "6.5", "Tri à bulles **décroissant** de `[[[L]]]` : à quoi ressemble le tableau après le **1er passage** de la boucle intérieure ? (écris les valeurs séparées par des virgules)", ["[[P1]]"],
      "On compare les voisins de gauche à droite et on échange quand le premier est plus petit : **[[P1]]**. La plus petite valeur est arrivée au bout.", {motif: "\\[?\\s*[[P1M]]\\s*\\]?", exemple: "[[P1]]"}),
    saisie("php6-020", "6.6", "Avec `$m = [[M]];`, que vaut `$m[[[I]]][[[J]]]` ?", ["[[R]]"], "Ligne [[I]], colonne [[J]] : **[[R]]**.", {num: "[[R]]"}),
    qcm("php6-021", "6.6", "Comment obtenir le nombre de **colonnes** d'une matrice `$m` (lignes de même longueur) ?", ["`count($m[0])`", "`count($m)`", "`count($m[][0])`", "`strlen($m)`"],
      "Une ligne est un tableau : sa longueur est le nombre de colonnes.\n- `count($m)` donne le nombre de lignes.\n- `$m[][0]` n'est pas une lecture valide."),
    trous("php6-022", "6.6", "<?php\nfor ($i = 0; $i < 3; $i++) {\n    for ($j = 0; $j < 4; $j++) {\n        $m[[_]][[_]] = 0;\n    }\n}", ["$i", "$j", "$m"], ["$i", "$j"],
      "Premier indice : la ligne (`$i`, boucle extérieure) ; second : la colonne (`$j`)."),

    exo("php6-101", "6.3", "Bulletin de notes", {origine: "cours",
      enonce: BLOC(but("analyser une liste de notes reçue dans l'adresse."), recoit("`$_GET['notes']` : des notes entières séparées par des virgules (ex. `[[CSV]]`)"),
        fait("découpe la liste en tableau ;", "calcule le nombre de notes, la moyenne (arrondie à 2 décimales avec `round`) et la meilleure note."),
        affiche("trois lignes : `Notes : …` (les notes séparées par `, `), `Moyenne : …`, `Meilleure : …`."), exemple("notes=[[CSV]]", "Notes : [[LISTE]]\nMoyenne : [[MOY]]\nMeilleure : [[MAX]]")),
      guidage: "**Plan** : `explode` → `implode` pour l'affichage → `array_sum` / `count` → `round(…, 2)` → `max`.",
      etapes: [
        etape("Écris l'instruction qui range dans `$notes` le tableau des notes reçues.", "Instruction ?", re(`\\$notes\\s*=\\s*explode\\s*\\(\\s*(["']),\\1\\s*,\\s*\\$_GET\\[\\s*(["'])notes\\2\\s*\\]\\s*\\)\\s*;?`, `$notes = explode(",", $_GET['notes']);`, ""),
          "`$notes = explode(\",\", $_GET['notes']);` : séparateur d'abord, chaîne ensuite.", {indices: ["`explode(séparateur, chaîne)`."], duree: 0.8}),
        etape("Avec les notes de l'exemple, que vaut la moyenne arrondie à 2 décimales ?", "Moyenne ?", nb("[[MOY]]", 0.01), "Somme [[SOMME]] / [[N]] notes = **[[MOY]]**.", {indices: ["Additionne puis divise par le nombre de notes."]}),
        code("Écris le script :\n1. `$notes = explode(…);` ;\n2. `echo \"Notes : \" . implode(\", \", $notes) . \"<br />\";` ;\n3. `$moy = round(array_sum($notes) / count($notes), 2);` et la ligne `Moyenne : …` ;\n4. la ligne `Meilleure : ` avec `max($notes)`.", "Écris le script complet.",
          `<?php\n$notes = explode(",", $_GET['notes']);\necho "Notes : " . implode(", ", $notes) . "<br />";\n$moy = round(array_sum($notes) / count($notes), 2);\necho "Moyenne : " . $moy . "<br />";\necho "Meilleure : " . max($notes);`,
          [T({get: {notes: "[[CSV]]"}}), T({get: {notes: "10,20"}}), T({get: {notes: "7"}})], {exige: [{motif: "explode\\s*\\(", msg: "Découpe la liste avec explode."}],
            indices: ["Trois `echo`, les deux premiers terminés par `<br />`.", "`round(array_sum($notes) / count($notes), 2)`"], duree: 5}),
      ]}),
    exo("php6-102", "6.5", "Statistiques d'un tirage aléatoire", {origine: "td",
      enonce: BLOC(but("remplir un tableau d'entiers aléatoires, puis en calculer le minimum, le maximum et la moyenne **à la main**. (Cours, exercice slide 38)"),
        recoit("`$_GET['n']` : le nombre de valeurs à tirer", "`$_GET['graine']` : la graine du tirage (pour obtenir toujours les mêmes nombres)"),
        fait("appelle `mt_srand(graine)` puis remplit un tableau de `n` entiers `mt_rand(0, 1000)` ;", "affiche le tableau (valeurs séparées par une espace) ;", "cherche le minimum et le maximum **avec une boucle** (sans `min` ni `max`) ;", "calcule la moyenne arrondie à 2 décimales."),
        affiche("4 lignes : les valeurs, `Min : …`, `Max : …`, `Moyenne : …`."), exemple("n=5, graine=[[G]]", "[[PAGE]]")),
      guidage: "**Plan** : 1. `mt_srand` + boucle de remplissage → 2. `implode` → 3. `$min = $max = $t[0];` puis une boucle de comparaison → 4. `array_sum` / `count`.\n\n**Piège** : la graine doit être fixée **avant** le premier `mt_rand`.",
      etapes: [
        code("Jalon : remplis le tableau et affiche-le.\n1. `$n = (int) $_GET['n'];` et `mt_srand((int) $_GET['graine']);` ;\n2. `$t = [];` puis une boucle de `n` tours avec `$t[] = mt_rand(0, 1000);` ;\n3. `echo implode(\" \", $t);`.", "Jalon : remplir et afficher.",
          `<?php\n$n = (int) $_GET['n'];\nmt_srand((int) $_GET['graine']);\n$t = [];\nfor ($i = 0; $i < $n; $i++) {\n    $t[] = mt_rand(0, 1000);\n}\necho implode(" ", $t);`,
          [T({get: {n: "5", graine: "[[G]]"}}), T({get: {n: "3", graine: "1"}})], {indices: ["Une boucle `for` de 0 à `$n - 1`."], duree: 3, guideSeul: true}),
        etape("Pour chercher le minimum, quelle valeur donne-t-on à `$min` avant la boucle ?", "Valeur initiale de $min ?", re(`\\$t\\[\\s*0\\s*\\]`, "$t[0]"), "`$t[0]` : une vraie valeur du tableau (jamais 0 ni 1000 « au hasard »).", {indices: ["La première case du tableau."]}),
        code("Complète le script : après l'affichage (`<br />` à la fin de la ligne des valeurs), cherche `$min` et `$max` avec une boucle (sans `min` ni `max`), puis affiche `Min : …`, `Max : …` et `Moyenne : …` (arrondie à 2 décimales).", "Écris le script complet.",
          `<?php\n$n = (int) $_GET['n'];\nmt_srand((int) $_GET['graine']);\n$t = [];\nfor ($i = 0; $i < $n; $i++) {\n    $t[] = mt_rand(0, 1000);\n}\necho implode(" ", $t) . "<br />";\n$min = $t[0];\n$max = $t[0];\nforeach ($t as $v) {\n    if ($v < $min) {\n        $min = $v;\n    }\n    if ($v > $max) {\n        $max = $v;\n    }\n}\necho "Min : " . $min . "<br />";\necho "Max : " . $max . "<br />";\necho "Moyenne : " . round(array_sum($t) / count($t), 2);`,
          [T({get: {n: "5", graine: "[[G]]"}}), T({get: {n: "100", graine: "[[G2]]"}}), T({get: {n: "1", graine: "9"}})],
          {depart: `<?php\n$n = (int) $_GET['n'];\nmt_srand((int) $_GET['graine']);\n$t = [];\nfor ($i = 0; $i < $n; $i++) {\n    $t[] = mt_rand(0, 1000);\n}\necho implode(" ", $t);`,
            interdit: [{motif: "\\b(min|max)\\s*\\(", msg: "Cherche le minimum et le maximum avec une boucle, sans les fonctions min et max."}],
            indices: ["`$min = $t[0]; $max = $t[0];` puis `foreach ($t as $v)` avec deux `if`.", "N'oublie pas d'ajouter `<br />` après la ligne des valeurs."], duree: 7}),
      ]}),
    exo("php6-103", "6.5", "Tri décroissant sans sort", {origine: "td",
      enonce: BLOC(but("trier un tableau par ordre décroissant **sans** `sort` ni `rsort`, avec le tri à bulles. (Cours, exercice slide 48)"), recoit("`$_GET['t']` : des entiers séparés par des virgules"),
        fait("découpe la liste en tableau d'entiers ;", "trie le tableau du plus grand au plus petit en échangeant des voisins."), affiche("les valeurs triées séparées par une espace."), exemple("t=[[CSV]]", "[[TRI]]")),
      guidage: "**Plan** : `explode` → deux boucles imbriquées → comparer `$t[$j]` et `$t[$j + 1]` → échange en 3 temps → `implode`.",
      etapes: [
        etape("Écris l'échange de `$t[$j]` et `$t[$j + 1]` en trois instructions (sur une ligne, séparées par des espaces).", "Échange ?",
          re(`\\$tmp\\s*=\\s*\\$t\\[\\s*\\$j\\s*\\]\\s*;\\s*\\$t\\[\\s*\\$j\\s*\\]\\s*=\\s*\\$t\\[\\s*\\$j\\s*\\+\\s*1\\s*\\]\\s*;\\s*\\$t\\[\\s*\\$j\\s*\\+\\s*1\\s*\\]\\s*=\\s*\\$tmp\\s*;?`, "$tmp = $t[$j]; $t[$j] = $t[$j + 1]; $t[$j + 1] = $tmp;", ""),
          "`$tmp = $t[$j]; $t[$j] = $t[$j + 1]; $t[$j + 1] = $tmp;`", {indices: ["Sauvegarde d'abord `$t[$j]` dans `$tmp`."], duree: 1}),
        etape("Sur `[[[CSV]]]`, à quoi ressemble le tableau après le **1er passage** (voisins de gauche à droite, échange si le premier est plus petit) ?", "Après le 1er passage ?", re("\\[?\\s*[[P1M]]\\s*\\]?", "[[P1]]"), "Après un passage : **[[P1]]** (la plus petite valeur est au bout).", {indices: ["Avance de gauche à droite en comparant chaque paire de voisins."], duree: 1}),
        code("Écris le script :\n1. `$t = explode(\",\", $_GET['t']);` ;\n2. `$n = count($t);` ;\n3. `for ($i = 0; $i < $n - 1; $i++)` puis `for ($j = 0; $j < $n - 1 - $i; $j++)` ;\n4. si `$t[$j] < $t[$j + 1]`, échange ;\n5. `echo implode(\" \", $t);`.", "Écris le script complet.",
          `<?php\n$t = explode(",", $_GET['t']);\n$n = count($t);\nfor ($i = 0; $i < $n - 1; $i++) {\n    for ($j = 0; $j < $n - 1 - $i; $j++) {\n        if ((int) $t[$j] < (int) $t[$j + 1]) {\n            $tmp = $t[$j];\n            $t[$j] = $t[$j + 1];\n            $t[$j + 1] = $tmp;\n        }\n    }\n}\necho implode(" ", $t);`,
          [T({get: {t: "[[CSV]]"}}), T({get: {t: "1,2,3,4,5"}}), T({get: {t: "9,25,100,3"}})],
          {interdit: [{motif: "\\b(r?sort|usort|uasort|arsort|asort|krsort|ksort)\\s*\\(", msg: "Trie sans les fonctions de tri de PHP (c'est le but de l'exercice)."}],
            indices: ["La boucle intérieure compare les voisins ; la boucle extérieure répète les passages.", "Les valeurs de `explode` sont des chaînes : `\"9\" < \"25\"` compare bien des nombres ici (chaînes numériques), mais `(int)` rend l'intention claire."], duree: 7}),
      ]}),
    exo("php6-104", "6.6", "Matrice des pairs", {origine: "td",
      enonce: BLOC(but("remplir une matrice d'entiers aléatoires et l'afficher en remplaçant les impairs par `X`. (Cours, exercice slide 39)"),
        recoit("`$_GET['l']`, `$_GET['c']` : nombre de lignes et de colonnes", "`$_GET['graine']` : la graine du tirage"),
        fait("après `mt_srand(graine)`, remplit la matrice ligne par ligne avec `mt_rand(-100, 100)` ;", "calcule la moyenne de tous les éléments (arrondie à 2 décimales) ;", "affiche la matrice dans un tableau HTML (`<table>`, `<tr>`, `<td>`), chaque nombre impair remplacé par `X`."),
        affiche("le tableau, puis `Moyenne : …`. Écris les cellules collées (`<td>…</td><td>…</td>`), sans espace entre elles : la page est comparée case par case.")),
      guidage: "**Plan** : boucles imbriquées pour remplir (`$m[$i][$j]`) → une somme et un compteur → boucles imbriquées pour afficher, avec `$v % 2 == 0`.\n\n**Piège** : `-7 % 2` vaut `-1` (pas 1) : teste la parité avec `== 0`.",
      etapes: [
        etape("Écris la condition « `$v` est pair » qui marche aussi pour les nombres négatifs.", "Condition ?", re(`\\$v\\s*%\\s*2\\s*(==|===)\\s*0`, "$v % 2 == 0", ""), "`$v % 2 == 0` : pour un négatif impair, le reste vaut -1, donc on compare à 0, pas à 1.", {indices: ["Compare le reste à 0."]}),
        code("Jalon : remplis la matrice et affiche-la en tableau HTML **sans** remplacer les impairs.\n1. lis `l`, `c`, appelle `mt_srand(...)` ;\n2. `for ($i…) for ($j…) $m[$i][$j] = mt_rand(-100, 100);` ;\n3. `echo \"<table>\";` puis, pour chaque ligne, `<tr>` et une `<td>` par valeur ; `</table>`.", "Jalon : remplir et afficher.",
          `<?php\n$l = (int) $_GET['l'];\n$c = (int) $_GET['c'];\nmt_srand((int) $_GET['graine']);\n$m = [];\nfor ($i = 0; $i < $l; $i++) {\n    for ($j = 0; $j < $c; $j++) {\n        $m[$i][$j] = mt_rand(-100, 100);\n    }\n}\necho "<table>";\nforeach ($m as $ligne) {\n    echo "<tr>";\n    foreach ($ligne as $v) {\n        echo "<td>" . $v . "</td>";\n    }\n    echo "</tr>";\n}\necho "</table>";`,
          [T({get: {l: "2", c: "3", graine: "[[G]]"}})], {indices: ["Deux boucles pour remplir, deux boucles pour afficher."], duree: 4, guideSeul: true}),
        code("Complète : chaque impair est affiché `X`, et après le tableau affiche `Moyenne : …` (moyenne de **tous** les nombres, arrondie à 2 décimales).", "Écris le script complet.",
          `<?php\n$l = (int) $_GET['l'];\n$c = (int) $_GET['c'];\nmt_srand((int) $_GET['graine']);\n$m = [];\nfor ($i = 0; $i < $l; $i++) {\n    for ($j = 0; $j < $c; $j++) {\n        $m[$i][$j] = mt_rand(-100, 100);\n    }\n}\n$somme = 0;\necho "<table>";\nforeach ($m as $ligne) {\n    echo "<tr>";\n    foreach ($ligne as $v) {\n        $somme += $v;\n        if ($v % 2 == 0) {\n            echo "<td>" . $v . "</td>";\n        } else {\n            echo "<td>X</td>";\n        }\n    }\n    echo "</tr>";\n}\necho "</table>";\necho "Moyenne : " . round($somme / ($l * $c), 2);`,
          [T({get: {l: "2", c: "3", graine: "[[G]]"}}), T({get: {l: "10", c: "15", graine: "[[G2]]"}})],
          {depart: `<?php\n$l = (int) $_GET['l'];\n$c = (int) $_GET['c'];\nmt_srand((int) $_GET['graine']);\n$m = [];\nfor ($i = 0; $i < $l; $i++) {\n    for ($j = 0; $j < $c; $j++) {\n        $m[$i][$j] = mt_rand(-100, 100);\n    }\n}\necho "<table>";\nforeach ($m as $ligne) {\n    echo "<tr>";\n    foreach ($ligne as $v) {\n        echo "<td>" . $v . "</td>";\n    }\n    echo "</tr>";\n}\necho "</table>";`,
            indices: ["Dans la boucle intérieure : additionne `$v` à `$somme`, puis un `if ($v % 2 == 0)` choisit entre `$v` et `X`.", "Il y a `$l * $c` nombres en tout."], duree: 7}),
      ]}),
  ],
};

const listes = [[12, 5, 18, 9], [3, 14, 7, 1, 10], [20, 4, 16], [8, 2, 11, 6, 15], [13, 19, 2, 7], [5, 1, 9, 12, 4, 6]];
const passage = t => { const x = t.slice(); for(let j = 0; j < x.length - 1; j++) if(x[j] < x[j + 1]) [x[j], x[j + 1]] = [x[j + 1], x[j]]; return x; };
const r2 = x => Math.round(x * 100) / 100;
export default {
  banque: "php/php-6-tableaux.json", n: 6,
  items: {
    "php6-001": {tirer: R => { const t = R.un(listes); const I = R.entre(0, t.length - 1); return {L: "[" + t.join(", ") + "]", I, R: t[I]}; }},
    "php6-005": {tirer: R => { const t = R.un(listes); return {L: "[" + t.join(", ") + "]", S: t.reduce((a, b) => a + b, 0)}; }},
    "php6-009": {tirer: R => { const SEP = R.un([",", ";", "-", " "]); const n = R.entre(2, 6); const CH = R.melange(["a", "b", "c", "d", "e", "f", "g"]).slice(0, n).join(SEP); return {SEP, CH, N: n}; }},
    "php6-010": {tirer: R => { const SEP = R.un([" | ", "-", ", ", "/"]); const t = R.un(listes).slice(0, 3); const res = t.join(SEP); return {SEP, L: t.join(", "), R: res, RM: res.replace(/[|/]/g, "\\$&")}; }},
    "php6-013": {tirer: R => { const t = R.un(listes); return {L: "[" + t.join(", ") + "]", MAX: Math.max(...t), MIN: Math.min(...t), R: Math.max(...t) - Math.min(...t)}; }},
    "php6-016": {tirer: R => { const t = R.un(listes); const X = R.un([t[0], t[1], 17, 3, 0, 21]); const r = t.includes(X); return {L: "[" + t.join(", ") + "]", X, R: r ? "true" : "false", EST: r ? "est" : "n'est pas"}; }},
    "php6-019": {tirer: R => { const t = R.un(listes); const p = passage(t); return {L: t.join(", "), P1: p.join(", "), P1M: p.join("\\s*,\\s*")}; }},
    "php6-020": {tirer: R => { const L = R.entre(2, 3), C = R.entre(2, 4); const m = Array.from({length: L}, () => Array.from({length: C}, () => R.entre(0, 9)));
        const I = R.entre(0, L - 1), J = R.entre(0, C - 1); return {M: "[" + m.map(l => "[" + l.join(", ") + "]").join(", ") + "]", I, J, R: m[I][J]}; }},
    "php6-101": {tirer: R => { const t = R.melange([8, 11, 12, 14, 15, 16, 17, 9, 13, 18]).slice(0, R.entre(3, 6)); const s = t.reduce((a, b) => a + b, 0);
        return {CSV: t.join(","), LISTE: t.join(", "), N: t.length, SOMME: s, MOY: r2(s / t.length), MAX: Math.max(...t)}; }},
    "php6-102": {tirer: R => ({G: R.entre(1, 999), G2: R.entre(1000, 9999)}), calculPHP: {PAGE: {item: true, etape: 2, test: 0}}},
    "php6-103": {tirer: R => { const t = R.melange([3, 41, 7, 18, 26, 5, 12, 33, 9]).slice(0, R.entre(4, 6)); const p = passage(t);
        return {CSV: t.join(","), TRI: t.slice().sort((a, b) => b - a).join(" "), P1: p.join(", "), P1M: p.join("\\s*,\\s*")}; }},
    "php6-104": {tirer: R => ({G: R.entre(1, 999), G2: R.entre(1000, 9999)})},
  },
};

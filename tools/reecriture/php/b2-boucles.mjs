/* Brique 2 du module PHP : Conditions et boucles (ch. 4). Réécriture du 15 déc. 2026. */
import {code, C, CM, T, Q, LIT, EXO, t} from "./outils.mjs";

const B = "php-b-boucles";
const carte = (id, recto, verso) => ({id, recto, verso});
const lit = src => "Qu'affiche ce code ?\n" + code(src);
const err = src => "Quelle est l'erreur dans ce code ?\n" + code(src);
const DEP2 = "<?php\n// size et character sont déjà définis\n\n";

const ch4 = {
  briques: [{id: B, titre: "Conditions et boucles", notions: ["4.1", "4.2", "4.3", "4.4", "4.5", "4.6", "4.7"]}],
  retirerBriques: ["php-4-conditions-boucles-b-01"],
  brique: B,
  notions: {
    "4.1": {sert: "Tous les cas limites des exos du prof (`ERROR`, `EMPTY`, `NONE`) se traitent avec un `if / elseif / else` placé avant le cas normal.",
      cartes: [carte("php4-c-01", "Dans `if / elseif / else`, combien de blocs s'exécutent au plus ?", "Un seul : le premier dont la condition est vraie (ou le `else`).")], methode: "php4-107"},
    "4.2": {sert: "Comparer deux utilisateurs, une saisie, un code : choisir entre `==` et `===` change le résultat dès que les types diffèrent.",
      cartes: [carte("php4-c-02", "`\"5\" == 5` et `\"5\" === 5` ?", "`true` (valeurs égales après conversion) et `false` (types différents)")]},
    "4.3": {sert: "Une condition de bordure ou d'accès combine plusieurs tests : `&&` (tous vrais), `||` (au moins un), `!` (le contraire).",
      cartes: [carte("php4-c-03", "« `$x` entre 1 et 100 inclus » en PHP ?", "`$x >= 1 && $x <= 100` (on répète `$x`)")]},
    "4.4": {sert: "Quand une variable prend une valeur parmi une liste connue (jour, commande, menu), `switch` est plus lisible qu'une suite de `elseif`.",
      cartes: [carte("php4-c-04", "Que se passe-t-il si on oublie `break` à la fin d'un `case` ?", "L'exécution continue dans les `case` suivants, jusqu'au prochain `break` ou à la fin du `switch`.")]},
    "4.5": {sert: "Quand on ne sait pas d'avance combien de tours faire (lire un fichier, découper un nombre), on boucle avec `while`.",
      cartes: [carte("php4-c-05", "Quelle boucle exécute son bloc au moins une fois ?", "`do { … } while (condition);` : la condition est testée **après** le bloc.")]},
    "4.6": {sert: "Les figures, tables et parcours de tableaux des exos se font avec des `for`, souvent deux imbriqués (lignes puis colonnes).",
      cartes: [carte("php4-c-06", "Un `for` qui fait exactement `$size` tours ?", "`for ($i = 0; $i < $size; $i++)`"),
               carte("php4-c-07", "Séparateur des trois parties d'un `for` ?", "Le point-virgule : `for (départ; condition; pas)`")], methode: "php4-110"},
    "4.7": {sert: "Arrêter une recherche dès qu'on a trouvé (`break`) ou sauter un cas sans intérêt (`continue`) : c'est ce qui rend le test des nombres premiers rapide.",
      cartes: [carte("php4-c-08", "`break` et `continue` dans une boucle ?", "`break` quitte la boucle ; `continue` passe directement au tour suivant.")]},
  },
  items: {
    "php4-001": {niveau: 1}, "php4-002": {niveau: 2}, "php4-003": {niveau: 2}, "php4-004": {niveau: 2},
    "php4-005": {niveau: 2}, "php4-006": {niveau: 2}, "php4-007": {niveau: 3}, "php4-008": {niveau: 1},
    "php4-009": {niveau: 1}, "php4-010": {niveau: 2}, "php4-011": {niveau: 3},
    "php4-012": {niveau: 2}, "php4-013": {niveau: 1}, "php4-014": {niveau: 1},
    "php4-015": {niveau: 2}, "php4-016": {niveau: 1},
    "php4-017": {forme: "question", niveau: 1, enonce: null, calcul: {R: "<?php $n = 0; for ($i = [[D]]; $i < [[F]]; $i++) { $n++; } echo $n;"},
      etapes: [{notions: ["4.6"], question: "Combien de tours fait cette boucle ?\n" + code("for ($i = [[D]]; $i < [[F]]; $i++) {\n    // …\n}"), rep: T("[[R]]"),
        corrige: "`$i` prend les valeurs de [[D]] à [[F]] **exclu** (`<`) : [[F]] − [[D]] = **[[R]]** tours."}]},
    "php4-018": {forme: "question", niveau: 2, enonce: null, verif: "sortie", calcul: {R: "@question"},
      etapes: [{notions: ["4.6"], question: lit(`<?php
$s = 0;
for ($i = 1; $i <= [[N]]; $i++) {
    $s += $i;
}
echo $s;`), rep: T("[[R]]"), corrige: "La boucle additionne 1 + 2 + … + [[N]] (borne **incluse**, `<=`) : **[[R]]**."}]},
    "php4-019": {niveau: 1}, "php4-020": {niveau: 2}, "php4-021": {niveau: 1},
    "php4-101": EXO({id: "php4-101", notion: "4.3", niveau: 1, origine: "td", source: "Slides, exercice « login » (slide 32)", titre: "Accès autorisé ?", duree: 5,
      enonce: "Le but : vérifier un login et un mot de passe.\n\nLe bon couple est rangé **dans le programme** : login `adam`, mot de passe `bic2026`. Soit deux entrées `login` et `password` (ce que l'utilisateur a tapé), afficher `accès autorisé` si les deux sont corrects, sinon `accès refusé`.",
      vars: ["login", "password"],
      tests: [t({login: "adam", password: "bic2026"}, "accès autorisé"), t({login: "adam", password: "1234"}, "accès refusé", {nom: "mauvais mot de passe"}),
              t({login: "lea", password: "bic2026"}, "accès refusé", {nom: "mauvais login"}), t({login: "Adam", password: "bic2026"}, "@auto", {cache: true})],
      exemple: `<?php
$goodLogin = "adam";
$goodPassword = "bic2026";
if ($login === $goodLogin && $password === $goodPassword) {
    echo "accès autorisé";
} else {
    echo "accès refusé";
}`,
      depart: "<?php\n// login et password sont déjà définis\n$goodLogin = \"adam\";\n$goodPassword = \"bic2026\";\n\n",
      guidage: "Une seule condition qui exige les **deux** égalités, puis `else`.",
      raisonnement: "L'accès n'est autorisé que si le login **et** le mot de passe sont bons : les deux comparaisons sont reliées par `&&`. Une seule fausse suffit à refuser. La comparaison de chaînes est sensible à la casse : `Adam` n'est pas `adam`.",
      etapes: [
        {plan: "L'opérateur", consigne: "Quel opérateur relie « login correct » et « mot de passe correct » ?", question: "Opérateur ?", guide: true, rep: T("&&", "and"),
          indices: ["Les deux doivent être vrais en même temps."], corrige: "`&&` : vrai seulement si les deux conditions sont vraies."},
        {plan: "La condition complète", tests: [0, 1, 2, 3], poids: 3,
          indices: ["`if ($login === $goodLogin && $password === $goodPassword)`"],
          corrige: "```php\nif ($login === $goodLogin && $password === $goodPassword) {\n    echo \"accès autorisé\";\n} else {\n    echo \"accès refusé\";\n}\n```"},
      ]}),
    "php4-102": EXO({id: "php4-102", notion: "4.6", niveau: 1, titre: "Table de multiplication", duree: 4,
      enonce: "Le but : répéter une ligne avec une boucle `for`.\n\nSoit une entrée `n` (un entier), afficher la table de multiplication de `n`, de 1 à 10 : une ligne par multiplication, au format `n x i = résultat`.",
      vars: ["n"],
      tests: [t({n: 7}, "@auto"), t({n: 0}, "@auto"), t({n: 12}, "@auto", {cache: true})],
      exemple: `<?php
for ($i = 1; $i <= 10; $i++) {
    echo $n . " x " . $i . " = " . ($n * $i) . "\\n";
}`,
      depart: "<?php\n// n est déjà défini\n\n",
      guidage: "Un `for` de 1 à 10 **inclus**, une ligne par tour terminée par `\"\\n\"`.",
      raisonnement: "On connaît le nombre de tours (10) : c'est un `for`, de 1 à 10 inclus (`<=`). À chaque tour on écrit la ligne, en mettant le produit entre parenthèses pour qu'il soit calculé avant d'être collé.",
      etapes: [
        {plan: "L'en-tête du for", consigne: "Écris l'en-tête d'un `for` dont `$i` va de 1 à 10 inclus.", question: "En-tête ?", guide: true,
          rep: {type: "texte", motif: "for\\s*\\(\\s*\\$i\\s*=\\s*1\\s*;\\s*\\$i\\s*(<=\\s*10|<\\s*11)\\s*;\\s*(\\$i\\+\\+|\\+\\+\\$i|\\$i\\s*\\+=\\s*1)\\s*\\)", exemple: "for ($i = 1; $i <= 10; $i++)"},
          indices: ["Départ 1, condition `<=` 10."], corrige: "`for ($i = 1; $i <= 10; $i++)`"},
        {plan: "Les dix lignes", tests: [0, 1, 2], poids: 3,
          indices: ["`echo $n . \" x \" . $i . \" = \" . ($n * $i) . \"\\n\";`"],
          corrige: "```php\nfor ($i = 1; $i <= 10; $i++) {\n    echo $n . \" x \" . $i . \" = \" . ($n * $i) . \"\\n\";\n}\n```"},
      ]}),
    "php4-103": EXO({id: "php4-103", notion: "4.7", niveau: 2, origine: "td", source: "Exo type du prof « Nombres premiers » (et slide 32)", titre: "Nombres premiers", duree: 10,
      enonce: "Soit `number` un nombre entier, afficher tous les nombres premiers entre `[1, number]`, séparés par un espace.\n\nSi `number` est égal à 0, afficher `0`. S'il n'y a pas de nombres premiers ou que le nombre est négatif, afficher `NONE`.",
      vars: ["number"],
      tests: [t({number: 10}, "2 3 5 7"), t({number: 0}, "0", {nom: "zéro"}), t({number: 1}, "NONE", {nom: "aucun premier"}), t({number: -4}, "NONE", {nom: "négatif"}),
              t({number: 2}, "2"), t({number: 30}, "@auto", {cache: true})],
      exemple: `<?php
if ($number == 0) {
    echo "0";
} elseif ($number < 2) {
    echo "NONE";
} else {
    $sep = "";
    for ($n = 2; $n <= $number; $n++) {
        $premier = true;
        for ($d = 2; $d < $n; $d++) {
            if ($n % $d == 0) {
                $premier = false;
                break;
            }
        }
        if ($premier) {
            echo $sep . $n;
            $sep = " ";
        }
    }
}`,
      depart: "<?php\n// number est déjà défini\n\n",
      guidage: "D'abord les cas `0` et `NONE`. Ensuite, pour chaque `n` de 2 à `number`, cherche un diviseur entre 2 et `n − 1` : s'il n'y en a aucun, `n` est premier.",
      raisonnement: "1 n'est pas premier : il n'y a donc des premiers que si `number` ≥ 2 (sinon `NONE`, sauf le cas 0 imposé). Pour chaque candidat `n`, une boucle intérieure teste les diviseurs `d` de 2 à `n − 1` ; dès qu'on en trouve un (`$n % $d == 0`), `n` n'est pas premier et `break` arrête la recherche. Un drapeau `$premier` mémorise le résultat. Pour séparer par des espaces sans espace final, on écrit le séparateur **avant** chaque nombre sauf le premier.",
      etapes: [
        {plan: "Les cas limites", tests: [1, 2, 3], poids: 1, consigne: "Traite `0` puis tout ce qui est plus petit que 2 (`NONE`).",
          indices: ["L'ordre compte : teste `== 0` **avant** `< 2`.", "`if ($number == 0) { echo \"0\"; } elseif ($number < 2) { echo \"NONE\"; } else { … }`"],
          corrige: "```php\nif ($number == 0) {\n    echo \"0\";\n} elseif ($number < 2) {\n    echo \"NONE\";\n} else {\n    // la suite\n}\n```"},
        {plan: "Tester un nombre", consigne: "Quelle condition dit que `$d` divise `$n` ?", question: "Condition ?", guide: true,
          rep: {type: "texte", motif: "^\\s*\\(?\\s*\\$n\\s*%\\s*\\$d\\s*(==|===)\\s*0\\s*\\)?\\s*$", exemple: "$n % $d == 0"},
          indices: ["Le reste de la division est nul."], corrige: "`$n % $d == 0`"},
        {plan: "La liste des premiers", tests: [0, 4], poids: 3,
          indices: ["Deux `for` imbriqués : `$n` de 2 à `$number`, `$d` de 2 à `$n - 1`, et un drapeau `$premier`.", "Séparateur : `echo $sep . $n; $sep = \" \";` (vide au premier nombre)."],
          corrige: "```php\n$sep = \"\";\nfor ($n = 2; $n <= $number; $n++) {\n    $premier = true;\n    for ($d = 2; $d < $n; $d++) {\n        if ($n % $d == 0) {\n            $premier = false;\n            break;\n        }\n    }\n    if ($premier) {\n        echo $sep . $n;\n        $sep = \" \";\n    }\n}\n```"},
      ]}),
    "php4-104": EXO({id: "php4-104", notion: "4.4", niveau: 1, titre: "Jour de la semaine", duree: 5,
      enonce: "Le but : traduire un numéro avec `switch`.\n\nSoit une entrée `day` (un entier). Afficher `Lundi` pour 1, `Mardi` pour 2, … `Vendredi` pour 5, `Week-end` pour 6 et 7. Pour tout autre numéro, afficher `ERROR`.",
      vars: ["day"],
      tests: [t({day: 1}, "Lundi"), t({day: 3}, "Mercredi"), t({day: 7}, "Week-end"), t({day: 9}, "ERROR", {nom: "numéro invalide"}), t({day: 6}, "@auto", {cache: true})],
      exemple: `<?php
switch ($day) {
    case 1: echo "Lundi"; break;
    case 2: echo "Mardi"; break;
    case 3: echo "Mercredi"; break;
    case 4: echo "Jeudi"; break;
    case 5: echo "Vendredi"; break;
    case 6:
    case 7:
        echo "Week-end";
        break;
    default:
        echo "ERROR";
}`,
      depart: "<?php\n// day est déjà défini\n\n",
      guidage: "Un `case` par jour, chacun terminé par `break` ; 6 et 7 partagent le même bloc ; `default` pour le reste.",
      raisonnement: "`switch ($day)` compare la valeur à chaque `case`. Sans `break`, l'exécution continuerait dans les cas suivants (c'est justement ce qu'on utilise pour 6 et 7 : deux `case` collés, un seul bloc). `default` attrape tout le reste.",
      etapes: [
        {plan: "Sans break", consigne: "Avec `day = 1`, si tous les `break` étaient oubliés, que s'afficherait-il en premier ?", question: "Les deux premiers mots affichés ?", guide: true, rep: T("LundiMardi"),
          indices: ["Sans `break`, on continue dans le `case` suivant."], corrige: "`LundiMardi`… puis tous les jours suivants : d'où un `break` à chaque cas."},
        {plan: "Le switch complet", tests: [0, 1, 2, 3, 4], poids: 3,
          indices: ["`case 6:` suivi directement de `case 7:` partagent le même bloc.", "`default: echo \"ERROR\";`"],
          corrige: "```php\nswitch ($day) {\n    case 1: echo \"Lundi\"; break;\n    case 2: echo \"Mardi\"; break;\n    case 3: echo \"Mercredi\"; break;\n    case 4: echo \"Jeudi\"; break;\n    case 5: echo \"Vendredi\"; break;\n    case 6:\n    case 7:\n        echo \"Week-end\";\n        break;\n    default:\n        echo \"ERROR\";\n}\n```"},
      ]}),
    "php4-105": EXO({id: "php4-105", notion: "4.5", niveau: 2, titre: "Compter les chiffres", duree: 6,
      enonce: "Le but : boucler sans savoir d'avance combien de tours faire.\n\nSoit une entrée `number` (un entier). Afficher le nombre de chiffres de `number`, **sans** convertir en chaîne : diviser par 10 (division entière) tant que c'est possible.\n\n`0` a 1 chiffre. Si `number` est négatif, afficher `ERROR`.",
      vars: ["number"],
      tests: [t({number: 2026}, "4"), t({number: 7}, "1"), t({number: 0}, "1", {nom: "zéro"}), t({number: -15}, "ERROR", {nom: "négatif"}), t({number: 1000000}, "@auto", {cache: true})],
      exemple: `<?php
if ($number < 0) {
    echo "ERROR";
} else {
    $nb = 1;
    while ($number >= 10) {
        $number = intdiv($number, 10);
        $nb++;
    }
    echo $nb;
}`,
      depart: "<?php\n// number est déjà défini\n\n",
      interdit: [{motif: "strlen\\s*\\(", msg: "Sans convertir en chaîne : n'utilise pas strlen."}],
      guidage: "Tant que le nombre a au moins 2 chiffres (≥ 10), on enlève le dernier avec `intdiv(…, 10)` et on compte.",
      raisonnement: "Un nombre a au moins un chiffre. Tant qu'il est ≥ 10, il en a au moins un de plus : on retire le dernier (`intdiv($number, 10)`) et on ajoute 1 au compteur. Ce départ à 1 règle aussi le cas 0, sans cas particulier. Le nombre de tours dépend de la valeur : c'est une boucle `while`.",
      etapes: [
        {plan: "Le cas négatif", tests: [3], poids: 1, indices: ["`if ($number < 0) { echo \"ERROR\"; } else { … }`"], corrige: "Le test du négatif vient en premier, la boucle dans le `else`."},
        {plan: "La boucle", tests: [0, 1, 2], poids: 3,
          indices: ["Compteur à 1, condition `$number >= 10`.", "`$number = intdiv($number, 10); $nb++;`"],
          corrige: "```php\n$nb = 1;\nwhile ($number >= 10) {\n    $number = intdiv($number, 10);\n    $nb++;\n}\necho $nb;\n```"},
      ]}),
  },
  ajouter: [
    Q("php4-q-01", "4.1", 2, err(`<?php
$note = 14;
if ($note >= 10) {
    echo "admis";
} else if ($note >= 8) {
    echo "rattrapage";
} elseif {
    echo "ajourné";
}`), C("Le dernier bloc doit être `else`, pas `elseif` sans condition", "`else if` en deux mots est interdit en PHP", "Il faut `==` au lieu de `>=`", "Il manque `;` après chaque `}`"),
      "Un `elseif` demande toujours une condition entre parenthèses ; le cas « sinon » s'écrit `else`.\n- `else if` en deux mots est accepté.\n- `>=` est le bon opérateur ici.\n- On ne met pas de `;` après une accolade fermante."),
    LIT("php4-q-02", "4.1", 2, `<?php
$n = 15;
if ($n > 10) { echo "A"; }
if ($n > 5) { echo "B"; } else { echo "C"; }`, "Ce sont **deux** `if` indépendants : le premier affiche `A`, le second `B` (le `else` ne concerne que le second).\n- *A* : le second `if` est testé aussi.\n- *ABC* : `else` n'est pas exécuté quand sa condition est vraie.",
      ["`A`", "`ABC`", "`B`"]),
    LIT("php4-q-03", "4.2", 2, `<?php
$code = "007";
if ($code === 7) { echo "A"; }
if ($code == 7) { echo "B"; }`, "`===` compare aussi le type : la chaîne `\"007\"` n'est pas l'entier `7`, donc pas de `A`. `==` convertit `\"007\"` en nombre (7) : `B` s'affiche.",
      ["`AB`", "`A`", "Rien"]),
    LIT("php4-q-04", "4.2", 2, `<?php
$a = "10";
$b = 10;
if ($a === $b) { echo "égal"; } else { echo "différent"; }`, "`===` exige la même valeur **et** le même type : une chaîne et un entier sont différents.\n- *égal* : ce serait le cas avec `==`.",
      ["`égal`", "`égaldifférent`", "Rien"]),
    LIT("php4-q-05", "4.3", 2, `<?php
$age = 20;
$carte = false;
if ($age >= 18 && !$carte) { echo "A"; }
elseif ($age >= 18 || $carte) { echo "B"; }
else { echo "C"; }`, "`$age >= 18` est vrai et `!$carte` aussi (`$carte` est faux) : la 1re condition est vraie, on affiche `A` et on ne teste pas la suite.\n- *B* : la 2e condition est vraie aussi, mais un seul bloc s'exécute.\n- *AB* : `elseif` n'est testé que si le `if` est faux.",
      ["`B`", "`C`", "`AB`"]),
    Q("php4-q-06", "4.3", 2, err(`<?php
$x = 5;
if ($x > 0 && < 10) {
    echo "ok";
}`), C("Il faut répéter `$x` : `$x > 0 && $x < 10`", "`&&` n'existe pas, il faut écrire `and`", "Il faut `||` à la place de `&&`", "Les parenthèses du `if` sont en trop"),
      "Chaque côté de `&&` est une comparaison complète : `< 10` seul ne veut rien dire.\n- `&&` et `and` existent tous les deux.\n- `||` changerait le sens (toujours vrai ici).\n- Les parenthèses du `if` sont obligatoires."),
    Q("php4-q-07", "4.3", 1, "Quelle condition est vraie quand `$n` est pair **et** strictement positif ?",
      C("`$n % 2 == 0 && $n > 0`", "`$n % 2 == 0 || $n > 0`", "`$n / 2 == 0 && $n > 0`", "`$n % 2 == 1 && $n > 0`"),
      "Pair : reste de la division par 2 nul (`% 2 == 0`) ; « et » : `&&`.\n- `||` : accepterait 3 (positif mais impair).\n- `/ 2 == 0` : seulement pour 0.\n- `% 2 == 1` : c'est impair."),
    LIT("php4-q-08", "4.4", 2, `<?php
$c = 2;
switch ($c) {
    case 1: echo "un";
    case 2: echo "deux";
    case 3: echo "trois";
}`, "On entre au `case 2`, et **sans `break`** l'exécution continue dans le `case 3` : `deuxtrois`.\n- *deux* : il faudrait un `break` après.\n- *undeuxtrois* : on n'entre pas par le `case 1`.",
      ["`deux`", "`undeuxtrois`", "`trois`"]),
    Q("php4-q-09", "4.4", 1, "Quand le bloc `default` d'un `switch` s'exécute-t-il ?",
      C("Quand aucun `case` ne correspond à la valeur", "Toujours, à la fin du `switch`", "Jamais si un `case` contient `break`", "Quand la valeur vaut 0"),
      "`default` est le « sinon » du `switch`.\n- *Toujours* : seulement si on y arrive sans `break` depuis le cas précédent.\n- *break* : il protège justement `default` des cas trouvés.\n- *0* : 0 est une valeur comme une autre."),
    LIT("php4-q-10", "4.4", 2, `<?php
$jour = "sam";
switch ($jour) {
    case "sam":
    case "dim":
        echo "week-end";
        break;
    default:
        echo "semaine";
}`, "Deux `case` collés partagent le même bloc : `sam` affiche `week-end`, puis `break` sort du `switch`.\n- *semaine* : `default` n'est atteint que sans correspondance.\n- *week-endsemaine* : le `break` empêche d'aller jusqu'à `default`.",
      ["`semaine`", "`week-endsemaine`", "Rien"]),
    Q("php4-q-11", "4.5", 2, lit(`<?php
$n = 3;
do {
    echo $n;
    $n--;
} while ($n > 3);`), T("3"),
      "Un `do … while` exécute son bloc **avant** de tester la condition : il affiche `3`, puis `2 > 3` est faux et la boucle s'arrête. Avec un `while` simple, rien ne s'afficherait.", {verif: "sortie"}),
    LIT("php4-q-12", "4.5", 2, `<?php
$i = 0;
while ($i < 3) {
    $i++;
    echo $i;
}`, "`$i` augmente **avant** l'affichage : 1, 2, 3 ; quand `$i` vaut 3, la condition `3 < 3` est fausse.\n- *012* : ce serait avec `echo` avant `$i++`.\n- *1234* : la boucle s'arrête à 3.",
      ["`012`", "`0123`", "`1234`"]),
    Q("php4-q-13", "4.5", 1, err(`<?php
$i = 0;
while ($i < 5) {
    echo $i;
}`), C("`$i` n'augmente jamais : la boucle ne s'arrête pas", "Il faut un `for` pour compter", "Il manque `;` après `while (…)`", "`echo` doit être placé après la boucle"),
      "La condition `$i < 5` reste vraie pour toujours : il manque `$i++;` dans la boucle (boucle infinie).\n- `while` peut très bien compter.\n- Un `;` après `while (…)` créerait justement une boucle vide.\n- L'`echo` est bien à sa place."),
    LIT("php4-q-14", "4.5", 2, `<?php
$n = 1;
while ($n < 50) {
    $n *= 3;
}
echo $n;`, "`$n` vaut 1, 3, 9, 27, 81 : la boucle s'arrête quand `$n` atteint 81 (≥ 50), et c'est cette valeur qui est affichée.\n- *27* : le test se fait **après** la multiplication suivante.\n- *50* : 50 n'est jamais une valeur de `$n`.",
      ["`27`", "`50`", "`243`"]),
    Q("php4-q-15", "4.6", 2, err(`<?php
for ($i = 0, $i < 5, $i++) {
    echo $i;
}`), C("Les trois parties du `for` se séparent par des `;`, pas des `,`", "Il manque les `{ }` autour de `echo`", "`$i++` doit s'écrire `$i += 1`", "Aucune : le code affiche 01234"),
      "Un `for` a trois parties séparées par **des points-virgules** : `for ($i = 0; $i < 5; $i++)`.\n- Les accolades sont bien là.\n- `$i++` est correct.\n- Avec des virgules, PHP refuse de lancer le script (erreur de syntaxe)."),
    LIT("php4-q-16", "4.6", 2, `<?php
for ($i = 0; $i < 10; $i += 3) {
    echo $i . " ";
}`, "`$i` vaut 0, 3, 6, 9 ; à 12 la condition `< 10` est fausse.\n- *0 3 6* : 9 est encore < 10.\n- *0 3 6 9 12* : 12 n'est pas affiché.",
      ["`0 3 6`", "`3 6 9`", "`0 3 6 9 12`"]),
    Q("php4-q-17", "4.6", 2, "Que dessine ce code ?\n" + code(`<?php
for ($l = 1; $l <= 3; $l++) {
    for ($c = 1; $c <= $l; $c++) {
        echo "*";
    }
    echo "\\n";
}`), C("Un triangle : 1, puis 2, puis 3 étoiles", "Un carré de 3 × 3 étoiles", "3 étoiles sur une seule ligne", "Un triangle : 3, puis 2, puis 1 étoile"),
      "La boucle intérieure fait `$l` tours : 1 étoile sur la 1re ligne, 2 sur la 2e, 3 sur la 3e ; `\"\\n\"` termine chaque ligne.\n- *Carré* : il faudrait `$c <= 3`.\n- *Une ligne* : le `\"\\n\"` est dans la boucle extérieure.\n- *Triangle inversé* : il faudrait partir de 3."),
    Q("php4-q-18", "4.7", 2, lit(`<?php
for ($i = 1; $i <= 6; $i++) {
    if ($i == 4) { break; }
    echo $i;
}`), T("123"),
      "`break` sort de la boucle dès que `$i` vaut 4 : seuls 1, 2 et 3 sont affichés, collés : `123`. Avec `continue`, on aurait eu `12356`.", {verif: "sortie"}),
    LIT("php4-q-19", "4.7", 2, `<?php
$n = 0;
while (true) {
    $n++;
    if ($n * $n > 20) { break; }
}
echo $n;`, "La boucle tourne jusqu'à ce que `$n²` dépasse 20 : 1, 4, 9, 16, 25 → on sort avec `$n = 5`.\n- *4* : 16 ne dépasse pas 20.\n- *Boucle infinie* : `break` la termine.",
      ["`4`", "`20`", "Rien : la boucle ne s'arrête jamais"]),
    Q("php4-q-20", "4.7", 1, "Quelle est la différence entre `break` et `continue` dans une boucle ?",
      C("`break` quitte la boucle ; `continue` passe directement au tour suivant", "`continue` quitte la boucle ; `break` passe au tour suivant", "Les deux quittent la boucle", "`continue` recommence la boucle avec le compteur remis à 0"),
      "`break` arrête tout de suite la boucle ; `continue` saute la fin du tour en cours.\n- L'inverse est faux.\n- `continue` ne quitte pas la boucle.\n- Le compteur n'est jamais remis à 0 par `continue`."),
    LIT("php4-q-21", "4.7", 3, `<?php
for ($i = 1; $i <= 3; $i++) {
    for ($j = 1; $j <= 3; $j++) {
        if ($j == 2) { break; }
        echo $i . $j . " ";
    }
}`, "`break` ne quitte que la boucle **la plus proche** (celle de `$j`) : pour chaque `$i`, seul `$j = 1` est affiché.\n- *11* : la boucle de `$i` continue.\n- *11 12 13* : `$j = 2` déclenche le `break`.",
      ["`11`", "`11 12 13`", "`11 21 31 12`"]),
    EXO({id: "php4-106", notion: "4.2", niveau: 2, origine: "td", source: "Exo type du prof « MATCHED »", titre: "Utilisateurs identiques", duree: 5,
      enonce: "Un utilisateur est caractérisé par son identifiant et son nom. Soit un premier utilisateur avec son `userId` et son `userName` et un autre utilisateur avec son `targetUserId` et son `targetUserName`.\n\nAfficher `MATCHED` si les deux utilisateurs sont identiques, sinon afficher `NOT MATCHED`.",
      vars: ["targetUserId", "targetUserName", "userId", "userName"],
      tests: [t({targetUserId: 10, targetUserName: "Florent", userId: 10, userName: "Alice"}, "NOT MATCHED"), t({targetUserId: 3, targetUserName: "Bob", userId: 3, userName: "Bob"}, "MATCHED"),
              t({targetUserId: 4, targetUserName: "Bob", userId: 3, userName: "Bob"}, "NOT MATCHED", {nom: "même nom, autre identifiant"}),
              t({targetUserId: 7, targetUserName: "bob", userId: 7, userName: "Bob"}, "@auto", {cache: true})],
      exemple: `<?php
if ($userId === $targetUserId && $userName === $targetUserName) {
    echo "MATCHED";
} else {
    echo "NOT MATCHED";
}`,
      depart: "<?php\n// userId, userName, targetUserId et targetUserName sont déjà définis\n\n",
      guidage: "Deux utilisateurs sont identiques si l'identifiant **et** le nom sont égaux.",
      raisonnement: "Il faut les deux égalités en même temps : `&&`. On compare avec `===` (même valeur, même type) ; les noms sont sensibles à la casse, `bob` n'est pas `Bob`.",
      etapes: [
        {plan: "Les deux comparaisons", tests: [0, 1, 2, 3], poids: 3,
          indices: ["Identifiants égaux **et** noms égaux.", "`if ($userId === $targetUserId && $userName === $targetUserName)`"],
          corrige: "```php\nif ($userId === $targetUserId && $userName === $targetUserName) {\n    echo \"MATCHED\";\n} else {\n    echo \"NOT MATCHED\";\n}\n```"},
      ]}),
    EXO({id: "php4-109", notion: "4.6", niveau: 1, titre: "Une ligne de caractères", duree: 3,
      enonce: "Soit deux entrées `size` (un entier, au moins 1) et `character` (un caractère), afficher `character` `size` fois, sur une seule ligne.",
      vars: ["size", "character"],
      tests: [t({size: 3, character: "x"}, "xxx"), t({size: 1, character: "#"}, "#"), t({size: 6, character: "a"}, "aaaaaa"), t({size: 10, character: "-"}, "@auto", {cache: true})],
      exemple: `<?php
for ($i = 0; $i < $size; $i++) {
    echo $character;
}`,
      depart: DEP2, guidage: "Une boucle qui tourne `size` fois et affiche `character` à chaque tour.",
      raisonnement: "On sait à l'avance combien de tours faire : un `for` dont le compteur part de 0 et s'arrête **avant** `$size` fait exactement `$size` tours, chacun affichant le caractère.",
      etapes: [
        {plan: "Répéter size fois", tests: [0, 1, 2], poids: 3, consigne: "Écris une boucle `for` qui fait exactement `$size` tours, et affiche `$character` dans son corps. Pourquoi un `for` : on sait à l'avance combien de tours faire.",
          indices: ["Un compteur `$i` qui part de 0 et s'arrête **avant** `$size` fait exactement `$size` tours.", "`for ($i = 0; $i < $size; $i++) { … }` : il ne reste que l'`echo`."],
          corrige: "```php\nfor ($i = 0; $i < $size; $i++) {\n    echo $character;\n}\n```"},
      ]}),
    EXO({id: "php4-107", notion: "4.1", niveau: 2, origine: "td", source: "Exo type du prof « Figure »", titre: "Figure", duree: 5,
      enonce: "Soit deux entrées `size` et `character`, afficher une figure de `size` fois `character`.\nSi `size` est négatif, afficher `ERROR`.\nSi `size` est zéro, afficher `EMPTY`.",
      vars: ["size", "character"],
      tests: [t({size: 4, character: "a"}, "aaaa"), t({size: -10, character: "a"}, "ERROR"), t({size: 0, character: "a"}, "EMPTY"), t({size: 1, character: "*"}, "*", {cache: true})],
      exemple: `<?php
if ($size < 0) {
    echo "ERROR";
} elseif ($size == 0) {
    echo "EMPTY";
} else {
    for ($i = 0; $i < $size; $i++) {
        echo $character;
    }
}`,
      depart: DEP2,
      guidage: "Traite d'abord les deux cas particuliers (négatif, zéro), puis le cas normal avec une boucle. Les cas particuliers d'abord : sinon ta boucle risque de tourner sur une taille négative.",
      raisonnement: "Les trois cas s'excluent : `if` pour le négatif, `elseif` pour zéro, `else` pour le cas normal. Le cas normal est l'exo « Une ligne de caractères » : un `for` de `$size` tours.",
      etapes: [
        {plan: "Le cas négatif", tests: [1], poids: 1, consigne: "Commence par un `if` qui teste si `$size` est **strictement** négatif et affiche `ERROR`. Pour l'instant, seul le test avec size = -10 est vérifié.",
          indices: ["Strictement négatif, c'est **plus petit que 0** : 0 n'est pas concerné.", "`if ($size < 0) { echo \"ERROR\"; }`"], corrige: "```php\nif ($size < 0) {\n    echo \"ERROR\";\n}\n```"},
        {plan: "Le cas zéro", tests: [1, 2], poids: 1, consigne: "Ajoute un `elseif` pour `$size` égal à 0, qui affiche `EMPTY`. Un `elseif` plutôt qu'un second `if` : les cas s'excluent, un seul doit afficher.",
          indices: ["Comparer à 0 : `==` (ou `===`, size est un entier).", "`elseif ($size == 0) { echo \"EMPTY\"; }`, collé à l'accolade du `if`."],
          corrige: "```php\nif ($size < 0) {\n    echo \"ERROR\";\n} elseif ($size == 0) {\n    echo \"EMPTY\";\n}\n```"},
        {plan: "Le cas normal", tests: [0, 1, 2, 3], poids: 3, consigne: "Termine par un `else` qui contient la boucle : afficher `$character` `$size` fois. Tous les tests sont vérifiés.",
          indices: ["C'est exactement l'exo « Une ligne de caractères », dans le `else`.", "`else { for ($i = 0; $i < $size; $i++) { echo $character; } }`"],
          corrige: "```php\nif ($size < 0) {\n    echo \"ERROR\";\n} elseif ($size == 0) {\n    echo \"EMPTY\";\n} else {\n    for ($i = 0; $i < $size; $i++) {\n        echo $character;\n    }\n}\n```"},
      ]}),
    EXO({id: "php4-110", notion: "4.6", niveau: 1, titre: "Carré plein", duree: 5,
      enonce: "Soit deux entrées `size` (un entier, au moins 1) et `character`, afficher un carré plein de `size` lignes de `size` fois `character`.",
      vars: ["size", "character"],
      tests: [t({size: 3, character: "x"}, "xxx\nxxx\nxxx"), t({size: 1, character: "#"}, "#"), t({size: 5, character: "o"}, "@auto", {cache: true})],
      exemple: `<?php
for ($l = 0; $l < $size; $l++) {
    for ($c = 0; $c < $size; $c++) {
        echo $character;
    }
    echo "\\n";
}`,
      depart: DEP2, guidage: "Deux boucles imbriquées : une pour les lignes, une pour les caractères d'une ligne ; le retour à la ligne après la boucle intérieure.",
      raisonnement: "Une ligne, c'est l'exo « Une ligne de caractères ». Le carré répète cette ligne `$size` fois : on met la boucle de la ligne **dans** une boucle sur les lignes, et on écrit `\"\\n\"` à la fin de chaque ligne, donc après la boucle intérieure.",
      etapes: [
        {plan: "Où va le retour à la ligne ?", consigne: "Le `echo \"\\n\";` doit-il être dans la boucle intérieure ou après elle ?", question: "Dans ou après ?", guide: true, rep: T("après", "apres", "après la boucle intérieure"),
          indices: ["Dans la boucle intérieure, il serait écrit après **chaque caractère**."], corrige: "**Après** la boucle intérieure (mais dans la boucle des lignes) : un retour par ligne."},
        {plan: "Le carré", tests: [0, 1, 2], poids: 3,
          indices: ["`for ($l = 0; $l < $size; $l++) { … }` autour de la boucle d'une ligne."],
          corrige: "```php\nfor ($l = 0; $l < $size; $l++) {\n    for ($c = 0; $c < $size; $c++) {\n        echo $character;\n    }\n    echo \"\\n\";\n}\n```"},
      ]}),
    EXO({id: "php4-111", notion: "4.3", niveau: 2, titre: "Carré à bordure", duree: 7,
      enonce: "Soit deux entrées `size` et `character`, afficher un carré de `size` avec une bordure de `character` ; l'intérieur est rempli de `0`.\nSi `size` est négatif ou zéro, afficher `ERROR`.",
      vars: ["size", "character"],
      tests: [t({size: 4, character: "*"}, "****\n*00*\n*00*\n****"), t({size: 2, character: "#"}, "##\n##"), t({size: 0, character: "x"}, "ERROR"), t({size: 5, character: "w"}, "@auto", {cache: true})],
      exemple: `<?php
if ($size <= 0) {
    echo "ERROR";
} else {
    for ($l = 0; $l < $size; $l++) {
        for ($c = 0; $c < $size; $c++) {
            if ($l == 0 || $l == $size - 1 || $c == 0 || $c == $size - 1) {
                echo $character;
            } else {
                echo "0";
            }
        }
        echo "\\n";
    }
}`,
      depart: DEP2, guidage: "Le carré plein, puis un `if` dans la boucle intérieure : bordure → `character`, sinon `0`.",
      raisonnement: "On part du carré plein. Une case est sur la bordure si elle est sur la première ou la dernière ligne, ou sur la première ou la dernière colonne : quatre conditions reliées par `||`. Les indices vont de 0 à `$size - 1`. Le cas `ERROR` passe avant tout.",
      etapes: [
        {plan: "Le cas ERROR", tests: [2], poids: 1, indices: ["`if ($size <= 0) { echo \"ERROR\"; } else { … }`"], corrige: "`<= 0` couvre négatif **et** zéro."},
        {plan: "Condition de bordure", consigne: "Avec des indices `$l` (ligne) et `$c` (colonne) de 0 à `$size - 1`, écris la condition « la case est sur la bordure ».", question: "Condition ?", guide: true,
          rep: {type: "texte", motif: "\\$l\\s*==\\s*0.*\\|\\|.*\\$l\\s*==\\s*\\$size\\s*-\\s*1.*\\|\\|.*\\$c\\s*==\\s*0.*\\|\\|.*\\$c\\s*==\\s*\\$size\\s*-\\s*1", exemple: "$l == 0 || $l == $size - 1 || $c == 0 || $c == $size - 1"},
          indices: ["Première ligne : `$l == 0` ; dernière : `$l == $size - 1`.", "Pareil pour les colonnes, et tout relié par `||`."], corrige: "`$l == 0 || $l == $size - 1 || $c == 0 || $c == $size - 1`"},
        {plan: "Bordure et intérieur", tests: [0, 1, 2, 3], poids: 3,
          indices: ["Dans la boucle intérieure : `if (bordure) { echo $character; } else { echo \"0\"; }`"],
          corrige: "```php\nfor ($l = 0; $l < $size; $l++) {\n    for ($c = 0; $c < $size; $c++) {\n        if ($l == 0 || $l == $size - 1 || $c == 0 || $c == $size - 1) {\n            echo $character;\n        } else {\n            echo \"0\";\n        }\n    }\n    echo \"\\n\";\n}\n```"},
      ]}),
    EXO({id: "php4-108", notion: "4.3", niveau: 3, origine: "td", source: "Exo type du prof « ASCII art »", titre: "ASCII art", duree: 12,
      enonce: "Soit en entrée `size` et un `character`, afficher un carré de `size` avec une bordure de `character`.\nRemplir le carré avec des `0` sauf au centre où il y aura des `1`.\nSi `size` est négatif ou zéro alors afficher `ERROR`.",
      vars: ["size", "character"],
      tests: [t({size: 5, character: "w"}, "wwwww\nw000w\nw010w\nw000w\nwwwww"), t({size: 6, character: "*"}, "******\n*0000*\n*0110*\n*0110*\n*0000*\n******"),
              t({size: 0, character: "x"}, "ERROR"), t({size: 7, character: "#"}, "#######\n#00000#\n#00000#\n#00100#\n#00000#\n#00000#\n#######", {cache: true})],
      exemple: `<?php
if ($size <= 0) {
    echo "ERROR";
} else {
    $m1 = intdiv($size - 1, 2);
    $m2 = intdiv($size, 2);
    for ($l = 0; $l < $size; $l++) {
        for ($c = 0; $c < $size; $c++) {
            if ($l == 0 || $l == $size - 1 || $c == 0 || $c == $size - 1) {
                echo $character;
            } elseif (($l == $m1 || $l == $m2) && ($c == $m1 || $c == $m2)) {
                echo "1";
            } else {
                echo "0";
            }
        }
        echo "\\n";
    }
}`,
      depart: "<?php\n// size et character sont déjà définis\n// une ligne se termine par \"\\n\"\n\n",
      guidage: "Deux boucles imbriquées (lignes, colonnes). Pour chaque case, décide : bordure ? centre ? sinon 0. Le centre, c'est la ou les cases du milieu : une seule si size est impair, deux sinon.",
      raisonnement: "C'est le carré à bordure, avec un cas de plus. Le milieu d'un côté de taille `size` est l'indice `intdiv(size − 1, 2)` et `intdiv(size, 2)` : les deux sont égaux si `size` est impair (une case centrale), consécutifs sinon (un bloc de 2 × 2). Une case est au centre si sa ligne **et** sa colonne sont l'un de ces milieux. L'ordre des tests compte : la bordure d'abord (pour `size` = 1 ou 2, le centre est sur la bordure).",
      etapes: [
        {plan: "Le carré plein", tests: [2], poids: 1, consigne: "Affiche un carré de `$size` lignes de `$size` fois `$character`, chaque ligne terminée par `\"\\n\"`. Gère aussi `ERROR`. (Test ERROR seulement.)",
          indices: ["Une boucle `$l` pour les lignes, une boucle `$c` dedans pour les colonnes, et `echo \"\\n\";` après la boucle intérieure.", "Commence par `if ($size <= 0) { echo \"ERROR\"; } else { … }`."],
          corrige: "```php\nif ($size <= 0) {\n    echo \"ERROR\";\n} else {\n    for ($l = 0; $l < $size; $l++) {\n        for ($c = 0; $c < $size; $c++) {\n            echo $character;\n        }\n        echo \"\\n\";\n    }\n}\n```"},
        {plan: "La bordure et les 0", tests: [2], poids: 1, consigne: "Dans la boucle intérieure, affiche `$character` seulement sur la bordure (première ou dernière ligne, première ou dernière colonne), et `0` ailleurs.",
          indices: ["Une case est sur la bordure si `$l == 0`, `$l == $size - 1`, `$c == 0` ou `$c == $size - 1`.", "Relie les quatre conditions par `||` dans un `if`, et mets `echo \"0\";` dans le `else`."],
          corrige: "```php\nif ($l == 0 || $l == $size - 1 || $c == 0 || $c == $size - 1) {\n    echo $character;\n} else {\n    echo \"0\";\n}\n```"},
        {plan: "Les milieux", consigne: "Pour `size = 6`, que valent `intdiv(6 - 1, 2)` et `intdiv(6, 2)` ? Écris-les séparés par un espace.", question: "Les deux milieux ?", guide: true, rep: T("2 3"),
          indices: ["intdiv(5, 2) = 2."], corrige: "`2` et `3` : les lignes et colonnes 2 et 3 forment le centre 2 × 2."},
        {plan: "Le centre", tests: [0, 1, 2, 3], poids: 3, consigne: "Calcule les deux indices du milieu, `intdiv($size - 1, 2)` et `intdiv($size, 2)` (les mêmes si size est impair), et affiche `1` quand la ligne ET la colonne tombent sur l'un d'eux.",
          indices: ["size = 5 : les milieux sont 2 et 2. size = 6 : 2 et 3. Vérifie à la main sur l'exemple.", "`$m1 = intdiv($size - 1, 2); $m2 = intdiv($size, 2);` puis `($l == $m1 || $l == $m2) && ($c == $m1 || $c == $m2)`."],
          corrige: "```php\n$m1 = intdiv($size - 1, 2);\n$m2 = intdiv($size, 2);\n// dans la boucle intérieure :\nif ($l == 0 || $l == $size - 1 || $c == 0 || $c == $size - 1) {\n    echo $character;\n} elseif (($l == $m1 || $l == $m2) && ($c == $m1 || $c == $m2)) {\n    echo \"1\";\n} else {\n    echo \"0\";\n}\n```"},
      ]}),
    EXO({id: "php4-112", notion: "4.6", niveau: 1, titre: "Diviseurs", duree: 5,
      enonce: "Soit une entrée `number` (un entier), afficher tous ses diviseurs positifs, du plus petit au plus grand, séparés par un espace.\nSi `number` est négatif ou nul, afficher `ERROR`.",
      vars: ["number"],
      tests: [t({number: 12}, "1 2 3 4 6 12"), t({number: 7}, "1 7"), t({number: 1}, "1"), t({number: 0}, "ERROR"), t({number: 36}, "@auto", {cache: true})],
      exemple: `<?php
if ($number <= 0) {
    echo "ERROR";
} else {
    $sep = "";
    for ($d = 1; $d <= $number; $d++) {
        if ($number % $d == 0) {
            echo $sep . $d;
            $sep = " ";
        }
    }
}`,
      depart: "<?php\n// number est déjà défini\n\n",
      guidage: "Teste chaque `d` de 1 à `number` : c'est un diviseur si le reste de la division est nul.",
      raisonnement: "Un diviseur `d` vérifie `number % d == 0`. On les essaie tous de 1 à `number` inclus. Pour l'espace entre les nombres sans espace final, on écrit un séparateur vide avant le premier puis `\" \"` avant les suivants.",
      etapes: [
        {plan: "Le cas ERROR", tests: [3], poids: 1, indices: ["`if ($number <= 0)`"], corrige: "`if ($number <= 0) { echo \"ERROR\"; } else { … }`"},
        {plan: "Les diviseurs", tests: [0, 1, 2], poids: 3,
          indices: ["`for ($d = 1; $d <= $number; $d++)` et `if ($number % $d == 0)`.", "`echo $sep . $d; $sep = \" \";`"],
          corrige: "```php\n$sep = \"\";\nfor ($d = 1; $d <= $number; $d++) {\n    if ($number % $d == 0) {\n        echo $sep . $d;\n        $sep = \" \";\n    }\n}\n```"},
      ]}),
  ],
};

export default {module: "php", chapitres: {"php-4-conditions-boucles": ch4}};

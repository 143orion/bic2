/* Brique 1 du module PHP : Bases, entrées / sorties et fichiers (ch. 1, 2, 3, 5). Réécriture du 14-15 déc. 2026. */
import {code, C, CM, T, Q, LIT, EXO, t} from "./outils.mjs";

const B = "php-b-bases";
const N = (o) => o;
const carte = (id, recto, verso) => ({id, recto, verso});

/* ---------------- Chapitre 1 ---------------- */
const ch1 = {
  briques: [{id: B, titre: "Bases, entrées / sorties et fichiers", notions: ["1.1", "1.2", "1.3", "1.4", "2.1", "2.2", "2.3", "2.4", "2.5", "2.6", "3.1", "3.2", "3.3", "3.4", "5.1", "5.2", "5.3", "5.4"]}],
  retirerBriques: ["php-1-premiers-pas-b-01"],
  brique: B,
  notions: {
    "1.1": {sert: "C'est ce qui explique tout le reste du module : le visiteur ne voit jamais ton code, seulement ce qu'il affiche.",
      cartes: [carte("php1-c-01", "Où s'exécute le code PHP ?", "Sur le **serveur** ; le navigateur reçoit seulement le texte produit (souvent du HTML)."),
               carte("php1-c-02", "Que veut dire « PHP est faiblement typé » ?", "Une variable prend le type de la valeur qu'on y range, sans déclaration de type.")]},
    "1.2": {sert: "Chaque programme que tu écriras commence par `<?php` et finit chaque instruction par `;` : c'est la première chose que vérifie le correcteur.",
      cartes: [carte("php1-c-03", "Les trois façons d'écrire un commentaire en PHP ?", "`// une ligne`, `# une ligne`, `/* plusieurs lignes */`")]},
    "1.3": {sert: "`echo` est la seule façon de produire une sortie dans les exos du prof : tout ce qui est attendu doit passer par lui.",
      cartes: [carte("php1-c-04", "Aller à la ligne : dans une page web, et dans une sortie texte ?", "Page : `<br />`. Texte brut (terminal, exos du prof) : `\"\\n\"`.")]},
    "1.4": {sert: "Pour tester tes programmes chez toi exactement comme en TP : un terminal, `php -S`, et la doc officielle en cas de doute.",
      cartes: [carte("php1-c-05", "Commande qui lance le serveur intégré de PHP sur le port 8000 ?", "`php -S 127.0.0.1:8000`, puis http://localhost:8000"),
               carte("php1-c-06", "À quoi sert `php.ini` ?", "Configurer PHP : extensions (`pdo_mysql`), taille max des envois, mémoire, temps d'exécution.")]},
  },
  items: {
    "php1-001": {niveau: 1}, "php1-002": {niveau: 1}, "php1-003": {niveau: 2}, "php1-004": {niveau: 1},
    "php1-005": {niveau: 1}, "php1-006": {niveau: 1}, "php1-007": {niveau: 2}, "php1-008": {retire: true},
    "php1-009": {niveau: 1}, "php1-010": {niveau: 2}, "php1-011": {niveau: 1}, "php1-012": {niveau: 2},
    "php1-013": {niveau: 1}, "php1-014": {niveau: 1}, "php1-015": {niveau: 2}, "php1-016": {niveau: 1},
    "php1-101": EXO({id: "php1-101", notion: "1.3", niveau: 1, titre: "Bonjour", duree: 3,
      enonce: "Le but : écrire ton premier programme.\n\nSoit une entrée `name`, afficher `Bonjour ` suivi de `name`, puis, **à la ligne**, `Bienvenue en PHP`.",
      vars: ["name"],
      tests: [t({name: "Alice"}, "Bonjour Alice\nBienvenue en PHP"), t({name: "Bob"}, "Bonjour Bob\nBienvenue en PHP"), t({name: "Zoé"}, "@auto", {cache: true})],
      exemple: `<?php
echo "Bonjour " . $name . "\\n";
echo "Bienvenue en PHP";`,
      depart: "<?php\n// name est déjà défini\n\n",
      guidage: "Deux `echo` : le premier colle `Bonjour ` et `$name` puis passe à la ligne avec `\"\\n\"`, le second écrit la phrase fixe.",
      raisonnement: "La variable `$name` est déjà remplie. On l'assemble avec le texte fixe grâce au point (`\"Bonjour \" . $name`), on termine la ligne par `\"\\n\"`, puis un second `echo` écrit `Bienvenue en PHP`.",
      etapes: [
        {plan: "La première ligne", consigne: "Écris l'instruction qui affiche `Bonjour ` suivi du contenu de `$name` et d'un retour à la ligne.", question: "Instruction ?", guide: true,
          rep: {type: "texte", motif: "echo\\s*\\(?\\s*(\"Bonjour \\$name\\\\n\"|\"Bonjour \"\\s*\\.\\s*\\$name\\s*\\.\\s*\"\\\\n\")\\s*\\)?\\s*;?", exemple: "echo \"Bonjour \" . $name . \"\\n\";"},
          indices: ["Le point `.` colle deux morceaux de texte.", "`echo \"Bonjour \" . $name . \"\\n\";`"],
          corrige: "`echo \"Bonjour \" . $name . \"\\n\";` (ou `echo \"Bonjour $name\\n\";` : entre guillemets doubles, la variable est remplacée)."},
        {plan: "Le programme complet", tests: [0, 1, 2], poids: 3,
          indices: ["Ajoute un second `echo` pour la phrase fixe.", "N'oublie pas le `;` à la fin de chaque instruction."],
          corrige: "```php\n<?php\necho \"Bonjour \" . $name . \"\\n\";\necho \"Bienvenue en PHP\";\n```"},
      ]}),
    "php1-102": EXO({id: "php1-102", notion: "1.2", niveau: 1, titre: "Trouve l'erreur", duree: 3,
      enonce: "Le but : corriger un programme qui ne s'exécute pas.\n\nSoit une entrée `t` (une température), le programme doit afficher `Il fait t degrés` puis, à la ligne, `Bonne journée`.\n\nLe code de départ contient **une seule** erreur. Corrige-la sans changer l'affichage.",
      vars: ["t"],
      tests: [t({t: 20}, "Il fait 20 degrés\nBonne journée"), t({t: -3}, "Il fait -3 degrés\nBonne journée"), t({t: 35}, "@auto", {cache: true})],
      exemple: `<?php
echo "Il fait $t degrés\\n";
echo "Bonne journée";`,
      depart: "<?php\necho \"Il fait $t degrés\\n\"\necho \"Bonne journée\";\n",
      guidage: "Lance le code de départ : PHP signale une erreur de syntaxe sur la ligne 3, mais la faute est juste avant.",
      raisonnement: "L'erreur « unexpected token echo » apparaît ligne 3 parce que PHP n'a pas trouvé la fin de l'instruction de la ligne 2 : il manque le `;`. Une fois ajouté, les deux `echo` s'exécutent l'un après l'autre.",
      etapes: [
        {plan: "Repérer l'erreur", consigne: "Quel caractère manque, et à la fin de quelle ligne ?", question: "Caractère et ligne (ex. `; ligne 4`) ?",
          rep: {type: "texte", motif: "^\\s*;\\s*(,|\\s)?\\s*(ligne\\s*)?2\\s*$", exemple: "; ligne 2"}, poids: 1,
          indices: ["PHP signale la ligne 3, mais il s'arrête là où il **découvre** le problème.", "Regarde la fin de la ligne 2."],
          corrige: "Il manque `;` à la fin de la **ligne 2** : PHP lit alors `echo … echo` comme une seule instruction et s'arrête sur le 2e `echo`."},
        {plan: "Corriger", tests: [0, 1, 2], poids: 2,
          indices: ["Ajoute seulement le `;` manquant."],
          corrige: "```php\n<?php\necho \"Il fait $t degrés\\n\";\necho \"Bonne journée\";\n```"},
      ]}),
  },
  ajouter: [
    Q("php1-q-01", "1.1", 1, "Un visiteur ouvre `index.php` puis clique sur « Afficher la source » dans son navigateur. Que voit-il ?",
      C("Le texte produit par le script (souvent du HTML), sans le code PHP", "Le code PHP du fichier", "Le code PHP et le HTML mélangés", "Une page vide : la source est cachée"),
      "Le serveur exécute le PHP et n'envoie que **ce qu'il a affiché**.\n- *Code PHP* : il ne quitte jamais le serveur.\n- *Mélange* : le PHP a déjà été remplacé par sa sortie.\n- *Page vide* : la source montre bien le HTML reçu."),
    Q("php1-q-02", "1.1", 1, "Que veut dire aujourd'hui le sigle PHP ?",
      C("PHP: Hypertext Preprocessor", "Personal Home Page", "Private Hosting Protocol", "Programmable HTML Page"),
      "**PHP: Hypertext Preprocessor** (sigle récursif).\n- *Personal Home Page* : c'est son nom **d'origine** (1995), plus son sens actuel.\n- Les deux autres sont inventés."),
    Q("php1-q-03", "1.2", 2, "Quelle est l'erreur dans ce code ?\n" + code(`<?php
echo "Bonjour"
echo "Adam";`),
      C("Il manque `;` à la fin de la ligne 2", "Il manque `?>` à la fin du fichier", "Il faut des guillemets simples", "Deux `echo` ne peuvent pas se suivre"),
      "Chaque instruction se termine par `;` ; ici la ligne 2 n'en a pas.\n- `?>` : facultatif à la fin d'un fichier tout en PHP.\n- Guillemets simples ou doubles : les deux sont permis.\n- Deux `echo` peuvent se suivre sans problème."),
    LIT("php1-q-04", "1.2", 2, `<?php
// echo "A";
echo "B"; # echo "C";
/* echo "D"; */
echo "E";`,
      "Tout ce qui suit `//` ou `#` sur la ligne, et tout ce qui est entre `/*` et `*/`, est ignoré : il reste `echo \"B\";` et `echo \"E\";`.\n- `#` est bien un commentaire en PHP.\n- `/* … */` masque aussi l'`echo \"D\"`.",
      ["`BCE`", "`BDE`", "`ABCDE`"]),
    LIT("php1-q-05", "1.3", 2, `<?php
echo "Total : ", 3 + 4;`,
      "`echo` accepte plusieurs valeurs séparées par des virgules ; `3 + 4` est calculé avant d'être affiché.\n- *3 + 4* : le calcul n'est pas entre guillemets, il est fait.\n- *34* : c'est le point `.` qui colle, ici on additionne.",
      ["`Total : 3 + 4`", "`Total : 34`", "`Total : , 7`"]),
    LIT("php1-q-06", "1.3", 2, `<?php
echo "Il a dit \\"oui\\"";`,
      "`\\\"` permet d'écrire un guillemet **à l'intérieur** d'une chaîne entre guillemets doubles : la barre oblique n'est pas affichée.\n- *Erreur* : le guillemet est bien échappé.\n- *Sans guillemets* : ils sont affichés, seule la `\\` disparaît.",
      ["`Il a dit \\\"oui\\\"`", "`Il a dit oui`", "`Il a dit \\oui\\`"]),
    Q("php1-q-07", "1.4", 1, "Que fait la commande `php -S 127.0.0.1:8000` ?",
      C("Elle lance le serveur web intégré de PHP, sur le port 8000", "Elle installe PHP sur la machine", "Elle exécute `index.php` une seule fois dans le terminal", "Elle ouvre le navigateur sur la page"),
      "`-S` = « lance un **serveur** » ; il tourne tant que le terminal reste ouvert.\n- *Installer* : PHP est déjà installé (sinon la commande échoue).\n- *Une seule fois* : le serveur répond à chaque requête du navigateur.\n- *Navigateur* : c'est toi qui l'ouvres sur http://localhost:8000."),
    Q("php1-q-08", "1.4", 2, "Le serveur est lancé avec `php -S 127.0.0.1:8000` dans le dossier `exo_php`. Que montre http://localhost:8000 ?",
      C("La page produite par `index.php` du dossier `exo_php`", "La liste des fichiers du dossier", "La documentation de PHP", "Une erreur : il faut écrire `/index.php`"),
      "Sans nom de fichier, le serveur exécute `index.php` du dossier où il a été lancé.\n- *Liste des fichiers* : le serveur intégré ne liste pas les dossiers.\n- *Erreur* : `index.php` est le fichier servi par défaut."),
    Q("php1-q-09", "1.4", 1, "Où chercher en premier comment marche une fonction PHP (« la bible » selon le cours) ?",
      C("Dans la documentation officielle, php.net/docs", "Dans `php.ini`", "Avec `php -v`", "Dans le code source de la page"),
      "**php.net/docs** décrit chaque fonction : paramètres, valeur renvoyée, exemples.\n- `php.ini` : la configuration, pas la doc.\n- `php -v` : seulement la version.\n- *Source de la page* : elle ne contient que la sortie du script."),
  ],
};

/* ---------------- Chapitre 2 ---------------- */
const lit2 = (src) => "Qu'affiche ce code ?\n" + code(src);
const ch2 = {
  retirerBriques: ["php-2-variables-b-01"],
  brique: B,
  notions: {
    "2.1": {sert: "Toutes les entrées des exos (`size`, `numbers`…) arrivent dans des variables `$` : savoir lire et ranger une valeur est la base de tout.",
      cartes: [carte("php2-c-01", "Les 5 types de base d'une valeur PHP ?", "`int`, `float`, `string`, `bool`, `null`"),
               carte("php2-c-02", "`$Note` et `$note` sont-elles la même variable ?", "Non : les noms de variables sont **sensibles à la casse**.")]},
    "2.2": {sert: "Pour une valeur fixe du programme (une TVA, un maximum), une constante évite de la modifier par erreur.",
      cartes: [carte("php2-c-03", "Deux façons de définir une constante `TVA` à 0.2 ?", "`define(\"TVA\", 0.2);` ou `const TVA = 0.2;` (sans `$`)")]},
    "2.3": {sert: "Les guillemets doubles permettent d'écrire une sortie comme `Bonjour $name` en une ligne, sans concaténer.",
      cartes: [carte("php2-c-04", "Avec `$n = \"Léa\";`, que donnent `\"Salut $n\"` et `'Salut $n'` ?", "`Salut Léa` (doubles : variable remplacée) et `Salut $n` (simples : texte tel quel)")]},
    "2.4": {sert: "Assembler une ligne de sortie (`\"Rectangle : [\" . $w . \" \" . $l . \"]\"`) se fait avec le point, dans presque tous les exos.",
      cartes: [carte("php2-c-05", "Opérateur de concaténation en PHP ?", "Le point `.` (et `.=` pour ajouter à la fin). Jamais `+`.")]},
    "2.5": {sert: "Découper, mesurer et comparer du texte : c'est ce qu'il faut pour les pseudos, les recherches dans un fichier et les comparaisons d'utilisateurs.",
      cartes: [carte("php2-c-06", "`substr(\"serveur\", 0, 3)` et `substr(\"serveur\", -2)` ?", "`ser` (3 caractères depuis l'indice 0) et `ur` (les 2 derniers)"),
               carte("php2-c-07", "Que renvoie `strcmp($a, $b)` quand les deux textes sont identiques ?", "`0` (négatif si `$a` vient avant, positif sinon)")]},
    "2.6": {sert: "Moyennes, conversions et compteurs : les calculs des exos reposent sur `/`, `%`, `intdiv` et `++`.",
      cartes: [carte("php2-c-08", "`7 / 2`, `intdiv(7, 2)` et `7 % 2` en PHP ?", "`3.5`, `3` et `1`"),
               carte("php2-c-09", "`echo $i++;` puis `echo $i;` avec `$i = 5` ?", "`5` puis `6` : `$i++` renvoie la valeur **avant** l'incrément.")]},
  },
  items: {
    "php2-001": {niveau: 1}, "php2-002": {niveau: 2}, "php2-003": {niveau: 2}, "php2-004": {niveau: 1},
    "php2-005": {forme: "question", niveau: 1, enonce: null, verif: "sortie", calcul: {R: "@question"},
      etapes: [{notions: ["2.1"], question: lit2(`<?php
$Age = 20;
$age = 18;
echo $Age;`), rep: C("`[[R]]`", "`18`", "`2018`", "Une erreur : la variable est déclarée deux fois"),
        corrige: "Les noms sont **sensibles à la casse** : `$Age` et `$age` sont deux variables. `$Age` vaut **20**.\n- *18* : c'est `$age`, en minuscules.\n- *Erreur* : ce sont deux variables différentes, rien n'est déclaré deux fois."}]},
    "php2-006": {niveau: 1},
    "php2-007": {forme: "question", niveau: 1, enonce: null, verif: "sortie", calcul: {R: "@question"},
      etapes: [{notions: ["2.2"], question: lit2(`<?php
const NB = [[N]];
echo NB * 2;`), rep: T("[[R]]"), corrige: "La constante `NB` vaut [[N]] (pas de `$` devant une constante) : [[N]] × 2 = **[[R]]**."}]},
    "php2-008": {niveau: 2}, "php2-009": {niveau: 1}, "php2-010": {niveau: 2}, "php2-011": {niveau: 2}, "php2-012": {niveau: 1},
    "php2-013": {niveau: 1}, "php2-014": {niveau: 1}, "php2-015": {retire: true},
    "php2-016": {forme: "question", niveau: 2, enonce: null, verif: "sortie", calcul: {R: "@question"},
      etapes: [{notions: ["2.4", "2.6"], question: lit2(`<?php
echo "5" + "3";`), rep: C("`[[R]]`", "`53`", "`5 + 3`", "Une erreur : on n'additionne pas deux chaînes"),
        corrige: "`+` fait toujours une **addition** : les deux chaînes sont numériques, PHP les convertit → **8**.\n- *53* : c'est ce que donnerait le point `.`.\n- *Erreur* : seulement si une chaîne n'est pas un nombre (`\"Léa\" + 1`)."}]},
    "php2-017": {forme: "question", niveau: 1, enonce: null, verif: "sortie", calcul: {L: "@question"},
      etapes: [{notions: ["2.5"], question: lit2(`<?php
echo strlen("[[MOT]]");`), rep: T("[[L]]"), corrige: "`strlen` compte les caractères : « [[MOT]] » en a **[[L]]**."}]},
    "php2-018": {niveau: 2}, "php2-019": {niveau: 2}, "php2-020": {niveau: 2}, "php2-021": {retire: true}, "php2-022": {niveau: 1},
    "php2-023": {forme: "question", niveau: 2, enonce: null, verif: "sortie", calcul: {Q: "@question"},
      etapes: [{notions: ["2.6"], question: lit2(`<?php
echo [[A]] / [[B]];`), rep: T("[[Q]]"), corrige: "En PHP, `/` donne un **réel** quand la division ne tombe pas juste : **[[Q]]** (pas de troncature comme en C ; pour un quotient entier, `intdiv`)."}]},
    "php2-024": {forme: "question", niveau: 1, enonce: null, verif: "sortie", calcul: {R: "@question"},
      etapes: [{notions: ["2.6"], question: lit2(`<?php
echo [[A]] % [[B]];`), rep: T("[[R]]"), corrige: "`%` donne le **reste** de la division entière : [[A]] = [[QI]] × [[B]] + **[[R]]**."}]},
    "php2-025": {niveau: 2},
    "php2-026": {forme: "question", niveau: 2, enonce: null, verif: "sortie", calcul: {T: "@question"},
      etapes: [{notions: ["2.6"], question: lit2(`<?php
echo (int) [[X]];`), rep: T("[[T]]"), corrige: "`(int)` **coupe** la partie décimale, sans arrondir : **[[T]]**."}]},
    "php2-027": {retire: true},
    "php2-101": EXO({id: "php2-101", notion: "2.4", niveau: 1, titre: "Carte de visite", duree: 4,
      enonce: "Le but : assembler une ligne de texte à partir de plusieurs variables.\n\nSoit trois entrées `firstName`, `lastName` et `promo`, afficher `firstName lastName - promo` (un espace entre prénom et nom, ` - ` avant la promo).",
      vars: ["firstName", "lastName", "promo"],
      tests: [t({firstName: "Adam", lastName: "Martin", promo: "BIC2"}, "Adam Martin - BIC2"), t({firstName: "Léa", lastName: "Roy", promo: "BIC1"}, "Léa Roy - BIC1"), t({firstName: "Zoé", lastName: "Durand", promo: "BIC3"}, "@auto", {cache: true})],
      exemple: `<?php
$carte = $firstName . " " . $lastName . " - " . $promo;
echo $carte;`,
      depart: "<?php\n// firstName, lastName et promo sont déjà définis\n\n",
      guidage: "Une seule chaîne assemblée avec le point : les trois variables et les morceaux fixes `\" \"` et `\" - \"`.",
      raisonnement: "On colle, dans l'ordre, le prénom, un espace, le nom, le séparateur ` - ` puis la promo. Le point ne rajoute rien : chaque espace doit être écrit dans un morceau de texte.",
      etapes: [
        {plan: "Prénom et nom", consigne: "Quelle expression donne `Adam Martin` à partir de `$firstName` et `$lastName` ?", question: "Expression ?", guide: true,
          rep: {type: "texte", motif: "\\$firstName\\s*\\.\\s*([\"']) \\1\\s*\\.\\s*\\$lastName", exemple: "$firstName . \" \" . $lastName"},
          indices: ["Le point ne met pas d'espace tout seul.", "`$firstName . \" \" . $lastName`"],
          corrige: "`$firstName . \" \" . $lastName` : l'espace est un morceau de texte à part."},
        {plan: "La ligne complète", tests: [0, 1, 2], poids: 3,
          indices: ["Ajoute `\" - \" . $promo` à la fin.", "`echo $firstName . \" \" . $lastName . \" - \" . $promo;`"],
          erreurs: [],
          corrige: "```php\n<?php\necho $firstName . \" \" . $lastName . \" - \" . $promo;\n```"},
      ]}),
    "php2-102": EXO({id: "php2-102", notion: "2.6", niveau: 2, titre: "Ticket de caisse", duree: 6,
      enonce: "Le but : calculer un total avec une constante.\n\nSoit deux entrées `price` (prix hors taxe d'un article) et `quantity`. Définir une constante `TVA` valant `0.2`, puis afficher deux lignes : `HT : ` suivi du total hors taxe (`price × quantity`), et `TTC : ` suivi du total toutes taxes (`HT × (1 + TVA)`), valeurs brutes sans arrondi.",
      vars: ["price", "quantity"],
      tests: [t({price: 20, quantity: 2}, "HT : 40\nTTC : 48"), t({price: 12, quantity: 2}, "HT : 24\nTTC : 28.8"), t({price: 15, quantity: 3}, "@auto", {cache: true})],
      exemple: `<?php
define("TVA", 0.2);
$totalHt = $price * $quantity;
$totalTtc = $totalHt * (1 + TVA);
echo "HT : " . $totalHt . "\\n";
echo "TTC : " . $totalTtc;`,
      depart: "<?php\n// price et quantity sont déjà définis\n\n",
      exige: [{motif: "(define\\s*\\(\\s*[\"']TVA[\"']|const\\s+TVA)", msg: "Définis la constante TVA (define ou const).", brut: true}],
      guidage: "1. la constante `TVA` ; 2. le total HT ; 3. le total TTC à partir du HT ; 4. deux `echo`, le premier finit par `\"\\n\"`.",
      raisonnement: "La TVA ne change pas : c'est une constante (`define(\"TVA\", 0.2)`, sans `$`). Le total HT est `price × quantity`, le TTC se déduit du HT en multipliant par `1 + TVA`. On affiche les deux valeurs telles quelles, sur deux lignes.",
      etapes: [
        {plan: "La constante", consigne: "Écris la définition de la constante `TVA`.", question: "Définition ?", guide: true,
          rep: {type: "texte", motif: "(define\\s*\\(\\s*([\"'])TVA\\2\\s*,\\s*0?\\.2\\s*\\)|const\\s+TVA\\s*=\\s*0?\\.2)\\s*;?", exemple: "define(\"TVA\", 0.2);"},
          indices: ["Pas de `$` devant une constante."], corrige: "`define(\"TVA\", 0.2);` ou `const TVA = 0.2;`"},
        {plan: "Les deux totaux", tests: [0, 1, 2], poids: 3,
          indices: ["`$totalTtc = $totalHt * (1 + TVA);`", "Deux `echo` : `\"HT : \" . $totalHt . \"\\n\"` puis la ligne TTC."],
          corrige: "```php\n<?php\ndefine(\"TVA\", 0.2);\n$totalHt = $price * $quantity;\n$totalTtc = $totalHt * (1 + TVA);\necho \"HT : \" . $totalHt . \"\\n\";\necho \"TTC : \" . $totalTtc;\n```"},
      ]}),
    "php2-103": EXO({id: "php2-103", notion: "2.5", niveau: 2, titre: "Pseudo", duree: 6,
      enonce: "Le but : fabriquer un pseudo avec les fonctions de chaînes.\n\nSoit deux entrées `firstName` et `lastName`. Le pseudo est formé de la 1re lettre du prénom, d'un point, puis des 3 premières lettres du nom, le tout **en minuscules**. Afficher `Pseudo : ` suivi du pseudo, puis à la ligne `Longueur : ` suivi de sa longueur.",
      vars: ["firstName", "lastName"],
      tests: [t({firstName: "Adam", lastName: "Martin"}, "Pseudo : a.mar\nLongueur : 5"), t({firstName: "Lea", lastName: "DURAND"}, "Pseudo : l.dur\nLongueur : 5"), t({firstName: "Noah", lastName: "Li"}, "@auto", {cache: true, nom: "nom de 2 lettres"})],
      exemple: `<?php
$pseudo = strtolower(substr($firstName, 0, 1)) . "." . strtolower(substr($lastName, 0, 3));
echo "Pseudo : " . $pseudo . "\\n";
echo "Longueur : " . strlen($pseudo);`,
      depart: "<?php\n// firstName et lastName sont déjà définis\n\n",
      guidage: "`substr` pour découper, `strtolower` pour les minuscules, le point pour assembler, `strlen` pour la longueur.",
      raisonnement: "`substr($firstName, 0, 1)` donne la 1re lettre, `substr($lastName, 0, 3)` les 3 premières (ou moins si le nom est plus court : `Li` donne `Li`). On passe chaque morceau en minuscules avec `strtolower`, on assemble avec `\".\"`, puis `strlen` mesure le résultat.",
      etapes: [
        {plan: "Les 3 lettres du nom", consigne: "Que renvoie `strtolower(substr(\"DURAND\", 0, 3))` ?", question: "Résultat ?", guide: true,
          rep: T("dur"), indices: ["`substr($s, 0, 3)` : 3 caractères depuis l'indice 0."], corrige: "`substr` donne `DUR`, `strtolower` le passe en `dur`."},
        {plan: "Le pseudo", tests: [0, 1], poids: 2, consigne: "Affiche d'abord les deux lignes pour un nom d'au moins 3 lettres.",
          indices: ["`$pseudo = strtolower(substr($firstName, 0, 1)) . \".\" . strtolower(substr($lastName, 0, 3));`", "Puis `echo \"Pseudo : \" . $pseudo . \"\\n\";` et la ligne `Longueur`."],
          corrige: "```php\n<?php\n$pseudo = strtolower(substr($firstName, 0, 1)) . \".\" . strtolower(substr($lastName, 0, 3));\necho \"Pseudo : \" . $pseudo . \"\\n\";\necho \"Longueur : \" . strlen($pseudo);\n```"},
        {plan: "Un nom court", tests: [2], poids: 1, consigne: "Vérifie ton programme sur un nom de 2 lettres (test caché) : `substr` ne plante pas, il renvoie ce qu'il peut.",
          indices: ["Rien à ajouter si tu as utilisé `substr` : il s'arrête à la fin de la chaîne."], corrige: "Avec `Li`, `substr(\"Li\", 0, 3)` renvoie `Li` : pseudo `n.li`, longueur 4."},
      ]}),
  },
  ajouter: [
    Q("php2-q-01", "2.1", 2, "Quelle est l'erreur dans ce code ?\n" + code(`<?php
$prix = 10;
echo $Prix;`),
      C("`$Prix` n'est pas `$prix` : les noms sont sensibles à la casse", "Il faut déclarer le type : `int $prix = 10;`", "`echo` ne peut pas afficher un nombre", "Il faut des parenthèses : `echo($prix);`"),
      "`$Prix` n'a jamais reçu de valeur : PHP affiche *Warning: Undefined variable $Prix*.\n- *Type* : pas de déclaration de type pour une variable en PHP.\n- *Nombre* : `echo` affiche aussi les nombres.\n- *Parenthèses* : facultatives avec `echo`."),
    LIT("php2-q-02", "2.2", 2, `<?php
define("MAX", 3);
echo MAX + 1;`, "Une constante s'utilise sans `$` ni guillemets : `MAX` vaut 3, donc `MAX + 1` affiche **4**.\n- *MAX1* : `+` additionne, il ne colle pas.\n- *Il manque `$`* : une constante n'en a jamais.",
      ["`MAX1`", "`31`", "Une erreur : il manque `$` devant MAX"]),
    Q("php2-q-03", "2.2", 2, "Quelle est l'erreur dans ce code ?\n" + code(`<?php
const TAUX = 0.2;
TAUX = 0.3;
echo TAUX;`),
      C("On ne peut pas changer la valeur d'une constante", "`const` ne marche pas : il faut `define`", "Il manque `$` devant `TAUX`", "Il faut écrire `0,2` avec une virgule"),
      "Une constante est fixée une fois pour toutes : `TAUX = 0.3;` est une erreur de syntaxe.\n- *const / define* : les deux définissent une constante.\n- *`$`* : jamais devant une constante.\n- *Virgule* : PHP écrit les réels avec un point."),
    Q("php2-q-04", "2.2", 1, "Comment écrit-on, par convention, le nom d'une constante ?",
      C("En MAJUSCULES, sans `$`", "En minuscules, avec `$`", "En MAJUSCULES, avec `$`", "Entre guillemets"),
      "Les constantes s'écrivent sans `$`, et par convention en MAJUSCULES (`TVA`, `NB_MAX`).\n- *`$`* : il est réservé aux variables.\n- *Guillemets* : `\"TVA\"` est une chaîne, pas la constante (sauf dans `define`, qui prend son nom en texte)."),
    LIT("php2-q-05", "2.3", 2, `<?php
$fruit = "pomme";
echo "J'aime les {$fruit}s";`, "Entre guillemets doubles, `{$fruit}` est remplacé par la valeur ; les accolades séparent le nom de la variable du `s` qui suit.\n- *`{$fruit}s` affiché tel quel* : ce serait le cas entre guillemets simples.\n- *`{pomme}s`* : les accolades disparaissent avec la variable.",
      ["`J'aime les {$fruit}s`", "`J'aime les {pomme}s`", "`J'aime les `"]),
    LIT("php2-q-06", "2.3", 2, `<?php
$n = 3;
echo 'n = ' . $n . " et $n";`, "`'n = '` est un texte fixe ; `$n` collé par le point donne 3 ; dans `\" et $n\"` (guillemets doubles), la variable est remplacée.\n- Le seul `$n` qui resterait tel quel serait entre guillemets **simples**.",
      ["`n = $n et 3`", "`n = 3 et $n`", "`n = $n et $n`"]),
    LIT("php2-q-07", "2.4", 1, `<?php
$a = "1";
$b = "2";
echo $a . $b;`, "Le point **colle** les deux chaînes : **12**.\n- *3* : ce serait `+`.\n- *1.2* / *1 2* : le point n'ajoute ni point ni espace.",
      ["`3`", "`1.2`", "`1 2`"]),
    LIT("php2-q-08", "2.4", 2, `<?php
$total = 5;
echo "Total : " . $total * 2;`, "`*` est calculé avant le point : `$total * 2` vaut 10, puis il est collé au texte.\n- *52* : le point ne colle pas `5` et `2`, il colle le texte et le résultat.\n- *5 * 2* : le calcul est fait, il n'est pas entre guillemets.",
      ["`Total : 52`", "`Total : 5 * 2`", "`Total : 5`"]),
    Q("php2-q-09", "2.4", 1, "Quel opérateur colle deux chaînes en PHP ?",
      C("`.`", "`+`", "`&`", "`concat()`"),
      "Le **point** concatène (`\"a\" . \"b\"` donne `ab`), et `.=` ajoute à la fin d'une variable.\n- `+` : addition (erreur avec du texte non numérique).\n- `&` : opérateur binaire, rien à voir.\n- `concat()` : n'existe pas en PHP."),
    LIT("php2-q-10", "2.5", 2, `<?php
echo strtoupper(substr("serveur", 0, 4));`, "`substr(\"serveur\", 0, 4)` prend 4 caractères depuis l'indice 0 : `serv` ; `strtoupper` les passe en majuscules.\n- *SERVE* : 4 caractères, pas 5.\n- *serv* : `strtoupper` est appliqué au résultat.",
      ["`SERVE`", "`serv`", "`SERVEUR`"]),
    LIT("php2-q-11", "2.6", 2, `<?php
$x = 7;
$x += 3;
$x *= 2;
echo $x;`, "`$x += 3` → 10, puis `$x *= 2` → 20.\n- *13* : `*= 2` multiplie, il n'ajoute pas 2… et il agit sur la nouvelle valeur.\n- *17* : l'ordre compte, les deux lignes s'enchaînent.",
      ["`13`", "`17`", "`10`"]),
    LIT("php2-q-12", "2.6", 2, `<?php
echo intdiv(17, 5), " ", 17 % 5;`, "`intdiv(17, 5)` donne le quotient entier (3) et `17 % 5` le reste (2) : 17 = 3 × 5 + 2.\n- *3.4* : c'est `17 / 5`.\n- *2 3* : l'ordre d'affichage suit l'`echo`.",
      ["`3.4 2`", "`2 3`", "`3 3`"]),
    EXO({id: "php2-104", notion: "2.6", niveau: 2, titre: "Heures, minutes, secondes", duree: 7,
      enonce: "Le but : découper une durée avec la division entière et le reste.\n\nSoit une entrée `seconds` (un entier positif), afficher la durée sous la forme `H h M min S s`.",
      vars: ["seconds"],
      tests: [t({seconds: 3725}, "1 h 2 min 5 s"), t({seconds: 59}, "0 h 0 min 59 s"), t({seconds: 7200}, "2 h 0 min 0 s"), t({seconds: 86399}, "@auto", {cache: true})],
      exemple: `<?php
$h = intdiv($seconds, 3600);
$m = intdiv($seconds % 3600, 60);
$s = $seconds % 60;
echo "$h h $m min $s s";`,
      depart: "<?php\n// seconds est déjà défini\n\n",
      guidage: "Une heure = 3600 s, une minute = 60 s. `intdiv` donne combien de fois ça rentre, `%` ce qui reste.",
      raisonnement: "Le nombre d'heures est le quotient entier par 3600. Ce qui reste (`$seconds % 3600`) contient les minutes : quotient entier par 60. Enfin les secondes sont le reste de la division par 60. Avec 3725 : 1 h (reste 125), 2 min (reste 5), 5 s.",
      etapes: [
        {plan: "Les heures", consigne: "Avec `$seconds = 3725`, que vaut `intdiv($seconds, 3600)` ?", question: "Nombre d'heures ?", guide: true, rep: T("1"),
          indices: ["3600 rentre combien de fois dans 3725 ?"], corrige: "3725 = 1 × 3600 + 125 : **1** heure, il reste 125 s."},
        {plan: "Minutes et secondes", tests: [0, 1, 2], poids: 3,
          indices: ["Minutes : `intdiv($seconds % 3600, 60)`.", "Secondes : `$seconds % 60`."],
          erreurs: [],
          corrige: "```php\n<?php\n$h = intdiv($seconds, 3600);\n$m = intdiv($seconds % 3600, 60);\n$s = $seconds % 60;\necho \"$h h $m min $s s\";\n```"},
      ]}),
  ],
};

/* ---------------- Chapitre 3 ---------------- */
const ch3 = {
  retirerBriques: ["php-3-entrees-sorties-b-01"],
  brique: B,
  notions: {
    "3.1": {sert: "Écrire exactement la sortie attendue (espaces, retours à la ligne) : c'est ce que le correcteur compare caractère par caractère.",
      cartes: [carte("php3-c-01", "`echo`, `print`, `printf` : laquelle accepte plusieurs valeurs séparées par des virgules ?", "`echo` (`print` n'en prend qu'une et renvoie 1 ; `printf` prend un format)")]},
    "3.2": {sert: "Quand une sortie ne correspond pas, `var_dump` montre le vrai type et la vraie valeur : c'est l'outil de débogage du cours.",
      cartes: [carte("php3-c-02", "`var_dump(\"12\")` et `var_dump(12)` ?", "`string(2) \"12\"` et `int(12)`"),
               carte("php3-c-03", "Afficher un tableau lisiblement ?", "`print_r($tab)` (ou `var_dump`, plus détaillé) ; `echo $tab` n'affiche que `Array`.")]},
    "3.3": {sert: "Dans une vraie page web, les données de l'utilisateur arrivent par l'adresse (`$_GET`) ou par un formulaire (`$_POST`).",
      cartes: [carte("php3-c-04", "Avec `index.php?ville=Paris`, comment lire la ville ?", "`$_GET['ville']` (une chaîne)")]},
    "3.4": {sert: "Une donnée reçue peut manquer ou ne pas être un nombre : la lire prudemment évite les avertissements et les erreurs.",
      cartes: [carte("php3-c-05", "Lire `$_GET['page']` avec 1 par défaut s'il manque ?", "`$_GET['page'] ?? 1`"),
               carte("php3-c-06", "Tester qu'un paramètre existe ?", "`isset($_GET['n'])` : `true` s'il existe (et n'est pas `null`).")]},
  },
  items: {
    "php3-001": {niveau: 1}, "php3-002": {niveau: 3},
    "php3-003": {forme: "question", niveau: 3, enonce: null, verif: "sortie", calcul: {R: "@question"},
      etapes: [{notions: ["3.1"], question: "Qu'affiche ce code ?\n" + code(`<?php
printf("%.2f", [[X]]);`), rep: T("[[R]]"), corrige: "`%.2f` affiche un réel avec 2 décimales, **en arrondissant** : **[[R]]**."}]},
    "php3-004": {niveau: 3}, "php3-005": {niveau: 2}, "php3-006": {niveau: 2}, "php3-007": {niveau: 2}, "php3-008": {niveau: 1},
    "php3-009": {niveau: 3}, "php3-010": {niveau: 3}, "php3-011": {niveau: 3}, "php3-012": {niveau: 3}, "php3-013": {niveau: 3},
    "php3-014": {niveau: 3}, "php3-015": {niveau: 3}, "php3-016": {retire: true},
    "php3-017": {forme: "question", niveau: 3, enonce: null,
      etapes: [{notions: ["3.4"], question: "L'adresse est `index.php?n=[[N]]`. Qu'affiche ce code ?\n" + code(`<?php
echo (int) $_GET['n'] * 2;`), rep: T("[[R]]"), corrige: "`$_GET['n']` est la chaîne `\"[[N]]\"` ; `(int)` la convertit en [[N]], puis × 2 : **[[R]]**."}]},
    "php3-101": {niveau: 3},
    "php3-102": EXO({id: "php3-102", notion: "3.1", niveau: 1, titre: "Celsius en Fahrenheit", duree: 4,
      enonce: "Le but : calculer puis afficher une phrase exacte.\n\nSoit une entrée `celsius` (une température entière), afficher `celsius °C = fahrenheit °F`, avec `fahrenheit = celsius × 9 / 5 + 32`.",
      vars: ["celsius"],
      tests: [t({celsius: 20}, "20 °C = 68 °F"), t({celsius: -40}, "-40 °C = -40 °F"), t({celsius: 37}, "37 °C = 98.6 °F"), t({celsius: 0}, "@auto", {cache: true})],
      exemple: `<?php
$fahrenheit = $celsius * 9 / 5 + 32;
echo $celsius . " °C = " . $fahrenheit . " °F";`,
      depart: "<?php\n// celsius est déjà défini\n\n",
      guidage: "Un calcul rangé dans une variable, puis un seul `echo` qui assemble la phrase.",
      raisonnement: "On calcule d'abord `$fahrenheit = $celsius * 9 / 5 + 32` (la multiplication et la division passent avant l'addition). Puis on assemble la phrase avec le point, sans oublier les espaces autour de `°C =`.",
      etapes: [
        {plan: "Le calcul", consigne: "Pour `celsius = 37`, que vaut `37 * 9 / 5 + 32` en PHP ?", question: "Résultat ?", guide: true, rep: T("98.6"),
          indices: ["`/` donne un réel quand la division ne tombe pas juste."], corrige: "37 × 9 = 333, / 5 = 66.6, + 32 = **98.6** (un réel)."},
        {plan: "La phrase", tests: [0, 1, 2, 3], poids: 3,
          indices: ["`echo $celsius . \" °C = \" . $fahrenheit . \" °F\";`"],
          corrige: "```php\n<?php\n$fahrenheit = $celsius * 9 / 5 + 32;\necho $celsius . \" °C = \" . $fahrenheit . \" °F\";\n```"},
      ]}),
    "php3-103": EXO({id: "php3-103", notion: "3.2", niveau: 2, titre: "Enquête de types", duree: 5,
      enonce: "Le but : utiliser `var_dump` pour voir le type d'une valeur.\n\nSoit une entrée `n` (un entier). Ranger dans `$a` l'entier `n`, dans `$b` la chaîne qui contient `n`, dans `$c` le réel `n × 1.5`, dans `$d` le booléen `n > 0`. Afficher les quatre avec `var_dump`, dans l'ordre `$a`, `$b`, `$c`, `$d`.",
      vars: ["n"],
      tests: [t({n: 12}, "int(12)\nstring(2) \"12\"\nfloat(18)\nbool(true)"), t({n: -5}, "@auto"), t({n: 7}, "@auto", {cache: true})],
      exemple: `<?php
$a = $n;
$b = "$n";
$c = $n * 1.5;
$d = $n > 0;
var_dump($a);
var_dump($b);
var_dump($c);
var_dump($d);`,
      depart: "<?php\n// n est déjà défini\n\n",
      guidage: "Quatre affectations, quatre `var_dump` : chacun écrit une ligne.",
      raisonnement: "`$n` est un entier ; `\"$n\"` le transforme en chaîne (de longueur 2 pour 12) ; multiplier par un réel donne un `float` (même 18) ; une comparaison donne un `bool`. `var_dump` affiche le type puis la valeur, et termine par un retour à la ligne.",
      etapes: [
        {plan: "Le type de `$c`", consigne: "Avec `n = 12`, qu'affiche `var_dump(12 * 1.5);` ?", question: "Sortie exacte ?", guide: true, rep: T("float(18)"),
          indices: ["Un entier multiplié par un réel donne un réel.", "`var_dump` écrit le type puis la valeur entre parenthèses."],
          corrige: "12 × 1.5 = 18, mais c'est un **réel** : `float(18)` (le `.0` n'est pas affiché)."},
        {plan: "Les quatre lignes", tests: [0, 1, 2], poids: 3,
          indices: ["`$b = \"$n\";` (guillemets doubles) donne une chaîne.", "`var_dump` écrit déjà le retour à la ligne."],
          corrige: "```php\n<?php\n$a = $n;\n$b = \"$n\";\n$c = $n * 1.5;\n$d = $n > 0;\nvar_dump($a);\nvar_dump($b);\nvar_dump($c);\nvar_dump($d);\n```"},
      ]}),
  },
  ajouter: [
    LIT("php3-q-01", "3.1", 3, `<?php
$r = print "A";
echo $r;`, "`print` affiche `A` **et renvoie 1** ; `echo $r` affiche ce 1 : **A1**.\n- *A* : on oublie que `print` renvoie une valeur.\n- *1A* : `print` s'exécute d'abord.",
      ["`A`", "`1A`", "`AA`"]),
    LIT("php3-q-02", "3.1", 1, `<?php
echo "a", "b";
print "c";`, "`echo` affiche ses valeurs l'une après l'autre, sans séparateur ; `print` affiche ensuite `c`.\n- *a b c* : rien n'ajoute d'espace.\n- *Erreur* : `print` peut suivre `echo` sans problème.",
      ["`a b c`", "`ab`", "Une erreur : print après echo"]),
    Q("php3-q-03", "3.2", 2, "`$t` est un tableau. Pourquoi `echo $t;` ne suffit-il pas pour voir son contenu ?",
      C("`echo` affiche seulement `Array` (avec un avertissement) : il faut `print_r` ou `var_dump`", "`echo` affiche les valeurs séparées par des virgules, sans les indices", "`echo` affiche seulement la première case", "`echo` provoque une erreur fatale"),
      "Un tableau converti en texte donne juste `Array` (*Warning: Array to string conversion*). `print_r` et `var_dump` savent l'afficher en entier.\n- *Virgules* : c'est ce que fait `implode(\", \", $t)`.\n- *Erreur fatale* : seulement un avertissement."),
    LIT("php3-q-04", "3.2", 2, `<?php
var_dump("12" == 12);`, "`==` compare les **valeurs** après conversion : la chaîne `\"12\"` vaut l'entier 12 → `bool(true)`. (`===` aurait donné `false`, les types diffèrent.)"),
    Q("php3-q-05", "3.3", 3, "Un formulaire `<form method=\"get\">` contient `<input name=\"ville\">`. Où PHP range-t-il la ville tapée ?",
      C("Dans `$_GET['ville']`", "Dans `$_POST['ville']`", "Dans `$_GET['input']`", "Dans la variable `$ville`"),
      "Avec `method=\"get\"`, les champs arrivent dans l'adresse et donc dans `$_GET`, sous le **nom** du champ.\n- `$_POST` : pour `method=\"post\"`.\n- `input` : c'est la balise, pas le nom.\n- `$ville` : PHP ne crée pas de variable automatiquement."),
    Q("php3-q-06", "3.4", 3, "L'adresse est `index.php` (sans paramètre). Qu'affiche `echo $_GET['nom'] ?? 'inconnu';` ?",
      T("inconnu"), "`??` donne la valeur de droite quand celle de gauche **n'existe pas** (ou vaut `null`) : **inconnu**, sans avertissement."),
    Q("php3-q-07", "3.4", 3, "L'adresse est `index.php?a=3&b=4`. Qu'affiche `echo $_GET['a'] . $_GET['b'];` ?",
      T("34"), "Les valeurs de `$_GET` sont des **chaînes** ; le point les colle : **34** (et non 7)."),
    Q("php3-q-08", "3.4", 3, "L'adresse est `index.php?n=5`. Que vaut `isset($_GET['m'])` ?",
      C("`false`", "`true`", "`null`", "Une erreur : la clé `m` n'existe pas"),
      "`isset` teste l'existence **sans erreur** : il n'y a que `n` dans l'adresse, donc `false`.\n- *true* : seulement pour `$_GET['n']`.\n- *Erreur* : c'est justement ce que `isset` évite."),
    EXO({id: "php3-104", notion: "3.1", niveau: 2, titre: "Bulletin", duree: 6,
      enonce: "Le but : écrire une ligne de sortie exacte à partir de plusieurs entrées.\n\nSoit trois entrées `name`, `score` et `total` (entiers, `total` > 0). Afficher `name : score/total (p %)` où `p` est le pourcentage `score × 100 / total`.",
      vars: ["name", "score", "total"],
      tests: [t({name: "Adam", score: 15, total: 20}, "Adam : 15/20 (75 %)"), t({name: "Léa", score: 7, total: 8}, "Léa : 7/8 (87.5 %)"), t({name: "Noah", score: 0, total: 10}, "@auto", {cache: true})],
      exemple: `<?php
$p = $score * 100 / $total;
echo "$name : $score/$total ($p %)";`,
      depart: "<?php\n// name, score et total sont déjà définis\n\n",
      guidage: "Calcule le pourcentage dans une variable, puis une seule phrase entre guillemets doubles.",
      raisonnement: "Le pourcentage est `score × 100 / total` (multiplier d'abord évite les petits réels). Entre guillemets doubles, chaque variable est remplacée : la phrase s'écrit telle qu'on la lit.",
      etapes: [
        {plan: "Le pourcentage", consigne: "Pour `score = 7`, `total = 8`, que vaut `7 * 100 / 8` ?", question: "Pourcentage ?", guide: true, rep: T("87.5"),
          indices: ["700 / 8."], corrige: "700 / 8 = **87.5**."},
        {plan: "La ligne", tests: [0, 1, 2], poids: 3,
          indices: ["`echo \"$name : $score/$total ($p %)\";`"],
          corrige: "```php\n<?php\n$p = $score * 100 / $total;\necho \"$name : $score/$total ($p %)\";\n```"},
      ]}),
  ],
};

/* ---------------- Chapitre 5 ---------------- */
const FILMS = "Alien\nAmelie\nInception\n";
const IDS = "Martin;Adam;14/03/2006\nDurand;Lea;02/11/2005\nRoy;Leane;30/01/2006\n";
const ch5 = {
  retirerBriques: ["php-5-fichiers-b-01"],
  brique: B,
  notions: {
    "5.1": {sert: "Avant de lire ou d'écrire, il faut ouvrir le fichier dans le bon mode ; vérifier qu'il existe donne le cas `ERROR` des exos.",
      cartes: [carte("php5-c-01", "Modes de `fopen` : `r`, `w`, `a` ?", "`r` lecture ; `w` écriture en **vidant** le fichier (créé s'il manque) ; `a` écriture **à la fin** (créé s'il manque)"),
               carte("php5-c-02", "Tester qu'un fichier existe avant de l'ouvrir ?", "`file_exists(\"notes.txt\")`")]},
    "5.2": {sert: "La boucle `while (($l = fgets($f)) !== false)` est celle de tous les exos de fichiers : afficher, compter, chercher.",
      cartes: [carte("php5-c-03", "`fgets`, `fgetc`, `fread($f, n)` lisent… ?", "une ligne (avec son `\\n`), un caractère, `n` octets"),
               carte("php5-c-04", "Retirer le `\\n` d'une ligne lue ?", "`trim($ligne)`")]},
    "5.3": {sert: "Écrire dans un fichier sans perdre son contenu (mode `a`) est exactement l'exercice « ajouter un film » des slides.",
      cartes: [carte("php5-c-05", "Écrire une ligne `Dune` dans un fichier ouvert `$f` ?", "`fwrite($f, \"Dune\\n\");` (guillemets doubles pour que `\\n` soit un retour à la ligne)")]},
    "5.4": {sert: "Un fichier texte sert de petite base de données : chercher une identité, c'est lire chaque ligne et tester si elle contient le texte cherché.",
      cartes: [carte("php5-c-06", "Tester si `$ligne` contient `$mot` (PHP 8) ?", "`str_contains($ligne, $mot)` (sensible à la casse)")]},
  },
  items: {
    "php5-001": {niveau: 1}, "php5-002": {niveau: 2}, "php5-003": {niveau: 2}, "php5-004": {niveau: 1}, "php5-005": {niveau: 1},
    "php5-006": {niveau: 1}, "php5-007": {niveau: 2}, "php5-008": {niveau: 1}, "php5-009": {niveau: 2}, "php5-010": {niveau: 2},
    "php5-011": {niveau: 1}, "php5-012": {niveau: 2},
    "php5-013": {forme: "question", niveau: 2, enonce: null,
      etapes: [{notions: ["5.3"], question: "`log.txt` contient [[N]] lignes. On exécute [[K]] fois ce script. Combien de lignes contient-il ensuite ?\n" + code(`<?php
$f = fopen("log.txt", "a");
fwrite($f, "visite\\n");
fclose($f);`), rep: T("[[R]]"), corrige: "Le mode `a` écrit **à la fin** sans rien effacer : une ligne de plus par exécution, [[N]] + [[K]] = **[[R]]**."}]},
    "php5-014": {forme: "question", niveau: 2, enonce: null,
      etapes: [{notions: ["5.3"], question: "`log.txt` contient 10 lignes. On exécute 3 fois ce script. Combien de lignes contient-il ensuite ?\n" + code(`<?php
$f = fopen("log.txt", "w");
fwrite($f, "visite\\n");
fclose($f);`), rep: T("1"), corrige: "Le mode `w` **vide** le fichier à chaque ouverture : après chaque exécution, il ne reste que la ligne écrite. Réponse : **1**."}]},
    "php5-015": {niveau: 3}, "php5-016": {niveau: 3},
    "php5-101": EXO({id: "php5-101", notion: "5.2", niveau: 1, origine: "td", source: "Slides, exercice « films » (slide 34)", titre: "Afficher mes films", duree: 6,
      enonce: "Le but : lire un fichier ligne par ligne.\n\nSoit une entrée `fileName`, le nom d'un fichier texte qui contient un film par ligne. Afficher chaque film sur sa ligne (sans ligne vide entre deux films).\n\nSi le fichier n'existe pas, afficher `ERROR`. S'il est vide, afficher `EMPTY`.",
      vars: ["fileName"],
      tests: [t({fileName: "films.txt"}, "Alien\nAmelie\nInception", {fichiers: {"films.txt": FILMS}}),
              t({fileName: "vide.txt"}, "EMPTY", {fichiers: {"vide.txt": ""}, nom: "fichier vide"}),
              t({fileName: "absent.txt"}, "ERROR", {nom: "fichier absent"}),
              t({fileName: "films.txt"}, "@auto", {fichiers: {"films.txt": "Up\nCoco"}, cache: true})],
      exemple: `<?php
if (!file_exists($fileName)) {
    echo "ERROR";
} else {
    $f = fopen($fileName, "r");
    $nb = 0;
    while (($ligne = fgets($f)) !== false) {
        echo trim($ligne) . "\\n";
        $nb++;
    }
    fclose($f);
    if ($nb == 0) {
        echo "EMPTY";
    }
}`,
      depart: "<?php\n// fileName est déjà défini\n\n",
      guidage: "1. le cas `ERROR` avec `file_exists` ; 2. ouvrir en `r` et lire avec la boucle `fgets` ; 3. compter les lignes pour savoir si le fichier était vide.",
      raisonnement: "On commence par le cas limite : si `file_exists` est faux, on affiche `ERROR` et on ne touche pas au fichier. Sinon on l'ouvre en lecture et on lit ligne par ligne avec `fgets` jusqu'à `false` ; `trim` retire le `\\n` de la ligne, qu'on remplace par le nôtre. Un compteur dit à la fin si on a lu au moins une ligne : sinon, `EMPTY`.",
      etapes: [
        {plan: "Lire et afficher", tests: [0], poids: 2, consigne: "Ouvre le fichier en lecture et affiche chaque ligne avec la boucle `fgets`.",
          indices: ["`while (($ligne = fgets($f)) !== false) { … }`", "`echo trim($ligne) . \"\\n\";`"],
          corrige: "```php\n$f = fopen($fileName, \"r\");\nwhile (($ligne = fgets($f)) !== false) {\n    echo trim($ligne) . \"\\n\";\n}\nfclose($f);\n```"},
        {plan: "Fichier vide", tests: [1], poids: 1, consigne: "Compte les lignes lues ; s'il n'y en a aucune, affiche `EMPTY`.",
          indices: ["Un compteur `$nb = 0;` avant la boucle, `$nb++;` dedans.", "Après la boucle : `if ($nb == 0) { echo \"EMPTY\"; }`"],
          corrige: "Compteur `$nb` incrémenté dans la boucle, puis `if ($nb == 0) echo \"EMPTY\";` après."},
        {plan: "Fichier absent", tests: [2], poids: 1, consigne: "Avant d'ouvrir, vérifie que le fichier existe.",
          indices: ["`if (!file_exists($fileName)) { echo \"ERROR\"; } else { … }`"],
          corrige: "`file_exists($fileName)` faux → `ERROR`, et tout le reste va dans le `else`."},
      ]}),
    "php5-102": EXO({id: "php5-102", notion: "5.3", niveau: 2, origine: "td", source: "Slides, exercice « films » (slide 34)", titre: "Ajouter un film", duree: 7,
      enonce: "Le but : ajouter une ligne à la fin d'un fichier **sans supprimer les précédentes**.\n\nSoit deux entrées `fileName` (un fichier, un film par ligne) et `film`. Ajouter `film` à la fin du fichier (suivi d'un retour à la ligne), puis afficher tout le contenu du fichier, un film par ligne.\n\nSi `film` est vide, ne rien ajouter et afficher `ERROR`.",
      vars: ["fileName", "film"],
      tests: [t({fileName: "films.txt", film: "Dune"}, "Alien\nAmelie\nInception\nDune", {fichiers: {"films.txt": FILMS}, fichiersApres: {"films.txt": FILMS + "Dune\n"}}),
              t({fileName: "films.txt", film: ""}, "ERROR", {fichiers: {"films.txt": FILMS}, fichiersApres: {"films.txt": FILMS}, nom: "film vide"}),
              t({fileName: "nouveau.txt", film: "Up"}, "Up", {fichiersApres: {"nouveau.txt": "Up\n"}, nom: "fichier pas encore créé"}),
              t({fileName: "films.txt", film: "Coco"}, "@auto", {fichiers: {"films.txt": "Heat\n"}, cache: true})],
      exemple: `<?php
if ($film == "") {
    echo "ERROR";
} else {
    $f = fopen($fileName, "a");
    fwrite($f, $film . "\\n");
    fclose($f);
    $f = fopen($fileName, "r");
    while (($ligne = fgets($f)) !== false) {
        echo trim($ligne) . "\\n";
    }
    fclose($f);
}`,
      depart: "<?php\n// fileName et film sont déjà définis\n\n",
      guidage: "Deux ouvertures successives : d'abord en `a` pour écrire à la fin, puis en `r` pour relire tout le fichier.",
      raisonnement: "Le mode `a` ouvre le fichier en écriture **à la fin**, sans l'effacer (et le crée s'il n'existe pas) : on y écrit `$film . \"\\n\"`. On le ferme, puis on le rouvre en lecture pour l'afficher avec la boucle `fgets`. Le cas `film` vide se traite avant tout, pour ne rien écrire.",
      etapes: [
        {plan: "Le bon mode", consigne: "Quel mode de `fopen` écrit à la fin sans effacer le contenu ?", question: "Mode ?", guide: true, rep: T("a", "\"a\"", "'a'"),
          indices: ["`w` vide le fichier."], corrige: "`\"a\"` (*append*) : écrit à la fin, crée le fichier s'il n'existe pas."},
        {plan: "Ajouter puis afficher", tests: [0, 2], poids: 3,
          indices: ["`fwrite($f, $film . \"\\n\");` puis `fclose($f);`", "Rouvre en `\"r\"` et reprends la boucle de lecture."],
          corrige: "```php\n$f = fopen($fileName, \"a\");\nfwrite($f, $film . \"\\n\");\nfclose($f);\n$f = fopen($fileName, \"r\");\nwhile (($ligne = fgets($f)) !== false) {\n    echo trim($ligne) . \"\\n\";\n}\nfclose($f);\n```"},
        {plan: "Film vide", tests: [1], poids: 1, indices: ["`if ($film == \"\") { echo \"ERROR\"; } else { … }`"], corrige: "Le test `$film == \"\"` passe **avant** l'ouverture : rien n'est écrit."},
      ]}),
    "php5-103": EXO({id: "php5-103", notion: "5.4", niveau: 2, origine: "td", source: "Slides, exercice « identités » (slide 34)", titre: "Rechercher une identité", duree: 8,
      enonce: "Le but : chercher dans un fichier.\n\nSoit deux entrées `fileName` (un fichier d'identités, une par ligne au format `nom;prénom;date`) et `search` (un nom, un prénom ou une date). Afficher chaque ligne qui **contient** `search`, en remplaçant les `;` par des espaces, puis une dernière ligne `N résultat(s)`.\n\nS'il n'y a aucun résultat, afficher seulement `NONE`. Si le fichier n'existe pas, afficher `ERROR`.",
      vars: ["fileName", "search"],
      tests: [t({fileName: "identites.txt", search: "Durand"}, "Durand Lea 02/11/2005\n1 résultat(s)", {fichiers: {"identites.txt": IDS}}),
              t({fileName: "identites.txt", search: "Lea"}, "Durand Lea 02/11/2005\nRoy Leane 30/01/2006\n2 résultat(s)", {fichiers: {"identites.txt": IDS}, nom: "recherche partielle"}),
              t({fileName: "identites.txt", search: "Zorro"}, "NONE", {fichiers: {"identites.txt": IDS}, nom: "aucun résultat"}),
              t({fileName: "absent.txt", search: "Adam"}, "ERROR", {nom: "fichier absent"}),
              t({fileName: "identites.txt", search: "2006"}, "@auto", {fichiers: {"identites.txt": IDS}, cache: true})],
      exemple: `<?php
if (!file_exists($fileName)) {
    echo "ERROR";
} else {
    $n = 0;
    $f = fopen($fileName, "r");
    while (($ligne = fgets($f)) !== false) {
        if (str_contains($ligne, $search)) {
            echo str_replace(";", " ", trim($ligne)) . "\\n";
            $n++;
        }
    }
    fclose($f);
    if ($n == 0) {
        echo "NONE";
    } else {
        echo "$n résultat(s)";
    }
}`,
      depart: "<?php\n// fileName et search sont déjà définis\n\n",
      guidage: "La boucle de lecture, un `if (str_contains(…))` dedans, un compteur, puis le bilan après la boucle.",
      raisonnement: "On lit chaque ligne ; `str_contains` dit si elle contient le texte cherché (n'importe où : chercher `Lea` trouve aussi `Leane`). Pour chaque ligne trouvée, on l'affiche sans `\\n` et avec des espaces à la place des `;`, et on compte. Après la boucle, le compteur décide : `NONE` s'il vaut 0, sinon la ligne de bilan.",
      etapes: [
        {plan: "Trouver les lignes", tests: [0, 1], poids: 3, consigne: "Affiche les lignes qui contiennent `search` (avec des espaces à la place des `;`) et le nombre de résultats.",
          indices: ["`if (str_contains($ligne, $search)) { … }`", "`echo str_replace(\";\", \" \", trim($ligne)) . \"\\n\";` puis `$n++;`"],
          corrige: "```php\n$n = 0;\n$f = fopen($fileName, \"r\");\nwhile (($ligne = fgets($f)) !== false) {\n    if (str_contains($ligne, $search)) {\n        echo str_replace(\";\", \" \", trim($ligne)) . \"\\n\";\n        $n++;\n    }\n}\nfclose($f);\necho \"$n résultat(s)\";\n```"},
        {plan: "Aucun résultat", tests: [2], poids: 1, indices: ["Après la boucle : `if ($n == 0) { echo \"NONE\"; } else { … }`"], corrige: "Le compteur à 0 après la boucle donne `NONE` à la place du bilan."},
        {plan: "Fichier absent", tests: [3], poids: 1, indices: ["`file_exists` avant d'ouvrir."], corrige: "`if (!file_exists($fileName)) { echo \"ERROR\"; } else { … }`"},
      ]}),
  },
  ajouter: [
    Q("php5-q-01", "5.1", 2, "Quelle est l'erreur dans ce code ?\n" + code(`<?php
$f = fopen("notes.txt", "r");
fwrite($f, "15\\n");
fclose($f);`),
      C("Le fichier est ouvert en lecture (`r`) : on ne peut pas y écrire", "`fclose` doit venir avant `fwrite`", "`\\n` est interdit dans `fwrite`", "Il faut `$fopen` avec un `$`"),
      "Pour écrire, il faut un mode d'écriture (`w`, `a`…) ; en `r`, `fwrite` n'écrit rien.\n- *fclose d'abord* : après `fclose`, on ne peut plus écrire du tout.\n- *`\\n`* : c'est justement le retour à la ligne d'un fichier.\n- *`$fopen`* : `fopen` est une fonction, pas une variable."),
    Q("php5-q-02", "5.2", 2, "`data.txt` contient `abcdef` (sans retour à la ligne). Qu'affiche ce code ?\n" + code(`<?php
$f = fopen("data.txt", "r");
echo fread($f, 2);
echo fgetc($f);
fclose($f);`),
      T("abc"), "`fread($f, 2)` lit `ab` et avance de 2 ; `fgetc` lit le caractère suivant, `c` : **abc**."),
    Q("php5-q-03", "5.3", 1, "Quel mode d'ouverture **vide** le fichier avant d'écrire ?",
      C("`\"w\"`", "`\"a\"`", "`\"r\"`", "`\"r+\"`"),
      "`w` remet le fichier à zéro (et le crée s'il manque).\n- `a` : écrit à la fin sans effacer.\n- `r` : lecture seule.\n- `r+` : lecture et écriture, sans vider."),
    Q("php5-q-04", "5.3", 2, "`liste.txt` contient `A` puis `B`, une lettre par ligne. Que contient-il après ce code ?\n" + code(`<?php
$f = fopen("liste.txt", "a");
fwrite($f, "C\\n");
fclose($f);`),
      C("`A`, `B` puis `C`, sur trois lignes", "Seulement `C`", "`C`, `A` puis `B`", "`A`, `B` et `C` sur une seule ligne"),
      "Le mode `a` écrit **à la fin**, sans toucher au reste ; `\\n` termine la nouvelle ligne.\n- *Seulement C* : ce serait le mode `w`.\n- *C en tête* : `a` n'écrit jamais au début.\n- *Une ligne* : `A` et `B` ont déjà leur retour à la ligne."),
    Q("php5-q-05", "5.4", 2, "On cherche `Lea` avec `str_contains` dans la ligne `Roy;Leane;30/01/2006`. Que renvoie `str_contains(\"Roy;Leane;30/01/2006\", \"Lea\")` ?",
      C("`true` : `Lea` apparaît dans `Leane`", "`false` : le prénom est `Leane`, pas `Lea`", "`4` : la position de `Lea`", "Une erreur : la ligne contient des `;`"),
      "`str_contains` cherche le texte **n'importe où** : `Leane` contient `Lea`.\n- *false* : il ne compare pas des champs entiers.\n- *4* : c'est `strpos` qui renvoie une position.\n- *Erreur* : les `;` sont des caractères comme les autres."),
    LIT("php5-q-06", "5.4", 2, `<?php
$n = 0;
foreach (["Lea", "Leo", "Adam"] as $p) {
    if (str_contains($p, "Le")) {
        $n++;
    }
}
echo $n;`, "`Lea` et `Leo` contiennent `Le`, pas `Adam` : le compteur vaut **2**.\n- *3* : `Adam` ne contient pas `Le`.\n- *1* : la boucle continue après le 1er trouvé (pas de `break`).",
      ["`3`", "`1`", "`0`"]),
    Q("php5-q-07", "5.4", 2, "Une ligne lue avec `fgets` vaut `\"Adam\\n\"`. Pourquoi `$ligne == \"Adam\"` est-il faux ?",
      C("Le `\\n` de fin de ligne est resté : il faut comparer `trim($ligne)`", "`==` ne sait pas comparer deux chaînes", "`fgets` ajoute un espace au début de la ligne", "Il faut `===` à la place de `==`"),
      "`fgets` garde le retour à la ligne : `\"Adam\\n\"` n'est pas `\"Adam\"`. `trim` l'enlève.\n- `==` compare très bien des chaînes.\n- `fgets` n'ajoute rien.\n- `===` serait aussi faux : le problème est le `\\n`."),
    Q("php5-q-08", "5.4", 2, "Dans une recherche ligne par ligne, comment savoir **après** la boucle qu'aucune ligne n'a été trouvée ?",
      C("Un compteur (ou un drapeau) mis à jour dans la boucle, testé après", "Tester `feof($f)` avant la boucle", "Tester `fgets($f) === false` après `fclose`", "Relire tout le fichier avec `fread`"),
      "Une variable mémorise le résultat pendant la boucle (`$n++` ou `$trouve = true`) ; on la teste ensuite.\n- `feof` avant la boucle dit seulement si le fichier est vide.\n- Après `fclose`, on ne peut plus lire.\n- `fread` relirait le fichier sans rien dire de la recherche."),
    EXO({id: "php5-104", notion: "5.2", niveau: 1, origine: "td", source: "Slides, exercice « identités » (slide 34)", titre: "Deux identités", duree: 5,
      enonce: "Le but : lire un fichier ligne par ligne, avec `fgets`.\n\nSoit une entrée `fileName`, un fichier de **deux** identités (une par ligne, `nom;prénom;date`). Afficher `Identité 1 : ` suivi de la 1re ligne, puis `Identité 2 : ` suivi de la 2e, en remplaçant les `;` par des espaces.\n\nSi le fichier n'existe pas, afficher `ERROR`.",
      vars: ["fileName"],
      tests: [t({fileName: "identites.txt"}, "Identité 1 : Martin Adam 14/03/2006\nIdentité 2 : Durand Lea 02/11/2005", {fichiers: {"identites.txt": "Martin;Adam;14/03/2006\nDurand;Lea;02/11/2005\n"}}),
              t({fileName: "absent.txt"}, "ERROR", {nom: "fichier absent"}),
              t({fileName: "identites.txt"}, "@auto", {fichiers: {"identites.txt": "Roy;Leane;30/01/2006\nLi;Noah;01/01/2007"}, cache: true})],
      exemple: `<?php
if (!file_exists($fileName)) {
    echo "ERROR";
} else {
    $f = fopen($fileName, "r");
    $l1 = trim(fgets($f));
    $l2 = trim(fgets($f));
    fclose($f);
    echo "Identité 1 : " . str_replace(";", " ", $l1) . "\\n";
    echo "Identité 2 : " . str_replace(";", " ", $l2);
}`,
      depart: "<?php\n// fileName est déjà défini\n\n",
      guidage: "Deux appels à `fgets` lisent les deux lignes l'une après l'autre ; `trim` enlève le `\\n`, `str_replace` change les `;`.",
      raisonnement: "Chaque `fgets` lit **la ligne suivante** : le 1er donne la 1re identité, le 2e la seconde. On retire le `\\n` avec `trim`, puis `str_replace(\";\", \" \", …)` remplace les séparateurs. Le cas `ERROR` passe avant toute ouverture.",
      etapes: [
        {plan: "Les deux lignes", tests: [0], poids: 2,
          indices: ["`$l1 = trim(fgets($f));` puis `$l2 = trim(fgets($f));`", "`str_replace(\";\", \" \", $l1)`"],
          corrige: "```php\n$f = fopen($fileName, \"r\");\n$l1 = trim(fgets($f));\n$l2 = trim(fgets($f));\nfclose($f);\necho \"Identité 1 : \" . str_replace(\";\", \" \", $l1) . \"\\n\";\necho \"Identité 2 : \" . str_replace(\";\", \" \", $l2);\n```"},
        {plan: "Fichier absent", tests: [1], poids: 1, indices: ["`file_exists($fileName)`"], corrige: "`if (!file_exists($fileName)) { echo \"ERROR\"; } else { … }`"},
      ]}),
    EXO({id: "php5-105", notion: "5.2", niveau: 1, titre: "Compter les lignes", duree: 5,
      enonce: "Le but : parcourir un fichier en comptant.\n\nSoit une entrée `fileName`. Afficher le nombre de lignes du fichier.\n\nSi le fichier n'existe pas, afficher `ERROR`.",
      vars: ["fileName"],
      tests: [t({fileName: "films.txt"}, "3", {fichiers: {"films.txt": FILMS}}), t({fileName: "vide.txt"}, "0", {fichiers: {"vide.txt": ""}, nom: "fichier vide"}),
              t({fileName: "absent.txt"}, "ERROR", {nom: "fichier absent"}), t({fileName: "a.txt"}, "@auto", {fichiers: {"a.txt": "1\n2\n3\n4\n5"}, cache: true})],
      exemple: `<?php
if (!file_exists($fileName)) {
    echo "ERROR";
} else {
    $nb = 0;
    $f = fopen($fileName, "r");
    while (fgets($f) !== false) {
        $nb++;
    }
    fclose($f);
    echo $nb;
}`,
      depart: "<?php\n// fileName est déjà défini\n\n",
      guidage: "La boucle `fgets` sans rien afficher, un compteur qui augmente à chaque tour.",
      raisonnement: "Chaque tour de la boucle `fgets` lit une ligne : il suffit d'ajouter 1 au compteur à chaque tour et de l'afficher à la fin. Un fichier vide ne fait aucun tour : 0.",
      etapes: [
        {plan: "Compter", tests: [0, 1], poids: 2, indices: ["`while (fgets($f) !== false) { $nb++; }`"], corrige: "Compteur à 0, `$nb++` à chaque ligne, `echo $nb;` après la boucle."},
        {plan: "Fichier absent", tests: [2], poids: 1, indices: ["`file_exists`"], corrige: "`if (!file_exists($fileName)) { echo \"ERROR\"; } else { … }`"},
      ]}),
    EXO({id: "php5-106", notion: "5.2", niveau: 2, titre: "Moyenne d'un fichier de notes", duree: 7,
      enonce: "Le but : lire des nombres dans un fichier et calculer.\n\nSoit une entrée `fileName`, un fichier qui contient une note par ligne. Afficher la moyenne des notes.\n\nSi le fichier est vide, afficher `EMPTY`. S'il n'existe pas, afficher `ERROR`.",
      vars: ["fileName"],
      tests: [t({fileName: "notes.txt"}, "12.5", {fichiers: {"notes.txt": "10\n15\n12.5\n12.5\n"}}), t({fileName: "notes.txt"}, "14", {fichiers: {"notes.txt": "14\n"}}),
              t({fileName: "vide.txt"}, "EMPTY", {fichiers: {"vide.txt": ""}, nom: "fichier vide"}), t({fileName: "absent.txt"}, "ERROR", {nom: "fichier absent"}),
              t({fileName: "n.txt"}, "@auto", {fichiers: {"n.txt": "8\n9\n16"}, cache: true})],
      exemple: `<?php
if (!file_exists($fileName)) {
    echo "ERROR";
} else {
    $somme = 0;
    $nb = 0;
    $f = fopen($fileName, "r");
    while (($ligne = fgets($f)) !== false) {
        $somme += (float) trim($ligne);
        $nb++;
    }
    fclose($f);
    if ($nb == 0) {
        echo "EMPTY";
    } else {
        echo $somme / $nb;
    }
}`,
      depart: "<?php\n// fileName est déjà défini\n\n",
      guidage: "Somme et compteur dans la boucle de lecture ; la division se fait après, seulement s'il y a au moins une note.",
      raisonnement: "Chaque ligne est un texte comme `\"12.5\\n\"` : `trim` enlève le retour à la ligne et `(float)` en fait un nombre. On additionne dans `$somme` et on compte dans `$nb`. Après la boucle, on ne divise que si `$nb` n'est pas nul (sinon division par zéro) : c'est le cas `EMPTY`.",
      etapes: [
        {plan: "Somme et nombre de notes", tests: [0, 1], poids: 3, indices: ["`$somme += (float) trim($ligne); $nb++;`", "`echo $somme / $nb;` après la boucle."],
          corrige: "```php\n$somme = 0;\n$nb = 0;\n$f = fopen($fileName, \"r\");\nwhile (($ligne = fgets($f)) !== false) {\n    $somme += (float) trim($ligne);\n    $nb++;\n}\nfclose($f);\necho $somme / $nb;\n```"},
        {plan: "Fichier vide", tests: [2], poids: 1, indices: ["Si `$nb == 0`, la division planterait."], corrige: "`if ($nb == 0) { echo \"EMPTY\"; } else { echo $somme / $nb; }`"},
        {plan: "Fichier absent", tests: [3], poids: 1, indices: ["`file_exists`"], corrige: "`if (!file_exists($fileName)) { echo \"ERROR\"; } else { … }`"},
      ]}),
  ],
};

export default {module: "php", chapitres: {"php-1-premiers-pas": ch1, "php-2-variables": ch2, "php-3-entrees-sorties": ch3, "php-5-fichiers": ch5}};

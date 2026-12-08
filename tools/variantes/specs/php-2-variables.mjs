/* Chapitre 2 : Variables, constantes, chaînes et opérateurs (Partie 1, slides 26-28). */
import {BLOC, but, rienRecu, fait, affiche, exemple, sortieAttendue, php, qcm, multi, saisie, trous, etape, ex, re, nb, code, exo, T} from "./php-outils.mjs";

export const chapitre = {
  id: "php-2-variables", module: "php", titre: "Variables, constantes et chaînes", ordre: 2,
  sources: ["Partie 1 - Découverte du PHP (slides 26 à 28)"],
  tldr: [
    "Une variable commence par `$` : `$age = 19;`. Pas de déclaration de type : la variable prend le type de sa valeur (int, float, string, bool, null). Les noms sont **sensibles à la casse**.",
    "Constante : `define(\"TVA\", 0.2);` ou `const TVA = 0.2;`, **sans** `$`, en majuscules, non modifiable.",
    "`\"…\"` remplace les variables (`\"Bonjour $nom\"`), `'…'` non. Concaténation : `.` (et `.=`), **jamais** `+`.",
    "`strlen` (longueur), `substr($s, début, longueur)` (indices à partir de 0, négatifs depuis la fin), `strcmp` (négatif / 0 / positif), `strtoupper`, `str_replace`.",
    "`/` donne un réel si la division ne tombe pas juste (`7 / 2` = 3.5) ; `intdiv` et `%` pour la division entière ; `**` puissance ; `++`, `+=`, `.=`.",
  ],
  notions: [
    {id: "2.1", titre: "Variables : le $ et les types dynamiques",
      corps: `Une variable PHP commence **toujours** par \`$\`, suivi d'un nom (lettres, chiffres, \`_\`, sans commencer par un chiffre). On la crée **en lui donnant une valeur** :

${php(`<?php
$age = 19;            // un entier (int)
$moyenne = 13.75;     // un réel (float)
$prenom = "Adam";     // une chaîne (string)
$admis = true;        // un booléen (bool)
$rien = null;         // pas de valeur (null)
echo $prenom;         // Adam`)}

### Les types de base
| Type | Exemple | Remarque |
|---|---|---|
| \`int\` | \`42\`, \`-7\` | entier |
| \`float\` | \`3.14\`, \`2.0\` | réel, **point** décimal |
| \`string\` | \`"Bonjour"\` | texte entre guillemets |
| \`bool\` | \`true\`, \`false\` | vrai / faux |
| \`null\` | \`null\` | « aucune valeur » |

Le type **suit la valeur** et peut changer : \`$x = 5;\` puis \`$x = "cinq";\` est permis. \`gettype($x)\` donne le type actuel (\`"integer"\`, \`"double"\` pour un float, \`"string"\`…).

> **Depuis le C** : pas de \`int x;\` ni de déclaration préalable. En contrepartie, une faute de frappe dans un nom (\`$prenon\`) crée… une variable inconnue : PHP affiche *Warning: Undefined variable*.

> **Piège** : les noms sont **sensibles à la casse** : \`$Age\` et \`$age\` sont deux variables différentes.

> **À retenir** : \`echo true;\` affiche \`1\`, \`echo false;\` et \`echo null;\` n'affichent **rien**.`,
      rec: "Une variable = une boîte avec une étiquette (son nom) qui contient une valeur. `=` range la valeur de droite dans la boîte de gauche.",
      alt: "Une variable PHP est une boîte sans forme imposée : tu peux y ranger un nombre, puis un texte. Le `$` est l'étiquette qui dit « attention, ceci est une boîte ».",
      pre: ["1.3"],
      ecrans: [
        {titre: "Créer une variable", texte: "```php\n<?php\n$ville = \"Paris\";\necho $ville;\n```\nLe `$` est obligatoire, à la création comme à chaque utilisation. Pas de type à écrire."},
        {titre: "Cinq types de base", texte: "```php\n<?php\n$n = 12;        // int\n$p = 1.5;       // float\n$s = \"oui\";     // string\n$b = false;     // bool\n$v = null;      // null\n```"},
        {titre: "Le type suit la valeur", texte: "```php\n<?php\n$x = 5;\necho gettype($x);   // integer\n$x = \"cinq\";\necho gettype($x);   // string\n```\nC'est ce qu'on appelle un typage **dynamique**."},
        {titre: "Majuscules et minuscules", texte: "`$Note` et `$note` sont deux variables différentes. Une faute de casse donne *Warning: Undefined variable* et une valeur vide."},
        {titre: "Afficher un booléen", texte: "```php\n<?php\necho true;    // 1\necho false;   // (rien)\n```\nPour voir clairement un booléen, on utilisera `var_dump` au chapitre 3."},
      ],
      check: {enonce: "Quelle ligne crée correctement une variable contenant 20 ?", choix: ["`$note = 20;`", "`int note = 20;`", "`note = 20;`", "`$note == 20;`"], verif: {attendu: [0]},
        explication: "Une variable PHP commence par `$` et reçoit sa valeur avec `=`.\n- `int note` : syntaxe du C.\n- `note = 20` : sans `$`, PHP croit à une constante et refuse l'affectation.\n- `==` compare, il ne range rien."}},

    {id: "2.2", titre: "Constantes : define et const",
      corps: `Une **constante** est une valeur qui ne change jamais pendant le script. Elle s'écrit **sans \`$\`**, par convention en **MAJUSCULES**.

${php(`<?php
define("TVA", 0.2);      // avec la fonction define
const NB_MAX = 30;       // avec le mot-clé const
echo NB_MAX;             // 30
echo 100 * TVA;          // 20`)}

- \`define("NOM", valeur)\` et \`const NOM = valeur;\` font la même chose pour un script simple.
- Une constante est **globale** : elle est visible partout, même dans les fonctions (chapitre 8).
- La réaffecter (\`TVA = 0.3;\`) est une erreur.

PHP fournit aussi des constantes toutes faites : \`PHP_VERSION\`, \`PHP_EOL\` (retour à la ligne), \`M_PI\`, \`PHP_INT_MAX\`.

> **Depuis le C** : c'est l'équivalent de \`#define TVA 0.2\`, mais vérifié par PHP (pas un simple remplacement de texte) et sans risque de parenthèses oubliées.

> **Piège** : \`echo "TVA";\` affiche le mot **TVA** (entre guillemets, c'est du texte). La constante s'écrit sans guillemets : \`echo TVA;\`.`,
      rec: "Une valeur « magique » qui revient partout (taux, maximum, nom du site) gagne à être nommée une fois pour toutes : si elle change, on ne la modifie qu'à un endroit.",
      alt: "Une variable est une boîte qu'on peut vider et remplir. Une constante est une plaque gravée : on la pose une fois, on la lit autant qu'on veut, on ne la réécrit pas.",
      pre: ["2.1"],
      ecrans: [
        {titre: "Nommer une valeur fixe", texte: "```php\n<?php\nconst NB_MAX = 30;\necho NB_MAX;\n```\nPas de `$`, majuscules par convention."},
        {titre: "Deux écritures", texte: "```php\n<?php\ndefine(\"TVA\", 0.2);\nconst TVA2 = 0.2;\n```\n`define` est une fonction (nom entre guillemets), `const` un mot-clé. Les deux donnent une constante."},
        {titre: "L'utiliser", texte: "```php\n<?php\ndefine(\"TVA\", 0.2);\n$ht = 50;\necho $ht * TVA;   // 10\n```"},
        {titre: "Le piège des guillemets", texte: "`echo \"TVA\";` écrit le texte TVA. `echo TVA;` écrit la **valeur** de la constante (0.2)."},
      ],
      check: {enonce: "Après `const MAX = 10;`, quelle ligne affiche 10 ?", choix: ["`echo MAX;`", "`echo $MAX;`", "`echo \"MAX\";`", "`echo const MAX;`"], verif: {attendu: [0]},
        explication: "Une constante s'utilise par son nom seul.\n- `$MAX` : c'est une variable (inexistante) → avertissement.\n- `\"MAX\"` : le texte MAX.\n- `const` ne sert qu'à la définition."}},

    {id: "2.3", titre: "Chaînes : guillemets doubles ou simples",
      corps: `Une chaîne s'écrit entre **guillemets doubles** \`"…"\` ou **simples** \`'…'\`. La différence est importante :

${php(`<?php
$nom = "Léa";
echo "Bonjour $nom<br />";   // Bonjour Léa   → la variable est remplacée
echo 'Bonjour $nom<br />';   // Bonjour $nom  → texte brut`)}

| | \`"…"\` doubles | \`'…'\` simples |
|---|---|---|
| Variables \`$x\` remplacées | **oui** | non |
| \`\\n\`, \`\\t\` interprétés | **oui** | non |
| Usage | textes avec des variables | texte fixe |

### Les accolades
Quand la variable est collée à d'autres lettres, entoure-la d'accolades :
${php(`<?php
$n = 3;
echo "{$n}e étage";    // 3e étage  (sans accolades, PHP chercherait $ne)`)}

### Échapper un caractère
Dans \`"…"\`, le **\`\\\`** annule le sens spécial du caractère suivant : \`\\"\` (guillemet), \`\\$\` (dollar), \`\\\\\` (antislash).
${php(`<?php
echo "Il a dit \\"salut\\"";   // Il a dit "salut"`)}

> **Depuis le C** : en C, \`'a'\` est un caractère et \`"a"\` une chaîne. En PHP, **les deux sont des chaînes** ; seule l'interprétation des variables change.`,
      rec: "Une chaîne = une suite de caractères. Les guillemets indiquent où elle commence et où elle finit, c'est pour ça qu'un guillemet à l'intérieur doit être échappé.",
      alt: "Les guillemets doubles sont « intelligents » : ils regardent le texte et remplacent chaque `$variable` par sa valeur. Les simples recopient le texte à la lettre, sans rien regarder.",
      pre: ["2.1"],
      ecrans: [
        {titre: "Doubles : remplacement", texte: "```php\n<?php\n$age = 19;\necho \"J'ai $age ans\";   // J'ai 19 ans\n```"},
        {titre: "Simples : texte brut", texte: "```php\n<?php\n$age = 19;\necho 'J\\'ai $age ans';   // J'ai $age ans\n```\nRien n'est remplacé. Pour mettre une apostrophe dans `'…'`, on écrit `\\'`."},
        {titre: "Les accolades", texte: "```php\n<?php\n$n = 2;\necho \"le {$n}e\";   // le 2e\n```\nSans accolades, PHP lirait `$ne`, une variable qui n'existe pas."},
        {titre: "Échapper", texte: "`\\\"` met un guillemet, `\\$` un dollar, `\\\\` un antislash. Exemple : `echo \"Prix : 5 \\$\";` affiche `Prix : 5 $`."},
      ],
      check: {enonce: "Avec `$x = 4;`, qu'affiche `echo 'x = $x';` ?", choix: ["`x = $x`", "`x = 4`", "`x = `", "une erreur"], verif: {attendu: [0]},
        explication: "Entre guillemets **simples**, les variables ne sont pas remplacées.\n- `x = 4` : ce serait avec des guillemets doubles.\n- `x = ` : la variable n'est pas « vidée », elle n'est simplement pas lue.\n- Pas d'erreur : c'est du texte valide."}},

    {id: "2.4", titre: "Concaténation : le point",
      corps: `Pour **coller** deux chaînes, PHP utilise le **point** \`.\` :

${php(`<?php
$prenom = "Adam";
$nom = "Martin";
echo $prenom . " " . $nom;           // Adam Martin
echo "Note : " . 15 . "/20<br />";   // les nombres sont convertis en texte`)}

\`.=\` ajoute à la fin d'une variable :
${php(`<?php
$liste = "PHP";
$liste .= ", C";
$liste .= ", SQL";
echo $liste;    // PHP, C, SQL`)}

### Le piège du +
\`+\` est **uniquement** l'addition :
- \`"5" + "3"\` donne \`8\` (PHP convertit les chaînes numériques) ;
- \`"Adam" + " Martin"\` provoque une erreur fatale (*Unsupported operand types*).

> **Depuis le C** : il n'y a ni \`strcat\` ni tableau de caractères à dimensionner : \`.\` crée une nouvelle chaîne de la bonne taille.

> **Piège** : \`echo "Total : " . 2 + 3;\` → en PHP 8, \`+\` passe **avant** \`.\` : PHP calcule \`2 + 3\` puis colle, ce qui affiche \`Total : 5\`. Mets des parenthèses pour être clair : \`"Total : " . (2 + 3)\`.`,
      rec: "Concaténer = mettre bout à bout. `\"a\" . \"b\"` donne `\"ab\"`, sans espace : il faut l'ajouter soi-même.",
      alt: "Le point est un ruban adhésif : il colle le morceau de gauche au morceau de droite. Le `+` est une calculatrice : il ne sait qu'additionner des nombres.",
      pre: ["2.3"],
      ecrans: [
        {titre: "Coller avec .", texte: "```php\n<?php\n$a = \"Bon\";\n$b = \"jour\";\necho $a . $b;   // Bonjour\n```"},
        {titre: "Ajouter des espaces", texte: "```php\n<?php\n$p = \"Léa\";\n$n = \"Roy\";\necho $p . \" \" . $n;   // Léa Roy\n```\nLe point n'ajoute rien entre les morceaux."},
        {titre: "Allonger avec .=", texte: "```php\n<?php\n$s = \"a\";\n$s .= \"b\";\n$s .= \"c\";\necho $s;   // abc\n```\n`$s .= \"b\"` veut dire `$s = $s . \"b\"`."},
        {titre: "Pas de + pour le texte", texte: "`\"Léa\" + \"Roy\"` → erreur fatale. Le `+` ne sert qu'aux nombres (`\"5\" + \"3\"` = 8)."},
      ],
      check: {enonce: "Quelle expression donne la chaîne `Bonjour Léa` avec `$p = \"Léa\";` ?", choix: ["`\"Bonjour \" . $p`", "`\"Bonjour \" + $p`", "`\"Bonjour\" . $p`", "`'Bonjour ' . '$p'`"], verif: {attendu: [0]},
        explication: "Le point colle « Bonjour␣ » et « Léa ».\n- `+` : addition, erreur sur du texte.\n- `\"Bonjour\" . $p` : manque l'espace → BonjourLéa.\n- `'$p'` entre simples : le texte $p, pas la valeur."}},

    {id: "2.5", titre: "Fonctions de chaînes : strlen, substr, strcmp…",
      corps: `PHP fournit de nombreuses fonctions de chaînes (liste complète sur php.net, rubrique *Strings*). Les plus utiles :

| Fonction | Rôle | Exemple → résultat |
|---|---|---|
| \`strlen($s)\` | nombre de caractères (octets) | \`strlen("PHP")\` → \`3\` |
| \`substr($s, $debut, $long)\` | sous-chaîne | \`substr("Bonjour", 0, 3)\` → \`"Bon"\` |
| \`strcmp($a, $b)\` | compare deux chaînes | négatif, \`0\` ou positif |
| \`strtoupper\` / \`strtolower\` | majuscules / minuscules | \`strtoupper("php")\` → \`"PHP"\` |
| \`str_replace($quoi, $par, $s)\` | remplace | \`str_replace("a", "o", "banana")\` → \`"bonono"\` |
| \`str_repeat($s, $n)\` | répète | \`str_repeat("-", 5)\` → \`"-----"\` |

### substr en détail
Les positions commencent à **0**. Sans longueur, on va jusqu'à la fin ; une position **négative** compte depuis la fin :
${php(`<?php
$m = "Bonjour";
echo substr($m, 3);      // jour
echo substr($m, -4, 2);  // jo`)}

### strcmp
\`strcmp($a, $b)\` renvoie **0** si les chaînes sont identiques, un nombre **négatif** si \`$a\` vient avant \`$b\` dans l'ordre alphabétique (code des caractères), **positif** sinon. On teste donc \`strcmp($a, $b) == 0\`, jamais \`== -1\`.

> **Piège** : \`strlen("été")\` vaut **5** : les lettres accentuées occupent 2 octets. Pour compter des lettres, utilise \`mb_strlen\` (et \`mb_strtoupper\` pour mettre des accents en majuscules).

> **Depuis le C** : mêmes noms que \`string.h\` (\`strlen\`, \`strcmp\`), mais pas de \`'\\0'\` à gérer ni de taille de tableau.`,
      rec: "Une fonction prend des valeurs entre parenthèses (les arguments) et renvoie un résultat qu'on peut afficher ou ranger dans une variable : `$n = strlen($mot);`.",
      alt: "Ces fonctions sont des outils de couture : `substr` découpe un morceau de tissu (où commencer, quelle longueur), `str_replace` remplace un motif par un autre, `strlen` mesure la longueur.",
      pre: ["2.3"],
      ecrans: [
        {titre: "Mesurer : strlen", texte: "```php\n<?php\necho strlen(\"ESILV\");   // 5\n```\nAttention aux accents : `strlen(\"é\")` vaut 2 (octets). `mb_strlen(\"é\")` vaut 1."},
        {titre: "Découper : substr", texte: "```php\n<?php\n$s = \"Bonjour\";\necho substr($s, 0, 3);   // Bon\n```\n0 = première lettre, 3 = nombre de lettres prises."},
        {titre: "Depuis la fin", texte: "```php\n<?php\necho substr(\"Bonjour\", -4);   // jour\n```\nUne position négative part de la fin : -1 est la dernière lettre."},
        {titre: "Comparer : strcmp", texte: "```php\n<?php\nif (strcmp(\"abc\", \"abc\") == 0) {\n    echo \"identiques\";\n}\n```\nLe signe du résultat donne l'ordre alphabétique ; 0 veut dire égalité."},
        {titre: "Transformer", texte: "```php\n<?php\necho strtoupper(\"php\");                 // PHP\necho str_replace(\" \", \"_\", \"mon fichier\");   // mon_fichier\n```"},
      ],
      check: {enonce: "Que renvoie `substr(\"ESILV\", 1, 3)` ?", choix: ["`\"SIL\"`", "`\"ESI\"`", "`\"SILV\"`", "`\"ILV\"`"], verif: {attendu: [0]},
        explication: "On part de la position 1 (le S, car E est en 0) et on prend 3 lettres : S, I, L.\n- `ESI` : départ en 0.\n- `SILV` : 4 lettres.\n- `ILV` : départ en 2."}},

    {id: "2.6", titre: "Opérateurs : calculs, incrément et conversions",
      corps: `### Les opérateurs arithmétiques
| Opérateur | Sens | Exemple |
|---|---|---|
| \`+ - *\` | addition, soustraction, produit | \`3 * 4\` → 12 |
| \`/\` | division | \`7 / 2\` → **3.5** ; \`10 / 2\` → 5 |
| \`%\` | reste de la division entière | \`7 % 2\` → 1 |
| \`intdiv(a, b)\` | quotient entier | \`intdiv(7, 2)\` → 3 |
| \`**\` | puissance | \`2 ** 10\` → 1024 |

> **Depuis le C** : \`7 / 2\` vaut **3.5** en PHP, pas 3 : la division ne tronque pas. Pour le quotient entier, utilise \`intdiv\`.

### Raccourcis
\`$x += 5;\` (= \`$x = $x + 5;\`), \`-=\`, \`*=\`, \`/=\`, \`.=\` (chaînes). \`$i++\` ajoute 1, \`$i--\` retire 1.
${php(`<?php
$i = 5;
echo $i++;   // affiche 5, puis $i vaut 6 (post-incrément)
echo ++$i;   // $i passe à 7, puis affiche 7 (pré-incrément)`)}

### Conversions
On force un type avec \`(int)\`, \`(float)\`, \`(string)\`, \`(bool)\` :
${php(`<?php
echo (int) 3.99;      // 3 (on coupe, on n'arrondit pas)
echo (int) "12abc";   // 12
echo round(3.456, 2); // 3.46 (arrondi)`)}

> **Piège** : \`0.1 + 0.2 == 0.3\` est **faux** (les réels sont stockés de façon approchée, comme en C). Compare des réels avec une tolérance, ou arrondis.`,
      rec: "Le reste `%` sert à tester la parité : `$n % 2 == 0` signifie « $n est pair ». Il sert aussi à « boucler » (heures sur 24, jours sur 7).",
      alt: "`/` est une vraie division de calculatrice (avec virgule). `intdiv` et `%` découpent comme à l'école primaire : 7 divisé par 2, ça fait 3, il reste 1.",
      pre: ["2.1"],
      ecrans: [
        {titre: "La division réelle", texte: "```php\n<?php\necho 7 / 2;    // 3.5\necho 10 / 2;   // 5\n```\nContrairement au C, `/` ne tronque jamais."},
        {titre: "Quotient et reste", texte: "```php\n<?php\necho intdiv(17, 5);   // 3\necho 17 % 5;          // 2\n```\n17 = 3 × 5 + 2."},
        {titre: "Raccourcis", texte: "```php\n<?php\n$score = 10;\n$score += 5;    // 15\n$score *= 2;    // 30\n$score++;       // 31\n```"},
        {titre: "++ avant ou après", texte: "`$i++` utilise la valeur **puis** ajoute 1 ; `++$i` ajoute 1 **puis** utilise la valeur. Seul, sur une ligne, `$i++;` et `++$i;` font la même chose."},
        {titre: "Convertir et arrondir", texte: "```php\n<?php\necho (int) 9.7;      // 9\necho round(9.7);     // 10\necho round(2.345, 1); // 2.3\n```"},
      ],
      check: {enonce: "Que vaut `17 % 5` ?", choix: ["2", "3", "3.4", "0"], verif: {attendu: [0]},
        explication: "17 = 3 × 5 + **2** : le reste vaut 2.\n- 3 : c'est le quotient (`intdiv(17, 5)`).\n- 3.4 : c'est `17 / 5`.\n- 0 : il faudrait que 5 divise 17."}},
  ],
  items: [
    qcm("php2-001", "2.1", "Lequel de ces noms de variable est **invalide** ?", ["`$2nombre`", "`$nombre2`", "`$_total`", "`$prixTTC`"],
      "Un nom ne peut pas commencer par un chiffre.\n- `$nombre2` : un chiffre à la fin, c'est permis.\n- `$_total` : le `_` est autorisé en tête.\n- `$prixTTC` : majuscules autorisées (et sensibles à la casse)."),
    qcm("php2-002", "2.1", "Qu'affiche ce code ?\n```php\n<?php\n$x = 5;\n$x = \"cinq\";\necho gettype($x);\n```", ["`string`", "`integer`", "une erreur : on ne peut pas changer de type", "`integerstring`"],
      "Le type suit la **dernière** valeur rangée : une chaîne.\n- `integer` : c'était le type avant la 2e affectation.\n- Pas d'erreur : le typage est dynamique.\n- `gettype` ne renvoie qu'un type."),
    saisie("php2-003", "2.1", "Qu'affiche `echo true;` ? (un caractère)", ["1"], "`true` converti en texte donne **1** ; `false` donne une chaîne vide.", {motif: "1"}),
    multi("php2-004", "2.1", "Coche les valeurs de type `float`.", ["`3.0`", "`-0.5`", "`3`", "`\"3.5\"`"], [0, 1],
      "Un float a un point décimal : `3.0` et `-0.5`.\n- `3` est un int.\n- `\"3.5\"` est une chaîne (entre guillemets)."),
    saisie("php2-005", "2.1", "Avec `$Age = 20; $age = 18;`, qu'affiche `echo $Age;` ?", ["20"], "Les noms sont sensibles à la casse : `$Age` et `$age` sont deux variables. `$Age` vaut **20**.", {num: 20}),
    qcm("php2-006", "2.2", "Quelle ligne définit correctement une constante `TAUX` valant 0.05 ?", ["`define(\"TAUX\", 0.05);`", "`$TAUX = 0.05;`", "`define(TAUX = 0.05);`", "`const $TAUX = 0.05;`"],
      "`define(\"NOM\", valeur)` : le nom est une chaîne.\n- `$TAUX` : c'est une variable, modifiable.\n- `define(TAUX = 0.05)` : syntaxe inventée.\n- `const $TAUX` : pas de `$` pour une constante."),
    saisie("php2-007", "2.2", "Avec `const NB = [[N]];`, qu'affiche `echo NB * 2;` ?", ["[[R]]"], "La constante vaut [[N]] : [[N]] × 2 = **[[R]]**.", {num: "[[R]]"}),
    qcm("php2-008", "2.2", "Avec `define(\"SITE\", \"BIC2\");`, qu'affiche `echo \"SITE\";` ?", ["`SITE`", "`BIC2`", "une erreur", "rien"],
      "Entre guillemets, `SITE` est un simple texte. Pour la valeur : `echo SITE;`.\n- `BIC2` : il faudrait écrire la constante sans guillemets.\n- Pas d'erreur, pas de vide : c'est une chaîne ordinaire."),
    saisie("php2-009", "2.3", "Avec `$n = \"[[P]]\";`, qu'affiche `echo \"Salut $n !\";` ?", ["Salut [[P]] !"], "Entre guillemets doubles, `$n` est remplacé : **Salut [[P]] !**", {motif: "Salut\\s+[[P]]\\s*!", exemple: "Salut [[P]] !"}),
    saisie("php2-010", "2.3", "Avec `$n = \"[[P]]\";`, qu'affiche `echo 'Salut $n !';` ?", ["Salut $n !"], "Entre guillemets **simples**, rien n'est remplacé : **Salut $n !**", {motif: "Salut\\s+\\$n\\s*!", exemple: "Salut $n !"}),
    qcm("php2-011", "2.3", "Avec `$t = 2;`, quelle écriture affiche `2e place` ?", ["`echo \"{$t}e place\";`", "`echo \"$te place\";`", "`echo '{$t}e place';`", "`echo \"$t\"e place;`"],
      "Les accolades séparent le nom de la variable du `e` qui suit.\n- `$te` : PHP cherche une variable `$te` (inexistante).\n- `'…'` simples : pas de remplacement.\n- `\"$t\"e place` : `e place` hors des guillemets → erreur de syntaxe."),
    trous("php2-012", "2.3", "<?php\n$prix = 12;\necho [_]Le prix est de $prix euros[_];", ["\"", "'", "."], ["\"", "\""],
      "Pour que `$prix` soit remplacé, la chaîne doit être entre guillemets **doubles**."),
    saisie("php2-013", "2.4", "Avec `$a = \"[[A]]\"; $b = \"[[B]]\";`, qu'affiche `echo $a . \"-\" . $b;` ?", ["[[A]]-[[B]]"], "Le point colle les morceaux sans rien ajouter : **[[A]]-[[B]]**.", {motif: "[[A]]-[[B]]", exemple: "[[A]]-[[B]]", flags: ""}),
    qcm("php2-014", "2.4", "Qu'affiche ce code ?\n```php\n<?php\n$s = \"A\";\n$s .= \"B\";\n$s .= \"C\";\necho $s;\n```", ["`ABC`", "`C`", "`A B C`", "une erreur"],
      "`.=` ajoute à la fin : A, puis AB, puis **ABC**.\n- `C` : ce serait avec `=` au lieu de `.=`.\n- Pas d'espace ajouté.\n- Aucune erreur."),
    qcm("php2-015", "2.4", "Que donne `\"Léa\" + \"Roy\"` en PHP 8 ?", ["Une erreur fatale (types non supportés)", "`LéaRoy`", "`Léa Roy`", "`0`"],
      "`+` n'additionne que des nombres ; avec deux textes non numériques, PHP 8 lève une erreur (*Unsupported operand types*).\n- `LéaRoy` : c'est le résultat du point `.`.\n- `0` : c'était le comportement de vieux PHP, plus en PHP 8."),
    saisie("php2-016", "2.4", "Qu'affiche `echo \"5\" + \"3\";` ?", ["8"], "Les deux chaînes sont **numériques** : PHP les convertit et additionne → **8** (pour coller, il faudrait le point : `\"53\"`).", {num: 8}),
    saisie("php2-017", "2.5", "Que renvoie `strlen(\"[[MOT]]\")` ?", ["[[L]]"], "Le mot [[MOT]] compte **[[L]]** caractères (sans accent, 1 caractère = 1 octet).", {num: "[[L]]"}),
    saisie("php2-018", "2.5", "Que renvoie `substr(\"[[MOT]]\", 0, 3)` ? (sans guillemets)", ["[[D3]]"], "On part de la position 0 et on prend 3 lettres : **[[D3]]**.", {motif: "[[D3]]", exemple: "[[D3]]", flags: ""}),
    saisie("php2-019", "2.5", "Que renvoie `substr(\"[[MOT]]\", -2)` ? (sans guillemets)", ["[[F2]]"], "-2 : on part de l'avant-dernière lettre jusqu'à la fin → **[[F2]]**.", {motif: "[[F2]]", exemple: "[[F2]]", flags: ""}),
    qcm("php2-020", "2.5", "Comment tester que `$a` et `$b` contiennent exactement le même texte avec `strcmp` ?", ["`strcmp($a, $b) == 0`", "`strcmp($a, $b) == 1`", "`strcmp($a, $b)`", "`strcmp($a, $b) == true`"],
      "`strcmp` renvoie **0** pour deux chaînes identiques.\n- `== 1` : c'est un cas « $a après $b », et pas forcément 1 exactement.\n- `strcmp($a, $b)` seul est vrai quand ils sont **différents** (non nul).\n- `== true` : même problème."),
    saisie("php2-021", "2.5", "Que vaut `strlen(\"été\")` ? (attention aux accents)", ["5"], "`é` occupe 2 octets en UTF-8 : 2 + 1 + 2 = **5**. `mb_strlen(\"été\")` vaudrait 3.", {num: 5}),
    trous("php2-022", "2.5", "<?php\n$mot = \"programmation\";\necho [_]($mot);   // PROGRAMMATION\necho [_]($mot, 0, 3);   // pro", ["strtoupper", "substr", "strlen", "strcmp"], ["strtoupper", "substr"],
      "`strtoupper` met en majuscules ; `substr($s, 0, 3)` garde les 3 premières lettres."),
    saisie("php2-023", "2.6", "Que vaut `[[A]] / [[B]]` en PHP ?", ["[[Q]]"], "En PHP, `/` est une division réelle : [[A]] / [[B]] = **[[Q]]** (pas de troncature comme en C).", {num: "[[Q]]", tol: 0.001}),
    saisie("php2-024", "2.6", "Que vaut `[[A]] % [[B]]` ?", ["[[R]]"], "[[A]] = [[QI]] × [[B]] + **[[R]]** : le reste est [[R]].", {num: "[[R]]"}),
    qcm("php2-025", "2.6", "Qu'affiche ce code ?\n```php\n<?php\n$i = 5;\necho $i++;\necho $i;\n```", ["`56`", "`66`", "`55`", "`65`"],
      "`$i++` affiche d'abord 5 **puis** ajoute 1 ; le 2e echo affiche 6 → **56**.\n- `66` : ce serait avec `++$i`.\n- `55` : l'incrément a bien eu lieu.\n- `65` : l'ordre est inversé."),
    saisie("php2-026", "2.6", "Que vaut `(int) [[X]]` ?", ["[[T]]"], "`(int)` **coupe** la partie décimale, sans arrondir : **[[T]]**.", {num: "[[T]]"}),
    qcm("php2-027", "2.6", "Que donne `var_dump(0.1 + 0.2 == 0.3);` ?", ["`bool(false)`", "`bool(true)`", "`float(0.3)`", "une erreur"],
      "Les réels sont stockés de façon approchée : 0.1 + 0.2 vaut 0.30000000000000004, différent de 0.3.\n- `true` : c'est ce qu'on attendrait en maths, pas en machine.\n- `var_dump` d'une comparaison donne un booléen."),

    exo("php2-101", "2.4", "Carte de visite", {origine: "cours",
      enonce: BLOC(but("assembler un texte à partir de plusieurs variables, avec le point."), rienRecu,
        fait("range un prénom, un nom et une promo dans trois variables : `$prenom = \"[[P]]\"`, `$nom = \"[[N]]\"`, `$promo = \"[[PR]]\"` ;", "construit **une seule** chaîne `$carte` avec le point ;", "affiche `$carte`."),
        affiche("`[[P]] [[N]] - [[PR]]`."), sortieAttendue("[[P]] [[N]] - [[PR]]")),
      guidage: "**Plan** : 1. trois variables → 2. une chaîne assemblée avec `.` (n'oublie pas les espaces et le tiret) → 3. `echo`.",
      etapes: [
        etape("Écris l'affectation qui range le prénom `[[P]]` dans `$prenom`.", "Affectation du prénom ?", re(`\\$prenom\\s*=\\s*(["'])[[P]]\\1\\s*;?`, `$prenom = "[[P]]";`, ""), "`$prenom = \"[[P]]\";`", {indices: ["Le `$`, le nom, `=`, puis le texte entre guillemets."]}),
        etape("Il faut coller : le prénom, une espace, le nom, ` - `, la promo. Écris l'expression qui forme `$carte` (sans le `$carte =`).", "Expression de `$carte` ?",
          re(`\\$prenom\\s*\\.\\s*(["']) \\1\\s*\\.\\s*\\$nom\\s*\\.\\s*(["']) - \\2\\s*\\.\\s*\\$promo`, `$prenom . " " . $nom . " - " . $promo`, ""),
          "`$prenom . \" \" . $nom . \" - \" . $promo` : cinq morceaux, quatre points.", {indices: ["Les espaces sont des chaînes à part entière : `\" \"`.", "`$prenom . \" \" . $nom . \" - \" . $promo`"], duree: 0.8}),
        code("Écris le script :\n1. les trois variables ;\n2. `$carte = …` avec le point ;\n3. `echo $carte;`.", "Écris le script complet.",
          `<?php\n$prenom = "[[P]]";\n$nom = "[[N]]";\n$promo = "[[PR]]";\n$carte = $prenom . " " . $nom . " - " . $promo;\necho $carte;`, [T()],
          {exige: [{motif: "\\$carte\\s*=", msg: "Range le texte assemblé dans la variable $carte."}, {motif: "\\$prenom\\s*\\.", msg: "Assemble avec le point à partir des variables."}],
            indices: ["Une ligne par variable, puis la ligne de `$carte`.", "`$carte = $prenom . \" \" . $nom . \" - \" . $promo;`"], duree: 3}),
      ]}),
    exo("php2-102", "2.6", "Ticket de caisse", {origine: "cours",
      enonce: BLOC(but("calculer un total avec une constante et afficher le détail."), rienRecu,
        fait("définit une constante `TVA` valant `0.2` ;", "range un prix hors taxe `$ht = [[HT]]` et une quantité `$qte = [[Q]]` ;", "calcule `$total_ht = $ht * $qte`, puis `$total_ttc = $total_ht * (1 + TVA)`."),
        affiche("deux lignes : `HT : …` puis `TTC : …` (valeurs brutes, sans arrondi)."), sortieAttendue("HT : [[THT]]\nTTC : [[TTC]]")),
      guidage: "**Plan** : 1. la constante → 2. les deux variables → 3. deux calculs → 4. deux `echo` avec `<br />`.",
      etapes: [
        etape("Écris la définition de la constante `TVA` (avec `define` ou `const`).", "Définition de TVA ?", re(`(define\\s*\\(\\s*(["'])TVA\\2\\s*,\\s*0?\\.2\\s*\\)|const\\s+TVA\\s*=\\s*0?\\.2)\\s*;?`, `define("TVA", 0.2);`, ""), "`define(\"TVA\", 0.2);` ou `const TVA = 0.2;`", {indices: ["Pas de `$` devant une constante."]}),
        etape("Avec `$ht = [[HT]]` et `$qte = [[Q]]`, que vaut `$total_ht` ?", "Total HT = ?", nb("[[THT]]"), "[[HT]] × [[Q]] = **[[THT]]**.", {indices: ["Multiplie."]}),
        etape("Et `$total_ttc = $total_ht * (1 + TVA)` ?", "Total TTC = ?", nb("[[TTC]]", 0.001), "[[THT]] × 1.2 = **[[TTC]]**.", {indices: ["Multiplie par 1.2."]}),
        code("Écris le script :\n1. `define(\"TVA\", 0.2);` ;\n2. `$ht` et `$qte` ;\n3. `$total_ht` puis `$total_ttc` ;\n4. `echo \"HT : \" . $total_ht . \"<br />\";` puis la ligne TTC.", "Écris le script complet.",
          `<?php\ndefine("TVA", 0.2);\n$ht = [[HT]];\n$qte = [[Q]];\n$total_ht = $ht * $qte;\n$total_ttc = $total_ht * (1 + TVA);\necho "HT : " . $total_ht . "<br />";\necho "TTC : " . $total_ttc;`, [T()],
          {exige: [{motif: "(define\\s*\\(\\s*\"TVA\"|const\\s+TVA)", msg: "Définis la constante TVA.", brut: true}, {motif: "\\(\\s*1\\s*\\+\\s*TVA\\s*\\)", msg: "Calcule le TTC avec (1 + TVA)."}],
            indices: ["Deux `echo`, chacun avec son `<br />` (au moins le premier).", "`echo \"TTC : \" . $total_ttc;`"], duree: 4}),
      ]}),
    exo("php2-103", "2.5", "Initiales et pseudo", {origine: "cours",
      enonce: BLOC(but("fabriquer un pseudo à partir d'un prénom et d'un nom avec les fonctions de chaînes."), rienRecu,
        fait("range `$prenom = \"[[P]]\"` et `$nom = \"[[N]]\"` ;", "prend les 3 premières lettres du nom, en minuscules ;", "colle la 1re lettre du prénom (en minuscule), un point, puis ces 3 lettres ;", "calcule la longueur du pseudo."),
        affiche("`Pseudo : …` puis, à la ligne, `Longueur : …`."), sortieAttendue("Pseudo : [[PS]]\nLongueur : [[LP]]")),
      guidage: "**Plan** : `substr` pour découper, `strtolower` pour les minuscules, `.` pour coller, `strlen` pour la longueur.",
      etapes: [
        etape("Quelle expression donne la 1re lettre de `$prenom` ? (utilise `substr`)", "1re lettre ?", re(`substr\\s*\\(\\s*\\$prenom\\s*,\\s*0\\s*,\\s*1\\s*\\)`, "substr($prenom, 0, 1)", ""), "`substr($prenom, 0, 1)` : à partir de la position 0, 1 lettre.", {indices: ["Position de départ 0, longueur 1."]}),
        etape("Que donne `strtolower(substr(\"[[N]]\", 0, 3))` ? (sans guillemets)", "Résultat ?", re("[[N3]]", "[[N3]]", ""), "Les 3 premières lettres en minuscules : **[[N3]]**.", {indices: ["Prends les 3 premières lettres, puis passe-les en minuscules."]}),
        code("Écris le script :\n1. `$prenom` et `$nom` ;\n2. `$pseudo = strtolower(substr($prenom, 0, 1)) . \".\" . strtolower(substr($nom, 0, 3));` ;\n3. affiche `Pseudo : …<br />` puis `Longueur : ` suivi de `strlen($pseudo)`.", "Écris le script complet.",
          `<?php\n$prenom = "[[P]]";\n$nom = "[[N]]";\n$pseudo = strtolower(substr($prenom, 0, 1)) . "." . strtolower(substr($nom, 0, 3));\necho "Pseudo : " . $pseudo . "<br />";\necho "Longueur : " . strlen($pseudo);`, [T()],
          {exige: [{motif: "substr\\s*\\(", msg: "Découpe avec substr."}, {motif: "strlen\\s*\\(", msg: "Calcule la longueur avec strlen."}],
            indices: ["Construis d'abord `$pseudo`, puis les deux `echo`.", "La longueur vaut toujours 5 : 1 lettre + le point + 3 lettres."], duree: 4}),
      ]}),
  ],
};

const PRENOMS = ["Adam", "Lea", "Ines", "Hugo", "Sami", "Jade", "Noah", "Lina", "Yanis", "Chloe"];
const NOMS = ["Martin", "Bernard", "Durand", "Petit", "Robert", "Richard", "Moreau", "Simon", "Laurent", "Michel"];
const MOTS = ["serveur", "variable", "fonction", "tableau", "boucle", "requete", "session", "classe", "objet", "fichier"];
export default {
  banque: "php/php-2-variables.json", n: 6,
  items: {
    "php2-007": {tirer: R => ({N: R.entre(3, 40)}), deriver: v => ({R: v.N * 2})},
    "php2-009": {tirer: R => ({P: R.un(PRENOMS)})},
    "php2-010": {tirer: R => ({P: R.un(PRENOMS)})},
    "php2-013": {tirer: R => { const [A, B] = R.melange(MOTS); return {A, B}; }},
    "php2-017": {tirer: R => ({MOT: R.un(MOTS)}), deriver: v => ({L: v.MOT.length})},
    "php2-018": {tirer: R => ({MOT: R.un(MOTS)}), deriver: v => ({D3: v.MOT.slice(0, 3)})},
    "php2-019": {tirer: R => ({MOT: R.un(MOTS)}), deriver: v => ({F2: v.MOT.slice(-2)})},
    "php2-023": {tirer: R => { const B = R.un([2, 4, 5, 8]); let A; do A = R.entre(5, 60); while(A % B === 0); return {A, B}; }, deriver: v => ({Q: +(v.A / v.B).toFixed(4)})},
    "php2-024": {tirer: R => ({A: R.entre(10, 60), B: R.entre(3, 9)}), deriver: v => ({R: v.A % v.B, QI: Math.floor(v.A / v.B)})},
    "php2-026": {tirer: R => ({X: `${R.entre(1, 30)}.${R.entre(1, 9)}${R.entre(0, 9)}`}), deriver: v => ({T: Math.trunc(+v.X)})},
    "php2-101": {tirer: R => ({P: R.un(PRENOMS), N: R.un(NOMS), PR: R.un(["BIC1", "BIC2", "BIC3", "A3", "A4"])})},
    "php2-102": {tirer: R => ({HT: R.un([5, 10, 12, 15, 20, 25, 40]), Q: R.entre(2, 6)}), deriver: v => ({THT: v.HT * v.Q, TTC: +(v.HT * v.Q * 1.2).toFixed(4)})},
    "php2-103": {tirer: R => ({P: R.un(PRENOMS), N: R.un(NOMS)}), deriver: v => ({N3: v.N.slice(0, 3).toLowerCase(), PS: v.P[0].toLowerCase() + "." + v.N.slice(0, 3).toLowerCase(), LP: 5})},
  },
};

/* Chapitre 3 : Entrées et sorties (Partie 1, slide 29 ; superglobales slide 26). */
import {BLOC, but, recoit, rienRecu, fait, affiche, exemple, sortieAttendue, php, qcm, multi, saisie, trous, etape, ex, re, nb, code, exo, T} from "./php-outils.mjs";

export const chapitre = {
  id: "php-3-entrees-sorties", module: "php", titre: "Entrées et sorties", ordre: 3,
  sources: ["Partie 1 - Découverte du PHP (slides 26 et 29)"],
  tldr: [
    "Sortie : `echo` (plusieurs valeurs, rien à renvoyer) ou `print` (une valeur, renvoie 1). `printf` pour un format (`%d`, `%s`, `%.2f`).",
    "Débogage : `var_dump($x)` montre **type + valeur** (`int(12)`, `string(2) \"12\"`), `print_r($t)` montre un tableau lisible ; entoure-les de `<pre>`.",
    "Pas de clavier côté serveur : les données arrivent dans les **superglobales** `$_GET` (paramètres de l'adresse `?nom=Léa&age=19`) et `$_POST` (formulaire `method=\"post\"`).",
    "Tout ce qui arrive est une **chaîne** : `(int) $_GET['age']`. Valeur absente : `$_GET['x'] ?? \"défaut\"` ou `isset(...)`. Avant d'afficher un texte reçu : `htmlspecialchars`.",
  ],
  notions: [
    {id: "3.1", titre: "Afficher : echo, print et printf",
      corps: `On a vu \`echo\`. PHP a deux autres façons d'écrire dans la page :

| | \`echo\` | \`print\` | \`printf\` |
|---|---|---|---|
| Valeurs | une ou **plusieurs** (\`echo $a, $b;\`) | **une seule** | un format + des valeurs |
| Renvoie | rien | \`1\` | le nombre de caractères |
| Usage | le plus courant | rare | mise en forme précise |

### printf : écrire avec un format
Comme en C, les **spécificateurs** sont remplacés dans l'ordre :
${php(`<?php
$nom = "Léa";
$moy = 13.456;
printf("%s a %.2f de moyenne<br />", $nom, $moy);   // Léa a 13.46 de moyenne`)}
\`%s\` chaîne, \`%d\` entier, \`%.2f\` réel avec 2 décimales. \`sprintf\` fait pareil mais **renvoie** la chaîne au lieu de l'afficher.

\`number_format($x, 2)\` arrondit et formate un nombre (\`3.14159\` → \`3.14\`).

> **Depuis le C** : \`printf\` marche presque comme en C. Mais en PHP on s'en sert peu : \`echo\` avec \`.\` ou des guillemets doubles suffit la plupart du temps.`,
      rec: "`echo` (chapitre 1) écrit du texte dans la page ; le point `.` colle des morceaux (chapitre 2).",
      alt: "`echo` est le stylo de tous les jours, `print` un stylo qui en plus te dit « 1, c'est fait », `printf` un pochoir : tu prépares la forme (`%s a %d ans`), PHP remplit les trous.",
      pre: ["1.3", "2.4"],
      ecrans: [
        {titre: "echo, plusieurs valeurs", texte: "```php\n<?php\necho \"a\", \"b\", 3;   // ab3\n```"},
        {titre: "print, une seule", texte: "```php\n<?php\nprint \"Bonjour\";\n```\n`print` n'accepte qu'une valeur et renvoie 1. On l'utilise rarement."},
        {titre: "printf, un format", texte: "```php\n<?php\nprintf(\"%d + %d = %d\", 2, 3, 5);   // 2 + 3 = 5\n```\nChaque `%…` est remplacé, dans l'ordre, par une valeur."},
        {titre: "Arrondir pour l'affichage", texte: "```php\n<?php\nprintf(\"%.2f\", 2 / 3);        // 0.67\necho number_format(2 / 3, 2);   // 0.67\n```"},
      ],
      check: {enonce: "Qu'affiche `printf(\"%s : %d\", \"Note\", 15);` ?", choix: ["`Note : 15`", "`%s : %d`", "`Note : %d`", "`Note15`"], verif: {attendu: [0]},
        explication: "`%s` reçoit « Note », `%d` reçoit 15.\n- Le format brut n'est jamais affiché tel quel.\n- Les deux spécificateurs sont remplacés.\n- Le texte « : » du format est conservé."}},

    {id: "3.2", titre: "Déboguer : var_dump et print_r",
      corps: `Quand un résultat surprend, il faut **voir** ce que contient une variable, type compris.

### var_dump : type et valeur
${php(`<?php
var_dump("12");   // string(2) "12"   → une chaîne de 2 caractères
var_dump(12);     // int(12)
var_dump(1.5);    // float(1.5)
var_dump(true);   // bool(true)
var_dump(null);   // NULL`)}
C'est l'outil n° 1 : \`echo\` afficherait \`12\` dans les deux premiers cas, sans dire que l'un est une chaîne.

### print_r : un tableau lisible
${php(`<?php
$notes = [12, 15, 9];
echo "<pre>";
print_r($notes);
echo "</pre>";`)}
Affiche \`Array ( [0] => 12 [1] => 15 [2] => 9 )\`, un élément par ligne. La balise \`<pre>\` garde les retours à la ligne et l'alignement **dans la page** (sinon tout s'affiche sur une ligne).

> **Astuce** : pour un tableau, \`print_r\` est plus lisible ; pour savoir **pourquoi** une comparaison échoue, \`var_dump\` donne les types.

> **Depuis le C** : plus besoin de \`printf("%d", …)\` de débogage en devinant le type : \`var_dump\` le dit pour toi.`,
      rec: "Un tableau est une liste de valeurs numérotées à partir de 0 (on le détaille au chapitre 6). Ici, on se contente de l'afficher.",
      alt: "`echo` te montre l'étiquette d'un colis ; `var_dump` ouvre le colis et te dit ce qu'il y a dedans, de quel type, et combien ça mesure.",
      pre: ["2.1", "3.1"],
      ecrans: [
        {titre: "Même affichage, types différents", texte: "```php\n<?php\necho \"12\";   // 12\necho 12;     // 12\n```\nImpossible de savoir lequel est une chaîne. D'où `var_dump`."},
        {titre: "var_dump", texte: "```php\n<?php\nvar_dump(\"12\");   // string(2) \"12\"\nvar_dump(12);     // int(12)\n```\nType, puis valeur. Pour une chaîne, le nombre entre parenthèses est sa longueur."},
        {titre: "Booléens enfin visibles", texte: "```php\n<?php\nvar_dump(5 > 3);   // bool(true)\n```\nAlors que `echo false` n'affiche rien."},
        {titre: "print_r et <pre>", texte: "```php\n<?php\necho \"<pre>\";\nprint_r([\"a\", \"b\"]);\necho \"</pre>\";\n```\n`<pre>` garde la mise en forme : un élément par ligne."},
      ],
      check: {enonce: "Qu'affiche `var_dump(\"7\");` ?", choix: ["`string(1) \"7\"`", "`int(7)`", "`7`", "`string(7)`"], verif: {attendu: [0]},
        explication: "`\"7\"` est une chaîne d'un caractère.\n- `int(7)` : ce serait sans les guillemets.\n- `7` seul : c'est ce qu'afficherait `echo`.\n- `string(7)` : le nombre est la longueur (1), pas la valeur."}},

    {id: "3.3", titre: "Recevoir des données : $_GET et $_POST",
      corps: `Côté serveur, **il n'y a pas de clavier** : un script PHP ne peut pas « attendre que l'utilisateur tape ». Les données arrivent **avec la requête**, et PHP les range dans des variables spéciales, les **superglobales**.

### $_GET : les paramètres de l'adresse
Dans \`http://localhost:8000/index.php?nom=Léa&age=19\`, la partie après \`?\` contient des paires \`clé=valeur\` séparées par \`&\`. PHP les range dans le tableau \`$_GET\` :
${php(`<?php
echo $_GET['nom'];   // Léa
echo $_GET['age'];   // 19`)}

### $_POST : les champs d'un formulaire
Un formulaire HTML \`<form method="post">\` envoie ses champs **dans le corps** de la requête (invisibles dans l'adresse) :
\`\`\`html
<form method="post" action="index.php">
  <input name="login"> <input name="mdp" type="password">
  <button>Envoyer</button>
</form>
\`\`\`
Le script reçoit \`$_POST['login']\` et \`$_POST['mdp']\` : la clé est l'attribut \`name\` du champ.

### Les autres superglobales
\`$_SERVER\` (infos sur la requête : méthode, adresse…), \`$_SESSION\` (données gardées d'une page à l'autre pour un même visiteur, après \`session_start()\`), \`$_COOKIE\`, \`$_FILES\` (fichiers envoyés). Elles sont accessibles **partout** dans le script.

> **Depuis le C** : \`scanf\` n'existe pas côté serveur. Dans l'éditeur du site, le panneau **Données reçues** joue le rôle de l'adresse ou du formulaire.

> **À retenir** : GET pour lire ou chercher (l'adresse peut être partagée), POST pour envoyer (formulaire de connexion, mot de passe : jamais dans l'adresse).`,
      rec: "Un tableau associatif range des valeurs sous des noms (clés) : `$_GET['nom']` lit la valeur rangée sous la clé `nom`. On approfondit au chapitre 7.",
      alt: "Imagine une commande au restaurant : GET, c'est la commande écrite sur la vitre de la porte (tout le monde la voit dans l'adresse) ; POST, c'est le papier glissé au serveur (dans l'enveloppe de la requête).",
      pre: ["1.1", "2.1"],
      ecrans: [
        {titre: "Pas de clavier", texte: "Le script PHP s'exécute sur le serveur, loin de l'utilisateur. Il ne peut pas lui poser de question : les données doivent **arriver avec la requête**."},
        {titre: "L'adresse porte des données", texte: "`index.php?ville=Lyon&jours=3`\n\nAprès `?` : des paires `clé=valeur`, séparées par `&`. PHP les range dans `$_GET`."},
        {titre: "Lire $_GET", texte: "```php\n<?php\necho \"Météo de \" . $_GET['ville'];\n```\nAvec l'adresse ci-dessus : `Météo de Lyon`."},
        {titre: "Un formulaire en POST", texte: "`<form method=\"post\">` envoie ses champs dans le corps de la requête. Chaque `<input name=\"…\">` devient une clé de `$_POST`."},
        {titre: "Dans l'éditeur du site", texte: "Le panneau **Données reçues** remplace l'adresse et le formulaire : écris `ville=Lyon` dans `$_GET`, ton script le lit comme sur un vrai serveur."},
      ],
      check: {enonce: "Avec l'adresse `index.php?prenom=Ali&age=20`, que vaut `$_GET['age']` ?", choix: ["`\"20\"`", "`\"Ali\"`", "`age=20`", "rien : il faut `$_POST`"], verif: {attendu: [0]},
        explication: "La clé `age` porte la valeur 20 (sous forme de chaîne).\n- `Ali` : c'est la clé `prenom`.\n- `age=20` : la clé et la valeur sont séparées par PHP.\n- `$_POST` : ici les données sont dans l'adresse, donc dans `$_GET`."}},

    {id: "3.4", titre: "Lire prudemment : chaînes, valeurs absentes et sécurité",
      corps: `### 1. Tout arrive en chaîne
Même \`?age=19\` donne \`"19"\`, une **chaîne**. Pour calculer proprement, convertis :
${php(`<?php
$age = (int) $_GET['age'];      // 19 (entier)
$prix = (float) $_POST['prix'];  // réel`)}

### 2. Une donnée peut manquer
Si l'adresse ne contient pas \`nom\`, lire \`$_GET['nom']\` provoque *Warning: Undefined array key*. Deux parades :
${php(`<?php
$nom = $_GET['nom'] ?? "inconnu";    // valeur par défaut si absente
if (isset($_GET['nom'])) { /* … */ } // tester d'abord (chapitre 4)`)}
L'opérateur \`??\` renvoie la valeur de gauche si elle **existe et n'est pas null**, sinon celle de droite.

### 3. Ne jamais afficher brut ce qu'on reçoit
Un visiteur peut envoyer \`<script>…</script>\` comme « prénom » : l'afficher tel quel l'exécuterait dans la page des autres visiteurs (faille **XSS**). Avant d'afficher, échappe :
${php(`<?php
echo "Bonjour " . htmlspecialchars($_GET['nom'] ?? "");`)}
\`htmlspecialchars\` transforme \`<\` en \`&lt;\`, \`>\` en \`&gt;\`, \`&\` en \`&amp;\`… : le navigateur les affiche au lieu de les interpréter.

> **Piège** : \`$_GET['age'] + 1\` marche (PHP convertit \`"19"\`), mais \`$_GET['age'] == "19.0"\` ou des comparaisons de chaînes réservent des surprises. Convertis dès la lecture.`,
      rec: "Le cast `(int)` force un type (chapitre 2). `??` est un raccourci de « si la valeur existe, prends-la, sinon prends celle-ci ».",
      alt: "Ce qui arrive d'un visiteur est un colis non vérifié : il peut manquer (→ `??`), être mal étiqueté (→ `(int)`), ou piégé (→ `htmlspecialchars` avant de l'ouvrir en public).",
      pre: ["2.6", "3.3"],
      ecrans: [
        {titre: "Des chaînes", texte: "```php\n<?php\nvar_dump($_GET['age']);   // string(2) \"19\"\n$age = (int) $_GET['age'];\nvar_dump($age);           // int(19)\n```"},
        {titre: "Donnée absente", texte: "Sans `nom` dans l'adresse, `$_GET['nom']` déclenche *Warning: Undefined array key \"nom\"*."},
        {titre: "Une valeur par défaut", texte: "```php\n<?php\n$nom = $_GET['nom'] ?? \"inconnu\";\necho $nom;\n```\nSi `nom` manque : inconnu. Sinon : la valeur reçue."},
        {titre: "Échapper avant d'afficher", texte: "```php\n<?php\necho htmlspecialchars(\"<b>Léa</b>\");\n```\nSource : `&lt;b&gt;Léa&lt;/b&gt;`. Page : `<b>Léa</b>` affiché en texte, pas en gras."},
      ],
      check: {enonce: "Que vaut `$_GET['n'] ?? 0` si l'adresse ne contient pas `n` ?", choix: ["`0`", "`null`", "une erreur fatale", "`\"n\"`"], verif: {attendu: [0]},
        explication: "`??` renvoie la valeur de droite quand celle de gauche n'existe pas.\n- `null` : c'est justement ce que `??` remplace.\n- Pas d'erreur, pas même d'avertissement avec `??`.\n- `\"n\"` est le nom de la clé, pas sa valeur."}},
  ],
  items: [
    qcm("php3-001", "3.1", "Quelle instruction accepte **plusieurs** valeurs séparées par des virgules ?", ["`echo`", "`print`", "les deux", "aucune"],
      "`echo \"a\", \"b\";` est permis ; `print` n'accepte qu'une valeur.\n- *les deux* : `print \"a\", \"b\";` est une erreur de syntaxe."),
    saisie("php3-002", "3.1", "Qu'affiche `printf(\"%d-%d\", [[A]], [[B]]);` ?", ["[[A]]-[[B]]"], "Les deux `%d` sont remplacés dans l'ordre : **[[A]]-[[B]]**.", {motif: "[[A]]-[[B]]", exemple: "[[A]]-[[B]]"}),
    saisie("php3-003", "3.1", "Qu'affiche `printf(\"%.2f\", [[X]]);` ?", ["[[R]]"], "`%.2f` garde 2 décimales en arrondissant : **[[R]]**.", {num: "[[R]]", tol: 0.0001}),
    qcm("php3-004", "3.1", "Quelle fonction **renvoie** la chaîne formatée au lieu de l'afficher ?", ["`sprintf`", "`printf`", "`print`", "`echo`"],
      "`sprintf` renvoie le texte (on peut le ranger : `$t = sprintf(...)`).\n- `printf` l'affiche directement.\n- `print` et `echo` affichent sans format."),
    saisie("php3-005", "3.2", "Que donne `var_dump([[V]]);` ? (écris la sortie exacte, sans retour à la ligne)", ["[[VD]]"], "`var_dump` montre le type puis la valeur : **[[VD]]**.", {motif: "[[VDM]]", exemple: "[[VD]]"}),
    qcm("php3-006", "3.2", "Pourquoi entoure-t-on `print_r` de `<pre>` et `</pre>` ?", ["Pour garder les retours à la ligne dans la page", "Pour que `print_r` fonctionne sur un tableau", "Pour masquer le résultat", "Pour mettre le texte en gras"],
      "`print_r` met un élément par ligne avec des `\\n` ; dans la page, seul `<pre>` les conserve.\n- `print_r` marche sans `<pre>`, mais tout tient sur une ligne.\n- `<pre>` n'efface rien et ne met pas en gras."),
    qcm("php3-007", "3.2", "`echo $x;` affiche `1`. Quelle instruction dit si `$x` vaut `true`, `1` ou `\"1\"` ?", ["`var_dump($x);`", "`echo gettype;`", "`print $x;`", "`echo \"$x\";`"],
      "`var_dump` affiche le type : `bool(true)`, `int(1)` ou `string(1) \"1\"`.\n- `gettype` doit recevoir la variable entre parenthèses.\n- `print` et `echo` affichent tous `1`."),
    saisie("php3-008", "3.2", "Qu'affiche `var_dump(5 > 3);` ?", ["bool(true)"], "Une comparaison donne un booléen : **bool(true)**.", {motif: "bool\\(true\\)", exemple: "bool(true)"}),
    saisie("php3-009", "3.3", "Adresse : `index.php?ville=[[V]]&jours=[[J]]`. Que vaut `$_GET['jours']` ?", ["[[J]]"], "Après `?`, la clé `jours` porte la valeur **[[J]]** (sous forme de chaîne).", {motif: "\"?[[J]]\"?", exemple: "[[J]]"}),
    qcm("php3-010", "3.3", "Un champ `<input name=\"login\">` dans `<form method=\"post\">`. Comment le lire en PHP ?", ["`$_POST['login']`", "`$_GET['login']`", "`$_POST['input']`", "`$login`"],
      "La méthode est POST et la clé est l'attribut `name` : `$_POST['login']`.\n- `$_GET` : pour les paramètres de l'adresse.\n- `input` est le nom de la balise, pas du champ.\n- `$login` n'est pas créé automatiquement."),
    multi("php3-011", "3.3", "Coche les superglobales de PHP.", ["`$_GET`", "`$_POST`", "`$_SESSION`", "`$_INPUT`"], [0, 1, 2],
      "`$_GET`, `$_POST`, `$_SESSION` (et `$_SERVER`, `$_COOKIE`, `$_FILES`) existent. `$_INPUT` n'existe pas."),
    qcm("php3-012", "3.3", "Pour envoyer un mot de passe, quelle méthode choisir ?", ["POST", "GET", "les deux se valent", "aucune : PHP ne peut pas recevoir de mot de passe"],
      "En GET, les données apparaissent dans l'adresse (historique, partage…). POST les met dans le corps de la requête.\n- *les deux se valent* : non, GET expose le mot de passe."),
    trous("php3-013", "3.3", "<?php\n// adresse : index.php?produit=stylo\necho \"Produit : \" . [_]['[_]'];", ["$_GET", "$_POST", "produit", "stylo"], ["$_GET", "produit"],
      "Le paramètre vient de l'adresse → `$_GET`, et la clé est le nom avant `=` : `produit`."),
    qcm("php3-014", "3.4", "Avec `?age=19`, que donne `var_dump($_GET['age']);` ?", ["`string(2) \"19\"`", "`int(19)`", "`float(19)`", "`NULL`"],
      "Tout ce qui arrive de la requête est une **chaîne**.\n- `int(19)` : seulement après `(int)`.\n- `NULL` : la clé existe."),
    saisie("php3-015", "3.4", "Écris l'expression qui lit `$_GET['page']` et vaut `1` si ce paramètre est absent.", ["$_GET['page'] ?? 1"], "L'opérateur `??` donne une valeur par défaut : `$_GET['page'] ?? 1`.",
      {motif: `\\$_GET\\[\\s*(['"])page\\1\\s*\\]\\s*\\?\\?\\s*(1|"1"|'1')\\s*;?`, exemple: "$_GET['page'] ?? 1"}),
    qcm("php3-016", "3.4", "Que fait `htmlspecialchars` ?", ["Transforme `<`, `>`, `&`… pour qu'ils s'affichent au lieu d'être interprétés", "Supprime les balises HTML", "Met le texte en forme HTML", "Vérifie que le texte est en UTF-8"],
      "`<b>` devient `&lt;b&gt;` : le navigateur affiche « <b> » au lieu de mettre en gras (et n'exécute aucun script).\n- Supprimer les balises : c'est `strip_tags`.\n- Elle ne met rien en forme et ne vérifie pas l'encodage."),
    saisie("php3-017", "3.4", "Avec `?n=[[N]]`, qu'affiche `echo (int) $_GET['n'] * 2;` ?", ["[[R]]"], "`(int)` convertit `\"[[N]]\"` en [[N]], puis × 2 = **[[R]]**.", {num: "[[R]]"}),

    exo("php3-101", "3.3", "Bonjour personnalisé", {origine: "cours",
      enonce: BLOC(but("lire un prénom dans l'adresse et saluer la personne."), recoit("`$_GET['prenom']` : un prénom (ex. adresse `index.php?prenom=[[P]]`)"),
        fait("lit le prénom dans `$_GET` ;", "l'échappe avec `htmlspecialchars` (on ne fait jamais confiance à une donnée reçue)."),
        affiche("`Bonjour ` suivi du prénom, puis `!`."), exemple("prenom=[[P]]", "Bonjour [[P]] !")),
      guidage: "**Plan** : 1. lire `$_GET['prenom']` → 2. l'échapper → 3. l'afficher dans la phrase.",
      etapes: [
        etape("Écris l'expression qui lit le prénom reçu dans l'adresse.", "Lecture du prénom ?", re(`\\$_GET\\[\\s*(['"])prenom\\1\\s*\\]`, "$_GET['prenom']", ""), "`$_GET['prenom']` : la clé est le nom écrit avant le `=` dans l'adresse.", {indices: ["La superglobale des paramètres de l'adresse commence par `$_G`."]}),
        etape("Quelle fonction faut-il appliquer au prénom avant de l'afficher ? (son nom seul)", "Fonction d'échappement ?", ex(["htmlspecialchars", "htmlspecialchars()"]), "`htmlspecialchars` : elle neutralise `<`, `>`, `&`… (faille XSS).", {indices: ["Elle commence par `html`."]}),
        code("Écris le script :\n1. `$prenom = htmlspecialchars($_GET['prenom']);` ;\n2. `echo \"Bonjour \" . $prenom . \" !\";`.", "Écris le script complet.",
          `<?php\n$prenom = htmlspecialchars($_GET['prenom']);\necho "Bonjour " . $prenom . " !";`,
          [T({get: {prenom: "[[P]]"}}), T({get: {prenom: "[[P2]]"}}), T({nom: "prénom avec une balise", get: {prenom: "<b>Zoé</b>"}})],
          {exige: [{motif: "htmlspecialchars\\s*\\(", msg: "Échappe le prénom avec htmlspecialchars avant de l'afficher."}],
            indices: ["Deux lignes suffisent.", "`echo \"Bonjour \" . htmlspecialchars($_GET['prenom']) . \" !\";`"], duree: 3}),
      ]}),
    exo("php3-102", "3.4", "Convertisseur de températures", {origine: "cours",
      enonce: BLOC(but("convertir une température reçue dans l'adresse, de degrés Celsius en degrés Fahrenheit."),
        recoit("`$_GET['c']` : une température en °C (entier, peut manquer)"),
        fait("lit `c` et le convertit en entier ; s'il est absent, prend **0** ;", "calcule `f = c × 9 / 5 + 32`."),
        affiche("`[[C]] °C = [[F]] °F` (avec les valeurs calculées)."), exemple("c=[[C]]", "[[C]] °C = [[F]] °F")),
      guidage: "**Plan** : 1. `(int) ($_GET['c'] ?? 0)` → 2. la formule → 3. `echo` avec le point.\n\n**Piège** : sans `??`, une adresse sans `c` provoque un avertissement.",
      etapes: [
        etape("Écris l'expression qui lit `c` dans l'adresse, avec `0` par défaut, convertie en entier.", "Lecture de c ?", re(`\\(\\s*int\\s*\\)\\s*\\(\\s*\\$_GET\\[\\s*(['"])c\\1\\s*\\]\\s*\\?\\?\\s*0\\s*\\)`, "(int) ($_GET['c'] ?? 0)", ""),
          "`(int) ($_GET['c'] ?? 0)` : d'abord la valeur par défaut, puis la conversion.", {indices: ["`??` pour la valeur par défaut, `(int)` devant des parenthèses.", "`(int) ($_GET['c'] ?? 0)`"], duree: 0.8}),
        etape("Pour `c = [[C]]`, que vaut `[[C]] * 9 / 5 + 32` ?", "Température en °F ?", nb("[[F]]", 0.001), "[[C]] × 9 / 5 + 32 = **[[F]]**.", {indices: ["Multiplie par 9, divise par 5, ajoute 32."]}),
        code("Écris le script :\n1. `$c = (int) ($_GET['c'] ?? 0);` ;\n2. `$f = $c * 9 / 5 + 32;` ;\n3. `echo $c . \" °C = \" . $f . \" °F\";`.", "Écris le script complet.",
          `<?php\n$c = (int) ($_GET['c'] ?? 0);\n$f = $c * 9 / 5 + 32;\necho $c . " °C = " . $f . " °F";`,
          [T({get: {c: "[[C]]"}}), T({get: {c: "[[C2]]"}}), T({nom: "sans paramètre c"})],
          {exige: [{motif: "\\?\\?", msg: "Prévois le cas où c est absent avec ??."}], indices: ["Trois lignes : lire, calculer, afficher.", "Sans `c` dans l'adresse, le résultat doit être `0 °C = 32 °F`."], duree: 4}),
      ]}),
    exo("php3-103", "3.2", "Enquête de types", {origine: "cours",
      enonce: BLOC(but("utiliser `var_dump` pour découvrir le type de valeurs qui s'affichent pareil."), rienRecu,
        "Le script :\n" + php(`<?php\n$a = [[N]];\n$b = "[[N]]";\n$c = [[N]].0;\n$d = [[N]] > 0;`),
        fait("affiche chacune des 4 variables avec `var_dump`, dans l'ordre `$a`, `$b`, `$c`, `$d`."),
        affiche("quatre lignes, une par variable, au format de `var_dump`.")),
      etapes: [
        etape("Que va afficher `var_dump($b);` ?", "Sortie de var_dump($b) ?", re(`string\\(\\s*[[LN]]\\s*\\)\\s*"[[N]]"`, `string([[LN]]) "[[N]]"`), "`$b` est une chaîne de [[LN]] caractères : `string([[LN]]) \"[[N]]\"`.", {indices: ["Type, longueur entre parenthèses, puis la valeur entre guillemets."]}),
        etape("Et `var_dump($c);` ?", "Sortie de var_dump($c) ?", re(`float\\(\\s*[[N]](\\.0)?\\s*\\)`, "float([[N]])"), "`[[N]].0` est un réel : `float([[N]])`.", {indices: ["Le `.0` en fait un réel."]}),
        code("Écris le script : les 4 affectations, puis `var_dump($a);`, `var_dump($b);`, `var_dump($c);`, `var_dump($d);`.", "Écris le script complet.",
          `<?php\n$a = [[N]];\n$b = "[[N]]";\n$c = [[N]].0;\n$d = [[N]] > 0;\nvar_dump($a);\nvar_dump($b);\nvar_dump($c);\nvar_dump($d);`, [T()],
          {exige: [{motif: "var_dump\\s*\\(\\s*\\$d", msg: "Affiche aussi $d avec var_dump."}], indices: ["Une ligne `var_dump` par variable.", "Tu peux aussi écrire `var_dump($a, $b, $c, $d);` : même résultat."], duree: 2.5}),
      ]}),
  ],
};

const PRENOMS = ["Adam", "Lea", "Ines", "Hugo", "Sami", "Jade", "Noah", "Lina", "Yanis", "Chloe"];
const VILLES = ["Lyon", "Paris", "Lille", "Nantes", "Brest", "Nice", "Rouen", "Metz"];
const VDS = [["12", "int(12)", "int\\(12\\)"], ["\"12\"", "string(2) \"12\"", "string\\(2\\)\\s*\"12\""], ["2.5", "float(2.5)", "float\\(2\\.5\\)"], ["false", "bool(false)", "bool\\(false\\)"], ["null", "NULL", "NULL"], ["\"ok\"", "string(2) \"ok\"", "string\\(2\\)\\s*\"ok\""], ["-7", "int(-7)", "int\\(-7\\)"], ["\"\"", "string(0) \"\"", "string\\(0\\)\\s*\"\""]];
export default {
  banque: "php/php-3-entrees-sorties.json", n: 6,
  items: {
    "php3-002": {tirer: R => ({A: R.entre(1, 99), B: R.entre(1, 99)})},
    "php3-003": {tirer: R => ({X: `${R.entre(0, 30)}.${R.entre(0, 9)}${R.entre(0, 9)}${R.un([1, 2, 3, 6, 7, 8])}`}), deriver: v => ({R: (Math.round(+v.X * 100) / 100).toFixed(2)})},
    "php3-005": {tirer: R => { const [V, VD, VDM] = R.un(VDS); return {V, VD, VDM}; }},
    "php3-009": {tirer: R => ({V: R.un(VILLES), J: R.entre(1, 14)})},
    "php3-017": {tirer: R => ({N: R.entre(2, 60)}), deriver: v => ({R: v.N * 2})},
    "php3-101": {tirer: R => { const [P, P2] = R.melange(PRENOMS); return {P, P2}; }},
    "php3-102": {tirer: R => { const C = R.un([-10, 0, 5, 10, 15, 20, 25, 30, 35, 40]); let C2; do C2 = R.un([-5, 12, 37, 100]); while(C2 === C); return {C, C2}; }, deriver: v => ({F: v.C * 9 / 5 + 32})},
    "php3-103": {tirer: R => ({N: R.entre(2, 99)}), deriver: v => ({LN: String(v.N).length})},
  },
};

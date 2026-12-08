/* Chapitre 5 : Fichiers (Partie 1, slides 33-34). */
import {BLOC, but, recoit, rienRecu, fait, affiche, exemple, sortieAttendue, corriger, php, qcm, multi, saisie, trous, etape, ex, re, nb, code, exo, T} from "./php-outils.mjs";

export const chapitre = {
  id: "php-5-fichiers", module: "php", titre: "Fichiers", ordre: 5,
  sources: ["Partie 1 - Découverte du PHP (slides 33 et 34)"],
  tldr: [
    "`$f = fopen(\"films.txt\", \"r\");` puis `fclose($f);`. Modes : `r` lire · `w` écrire en **vidant** le fichier · `a` ajouter **à la fin** · `x` créer (échoue si le fichier existe) · `r+` / `a+` lire et écrire.",
    "`fopen` renvoie `false` en cas d'échec : teste-le (`if ($f === false)`). `file_exists(\"…\")` vérifie avant.",
    "Lire ligne par ligne : `while (($ligne = fgets($f)) !== false) { … }`. `fgets` garde le `\\n` final → `trim($ligne)`. `fgetc` lit un caractère, `fread($f, n)` n octets.",
    "Écrire : `fwrite($f, \"texte\\n\");` (dans un fichier, c'est `\\n` qui sépare les lignes, pas `<br />`).",
    "Raccourcis : `file_get_contents`, `file_put_contents`. Chercher un mot : `str_contains($ligne, $mot)`.",
  ],
  notions: [
    {id: "5.1", titre: "Ouvrir et fermer : fopen, les modes, fclose",
      corps: `Un script peut lire et écrire des fichiers **du serveur** (un fichier texte de films, un journal, une liste d'inscrits…). On travaille toujours en trois temps : **ouvrir**, lire ou écrire, **fermer**.

${php(`<?php
$f = fopen("films.txt", "r");   // ouvre en lecture
// … lire …
fclose($f);                     // ferme`)}

\`fopen\` renvoie une **ressource** (un « poignée » sur le fichier), qu'on passe ensuite à toutes les fonctions.

### Les modes d'ouverture
| Mode | Pour… | Si le fichier existe | S'il n'existe pas |
|---|---|---|---|
| \`"r"\` | lire | lu depuis le début | **échec** |
| \`"w"\` | écrire | **vidé** (contenu perdu !) | créé |
| \`"a"\` | ajouter | écriture **à la fin** | créé |
| \`"x"\` | créer | **échec** | créé |
| \`"r+"\` / \`"a+"\` | lire et écrire | | |

### Vérifier l'ouverture
Si l'ouverture échoue (fichier absent en \`r\`, droits…), \`fopen\` affiche un avertissement et renvoie **\`false\`** :
${php(`<?php
if (!file_exists("films.txt")) {
    echo "Fichier introuvable";
} else {
    $f = fopen("films.txt", "r");
    // …
    fclose($f);
}`)}

> **Piège** : le cours insiste : **attention à ne pas corrompre vos fichiers**. Ouvrir en \`"w"\` un fichier existant l'efface **immédiatement**, même si tu n'écris rien. Pour ajouter, c'est \`"a"\`.

> **Depuis le C** : mêmes noms et mêmes modes que \`fopen\` de \`stdio.h\` ; \`fclose\` libère la ressource. Pas de \`FILE *\` : une simple variable.`,
      rec: "Une fonction renvoie une valeur qu'on range dans une variable (`$f = fopen(...)`). `!` signifie « non » (chapitre 4.3).",
      alt: "Ouvrir un fichier, c'est ouvrir un cahier à une page précise : en `r` pour le lire, en `a` pour écrire à la suite, en `w` après avoir arraché toutes les pages. `fclose`, c'est refermer le cahier et le ranger.",
      pre: ["4.1", "4.3"],
      ecrans: [
        {titre: "Trois temps", texte: "```php\n<?php\n$f = fopen(\"notes.txt\", \"r\");\n// lire\nfclose($f);\n```\nOuvrir, travailler, fermer."},
        {titre: "Le mode", texte: "Le 2e argument dit ce qu'on veut faire : `r` lire, `w` écrire (en vidant), `a` ajouter à la fin, `x` créer un nouveau fichier."},
        {titre: "w efface", texte: "```php\n<?php\n$f = fopen(\"films.txt\", \"w\");\nfclose($f);\n```\nLe fichier est maintenant **vide**, alors qu'on n'a rien écrit."},
        {titre: "a ajoute", texte: "```php\n<?php\n$f = fopen(\"films.txt\", \"a\");\nfwrite($f, \"Dune\\n\");\nfclose($f);\n```\nLes anciens films restent ; Dune s'ajoute à la fin."},
        {titre: "Échec d'ouverture", texte: "En `r`, un fichier absent → *Warning: Failed to open stream* et `fopen` renvoie `false`. On vérifie avec `file_exists` avant."},
      ],
      check: {enonce: "Quel mode ouvre un fichier pour **ajouter** des lignes sans effacer les anciennes ?", choix: ["`\"a\"`", "`\"w\"`", "`\"r\"`", "`\"x\"`"], verif: {attendu: [0]},
        explication: "`a` (append) écrit à la fin.\n- `w` vide le fichier à l'ouverture.\n- `r` ne permet que la lecture.\n- `x` échoue si le fichier existe déjà."}},

    {id: "5.2", titre: "Lire : fgets, fgetc, fread",
      corps: `### Ligne par ligne : fgets
\`fgets($f)\` lit **une ligne** (jusqu'au \`\\n\` compris) et avance dans le fichier. À la fin, elle renvoie \`false\`. La boucle classique :
${php(`<?php
$f = fopen("films.txt", "r");
while (($ligne = fgets($f)) !== false) {
    echo trim($ligne) . "<br />";
}
fclose($f);`)}
- \`($ligne = fgets($f)) !== false\` : on lit une ligne, on la range, **puis** on vérifie qu'on n'est pas à la fin.
- \`trim\` retire le \`\\n\` (et les espaces) au bout de la ligne.
- On ajoute \`<br />\` pour l'affichage **dans la page**.

### Les autres façons de lire
| Fonction | Lit… |
|---|---|
| \`fgets($f)\` | une ligne |
| \`fgetc($f)\` | **un caractère** |
| \`fread($f, $n)\` | \`$n\` octets (tout le fichier avec \`filesize("films.txt")\`) |
| \`feof($f)\` | (ne lit rien) vrai si on est à la fin |
| \`file_get_contents("films.txt")\` | tout le fichier d'un coup, sans fopen |

### Lire un nombre précis de lignes
${php(`<?php
$f = fopen("identites.txt", "r");
echo "1re : " . fgets($f) . "<br />";
echo "2e : " . fgets($f);
fclose($f);`)}
Chaque \`fgets\` reprend **là où le précédent s'est arrêté**.

> **Piège** : \`while (!feof($f)) { echo fgets($f); }\` fonctionne, mais si le fichier se termine par un \`\\n\`, le dernier tour lit \`false\`. Préfère la boucle \`!== false\`.

> **Depuis le C** : même logique que \`fgets\` / \`fgetc\` en C, sans tableau de \`char\` à prévoir : la ligne est renvoyée comme une chaîne.`,
      rec: "Une boucle `while` répète tant qu'une condition est vraie (chapitre 4.5). `!==` compare valeur et type (chapitre 4.2) : il distingue la ligne `\"0\"` de `false`.",
      alt: "Le fichier est une bande de papier et `fgets` une paire de ciseaux qui coupe jusqu'au prochain retour à la ligne. Le curseur avance tout seul : le coup suivant coupe la ligne d'après.",
      pre: ["5.1", "4.5", "4.2"],
      ecrans: [
        {titre: "Une ligne", texte: "```php\n<?php\n$f = fopen(\"films.txt\", \"r\");\necho fgets($f);\nfclose($f);\n```\nAffiche la 1re ligne (avec son `\\n`)."},
        {titre: "Le curseur avance", texte: "Deux `fgets` de suite donnent la 1re puis la 2e ligne : PHP retient où il en est dans le fichier."},
        {titre: "Toutes les lignes", texte: "```php\n<?php\nwhile (($l = fgets($f)) !== false) {\n    echo trim($l) . \"<br />\";\n}\n```\nÀ la fin du fichier, `fgets` renvoie `false` et la boucle s'arrête."},
        {titre: "Nettoyer avec trim", texte: "`fgets` garde le `\\n` final. `trim($l)` le retire, ce qui évite les surprises quand on compare la ligne à un mot."},
        {titre: "Un caractère, n octets", texte: "`fgetc($f)` lit un caractère ; `fread($f, filesize(\"films.txt\"))` lit tout le fichier en une fois."},
      ],
      check: {enonce: "Que renvoie `fgets($f)` quand le fichier est entièrement lu ?", choix: ["`false`", "une chaîne vide `\"\"`", "`null`", "`\"EOF\"`"], verif: {attendu: [0]},
        explication: "À la fin, `fgets` renvoie `false` : c'est ce que teste `!== false`.\n- `\"\"` : une ligne vide contient au moins `\\n`.\n- `null`, `\"EOF\"` : non."}},

    {id: "5.3", titre: "Écrire : fwrite",
      corps: `\`fwrite($f, $texte)\` écrit une chaîne à la position courante (la fin, en mode \`a\`).

${php(`<?php
$f = fopen("films.txt", "a");     // ajouter à la fin
fwrite($f, "Interstellar\\n");     // \\n : fin de ligne dans le fichier
fclose($f);`)}

- Dans un **fichier texte**, ce qui sépare les lignes est \`"\\n"\` (ou \`PHP_EOL\`), **pas** \`<br />\` (ça, c'est pour la page HTML).
- \`fwrite\` renvoie le nombre d'octets écrits (ou \`false\` en cas d'échec).
- Les guillemets doubles sont nécessaires pour que \`\\n\` soit un vrai retour à la ligne.

### Écrire plusieurs lignes
${php(`<?php
$f = fopen("compteur.txt", "w");   // on repart d'un fichier vide
for ($i = 1; $i <= 3; $i++) {
    fwrite($f, "Ligne $i\\n");
}
fclose($f);`)}

### Raccourcis
- \`file_put_contents("f.txt", $texte)\` : ouvre en \`w\`, écrit, ferme.
- \`file_put_contents("f.txt", $texte, FILE_APPEND)\` : pareil en mode ajout.

> **Piège** : \`fwrite($f, 'Dune\\n')\` avec des guillemets **simples** écrit les deux caractères \`\\\` et \`n\`, pas un retour à la ligne.

> **Astuce** : ferme toujours le fichier : tant qu'il n'est pas fermé, ce que tu as écrit peut ne pas être enregistré.`,
      rec: "Guillemets doubles et simples : seuls les doubles interprètent `\\n` (chapitre 2.3).",
      alt: "`<br />` est une instruction pour le navigateur (« va à la ligne à l'écran »). `\\n` est un vrai caractère stocké dans le fichier. Un fichier texte n'est jamais lu par un navigateur : il lui faut `\\n`.",
      pre: ["5.1", "2.3"],
      ecrans: [
        {titre: "Écrire une ligne", texte: "```php\n<?php\n$f = fopen(\"log.txt\", \"a\");\nfwrite($f, \"connexion\\n\");\nfclose($f);\n```"},
        {titre: "\\n, pas <br />", texte: "Dans le fichier, une ligne se termine par `\\n`. `<br />` y serait écrit tel quel, comme 6 caractères."},
        {titre: "Guillemets doubles", texte: "`\"Dune\\n\"` : D, u, n, e et un retour à la ligne. `'Dune\\n'` : D, u, n, e, \\, n (6 caractères, pas de retour)."},
        {titre: "Ajouter ou écraser", texte: "Mode `a` : la ligne s'ajoute après les autres. Mode `w` : le fichier est vidé, il ne contiendra que ce que tu écris."},
      ],
      check: {enonce: "`films.txt` contient `Alien\\nDune\\n`. Que contient-il après ce code ?\n```php\n<?php\n$f = fopen(\"films.txt\", \"w\");\nfwrite($f, \"Up\\n\");\nfclose($f);\n```", choix: ["`Up\\n` seulement", "`Alien\\nDune\\nUp\\n`", "`Up\\nAlien\\nDune\\n`", "le fichier est vide"], verif: {attendu: [0]},
        explication: "Le mode `w` vide le fichier à l'ouverture, puis on écrit Up.\n- `Alien… Up` : c'est le résultat du mode `a`.\n- Pas d'insertion au début.\n- Pas vide : on a écrit une ligne."}},

    {id: "5.4", titre: "Chercher dans un fichier",
      corps: `Un fichier texte sert souvent de petite « base de données » : une ligne par enregistrement, des champs séparés par un caractère (ici \`;\`).

\`\`\`text
Martin;Adam;2006-03-14
Durand;Lea;2005-11-02
\`\`\`

Pour savoir si une identité existe, on lit ligne par ligne et on teste si la ligne **contient** ce qu'on cherche :
${php(`<?php
$cherche = "Durand";
$trouve = false;
$f = fopen("identites.txt", "r");
while (($ligne = fgets($f)) !== false) {
    if (str_contains($ligne, $cherche)) {
        echo "Trouvé : " . trim($ligne);
        $trouve = true;
        break;                    // inutile de lire la suite
    }
}
fclose($f);
if (!$trouve) {
    echo "Aucune identité pour $cherche";
}`)}

- \`str_contains($texte, $mot)\` (PHP 8) : vrai si \`$mot\` apparaît dans \`$texte\`. Avant PHP 8 : \`strpos($texte, $mot) !== false\`.
- Une variable **drapeau** (\`$trouve\`) mémorise le résultat pour l'afficher après la boucle.
- La même boucle permet de **compter** (\`$n++\` à chaque ligne qui correspond).

> **Piège** : \`str_contains\` cherche **n'importe où** : chercher \`Lea\` trouve aussi \`Leane\`. Pour une recherche par champ précis, on découpera la ligne en morceaux (\`explode\`, chapitre 6).

> **Astuce** : \`str_contains\` est sensible à la casse ; compare des versions en minuscules (\`strtolower\`) pour une recherche plus souple.`,
      rec: "`break` sort de la boucle dès qu'on a trouvé (chapitre 4.7). Une variable booléenne « drapeau » retient si quelque chose s'est produit dans la boucle.",
      alt: "C'est feuilleter un annuaire page par page : à chaque ligne, tu regardes si le nom y figure ; dès que c'est le cas, tu refermes l'annuaire.",
      pre: ["5.2", "4.7"],
      ecrans: [
        {titre: "Un fichier = une petite base", texte: "Une ligne par personne, des champs séparés par `;` :\n```text\nMartin;Adam;2006-03-14\n```"},
        {titre: "Contient ?", texte: "```php\n<?php\nvar_dump(str_contains(\"Martin;Adam\", \"Adam\"));   // bool(true)\n```"},
        {titre: "Parcourir et tester", texte: "Pour chaque ligne lue avec `fgets`, on teste `str_contains($ligne, $cherche)`."},
        {titre: "Le drapeau", texte: "`$trouve = false;` avant la boucle, `$trouve = true;` quand on trouve. Après la boucle, on sait quoi afficher."},
        {titre: "Compter", texte: "Remplace le `break` par `$n++;` : à la fin, `$n` contient le nombre de lignes qui correspondent."},
      ],
      check: {enonce: "À quoi sert la variable `$trouve` dans la recherche ?", choix: ["Retenir, après la boucle, si une ligne correspondait", "Compter les lignes du fichier", "Ouvrir le fichier", "Arrêter la boucle toute seule"], verif: {attendu: [0]},
        explication: "C'est un drapeau : faux au départ, vrai dès qu'on trouve.\n- Compter : il faudrait un entier incrémenté.\n- Ouvrir : c'est `fopen`.\n- Arrêter : c'est `break`."}},
  ],
  items: [
    qcm("php5-001", "5.1", "Que se passe-t-il avec `fopen(\"absent.txt\", \"r\")` si le fichier n'existe pas ?", ["Avertissement et `fopen` renvoie `false`", "Le fichier est créé vide", "Erreur fatale, le script s'arrête", "Rien, on lit une chaîne vide"],
      "En lecture, un fichier absent ne peut pas être ouvert : *Warning: Failed to open stream* et `false`.\n- Créé vide : c'est le cas des modes `w`, `a`, `x`.\n- Le script continue (c'est un avertissement)."),
    multi("php5-002", "5.1", "Coche les modes qui **créent** le fichier s'il n'existe pas.", ["`\"w\"`", "`\"a\"`", "`\"x\"`", "`\"r\"`"], [0, 1, 2],
      "`w`, `a` et `x` créent le fichier ; `r` échoue."),
    qcm("php5-003", "5.1", "Quel mode **échoue** si le fichier existe déjà ?", ["`\"x\"`", "`\"w\"`", "`\"a\"`", "`\"r+\"`"],
      "`x` sert à créer un **nouveau** fichier : sans risque d'écraser un fichier existant.\n- `w` écrase, `a` ajoute, `r+` lit et écrit un fichier existant."),
    saisie("php5-004", "5.1", "Quelle fonction ferme un fichier ouvert avec `fopen` ? (nom seul)", ["fclose"], "`fclose($f)` libère la ressource et enregistre ce qui a été écrit.", {motif: "fclose(\\s*\\(\\s*\\$?\\w*\\s*\\))?"}),
    trous("php5-005", "5.1", "<?php\nif ([_](\"notes.txt\")) {\n    $f = fopen(\"notes.txt\", \"[_]\");\n    // lecture…\n    fclose($f);\n}", ["file_exists", "isset", "r", "w"], ["file_exists", "r"],
      "On vérifie que le fichier existe avant de l'ouvrir en lecture (`r`). `w` l'effacerait !"),
    qcm("php5-006", "5.2", "Que lit `fgets($f)` ?", ["Une ligne, `\\n` final compris", "Un seul caractère", "Tout le fichier", "Un mot"],
      "`fgets` s'arrête après le retour à la ligne.\n- Un caractère : `fgetc`.\n- Tout le fichier : `fread` avec `filesize`, ou `file_get_contents`."),
    saisie("php5-007", "5.2", "`films.txt` contient [[NB]] lignes : [[LISTE]]. Qu'affiche ce code ?\n```php\n<?php\n$f = fopen(\"films.txt\", \"r\");\nfgets($f);\necho fgets($f);\nfclose($f);\n```", ["[[F2]]"],
      "Le 1er `fgets` lit la 1re ligne (non affichée), le 2e lit la suivante : **[[F2]]**.", {motif: "[[F2]]", exemple: "[[F2]]"}),
    trous("php5-008", "5.2", "<?php\n$f = fopen(\"films.txt\", \"r\");\nwhile (($l = [_]($f)) [_] false) {\n    echo [_]($l) . \"<br />\";\n}\nfclose($f);", ["fgets", "!==", "trim", "==", "fgetc"], ["fgets", "!==", "trim"],
      "On lit une ligne avec `fgets` tant qu'elle n'est pas `false` (`!==`), et on retire le `\\n` avec `trim`."),
    qcm("php5-009", "5.2", "Pourquoi utilise-t-on `!== false` plutôt que `!= false` dans la boucle de lecture ?", ["Une ligne `\"0\"` serait confondue avec `false` par `!=`", "`!=` n'existe pas en PHP", "Pour lire plus vite", "Pour retirer le `\\n`"],
      "`\"0\" != false` est faux après conversion : la boucle s'arrêterait sur une ligne contenant 0. `!==` compare aussi le type.\n- `!=` existe bien.\n- Aucun effet sur la vitesse ni sur le `\\n`."),
    saisie("php5-010", "5.2", "Le fichier `mot.txt` contient `[[MOT]]`. Qu'affiche ce code ?\n```php\n<?php\n$f = fopen(\"mot.txt\", \"r\");\necho fgetc($f);\necho fgetc($f);\nfclose($f);\n```", ["[[D2]]"],
      "Chaque `fgetc` lit un caractère et avance : **[[D2]]**.", {motif: "[[D2]]", exemple: "[[D2]]", flags: ""}),
    qcm("php5-011", "5.3", "Dans un fichier texte, quel caractère termine une ligne ?", ["`\"\\n\"`", "`\"<br />\"`", "`\";\"`", "`\"\\0\"`"],
      "Un fichier texte utilise `\\n` (ou `PHP_EOL`).\n- `<br />` est une balise HTML pour la page.\n- `;` sépare les champs dans notre exemple, pas les lignes.\n- `\\0` termine une chaîne en C, pas une ligne."),
    qcm("php5-012", "5.3", "`fwrite($f, 'Dune\\n');` (guillemets simples) écrit…", ["`Dune` suivi des deux caractères `\\` et `n`", "`Dune` et un retour à la ligne", "rien : erreur de syntaxe", "`Dune` seulement"],
      "Entre guillemets **simples**, `\\n` n'est pas interprété.\n- Pour un vrai retour à la ligne : `\"Dune\\n\"`."),
    saisie("php5-013", "5.3", "`log.txt` contient [[N]] lignes. On exécute [[K]] fois ce script. Combien de lignes contient-il ensuite ?\n```php\n<?php\n$f = fopen(\"log.txt\", \"a\");\nfwrite($f, \"visite\\n\");\nfclose($f);\n```", ["[[R]]"],
      "Le mode `a` ajoute une ligne à chaque exécution : [[N]] + [[K]] = **[[R]]**.", {num: "[[R]]"}),
    saisie("php5-014", "5.3", "Même question, mais avec le mode `\"w\"` à la place de `\"a\"`.", ["1"], "Le mode `w` vide le fichier à chaque exécution : il ne reste que la ligne écrite la dernière fois, soit **1**.", {num: 1}),
    qcm("php5-015", "5.4", "Que renvoie `str_contains(\"Martin;Adam;2006\", \"adam\")` ?", ["`false`", "`true`", "`5`", "une erreur"],
      "`str_contains` respecte la casse : `adam` ≠ `Adam`.\n- `true` : il faudrait chercher `Adam`, ou comparer en minuscules.\n- Elle renvoie un booléen, pas une position (c'est `strpos`)."),
    saisie("php5-016", "5.4", "Avant PHP 8, comment écrivait-on « `$ligne` contient `$mot` » avec `strpos` ?", ["strpos($ligne, $mot) !== false"], "`strpos` renvoie la position (0 possible !) ou `false` : on teste donc `!== false`.",
      {motif: "strpos\\s*\\(\\s*\\$ligne\\s*,\\s*\\$mot\\s*\\)\\s*!==\\s*false", exemple: "strpos($ligne, $mot) !== false"}),

    exo("php5-101", "5.2", "Afficher mes films", {origine: "td",
      enonce: BLOC(but("lire un fichier ligne par ligne et l'afficher dans la page. (Cours, exercice slide 34)"), recoit("le fichier `films.txt` : un film par ligne"),
        fait("ouvre `films.txt` en lecture ;", "lit chaque ligne et l'affiche, sans le `\\n`, suivie de `<br />` ;", "ferme le fichier."),
        affiche("un film par ligne dans la page."), exemple("films.txt = [[LISTE]]", "[[PAGE]]")),
      guidage: "**Plan** : `fopen` en `r` → boucle `while (($l = fgets($f)) !== false)` → `echo trim($l) . \"<br />\";` → `fclose`.",
      etapes: [
        etape("Quel mode d'ouverture faut-il ? (une lettre)", "Mode ?", ex(["r", "\"r\"", "'r'"]), "`r` : on veut seulement lire.", {indices: ["r comme read."]}),
        etape("Écris la condition du `while` qui lit une ligne dans `$l` et s'arrête à la fin du fichier.", "Condition du while ?", re(`\\(\\s*\\$l\\s*=\\s*fgets\\s*\\(\\s*\\$f\\s*\\)\\s*\\)\\s*!==\\s*false`, "($l = fgets($f)) !== false", ""),
          "`($l = fgets($f)) !== false` : on lit, on range, puis on teste.", {indices: ["Les parenthèses autour de l'affectation sont indispensables."], duree: 0.8}),
        code("Écris le script :\n1. `$f = fopen(\"films.txt\", \"r\");` ;\n2. la boucle `while` ;\n3. dans la boucle : `echo trim($l) . \"<br />\";` ;\n4. `fclose($f);`.", "Écris le script complet.",
          `<?php\n$f = fopen("films.txt", "r");\nwhile (($l = fgets($f)) !== false) {\n    echo trim($l) . "<br />";\n}\nfclose($f);`,
          [T({fichiers: {"films.txt": "[[FICHIER]]"}}), T({fichiers: {"films.txt": "Alien\nUp\n"}})],
          {exige: [{motif: "fgets\\s*\\(", msg: "Lis le fichier ligne par ligne avec fgets."}, {motif: "fclose\\s*\\(", msg: "Ferme le fichier avec fclose."}],
            indices: ["Quatre lignes de code (plus les accolades).", "`while (($l = fgets($f)) !== false) { echo trim($l) . \"<br />\"; }`"], duree: 4}),
      ]}),
    exo("php5-102", "5.3", "Ajouter un film", {origine: "td",
      enonce: BLOC(but("ajouter un film à la fin d'un fichier **sans supprimer les précédents**. (Cours, exercice slide 34)"), recoit("`$_POST['film']` : le titre à ajouter", "le fichier `films.txt` : un film par ligne"),
        fait("ouvre `films.txt` dans le bon mode ;", "écrit le titre reçu suivi d'un retour à la ligne ;", "ferme le fichier."),
        affiche("`Ajouté : ` suivi du titre."), exemple("film=[[NEW]]", "Ajouté : [[NEW]]  (et films.txt se termine par [[NEW]])")),
      guidage: "**Plan** : mode `a` → `fwrite` avec `\"\\n\"` → `fclose` → message.\n\n**Piège** : le mode `w` effacerait tous les films déjà présents.",
      etapes: [
        etape("Quel mode garde les films existants et écrit à la fin ? (une lettre)", "Mode ?", ex(["a", "\"a\"", "'a'"]), "`a` (append) : écriture à la fin, contenu conservé.", {indices: ["Ce n'est ni r ni w."]}),
        etape("Écris l'instruction qui écrit le titre `$film` suivi d'un retour à la ligne dans `$f`.", "Instruction fwrite ?", re(`fwrite\\s*\\(\\s*\\$f\\s*,\\s*(\\$film\\s*\\.\\s*"\\\\n"|"\\$film\\\\n"|"\\{\\$film\\}\\\\n"|\\$film\\s*\\.\\s*PHP_EOL)\\s*\\)\\s*;?`, `fwrite($f, $film . "\\n");`, ""),
          "`fwrite($f, $film . \"\\n\");` : guillemets doubles pour que `\\n` soit un retour à la ligne.", {indices: ["Colle `\"\\n\"` au titre avec le point."], duree: 0.8}),
        code("Écris le script :\n1. `$film = $_POST['film'];` ;\n2. `$f = fopen(\"films.txt\", \"a\");` ;\n3. le `fwrite` ;\n4. `fclose($f);` ;\n5. `echo \"Ajouté : \" . htmlspecialchars($film);`.", "Écris le script complet.",
          `<?php\n$film = $_POST['film'];\n$f = fopen("films.txt", "a");\nfwrite($f, $film . "\\n");\nfclose($f);\necho "Ajouté : " . htmlspecialchars($film);`,
          [T({post: {film: "[[NEW]]"}, fichiers: {"films.txt": "[[FICHIER]]"}, fichiersApres: {"films.txt": "@auto"}}), T({post: {film: "Matrix"}, fichiers: {"films.txt": "Alien\n"}, fichiersApres: {"films.txt": "@auto"}})],
          {exige: [{motif: "fopen\\s*\\([^)]*[\"']a\\+?[\"']", msg: "Ouvre le fichier en mode \"a\" pour ne pas effacer les films existants.", brut: true}],
            indices: ["Mode `\"a\"`, puis `fwrite`, puis `fclose`.", "`fwrite($f, $film . \"\\n\");`"], duree: 4}),
      ]}),
    exo("php5-103", "5.4", "Rechercher une identité", {origine: "td",
      enonce: BLOC(but("chercher si une identité existe dans un fichier. (Cours, exercices slide 34)"),
        recoit("`$_GET['q']` : le texte cherché (un nom, un prénom ou une date)", "le fichier `identites.txt` : une identité par ligne, `nom;prénom;date`"),
        fait("lit le fichier ligne par ligne ;", "affiche chaque ligne qui **contient** le texte cherché, sans le `\\n`, suivie de `<br />` ;", "compte ces lignes."),
        affiche("les lignes trouvées puis `[N] résultat(s)` ; si aucune ligne ne correspond, seulement `0 résultat(s)`."),
        exemple("q=[[Q]]", "[[PAGE]]")),
      guidage: "**Plan** : un compteur à 0 → la boucle de lecture → `str_contains($ligne, $q)` → afficher et compter → après la boucle, afficher le compteur.",
      etapes: [
        etape("Écris la condition « la ligne `$ligne` contient `$q` » (PHP 8).", "Condition ?", re(`str_contains\\s*\\(\\s*\\$ligne\\s*,\\s*\\$q\\s*\\)|strpos\\s*\\(\\s*\\$ligne\\s*,\\s*\\$q\\s*\\)\\s*!==\\s*false`, "str_contains($ligne, $q)", ""),
          "`str_contains($ligne, $q)`", {indices: ["Une fonction de PHP 8 dont le nom dit « contient »."]}),
        etape("Avec le fichier de l'exemple et `q = [[Q]]`, combien de lignes correspondent ?", "Nombre de résultats ?", nb("[[NR]]"), "**[[NR]]** ligne(s) contiennent `[[Q]]`.", {indices: ["Cherche [[Q]] dans chaque ligne, n'importe où."]}),
        code("Écris le script :\n1. `$q = $_GET['q'];` et `$n = 0;` ;\n2. ouvre `identites.txt` en lecture et boucle avec `fgets` ;\n3. si `str_contains($ligne, $q)` : `echo trim($ligne) . \"<br />\";` et `$n++;` ;\n4. ferme le fichier, puis `echo $n . \" résultat(s)\";`.", "Écris le script complet.",
          `<?php\n$q = $_GET['q'];\n$n = 0;\n$f = fopen("identites.txt", "r");\nwhile (($ligne = fgets($f)) !== false) {\n    if (str_contains($ligne, $q)) {\n        echo trim($ligne) . "<br />";\n        $n++;\n    }\n}\nfclose($f);\necho $n . " résultat(s)";`,
          [T({get: {q: "[[Q]]"}, fichiers: {"identites.txt": "[[ID]]"}}), T({nom: "aucun résultat", get: {q: "Zorro"}, fichiers: {"identites.txt": "[[ID]]"}}), T({get: {q: "2006"}, fichiers: {"identites.txt": "[[ID]]"}})],
          {exige: [{motif: "fgets\\s*\\(", msg: "Lis le fichier ligne par ligne avec fgets."}],
            indices: ["Le compteur s'affiche **après** la boucle, une seule fois.", "`if (str_contains($ligne, $q)) { echo trim($ligne) . \"<br />\"; $n++; }`"], duree: 6}),
      ]}),
  ],
};

const FILMS = ["Alien", "Dune", "Up", "Matrix", "Amelie", "Titanic", "Inception", "Coco", "Avatar", "Heat"];
const IDS = [["Martin", "Adam", "2006-03-14"], ["Durand", "Lea", "2005-11-02"], ["Petit", "Hugo", "2006-07-21"], ["Martin", "Jade", "2004-01-30"], ["Simon", "Ines", "2006-05-09"], ["Moreau", "Lea", "2005-02-17"]];
export default {
  banque: "php/php-5-fichiers.json", n: 6,
  items: {
    "php5-007": {tirer: R => { const f = R.melange(FILMS).slice(0, R.entre(3, 5)); return {NB: f.length, LISTE: f.join(", "), F2: f[1]}; }},
    "php5-010": {tirer: R => ({MOT: R.un(["serveur", "PHP", "fichier", "Dune", "boucle", "ESILV"])}), deriver: v => ({D2: v.MOT.slice(0, 2)})},
    "php5-013": {tirer: R => ({N: R.entre(0, 20), K: R.entre(2, 6)}), deriver: v => ({R: v.N + v.K})},
    "php5-101": {tirer: R => { const f = R.melange(FILMS).slice(0, R.entre(3, 5)); return {LISTE: f.join(", "), FICHIER: f.join("\n") + "\n", PAGE: f.join("\n")}; }},
    "php5-102": {tirer: R => { const f = R.melange(FILMS); return {NEW: f[0], FICHIER: f.slice(1, 4).join("\n") + "\n"}; }},
    "php5-103": {tirer: R => { const ids = R.melange(IDS).slice(0, 5), q = R.un(["Martin", "Lea", "Hugo", "2005", "Durand", "Ines"]);
        const lignes = ids.map(x => x.join(";")), tr = lignes.filter(l => l.includes(q));
        return {Q: q, ID: lignes.join("\n") + "\n", NR: tr.length, PAGE: tr.concat([tr.length + " résultat(s)"]).join("\n")}; }},
  },
};

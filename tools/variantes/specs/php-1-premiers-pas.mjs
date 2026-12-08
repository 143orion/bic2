/* Chapitre 1 : Premiers pas avec PHP 8 (Partie 1, slides 11-25). */
import {BLOC, but, rienRecu, fait, affiche, exemple, sortieAttendue, corriger, php, qcm, multi, saisie, trous, etape, ex, re, nb, code, exo, T} from "./php-outils.mjs";

export const chapitre = {
  id: "php-1-premiers-pas", module: "php", titre: "Premiers pas avec PHP 8", ordre: 1,
  sources: ["Partie 1 - Découverte du PHP (slides 11 à 25)"],
  tldr: [
    "PHP tourne **sur le serveur** : il fabrique une page (souvent du HTML) et le navigateur ne reçoit que le résultat, jamais le code PHP.",
    "Un fichier `.php` commence par `<?php`. Chaque instruction finit par `;`. Commentaires : `//`, `#` ou `/* … */`.",
    "`echo` écrit dans la page. Pour aller à la ligne **dans la page**, on écrit la balise `<br />` (un `\\n` ne fait qu'un retour dans la source).",
    "Lancer un serveur local : `php -S 127.0.0.1:8000`, puis ouvrir `http://localhost:8000`. Réglages dans `php.ini`, doc sur php.net.",
  ],
  notions: [
    {id: "1.1", titre: "PHP, un langage qui tourne sur le serveur",
      corps: `PHP (**PHP: Hypertext Preprocessor**, à l'origine **Personal Home Page**) est né en **1995**. C'est un langage **principalement côté serveur** : il sert à fabriquer des pages web au moment où on les demande.

### Le trajet d'une page PHP
1. Tu tapes une adresse dans ton navigateur : il envoie une **requête** au serveur.
2. Le serveur (Apache, nginx… ou le petit serveur intégré à PHP) trouve le fichier \`.php\` et le donne à **PHP**.
3. PHP **exécute** le code : il calcule, lit des fichiers, et **écrit** du texte (en général du HTML).
4. Le serveur renvoie ce texte au navigateur : c'est la **réponse**. Le navigateur l'affiche.

> **À retenir** : le navigateur ne voit **jamais** le code PHP, seulement ce que PHP a écrit. Fais « Afficher le code source » sur une page PHP : tu ne trouveras que du HTML.

### Ce qui change par rapport au C
| | C | PHP |
|---|---|---|
| Exécution | compilé en programme, lancé dans un terminal | interprété à chaque requête par le serveur |
| Résultat | texte dans le terminal | une page envoyée au navigateur |
| Types | déclarés (\`int x;\`) | **faiblement typé** : une variable prend le type de ce qu'on y range |

> **Depuis le C** : pas de \`main\`, pas de compilation. PHP lit le fichier de haut en bas et exécute les instructions au fur et à mesure.

Dans ce module, l'éditeur fait tourner un **vrai PHP 8.5** dans ton navigateur : il joue le rôle du serveur. L'onglet **Page** montre ce que verrait le navigateur, l'onglet **Source** le texte brut renvoyé.`,
      rec: "Un serveur, c'est un ordinateur (ou un programme) qui attend des demandes et y répond. Ton navigateur est le **client** : il demande, il affiche.",
      alt: "Pense à un restaurant : tu (le navigateur) commandes un plat (requête). En cuisine (le serveur), le cuisinier (PHP) suit la recette (ton code) et t'envoie l'assiette (la page). Tu ne vois jamais la recette, seulement l'assiette.",
      pre: [],
      ecrans: [
        {titre: "Deux machines qui se parlent", texte: "Quand tu ouvres une page, ton **navigateur** (le client) envoie une **requête** à un **serveur**. Le serveur renvoie une **réponse** : le texte de la page.\n\nPHP intervient **entre les deux**, côté serveur."},
        {titre: "PHP fabrique la page", texte: "Le serveur ne renvoie pas le fichier `.php` tel quel : il le fait **exécuter** par PHP. Tout ce que le code écrit (avec `echo`) devient le contenu de la page.\n\n```php\n<?php\necho \"<h1>Bonjour</h1>\";\n```\nLe navigateur reçoit seulement `<h1>Bonjour</h1>`."},
        {titre: "Le code reste caché", texte: "Puisque seul le **résultat** part vers le navigateur, le visiteur ne peut pas lire ton code PHP. C'est pour ça qu'on y met la logique sensible : vérifier un mot de passe, lire une base de données…"},
        {titre: "Faiblement typé", texte: "En C, tu déclares `int x;`. En PHP, tu écris `$x = 5;` et c'est tout : la variable prend le type de ce qu'on y range. Pratique, mais source de pièges qu'on verra au fil du module."},
      ],
      check: {enonce: "Un visiteur ouvre une page `index.php` puis fait « Afficher le code source ». Que voit-il ?",
        choix: ["Le HTML produit par PHP, sans le code PHP", "Le code PHP complet", "Le code PHP et le HTML mélangés", "Une page vide"],
        verif: {attendu: [0]},
        explication: "PHP s'exécute sur le serveur ; seul ce qu'il a écrit part vers le navigateur.\n- **Le code PHP complet** : c'est justement ce qui ne quitte jamais le serveur.\n- **Mélangés** : les morceaux PHP sont remplacés par leur résultat avant l'envoi.\n- **Page vide** : la source contient bien tout le HTML produit."}},

    {id: "1.2", titre: "Un fichier PHP : <?php, instructions et commentaires",
      corps: `Un fichier PHP porte l'extension \`.php\`. Le code PHP commence par la balise **\`<?php\`**.

${php(`<?php
// Mon premier script
echo "Bonjour ESILV";   // une instruction, terminée par ;
echo "!";`)}

### Les règles de base
- Chaque **instruction** se termine par un **\`;\`** (comme en C).
- Les **commentaires** : \`// sur une ligne\`, \`# aussi sur une ligne\`, \`/* sur plusieurs lignes */\`.
- PHP lit le fichier **de haut en bas**.

### Mélanger HTML et PHP
Tout ce qui est **en dehors** de \`<?php … ?>\` est envoyé tel quel :
${php(`<h1>Ma page</h1>
<p><?php echo "Texte calculé par PHP"; ?></p>`)}
La balise fermante \`?>\` repasse en HTML. Dans un fichier **100 % PHP**, on **ne la met pas** à la fin : ça évite d'envoyer par erreur des espaces ou des lignes vides.

> **Piège** : oublier le \`;\` donne une **Parse error** (erreur de syntaxe). PHP signale souvent la ligne **suivante**, celle où il s'est rendu compte du problème.

> **Depuis le C** : pas de \`#include\` ni de \`main\` : le script commence à la première ligne après \`<?php\`.`,
      rec: "Une instruction = un ordre donné à la machine. Le `;` marque sa fin, comme le point d'une phrase.",
      alt: "Imagine une lettre où certains passages sont écrits à l'encre invisible : `<?php … ?>` délimite ce que PHP doit « développer » ; tout le reste part tel quel au lecteur.",
      pre: ["1.1"],
      ecrans: [
        {titre: "La balise d'ouverture", texte: "Un script commence par `<?php`. Sans elle, PHP considère que tout est du texte à envoyer tel quel.\n\n```php\n<?php\necho \"Salut\";\n```"},
        {titre: "Le ; de fin", texte: "Chaque instruction se termine par `;`.\n\n```php\n<?php\necho \"un\";\necho \"deux\";\n```\nOubli du `;` → **Parse error**, souvent annoncée à la ligne d'après."},
        {titre: "Commenter son code", texte: "Trois façons :\n```php\n<?php\n// commentaire\n# commentaire aussi\n/* sur\n   plusieurs lignes */\n```\nLes commentaires sont ignorés par PHP et n'arrivent jamais dans la page."},
        {titre: "PHP au milieu du HTML", texte: "```php\n<p>Il est <?php echo \"midi\"; ?>.</p>\n```\nLe navigateur reçoit `<p>Il est midi.</p>`. Dans un fichier qui ne contient que du PHP, on omet le `?>` final."},
      ],
      check: {enonce: "Quel caractère termine chaque instruction PHP ?", choix: ["`;`", "`.`", "un retour à la ligne", "`?>`"], verif: {attendu: [0]},
        explication: "Comme en C, `;` termine l'instruction.\n- `.` sert à coller des chaînes (chapitre 2).\n- Un retour à la ligne ne suffit pas : PHP l'ignore.\n- `?>` ferme le bloc PHP, ce n'est pas une fin d'instruction."}},

    {id: "1.3", titre: "echo : écrire dans la page",
      corps: `\`echo\` envoie du texte dans la page. On peut lui donner une chaîne, un nombre, ou plusieurs valeurs séparées par des virgules.

${php(`<?php
echo "Bonjour";
echo 42;
echo "a", "b", "c";   // affiche abc`)}

### Aller à la ligne dans la page
Le navigateur **ignore les retours à la ligne** du texte : il faut la balise HTML **\`<br />\`**.
${php(`<?php
echo "Ligne 1<br />";
echo "Ligne 2<br />";`)}
- Onglet **Page** : deux lignes.
- Onglet **Source** : \`Ligne 1<br />Ligne 2<br />\`.

Le \`"\\n"\` (retour à la ligne) ne change que la **source**, pas l'affichage : il sert à rendre la source lisible.

### Écrire du HTML
Comme \`echo\` écrit dans une page web, on peut écrire n'importe quelle balise :
${php(`<?php
echo "<h1>Titre</h1>";
echo "<p>Un <b>paragraphe</b>.</p>";`)}

> **Depuis le C** : \`echo\` remplace \`printf\`, sans format \`%d\` : on écrit directement la valeur. Le \`\\n\` du C n'a d'effet que dans la source ; dans la page, c'est \`<br />\`.

> **Piège** : \`echo "Ligne 1\\n";\` puis \`echo "Ligne 2";\` s'affiche **sur une seule ligne** dans la page (« Ligne 1 Ligne 2 »).`,
      rec: "Une chaîne de caractères = du texte, écrit entre guillemets `\"…\"`. Une balise HTML = un mot entre chevrons, comme `<p>` ou `<br />`.",
      alt: "`echo` est un stylo qui écrit dans la page que le serveur va envoyer. Le navigateur, lui, lit la page comme du HTML : sans `<br />`, il remet tout bout à bout.",
      pre: ["1.2"],
      ecrans: [
        {titre: "Écrire avec echo", texte: "```php\n<?php\necho \"Bonjour\";\n```\nTout ce que `echo` écrit part dans la page, dans l'ordre d'exécution."},
        {titre: "Plusieurs valeurs", texte: "```php\n<?php\necho \"Il a \", 20, \" ans\";\n```\nAffiche `Il a 20 ans` : les valeurs sont collées, sans espace ajouté."},
        {titre: "Le piège du retour à la ligne", texte: "```php\n<?php\necho \"un\\n\";\necho \"deux\";\n```\nPage : `un deux` (une seule ligne). Le navigateur remplace le retour à la ligne par une espace."},
        {titre: "La solution : <br />", texte: "```php\n<?php\necho \"un<br />\";\necho \"deux\";\n```\nPage : deux lignes. `<br />` est une balise HTML de saut de ligne ; le navigateur l'interprète."},
        {titre: "Du HTML complet", texte: "```php\n<?php\necho \"<ul><li>PHP</li><li>C</li></ul>\";\n```\nLe navigateur affiche une liste à puces : PHP peut produire n'importe quel HTML."},
      ],
      check: {enonce: "Quelle instruction affiche « Salut » puis passe à la ligne **dans la page** ?", choix: ["`echo \"Salut<br />\";`", "`echo \"Salut\\n\";`", "`echo \"Salut\", \"\\n\";`", "`printf(\"Salut\\n\");`"], verif: {attendu: [0]},
        explication: "Dans la page, seule la balise `<br />` crée un saut de ligne.\n- `\\n` (deux versions) : retour à la ligne dans la source seulement, invisible dans la page.\n- `printf` existe en PHP, mais le `\\n` a le même défaut."}},

    {id: "1.4", titre: "Le serveur intégré, php.ini et la documentation",
      corps: `Pour tester sur ton PC, PHP contient un **petit serveur web**. Dans le dossier de ton projet :

\`\`\`text
php -S 127.0.0.1:8000
\`\`\`
puis ouvre **http://localhost:8000** dans le navigateur : le serveur exécute \`index.php\`.

- \`-S\` = « lance un serveur » ; \`127.0.0.1\` (= \`localhost\`) = ta propre machine ; \`8000\` = le **port**.
- \`php -v\` affiche la version installée (8.5 en cours).
- Le terminal doit rester ouvert ; \`Ctrl + C\` arrête le serveur.

### php.ini
Le fichier de configuration \`php.ini\` règle PHP : activer des **extensions** (ex. \`pdo_mysql\` pour les bases de données), la **taille maximale** des fichiers envoyés, la **mémoire** et le **temps maximum** d'exécution d'un script.

### La « bible »
La documentation officielle **php.net/docs** décrit chaque fonction (paramètres, valeur renvoyée, exemples). Quand tu cherches comment faire quelque chose, c'est là qu'il faut regarder en premier.

> **Astuce** : l'installation pas à pas sur Windows est dans l'onglet **Sur ton PC** du panneau latéral.`,
      rec: "Un port est un numéro de « porte » sur une machine : plusieurs programmes peuvent écouter sur des ports différents. Le web utilise d'habitude le port 80 ; en local, on prend souvent 8000.",
      alt: "`php -S` transforme ton dossier en mini site web, visible seulement depuis ta machine. `php.ini` est le tableau de bord de PHP : on y coche les options.",
      pre: ["1.1"],
      ecrans: [
        {titre: "Lancer le serveur", texte: "Dans le terminal, depuis le dossier du projet :\n```text\nphp -S 127.0.0.1:8000\n```\nLe serveur attend des requêtes sur le port 8000."},
        {titre: "Ouvrir la page", texte: "Dans le navigateur : `http://localhost:8000`. Le serveur exécute `index.php` et t'envoie le résultat. `localhost` est un autre nom de `127.0.0.1`."},
        {titre: "Régler PHP : php.ini", texte: "Extensions (`pdo_mysql`), taille maximale d'upload, mémoire, temps d'exécution maximal : tout se règle dans `php.ini`."},
        {titre: "Chercher dans la doc", texte: "Une fonction inconnue ? php.net/docs donne sa description, ses paramètres et des exemples. C'est la référence."},
      ],
      check: {enonce: "Quelle commande lance le serveur intégré de PHP sur le port 8000 ?", choix: ["`php -S 127.0.0.1:8000`", "`php -v 8000`", "`php index.php 8000`", "`php.ini -S 8000`"], verif: {attendu: [0]},
        explication: "`-S adresse:port` démarre le serveur.\n- `php -v` affiche seulement la version.\n- `php index.php` exécute le script une fois dans le terminal, sans serveur.\n- `php.ini` est un fichier de réglages, pas une commande."}},
  ],
  items: [
    qcm("php1-001", "1.1", "Où le code PHP est-il exécuté ?", ["Sur le serveur", "Dans le navigateur du visiteur", "Dans la base de données", "Sur le serveur, puis une 2e fois dans le navigateur"],
      "PHP est un langage **côté serveur** : il produit la page, que le navigateur reçoit déjà toute faite.\n- **Navigateur** : c'est le rôle du HTML/CSS (et du JavaScript), pas de PHP.\n- **Base de données** : PHP peut l'interroger, mais il ne s'y exécute pas.\n- *2e fois* : le navigateur ne connaît pas PHP."),
    qcm("php1-002", "1.1", "Que reçoit le navigateur quand il demande une page `.php` ?", ["Le texte produit par le script (souvent du HTML)", "Le fichier `.php` tel quel", "Un programme compilé", "Le code PHP chiffré"],
      "Le serveur fait exécuter le script et renvoie **ce qu'il a écrit**.\n- **Fichier tel quel** : ce serait une faille, le code resterait visible.\n- **Compilé** : PHP est interprété, il n'envoie pas d'exécutable.\n- **Chiffré** : le code ne part pas du tout."),
    qcm("php1-003", "1.1", "PHP est dit « faiblement typé ». Cela veut dire que…", ["une variable prend le type de la valeur qu'on y range", "il n'existe aucun type en PHP", "on doit déclarer le type de chaque variable", "les nombres sont toujours des chaînes"],
      "On écrit `$x = 5;` sans dire `int` : le type suit la valeur et peut changer.\n- **Aucun type** : les types existent (int, float, string, bool…), on ne les déclare juste pas.\n- **Déclarer** : c'est le cas du C.\n- **Toujours des chaînes** : `5` reste un entier."),
    multi("php1-004", "1.1", "Coche les affirmations vraies.", ["PHP est né en 1995", "Le visiteur peut lire le code PHP avec « Afficher la source »", "PHP est souvent couplé à un serveur comme Apache ou nginx", "PHP est compilé en exécutable avant chaque requête"], [0, 2],
      "Vrai : 1995 et le couplage Apache/nginx (cours, slide 12).\n- La source ne montre que le HTML produit.\n- PHP est **interprété** à chaque requête."),
    qcm("php1-005", "1.2", "Par quelle balise commence un script PHP ?", ["`<?php`", "`<php>`", "`<script php>`", "`#include <php>`"],
      "`<?php` ouvre le code PHP.\n- `<php>` et `<script php>` n'existent pas.\n- `#include` est du C."),
    saisie("php1-006", "1.2", "Quel symbole met-on à la fin de chaque instruction PHP ? (un caractère)", [";"], "Le `;` termine chaque instruction, comme en C.", {motif: ";", exemple: ";"}),
    qcm("php1-007", "1.2", "Lequel de ces commentaires **n'est pas** valide en PHP ?", ["`<!-- commentaire -->` dans le code PHP", "`// commentaire`", "`# commentaire`", "`/* commentaire */`"],
      "`<!-- -->` est un commentaire **HTML** : dans un bloc PHP, c'est une erreur de syntaxe.\n- `//`, `#` et `/* */` sont les trois formes de PHP."),
    qcm("php1-008", "1.2", "Pourquoi omet-on le `?>` final dans un fichier 100 % PHP ?", ["Pour ne pas envoyer par erreur des espaces ou lignes vides après", "Parce que PHP 8 l'interdit", "Pour que le script s'exécute plus vite", "Parce qu'il ferme le serveur"],
      "Tout ce qui suit `?>` est envoyé tel quel : une ligne vide oubliée part dans la page.\n- **Interdit** : non, c'est permis.\n- **Plus vite** : aucun effet sur la vitesse.\n- **Fermer le serveur** : non, il ferme seulement le bloc PHP."),
    trous("php1-009", "1.2", "[_]\n// affiche un message\necho \"Salut\"[_]", ["<?php", ";", "?>", "#include", "."], ["<?php", ";"],
      "Le script s'ouvre avec `<?php` et chaque instruction finit par `;`."),
    qcm("php1-010", "1.3", "Qu'affiche **la page** avec ce code ?\n```php\n<?php\necho \"A\\n\";\necho \"B\";\n```", ["`A B` sur une seule ligne", "`A` puis `B` sur deux lignes", "`A\\nB`", "Une erreur"],
      "Le `\\n` crée un retour à la ligne dans la **source** ; le navigateur le remplace par une espace.\n- **Deux lignes** : il faudrait `<br />`.\n- `A\\nB` : `\\n` entre guillemets doubles est bien interprété comme un retour à la ligne, il ne s'affiche pas tel quel.\n- **Erreur** : le code est correct."),
    saisie("php1-011", "1.3", "Quelle balise HTML faut-il écrire avec `echo` pour aller à la ligne dans la page ? (balise complète)", ["<br />", "<br/>", "<br>"],
      "`<br />` (ou `<br>`) est la balise de saut de ligne.", {motif: "<br\\s*/?>", exemple: "<br />"}),
    saisie("php1-012", "1.3", "Qu'affiche la page avec `echo \"Note : \", 15, \"/20\";` ?", ["Note : 15/20"], "`echo` colle les valeurs séparées par des virgules, sans rien ajouter entre elles : **Note : 15/20**.", {motif: "Note\\s*:\\s*15/20", exemple: "Note : 15/20"}),
    trous("php1-013", "1.3", "<?php\n[_] \"Bonjour[_]\";\necho \"Au revoir\";", ["echo", "<br />", "\\n", "printf", "print_r"], ["echo", "<br />"],
      "`echo` écrit, `<br />` fait passer « Au revoir » à la ligne dans la page (un `\\n` n'aurait changé que la source)."),
    qcm("php1-014", "1.4", "Après `php -S 127.0.0.1:8000`, quelle adresse ouvrir dans le navigateur ?", ["`http://localhost:8000`", "`http://php:8000`", "`file://index.php`", "`http://127.0.0.1`"],
      "Le serveur écoute sur ta machine (`localhost` = `127.0.0.1`), **port 8000**.\n- `php` n'est pas un nom de machine.\n- `file://` ouvre le fichier sans serveur : le PHP ne serait pas exécuté.\n- Sans `:8000`, le navigateur tente le port 80, où rien n'écoute."),
    qcm("php1-015", "1.4", "Où active-t-on une extension comme `pdo_mysql` ?", ["Dans `php.ini`", "Dans `index.php`", "Dans le navigateur", "Avec `php -v`"],
      "`php.ini` est le fichier de configuration de PHP (extensions, limites d'upload, de mémoire, de temps).\n- `index.php` est un script, pas la configuration.\n- Le navigateur n'a rien à voir avec PHP.\n- `php -v` affiche seulement la version."),
    saisie("php1-016", "1.4", "Quelle commande affiche la version de PHP installée ?", ["php -v"], "`php -v` (ou `php --version`).", {motif: "php\\s+(-v|--version)", exemple: "php -v"}),

    exo("php1-101", "1.3", "Ma première page", {origine: "cours",
      enonce: BLOC(but("écrire ta première page en PHP, avec un titre et deux lignes de texte."), rienRecu,
        fait("écrit un titre de niveau 1 (balise `<h1>`) contenant `[[TITRE]]` ;", "écrit `Bonjour [[PRENOM]]` puis passe à la ligne ;", "écrit `Bienvenue en PHP`."),
        affiche("dans la page, le titre puis deux lignes de texte."), sortieAttendue("[[TITRE]]\nBonjour [[PRENOM]]\nBienvenue en PHP")),
      guidage: "**Plan** : 1. ouvrir le script → 2. un `echo` par morceau → 3. `<br />` pour passer à la ligne dans la page.",
      etapes: [
        etape("Tout script commence par la même balise. Écris-la.", "Balise d'ouverture ?", re("<\\?php", "<?php", ""), "`<?php`", {indices: ["Elle commence par `<?`."]}),
        etape("Pour écrire un titre, on entoure le texte d'une balise HTML de titre de niveau 1. Écris l'instruction complète qui affiche le titre `[[TITRE]]`.", "Instruction pour le titre ?",
          re(`echo\\s*\\(?\\s*(["'])<h1>[[TITRE]]</h1>\\1\\s*\\)?\\s*;?`, `echo "<h1>[[TITRE]]</h1>";`), "`echo \"<h1>[[TITRE]]</h1>\";`", {indices: ["`echo \"…\";` avec la balise `<h1>…</h1>` dans les guillemets."]}),
        code("Écris le script complet :\n1. `<?php` ;\n2. `echo` du titre `<h1>[[TITRE]]</h1>` ;\n3. `echo \"Bonjour [[PRENOM]]<br />\";` ;\n4. `echo \"Bienvenue en PHP\";`.", "Écris le script complet.",
          `<?php\necho "<h1>[[TITRE]]</h1>";\necho "Bonjour [[PRENOM]]<br />";\necho "Bienvenue en PHP";`,
          [T()], {exige: [{motif: "<h1>", msg: "Le titre doit être dans une balise <h1>.", brut: true}, {motif: "<br\\s*/?>", msg: "Passe à la ligne dans la page avec <br />.", brut: true}],
          indices: ["Trois `echo`, un par morceau.", "Le `<br />` se met à la fin du texte « Bonjour … », dans les guillemets."], duree: 3, final: true}),
      ]}),
    exo("php1-102", "1.2", "Trouve les erreurs", {origine: "cours",
      enonce: BLOC(but("corriger un script qui ne s'exécute pas."), rienRecu, affiche("`Il fait [[T]] degrés` puis, à la ligne, `Bonne journée`."),
        "Le script :\n" + php(`<?php\necho "Il fait [[T]] degrés<br />"\necho "Bonne journée";`), corriger("une seule erreur empêche le script de s'exécuter. Trouve-la et corrige-la sans changer l'affichage.")),
      etapes: [
        etape("PHP refuse ce script avec une **Parse error**. Quel caractère manque-t-il, et à la fin de quelle ligne (2 ou 3) ? Réponds sous la forme `; ligne 2`.", "Caractère et ligne ?", re(";\\s*(,|\\s)?\\s*(ligne\\s*)?2", "; ligne 2"),
          "Il manque le `;` à la fin de la **ligne 2**. PHP signale l'erreur à la ligne 3, celle où il découvre un second `echo` inattendu.", {indices: ["Compare la fin de la ligne 2 et celle de la ligne 3."]}),
        code("Corrige le script : ajoute le caractère manquant, ne change rien d'autre.", "Corrige le script.", `<?php\necho "Il fait [[T]] degrés<br />";\necho "Bonne journée";`, [T()],
          {depart: `<?php\necho "Il fait [[T]] degrés<br />"\necho "Bonne journée";`, indices: ["Regarde la fin de la ligne 2.", "Ajoute `;` après le guillemet fermant de la ligne 2."], duree: 2, final: true}),
      ]}),
  ],
};

export default {
  banque: "php/php-1-premiers-pas.json", n: 6,
  items: {
    "php1-101": {tirer: R => ({TITRE: R.un(["Mon site", "Accueil", "Projet PHP", "BIC2", "Ma page"]), PRENOM: R.un(["Adam", "Léa", "Inès", "Hugo", "Sami", "Jade", "Noah"])})},
    "php1-102": {tirer: R => ({T: R.entre(-5, 35)})},
  },
};

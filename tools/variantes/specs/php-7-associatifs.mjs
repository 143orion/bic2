/* Chapitre 7 : Tableaux associatifs (Partie 1, slides 40-41). */
import {BLOC, but, recoit, rienRecu, fait, affiche, exemple, sortieAttendue, corriger, php, qcm, multi, saisie, trous, etape, ex, re, nb, code, exo, T} from "./php-outils.mjs";

export const chapitre = {
  id: "php-7-associatifs", module: "php", titre: "Tableaux associatifs", ordre: 7,
  sources: ["Partie 1 - Découverte du PHP (slides 40 et 41)"],
  tldr: [
    "`$t = ['cle' => 'valeur', 'cle2' => 10, 30 => 60];` : chaque **clé** (chaîne ou entier) est **unique** et donne une valeur. `$t['cle2']` vaut 10.",
    "Ajouter / modifier : `$t['nouvelle'] = …;` · supprimer : `unset($t['cle']);`.",
    "Clé absente → avertissement : teste avec `isset($t['k'])` (faux si la valeur est `null`) ou `array_key_exists('k', $t)`, ou lis avec `$t['k'] ?? défaut`.",
    "Parcours : `foreach ($t as $cle => $valeur)`. `array_keys`, `array_values`, `ksort` (par clé), `asort` / `arsort` (par valeur, en gardant les clés).",
    "Une liste d'enregistrements : `$eleves = [['nom' => 'Léa', 'moy' => 14], …]` → `$eleves[0]['nom']`.",
  ],
  notions: [
    {id: "7.1", titre: "Clé => valeur",
      corps: `Dans un tableau « normal », les cases sont numérotées 0, 1, 2… Dans un tableau **associatif**, c'est **toi** qui choisis les noms des cases : les **clés**.

${php(`<?php
$eleve = [
    'nom'    => 'Durand',
    'prenom' => 'Léa',
    'age'    => 19,
];
echo $eleve['prenom'];       // Léa
echo $eleve['age'] + 1;      // 20`)}

- La syntaxe est \`clé => valeur\` ; les paires sont séparées par des virgules.
- Une clé est une **chaîne** ou un **entier**, et elle est **unique** : écrire deux fois la même clé garde seulement la dernière valeur.
- On peut mélanger : \`['cle' => 'valeur', 'cle2' => 10, 30 => 60]\` ; ici \`$t[30]\` vaut 60.

### Pourquoi c'est pratique
Le nom de la case dit ce qu'elle contient : \`$eleve['age']\` est bien plus clair que \`$eleve[2]\`. Tu en utilises déjà : \`$_GET\` et \`$_POST\` sont des tableaux associatifs (clé = nom du paramètre).

> **Depuis le C** : c'est comme une \`struct\` (des champs nommés), mais créée à la volée, sans déclarer de type, et dont on peut ajouter des champs à tout moment.

> **Piège** : les guillemets autour de la clé : \`$eleve['nom']\`. Sans guillemets (\`$eleve[nom]\`), PHP cherche une **constante** \`nom\` → erreur.`,
      rec: "Un tableau range des valeurs dans des cases (chapitre 6.1). `$_GET['nom']` (chapitre 3.3) lisait déjà une case par son nom.",
      alt: "Un tableau indexé est une rangée de casiers numérotés ; un tableau associatif est un vestiaire où chaque casier porte une étiquette écrite à la main (« nom », « âge »…). On retrouve un objet par son étiquette.",
      pre: ["6.1"],
      ecrans: [
        {titre: "Des cases nommées", texte: "```php\n<?php\n$prix = ['café' => 1.2, 'thé' => 1.5];\necho $prix['thé'];   // 1.5\n```"},
        {titre: "La flèche =>", texte: "`'clé' => valeur` relie une clé à sa valeur, dans la déclaration du tableau."},
        {titre: "Clés uniques", texte: "```php\n<?php\n$t = ['x' => 1, 'x' => 2];\n// $t vaut ['x' => 2]\n```\nLa seconde écrase la première."},
        {titre: "Tu en connais déjà", texte: "Avec `?ville=Lyon`, `$_GET` vaut `['ville' => 'Lyon']` : un tableau associatif."},
      ],
      check: {enonce: "Avec `$t = ['a' => 5, 'b' => 8, 3 => 2];`, que vaut `$t['b']` ?", choix: ["8", "5", "2", "une erreur"], verif: {attendu: [0]},
        explication: "La clé `'b'` est associée à 8.\n- 5 : clé `'a'`.\n- 2 : clé `3`.\n- La clé existe : pas d'erreur."}},

    {id: "7.2", titre: "Ajouter, modifier, tester, supprimer",
      corps: `${php(`<?php
$stock = ['stylo' => 12, 'gomme' => 5];
$stock['cahier'] = 30;        // ajoute une clé
$stock['stylo'] = 10;         // modifie
$stock['gomme'] += 3;         // 8
unset($stock['gomme']);       // supprime`)}

### Une clé absente
Lire \`$stock['regle']\` (absente) donne *Warning: Undefined array key "regle"*. Trois façons de s'en protéger :
| Écriture | Vrai / renvoie… |
|---|---|
| \`isset($t['k'])\` | vrai si la clé existe **et** ne vaut pas \`null\` |
| \`array_key_exists('k', $t)\` | vrai si la clé existe (même avec \`null\`) |
| \`$t['k'] ?? 0\` | la valeur, ou 0 si absente |

${php(`<?php
$produit = $_GET['p'] ?? '';
if (isset($stock[$produit])) {
    echo "Il reste " . $stock[$produit];
} else {
    echo "Produit inconnu";
}`)}

### Compter avec un tableau associatif
Une technique très utilisée : une clé par élément rencontré, la valeur sert de compteur.
${php(`<?php
$compte = [];
foreach (['le', 'chat', 'le'] as $mot) {
    $compte[$mot] = ($compte[$mot] ?? 0) + 1;
}
// ['le' => 2, 'chat' => 1]`)}

> **Piège** : \`isset\` renvoie **faux** pour une clé dont la valeur est \`null\`. Si \`null\` est une valeur possible, utilise \`array_key_exists\`.`,
      rec: "`unset` supprime une case (6.4), `??` donne une valeur par défaut (3.4), `+=` ajoute à une valeur (2.6).",
      alt: "Le vestiaire : on peut ajouter un casier avec une nouvelle étiquette, changer son contenu, ou le démonter (`unset`). Avant d'ouvrir un casier, on vérifie que l'étiquette existe (`isset`).",
      pre: ["7.1", "3.4"],
      ecrans: [
        {titre: "Ajouter, modifier", texte: "```php\n<?php\n$age = ['Léa' => 19];\n$age['Tom'] = 20;   // ajout\n$age['Léa'] = 20;   // modification\n```\nMême écriture : la clé existe ou non."},
        {titre: "Supprimer", texte: "`unset($age['Tom']);` retire la clé et sa valeur."},
        {titre: "Tester avant de lire", texte: "```php\n<?php\nif (isset($age['Zoé'])) {\n    echo $age['Zoé'];\n} else {\n    echo \"inconnue\";\n}\n```"},
        {titre: "Valeur par défaut", texte: "`$age['Zoé'] ?? 0` vaut 0 si la clé manque, sans avertissement."},
        {titre: "Compter", texte: "```php\n<?php\n$c[$mot] = ($c[$mot] ?? 0) + 1;\n```\nPremière rencontre : 0 + 1. Les suivantes : on ajoute 1."},
      ],
      check: {enonce: "Avec `$t = ['a' => null];`, que vaut `isset($t['a'])` ?", choix: ["`false`", "`true`", "une erreur", "`null`"], verif: {attendu: [0]},
        explication: "`isset` est faux si la valeur est `null`, même si la clé existe.\n- `true` : c'est la réponse de `array_key_exists('a', $t)`.\n- `isset` ne provoque jamais d'avertissement et renvoie un booléen."}},

    {id: "7.3", titre: "Parcourir : foreach clé => valeur",
      corps: `Pour parcourir un tableau associatif, \`foreach\` donne **la clé et la valeur** à chaque tour :

${php(`<?php
$notes = ['maths' => 14, 'php' => 17, 'anglais' => 11];
foreach ($notes as $matiere => $note) {
    echo "$matiere : $note<br />";
}
// maths : 14
// php : 17
// anglais : 11`)}

- \`$matiere\` reçoit la **clé**, \`$note\` la **valeur** (les noms sont libres).
- L'ordre est celui **d'insertion** des clés.
- Si seule la valeur compte : \`foreach ($notes as $note)\`.

### Fonctions utiles
| Fonction | Rôle |
|---|---|
| \`array_keys($t)\` | tableau des clés |
| \`array_values($t)\` | tableau des valeurs |
| \`ksort($t)\` / \`krsort($t)\` | trie **par clé** |
| \`asort($t)\` / \`arsort($t)\` | trie **par valeur** en **gardant** les clés |
| \`count\`, \`array_sum\`, \`max\`… | marchent aussi |

> **Piège** : \`sort\` sur un tableau associatif **perd les clés** (elles deviennent 0, 1, 2…). Pour trier par valeur en gardant les clés : \`asort\` / \`arsort\`.`,
      rec: "`foreach ($t as $i => $v)` existait déjà pour les tableaux indexés (6.2) ; ici l'indice est une clé nommée.",
      alt: "À chaque tour, `foreach` te tend un casier ouvert : tu lis l'étiquette (la clé) et tu prends l'objet (la valeur).",
      pre: ["7.1", "6.2"],
      ecrans: [
        {titre: "Clé et valeur", texte: "```php\n<?php\nforeach ($prix as $produit => $p) {\n    echo \"$produit coûte $p €<br />\";\n}\n```"},
        {titre: "Ordre d'insertion", texte: "Les paires sortent dans l'ordre où elles ont été ajoutées au tableau."},
        {titre: "Trier par valeur", texte: "```php\n<?php\n$notes = ['a' => 12, 'b' => 18];\narsort($notes);   // ['b' => 18, 'a' => 12]\n```\nLes clés suivent leur valeur."},
        {titre: "Trier par clé", texte: "`ksort($t)` range les clés par ordre alphabétique (ou croissant)."},
        {titre: "Le piège sort", texte: "`sort($notes)` donnerait `[0 => 12, 1 => 18]` : les noms des matières sont perdus."},
      ],
      check: {enonce: "Quelle fonction trie un tableau associatif **par valeur décroissante** en gardant les clés ?", choix: ["`arsort`", "`rsort`", "`krsort`", "`asort`"], verif: {attendu: [0]},
        explication: "`arsort` : a = associatif (clés gardées), r = reverse (décroissant).\n- `rsort` perd les clés.\n- `krsort` trie par clé.\n- `asort` trie par valeur croissante."}},

    {id: "7.4", titre: "Listes d'enregistrements",
      corps: `On combine les deux sortes de tableaux pour décrire **plusieurs** éléments qui ont les mêmes champs : un tableau **indexé** de tableaux **associatifs**.

${php(`<?php
$eleves = [
    ['nom' => 'Léa', 'moy' => 14.5],
    ['nom' => 'Tom', 'moy' => 8],
    ['nom' => 'Inès', 'moy' => 12],
];
echo $eleves[1]['nom'];            // Tom
foreach ($eleves as $e) {
    if ($e['moy'] >= 10) {
        echo $e['nom'] . " est admis<br />";
    }
}`)}

- \`$eleves[1]\` est un tableau associatif ; \`$eleves[1]['nom']\` en lit un champ.
- Ajouter un élève : \`$eleves[] = ['nom' => 'Zoé', 'moy' => 16];\`.
- C'est la forme que prendront les lignes d'une base de données au chapitre Symfony.

### Construire à partir d'un fichier
Avec \`explode\`, chaque ligne \`Durand;Lea;2005-11-02\` devient un enregistrement :
${php(`<?php
$p = explode(';', 'Durand;Lea;2005-11-02');
$personne = ['nom' => $p[0], 'prenom' => $p[1], 'naissance' => $p[2]];`)}
On peut alors chercher **par champ précis** : \`$personne['prenom'] === 'Lea'\` (plus de faux positif « Leane »).

> **Astuce** : dans une chaîne entre guillemets doubles, entoure l'accès d'accolades : \`"Bonjour {$e['nom']}"\`.`,
      rec: "Tableau de tableaux (matrice, 6.6) : `$m[$i][$j]`. Ici la 2e dimension a des clés nommées : `$eleves[$i]['nom']`.",
      alt: "C'est un classeur : chaque fiche (indexée 0, 1, 2…) contient les mêmes rubriques nommées (nom, moyenne). `foreach` feuillette le classeur fiche par fiche.",
      pre: ["7.3", "6.6", "6.3"],
      ecrans: [
        {titre: "Une fiche par élève", texte: "```php\n<?php\n$eleves = [\n    ['nom' => 'Léa', 'moy' => 14],\n    ['nom' => 'Tom', 'moy' => 8],\n];\n```"},
        {titre: "Lire un champ", texte: "`$eleves[0]['nom']` : fiche 0, rubrique nom → Léa."},
        {titre: "Parcourir", texte: "```php\n<?php\nforeach ($eleves as $e) {\n    echo $e['nom'] . \" : \" . $e['moy'] . \"<br />\";\n}\n```"},
        {titre: "Filtrer", texte: "Un `if` dans la boucle : `if ($e['moy'] >= 10) { … }` ne garde que les admis."},
        {titre: "Dans une chaîne", texte: "`\"Bonjour {$e['nom']}\"` : les accolades permettent d'écrire l'accès complet dans des guillemets doubles."},
      ],
      check: {enonce: "Avec `$e = [['nom' => 'Léa'], ['nom' => 'Tom']];`, comment lire « Tom » ?", choix: ["`$e[1]['nom']`", "`$e['nom'][1]`", "`$e['Tom']`", "`$e[2]['nom']`"], verif: {attendu: [0]},
        explication: "D'abord la fiche (indice 1), puis la rubrique `'nom'`.\n- `$e['nom'][1]` : l'ordre est inversé.\n- `'Tom'` est une valeur, pas une clé.\n- L'indice 2 n'existe pas."}},
  ],
  items: [
    saisie("php7-001", "7.1", "Avec `$prix = ['café' => [[C]], 'thé' => [[T]], 'jus' => [[J]]];`, que vaut `$prix['thé']` ?", ["[[T]]"], "La clé `'thé'` donne **[[T]]**.", {num: "[[T]]"}),
    qcm("php7-002", "7.1", "Que contient `$t` après `$t = ['x' => 1, 'y' => 2, 'x' => 3];` ?", ["`['x' => 3, 'y' => 2]`", "`['x' => 1, 'y' => 2, 'x' => 3]`", "`['x' => 1, 'y' => 2]`", "une erreur"],
      "Les clés sont uniques : la 2e valeur de `'x'` écrase la 1re (la position reste celle de la 1re).\n- Deux `'x'` : impossible.\n- Ce n'est pas une erreur."),
    multi("php7-003", "7.1", "Coche les clés valides pour un tableau associatif PHP.", ["`'nom'`", "`42`", "`'date de naissance'`", "`[1, 2]`"], [0, 1, 2],
      "Une clé est une chaîne (même avec des espaces) ou un entier. Un tableau ne peut pas servir de clé."),
    trous("php7-004", "7.1", "<?php\n$eleve = ['nom' [_] 'Roy', 'age' [_] 19];\necho $eleve[[_]];   // Roy", ["=>", "=>", "'nom'", "nom", "->"], ["=>", "=>", "'nom'"],
      "`clé => valeur` dans la déclaration ; la clé entre guillemets pour la lire."),
    qcm("php7-005", "7.2", "Comment ajouter la clé `'tel'` avec la valeur `'0601'` à `$contact` ?", ["`$contact['tel'] = '0601';`", "`$contact[] = 'tel' => '0601';`", "`add($contact, 'tel', '0601');`", "`$contact->tel = '0601';`"],
      "On affecte directement la nouvelle clé.\n- `$contact[] = …` ajoute avec un indice numérique, et `=>` n'a rien à faire là.\n- `add` n'existe pas.\n- `->` sert aux objets (chapitre 10)."),
    saisie("php7-006", "7.2", "Avec `$s = ['a' => [[A]], 'b' => [[B]]]; $s['a'] += [[K]]; $s['c'] = 1;`, que vaut `array_sum($s)` ?", ["[[R]]"], "`a` devient [[A2]], on ajoute `c` = 1 : [[A2]] + [[B]] + 1 = **[[R]]**.", {num: "[[R]]"}),
    qcm("php7-007", "7.2", "Quelle expression lit `$t['k']` sans avertissement, avec 0 si la clé manque ?", ["`$t['k'] ?? 0`", "`$t['k'] || 0`", "`isset($t['k'])`", "`$t['k'] ?: 0`"],
      "`??` donne une valeur par défaut pour une clé absente.\n- `||` renvoie un booléen.\n- `isset` renvoie vrai/faux, pas la valeur.\n- `?:` lit d'abord la clé : avertissement si elle manque."),
    saisie("php7-008", "7.2", "Que contient `$c` après ce code ? (forme `mot => nombre`, séparés par des virgules, dans l'ordre)\n```php\n<?php\n$c = [];\nforeach (explode(' ', '[[PHR]]') as $m) {\n    $c[$m] = ($c[$m] ?? 0) + 1;\n}\n```", ["[[R]]"],
      "Une clé par mot, la valeur compte ses apparitions : **[[R]]**.", {motif: "\\[?\\s*[[RM]]\\s*\\]?", exemple: "[[R]]"}),
    qcm("php7-009", "7.3", "Dans `foreach ($t as $a => $b)`, que contient `$a` ?", ["la clé", "la valeur", "l'indice numérique seulement", "le tableau entier"],
      "Avant `=>` : la clé ; après : la valeur. Pour un tableau associatif, la clé peut être une chaîne."),
    saisie("php7-010", "7.3", "Qu'affiche ce code ?\n```php\n<?php\n$t = [[TAB]];\nforeach ($t as $k => $v) {\n    echo $k . $v;\n}\n```", ["[[R]]"], "Chaque tour colle la clé et la valeur, dans l'ordre d'insertion : **[[R]]**.", {motif: "[[R]]", exemple: "[[R]]", flags: ""}),
    qcm("php7-011", "7.3", "Que devient `['a' => 3, 'b' => 1]` après `sort()` ?", ["`[0 => 1, 1 => 3]`", "`['b' => 1, 'a' => 3]`", "`['a' => 3, 'b' => 1]`", "`['a' => 1, 'b' => 3]`"],
      "`sort` trie les valeurs et **renumérote** : les clés sont perdues.\n- `['b' => 1, 'a' => 3]` : résultat de `asort`."),
    saisie("php7-012", "7.3", "Avec `$t = [[TAB]];`, que donne `implode(',', array_keys($t))` ?", ["[[K]]"], "`array_keys` renvoie les clés dans l'ordre : **[[K]]**.", {motif: "[[K]]", exemple: "[[K]]", flags: ""}),
    saisie("php7-013", "7.4", "Avec `$e = [['nom' => '[[N0]]', 'moy' => [[M0]]], ['nom' => '[[N1]]', 'moy' => [[M1]]]];`, que vaut `$e[1]['moy']` ?", ["[[M1]]"], "Fiche 1, rubrique `moy` : **[[M1]]**.", {num: "[[M1]]"}),
    trous("php7-014", "7.4", "<?php\nforeach ($eleves [_] $e) {\n    if ($e[[_]] >= 10) {\n        echo $e['nom'];\n    }\n}", ["as", "'moy'", "=>", "moy", "in"], ["as", "'moy'"],
      "Chaque `$e` est une fiche ; on lit sa rubrique `'moy'` (entre guillemets)."),
    qcm("php7-015", "7.4", "Quelle écriture affiche le nom dans une chaîne entre guillemets doubles ?", ["`\"Bonjour {$e['nom']}\"`", "`\"Bonjour $e['nom']\"`", "`'Bonjour {$e['nom']}'`", "`\"Bonjour $e[nom]\"` est interdite"],
      "Les accolades permettent l'accès complet dans des guillemets doubles.\n- `$e['nom']` sans accolades dans `\"…\"` : erreur de syntaxe.\n- Guillemets simples : pas de remplacement.\n- `\"$e[nom]\"` est en fait permis (forme simplifiée), mais moins lisible."),

    exo("php7-101", "7.2", "Carte des prix", {origine: "cours",
      enonce: BLOC(but("chercher un produit dans un tableau associatif de prix."), recoit("`$_GET['p']` : le nom d'un produit (peut manquer)"),
        fait("déclare `$prix = ['café' => 1.2, 'thé' => 1.5, 'croissant' => 0.9, 'jus' => 2.5];` ;", "lit le produit demandé (chaîne vide s'il manque) ;", "si le produit existe dans `$prix`, affiche son prix, sinon un message."),
        affiche("`[produit] : [prix] €` ou `Produit inconnu`."), exemple("p=[[P]]", "[[P]] : [[PX]] €")),
      guidage: "**Plan** : le tableau → `$p = $_GET['p'] ?? '';` → `if (isset($prix[$p]))` → deux `echo`.",
      etapes: [
        etape("Écris la condition qui vérifie que la clé `$p` existe dans `$prix`.", "Condition ?", re(`isset\\s*\\(\\s*\\$prix\\[\\s*\\$p\\s*\\]\\s*\\)|array_key_exists\\s*\\(\\s*\\$p\\s*,\\s*\\$prix\\s*\\)`, "isset($prix[$p])", ""), "`isset($prix[$p])` (ou `array_key_exists($p, $prix)`).", {indices: ["La fonction qui teste « existe et n'est pas null »."]}),
        code("Écris le script :\n1. le tableau `$prix` ;\n2. `$p = $_GET['p'] ?? '';` ;\n3. si `isset($prix[$p])` : `echo $p . \" : \" . $prix[$p] . \" €\";` ;\n4. sinon `echo \"Produit inconnu\";`.", "Écris le script complet.",
          `<?php\n$prix = ['café' => 1.2, 'thé' => 1.5, 'croissant' => 0.9, 'jus' => 2.5];\n$p = $_GET['p'] ?? '';\nif (isset($prix[$p])) {\n    echo htmlspecialchars($p) . " : " . $prix[$p] . " €";\n} else {\n    echo "Produit inconnu";\n}`,
          [T({get: {p: "[[P]]"}}), T({get: {p: "pizza"}}), T({nom: "sans paramètre"}), T({get: {p: "[[P2]]"}})],
          {exige: [{motif: "isset\\s*\\(|array_key_exists\\s*\\(", msg: "Vérifie que le produit existe avant de lire son prix."}], indices: ["Le `??` évite l'avertissement quand `p` manque.", "`if (isset($prix[$p])) { … } else { … }`"], duree: 4}),
      ]}),
    exo("php7-102", "7.2", "Compter les mots", {origine: "cours",
      enonce: BLOC(but("compter combien de fois chaque mot apparaît dans une phrase."), recoit("`$_GET['phrase']` : des mots en minuscules séparés par des espaces"),
        fait("découpe la phrase en mots ;", "compte chaque mot dans un tableau associatif `mot => nombre` ;", "trie par nombre décroissant **en gardant les mots** (`arsort`)."),
        affiche("une ligne par mot : `mot : nombre`."), exemple("phrase=[[PHR]]", "[[PAGE]]")),
      guidage: "**Plan** : `explode(' ', …)` → `foreach` avec `$c[$m] = ($c[$m] ?? 0) + 1;` → `arsort($c);` → `foreach ($c as $mot => $n)`.\n\n**Piège** : `rsort` perdrait les mots (les clés).",
      etapes: [
        etape("Écris l'instruction qui ajoute 1 au compteur du mot `$m` dans `$c`, même si `$m` n'y est pas encore.", "Instruction ?", re(`\\$c\\[\\s*\\$m\\s*\\]\\s*=\\s*\\(\\s*\\$c\\[\\s*\\$m\\s*\\]\\s*\\?\\?\\s*0\\s*\\)\\s*\\+\\s*1\\s*;?`, "$c[$m] = ($c[$m] ?? 0) + 1;", ""),
          "`$c[$m] = ($c[$m] ?? 0) + 1;` : 0 si le mot est nouveau, sinon son compteur, plus 1.", {indices: ["Utilise `??` pour partir de 0.", "`($c[$m] ?? 0) + 1`"], duree: 0.8}),
        etape("Quelle fonction trie `$c` par valeur décroissante en gardant les clés ?", "Fonction ?", ex(["arsort", "arsort()", "arsort($c)", "arsort($c);"]), "`arsort` : a = garde les clés, r = décroissant.", {indices: ["Le tri « associatif » et « reverse »."]}),
        code("Écris le script :\n1. `$mots = explode(' ', $_GET['phrase']);` ;\n2. `$c = [];` et la boucle de comptage ;\n3. `arsort($c);` ;\n4. `foreach ($c as $mot => $n)` : `echo $mot . \" : \" . $n . \"<br />\";`.", "Écris le script complet.",
          `<?php\n$mots = explode(' ', $_GET['phrase']);\n$c = [];\nforeach ($mots as $m) {\n    $c[$m] = ($c[$m] ?? 0) + 1;\n}\narsort($c);\nforeach ($c as $mot => $n) {\n    echo $mot . " : " . $n . "<br />";\n}`,
          [T({get: {phrase: "[[PHR]]"}}), T({get: {phrase: "un deux deux trois trois trois"}})],
          {exige: [{motif: "arsort\\s*\\(", msg: "Trie avec arsort pour garder les mots."}], interdit: [{motif: "array_count_values", msg: "Compte toi-même avec une boucle (array_count_values ferait tout à ta place)."}],
            indices: ["Deux boucles : une pour compter, une pour afficher, avec `arsort` entre les deux.", "`foreach ($c as $mot => $n) { echo $mot . \" : \" . $n . \"<br />\"; }`"], duree: 5}),
      ]}),
    exo("php7-103", "7.4", "Liste des admis", {origine: "cours",
      enonce: BLOC(but("filtrer une liste d'élèves décrite par des tableaux associatifs."), recoit("`$_GET['seuil']` : la moyenne minimale pour être admis (entier)"),
        fait("déclare la liste `$eleves = [['nom' => 'Léa', 'moy' => 14.5], ['nom' => 'Tom', 'moy' => 8], ['nom' => 'Inès', 'moy' => 12], ['nom' => 'Hugo', 'moy' => 10], ['nom' => 'Zoé', 'moy' => 17]];` ;", "garde les élèves dont la moyenne est **supérieure ou égale** au seuil ;", "les compte."),
        affiche("le nom et la moyenne de chaque admis (`Léa (14.5)`), un par ligne, puis `[n] admis`."), exemple("seuil=[[S]]", "[[PAGE]]")),
      guidage: "**Plan** : la liste → `$seuil = (int) $_GET['seuil'];` → `foreach ($eleves as $e)` → `if ($e['moy'] >= $seuil)` → afficher et compter.",
      etapes: [
        etape("Dans la boucle `foreach ($eleves as $e)`, écris la condition « admis ».", "Condition ?", re(`\\$e\\[\\s*(['"])moy\\1\\s*\\]\\s*>=\\s*\\$seuil`, "$e['moy'] >= $seuil", ""), "`$e['moy'] >= $seuil` : la rubrique `moy` de la fiche courante.", {indices: ["`$e` est une fiche : lis sa rubrique `'moy'`."]}),
        etape("Avec un seuil de [[S]], combien d'élèves sont admis ?", "Nombre d'admis ?", nb("[[NA]]"), "**[[NA]]** élève(s) ont au moins [[S]].", {indices: ["Moyennes : 14.5, 8, 12, 10, 17."]}),
        code("Écris le script :\n1. la liste `$eleves` (copie-la de l'énoncé) ;\n2. `$seuil = (int) $_GET['seuil'];` et `$n = 0;` ;\n3. la boucle : si admis, `echo $e['nom'] . \" (\" . $e['moy'] . \")<br />\";` et `$n++;` ;\n4. `echo $n . \" admis\";`.", "Écris le script complet.",
          `<?php\n$eleves = [['nom' => 'Léa', 'moy' => 14.5], ['nom' => 'Tom', 'moy' => 8], ['nom' => 'Inès', 'moy' => 12], ['nom' => 'Hugo', 'moy' => 10], ['nom' => 'Zoé', 'moy' => 17]];\n$seuil = (int) $_GET['seuil'];\n$n = 0;\nforeach ($eleves as $e) {\n    if ($e['moy'] >= $seuil) {\n        echo $e['nom'] . " (" . $e['moy'] . ")<br />";\n        $n++;\n    }\n}\necho $n . " admis";`,
          [T({get: {seuil: "[[S]]"}}), T({get: {seuil: "20"}}), T({get: {seuil: "0"}})],
          {indices: ["`$e['nom']` et `$e['moy']` dans la boucle.", "Le compteur s'affiche après la boucle."], duree: 5}),
      ]}),
  ],
};

const PRIX = {"café": 1.2, "thé": 1.5, "croissant": 0.9, "jus": 2.5};
const MOYS = [14.5, 8, 12, 10, 17], NOMS = ["Léa", "Tom", "Inès", "Hugo", "Zoé"];
export default {
  banque: "php/php-7-associatifs.json", n: 6,
  items: {
    "php7-001": {tirer: R => ({C: R.un([1.2, 1.1, 1.3]), T: R.un([1.5, 1.8, 2, 2.2]), J: R.un([2.5, 3, 2.8])})},
    "php7-006": {tirer: R => ({A: R.entre(2, 20), B: R.entre(2, 20), K: R.entre(1, 9)}), deriver: v => ({A2: v.A + v.K, R: v.A + v.K + v.B + 1})},
    "php7-008": {tirer: R => { const m = R.melange(["le", "chat", "dort", "la", "nuit"]).slice(0, 3); const ph = [m[0], m[1], m[0], m[2], m[0], m[1]].slice(0, R.entre(4, 6));
        const c = {}; ph.forEach(x => c[x] = (c[x] || 0) + 1); const ent = Object.entries(c);
        return {PHR: ph.join(" "), R: ent.map(([k, n]) => `${k} => ${n}`).join(", "), RM: ent.map(([k, n]) => `'?${k}'?\\s*=>\\s*${n}`).join("\\s*,\\s*")}; }},
    "php7-010": {tirer: R => { const k = R.melange(["a", "b", "c", "x", "y"]).slice(0, 3), v = k.map(() => R.entre(1, 9));
        return {TAB: "[" + k.map((x, i) => `'${x}' => ${v[i]}`).join(", ") + "]", R: k.map((x, i) => x + v[i]).join("")}; }},
    "php7-012": {tirer: R => { const k = R.melange(["nom", "age", "ville", "tel", "mail"]).slice(0, 3);
        return {TAB: "[" + k.map(x => `'${x}' => ${R.entre(1, 9)}`).join(", ") + "]", K: k.join(",")}; }},
    "php7-013": {tirer: R => { const [N0, N1] = R.melange(NOMS); return {N0, N1, M0: R.entre(6, 18), M1: R.entre(6, 18)}; }},
    "php7-101": {tirer: R => { const k = R.melange(Object.keys(PRIX)); return {P: k[0], PX: PRIX[k[0]], P2: k[1]}; }},
    "php7-102": {tirer: R => { const m = R.melange(["php", "code", "web", "page", "site"]).slice(0, 3); const ph = R.melange([m[0], m[0], m[0], m[1], m[1], m[2]]);
        const c = {}; ph.forEach(x => c[x] = (c[x] || 0) + 1); const tri = Object.entries(c).sort((a, b) => b[1] - a[1]);
        return {PHR: ph.join(" "), PAGE: tri.map(([k, n]) => `${k} : ${n}`).join("\n")}; }},
    "php7-103": {tirer: R => ({S: R.un([9, 10, 11, 12, 13, 15])}), deriver: v => { const a = NOMS.map((n, i) => [n, MOYS[i]]).filter(x => x[1] >= v.S);
        return {NA: a.length, PAGE: a.map(([n, m]) => `${n} (${m})`).concat([a.length + " admis"]).join("\n")}; }},
  },
};

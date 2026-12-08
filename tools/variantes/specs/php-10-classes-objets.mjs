/* Chapitre 10 : Classes et objets (Partie 2, slides 56 à 82). */
import {BLOC, but, recoit, rienRecu, fait, affiche, laClasse, exemple, sortieAttendue, corriger, php, qcm, multi, saisie, trous, etape, ex, re, nb, code, exo, T} from "./php-outils.mjs";

const CAR = `class Car
{
    // Attributs (member variables)
    private int $m_color;
    private int $m_maxspeed;
    private int $m_speed = 0;
    private string $m_model = "";

    // Constructeur avec paramètres
    function __construct(int $color, int $maxspeed, string $model) {
        $this->m_color = $color;
        $this->m_maxspeed = $maxspeed;
        $this->m_model = $model;
    }

    // Getters et setters
    public function getColor(): int { return $this->m_color; }
    public function getModel(): string { return $this->m_model; }
    public function setColor(int $color): void { $this->m_color = $color; }
}`;

export const chapitre = {
  id: "php-10-classes-objets", module: "php", titre: "Classes et objets", ordre: 10,
  sources: ["Partie 2 - Découverte du PHP orienté objet (slides 56 à 82)"],
  tldr: [
    "`class Car { private int $m_speed = 0; public function accelerate(): void { … } }` : nom en **Majuscule**, attributs **privés** et **typés**, préfixés `m_` ; méthodes en **minuscule**.",
    "`$c = new Car(…);` crée un objet ; `$c->accelerate();` appelle une méthode ; dans la classe, `$this->m_speed` désigne l'attribut de **cet** objet.",
    "Constructeur `__construct(…)` : **un seul** en PHP (par défaut ou avec paramètres), **jamais** de type de retour. Destructeur `__destruct()` : sans paramètre, libère les ressources.",
    "Getter `getX(): type { return $this->m_x; }` (renvoie toujours une valeur) · setter `setX(type $v): void` (vérifie avant de modifier). Les méthodes passent par les accesseurs.",
    "`$this` = l'objet courant (une méthode peut `return $this;`) ; `self::$s_compteur` pour un attribut **statique** (partagé par tous les objets, préfixe `s_`).",
    "Composition en code : un attribut qui contient un autre objet (`Ligne` a deux `Point`).",
  ],
  notions: [
    {id: "10.1", titre: "Déclarer une classe",
      corps: `${php(`<?php
${CAR}`)}

### Les règles de la déclaration
- Mot-clé **\`class\`**, puis le nom avec une **première lettre en MAJUSCULE**. Le \`;\` après l'accolade fermante est facultatif.
- **Attributs** : visibilité (\`private\`), **type** (\`int\`, \`string\`…), nom **préfixé par \`m_\`** (pour *member*), valeur par défaut éventuelle.
- **Partie privée** (\`private\`) : accessible **uniquement à l'intérieur** de la classe → on y met les attributs (encapsulation).
- **Partie publique** (\`public\`) : accessible **à l'intérieur et à l'extérieur** → constructeurs, destructeur, méthodes, accesseurs.

### Les bonnes pratiques du cours
| | Convention |
|---|---|
| A | première lettre en **majuscule** pour le nom des classes |
| B | attributs préfixés par **\`m_\`** |
| C | variables statiques préfixées par **\`s_\`** |
| D | première lettre en **minuscule** pour les méthodes |
| E | noms clairs et courts |
| F | libérer les ressources (fichiers…) dans le destructeur |

> **Depuis le C** : pas de fichier \`.h\` séparé : la classe déclare et définit ses méthodes au même endroit.

> **Piège** : ne pas oublier le **type** de l'attribut (\`private int $m_speed\`) : le cours y insiste.`,
      rec: "Encapsulation et visibilité `+ - #` (chapitre 9.2 et 9.3) ; une méthode est une fonction typée (8.4) écrite dans la classe.",
      alt: "La classe est la fiche technique d'un modèle de voiture : on y écrit quelles pièces elle a (attributs) et quels boutons elle offre (méthodes). Rien ne roule encore : il faut fabriquer une voiture (`new`).",
      pre: ["9.3", "8.4"],
      ecrans: [
        {titre: "Le squelette", texte: "```php\n<?php\nclass Car\n{\n}\n```\n`class` et un nom en Majuscule."},
        {titre: "Des attributs privés", texte: "```php\n<?php\nclass Car {\n    private int $m_speed = 0;\n    private string $m_model = \"\";\n}\n```\nVisibilité, type, `$m_nom`, valeur par défaut."},
        {titre: "Des méthodes publiques", texte: "```php\n<?php\nclass Car {\n    private int $m_speed = 0;\n    public function getSpeed(): int {\n        return $this->m_speed;\n    }\n}\n```"},
        {titre: "Les conventions", texte: "Classe en Majuscule, méthode en minuscule, attribut `m_`, statique `s_`."},
      ],
      check: {enonce: "Quelle déclaration d'attribut respecte les conventions du cours ?", choix: ["`private int $m_speed = 0;`", "`public $speed;`", "`private $Speed;`", "`int m_speed = 0;`"], verif: {attendu: [0]},
        explication: "Privé, typé, préfixé `m_`.\n- `public` casse l'encapsulation, et le type manque.\n- `$Speed` : ni type ni préfixe.\n- Il manque la visibilité et le `$`."}},

    {id: "10.2", titre: "Créer un objet : new, -> et $this",
      corps: `### Créer : new
${php(`<?php
$mercedes = new Car(3, 250, "Classe A");   // appelle le constructeur
$clio = new Car(1, 180, "Clio");          // un 2e objet, indépendant`)}

### Utiliser : la flèche ->
On appelle une méthode **sur** un objet avec \`->\` :
${php(`<?php
echo $mercedes->getModel();     // Classe A
$clio->setColor(5);
echo $clio->getColor();         // 5 ; $mercedes n'a pas changé`)}

### Dans la classe : $this
\`$this\` désigne **l'objet sur lequel la méthode est appelée**. \`$this->m_model\` = « l'attribut \`m_model\` de **cet** objet-ci » :
- dans \`$mercedes->getModel()\`, \`$this\` est \`$mercedes\` ;
- dans \`$clio->getModel()\`, \`$this\` est \`$clio\`.

> **Piège** : \`$this->m_model\` **sans \`$\`** devant \`m_model\`. Écrire \`$this->$m_model\` cherche un attribut dont le nom est **dans** la variable \`$m_model\`.

> **Piège** : depuis l'extérieur, \`echo $mercedes->m_model;\` provoque une erreur fatale *Cannot access private property* : c'est l'encapsulation qui protège l'attribut.

> **Depuis le C** : \`->\` rappelle l'accès à un champ via un pointeur de structure (\`p->x\`). En PHP, une variable objet se comporte comme une **référence** : \`$b = $a;\` ne copie pas l'objet, les deux variables désignent **le même**.`,
      rec: "`new Car(…)` appelle le constructeur (10.3) ; les attributs privés ne sont visibles que dans la classe (10.1).",
      alt: "`new` sort une voiture de l'usine. `->` est la main qui appuie sur un bouton de **cette** voiture. `$this`, c'est la voiture qui parle d'elle-même : « mon compteur, mon modèle ».",
      pre: ["10.1"],
      ecrans: [
        {titre: "new", texte: "```php\n<?php\n$v = new Car(1, 180, \"Clio\");\n```\nCrée un objet et exécute le constructeur."},
        {titre: "La flèche", texte: "```php\n<?php\necho $v->getModel();\n```\nAppelle la méthode `getModel` **de** `$v`."},
        {titre: "$this", texte: "Dans `getModel`, `$this->m_model` vaut le modèle de l'objet sur lequel on a appelé la méthode."},
        {titre: "Deux objets indépendants", texte: "`$a->setColor(2);` ne change pas la couleur de `$b` : chaque objet a ses propres attributs."},
        {titre: "Le privé est protégé", texte: "`$v->m_model` depuis l'extérieur → *Cannot access private property Car::$m_model*."},
      ],
      check: {enonce: "Dans une méthode, comment lire l'attribut `m_speed` de l'objet courant ?", choix: ["`$this->m_speed`", "`$this->$m_speed`", "`this.m_speed`", "`$m_speed`"], verif: {attendu: [0]},
        explication: "`$this->` puis le nom de l'attribut **sans** `$`.\n- `$this->$m_speed` : nom d'attribut variable (piège).\n- `this.` : syntaxe d'autres langages.\n- `$m_speed` seul : variable locale inexistante."}},

    {id: "10.3", titre: "Le constructeur",
      corps: `Le **constructeur** \`__construct\` (deux _ devant) est appelé automatiquement par \`new\`. Son rôle : **créer l'objet et initialiser ses attributs**.

En PHP, il y a **un seul constructeur** par classe : au choix
- un **constructeur par défaut** : sans paramètre, il met des valeurs « par défaut » ;
${php(`<?php
function __construct() {
    $this->m_color = -1;
    $this->m_maxspeed = 0;
    $this->m_model = "";
}`)}
- ou un **constructeur avec paramètres** : au minimum un paramètre, il initialise avec des valeurs particulières.
${php(`<?php
function __construct(int $color, int $maxspeed, string $model) {
    $this->m_color = $color;
    $this->m_maxspeed = $maxspeed;
    $this->m_model = $model;
}`)}

> **Astuce** : pour avoir les deux à la fois, on donne des **valeurs par défaut** aux paramètres : \`function __construct(int $color = -1, int $maxspeed = 0, string $model = "")\`. Alors \`new Car()\` et \`new Car(3, 250, "A")\` marchent.

> **Piège** : le constructeur **ne déclare pas de valeur de retour** : \`function __construct(): void {}\` est une erreur fatale.

> **Piège** : un attribut typé sans valeur par défaut et que le constructeur oublie d'initialiser provoque *must not be accessed before initialization* à la première lecture.`,
      rec: "Une fonction peut avoir des paramètres avec valeurs par défaut (8.1). `$this->` désigne l'objet en cours de création (10.2).",
      alt: "Le constructeur, c'est la chaîne de montage : chaque voiture qui sort de l'usine passe par elle et repart avec sa couleur, sa vitesse max et son modèle réglés.",
      pre: ["10.2", "8.1"],
      ecrans: [
        {titre: "Appelé par new", texte: "`new Car(3, 250, \"A\")` exécute `__construct(3, 250, \"A\")` sur l'objet tout neuf."},
        {titre: "Par défaut", texte: "Sans paramètre : il range des valeurs de départ fixes."},
        {titre: "Avec paramètres", texte: "Il copie les arguments dans les attributs : `$this->m_model = $model;`."},
        {titre: "Un seul en PHP", texte: "On ne peut pas écrire deux `__construct`. Les valeurs par défaut des paramètres permettent d'avoir les deux usages."},
        {titre: "Pas de type de retour", texte: "`__construct(): void` → erreur fatale. Le constructeur ne renvoie rien, et ne le dit pas."},
      ],
      check: {enonce: "Combien de constructeurs une classe PHP peut-elle avoir ?", choix: ["Un seul", "Deux (par défaut et avec paramètres)", "Autant qu'on veut", "Aucun, ils n'existent pas en PHP"], verif: {attendu: [0]},
        explication: "Le cours : « Au choix, 1 seul constructeur en PHP ».\n- Deux : c'est possible en C++ ou Java (surcharge), pas en PHP.\n- On imite les deux avec des valeurs par défaut."}},

    {id: "10.4", titre: "Le destructeur",
      corps: `Le **destructeur** \`__destruct\` est appelé quand l'objet est **détruit** : quand plus aucune variable ne le désigne (\`$v = null;\`), ou à la fin du script.

${php(`<?php
class Journal {
    private $m_fichier;
    function __construct(string $nom) {
        $this->m_fichier = fopen($nom, "a");
    }
    function __destruct() {
        fclose($this->m_fichier);     // libérer la ressource
    }
}`)}

- **Un seul** destructeur, **sans paramètre**, **sans valeur de retour**.
- Très utile pour **libérer les ressources** : fermer un fichier, une connexion…
- S'il n'y a rien à libérer, on peut ne pas l'écrire.

${php(`<?php
class A {
    function __construct() { echo "C"; }
    function __destruct() { echo "D"; }
}
$a = new A();   // C
echo "x";       // x
$a = null;      // D : plus personne ne désigne l'objet
echo "y";       // y   → la page affiche CxDy`)}

> **Depuis le C** : PHP libère la mémoire tout seul (pas de \`free\`). Le destructeur sert surtout aux ressources **externes** (fichiers ouverts).`,
      rec: "`fopen` / `fclose` (chapitre 5.1) ouvrent et ferment un fichier. Le constructeur (10.3) est le pendant du destructeur.",
      alt: "Le destructeur, c'est le dernier client qui éteint la lumière et ferme la porte : quand l'objet s'en va, il range ce qu'il avait ouvert.",
      pre: ["10.3", "5.1"],
      ecrans: [
        {titre: "Quand ?", texte: "Quand plus aucune variable ne désigne l'objet, ou à la fin du script."},
        {titre: "La signature", texte: "`function __destruct() { … }` : pas de paramètre, pas de type de retour."},
        {titre: "Libérer", texte: "Un objet qui ouvre un fichier dans son constructeur le ferme dans son destructeur."},
        {titre: "Ordre d'affichage", texte: "Construction (C), travail (x), `$a = null` (D), suite (y) : CxDy."},
      ],
      check: {enonce: "Quelle signature de destructeur est correcte ?", choix: ["`function __destruct() { … }`", "`function __destruct(int $x) { … }`", "`function __destruct(): bool { … }`", "`function ~Car() { … }`"], verif: {attendu: [0]},
        explication: "Pas de paramètre, pas de type de retour.\n- `~Car()` : syntaxe du C++."}},

    {id: "10.5", titre: "Les accesseurs : getters et setters",
      corps: `### Getter : lire
- permet de **lire** la valeur d'un attribut ;
- **renvoie toujours** une valeur (c'est une fonction) ;
- nom préfixé par **\`get\`**.
${php(`<?php
public function getSpeed(): int {
    return $this->m_speed;
}`)}

### Setter : modifier
- permet de **modifier** un attribut ;
- **ne renvoie pas** de valeur (dans 98 % des cas : \`: void\`) ;
- nom préfixé par **\`set\`** ;
- permet de **faire des tests** sur les données avant de les accepter.
${php(`<?php
public function setColor(int $color): void {
    // on vérifie l'intégrité de la donnée
    if ($color > 0) {
        $this->m_color = $color;
    }
}`)}

Les deux respectent l'**encapsulation** : l'attribut reste privé, mais l'extérieur peut le lire et le modifier **sous contrôle**.

> **À retenir** : un attribut sans setter est **en lecture seule** depuis l'extérieur ; un attribut sans getter ni setter est **invisible**.`,
      rec: "Encapsulation (9.2) : attributs privés + interface publique. Une fonction typée `: int` renvoie un int, `: void` rien (8.4).",
      alt: "Le getter est le guichet « renseignements » : il te donne l'info sans te laisser entrer. Le setter est le guichet « modifications » : il vérifie ton formulaire avant de changer quoi que ce soit.",
      pre: ["10.2", "9.2"],
      ecrans: [
        {titre: "Lire", texte: "```php\n<?php\npublic function getModel(): string {\n    return $this->m_model;\n}\n```"},
        {titre: "Modifier", texte: "```php\n<?php\npublic function setModel(string $m): void {\n    $this->m_model = $m;\n}\n```"},
        {titre: "Vérifier", texte: "```php\n<?php\npublic function setAge(int $a): void {\n    if ($a >= 0 && $a <= 130) {\n        $this->m_age = $a;\n    }\n}\n```\nUne valeur absurde est simplement refusée."},
        {titre: "Utiliser", texte: "```php\n<?php\n$p->setAge(200);   // refusé\necho $p->getAge(); // l'ancienne valeur\n```"},
      ],
      check: {enonce: "Qu'est-ce qui distingue un **setter** d'un getter selon le cours ?", choix: ["Il modifie l'attribut et ne renvoie pas de valeur (en général)", "Il renvoie toujours une valeur", "Il est privé", "Il ne peut pas faire de test"], verif: {attendu: [0]},
        explication: "Setter : modifie, `: void` dans 98 % des cas, et **peut** tester la donnée.\n- « renvoie toujours » : c'est le getter.\n- Les accesseurs sont publics."}},

    {id: "10.6", titre: "Les méthodes et le pointeur $this",
      corps: `Deux types de méthodes, comme en C : les **fonctions** (renvoient une valeur) et les **procédures** (\`void\`). Elles **interagissent avec les données internes** de la classe, commencent par une **minuscule**, et **doivent utiliser les accesseurs** (en théorie).

### Exemple « incorrect » (accès direct aux attributs)
${php(`<?php
public function accelerate(): void {
    if ($this->m_speed + 10 <= $this->m_maxspeed) {
        $this->m_speed += 10;
        echo "Current speed = " . $this->m_speed . "<br />";
    } else {
        echo "Max speed (" . $this->m_maxspeed . ") reached ! Cannot accelerate... <br />";
    }
}`)}

### Exemple « correct » (via les accesseurs)
${php(`<?php
public function accelerate(): void {
    if ($this->getSpeed() + 10 <= $this->getMaxspeed()) {
        $this->setSpeed($this->getSpeed() + 10);
        echo "Current speed = " . $this->getSpeed() . "<br />";
    } else {
        echo "Max speed (" . $this->getMaxspeed() . ") reached ! Cannot accelerate... <br />";
    }
}`)}
Pourquoi ? Si un jour le setter ajoute une vérification, toutes les méthodes en profitent.

### Le pointeur $this
\`$this\` est passé **automatiquement** à chaque méthode, au constructeur et au destructeur : c'est un « pointeur » sur l'objet. Il sert aussi quand une méthode doit **renvoyer l'objet lui-même** :
${php(`<?php
public function getObject(): Car {
    return $this;
}`)}

### self et les attributs statiques
Un attribut **\`static\`** appartient à la **classe**, pas à un objet : il est **partagé** par tous les objets (préfixe \`s_\`). On l'atteint avec **\`self::\`** (dans la classe) ou \`NomClasse::\` (dehors) :
${php(`<?php
class Car {
    private static int $s_nbVoitures = 0;
    function __construct() { self::$s_nbVoitures++; }
    public static function getNbVoitures(): int { return self::$s_nbVoitures; }
}
new Car(); new Car();
echo Car::getNbVoitures();   // 2`)}

> **Piège** : \`$this\` pour un objet, \`self::\` pour un membre statique (avec \`$\` : \`self::$s_nbVoitures\`).

> **Piège** (repéré dans les slides) : \`$this->getMaxspeed\` sans parenthèses lit un **attribut** qui n'existe pas ; un appel de méthode a toujours ses \`()\`.`,
      rec: "Getters et setters (10.5). Une variable « partagée » par tous les objets correspond à une donnée de la classe entière (un compteur, un maximum commun).",
      alt: "`$this`, c'est « moi » pour un objet. `self::$s_…`, c'est « nous, la famille » : le tableau d'affichage commun de la classe, que tous les objets lisent et modifient.",
      pre: ["10.5"],
      ecrans: [
        {titre: "Passer par les accesseurs", texte: "`$this->getSpeed()` plutôt que `$this->m_speed` : si les règles du setter changent, toutes les méthodes suivent."},
        {titre: "Une méthode qui agit", texte: "`accelerate()` lit la vitesse, vérifie la vitesse max, puis appelle `setSpeed`."},
        {titre: "$this, l'objet courant", texte: "`return $this;` renvoie l'objet lui-même (utile pour enchaîner : `$v->setColor(2)->setModel(\"A\")`)."},
        {titre: "Statique : partagé", texte: "`private static int $s_n = 0;` : un seul compteur pour toute la classe, lu avec `self::$s_n`."},
        {titre: "this ou self ?", texte: "`$this->m_x` : un attribut de **cet** objet. `self::$s_x` : un attribut **statique** de la classe."},
      ],
      check: {enonce: "Comment incrémenter, dans le constructeur, l'attribut statique `$s_compteur` ?", choix: ["`self::$s_compteur++;`", "`$this->s_compteur++;`", "`self->s_compteur++;`", "`$s_compteur++;`"], verif: {attendu: [0]},
        explication: "Membre statique → `self::` puis le nom **avec** `$`.\n- `$this->` désigne un attribut d'objet.\n- `self->` n'existe pas.\n- `$s_compteur` seul : variable locale."}},

    {id: "10.7", titre: "Un objet dans un objet : la composition en code",
      corps: `Un attribut peut contenir **un autre objet**. C'est ainsi qu'on code une composition (9.5) : une \`Ligne\` est composée de **deux** \`Point\` (exercice du cours).

${php(`<?php
class Point {
    private float $m_x;
    private float $m_y;
    function __construct(float $x = 0, float $y = 0) {
        $this->m_x = $x;
        $this->m_y = $y;
    }
    public function getX(): float { return $this->m_x; }
    public function getY(): float { return $this->m_y; }
}

class Ligne {
    private Point $m_a;
    private Point $m_b;
    function __construct(Point $a, Point $b) {
        $this->m_a = $a;
        $this->m_b = $b;
    }
    public function affiche(): void {
        echo "(" . $this->m_a->getX() . ", " . $this->m_a->getY() . ") - ("
           . $this->m_b->getX() . ", " . $this->m_b->getY() . ")<br />";
    }
}

$l = new Ligne(new Point(0, 0), new Point(3, 4));
$l->affiche();     // (0, 0) - (3, 4)`)}

- Le **type d'un attribut** peut être une classe : \`private Point $m_a;\`.
- On **enchaîne** les flèches : \`$this->m_a->getX()\` = « la coordonnée x de **mon** point A ».
- La \`Ligne\` n'accède pas aux attributs privés du \`Point\` : elle passe par ses **getters** (encapsulation respectée).`,
      rec: "Composition (9.5) : la partie vit dans le tout. Getters (10.5) pour lire des attributs privés.",
      alt: "Une ligne, c'est une ficelle tendue entre deux punaises : la ligne ne connaît pas l'intérieur des punaises, elle leur demande juste « où es-tu ? » (getX, getY).",
      pre: ["10.5", "9.5"],
      ecrans: [
        {titre: "Un attribut objet", texte: "`private Point $m_a;` : l'attribut contient un objet `Point`."},
        {titre: "Le construire", texte: "`new Ligne(new Point(0, 0), new Point(3, 4))` : on crée les deux points, puis la ligne qui les garde."},
        {titre: "Enchaîner les flèches", texte: "`$this->m_a->getX()` : mon attribut `m_a` (un Point), puis sa méthode `getX()`."},
        {titre: "Encapsulation respectée", texte: "La ligne n'écrit jamais `$this->m_a->m_x` (privé) : elle passe par `getX()`."},
      ],
      check: {enonce: "Dans `Ligne`, comment lire l'ordonnée du point B ?", choix: ["`$this->m_b->getY()`", "`$this->m_b->m_y`", "`$m_b->getY()`", "`Point::getY()`"], verif: {attendu: [0]},
        explication: "Mon attribut `m_b`, puis son getter.\n- `->m_y` : attribut privé de Point → erreur.\n- `$m_b` sans `$this->` : variable locale inexistante.\n- `Point::` : appel statique, sans objet."}},
  ],
  items: [
    qcm("php10-001", "10.1", "Quel mot-clé déclare une classe ?", ["`class`", "`new`", "`struct`", "`object`"],
      "`class Nom { … }`. `new` crée un objet ; `struct` est du C."),
    multi("php10-002", "10.1", "Coche les conventions données par le cours.", ["Nom de classe avec une majuscule", "Attributs préfixés par `m_`", "Méthodes avec une majuscule", "Variables statiques préfixées par `s_`"], [0, 1, 3],
      "Les méthodes commencent par une **minuscule** (convention D du cours)."),
    qcm("php10-003", "10.1", "Où est accessible un membre `private` ?", ["Uniquement à l'intérieur de la classe", "Partout", "Dans la classe et ses filles", "Uniquement dans le constructeur"],
      "`private` : intérieur seulement. `protected` : classe et filles. `public` : partout."),
    trous("php10-004", "10.1", "<?php\n[_] Produit\n{\n    [_] float $m_prix = 0;\n    [_] function getPrix(): float {\n        return $this->m_prix;\n    }\n}", ["class", "private", "public", "static", "new"], ["class", "private", "public"],
      "Classe, attribut privé (encapsulation), méthode publique."),
    qcm("php10-005", "10.2", "Quelle ligne crée un objet `Car` ?", ["`$c = new Car(1, 180, \"Clio\");`", "`$c = Car(1, 180, \"Clio\");`", "`$c = class Car(…);`", "`Car $c = new Car();`"],
      "`new NomClasse(arguments)`.\n- Sans `new`, PHP cherche une **fonction** Car.\n- `Car $c = …` : syntaxe Java / C++."),
    qcm("php10-006", "10.2", "Que provoque `echo $voiture->m_model;` hors de la classe, si `m_model` est privé ?", ["Erreur fatale *Cannot access private property*", "Affiche le modèle", "Affiche une chaîne vide", "Un simple avertissement"],
      "L'encapsulation est vérifiée par PHP : accès refusé, le script s'arrête."),
    saisie("php10-007", "10.2", "Qu'affiche ce code ?\n```php\n<?php\nclass Compteur {\n    private int $m_n = 0;\n    public function plus(): void { $this->m_n++; }\n    public function get(): int { return $this->m_n; }\n}\n$a = new Compteur();\n$b = new Compteur();\nfor ($i = 0; $i < [[K]]; $i++) { $a->plus(); }\n$b->plus();\necho $a->get() . $b->get();\n```", ["[[R]]"],
      "Chaque objet a son propre `m_n` : `$a` arrive à [[K]], `$b` à 1 → **[[R]]**.", {motif: "[[R]]", exemple: "[[R]]"}),
    qcm("php10-008", "10.2", "Après `$a = new Compteur(); $b = $a; $b->plus();`, combien vaut `$a->get()` (départ à 0) ?", ["1", "0", "2", "erreur"],
      "`$b = $a` ne copie pas l'objet : les deux variables désignent **le même** objet.\n- 0 : ce serait vrai avec `$b = clone $a;`."),
    qcm("php10-009", "10.3", "Quel est le nom du constructeur en PHP ?", ["`__construct`", "le nom de la classe", "`construct`", "`__init__`"],
      "`__construct` (deux soulignés). Le nom de la classe : C++ / Java. `__init__` : Python."),
    qcm("php10-010", "10.3", "Que se passe-t-il avec `public function __construct(): void { }` ?", ["Erreur fatale : un constructeur ne déclare pas de type de retour", "Rien de spécial", "Le constructeur renvoie null", "Avertissement seulement"],
      "Le cours : « ne pas faire `function __construct() : void {}` »."),
    trous("php10-011", "10.3", "<?php\nclass Rect {\n    private float $m_l;\n    private float $m_h;\n    function [_](float $l = 1, float $h = 1) {\n        [_]->m_l = $l;\n        $this->m_h = $h;\n    }\n}\n$r = [_] Rect(3, 2);", ["__construct", "$this", "new", "self", "this"], ["__construct", "$this", "new"],
      "Le constructeur s'appelle `__construct`, il initialise via `$this->`, et `new` le déclenche."),
    saisie("php10-012", "10.3", "Avec `function __construct(int $c = -1, int $v = 0)`, quelle valeur reçoit `$v` lors de `new Car([[C]])` ?", ["0"], "Un seul argument est fourni : `$c` = [[C]], et `$v` prend sa valeur par défaut **0**.", {num: 0}),
    qcm("php10-013", "10.4", "Quand le destructeur est-il appelé ?", ["Quand plus aucune variable ne désigne l'objet, ou en fin de script", "À chaque appel de méthode", "Juste après le constructeur", "Jamais automatiquement"],
      "Le destructeur s'exécute à la destruction de l'objet (`$a = null;`, fin du script…)."),
    saisie("php10-014", "10.4", "Qu'affiche la page ?\n```php\n<?php\nclass A {\n    function __construct() { echo \"[[C1]]\"; }\n    function __destruct() { echo \"[[D1]]\"; }\n}\n$a = new A();\necho \"x\";\n$a = null;\necho \"y\";\n```", ["[[C1]]x[[D1]]y"],
      "Construction, puis x, puis `$a = null` détruit l'objet (destructeur), puis y : **[[C1]]x[[D1]]y**.", {motif: "[[C1]]x[[D1]]y", exemple: "[[C1]]x[[D1]]y", flags: ""}),
    qcm("php10-015", "10.5", "Que doit **toujours** faire un getter ?", ["Renvoyer une valeur", "Modifier l'attribut", "Afficher l'attribut avec echo", "Être privé"],
      "Le cours : un getter « retourne TOUJOURS une valeur »."),
    saisie("php10-016", "10.5", "Qu'affiche ce code ?\n```php\n<?php\nclass Note {\n    private int $m_val = [[V0]];\n    public function setVal(int $v): void {\n        if ($v >= 0 && $v <= 20) { $this->m_val = $v; }\n    }\n    public function getVal(): int { return $this->m_val; }\n}\n$n = new Note();\n$n->setVal([[V1]]);\n$n->setVal([[V2]]);\necho $n->getVal();\n```", ["[[R]]"],
      "Le setter refuse les valeurs hors de [0, 20] : **[[R]]**.", {num: "[[R]]"}),
    trous("php10-017", "10.5", "<?php\npublic function [_](string $m): [_] {\n    if (strlen($m) > 0) {\n        $this->m_model = $m;\n    }\n}", ["setModel", "void", "getModel", "string"], ["setModel", "void"],
      "Un setter : préfixe `set`, ne renvoie rien (`void`), et vérifie la donnée."),
    qcm("php10-018", "10.6", "Selon le cours, pourquoi la méthode `accelerate` « correcte » passe-t-elle par `getSpeed()` / `setSpeed()` ?", ["Pour respecter l'encapsulation et profiter des vérifications des accesseurs", "Parce que `$this->m_speed` est interdit dans la classe", "Pour aller plus vite", "Parce que les méthodes ne voient pas les attributs"],
      "Dans la classe, `$this->m_speed` est permis ; mais passer par les accesseurs centralise les règles (le setter peut vérifier)."),
    qcm("php10-019", "10.6", "Que renvoie la méthode `public function getObject(): Car { return $this; }` ?", ["L'objet sur lequel elle est appelée", "Une copie de la classe", "`null`", "Le nom de la classe"],
      "`$this` désigne l'objet courant : la méthode le renvoie lui-même."),
    saisie("php10-020", "10.6", "Qu'affiche ce code ?\n```php\n<?php\nclass Ticket {\n    private static int $s_n = 0;\n    function __construct() { self::$s_n++; }\n    public static function total(): int { return self::$s_n; }\n}\nfor ($i = 0; $i < [[K]]; $i++) { new Ticket(); }\necho Ticket::total();\n```", ["[[K]]"],
      "L'attribut statique est **partagé** : chaque `new` l'incrémente → **[[K]]**.", {num: "[[K]]"}),
    qcm("php10-021", "10.7", "Comment déclarer un attribut qui contient un objet `Point` ?", ["`private Point $m_a;`", "`private $m_a = Point;`", "`private object Point $m_a;`", "`Point private $m_a;`"],
      "Le type d'un attribut peut être une classe : visibilité, type `Point`, nom."),

    exo("php10-101", "10.5", "La classe Rectangle", {origine: "td",
      enonce: BLOC(but("écrire une classe complète en respectant l'encapsulation. (Cours, exercice slide 81)"),
        laClasse("`Rectangle` avec :\n- deux attributs privés `m_largeur` et `m_hauteur` (float) ;\n- un constructeur qui les initialise ;\n- un destructeur (vide) ;\n- deux getters `getLargeur()` et `getHauteur()` ;\n- deux méthodes `perimetre(): float` et `aire(): float`, qui **utilisent les getters** ;\n- une méthode `affiche(): void` qui écrit les 4 valeurs."),
        recoit("`$_GET['l']` et `$_GET['h']` : largeur et hauteur (réels)"),
        fait("crée un `Rectangle` avec les données reçues ;", "appelle `affiche()`."),
        affiche("4 lignes : `Largeur : …`, `Hauteur : …`, `Aire : …`, `Périmètre : …`."), exemple("l=[[L]], h=[[H]]", "Largeur : [[L]]\nHauteur : [[H]]\nAire : [[A]]\nPérimètre : [[P]]")),
      guidage: "**Plan** : 1. attributs privés → 2. constructeur → 3. getters → 4. `aire` et `perimetre` → 5. `affiche` → 6. hors de la classe : `new` puis `affiche()`.",
      etapes: [
        etape("Écris le corps de la méthode `aire()` (une ligne, en passant par les getters).", "Corps de aire() ?", re(`return\\s+\\$this->getLargeur\\(\\)\\s*\\*\\s*\\$this->getHauteur\\(\\)\\s*;?|return\\s+\\$this->getHauteur\\(\\)\\s*\\*\\s*\\$this->getLargeur\\(\\)\\s*;?`, "return $this->getLargeur() * $this->getHauteur();", ""),
          "`return $this->getLargeur() * $this->getHauteur();`", {indices: ["Une méthode qui calcule **renvoie** le résultat.", "Les getters s'appellent sur `$this`, avec des parenthèses."], duree: 1}),
        etape("Pour une largeur [[L]] et une hauteur [[H]], que vaut le périmètre ?", "Périmètre ?", nb("[[P]]", 0.001), "2 × ([[L]] + [[H]]) = **[[P]]**.", {indices: ["2 × (largeur + hauteur)."]}),
        code("Jalon : la classe avec ses attributs, son constructeur et ses deux getters, puis un test : crée `new Rectangle((float) $_GET['l'], (float) $_GET['h'])` et affiche `$r->getLargeur()`.", "Jalon : attributs, constructeur, getters.",
          `<?php\nclass Rectangle\n{\n    private float $m_largeur;\n    private float $m_hauteur;\n\n    function __construct(float $largeur, float $hauteur) {\n        $this->m_largeur = $largeur;\n        $this->m_hauteur = $hauteur;\n    }\n\n    public function getLargeur(): float { return $this->m_largeur; }\n    public function getHauteur(): float { return $this->m_hauteur; }\n}\n\n$r = new Rectangle((float) $_GET['l'], (float) $_GET['h']);\necho $r->getLargeur();`,
          [T({get: {l: "[[L]]", h: "[[H]]"}})], {exige: [{motif: "private\\s+float\\s+\\$m_largeur", msg: "Déclare l'attribut privé m_largeur (float)."}, {motif: "__construct\\s*\\(", msg: "Écris un constructeur."}],
            indices: ["`private float $m_largeur;` et `private float $m_hauteur;`", "Le constructeur copie ses paramètres dans `$this->m_…`."], duree: 4, guideSeul: true}),
        code("Complète la classe : destructeur vide, `perimetre()`, `aire()` (via les getters) et `affiche()` (4 lignes, chacune terminée par `<br />` sauf la dernière). Hors de la classe : crée le rectangle et appelle `affiche()`.", "Écris le script complet.",
          `<?php\nclass Rectangle\n{\n    private float $m_largeur;\n    private float $m_hauteur;\n\n    function __construct(float $largeur, float $hauteur) {\n        $this->m_largeur = $largeur;\n        $this->m_hauteur = $hauteur;\n    }\n\n    function __destruct() {\n    }\n\n    public function getLargeur(): float { return $this->m_largeur; }\n    public function getHauteur(): float { return $this->m_hauteur; }\n\n    public function perimetre(): float {\n        return 2 * ($this->getLargeur() + $this->getHauteur());\n    }\n\n    public function aire(): float {\n        return $this->getLargeur() * $this->getHauteur();\n    }\n\n    public function affiche(): void {\n        echo "Largeur : " . $this->getLargeur() . "<br />";\n        echo "Hauteur : " . $this->getHauteur() . "<br />";\n        echo "Aire : " . $this->aire() . "<br />";\n        echo "Périmètre : " . $this->perimetre();\n    }\n}\n\n$r = new Rectangle((float) $_GET['l'], (float) $_GET['h']);\n$r->affiche();`,
          [T({get: {l: "[[L]]", h: "[[H]]"}}), T({get: {l: "2.5", h: "4"}})],
          {depart: `<?php\nclass Rectangle\n{\n    private float $m_largeur;\n    private float $m_hauteur;\n\n    function __construct(float $largeur, float $hauteur) {\n        $this->m_largeur = $largeur;\n        $this->m_hauteur = $hauteur;\n    }\n\n    public function getLargeur(): float { return $this->m_largeur; }\n    public function getHauteur(): float { return $this->m_hauteur; }\n}\n\n$r = new Rectangle((float) $_GET['l'], (float) $_GET['h']);\necho $r->getLargeur();`,
            exige: [{motif: "private\\s+float\\s+\\$m_largeur", msg: "Garde les attributs privés (encapsulation)."}, {motif: "__destruct\\s*\\(", msg: "Ajoute un destructeur (même vide)."}, {motif: "function\\s+aire\\s*\\(", msg: "Écris la méthode aire."}, {motif: "function\\s+perimetre\\s*\\(", msg: "Écris la méthode perimetre."}, {motif: "->\\s*affiche\\s*\\(", msg: "Affiche le rectangle en appelant affiche()."}],
            indices: ["`affiche` appelle `$this->aire()` et `$this->perimetre()`.", "Hors de la classe : `$r = new Rectangle(…); $r->affiche();`"], duree: 8}),
      ]}),
    exo("php10-102", "10.7", "Point et Ligne", {origine: "td",
      enonce: BLOC(but("coder une composition : une ligne composée de deux points. (Cours, exercice slide 82)"),
        laClasse("`Point` (attributs privés `m_x`, `m_y` en float, constructeur, getters `getX`, `getY`) et `Ligne` (deux attributs privés de type `Point`, constructeur qui reçoit deux `Point`, méthode `affiche(): void`)."),
        recoit("`$_GET['ax']`, `$_GET['ay']`, `$_GET['bx']`, `$_GET['by']` : les coordonnées des deux points"),
        fait("crée les deux points puis la ligne ;", "appelle `affiche()`."), affiche("`(ax, ay) - (bx, by)`."), exemple("ax=[[AX]], ay=[[AY]], bx=[[BX]], by=[[BY]]", "([[AX]], [[AY]]) - ([[BX]], [[BY]])")),
      guidage: "**Plan** : la classe Point d'abord (testable seule) → la classe Ligne → enchaîner les flèches dans `affiche`.",
      etapes: [
        etape("Dans `Ligne::affiche()`, écris l'expression qui lit l'abscisse du point A (attribut `m_a`).", "Abscisse de A ?", re(`\\$this->m_a->getX\\(\\)`, "$this->m_a->getX()", ""), "`$this->m_a->getX()` : mon point A, puis son getter.", {indices: ["Deux flèches à la suite."]}),
        code("Écris les deux classes, puis :\n1. `$a = new Point((float) $_GET['ax'], (float) $_GET['ay']);` et `$b` de même ;\n2. `$l = new Ligne($a, $b);` ;\n3. `$l->affiche();`.", "Écris le script complet.",
          `<?php\nclass Point\n{\n    private float $m_x;\n    private float $m_y;\n\n    function __construct(float $x = 0, float $y = 0) {\n        $this->m_x = $x;\n        $this->m_y = $y;\n    }\n\n    public function getX(): float { return $this->m_x; }\n    public function getY(): float { return $this->m_y; }\n}\n\nclass Ligne\n{\n    private Point $m_a;\n    private Point $m_b;\n\n    function __construct(Point $a, Point $b) {\n        $this->m_a = $a;\n        $this->m_b = $b;\n    }\n\n    public function affiche(): void {\n        echo "(" . $this->m_a->getX() . ", " . $this->m_a->getY() . ") - (" . $this->m_b->getX() . ", " . $this->m_b->getY() . ")";\n    }\n}\n\n$a = new Point((float) $_GET['ax'], (float) $_GET['ay']);\n$b = new Point((float) $_GET['bx'], (float) $_GET['by']);\n$l = new Ligne($a, $b);\n$l->affiche();`,
          [T({get: {ax: "[[AX]]", ay: "[[AY]]", bx: "[[BX]]", by: "[[BY]]"}}), T({get: {ax: "-1", ay: "2.5", bx: "0", by: "0"}})],
          {exige: [{motif: "class\\s+Point\\b", msg: "Écris la classe Point."}, {motif: "class\\s+Ligne\\b", msg: "Écris la classe Ligne."}, {motif: "private\\s+Point\\s+\\$", msg: "Les attributs de Ligne sont de type Point (privés)."}],
            interdit: [{motif: "m_[ab]\\s*->\\s*m_[xy]", msg: "Ligne ne doit pas lire les attributs privés de Point : passe par getX() et getY()."}],
            indices: ["Teste d'abord `Point` seule (`echo $a->getX();`).", "`affiche` : `\"(\" . $this->m_a->getX() . \", \" . … . \")\"`."], duree: 8}),
      ]}),
    exo("php10-103", "10.6", "La voiture qui accélère", {origine: "cours",
      enonce: BLOC(but("écrire des méthodes qui passent par les accesseurs, comme l'exemple « correct » du cours."),
        laClasse("`Car` avec les attributs privés `m_speed` (int, 0 au départ) et `m_maxspeed` (int), un constructeur qui reçoit la vitesse max, les getters `getSpeed`, `getMaxspeed`, le setter `setSpeed`, et deux méthodes :\n- `accelerate()` : +10 si on ne dépasse pas la vitesse max, sinon affiche `Max speed reached`;\n- `brake()` : −15 si la vitesse reste positive ou nulle, sinon affiche `Speed cannot be negative`.\nChaque changement réussi affiche `Current speed = …`. Chaque message finit par `<br />`."),
        recoit("`$_GET['max']` : la vitesse maximale", "`$_GET['actions']` : une suite de lettres, `a` (accélérer) ou `f` (freiner), ex. `[[ACT]]`"),
        fait("crée la voiture, puis exécute les actions dans l'ordre."), affiche("un message par action."), exemple("max=[[MAX]], actions=[[ACT]]", "[[PAGE]]")),
      guidage: "**Plan** : la classe → `str_split($_GET['actions'])` donne un tableau de lettres → une boucle qui appelle `accelerate()` ou `brake()`.\n\n**Piège** : passe par `getSpeed()` / `setSpeed()`, pas par `$this->m_speed` dans les méthodes.",
      etapes: [
        etape("Écris la condition de `accelerate()` (en passant par les getters).", "Condition ?", re(`\\$this->getSpeed\\(\\)\\s*\\+\\s*10\\s*<=\\s*\\$this->getMaxspeed\\(\\)`, "$this->getSpeed() + 10 <= $this->getMaxspeed()", ""),
          "`$this->getSpeed() + 10 <= $this->getMaxspeed()`", {indices: ["Avec parenthèses : ce sont des appels de méthode."], duree: 0.8}),
        code("Écris le script complet : la classe `Car`, puis `$c = new Car((int) $_GET['max']);` et `foreach (str_split($_GET['actions']) as $x)` : `a` → `$c->accelerate();`, `f` → `$c->brake();`.", "Écris le script complet.",
          `<?php\nclass Car\n{\n    private int $m_speed = 0;\n    private int $m_maxspeed;\n\n    function __construct(int $maxspeed) {\n        $this->m_maxspeed = $maxspeed;\n    }\n\n    public function getSpeed(): int { return $this->m_speed; }\n    public function getMaxspeed(): int { return $this->m_maxspeed; }\n    public function setSpeed(int $speed): void { $this->m_speed = $speed; }\n\n    public function accelerate(): void {\n        if ($this->getSpeed() + 10 <= $this->getMaxspeed()) {\n            $this->setSpeed($this->getSpeed() + 10);\n            echo "Current speed = " . $this->getSpeed() . "<br />";\n        } else {\n            echo "Max speed reached<br />";\n        }\n    }\n\n    public function brake(): void {\n        if ($this->getSpeed() - 15 >= 0) {\n            $this->setSpeed($this->getSpeed() - 15);\n            echo "Current speed = " . $this->getSpeed() . "<br />";\n        } else {\n            echo "Speed cannot be negative<br />";\n        }\n    }\n}\n\n$c = new Car((int) $_GET['max']);\nforeach (str_split($_GET['actions']) as $x) {\n    if ($x === "a") {\n        $c->accelerate();\n    } elseif ($x === "f") {\n        $c->brake();\n    }\n}`,
          [T({get: {max: "[[MAX]]", actions: "[[ACT]]"}}), T({get: {max: "20", actions: "aaaff"}})],
          {exige: [{motif: "function\\s+accelerate\\s*\\(", msg: "Écris la méthode accelerate."}, {motif: "function\\s+brake\\s*\\(", msg: "Écris la méthode brake."}, {motif: "setSpeed\\s*\\(\\s*\\$this->getSpeed\\(\\)", msg: "Dans les méthodes, passe par setSpeed($this->getSpeed() …), comme l'exemple correct du cours."}],
            indices: ["`str_split(\"aaf\")` donne `[\"a\", \"a\", \"f\"]`.", "Dans `brake` : `if ($this->getSpeed() - 15 >= 0)`."], duree: 9}),
      ]}),
  ],
};

const actions = (act, max) => { let v = 0; const o = []; for(const x of act){ if(x === "a"){ if(v + 10 <= max){ v += 10; o.push("Current speed = " + v); } else o.push("Max speed reached"); }
  else { if(v - 15 >= 0){ v -= 15; o.push("Current speed = " + v); } else o.push("Speed cannot be negative"); } } return o.join("\n"); };
export default {
  banque: "php/php-10-classes-objets.json", n: 6,
  items: {
    "php10-007": {tirer: R => ({K: R.entre(2, 9)}), deriver: v => ({R: `${v.K}1`})},
    "php10-012": {tirer: R => ({C: R.entre(1, 9)})},
    "php10-014": {tirer: R => R.un([{C1: "C", D1: "D"}, {C1: "debut", D1: "fin"}, {C1: "A", D1: "Z"}, {C1: "on", D1: "off"}])},
    "php10-016": {tirer: R => ({V0: R.entre(5, 15), V1: R.entre(0, 20), V2: R.un([-3, 25, 42, -1, 21])}), deriver: v => ({R: v.V1})},
    "php10-020": {tirer: R => ({K: R.entre(2, 9)})},
    "php10-101": {tirer: R => ({L: R.entre(2, 12), H: R.entre(2, 12)}), deriver: v => ({A: v.L * v.H, P: 2 * (v.L + v.H)})},
    "php10-102": {tirer: R => ({AX: R.entre(-5, 5), AY: R.entre(-5, 5), BX: R.entre(0, 9), BY: R.entre(0, 9)})},
    "php10-103": {tirer: R => { const MAX = R.un([20, 30, 40]); const ACT = R.un(["aaf", "aaaf", "faa", "aaaaff", "afaf", "aaff"]); return {MAX, ACT, PAGE: actions(ACT, MAX)}; }},
  },
};

/* Chapitre 11 : Héritage et polymorphisme (Partie 2, slides 83 à 122). */
import {BLOC, but, recoit, rienRecu, fait, affiche, laClasse, exemple, sortieAttendue, corriger, php, qcm, multi, saisie, trous, etape, ex, re, nb, code, exo, T} from "./php-outils.mjs";

const PERSON = `class Person {
    private int $m_age;              // NE PEUT PAS être modifié dans les classes filles
    protected string $m_name;        // peut être modifié dans les classes filles
    protected int $m_birthdayYear;

    public function __construct(string $name, int $birthdayYear) {
        $this->m_name = $name;
        $this->m_birthdayYear = $birthdayYear;
        $this->m_age = 2025 - $birthdayYear;
    }

    public function display(): void {
        echo "Name = " . $this->getName() . " <br />";
        echo "Age = " . $this->getAge() . " <br />";
    }

    public function getName(): string { return $this->m_name; }
    public function getAge(): int { return $this->m_age; }
}`;
const UML = vals => ({modele: "uml", vals});
const D_PERSON = {classes: [
    {id: "person", nom: "Person", x: 150, y: 10, w: 230, attrs: ["- m_age : int", "# m_name : string"], meths: ["+ display() : void", "+ getName() : string"]},
    {id: "student", nom: "Student", x: 10, y: 200, w: 220, attrs: ["- m_promotion : int", "- m_grades : array"], meths: ["+ display() : void", "+ addGrade(float g) : bool"]},
    {id: "employee", nom: "Employee", x: 300, y: 200, w: 220, attrs: ["- m_salary : int", "- m_skills : array"], meths: ["+ display() : void", "+ addSkill(string s) : void"]}],
  liens: [{de: "student", a: "person", type: "herite"}, {de: "employee", a: "person", type: "herite"}]};
const D_ANIMAL = {classes: [
    {id: "animal", nom: "AbstractAnimal", x: 140, y: 10, w: 250, stereo: "abstract", meths: ["+ type() : void  (abstraite)"]},
    {id: "bird", nom: "NewBird", x: 30, y: 180, w: 200, meths: ["+ type() : void"]},
    {id: "lion", nom: "Lion", x: 300, y: 180, w: 200, meths: ["+ type() : void"]}],
  liens: [{de: "bird", a: "animal", type: "herite"}, {de: "lion", a: "animal", type: "herite"}]};
const D_TRAIT = {classes: [
    {id: "fly", nom: "FlyingObject", x: 10, y: 10, w: 200, stereo: "trait", meths: ["+ fly() : void"]},
    {id: "mot", nom: "MotorizedObject", x: 300, y: 10, w: 220, stereo: "trait", meths: ["+ run() : void"]},
    {id: "plane", nom: "Plane", x: 170, y: 190, w: 170, meths: ["+ test() : void"]}],
  liens: [{de: "plane", a: "fly", type: "use"}, {de: "plane", a: "mot", type: "use"}]};

export const chapitre = {
  id: "php-11-heritage", module: "php", titre: "Héritage et polymorphisme", ordre: 11,
  sources: ["Partie 2 - Découverte du PHP orienté objet (slides 83 à 122)"],
  tldr: [
    "`class Student extends Person` : la fille hérite des attributs et méthodes de la mère. Relation « est un ».",
    "`private` : invisible dans les filles · `protected` (`#`) : visible dans la classe et ses filles · `public` : partout.",
    "Constructeur de la fille : `parent::__construct($name, $year);` puis ses propres attributs. Redéfinir une méthode : même nom ; `parent::display();` réutilise celle de la mère.",
    "Polymorphisme : une fonction qui attend un `Animal` accepte un `Bird`, et `$a->display()` appelle la version du **type réel** (Bird). `$x instanceof Animal` teste le type.",
    "`abstract class` : non instanciable, au moins une méthode `abstract` (sans corps) que **chaque fille doit implémenter**.",
    "Pas d'héritage multiple en PHP (problème du diamant) : on utilise des **traits** (`trait FlyingObject { … }` puis `use FlyingObject;` dans la classe).",
  ],
  notions: [
    {id: "11.1", titre: "extends : classe mère, classe fille",
      corps: `L'héritage (vu au chapitre 9.6) se code avec **\`extends\`** :

${php(`<?php
${PERSON}

class Student extends Person {
    private int $m_promotion;
    private array $m_grades = [];
    // … ses propres méthodes
}`)}

- \`Student\` **hérite** de tout ce qui est dans \`Person\` : ses méthodes publiques (\`display\`, \`getName\`…) s'appellent directement sur un étudiant.
- La fille **ajoute** ce qui lui est propre (\`m_promotion\`, \`m_grades\`, \`addGrade\`).
- **Classe mère** = classe de base (super-classe) ; **classe fille** = classe dérivée, spécialisée.

${php(`<?php
$s = new Student("Paul", 1988, 2013);
echo $s->getName();     // Paul : méthode héritée de Person`)}

Avantages : **factorisation** du code (nom et âge écrits une seule fois), **réutilisabilité**, **modularité**.

> **À retenir** : une classe ne peut avoir **qu'une seule** classe mère en PHP (\`extends\` une seule fois).`,
      schema: UML(D_PERSON),
      rec: "Héritage, relation « est un » (9.6) ; déclaration d'une classe, constructeur (10.1, 10.3).",
      alt: "La classe fille reçoit l'héritage de sa mère (la maison, les meubles), puis ajoute ses propres affaires. Elle peut utiliser tout ce qu'elle a reçu sans le racheter.",
      pre: ["10.3", "9.6"],
      ecrans: [
        {titre: "extends", texte: "```php\n<?php\nclass Student extends Person {\n}\n```\n`Student` est une `Person`.", schema: UML(D_PERSON), surligne: ["student>person"]},
        {titre: "Ce qui est hérité", texte: "Les méthodes de `Person` (`display`, `getName`) existent aussi pour un `Student`, sans les réécrire."},
        {titre: "Ce qui est ajouté", texte: "`Student` ajoute `m_promotion`, `m_grades` et `addGrade`.", schema: UML(D_PERSON), surligne: ["student"]},
        {titre: "Une seule mère", texte: "`class C extends A, B` est interdit en PHP. Pour partager du code entre classes sans lien de parenté : les traits (11.6)."},
      ],
      check: {enonce: "Quelle ligne déclare `Chien` comme fille d'`Animal` ?", choix: ["`class Chien extends Animal`", "`class Chien : Animal`", "`class Chien inherits Animal`", "`class Animal extends Chien`"], verif: {attendu: [0]},
        explication: "`extends` suivi du nom de la mère.\n- `:` est la syntaxe du C++.\n- `inherits` n'existe pas.\n- Le dernier choix inverse les rôles."}},

    {id: "11.2", titre: "protected et parent::__construct",
      corps: `### Ce que la fille voit
| Visibilité dans la mère | Visible dans la fille ? |
|---|---|
| \`public\` | oui (et partout) |
| \`protected\` | **oui** |
| \`private\` | **non** |

Dans \`Person\`, \`m_name\` est **protected** : \`Student\` peut écrire \`$this->m_name\`. \`m_age\` est **private** : \`Student\` ne peut **pas** l'atteindre directement (il passe par \`getAge()\`).

### Le constructeur de la fille
La fille a souvent plus d'attributs que la mère : elle a **son propre constructeur**, qui commence par **appeler celui de la mère** avec \`parent::__construct\` :
${php(`<?php
class Student extends Person {
    private int $m_promotion;
    private array $m_grades;

    public function __construct(string $name, int $birthdayYear, int $promotion) {
        parent::__construct($name, $birthdayYear);   // la mère initialise SES attributs
        $this->m_promotion = $promotion;             // puis la fille les siens
        $this->m_grades = [];
    }
}`)}

> **Piège** : oublier \`parent::__construct(...)\` laisse les attributs de la mère **non initialisés** (erreur *must not be accessed before initialization* plus tard).

> **Piège** : \`$this->m_age\` dans \`Student\` alors que \`m_age\` est privé dans \`Person\` → *Undefined property*.`,
      rec: "Visibilités `+ - #` (9.3) ; le constructeur initialise les attributs (10.3).",
      alt: "`protected`, c'est un tiroir de famille : les enfants y ont accès, pas les voisins. `private`, c'est le journal intime du parent : même les enfants n'y touchent pas. `parent::__construct`, c'est demander d'abord au parent de ranger ses affaires avant de ranger les siennes.",
      pre: ["11.1"],
      ecrans: [
        {titre: "protected", texte: "Un attribut `protected` de la mère est lisible et modifiable dans la fille : `$this->m_name`."},
        {titre: "private", texte: "Un attribut `private` de la mère est invisible dans la fille : il faut passer par un getter (`$this->getAge()`)."},
        {titre: "Le constructeur de la fille", texte: "```php\n<?php\npublic function __construct(string $n, int $y, int $p) {\n    parent::__construct($n, $y);\n    $this->m_promotion = $p;\n}\n```"},
        {titre: "D'abord la mère", texte: "`parent::__construct` initialise nom et âge ; la fille complète avec ce qui lui est propre."},
      ],
      check: {enonce: "Dans `Student`, comment initialiser les attributs hérités de `Person` ?", choix: ["`parent::__construct($name, $birthdayYear);`", "`Person($name, $birthdayYear);`", "`$this->__construct($name, $birthdayYear);`", "`super($name, $birthdayYear);`"], verif: {attendu: [0]},
        explication: "`parent::__construct` appelle le constructeur de la mère.\n- `Person(...)` : appel d'une fonction inexistante.\n- `$this->__construct` rappelle le constructeur de la **fille** (boucle).\n- `super` : syntaxe Java."}},

    {id: "11.3", titre: "Redéfinir une méthode et appeler parent::",
      corps: `Une fille peut **redéfinir** une méthode héritée : même nom, nouveau comportement. Pour **compléter** plutôt que tout réécrire, elle appelle d'abord la version de la mère avec \`parent::\` :

${php(`<?php
class Student extends Person {
    // …
    public function display(): void {
        parent::display();                                  // ce qu'affiche Person
        echo "Promotion = " . $this->getPromotion() . "<br />";   // + ce qui est propre à Student
        if (count($this->getGrades()) > 0) {
            foreach ($this->getGrades() as $grade) {
                echo "Grade : " . $grade . " <br />";
            }
        } else {
            echo "No grades <br />";
        }
    }

    public function addGrade(float $grade): bool {
        if ($grade >= 0 && $grade <= 20) {
            array_push($this->m_grades, $grade);   // array_push a besoin d'une référence :
            return true;                           // on ne peut pas lui passer $this->getGrades()
        }
        return false;
    }
}`)}

### Utilisation (exemple du cours)
${php(`<?php
$s = new Student("Paul", 1988, 2013);
if (!$s->addGrade(130)) {
    echo "Error adding grade... <br />";   // 130 est refusé
}
$s->display();   // Name, Age (Person) puis Promotion, Grades (Student)`)}

> **Piège** : \`array_push($this->getGrades(), $g)\` ne marche pas : le getter renvoie une **copie** du tableau (chapitre 8.3). Dans la classe, on modifie l'attribut directement : \`$this->m_grades[] = $g;\` (ou \`array_push($this->m_grades, $g)\`).`,
      rec: "Le constructeur de la fille appelle déjà `parent::__construct` (11.2) : `parent::` marche pour toute méthode de la mère. Passage par valeur d'un tableau : 8.3.",
      alt: "Redéfinir, c'est reprendre la recette de sa mère et y ajouter son ingrédient : on commence par « fais comme maman » (`parent::display()`), puis on ajoute sa touche.",
      pre: ["11.2", "8.3"],
      ecrans: [
        {titre: "Même nom", texte: "Si `Student` définit `display()`, c'est **sa** version qui s'exécute pour un étudiant."},
        {titre: "Réutiliser la mère", texte: "`parent::display();` exécute la version de `Person`, puis on continue avec la suite."},
        {titre: "Résultat", texte: "Pour un étudiant : `Name = …`, `Age = …` (Person), puis `Promotion = …` et les notes (Student)."},
        {titre: "Le piège des copies", texte: "Un getter de tableau renvoie une copie : pour ajouter une note, la méthode modifie `$this->m_grades` directement."},
      ],
      check: {enonce: "Dans `Student::display()`, que fait `parent::display();` ?", choix: ["Exécute la méthode display() de Person", "Rappelle Student::display() (boucle infinie)", "Affiche le nom de la classe mère", "Crée un objet Person"], verif: {attendu: [0]},
        explication: "`parent::` vise la classe mère.\n- Pas de boucle : on n'appelle pas la méthode de la fille.\n- Aucun objet n'est créé."}},

    {id: "11.4", titre: "Le polymorphisme et instanceof",
      corps: `**Polymorphisme** : un même appel produit un comportement **différent selon le type réel** de l'objet. Exemple du cours :

${php(`<?php
class Animal {
    public function display(): void { echo "I am an animal <br />"; }
}
class Bird extends Animal {
    public function display(): void { echo "I am a bird <br />"; }
}
class Lion extends Animal {
    public function display(): void { echo "I am a lion <br />"; }
}

function displayAnimal(Animal $a): void {   // attend un Animal…
    $a->display();
}
displayAnimal(new Animal());   // I am an animal
displayAnimal(new Bird());     // I am a bird   ← un Bird EST un Animal`)}

- La fonction accepte un \`Bird\` là où elle attend un \`Animal\` (car un oiseau **est un** animal).
- \`$a->display()\` appelle la version de la classe **réelle** de l'objet : la nature de \`$b\` (Bird) **n'est pas perdue**. Ce n'est pas un bug : c'est l'héritage.

### instanceof : tester le type
${php(`<?php
$b = new Bird();
var_dump($b instanceof Bird);     // bool(true)
var_dump($b instanceof Animal);   // bool(true)  : un Bird est un Animal
var_dump(new Animal() instanceof Bird);   // bool(false)`)}

Intérêt : **flexibilité**, **extensibilité** (ajouter un \`Cat\` sans toucher à \`displayAnimal\`), **réutilisabilité**.

> **Depuis le C** : le cours le note : en C++, le type réel peut être perdu (il faut \`virtual\`). En PHP, toutes les méthodes sont « virtuelles » : c'est toujours la version du type réel qui s'exécute.`,
      rec: "Redéfinition d'une méthode (11.3) ; paramètres typés (8.4) : ici le type est une classe.",
      alt: "Le dresseur dit « Montre-toi ! » à chaque animal : le même ordre, mais l'oiseau chante et le lion rugit. Le dresseur n'a pas besoin de savoir qui est qui.",
      pre: ["11.3", "8.4"],
      ecrans: [
        {titre: "Même ordre, réponses différentes", texte: "`$a->display()` affiche « I am a bird » si `$a` est un `Bird`, « I am a lion » si c'est un `Lion`."},
        {titre: "Paramètre de type mère", texte: "`function displayAnimal(Animal $a)` accepte un `Animal`, un `Bird`, un `Lion`… tout ce qui **est un** Animal."},
        {titre: "Le type réel", texte: "Même passé « en tant qu'Animal », un Bird reste un Bird : sa propre méthode est appelée."},
        {titre: "instanceof", texte: "`$x instanceof Animal` : vrai pour un Animal et pour toutes ses filles."},
        {titre: "Extensible", texte: "Ajouter `class Cat extends Animal` avec son `display()` : `displayAnimal` marche avec les chats sans changer une ligne."},
      ],
      check: {enonce: "Avec les classes du cours, qu'affiche `displayAnimal(new Lion());` ?", choix: ["I am a lion", "I am an animal", "une TypeError", "rien"], verif: {attendu: [0]},
        explication: "Un Lion est un Animal (accepté), et c'est sa propre `display()` qui s'exécute.\n- « animal » : le type réel n'est pas perdu en PHP.\n- Pas d'erreur : le type correspond par héritage."}},

    {id: "11.5", titre: "Les classes abstraites",
      corps: `Une **classe abstraite** est une classe **incomplète, non instanciable**. Elle possède **au minimum une méthode abstraite** (déclarée sans corps) et **doit être héritée**.

${php(`<?php
abstract class AbstractAnimal {
    public function __construct() { /* … */ }

    // méthode abstraite : pas de corps, juste la signature
    abstract public function type(): void;
}

class NewBird extends AbstractAnimal {
    // il faut implémenter TOUTES les méthodes abstraites
    public function type(): void {
        echo "Type = NewBird <br />";
    }
}

// $animal = new AbstractAnimal();   // interdit : classe abstraite
$animal = new NewBird();
$animal->type();                     // Type = NewBird`)}

- \`abstract\` devant \`class\` et devant chaque méthode sans corps (terminée par \`;\`).
- Les classes dérivées **doivent redéfinir** les méthodes abstraites, sinon erreur fatale.
- But : **définir les grandes lignes** du comportement d'une famille de classes (« tout animal a un \`type()\` »), et **factoriser** ce qui est commun.

> **Piège** : \`new AbstractAnimal()\` → *Cannot instantiate abstract class*.`,
      schema: UML(D_ANIMAL),
      rec: "Polymorphisme (11.4) : la méthode du type réel s'exécute. Une classe abstraite garantit que chaque fille **a** cette méthode.",
      alt: "Une classe abstraite est un formulaire à trous : « Nom de l'animal : ____, Cri : ____ ». On ne peut pas l'envoyer tel quel ; chaque espèce doit remplir les trous (implémenter les méthodes abstraites).",
      pre: ["11.4"],
      ecrans: [
        {titre: "Incomplète", texte: "```php\n<?php\nabstract class Forme {\n    abstract public function aire(): float;\n}\n```\n`aire` n'a pas de corps.", schema: UML(D_ANIMAL), surligne: ["animal"]},
        {titre: "Non instanciable", texte: "`new Forme()` → erreur fatale : on ne crée pas d'objet à partir d'un plan incomplet."},
        {titre: "Les filles complètent", texte: "```php\n<?php\nclass Carre extends Forme {\n    public function aire(): float { return 4.0; }\n}\n```"},
        {titre: "Oubli = erreur", texte: "Une fille qui n'implémente pas `aire()` → *Class Carre contains 1 abstract method…*"},
      ],
      check: {enonce: "Qu'est-ce qui est **interdit** avec `abstract class Forme` ?", choix: ["`new Forme()`", "`class Carre extends Forme`", "écrire une méthode non abstraite dans Forme", "un constructeur dans Forme"], verif: {attendu: [0]},
        explication: "Une classe abstraite n'est pas instanciable.\n- L'hériter est justement son but.\n- Elle peut contenir des méthodes concrètes et un constructeur."}},

    {id: "11.6", titre: "Héritage multiple et traits",
      corps: `L'**héritage multiple** (une fille avec **plusieurs** mères) existe dans quelques langages, mais pose des **problèmes majeurs** :
- l'**héritage en diamant** (deux mères qui héritent d'une même grand-mère : on hérite deux fois de la même chose) ;
- l'**ambiguïté sur le nom des méthodes** (les deux mères ont un \`run()\` : lequel garder ?) ;
- les **constructeurs** (dans quel ordre les appeler ?).

Solution de Java et PHP : **interdire l'héritage multiple**. PHP propose les **traits** pour partager du code entre classes :

${php(`<?php
trait FlyingObject {
    public function fly(): void { echo "I can fly <br />"; }
}
trait MotorizedObject {
    public function run(): void { echo "I can run <br />"; }
}

class Plane {
    use FlyingObject, MotorizedObject;   // on « colle » le code des deux traits

    public function test(): void {
        $this->fly();
        $this->run();
    }
}
(new Plane())->test();   // I can fly / I can run`)}

- Un **trait** se déclare comme une classe, avec \`trait\`, et **ne s'instancie pas**.
- \`use NomDuTrait;\` **dans** la classe copie ses méthodes dans la classe.
- Une classe peut utiliser **plusieurs** traits **et** hériter d'une classe mère.

> **À retenir** : le cours conseille d'utiliser des traits **seulement si vraiment nécessaire** : l'héritage multiple est difficile à mettre en place correctement et à maintenir.`,
      schema: UML(D_TRAIT),
      rec: "`extends` n'accepte qu'une seule mère (11.1).",
      alt: "Un trait est une compétence qu'on ajoute à une classe, comme un badge « sait voler » ou « a un moteur ». L'avion n'est pas l'enfant d'un oiseau et d'une voiture ; il a simplement les deux badges.",
      pre: ["11.1"],
      ecrans: [
        {titre: "Deux mères ?", texte: "Un avion « vole » et « a un moteur ». Hériter à la fois de `FlyingObject` et de `MotorizedObject` est interdit en PHP."},
        {titre: "Le diamant", texte: "Si les deux mères héritent d'`Objet`, l'avion hériterait deux fois d'`Objet` : quel constructeur, quelles méthodes ?"},
        {titre: "Les traits", texte: "```php\n<?php\ntrait FlyingObject {\n    public function fly(): void { echo \"I can fly\"; }\n}\n```", schema: UML(D_TRAIT), surligne: ["fly"]},
        {titre: "use", texte: "```php\n<?php\nclass Plane {\n    use FlyingObject, MotorizedObject;\n}\n```\nLes méthodes `fly()` et `run()` deviennent des méthodes de `Plane`.", schema: UML(D_TRAIT), surligne: ["plane>fly", "plane>mot"]},
      ],
      check: {enonce: "Comment une classe utilise-t-elle le trait `FlyingObject` ?", choix: ["`use FlyingObject;` à l'intérieur de la classe", "`class Plane extends FlyingObject`", "`new FlyingObject()`", "`include FlyingObject;`"], verif: {attendu: [0]},
        explication: "`use` dans le corps de la classe.\n- `extends` est réservé aux classes.\n- Un trait ne s'instancie pas.\n- `include` charge un fichier, pas un trait."}},
  ],
  items: [
    qcm("php11-001", "11.1", "Quelle relation se traduit par `extends` ?", ["« est un »", "« contient »", "« utilise »", "« possède plusieurs »"],
      "L'héritage est la relation « est un » : un étudiant est une personne."),
    multi("php11-002", "11.1", "Coche les avantages de l'héritage cités dans le cours.", ["Factorisation du code", "Réutilisabilité", "Modularité", "Exécution plus rapide"], [0, 1, 2],
      "Factorisation, réutilisabilité, modularité (et création d'interfaces). La vitesse n'est pas un argument."),
    saisie("php11-003", "11.1", "Combien de classes mères peut avoir une classe PHP avec `extends` ?", ["1"], "Une seule : pas d'héritage multiple en PHP.", {num: 1}),
    qcm("php11-004", "11.2", "Un attribut `private` dans `Person`. La fille `Student` peut-elle écrire `$this->m_age` ?", ["Non : il faut passer par un getter", "Oui", "Oui, mais seulement en lecture", "Seulement dans son constructeur"],
      "`private` est invisible dans les filles (le cours : « CANNOT be modified in derived classes »).\n- C'est `protected` qui serait visible."),
    trous("php11-005", "11.2", "<?php\nclass Employee extends Person {\n    private int $m_salary;\n    public function __construct(string $name, int $year, int $salary) {\n        [_]::__construct($name, $year);\n        [_]->m_salary = $salary;\n    }\n}", ["parent", "$this", "self", "Person"], ["parent", "$this"],
      "`parent::__construct` initialise la partie Person, puis `$this->m_salary` la partie Employee."),
    qcm("php11-006", "11.2", "Quelle visibilité rend un attribut accessible dans la classe **et ses filles**, mais pas ailleurs ?", ["`protected`", "`private`", "`public`", "`static`"],
      "`protected` (`#` dans le diagramme)."),
    saisie("php11-007", "11.3", "Qu'affiche ce code ?\n```php\n<?php\nclass A {\n    public function f(): void { echo \"[[X]]\"; }\n}\nclass B extends A {\n    public function f(): void { parent::f(); echo \"[[Y]]\"; }\n}\n(new B())->f();\n```", ["[[X]][[Y]]"],
      "`B::f` appelle d'abord `A::f` ([[X]]) puis affiche [[Y]] : **[[X]][[Y]]**.", {motif: "[[X]][[Y]]", exemple: "[[X]][[Y]]", flags: ""}),
    qcm("php11-008", "11.3", "Pourquoi `array_push($this->getGrades(), $g)` ne marche-t-il pas ?", ["Le getter renvoie une copie du tableau, pas l'attribut lui-même", "`array_push` n'existe pas", "Les tableaux sont interdits dans les classes", "Il faut écrire `parent::getGrades()`"],
      "Le cours le signale : `array_push` a besoin d'une **référence** ; le getter renvoie une copie (passage par valeur)."),
    saisie("php11-009", "11.3", "Un étudiant reçoit `addGrade([[G1]])`, `addGrade([[G2]])`, `addGrade([[G3]])` (notes acceptées entre 0 et 20). Combien de notes sont enregistrées ?", ["[[R]]"], "Seules les notes de 0 à 20 passent : **[[R]]**.", {num: "[[R]]"}),
    saisie("php11-010", "11.4", "Avec les classes `Animal`, `Bird`, `Lion` du cours, qu'affiche `displayAnimal(new [[C]]());` ?", ["[[R]]"], "La méthode du type réel s'exécute : **[[R]]**.", {motif: "\\s*[[R]]\\s*!?\\s*", exemple: "[[R]]"}),
    qcm("php11-011", "11.4", "Que vaut `(new Bird()) instanceof Animal` si `Bird extends Animal` ?", ["`true`", "`false`", "une erreur", "`\"Bird\"`"],
      "Un Bird est un Animal : `instanceof` est vrai pour la classe et toutes ses mères."),
    multi("php11-012", "11.4", "Coche ce que permet le polymorphisme selon le cours.", ["Flexibilité", "Extensibilité", "Réutilisabilité", "Héritage multiple"], [0, 1, 2],
      "Flexibilité, extensibilité, réutilisabilité. L'héritage multiple n'a rien à voir."),
    qcm("php11-013", "11.5", "Qu'est-ce qu'une méthode abstraite ?", ["Une méthode déclarée sans corps, que les filles doivent implémenter", "Une méthode privée", "Une méthode vide `{ }`", "Une méthode statique"],
      "`abstract public function type(): void;` : signature seule, terminée par `;`.\n- Une méthode `{ }` vide a un corps (vide)."),
    trous("php11-014", "11.5", "<?php\n[_] class Forme {\n    [_] public function aire(): float;\n}\nclass Carre [_] Forme {\n    public function aire(): float { return 4.0; }\n}", ["abstract", "abstract", "extends", "static", "use"], ["abstract", "abstract", "extends"],
      "`abstract` devant la classe et devant la méthode sans corps ; la fille l'hérite avec `extends`."),
    qcm("php11-015", "11.5", "Une fille d'une classe abstraite n'implémente pas sa méthode abstraite. Que se passe-t-il ?", ["Erreur fatale, sauf si la fille est elle-même déclarée abstract", "Rien, la méthode est ignorée", "La méthode renvoie null", "Un simple avertissement"],
      "PHP exige que toutes les méthodes abstraites soient implémentées (ou que la fille soit abstraite à son tour)."),
    qcm("php11-016", "11.6", "Lequel n'est **pas** un problème de l'héritage multiple cité par le cours ?", ["La lenteur d'exécution", "L'héritage en diamant", "L'ambiguïté sur le nom des méthodes", "Les constructeurs"],
      "Le cours cite : diamant, ambiguïté des noms, constructeurs."),
    saisie("php11-017", "11.6", "Quel mot-clé déclare un trait ?", ["trait"], "`trait NomDuTrait { … }`, puis `use NomDuTrait;` dans une classe.", {motif: "trait"}),

    exo("php11-101", "11.3", "Person, Student, Employee", {origine: "cours",
      enonce: BLOC(but("coder l'héritage simple du cours : une mère `Person` et deux filles."),
        laClasse("`Person` (`m_name` protected, `m_birthdayYear` protected, constructeur, getter `getName`, méthode `display()` qui affiche `Name = …`) ; `Student extends Person` (attribut `m_promotion`, constructeur `(name, year, promotion)`, `display()` qui appelle `parent::display()` puis affiche `Promotion = …`) ; `Employee extends Person` (attribut `m_salary`, `display()` qui ajoute `Salary = …`). Chaque ligne affichée finit par `<br />`."),
        recoit("`$_GET['type']` : `student` ou `employee`", "`$_GET['nom']`, `$_GET['annee']`, `$_GET['info']` : nom, année de naissance, promotion (ou salaire)"),
        fait("crée l'objet du bon type ;", "appelle `display()`."), affiche("2 lignes : `Name = …` puis `Promotion = …` ou `Salary = …`."), exemple("type=[[TY]], nom=[[N]], annee=1990, info=[[I]]", "Name = [[N]]\n[[LIB]] = [[I]]")),
      guidage: "**Plan** : la mère d'abord → les deux filles (`parent::__construct`, `parent::display()`) → un `if` sur `type` pour choisir la classe.",
      etapes: [
        etape("Écris la première instruction du constructeur de `Student` (elle initialise la partie Person).", "1re instruction ?", re(`parent::__construct\\s*\\(\\s*\\$name\\s*,\\s*\\$birthdayYear\\s*\\)\\s*;?`, "parent::__construct($name, $birthdayYear);", ""),
          "`parent::__construct($name, $birthdayYear);`", {indices: ["`parent::` puis le nom du constructeur."]}),
        code("Écris le script complet. Pour l'objet : `if ($_GET['type'] === 'student') { $p = new Student(…); } else { $p = new Employee(…); }` (convertis l'année et l'info avec `(int)`), puis `$p->display();`.", "Écris le script complet.",
          `<?php\nclass Person\n{\n    protected string $m_name;\n    protected int $m_birthdayYear;\n\n    public function __construct(string $name, int $birthdayYear) {\n        $this->m_name = $name;\n        $this->m_birthdayYear = $birthdayYear;\n    }\n\n    public function getName(): string { return $this->m_name; }\n\n    public function display(): void {\n        echo "Name = " . $this->getName() . "<br />";\n    }\n}\n\nclass Student extends Person\n{\n    private int $m_promotion;\n\n    public function __construct(string $name, int $birthdayYear, int $promotion) {\n        parent::__construct($name, $birthdayYear);\n        $this->m_promotion = $promotion;\n    }\n\n    public function display(): void {\n        parent::display();\n        echo "Promotion = " . $this->m_promotion . "<br />";\n    }\n}\n\nclass Employee extends Person\n{\n    private int $m_salary;\n\n    public function __construct(string $name, int $birthdayYear, int $salary) {\n        parent::__construct($name, $birthdayYear);\n        $this->m_salary = $salary;\n    }\n\n    public function display(): void {\n        parent::display();\n        echo "Salary = " . $this->m_salary . "<br />";\n    }\n}\n\nif ($_GET['type'] === 'student') {\n    $p = new Student($_GET['nom'], (int) $_GET['annee'], (int) $_GET['info']);\n} else {\n    $p = new Employee($_GET['nom'], (int) $_GET['annee'], (int) $_GET['info']);\n}\n$p->display();`,
          [T({get: {type: "[[TY]]", nom: "[[N]]", annee: "1990", info: "[[I]]"}}), T({get: {type: "student", nom: "Paul", annee: "1988", info: "2013"}}), T({get: {type: "employee", nom: "Lina", annee: "2000", info: "12300"}})],
          {exige: [{motif: "class\\s+Student\\s+extends\\s+Person", msg: "Student doit hériter de Person (extends)."}, {motif: "class\\s+Employee\\s+extends\\s+Person", msg: "Employee doit hériter de Person (extends)."}, {motif: "parent::display\\s*\\(", msg: "Réutilise l'affichage de la mère avec parent::display()."}],
            indices: ["Chaque fille : un attribut, un constructeur qui commence par `parent::__construct`, un `display` qui commence par `parent::display()`.", "Le nom est `protected` : la fille pourrait aussi le lire, mais `parent::display()` s'en charge."], duree: 10}),
      ]}),
    exo("php11-102", "11.4", "Véhicules", {origine: "td",
      enonce: BLOC(but("utiliser l'héritage et la redéfinition sur une famille de véhicules. (Cours, exercice slides 101 à 103)"),
        laClasse("`Vehicule` (attributs protected `m_plaque`, `m_vitesse` = 0, `m_passagers` = 0 ; méthodes `ajouterPassager(): void`, `rouler(int $v): void`, `getVitesse(): int`, `maxPassagers(): int` qui renvoie 4, `vitesseMax(): int` qui renvoie 130). `Moto` et `Camion` redéfinissent `maxPassagers()` (2). `Camion` a en plus une cargaison (`charger(string $c)`, `decharger()`) et redéfinit `vitesseMax()` : 70 chargé, 90 sinon.\n- `ajouterPassager` affiche `Trop de passagers` si le maximum est atteint ;\n- `rouler($v)` règle la vitesse à `min($v, vitesseMax())`."),
        recoit("`$_GET['type']` : `voiture`, `moto` ou `camion`", "`$_GET['passagers']` : nombre de passagers à faire monter", "`$_GET['vitesse']` : vitesse demandée", "`$_GET['charge']` : `oui` pour charger le camion (facultatif)"),
        fait("crée le véhicule (plaque `AB-123-CD`) ;", "fait monter les passagers un par un ;", "charge le camion si demandé ;", "le fait rouler à la vitesse demandée."),
        affiche("les éventuels `Trop de passagers`, puis `Vitesse : …`. Chaque ligne finit par `<br />`."), exemple("type=[[TY]], passagers=[[P]], vitesse=[[V]][[CH]]", "[[PAGE]]")),
      guidage: "**Plan** : une mère qui fait le travail commun → les filles ne redéfinissent que ce qui change (`maxPassagers`, `vitesseMax`) → `rouler` (dans la mère) appelle `$this->vitesseMax()` : polymorphisme.",
      etapes: [
        etape("Dans `Vehicule::rouler(int $v)`, écris l'affectation de la vitesse (polymorphisme : `vitesseMax()` dépend du type réel).", "Affectation ?", re(`\\$this->m_vitesse\\s*=\\s*min\\s*\\(\\s*\\$v\\s*,\\s*\\$this->vitesseMax\\(\\)\\s*\\)\\s*;?|\\$this->m_vitesse\\s*=\\s*min\\s*\\(\\s*\\$this->vitesseMax\\(\\)\\s*,\\s*\\$v\\s*\\)\\s*;?`, "$this->m_vitesse = min($v, $this->vitesseMax());", ""),
          "`$this->m_vitesse = min($v, $this->vitesseMax());` : pour un camion, c'est `Camion::vitesseMax()` qui répond.", {indices: ["`min` de la vitesse demandée et de la vitesse max."], duree: 1}),
        etape("Un camion **chargé** roule à 120 demandés. Quelle vitesse ?", "Vitesse ?", nb(70), "Chargé : vitesse max 70, donc **70**.", {indices: ["Relis la règle du camion."]}),
        code("Écris le script complet (les 4 classes, puis le programme).", "Écris le script complet.",
          `<?php\nclass Vehicule\n{\n    protected string $m_plaque;\n    protected int $m_vitesse = 0;\n    protected int $m_passagers = 0;\n\n    public function __construct(string $plaque) {\n        $this->m_plaque = $plaque;\n    }\n\n    public function maxPassagers(): int { return 4; }\n    public function vitesseMax(): int { return 130; }\n    public function getVitesse(): int { return $this->m_vitesse; }\n\n    public function ajouterPassager(): void {\n        if ($this->m_passagers < $this->maxPassagers()) {\n            $this->m_passagers++;\n        } else {\n            echo "Trop de passagers<br />";\n        }\n    }\n\n    public function rouler(int $v): void {\n        $this->m_vitesse = min($v, $this->vitesseMax());\n    }\n}\n\nclass Voiture extends Vehicule\n{\n}\n\nclass Moto extends Vehicule\n{\n    public function maxPassagers(): int { return 2; }\n}\n\nclass Camion extends Vehicule\n{\n    private string $m_cargaison = "";\n\n    public function maxPassagers(): int { return 2; }\n    public function charger(string $c): void { $this->m_cargaison = $c; }\n    public function decharger(): void { $this->m_cargaison = ""; }\n    public function vitesseMax(): int {\n        return $this->m_cargaison !== "" ? 70 : 90;\n    }\n}\n\n$type = $_GET['type'];\nif ($type === 'moto') {\n    $v = new Moto("AB-123-CD");\n} elseif ($type === 'camion') {\n    $v = new Camion("AB-123-CD");\n} else {\n    $v = new Voiture("AB-123-CD");\n}\nfor ($i = 0; $i < (int) $_GET['passagers']; $i++) {\n    $v->ajouterPassager();\n}\nif ($v instanceof Camion && ($_GET['charge'] ?? '') === 'oui') {\n    $v->charger("sable");\n}\n$v->rouler((int) $_GET['vitesse']);\necho "Vitesse : " . $v->getVitesse() . "<br />";`,
          [T({get: {type: "[[TY]]", passagers: "[[P]]", vitesse: "[[V]]", charge: "[[CHV]]"}}), T({get: {type: "camion", passagers: "2", vitesse: "120", charge: "oui"}}), T({get: {type: "camion", passagers: "1", vitesse: "120"}}), T({get: {type: "voiture", passagers: "3", vitesse: "150"}}), T({get: {type: "moto", passagers: "3", vitesse: "90"}})],
          {exige: [{motif: "class\\s+Moto\\s+extends\\s+Vehicule", msg: "Moto hérite de Vehicule."}, {motif: "class\\s+Camion\\s+extends\\s+Vehicule", msg: "Camion hérite de Vehicule."}, {motif: "class\\s+Voiture\\s+extends\\s+Vehicule", msg: "Voiture hérite de Vehicule."}, {motif: "\\$this->vitesseMax\\s*\\(", msg: "rouler doit utiliser $this->vitesseMax() (polymorphisme)."}],
            indices: ["`Voiture` peut être vide : elle hérite de tout.", "Pour la charge : `if ($v instanceof Camion && ($_GET['charge'] ?? '') === 'oui') { $v->charger(\"sable\"); }`"], duree: 12}),
      ]}),
    exo("php11-103", "11.5", "Combat au tour par tour", {origine: "td",
      enonce: BLOC(but("utiliser une classe abstraite et le polymorphisme pour un mini RPG. (Cours, exercice slides 119 à 121)"),
        laClasse("`Personnage` **abstraite** : attribut protected `m_vie` = 100, `getVie()`, `estVivant(): bool`, `recevoir(int $degats): void`, et une méthode **abstraite** `attaquer(): int` qui renvoie les dégâts infligés. Trois filles :\n- `Magicien` : 50 points de magie ; une attaque coûte 10 magie et fait **20** dégâts ; sans magie, 0 dégât ;\n- `Guerrier` : épée, **15** dégâts ;\n- `Elfe` : 20 flèches ; une attaque coûte 1 flèche et fait **10** dégâts ; sans flèche, 0 dégât.\nEt `Ennemi` (100 points de vie, inflige **13** dégâts, ne se défend pas)."),
        recoit("`$_GET['perso']` : `magicien`, `guerrier` ou `elfe`"),
        fait("crée le personnage et l'ennemi ;", "le joueur commence ; à chaque tour : le personnage attaque (l'ennemi perd ses dégâts), puis, si l'ennemi est encore vivant, il attaque (le personnage perd 13) ;", "on s'arrête dès que l'un des deux n'a plus de vie (≤ 0), ou après 30 tours."),
        affiche("`Vainqueur : joueur` ou `Vainqueur : ennemi` (ou `Match nul` après 30 tours), puis `Tours : …`."), exemple("perso=[[PE]]", "[[PAGE]]")),
      guidage: "**Plan** : la classe abstraite → 3 filles qui implémentent `attaquer()` → l'ennemi → une boucle `while` avec un compteur de tours.\n\n**Polymorphisme** : la boucle appelle `$joueur->attaquer()` sans savoir si c'est un magicien, un guerrier ou un elfe.",
      etapes: [
        etape("Écris la déclaration de la méthode abstraite `attaquer` dans `Personnage`.", "Déclaration ?", re(`abstract\\s+public\\s+function\\s+attaquer\\s*\\(\\s*\\)\\s*:\\s*int\\s*;|public\\s+abstract\\s+function\\s+attaquer\\s*\\(\\s*\\)\\s*:\\s*int\\s*;`, "abstract public function attaquer(): int;", ""),
          "`abstract public function attaquer(): int;` : pas de corps, un `;` final.", {indices: ["Mot-clé `abstract`, signature complète, pas d'accolades."]}),
        etape("Combien d'attaques au plus fait un magicien avant de tomber à court de magie ?", "Nombre d'attaques ?", nb(5), "50 / 10 = **5** attaques (100 dégâts : juste assez pour vaincre un ennemi à 100).", {indices: ["Magie de départ / coût d'une attaque."]}),
        code("Écris le script complet : la classe abstraite, les trois filles, l'ennemi, puis le combat.", "Écris le script complet.",
          `<?php\nabstract class Personnage\n{\n    protected int $m_vie = 100;\n\n    public function getVie(): int { return $this->m_vie; }\n    public function estVivant(): bool { return $this->m_vie > 0; }\n    public function recevoir(int $degats): void { $this->m_vie -= $degats; }\n\n    abstract public function attaquer(): int;\n}\n\nclass Magicien extends Personnage\n{\n    private int $m_magie = 50;\n\n    public function attaquer(): int {\n        if ($this->m_magie >= 10) {\n            $this->m_magie -= 10;\n            return 20;\n        }\n        return 0;\n    }\n}\n\nclass Guerrier extends Personnage\n{\n    public function attaquer(): int {\n        return 15;\n    }\n}\n\nclass Elfe extends Personnage\n{\n    private int $m_fleches = 20;\n\n    public function attaquer(): int {\n        if ($this->m_fleches > 0) {\n            $this->m_fleches--;\n            return 10;\n        }\n        return 0;\n    }\n}\n\nclass Ennemi\n{\n    private int $m_vie = 100;\n\n    public function estVivant(): bool { return $this->m_vie > 0; }\n    public function recevoir(int $degats): void { $this->m_vie -= $degats; }\n    public function attaquer(): int { return 13; }\n}\n\n$choix = $_GET['perso'];\nif ($choix === 'magicien') {\n    $joueur = new Magicien();\n} elseif ($choix === 'elfe') {\n    $joueur = new Elfe();\n} else {\n    $joueur = new Guerrier();\n}\n$ennemi = new Ennemi();\n$tours = 0;\nwhile ($joueur->estVivant() && $ennemi->estVivant() && $tours < 30) {\n    $tours++;\n    $ennemi->recevoir($joueur->attaquer());\n    if ($ennemi->estVivant()) {\n        $joueur->recevoir($ennemi->attaquer());\n    }\n}\nif (!$ennemi->estVivant()) {\n    echo "Vainqueur : joueur<br />";\n} elseif (!$joueur->estVivant()) {\n    echo "Vainqueur : ennemi<br />";\n} else {\n    echo "Match nul<br />";\n}\necho "Tours : " . $tours;`,
          [T({get: {perso: "[[PE]]"}}), T({get: {perso: "magicien"}}), T({get: {perso: "guerrier"}}), T({get: {perso: "elfe"}})],
          {exige: [{motif: "abstract\\s+class\\s+Personnage", msg: "Personnage doit être une classe abstraite."}, {motif: "abstract\\s+(public\\s+)?function\\s+attaquer|public\\s+abstract\\s+function\\s+attaquer", msg: "attaquer doit être une méthode abstraite de Personnage."}, {motif: "extends\\s+Personnage", msg: "Les personnages héritent de Personnage."}],
            indices: ["La boucle : `while ($joueur->estVivant() && $ennemi->estVivant() && $tours < 30)`.", "Dans la boucle : le joueur frappe d'abord, l'ennemi riposte seulement s'il est encore vivant."], duree: 14}),
      ]}),
  ],
};

const combat = p => { let vj = 100, ve = 100, t = 0, mag = 50, fl = 20;
  const att = () => p === "magicien" ? (mag >= 10 ? (mag -= 10, 20) : 0) : p === "elfe" ? (fl > 0 ? (fl--, 10) : 0) : 15;
  while(vj > 0 && ve > 0 && t < 30){ t++; ve -= att(); if(ve > 0) vj -= 13; }
  return (ve <= 0 ? "Vainqueur : joueur" : vj <= 0 ? "Vainqueur : ennemi" : "Match nul") + "\nTours : " + t; };
const veh = (ty, p, v, ch) => { const max = ty === "voiture" ? 4 : 2; const o = []; for(let i = 0; i < p; i++) if(i >= max) o.push("Trop de passagers");
  const vm = ty === "camion" ? (ch ? 70 : 90) : 130; o.push("Vitesse : " + Math.min(v, vm)); return o.join("\n"); };
export default {
  banque: "php/php-11-heritage.json", n: 6,
  items: {
    "php11-007": {tirer: R => R.un([{X: "A", Y: "B"}, {X: "mere", Y: "fille"}, {X: "1", Y: "2"}, {X: "Bon", Y: "jour"}, {X: "x", Y: "y"}])},
    "php11-009": {tirer: R => ({G1: R.entre(0, 20), G2: R.un([25, -2, 130, 21]), G3: R.un([10.5, 12, 30, -1, 20])}), deriver: v => ({R: [v.G1, v.G2, v.G3].filter(g => g >= 0 && g <= 20).length})},
    "php11-010": {tirer: R => R.un([{C: "Bird", R: "I am a bird"}, {C: "Lion", R: "I am a lion"}, {C: "Animal", R: "I am an animal"}])},
    "php11-101": {tirer: R => { const TY = R.un(["student", "employee"]); return {TY, N: R.un(["Pierre", "Ines", "Hugo", "Lea"]), I: TY === "student" ? R.entre(2020, 2030) : R.entre(1800, 4000), LIB: TY === "student" ? "Promotion" : "Salary"}; }},
    "php11-102": {tirer: R => { const TY = R.un(["voiture", "moto", "camion"]); const P = R.entre(1, 5), V = R.un([60, 80, 100, 120, 150]); const ch = TY === "camion" && R.un([true, false]);
        return {TY, P, V, CH: ch ? ", charge=oui" : "", CHV: ch ? "oui" : "non", PAGE: veh(TY, P, V, ch)}; }},
    "php11-103": {tirer: R => { const PE = R.un(["magicien", "guerrier", "elfe"]); return {PE, PAGE: combat(PE)}; }},
  },
};

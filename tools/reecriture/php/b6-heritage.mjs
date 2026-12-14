/* Brique 6 du module PHP : Héritage, polymorphisme, exceptions (ch. 11 et 12). Réécriture du 15 déc. 2026. */
import {code, C, CM, T, Q, LIT, EXO, t} from "./outils.mjs";

const B = "php-b-heritage";
const carte = (id, recto, verso) => ({id, recto, verso});
const err = src => "Quelle est l'erreur dans ce code ?\n" + code(src);

const ch11 = {
  briques: [{id: B, titre: "Héritage, polymorphisme, exceptions", notions: ["11.1", "11.2", "11.3", "11.4", "11.5", "11.6", "12.1", "12.2", "12.3", "12.4"]}],
  retirerBriques: ["php-11-heritage-b-01"],
  brique: B,
  notions: {
    "11.1": {sert: "Quand plusieurs classes partagent des attributs (Person / Student / Employee, Vehicle / Car), l'héritage évite de les réécrire.",
      cartes: [carte("php11-c-01", "Déclarer `Student`, fille de `Person` ?", "`class Student extends Person { … }` (une seule classe mère en PHP)")]},
    "11.2": {sert: "La fille doit construire la partie « mère » de l'objet (`parent::__construct`) et ne voit que les membres `protected` ou `public`.",
      cartes: [carte("php11-c-02", "`private`, `protected` : lequel est visible dans une classe fille ?", "`protected` (visible dans la classe et ses filles) ; `private` reste réservé à la classe qui le déclare."),
               carte("php11-c-03", "Appeler le constructeur de la mère ?", "`parent::__construct($name, $year);`, en 1re instruction du constructeur de la fille")]},
    "11.3": {sert: "Redéfinir `display()` dans la fille et rappeler `parent::display()` : on complète le comportement sans le recopier.",
      cartes: [carte("php11-c-04", "Réutiliser la méthode de la mère dans sa redéfinition ?", "`parent::display();` puis le code propre à la fille")]},
    "11.4": {sert: "Une fonction qui reçoit un `Animal` marche avec un `Lion` ou un `Bird` : c'est le polymorphisme, au cœur de l'exo Actor / Wizard / Warrior.",
      cartes: [carte("php11-c-05", "Polymorphisme ?", "Le comportement d'un objet dépend de son type **réel** : `displayAnimal(new Bird())` appelle `Bird::display`. `instanceof` teste le type.")], methode: "php11-105"},
    "11.5": {sert: "Une classe abstraite (`Actor`, `Shape`) fixe les méthodes que toutes les filles doivent écrire, comme `attack` dans l'exo du prof.",
      cartes: [carte("php11-c-06", "Classe abstraite selon le cours ?", "Classe incomplète, non instanciable, avec au moins une méthode `abstract` (sans corps) ; elle doit être héritée.")]},
    "11.6": {sert: "PHP refuse l'héritage multiple ; quand une classe doit cumuler des comportements, on utilise des traits.",
      cartes: [carte("php11-c-07", "Remplacer l'héritage multiple en PHP ?", "Des `trait`, utilisés avec `use FlyingObject, MotorizedObject;` dans la classe")]},
  },
  items: {
    "php11-001": {niveau: 1}, "php11-002": {niveau: 1},
    "php11-003": {forme: "question", niveau: 1, enonce: null,
      etapes: [{notions: ["11.1", "11.6"], question: "Combien de classes mères peut avoir une classe PHP avec `extends` ?", rep: T("1", "une"),
        corrige: "**Une seule** : PHP n'a pas d'héritage multiple (on utilise des traits pour cumuler des comportements)."}]},
    "php11-004": {niveau: 2, etapes: [{notions: ["11.2"], question: "Un attribut `private int $m_age` est déclaré dans `Person`. Dans la fille `Student`, peut-on utiliser `$this->m_age` pour modifier l'âge ?",
      rep: C("Non : il faut passer par un getter / setter (ou déclarer l'attribut `protected`)", "Oui", "Oui, mais seulement en lecture", "Seulement dans son constructeur"),
      corrige: "`private` est réservé à `Person` (le cours : « CANNOT be modified in derived classes »). Depuis `Student`, `$this->m_age` ne désigne **pas** l'attribut de la mère : le lire donne un avertissement, l'écrire crée une nouvelle propriété dynamique (dépréciée en PHP 8.2) et l'âge de `Person` ne change pas.\n- *Oui* : ce serait le cas avec `protected`.\n- *En lecture* : non plus.\n- *Constructeur* : la visibilité est la même partout dans la fille."}]},
    "php11-005": {niveau: 1}, "php11-006": {niveau: 1}, "php11-007": {niveau: 2}, "php11-008": {niveau: 3},
    "php11-009": {forme: "question", niveau: 2, enonce: null,
      etapes: [{notions: ["11.3"], question: "Un étudiant reçoit `addGrade([[G1]])`, `addGrade([[G2]])`, `addGrade([[G3]])` (notes acceptées entre 0 et 20). Combien de notes sont enregistrées ?", rep: T("[[R]]"),
        corrige: "`addGrade` n'ajoute la note que si elle est entre 0 et 20 (et renvoie `false` sinon) : **[[R]]** notes enregistrées."}]},
    "php11-010": {niveau: 1}, "php11-011": {niveau: 1}, "php11-012": {niveau: 1}, "php11-013": {niveau: 1}, "php11-014": {niveau: 1},
    "php11-015": {niveau: 2}, "php11-016": {niveau: 2}, "php11-017": {niveau: 1},
    "php11-101": EXO({id: "php11-101", notion: "11.3", niveau: 2, origine: "cours", source: "Slides, exemple Person / Student (héritage simple 1 à 10)", titre: "Person et Student", duree: 12,
      enonce: "Le but : écrire une classe fille qui réutilise sa mère.\n\nLa classe `Person` est fournie (nom et année de naissance `protected`, `display()` qui affiche `Name = …` et `Birthday year = …`). Écris `Student extends Person` :\n- attributs privés `m_promotion` et `m_grades` (tableau vide au départ) ;\n- constructeur `(string $name, int $birthdayYear, int $promotion)` qui appelle celui de la mère ;\n- `addGrade(float $grade): bool` qui n'ajoute que les notes entre 0 et 20 et renvoie `true` / `false` ;\n- `display()` qui appelle celle de la mère, puis affiche `Promotion = …` et une ligne `Grade : …` par note, ou `No grades`.\n\nLe programme principal (fourni) crée l'étudiant avec `name`, `year`, `promotion`, ajoute les notes de `grades` (en affichant `Error adding grade...` pour une note refusée), puis appelle `display()`.",
      vars: ["name", "year", "promotion", "grades"],
      tests: [t({name: "Paul", year: 1988, promotion: 2013, grades: [3, 10.5, 130]}, "Error adding grade...\nName = Paul\nBirthday year = 1988\nPromotion = 2013\nGrade : 3\nGrade : 10.5"),
              t({name: "Léa", year: 2006, promotion: 2027, grades: []}, "Name = Léa\nBirthday year = 2006\nPromotion = 2027\nNo grades"), t({name: "Tom", year: 2005, promotion: 2026, grades: [-1, 20]}, "@auto", {cache: true})],
      exemple: `<?php
class Person {
    protected string $m_name;
    protected int $m_birthdayYear;
    public function __construct(string $name, int $birthdayYear) {
        $this->m_name = $name;
        $this->m_birthdayYear = $birthdayYear;
    }
    public function getName(): string { return $this->m_name; }
    public function getBirthdayYear(): int { return $this->m_birthdayYear; }
    public function display(): void {
        echo "Name = " . $this->getName() . "\\n";
        echo "Birthday year = " . $this->getBirthdayYear() . "\\n";
    }
}

class Student extends Person {
    private int $m_promotion;
    private array $m_grades;

    public function __construct(string $name, int $birthdayYear, int $promotion) {
        parent::__construct($name, $birthdayYear);
        $this->m_promotion = $promotion;
        $this->m_grades = [];
    }
    public function getPromotion(): int { return $this->m_promotion; }
    public function getGrades(): array { return $this->m_grades; }
    public function addGrade(float $grade): bool {
        if ($grade >= 0 && $grade <= 20) {
            $this->m_grades[] = $grade;
            return true;
        }
        return false;
    }
    public function display(): void {
        parent::display();
        echo "Promotion = " . $this->getPromotion() . "\\n";
        if (count($this->getGrades()) > 0) {
            foreach ($this->getGrades() as $grade) {
                echo "Grade : " . $grade . "\\n";
            }
        } else {
            echo "No grades\\n";
        }
    }
}

$s = new Student($name, $year, $promotion);
foreach ($grades as $g) {
    if (!$s->addGrade($g)) {
        echo "Error adding grade...\\n";
    }
}
$s->display();`,
      depart: "<?php\n// name, year, promotion et grades sont déjà définis\nclass Person {\n    protected string $m_name;\n    protected int $m_birthdayYear;\n    public function __construct(string $name, int $birthdayYear) {\n        $this->m_name = $name;\n        $this->m_birthdayYear = $birthdayYear;\n    }\n    public function getName(): string { return $this->m_name; }\n    public function getBirthdayYear(): int { return $this->m_birthdayYear; }\n    public function display(): void {\n        echo \"Name = \" . $this->getName() . \"\\n\";\n        echo \"Birthday year = \" . $this->getBirthdayYear() . \"\\n\";\n    }\n}\n\nclass Student extends Person {\n    // à compléter\n}\n\n// programme principal (ne pas modifier)\n$s = new Student($name, $year, $promotion);\nforeach ($grades as $g) {\n    if (!$s->addGrade($g)) {\n        echo \"Error adding grade...\\n\";\n    }\n}\n$s->display();\n",
      exige: [{motif: "parent::__construct\\s*\\(", msg: "Le constructeur de Student appelle celui de Person (parent::__construct)."}, {motif: "parent::display\\s*\\(", msg: "display() réutilise celle de Person (parent::display())."}],
      guidage: "Le constructeur et `display` commencent tous les deux par un appel `parent::…` ; le reste est propre à l'étudiant.",
      raisonnement: "Un `Student` **est une** `Person` : il hérite du nom, de l'année et de `display`. Son constructeur fait d'abord construire la partie `Person` (`parent::__construct`), puis initialise ses propres attributs. Sa version de `display` réutilise celle de la mère (`parent::display()`) avant d'ajouter la promotion et les notes. `addGrade` protège les données : une note hors de [0, 20] est refusée et la méthode renvoie `false`, ce que le programme principal affiche.",
      etapes: [
        {plan: "Le constructeur", question: "Écris la première instruction du constructeur de `Student`.", poids: 1, notions: ["11.2"],
          rep: {type: "texte", motif: "^\\s*parent::__construct\\s*\\(\\s*\\$name\\s*,\\s*\\$birthdayYear\\s*\\)\\s*;?\\s*$", exemple: "parent::__construct($name, $birthdayYear);"},
          indices: ["La mère s'occupe du nom et de l'année."], corrige: "`parent::__construct($name, $birthdayYear);`"},
        {plan: "addGrade", tests: [0], poids: 2, notions: ["11.3"], consigne: "Écris `addGrade` (et un `display` qui appelle déjà `parent::display()`).",
          indices: ["`if ($grade >= 0 && $grade <= 20) { $this->m_grades[] = $grade; return true; } return false;`"],
          corrige: "```php\npublic function addGrade(float $grade): bool {\n    if ($grade >= 0 && $grade <= 20) {\n        $this->m_grades[] = $grade;\n        return true;\n    }\n    return false;\n}\n```"},
        {plan: "display", tests: [0, 1, 2], poids: 3, notions: ["11.3"],
          indices: ["`parent::display();` puis `echo \"Promotion = \" . $this->getPromotion() . \"\\n\";`", "`No grades` si le tableau est vide."],
          corrige: "```php\npublic function display(): void {\n    parent::display();\n    echo \"Promotion = \" . $this->getPromotion() . \"\\n\";\n    if (count($this->getGrades()) > 0) {\n        foreach ($this->getGrades() as $grade) {\n            echo \"Grade : \" . $grade . \"\\n\";\n        }\n    } else {\n        echo \"No grades\\n\";\n    }\n}\n```"},
      ]}),
    "php11-102": EXO({id: "php11-102", notion: "11.2", niveau: 3, origine: "td", source: "Exo type du prof « POO - Classes et héritage » (capture coupée : exemples à confirmer) et slides « Vehicule, Moto, Camion, Voiture »", titre: "Véhicules", duree: 14,
      enonce: "Compléter la classe `Vehicle` avec :\n- 4 membres privés `maxSpeed`, `capacity`, `maxCapacity` et `model` du véhicule\n- Un constructeur `__construct` pour initialiser les variables membres\n- Les getters `getMaxSpeed()`, `getCapacity()`, `getMaxCapacity()`, `getModel()`\n\nCompléter la classe `MotorBike` qui hérite de `Vehicle` avec un constructeur `__construct` qui limite la `maxCapacity` à deux passagers.\n\nCompléter la classe `Car` qui hérite de `Vehicle` avec un constructeur `__construct` qui limite la `maxCapacity` à 4 passagers.\n\nLa vitesse maximale doit être positive. Si la vitesse n'est pas valide, affecter une valeur par défaut de 180. Le nombre de passagers `capacity` ne peut pas dépasser `maxCapacity` (il est alors ramené à `maxCapacity`).\n\nLe programme principal (fourni) crée une `Car` ou une `MotorBike` selon `type` (`car` ou `motorbike`) avec `model`, `maxSpeed` et `capacity`, puis affiche `model : maxSpeed km/h, capacity/maxCapacity`.",
      vars: ["type", "model", "maxSpeed", "capacity"],
      tests: [t({type: "car", model: "Clio", maxSpeed: 190, capacity: 3}, "Clio : 190 km/h, 3/4"), t({type: "motorbike", model: "MT-07", maxSpeed: -20, capacity: 1}, "MT-07 : 180 km/h, 1/2", {nom: "vitesse invalide"}),
              t({type: "motorbike", model: "Vespa", maxSpeed: 95, capacity: 3}, "Vespa : 95 km/h, 2/2", {nom: "trop de passagers"}), t({type: "car", model: "Zoé", maxSpeed: 0, capacity: 5}, "@auto", {cache: true})],
      exemple: `<?php
class Vehicle {
    private int $m_maxSpeed;
    private int $m_capacity;
    private int $m_maxCapacity;
    private string $m_model;

    public function __construct(int $maxSpeed, int $capacity, int $maxCapacity, string $model) {
        $this->m_maxSpeed = $maxSpeed > 0 ? $maxSpeed : 180;
        $this->m_maxCapacity = $maxCapacity;
        $this->m_capacity = min($capacity, $maxCapacity);
        $this->m_model = $model;
    }
    public function getMaxSpeed(): int { return $this->m_maxSpeed; }
    public function getCapacity(): int { return $this->m_capacity; }
    public function getMaxCapacity(): int { return $this->m_maxCapacity; }
    public function getModel(): string { return $this->m_model; }
}

class MotorBike extends Vehicle {
    public function __construct(int $maxSpeed, int $capacity, string $model) {
        parent::__construct($maxSpeed, $capacity, 2, $model);
    }
}

class Car extends Vehicle {
    public function __construct(int $maxSpeed, int $capacity, string $model) {
        parent::__construct($maxSpeed, $capacity, 4, $model);
    }
}

if ($type == "car") {
    $v = new Car($maxSpeed, $capacity, $model);
} else {
    $v = new MotorBike($maxSpeed, $capacity, $model);
}
echo $v->getModel() . " : " . $v->getMaxSpeed() . " km/h, " . $v->getCapacity() . "/" . $v->getMaxCapacity();`,
      depart: "<?php\n// type, model, maxSpeed et capacity sont déjà définis\nclass Vehicle {\n    // à compléter\n}\n\nclass MotorBike extends Vehicle {\n    // à compléter\n}\n\nclass Car extends Vehicle {\n    // à compléter\n}\n\n// programme principal (ne pas modifier)\nif ($type == \"car\") {\n    $v = new Car($maxSpeed, $capacity, $model);\n} else {\n    $v = new MotorBike($maxSpeed, $capacity, $model);\n}\necho $v->getModel() . \" : \" . $v->getMaxSpeed() . \" km/h, \" . $v->getCapacity() . \"/\" . $v->getMaxCapacity();\n",
      exige: [{motif: "class\\s+MotorBike\\s+extends\\s+Vehicle", msg: "MotorBike hérite de Vehicle."}, {motif: "class\\s+Car\\s+extends\\s+Vehicle", msg: "Car hérite de Vehicle."}, {motif: "parent::__construct\\s*\\(", msg: "Les filles appellent le constructeur de Vehicle (parent::__construct)."}],
      guidage: "Tout le travail est dans `Vehicle` ; chaque fille ne fait qu'appeler `parent::__construct` avec **sa** capacité maximale (2 ou 4).",
      raisonnement: "Les attributs communs sont privés dans `Vehicle`, qui vérifie tout dans son constructeur : vitesse ≤ 0 → 180, passagers ramenés au maximum. Les filles ne déclarent rien de plus : leur constructeur reçoit vitesse, passagers et modèle, et transmet à la mère la capacité maximale qui les distingue (2 pour une moto, 4 pour une voiture). Les filles n'ont pas besoin de voir les attributs privés : tout passe par le constructeur de la mère et les getters hérités.",
      etapes: [
        {plan: "Vitesse invalide", question: "Écris l'affectation de `m_maxSpeed` qui met 180 quand `$maxSpeed` n'est pas positive.", poids: 1, notions: ["10.5"],
          rep: {type: "texte", motif: "\\$this->m_maxSpeed\\s*=\\s*(\\(?\\s*\\$maxSpeed\\s*>\\s*0\\s*\\)?\\s*\\?\\s*\\$maxSpeed\\s*:\\s*180|\\(?\\s*\\$maxSpeed\\s*<=\\s*0\\s*\\)?\\s*\\?\\s*180\\s*:\\s*\\$maxSpeed)", exemple: "$this->m_maxSpeed = $maxSpeed > 0 ? $maxSpeed : 180;"},
          indices: ["Un `if` ou l'opérateur ternaire `? :`."], corrige: "`$this->m_maxSpeed = $maxSpeed > 0 ? $maxSpeed : 180;` (ou un `if / else`)."},
        {plan: "Le constructeur d'une fille", question: "Écris l'appel au constructeur de `Vehicle` dans le constructeur de `MotorBike`.", poids: 1, notions: ["11.2"],
          rep: {type: "texte", motif: "^\\s*parent::__construct\\s*\\(\\s*\\$maxSpeed\\s*,\\s*\\$capacity\\s*,\\s*2\\s*,\\s*\\$model\\s*\\)\\s*;?\\s*$", exemple: "parent::__construct($maxSpeed, $capacity, 2, $model);"},
          indices: ["La moto fixe la capacité maximale à 2."], corrige: "`parent::__construct($maxSpeed, $capacity, 2, $model);`"},
        {plan: "Les trois classes", tests: [0, 1, 2, 3], poids: 3, notions: ["11.1", "11.2"],
          indices: ["Passagers : `$this->m_capacity = min($capacity, $maxCapacity);`", "`Car` : même constructeur que `MotorBike`, avec 4."],
          corrige: "```php\nclass Vehicle {\n    private int $m_maxSpeed;\n    private int $m_capacity;\n    private int $m_maxCapacity;\n    private string $m_model;\n\n    public function __construct(int $maxSpeed, int $capacity, int $maxCapacity, string $model) {\n        $this->m_maxSpeed = $maxSpeed > 0 ? $maxSpeed : 180;\n        $this->m_maxCapacity = $maxCapacity;\n        $this->m_capacity = min($capacity, $maxCapacity);\n        $this->m_model = $model;\n    }\n    // + les 4 getters\n}\n\nclass MotorBike extends Vehicle {\n    public function __construct(int $maxSpeed, int $capacity, string $model) {\n        parent::__construct($maxSpeed, $capacity, 2, $model);\n    }\n}\n\nclass Car extends Vehicle {\n    public function __construct(int $maxSpeed, int $capacity, string $model) {\n        parent::__construct($maxSpeed, $capacity, 4, $model);\n    }\n}\n```"},
      ]}),
    "php11-103": EXO({id: "php11-103", notion: "11.5", niveau: 3, origine: "td", source: "Exo type du prof « POO - Héritage et polymorphisme » (capture coupée : sortie à confirmer)", titre: "Actor, Wizard, Warrior", duree: 15,
      enonce: "On veut créer un système de combat très simple. Dans cet exercice, une équipe va combattre un ennemi qui n'attaquera pas.\n\nOn peut contrôler :\n- un `Wizard` avec 50 points de vie et une attaque de puissance 10\n- un `Warrior` avec 50 points de vie et une attaque de puissance 20\n\nL'ennemi a 100 points de vie. Quand l'ennemi est mort, son nombre de points de vie `health` sera à 0.\n\nCompléter la classe abstraite `Actor` avec :\n- 1 membre privé pour gérer les points de vie `health`\n- Un constructeur `__construct` avec un paramètre pour initialiser les points de vie\n- Une méthode abstraite `attack(Actor $target)` qui affectera des dégâts à l'acteur passé en paramètre\n- Un getter `getHealth()`\n- (en plus) une méthode `receiveDamage(int $damage): void` qui retire des points de vie sans descendre sous 0\n\nCompléter les classes `Wizard`, `Warrior` et `Enemy` (constructeur et `attack` ; l'ennemi n'attaque pas).\n\nLe programme principal (fourni) forme l'équipe `team` (liste de `wizard` / `warrior`), puis, pendant au plus `rounds` tours, fait attaquer l'ennemi par chaque membre et affiche `Round n : health`. Si l'ennemi meurt, il affiche `VICTORY` et s'arrête ; sinon, à la fin, `ALIVE`.",
      vars: ["team", "rounds"],
      tests: [t({team: ["wizard", "warrior"], rounds: 5}, "Round 1 : 70\nRound 2 : 40\nRound 3 : 10\nRound 4 : 0\nVICTORY"), t({team: ["wizard"], rounds: 3}, "Round 1 : 90\nRound 2 : 80\nRound 3 : 70\nALIVE"),
              t({team: ["warrior", "warrior", "warrior"], rounds: 2}, "Round 1 : 40\nRound 2 : 0\nVICTORY", {nom: "pas de vie négative"}), t({team: ["warrior", "wizard", "wizard"], rounds: 10}, "@auto", {cache: true})],
      exemple: `<?php
abstract class Actor {
    private int $m_health;

    public function __construct(int $health) {
        $this->m_health = $health;
    }
    public function getHealth(): int {
        return $this->m_health;
    }
    public function receiveDamage(int $damage): void {
        $this->m_health = max(0, $this->m_health - $damage);
    }
    abstract public function attack(Actor $target): void;
}

class Wizard extends Actor {
    public function __construct() { parent::__construct(50); }
    public function attack(Actor $target): void { $target->receiveDamage(10); }
}

class Warrior extends Actor {
    public function __construct() { parent::__construct(50); }
    public function attack(Actor $target): void { $target->receiveDamage(20); }
}

class Enemy extends Actor {
    public function __construct() { parent::__construct(100); }
    public function attack(Actor $target): void { }
}

$equipe = [];
foreach ($team as $nom) {
    $equipe[] = $nom == "wizard" ? new Wizard() : new Warrior();
}
$enemy = new Enemy();
$fini = false;
for ($r = 1; $r <= $rounds && !$fini; $r++) {
    foreach ($equipe as $a) {
        $a->attack($enemy);
    }
    echo "Round $r : " . $enemy->getHealth() . "\\n";
    if ($enemy->getHealth() == 0) {
        echo "VICTORY";
        $fini = true;
    }
}
if (!$fini) {
    echo "ALIVE";
}`,
      depart: "<?php\n// team et rounds sont déjà définis\nabstract class Actor {\n    // à compléter\n}\n\nclass Wizard extends Actor {\n    // à compléter\n}\n\nclass Warrior extends Actor {\n    // à compléter\n}\n\nclass Enemy extends Actor {\n    // à compléter\n}\n\n// programme principal (ne pas modifier)\n$equipe = [];\nforeach ($team as $nom) {\n    $equipe[] = $nom == \"wizard\" ? new Wizard() : new Warrior();\n}\n$enemy = new Enemy();\n$fini = false;\nfor ($r = 1; $r <= $rounds && !$fini; $r++) {\n    foreach ($equipe as $a) {\n        $a->attack($enemy);\n    }\n    echo \"Round $r : \" . $enemy->getHealth() . \"\\n\";\n    if ($enemy->getHealth() == 0) {\n        echo \"VICTORY\";\n        $fini = true;\n    }\n}\nif (!$fini) {\n    echo \"ALIVE\";\n}\n",
      exige: [{motif: "abstract\\s+class\\s+Actor", msg: "Actor est une classe abstraite."}, {motif: "abstract\\s+(public\\s+)?function\\s+attack|public\\s+abstract\\s+function\\s+attack", msg: "attack est une méthode abstraite d'Actor."}],
      guidage: "`Actor` garde les points de vie (privés) et sait recevoir des dégâts ; chaque fille donne sa vie de départ au constructeur de la mère et sa puissance dans `attack`.",
      raisonnement: "`health` est privé dans `Actor` : une fille ne peut pas le modifier directement, même chez sa cible. D'où `receiveDamage`, publique, qui retire les dégâts et bloque à 0 (`max(0, …)`). `attack` est abstraite : `Actor` ne sait pas comment attaquer, chaque fille l'implémente (10 ou 20 dégâts, rien pour l'ennemi). Le programme principal manipule tous les membres comme des `Actor` : c'est le polymorphisme, `$a->attack(…)` appelle la version du type réel.",
      etapes: [
        {plan: "Pourquoi receiveDamage ?", question: "Dans `Warrior::attack`, peut-on écrire `$target->m_health -= 20;` ?", poids: 1, notions: ["11.2"],
          rep: C("Non : `m_health` est privé dans `Actor`, il faut une méthode publique de `Actor`", "Oui, car `Warrior` hérite de `Actor`", "Oui, si `$target` est un `Enemy`", "Seulement dans le constructeur"),
          indices: ["`private` n'est visible que dans la classe qui le déclare."], corrige: "**Non** : on passe par `receiveDamage`, définie dans `Actor`, qui a le droit de modifier `m_health`."},
        {plan: "Actor", tests: [1], poids: 2, notions: ["11.5"], consigne: "Écris `Actor` et `Wizard`, puis `Warrior` et `Enemy` avec une `attack` (même vide).",
          indices: ["`$this->m_health = max(0, $this->m_health - $damage);`", "`abstract public function attack(Actor $target): void;` (sans corps)"],
          corrige: "```php\nabstract class Actor {\n    private int $m_health;\n\n    public function __construct(int $health) {\n        $this->m_health = $health;\n    }\n    public function getHealth(): int {\n        return $this->m_health;\n    }\n    public function receiveDamage(int $damage): void {\n        $this->m_health = max(0, $this->m_health - $damage);\n    }\n    abstract public function attack(Actor $target): void;\n}\n```"},
        {plan: "Les combattants", tests: [0, 1, 2, 3], poids: 3, notions: ["11.4", "11.5"],
          indices: ["`class Warrior extends Actor { public function __construct() { parent::__construct(50); } … }`", "`Enemy::attack` ne fait rien : `{ }`."],
          corrige: "```php\nclass Wizard extends Actor {\n    public function __construct() { parent::__construct(50); }\n    public function attack(Actor $target): void { $target->receiveDamage(10); }\n}\n\nclass Warrior extends Actor {\n    public function __construct() { parent::__construct(50); }\n    public function attack(Actor $target): void { $target->receiveDamage(20); }\n}\n\nclass Enemy extends Actor {\n    public function __construct() { parent::__construct(100); }\n    public function attack(Actor $target): void { }\n}\n```"},
      ]}),
  },
  ajouter: [
    LIT("php11-q-01", "11.1", 1, `<?php
class A {
    public function f(): string { return "A"; }
}
class B extends A {}
$b = new B();
echo $b->f();`, "`B` hérite de **toutes** les méthodes publiques de `A`, même sans rien déclarer : `$b->f()` renvoie `A`.",
      ["`B`", "Rien", "Une erreur : B n'a pas de méthode f"]),
    Q("php11-q-02", "11.1", 2, err(`<?php
class Student extends Person, Worker {
}`), C("Une classe PHP n'a qu'une seule classe mère (pas d'héritage multiple)", "Il manque `parent::__construct()`", "`extends` doit s'écrire `implements`", "Une classe vide est interdite"),
      "`extends` n'accepte qu'**une** classe : l'héritage multiple n'existe pas en PHP (on utilise des traits).\n- `parent::__construct` n'est pas obligatoire syntaxiquement.\n- `implements` sert aux interfaces.\n- Une classe peut être vide."),
    Q("php11-q-03", "11.1", 1, "Comment appelle-t-on la classe dont une autre hérite ?",
      C("La classe mère (classe de base, super-classe)", "La classe fille", "La classe abstraite", "L'instance"),
      "Vocabulaire du cours : classe **mère** = classe de base (super-classe) ; classe **fille** = classe dérivée, spécialisée."),
    LIT("php11-q-04", "11.2", 2, `<?php
class P {
    protected string $m_n = "P";
}
class F extends P {
    public function nom(): string { return $this->m_n; }
}
echo (new F())->nom();`, "`protected` est visible dans les classes filles : `F` lit `m_n` hérité de `P`.\n- *Erreur* : ce serait le cas si `m_n` était `private`.",
      ["Une erreur : `m_n` n'est pas accessible", "`F`", "Rien"]),
    Q("php11-q-05", "11.2", 2, err(`<?php
class Student extends Person {
    private int $m_promotion;
    public function __construct(string $name, int $year, int $promo) {
        $this->m_promotion = $promo;
    }
}`), C("Le constructeur de la mère n'est jamais appelé : il manque `parent::__construct($name, $year);`", "`private` est interdit dans une classe fille", "Il faut répéter `extends` devant le constructeur", "Le constructeur d'une fille ne peut pas avoir de paramètre"),
      "En redéfinissant `__construct`, la fille remplace celui de la mère : nom et année ne sont jamais rangés. On commence par `parent::__construct($name, $year);`.\n- Une fille peut avoir ses propres attributs privés.\n- Les deux dernières affirmations sont fausses."),
    LIT("php11-q-06", "11.2", 2, `<?php
class A {
    public function __construct() { echo "A"; }
}
class B extends A {
    public function __construct() { parent::__construct(); echo "B"; }
}
new B();`, "Le constructeur de `B` appelle d'abord celui de `A` (`A`), puis affiche `B`.\n- *B* : sans `parent::__construct()`, on n'aurait que `B`.\n- *BA* : l'appel à la mère est la 1re instruction.",
      ["`B`", "`BA`", "`ABAB`"]),
    LIT("php11-q-07", "11.3", 1, `<?php
class A { public function f(): void { echo "A"; } }
class B extends A { public function f(): void { echo "B"; } }
$x = new B();
$x->f();`, "`B` **redéfinit** `f` : c'est sa version qui s'exécute, et celle de `A` n'est pas appelée (pas de `parent::f()`).",
      ["`A`", "`AB`", "`BA`"]),
    Q("php11-q-08", "11.3", 1, "Que fait `parent::display();` dans la méthode `display()` de `Student` ?",
      C("Il exécute la version de `Person` (nom…), avant d'ajouter les infos de l'étudiant", "Il rappelle le `display()` de `Student` (boucle infinie)", "Il crée un objet `Person`", "Il affiche le nom de la classe mère"),
      "`parent::` désigne la version de la classe mère : on réutilise son affichage au lieu de le recopier.\n- `$this->display()` provoquerait la boucle infinie.\n- Aucun objet n'est créé."),
    LIT("php11-q-09", "11.3", 2, `<?php
class A { public function f(): void { echo "1"; } }
class B extends A {
    public function f(): void { echo "2"; parent::f(); echo "3"; }
}
(new B())->f();`, "La version de `B` affiche `2`, appelle celle de `A` (`1`), puis affiche `3` : l'appel à `parent::` peut se faire n'importe où dans la méthode.",
      ["`123`", "`23`", "`1`"]),
    LIT("php11-q-10", "11.4", 2, `<?php
class Animal { public function cri(): string { return "..."; } }
class Chat extends Animal { public function cri(): string { return "miaou"; } }
function parler(Animal $a): void { echo $a->cri(); }
parler(new Chat());`, "`parler` attend un `Animal` ; un `Chat` **est un** animal. La méthode appelée est celle du type **réel** de l'objet : `miaou` (polymorphisme).",
      ["`...`", "`miaou...`", "Une erreur : un Chat n'est pas un Animal"]),
    Q("php11-q-11", "11.4", 2, "Qu'affiche ce code ?\n" + code(`<?php
class A {}
class B extends A {}
$x = new A();
var_dump($x instanceof B);`), T("bool(false)"),
      "`$x` est un `A` : tout `B` est un `A`, mais un `A` n'est pas forcément un `B` (l'héritage n'est pas symétrique).", {verif: "sortie"}),
    Q("php11-q-12", "11.4", 1, "Une fonction `displayAnimal(Animal $a)` reçoit un `Bird`. Selon le cours, quelle méthode `display` est appelée ?",
      C("Celle de `Bird` : le type réel de l'objet n'est pas perdu en PHP", "Celle d'`Animal`, le type du paramètre", "Aucune : erreur de type", "Les deux, l'une après l'autre"),
      "Le cours : « le type réel d'objet $b n'est pas perdu en PHP » → `I am a bird`.\n- *Animal* : ce qui peut arriver en C++ sans `virtual`, pas en PHP.\n- *Erreur* : un `Bird` est un `Animal`."),
    Q("php11-q-13", "11.5", 1, err(`<?php
abstract class Forme {
    abstract public function aire(): float;
}
$f = new Forme();`), C("On ne peut pas instancier une classe abstraite", "Une méthode abstraite doit avoir un corps", "Il manque `extends`", "`abstract` s'écrit après `class`"),
      "Une classe abstraite est « incomplète, non instanciable » : on crée des objets de ses **filles**.\n- Une méthode abstraite n'a justement pas de corps.\n- `Forme` n'a pas besoin de mère.\n- La syntaxe `abstract class` est correcte."),
    LIT("php11-q-14", "11.5", 2, `<?php
abstract class Forme {
    abstract public function aire(): float;
    public function decrire(): string { return "aire = " . $this->aire(); }
}
class Carre extends Forme {
    public function aire(): float { return 9; }
}
echo (new Carre())->decrire();`, "`decrire` est écrite une fois dans la mère et appelle `aire()`, implémentée par la fille : sur un `Carre`, c'est sa version qui répond (9).",
      ["Une erreur : `aire` n'a pas de corps", "`aire = `", "`aire = 0`"]),
    Q("php11-q-15", "11.5", 1, "Selon le cours, combien de méthodes abstraites une classe abstraite possède-t-elle au minimum ?",
      C("Au moins une", "Aucune", "Toutes ses méthodes", "Exactement une"),
      "Le cours : « possède au minimum une méthode abstraite » ; elle peut aussi avoir des méthodes normales (comme `decrire`)."),
    Q("php11-q-16", "11.6", 1, "Comment une classe `Plane` utilise-t-elle les traits `FlyingObject` et `MotorizedObject` ?",
      C("`use FlyingObject, MotorizedObject;` dans le corps de la classe", "`class Plane extends FlyingObject, MotorizedObject`", "`include FlyingObject, MotorizedObject;`", "`new FlyingObject();` dans le constructeur"),
      "Exemple du cours : `class Plane { use FlyingObject, MotorizedObject; … }`.\n- `extends` n'accepte qu'une classe.\n- `include` charge un fichier.\n- Un trait ne s'instancie pas."),
    LIT("php11-q-17", "11.6", 2, `<?php
trait Vole { public function fly(): void { echo "vol "; } }
trait Roule { public function run(): void { echo "route"; } }
class Avion { use Vole, Roule; }
$a = new Avion();
$a->fly();
$a->run();`, "Les méthodes des deux traits sont copiées dans `Avion` : l'objet sait voler **et** rouler.",
      ["`vol `", "`route`", "Une erreur : une classe n'a qu'un trait"]),
    Q("php11-q-18", "11.6", 2, "Pourquoi beaucoup de langages (Java, PHP) interdisent-ils l'héritage multiple ?",
      C("À cause de l'héritage en diamant et de l'ambiguïté sur le nom des méthodes", "Parce qu'il est plus lent", "Parce qu'une classe ne peut avoir qu'un constructeur", "Parce qu'il empêche le polymorphisme"),
      "Le cours cite : héritage en **diamant**, **ambiguïté** sur les noms de méthodes, **constructeurs**. Solution : l'interdire (Java, PHP) et proposer autre chose (traits)."),
    Q("php11-q-19", "11.6", 1, "Que propose PHP à la place de l'héritage multiple ?",
      C("Les traits", "Les classes statiques", "Les fonctions anonymes", "Les exceptions"),
      "« N'existe pas en PHP, on utilise des trait pour contourner cela »."),
    EXO({id: "php11-104", notion: "11.4", niveau: 3, origine: "td", source: "Slides, exercice « RPG : magicien, guerrier, elfe » (fin du chapitre héritage)", titre: "Combat au tour par tour", duree: 15,
      enonce: "Exercice des slides (1re partie). Tous les personnages ont 100 points de vie.\n- Un **magicien** attaque en lançant de la magie : chaque attaque coûte 10 points de magie ; il en a 50 au départ et ne peut pas en regagner. Puissance : 20.\n- Un **guerrier** attaque avec son épée. Puissance : 15.\n- Un **elfe** attaque avec un arc : il a 20 flèches et ne peut pas en regagner. Puissance : 10.\n\nL'ennemi a 100 points de vie et inflige 13 points par attaque. C'est toujours le joueur qui commence ; à chaque tour, le personnage attaque (s'il le peut encore), puis l'ennemi attaque s'il est vivant. Les points de vie ne descendent pas sous 0.\n\nÉcris une classe abstraite `Personnage` (vie, `attaquer(Ennemi $e)` abstraite, `recevoir(int $d)`), ses trois filles et la classe `Ennemi`. Le programme principal (fourni) crée le personnage choisi par `hero` (`magicien`, `guerrier` ou `elfe`), affiche `Tour n : héros X PV, ennemi Y PV` à chaque tour, et finit par `VICTOIRE` ou `DÉFAITE`.",
      vars: ["hero"],
      tests: [t({hero: "magicien"}, "@auto"), t({hero: "guerrier"}, "@auto"), t({hero: "elfe"}, "@auto", {cache: true})],
      exemple: `<?php
class Ennemi {
    private int $m_vie = 100;
    public function getVie(): int { return $this->m_vie; }
    public function recevoir(int $d): void { $this->m_vie = max(0, $this->m_vie - $d); }
    public function attaquer(Personnage $p): void { $p->recevoir(13); }
}

abstract class Personnage {
    private int $m_vie = 100;
    public function getVie(): int { return $this->m_vie; }
    public function recevoir(int $d): void { $this->m_vie = max(0, $this->m_vie - $d); }
    abstract public function attaquer(Ennemi $e): void;
}

class Magicien extends Personnage {
    private int $m_magie = 50;
    public function attaquer(Ennemi $e): void {
        if ($this->m_magie >= 10) {
            $this->m_magie -= 10;
            $e->recevoir(20);
        }
    }
}

class Guerrier extends Personnage {
    public function attaquer(Ennemi $e): void { $e->recevoir(15); }
}

class Elfe extends Personnage {
    private int $m_fleches = 20;
    public function attaquer(Ennemi $e): void {
        if ($this->m_fleches > 0) {
            $this->m_fleches--;
            $e->recevoir(10);
        }
    }
}

if ($hero == "magicien") {
    $p = new Magicien();
} elseif ($hero == "guerrier") {
    $p = new Guerrier();
} else {
    $p = new Elfe();
}
$e = new Ennemi();
$tour = 1;
while ($p->getVie() > 0 && $e->getVie() > 0) {
    $p->attaquer($e);
    if ($e->getVie() > 0) {
        $e->attaquer($p);
    }
    echo "Tour $tour : héros " . $p->getVie() . " PV, ennemi " . $e->getVie() . " PV\\n";
    $tour++;
}
echo $e->getVie() == 0 ? "VICTOIRE" : "DÉFAITE";`,
      depart: "<?php\n// hero est déjà défini\nclass Ennemi {\n    // à compléter\n}\n\nabstract class Personnage {\n    // à compléter\n}\n\n// Magicien, Guerrier, Elfe : à écrire\n\n// programme principal (ne pas modifier)\nif ($hero == \"magicien\") {\n    $p = new Magicien();\n} elseif ($hero == \"guerrier\") {\n    $p = new Guerrier();\n} else {\n    $p = new Elfe();\n}\n$e = new Ennemi();\n$tour = 1;\nwhile ($p->getVie() > 0 && $e->getVie() > 0) {\n    $p->attaquer($e);\n    if ($e->getVie() > 0) {\n        $e->attaquer($p);\n    }\n    echo \"Tour $tour : héros \" . $p->getVie() . \" PV, ennemi \" . $e->getVie() . \" PV\\n\";\n    $tour++;\n}\necho $e->getVie() == 0 ? \"VICTOIRE\" : \"DÉFAITE\";\n",
      exige: [{motif: "abstract\\s+class\\s+Personnage", msg: "Personnage est une classe abstraite."}],
      guidage: "Ce qui est commun (la vie, recevoir des dégâts) va dans `Personnage` ; ce qui change (magie, flèches, puissance) dans chaque fille, dans sa version d'`attaquer`.",
      raisonnement: "Les trois personnages partagent la vie et la façon de recevoir des dégâts : c'est la classe abstraite. Chacun attaque à sa façon, d'où `attaquer` abstraite, implémentée trois fois ; le magicien et l'elfe ont en plus une ressource qui s'épuise (magie, flèches) et n'infligent plus de dégâts quand elle est vide. Le programme principal ne connaît que des `Personnage` : il appelle `attaquer` sans savoir lequel il a (polymorphisme). Avec ces chiffres, le magicien gagne en 5 tours, le guerrier en 7, l'elfe perd au 8e.",
      etapes: [
        {plan: "Le magicien à court de magie", question: "Combien d'attaques le magicien peut-il lancer avec 50 points de magie ?", poids: 1, notions: ["11.4"], rep: T("5"), indices: ["10 points par attaque."], corrige: "**5** attaques (5 × 20 = 100 dégâts : juste assez pour vaincre l'ennemi)."},
        {plan: "Personnage et Guerrier", tests: [1], poids: 2, notions: ["11.5"], consigne: "Écris `Ennemi`, `Personnage` et `Guerrier` (les autres classes peuvent rester vides pour l'instant, mais doivent exister).",
          indices: ["`recevoir` : `$this->m_vie = max(0, $this->m_vie - $d);`", "`abstract public function attaquer(Ennemi $e): void;`"],
          corrige: "```php\nabstract class Personnage {\n    private int $m_vie = 100;\n    public function getVie(): int { return $this->m_vie; }\n    public function recevoir(int $d): void { $this->m_vie = max(0, $this->m_vie - $d); }\n    abstract public function attaquer(Ennemi $e): void;\n}\n\nclass Guerrier extends Personnage {\n    public function attaquer(Ennemi $e): void { $e->recevoir(15); }\n}\n```"},
        {plan: "Magicien et Elfe", tests: [0, 1, 2], poids: 3, notions: ["11.4", "11.5"],
          indices: ["Un attribut privé `m_magie` (ou `m_fleches`) dans la fille.", "N'attaque que s'il reste de quoi : `if ($this->m_magie >= 10) { … }`."],
          corrige: "```php\nclass Magicien extends Personnage {\n    private int $m_magie = 50;\n    public function attaquer(Ennemi $e): void {\n        if ($this->m_magie >= 10) {\n            $this->m_magie -= 10;\n            $e->recevoir(20);\n        }\n    }\n}\n\nclass Elfe extends Personnage {\n    private int $m_fleches = 20;\n    public function attaquer(Ennemi $e): void {\n        if ($this->m_fleches > 0) {\n            $this->m_fleches--;\n            $e->recevoir(10);\n        }\n    }\n}\n```"},
      ]}),
    EXO({id: "php11-105", notion: "11.4", niveau: 1, origine: "cours", source: "Slides, exemple du polymorphisme (Animal, Lion, Bird)", titre: "Le zoo polymorphe", duree: 6,
      enonce: "Le but : voir le polymorphisme à l'œuvre (exemple du cours).\n\nÉcris `Animal` (méthode `display()` qui affiche `I am an animal`), puis `Lion` et `Bird` qui en héritent et redéfinissent `display()` (`I am a lion`, `I am a bird`). Chaque message se termine par un retour à la ligne.\n\nLe programme principal (fourni) contient la fonction `displayAnimal(Animal $a)` du cours et l'appelle sur chaque animal de l'entrée `animals` (liste de `animal`, `lion`, `bird`).",
      vars: ["animals"],
      tests: [t({animals: ["animal", "bird"]}, "I am an animal\nI am a bird"), t({animals: ["lion", "lion", "bird"]}, "I am a lion\nI am a lion\nI am a bird"), t({animals: ["bird", "animal", "lion"]}, "@auto", {cache: true})],
      exemple: `<?php
class Animal {
    public function display(): void {
        echo "I am an animal\\n";
    }
}
class Lion extends Animal {
    public function display(): void {
        echo "I am a lion\\n";
    }
}
class Bird extends Animal {
    public function display(): void {
        echo "I am a bird\\n";
    }
}

function displayAnimal(Animal $a): void {
    $a->display();
}
foreach ($animals as $nom) {
    if ($nom == "lion") {
        displayAnimal(new Lion());
    } elseif ($nom == "bird") {
        displayAnimal(new Bird());
    } else {
        displayAnimal(new Animal());
    }
}`,
      depart: "<?php\n// animals est déjà défini\nclass Animal {\n    // à compléter\n}\n\n// Lion et Bird : à écrire\n\n// programme principal (ne pas modifier)\nfunction displayAnimal(Animal $a): void {\n    $a->display();\n}\nforeach ($animals as $nom) {\n    if ($nom == \"lion\") {\n        displayAnimal(new Lion());\n    } elseif ($nom == \"bird\") {\n        displayAnimal(new Bird());\n    } else {\n        displayAnimal(new Animal());\n    }\n}\n",
      exige: [{motif: "class\\s+Lion\\s+extends\\s+Animal", msg: "Lion hérite d'Animal."}, {motif: "class\\s+Bird\\s+extends\\s+Animal", msg: "Bird hérite d'Animal."}],
      guidage: "Trois classes avec chacune leur `display` ; `displayAnimal` (fournie) fait le reste.",
      raisonnement: "`displayAnimal` attend un `Animal` et appelle `display()`. Comme `Lion` et `Bird` **sont des** animaux, on peut les lui passer ; et c'est la version du type **réel** de l'objet qui s'exécute. La fonction n'a jamais besoin de savoir quel animal elle reçoit : c'est l'intérêt du polymorphisme (flexibilité, extensibilité).",
      etapes: [
        {plan: "Les trois classes", tests: [0, 1, 2], poids: 3, notions: ["11.3", "11.4"],
          indices: ["`class Lion extends Animal { public function display(): void { echo \"I am a lion\\n\"; } }`"],
          corrige: "```php\nclass Animal {\n    public function display(): void {\n        echo \"I am an animal\\n\";\n    }\n}\nclass Lion extends Animal {\n    public function display(): void {\n        echo \"I am a lion\\n\";\n    }\n}\nclass Bird extends Animal {\n    public function display(): void {\n        echo \"I am a bird\\n\";\n    }\n}\n```"},
      ]}),
    EXO({id: "php11-106", notion: "11.5", niveau: 2, titre: "Formes abstraites", duree: 10,
      enonce: "Écris une classe abstraite `Shape` avec une méthode abstraite `area(): float`, une méthode abstraite `name(): string` et une méthode normale `describe(): string` qui renvoie `name : area`. Écris ses filles `Rectangle` (largeur, hauteur), `Square` (côté, fille de `Rectangle`) et `Triangle` (base, hauteur ; aire = base × hauteur / 2).\n\nLe programme principal (fourni) crée les formes de l'entrée `shapes` (liste de `['type' => …, 'a' => …, 'b' => …]`) et affiche la description de chacune.",
      vars: ["shapes"],
      tests: [t({shapes: [{type: "rectangle", a: 3, b: 4}, {type: "square", a: 5, b: 0}]}, "Rectangle : 12\nSquare : 25"), t({shapes: [{type: "triangle", a: 6, b: 3}]}, "Triangle : 9"),
              t({shapes: [{type: "triangle", a: 5, b: 3}, {type: "rectangle", a: 1, b: 1}]}, "@auto", {cache: true})],
      exemple: `<?php
abstract class Shape {
    abstract public function area(): float;
    abstract public function name(): string;
    public function describe(): string {
        return $this->name() . " : " . $this->area();
    }
}

class Rectangle extends Shape {
    private float $m_w;
    private float $m_h;
    public function __construct(float $w, float $h) {
        $this->m_w = $w;
        $this->m_h = $h;
    }
    public function area(): float { return $this->m_w * $this->m_h; }
    public function name(): string { return "Rectangle"; }
}

class Square extends Rectangle {
    public function __construct(float $c) {
        parent::__construct($c, $c);
    }
    public function name(): string { return "Square"; }
}

class Triangle extends Shape {
    private float $m_b;
    private float $m_h;
    public function __construct(float $b, float $h) {
        $this->m_b = $b;
        $this->m_h = $h;
    }
    public function area(): float { return $this->m_b * $this->m_h / 2; }
    public function name(): string { return "Triangle"; }
}

foreach ($shapes as $s) {
    if ($s['type'] == "rectangle") {
        $f = new Rectangle($s['a'], $s['b']);
    } elseif ($s['type'] == "square") {
        $f = new Square($s['a']);
    } else {
        $f = new Triangle($s['a'], $s['b']);
    }
    echo $f->describe() . "\\n";
}`,
      depart: "<?php\n// shapes est déjà défini\nabstract class Shape {\n    // à compléter\n}\n\n// Rectangle, Square, Triangle : à écrire\n\n// programme principal (ne pas modifier)\nforeach ($shapes as $s) {\n    if ($s['type'] == \"rectangle\") {\n        $f = new Rectangle($s['a'], $s['b']);\n    } elseif ($s['type'] == \"square\") {\n        $f = new Square($s['a']);\n    } else {\n        $f = new Triangle($s['a'], $s['b']);\n    }\n    echo $f->describe() . \"\\n\";\n}\n",
      exige: [{motif: "abstract\\s+class\\s+Shape", msg: "Shape est abstraite."}, {motif: "class\\s+Square\\s+extends\\s+Rectangle", msg: "Square hérite de Rectangle (diagramme du cours)."}],
      guidage: "`describe` s'écrit **une fois** dans `Shape` ; chaque fille ne fournit que `area` et `name`. `Square` réutilise tout `Rectangle`.",
      raisonnement: "`Shape` ne sait pas calculer une aire : `area` est abstraite, comme `name`. Mais elle sait décrire n'importe quelle forme en appelant ces deux méthodes, qui seront celles de la fille réelle. `Square` est un `Rectangle` dont les deux côtés sont égaux : son constructeur appelle celui de `Rectangle` avec `($c, $c)` et il hérite de `area`. (Un réel entier comme 12.0 s'affiche `12`.)",
      etapes: [
        {plan: "Square", question: "Écris le corps du constructeur de `Square(float $c)`.", poids: 1, notions: ["11.2"],
          rep: {type: "texte", motif: "^\\s*parent::__construct\\s*\\(\\s*\\$c\\s*,\\s*\\$c\\s*\\)\\s*;?\\s*$", exemple: "parent::__construct($c, $c);"}, indices: ["Un carré est un rectangle de côtés égaux."], corrige: "`parent::__construct($c, $c);`"},
        {plan: "Les formes", tests: [0, 1, 2], poids: 3, notions: ["11.4", "11.5"],
          indices: ["`describe` : `return $this->name() . \" : \" . $this->area();`", "Triangle : `return $this->m_b * $this->m_h / 2;`"],
          corrige: "```php\nabstract class Shape {\n    abstract public function area(): float;\n    abstract public function name(): string;\n    public function describe(): string {\n        return $this->name() . \" : \" . $this->area();\n    }\n}\n```\npuis `Rectangle`, `Square extends Rectangle` et `Triangle` avec leur `area` et leur `name`."},
      ]}),
    EXO({id: "php11-107", notion: "11.6", niveau: 1, origine: "cours", source: "Slides, exemple des traits (Plane)", titre: "Avion et voiture : les traits", duree: 6,
      enonce: "Exemple du cours. Écris deux traits : `FlyingObject` avec `fly()` qui affiche `I can fly`, et `MotorizedObject` avec `run()` qui affiche `I can run` (chacun suivi d'un retour à la ligne). Écris la classe `Plane` qui utilise les deux traits, avec une méthode `test()` qui appelle `fly()` puis `run()`, et la classe `Car` qui n'utilise que `MotorizedObject`, avec un `test()` qui appelle `run()`.\n\nLe programme principal (fourni) crée l'objet demandé par `vehicle` (`plane` ou `car`) et appelle `test()`.",
      vars: ["vehicle"],
      tests: [t({vehicle: "plane"}, "I can fly\nI can run"), t({vehicle: "car"}, "I can run")],
      exemple: `<?php
trait FlyingObject {
    public function fly(): void {
        echo "I can fly\\n";
    }
}
trait MotorizedObject {
    public function run(): void {
        echo "I can run\\n";
    }
}

class Plane {
    use FlyingObject, MotorizedObject;
    public function test(): void {
        $this->fly();
        $this->run();
    }
}

class Car {
    use MotorizedObject;
    public function test(): void {
        $this->run();
    }
}

$v = $vehicle == "plane" ? new Plane() : new Car();
$v->test();`,
      depart: "<?php\n// vehicle est déjà défini\n// traits FlyingObject et MotorizedObject, classes Plane et Car : à écrire\n\n// programme principal (ne pas modifier)\n$v = $vehicle == \"plane\" ? new Plane() : new Car();\n$v->test();\n",
      exige: [{motif: "trait\\s+FlyingObject", msg: "Déclare le trait FlyingObject."}, {motif: "use\\s+FlyingObject\\s*,\\s*MotorizedObject|use\\s+MotorizedObject\\s*,\\s*FlyingObject", msg: "Plane utilise les deux traits (use FlyingObject, MotorizedObject;)."}],
      guidage: "Un trait se déclare comme une classe (avec `trait`) et s'utilise avec `use` dans la classe.",
      raisonnement: "Un avion vole **et** roule, mais PHP n'accepte qu'une classe mère. Les traits contournent ce manque : leurs méthodes sont copiées dans les classes qui les utilisent (`use …;`). `Car` ne prend que le trait dont elle a besoin.",
      etapes: [
        {plan: "Utiliser deux traits", question: "Écris la ligne qui, dans `Plane`, utilise les deux traits.", poids: 1, notions: ["11.6"],
          rep: {type: "texte", motif: "^\\s*use\\s+(FlyingObject\\s*,\\s*MotorizedObject|MotorizedObject\\s*,\\s*FlyingObject)\\s*;?\\s*$", exemple: "use FlyingObject, MotorizedObject;"}, indices: ["Mot-clé `use`, les traits séparés par une virgule."], corrige: "`use FlyingObject, MotorizedObject;`"},
        {plan: "Traits et classes", tests: [0, 1], poids: 3, notions: ["11.6"], indices: ["`trait FlyingObject { public function fly(): void { echo \"I can fly\\n\"; } }`"],
          corrige: "```php\ntrait FlyingObject {\n    public function fly(): void {\n        echo \"I can fly\\n\";\n    }\n}\ntrait MotorizedObject {\n    public function run(): void {\n        echo \"I can run\\n\";\n    }\n}\nclass Plane {\n    use FlyingObject, MotorizedObject;\n    public function test(): void {\n        $this->fly();\n        $this->run();\n    }\n}\nclass Car {\n    use MotorizedObject;\n    public function test(): void {\n        $this->run();\n    }\n}\n```"},
      ]}),
  ],
};

const ch12 = {
  retirerBriques: ["php-12-exceptions-b-01"],
  brique: B,
  notions: {
    "12.1": {sert: "Les exceptions remplacent les cascades de `return false` : une erreur levée au fond des appels est traitée à un seul endroit.",
      cartes: [carte("php12-c-01", "Pourquoi les exceptions plutôt que des codes d'erreur ?", "Elles se propagent seules le long de la pile d'appels jusqu'à un `catch` : code plus simple et plus robuste.")]},
    "12.2": {sert: "Un setter ou une fonction qui reçoit une valeur impossible lève une exception au lieu de continuer avec une donnée fausse.",
      cartes: [carte("php12-c-02", "Lever une exception avec un message ?", "`throw new Exception(\"There is an error\");`")]},
    "12.3": {sert: "`try / catch / finally` : on tente, on rattrape l'erreur pour afficher un message propre, et on nettoie dans tous les cas.",
      cartes: [carte("php12-c-03", "Rattraper une exception et lire son message ?", "`try { … } catch (Exception $e) { echo $e->getMessage(); }`"), carte("php12-c-04", "Quand s'exécute `finally` ?", "Toujours, exception ou non.")], methode: "php12-101"},
    "12.4": {sert: "Une exception que personne n'attrape arrête le script (Fatal error) ; un handler permet un dernier filet.",
      cartes: [carte("php12-c-05", "Exception non attrapée ?", "Fatal error et arrêt du script, sauf si un handler est défini avec `set_exception_handler(…)`.")]},
  },
  items: {
    "php12-001": {niveau: 1}, "php12-002": {niveau: 2}, "php12-003": {niveau: 1}, "php12-004": {niveau: 1}, "php12-005": {niveau: 3}, "php12-006": {niveau: 1},
    "php12-007": {niveau: 2}, "php12-008": {niveau: 1}, "php12-009": {niveau: 3}, "php12-010": {niveau: 2}, "php12-011": {niveau: 1}, "php12-012": {niveau: 2},
    "php12-013": {retire: true}, "php12-014": {retire: true},
    "php12-101": EXO({id: "php12-101", notion: "12.3", niveau: 1, titre: "Division protégée", duree: 6,
      enonce: "Écris une fonction `diviser(float $a, float $b): float` qui lève une `Exception` avec le message `Division par zéro` quand `$b` vaut 0, et renvoie `$a / $b` sinon.\n\nLe programme principal (fourni) appelle `diviser(a, b)` dans un `try` : il affiche le résultat, ou `Erreur : ` suivi du message de l'exception.",
      vars: ["a", "b"],
      tests: [t({a: 10, b: 4}, "2.5"), t({a: 7, b: 0}, "Erreur : Division par zéro"), t({a: -9, b: 3}, "@auto", {cache: true})],
      exemple: `<?php
function diviser(float $a, float $b): float {
    if ($b == 0) {
        throw new Exception("Division par zéro");
    }
    return $a / $b;
}

try {
    echo diviser($a, $b);
} catch (Exception $e) {
    echo "Erreur : " . $e->getMessage();
}`,
      depart: "<?php\n// a et b sont déjà définis\nfunction diviser(float $a, float $b): float {\n    // à compléter\n}\n\n// programme principal (ne pas modifier)\ntry {\n    echo diviser($a, $b);\n} catch (Exception $e) {\n    echo \"Erreur : \" . $e->getMessage();\n}\n",
      exige: [{motif: "throw\\s+new\\s+Exception\\s*\\(", msg: "La fonction lève une exception : throw new Exception(\"Division par zéro\");"}],
      guidage: "Un `if` qui lève l'exception, sinon le `return` : le `try / catch` est déjà dans le programme principal.",
      raisonnement: "La fonction ne sait pas quoi afficher en cas d'erreur : elle la **signale** avec `throw new Exception(…)`. L'exception interrompt la fonction (le `return` n'est pas exécuté) et remonte jusqu'au `catch` du programme principal, qui affiche le message obtenu par `getMessage()`.",
      etapes: [
        {plan: "Lever l'exception", question: "Écris l'instruction qui lève l'exception.", poids: 1, notions: ["12.2"],
          rep: {type: "texte", motif: "^\\s*throw\\s+new\\s+Exception\\s*\\(\\s*([\"'])Division par z[ée]ro\\1\\s*\\)\\s*;?\\s*$", exemple: "throw new Exception(\"Division par zéro\");"}, indices: ["`throw` + `new` + la classe."], corrige: "`throw new Exception(\"Division par zéro\");`"},
        {plan: "La fonction", tests: [0, 1, 2], poids: 3, notions: ["12.2", "12.3"], indices: ["`if ($b == 0) { throw … } return $a / $b;`"],
          corrige: "```php\nfunction diviser(float $a, float $b): float {\n    if ($b == 0) {\n        throw new Exception(\"Division par zéro\");\n    }\n    return $a / $b;\n}\n```"},
      ]}),
    "php12-102": EXO({id: "php12-102", notion: "12.2", niveau: 2, titre: "Compte bancaire sécurisé", duree: 10,
      enonce: "Écris la classe `Compte` : un solde privé donné au constructeur, `getSolde(): int` et `debiter(int $somme): void` qui lève une `InvalidArgumentException` (`Montant négatif`) si la somme est négative, et une `Exception` (`Solde insuffisant`) si elle dépasse le solde.\n\nLe programme principal (fourni) crée le compte avec `balance`, tente chaque débit de `debits` dans son propre `try` (affiche `OK` ou le message), puis affiche `Solde : …`.",
      vars: ["balance", "debits"],
      tests: [t({balance: 100, debits: [30, 80, -5, 70]}, "OK\nSolde insuffisant\nMontant négatif\nOK\nSolde : 0"), t({balance: 50, debits: []}, "Solde : 50"), t({balance: 20, debits: [20, 1]}, "@auto", {cache: true})],
      exemple: `<?php
class Compte {
    private int $m_solde;
    public function __construct(int $solde) {
        $this->m_solde = $solde;
    }
    public function getSolde(): int {
        return $this->m_solde;
    }
    public function debiter(int $somme): void {
        if ($somme < 0) {
            throw new InvalidArgumentException("Montant négatif");
        }
        if ($somme > $this->m_solde) {
            throw new Exception("Solde insuffisant");
        }
        $this->m_solde -= $somme;
    }
}

$c = new Compte($balance);
foreach ($debits as $d) {
    try {
        $c->debiter($d);
        echo "OK\\n";
    } catch (Exception $e) {
        echo $e->getMessage() . "\\n";
    }
}
echo "Solde : " . $c->getSolde();`,
      depart: "<?php\n// balance et debits sont déjà définis\nclass Compte {\n    // à compléter\n}\n\n// programme principal (ne pas modifier)\n$c = new Compte($balance);\nforeach ($debits as $d) {\n    try {\n        $c->debiter($d);\n        echo \"OK\\n\";\n    } catch (Exception $e) {\n        echo $e->getMessage() . \"\\n\";\n    }\n}\necho \"Solde : \" . $c->getSolde();\n",
      exige: [{motif: "throw\\s+new\\s+InvalidArgumentException\\s*\\(", msg: "Un montant négatif lève une InvalidArgumentException."}],
      guidage: "Deux vérifications au début de `debiter`, chacune avec son `throw` ; le débit n'a lieu que si aucune n'a levé d'exception.",
      raisonnement: "`debiter` vérifie la donnée avant de toucher au solde : un `throw` interrompt la méthode, donc le solde ne change pas. Le `try` est **dans** la boucle du programme principal : une erreur sur un débit n'empêche pas de traiter les suivants. `InvalidArgumentException` est une sorte d'`Exception` : le `catch (Exception $e)` attrape les deux.",
      etapes: [
        {plan: "Où est le try ?", question: "Pourquoi le `try` est-il **dans** la boucle et pas autour ?", poids: 1, notions: ["12.3"],
          rep: C("Pour qu'une erreur sur un débit n'arrête pas le traitement des suivants", "Parce qu'un `try` ne peut pas contenir de boucle", "Pour aller plus vite", "C'est indifférent"),
          indices: ["Que se passerait-il au 2e débit si le `try` entourait toute la boucle ?"], corrige: "Autour de la boucle, la 1re exception sortirait de la boucle : les débits suivants ne seraient jamais tentés."},
        {plan: "debiter", tests: [0, 1, 2], poids: 3, notions: ["12.2"],
          indices: ["`if ($somme < 0) { throw new InvalidArgumentException(\"Montant négatif\"); }`", "Puis le test du solde, puis `$this->m_solde -= $somme;`."],
          corrige: "```php\npublic function debiter(int $somme): void {\n    if ($somme < 0) {\n        throw new InvalidArgumentException(\"Montant négatif\");\n    }\n    if ($somme > $this->m_solde) {\n        throw new Exception(\"Solde insuffisant\");\n    }\n    $this->m_solde -= $somme;\n}\n```"},
      ]}),
  },
  ajouter: [
    Q("php12-q-01", "12.1", 1, "Selon le cours, quel est le but des exceptions ?",
      C("Gérer les erreurs de l'application, de façon plus robuste que les codes d'erreur", "Rendre le programme plus rapide", "Remplacer les conditions `if`", "Afficher les messages en couleur"),
      "« BUT : gérer les erreurs dans l'application ; propagation le long de la pile d'appel ; plus robuste que le code d'erreur ; doit être traitée »."),
    LIT("php12-q-02", "12.1", 2, `<?php
function f(): void { throw new Exception("oups"); }
function g(): void { f(); echo "g"; }
try {
    g();
    echo "fin";
} catch (Exception $e) {
    echo $e->getMessage();
}`, "L'exception levée dans `f` remonte à travers `g` (son `echo` n'est pas exécuté) puis jusqu'au `catch` : `echo \"fin\"` est sauté aussi.",
      ["`goups`", "`gfinoups`", "`oupsfin`"]),
    Q("php12-q-03", "12.1", 1, "Avec des codes d'erreur (`return false`), que doit faire chaque fonction appelante ?",
      C("Tester le résultat et le retransmettre à son tour", "Rien : l'erreur remonte toute seule", "Appeler `set_exception_handler`", "Arrêter le script"),
      "C'est l'exemple Test1 / Test2 / Test3 du cours : chaque niveau teste et renvoie `false`… et à la fin, on ne sait plus où l'erreur est née."),
    Q("php12-q-04", "12.1", 2, "Une exception est levée dans `Foo1()`, appelée par `Test1()`, elle-même appelée dans le `try` du programme principal. Où est-elle traitée ?",
      C("Dans le `catch` du programme principal", "Dans `Foo1`", "Dans `Test1`, automatiquement", "Nulle part : elle est perdue"),
      "Elle se propage le long de la pile d'appels jusqu'au premier `catch` qui l'attrape : celui du programme principal. `Test1` n'a rien à écrire."),
    Q("php12-q-05", "12.2", 1, err(`<?php
if ($age < 0) {
    throw Exception("âge négatif");
}`), C("Il manque `new` : `throw new Exception(\"âge négatif\");`", "`throw` doit être dans un `try`", "On ne peut pas lever d'exception dans un `if`", "Le message doit être un nombre"),
      "On lève un **objet** exception, qu'il faut créer avec `new`.\n- `throw` peut être n'importe où (c'est le `catch` qui sera ailleurs).\n- Le message est une chaîne."),
    LIT("php12-q-06", "12.2", 2, `<?php
function verifier(int $n): int {
    if ($n < 0) { throw new Exception("négatif"); }
    return $n;
}
try {
    echo verifier(3);
    echo verifier(-1);
    echo verifier(5);
} catch (Exception $e) {
    echo $e->getMessage();
}`, "`verifier(3)` affiche 3 ; `verifier(-1)` lève l'exception, on saute directement au `catch` : `verifier(5)` n'est jamais appelé.",
      ["`3négatif5`", "`négatif`", "`35`"]),
    LIT("php12-q-07", "12.3", 2, `<?php
try {
    echo "A";
    throw new Exception("x");
    echo "B";
} catch (Exception $e) {
    echo "C";
} finally {
    echo "D";
}`, "`A`, puis l'exception saute `B` ; le `catch` affiche `C` et `finally` s'exécute toujours : `D`.",
      ["`ABCD`", "`AC`", "`ACDB`"]),
    Q("php12-q-08", "12.3", 2, "Un `try` peut-il être suivi de plusieurs `catch` ?",
      C("Oui, un par type d'exception, du plus précis au plus général", "Non, un seul `catch` par `try`", "Oui, mais ils s'exécutent tous", "Seulement avec `finally`"),
      "Le premier `catch` dont le type correspond est exécuté (un seul). On met donc `InvalidArgumentException` avant `Exception`, sinon le général attraperait tout."),
    Q("php12-q-09", "12.4", 1, "Une exception n'est attrapée par aucun `catch` et aucun handler n'est défini. Que devient le code qui suit ?",
      C("Il n'est jamais exécuté : le script s'arrête sur une Fatal error", "Il s'exécute normalement", "Il est exécuté après un avertissement", "PHP relance la fonction"),
      "Le cours : « si pas de catch trouvé : Fatal error »."),
    LIT("php12-q-10", "12.4", 3, `<?php
set_exception_handler(function ($e) {
    echo "Erreur : " . $e->getMessage();
});
echo "A";
throw new Exception("panne");
echo "B";`, "L'exception n'est attrapée par aucun `catch` : le handler est appelé, puis le script s'arrête (pas de `B`).",
      ["`AErreur : panneB`", "`Erreur : panne`", "`A`"]),
    Q("php12-q-11", "12.4", 1, "Selon le cours, que doit-il arriver à une exception ?",
      C("Elle doit être traitée (par un `catch`, ou au pire par un handler)", "Elle peut être ignorée sans risque", "Elle doit être affichée avec `var_dump`", "Elle doit être relancée dans chaque fonction"),
      "« Doit être traitée » : sinon le script s'arrête sur une Fatal error."),
    LIT("php12-q-12", "12.4", 3, `<?php
try {
    try {
        throw new Exception("x");
    } finally {
        echo "1";
    }
} catch (Exception $e) {
    echo "2";
}`, "Le `try` intérieur n'a pas de `catch` : son `finally` s'exécute (`1`), puis l'exception continue vers le `catch` extérieur (`2`).",
      ["`2`", "`21`", "`1`"]),
    EXO({id: "php12-103", notion: "12.2", niveau: 2, titre: "Âge valide", duree: 8,
      enonce: "Écris la classe `Person` : un âge privé, `getAge(): int` et `setAge(int $age): void` qui lève une `InvalidArgumentException` avec le message `âge invalide` si l'âge est négatif ou supérieur à 150 (l'âge ne change alors pas).\n\nLe programme principal (fourni) crée une personne, essaie chaque âge de `ages` et affiche `OK n` ou `Erreur : âge invalide (n)`, puis `Âge final : …` (0 si aucun âge n'a été accepté).",
      vars: ["ages"],
      tests: [t({ages: [20, -5, 34]}, "OK 20\nErreur : âge invalide (-5)\nOK 34\nÂge final : 34"), t({ages: [200]}, "Erreur : âge invalide (200)\nÂge final : 0"), t({ages: [150, 0, 151]}, "@auto", {cache: true})],
      exemple: `<?php
class Person {
    private int $m_age = 0;
    public function getAge(): int {
        return $this->m_age;
    }
    public function setAge(int $age): void {
        if ($age < 0 || $age > 150) {
            throw new InvalidArgumentException("âge invalide");
        }
        $this->m_age = $age;
    }
}

$p = new Person();
foreach ($ages as $a) {
    try {
        $p->setAge($a);
        echo "OK $a\\n";
    } catch (InvalidArgumentException $e) {
        echo "Erreur : " . $e->getMessage() . " ($a)\\n";
    }
}
echo "Âge final : " . $p->getAge();`,
      depart: "<?php\n// ages est déjà défini\nclass Person {\n    // à compléter\n}\n\n// programme principal (ne pas modifier)\n$p = new Person();\nforeach ($ages as $a) {\n    try {\n        $p->setAge($a);\n        echo \"OK $a\\n\";\n    } catch (InvalidArgumentException $e) {\n        echo \"Erreur : \" . $e->getMessage() . \" ($a)\\n\";\n    }\n}\necho \"Âge final : \" . $p->getAge();\n",
      exige: [{motif: "throw\\s+new\\s+InvalidArgumentException\\s*\\(", msg: "Le setter lève une InvalidArgumentException."}],
      guidage: "Le setter vérifie et **lève** une exception au lieu d'ignorer silencieusement la mauvaise valeur.",
      raisonnement: "Un setter protège la donnée (encapsulation). Plutôt que de refuser en silence, il lève une `InvalidArgumentException` : l'appelant **sait** que la valeur a été refusée et peut afficher un message. Comme le `throw` vient avant l'affectation, l'âge ne change pas.",
      etapes: [
        {plan: "La condition", question: "Écris la condition « l'âge est invalide ».", poids: 1, notions: ["12.2"],
          rep: {type: "texte", motif: "^\\s*\\(?\\s*(\\$age\\s*<\\s*0\\s*\\|\\|\\s*\\$age\\s*>\\s*150|\\$age\\s*>\\s*150\\s*\\|\\|\\s*\\$age\\s*<\\s*0)\\s*\\)?\\s*$", exemple: "$age < 0 || $age > 150"}, indices: ["« ou » : `||`."], corrige: "`$age < 0 || $age > 150`"},
        {plan: "La classe", tests: [0, 1, 2], poids: 3, notions: ["12.2", "10.5"], indices: ["`throw new InvalidArgumentException(\"âge invalide\");` avant l'affectation."],
          corrige: "```php\nclass Person {\n    private int $m_age = 0;\n    public function getAge(): int {\n        return $this->m_age;\n    }\n    public function setAge(int $age): void {\n        if ($age < 0 || $age > 150) {\n            throw new InvalidArgumentException(\"âge invalide\");\n        }\n        $this->m_age = $age;\n    }\n}\n```"},
      ]}),
    EXO({id: "php12-104", notion: "12.3", niveau: 3, titre: "Plusieurs catch et finally", duree: 10,
      enonce: "Hors des slides (pour aller plus loin). Écris une fonction `centPar(string $s): int` qui renvoie `intdiv(100, (int) $s)` et lève une `InvalidArgumentException` (`pas un nombre`) si `$s` n'est pas numérique (`is_numeric`). Une division par zéro lève d'elle-même une `DivisionByZeroError`.\n\nPour chaque valeur de `values`, le programme doit afficher `100 / v = r`, ou `v : pas un nombre`, ou `v : division par zéro`, puis **toujours** ` |` (bloc `finally`), et passer à la ligne.",
      vars: ["values"],
      tests: [t({values: ["4", "abc", "0", "7"]}, "100 / 4 = 25 |\nabc : pas un nombre |\n0 : division par zéro |\n100 / 7 = 14 |"), t({values: []}, ""), t({values: ["-3", "x1"]}, "@auto", {cache: true})],
      exemple: `<?php
function centPar(string $s): int {
    if (!is_numeric($s)) {
        throw new InvalidArgumentException("pas un nombre");
    }
    return intdiv(100, (int) $s);
}

foreach ($values as $v) {
    try {
        echo "100 / $v = " . centPar($v);
    } catch (InvalidArgumentException $e) {
        echo "$v : " . $e->getMessage();
    } catch (DivisionByZeroError $e) {
        echo "$v : division par zéro";
    } finally {
        echo " |\\n";
    }
}`,
      depart: "<?php\n// values est déjà défini\n\n",
      exige: [{motif: "finally", msg: "Le « | » s'écrit dans un bloc finally."}, {motif: "catch\\s*\\(\\s*DivisionByZeroError", msg: "Attrape la DivisionByZeroError dans son propre catch."}],
      guidage: "Un `try` par valeur, deux `catch` (un par type d'erreur) et un `finally` pour le séparateur.",
      raisonnement: "La fonction lève elle-même l'exception « pas un nombre » ; `intdiv(…, 0)` lève une `DivisionByZeroError` (une erreur du moteur, de la famille `Error`, que `catch (Exception $e)` n'attraperait pas : d'où un `catch` à part). `finally` écrit le séparateur dans tous les cas, erreur ou non. Attention à l'ordre de l'affichage : `100 / v = ` n'est écrit que si `centPar` a réussi, car l'expression est évaluée avant l'`echo`.",
      etapes: [
        {plan: "Quel catch ?", question: "Un `catch (Exception $e)` attrape-t-il une `DivisionByZeroError` ?", poids: 1, notions: ["12.4"],
          rep: C("Non : c'est une `Error`, pas une `Exception` (il faudrait `Throwable`)", "Oui, toutes les erreurs sont des exceptions", "Oui, si elle a un message", "Seulement dans un `finally`"),
          indices: ["Deux familles : `Exception` et `Error`, sous `Throwable`."], corrige: "**Non** : `DivisionByZeroError` hérite d'`Error`. On l'attrape par son nom (ou par `Throwable`)."},
        {plan: "Le programme", tests: [0, 1, 2], poids: 3, notions: ["12.3"],
          indices: ["`catch (InvalidArgumentException $e) { … } catch (DivisionByZeroError $e) { … } finally { echo \" |\\n\"; }`"],
          corrige: "```php\nforeach ($values as $v) {\n    try {\n        echo \"100 / $v = \" . centPar($v);\n    } catch (InvalidArgumentException $e) {\n        echo \"$v : \" . $e->getMessage();\n    } catch (DivisionByZeroError $e) {\n        echo \"$v : division par zéro\";\n    } finally {\n        echo \" |\\n\";\n    }\n}\n```"},
      ]}),
  ],
};

export default {module: "php", chapitres: {"php-11-heritage": ch11, "php-12-exceptions": ch12}};

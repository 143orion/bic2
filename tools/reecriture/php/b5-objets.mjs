/* Brique 5 du module PHP : Classes et objets (ch. 9 et 10). Réécriture du 15 déc. 2026.
   Notations des diagrammes : celles des slides 42-50 du prof (boîtes Attributes / Operations, visibilités -, +, #,
   cardinalités 1, 1..*, losange plein = composition, losange vide = agrégation, triangle = héritage). */
import {code, C, CM, T, Q, LIT, EXO, t} from "./outils.mjs";

const B = "php-b-objets";
const carte = (id, recto, verso) => ({id, recto, verso});
const lit = src => "Qu'affiche ce code ?\n" + code(src);
const err = src => "Quelle est l'erreur dans ce code ?\n" + code(src);
const boite = s => "```text\n" + s.replace(/^\n|\n$/g, "") + "\n```";
const N9 = n => ["9." + n];

const ch9 = {
  briques: [{id: B, titre: "Classes et objets", notions: ["9.1", "9.2", "9.3", "9.4", "9.5", "9.6", "9.7", "10.1", "10.2", "10.3", "10.4", "10.5", "10.6", "10.7"]}],
  retirerBriques: ["php-9-poo-concepts-b-01"],
  brique: B,
  notions: {
    "9.1": {sert: "Tout le QCM de vocabulaire objet du partiel repose sur ces trois mots : classe, objet, instance.",
      cartes: [carte("php9-c-01", "Classe, objet, instance ?", "Classe = un nouveau type (le plan) ; objet = une **instance** de la classe (créée avec `new`).")]},
    "9.2": {sert: "Attributs privés + accesseurs : c'est le principe d'encapsulation, vérifié dans tous les exos de classes du prof.",
      cartes: [carte("php9-c-02", "Attribut, méthode, accesseurs ?", "Attribut = donnée interne ; méthode = fonction de la classe ; getter = lire, setter = modifier (en vérifiant)."),
               carte("php9-c-03", "Les 3 bénéfices de l'encapsulation selon le cours ?", "Protection des données, interface standardisée, modularité du code.")]},
    "9.3": {sert: "Lire un diagramme de classes permet d'écrire le squelette PHP d'une classe sans rien oublier : nom, attributs, méthodes, visibilités.",
      cartes: [carte("php9-c-04", "Symboles de visibilité dans un diagramme ?", "`-` private, `+` public, `#` protected")], methode: "php9-104"},
    "9.4": {sert: "La cardinalité dit si l'attribut est **un** objet (`1`) ou un **tableau** d'objets (`1..*`, `n`).",
      cartes: [carte("php9-c-05", "Les 3 types de cardinalité du cours ?", "1 – 1, 1 – n (ou n – 1), n – n"), carte("php9-c-06", "Cardinalité `1..*` côté B : dans A, l'attribut est… ?", "Un tableau d'objets B (`private array $m_bs = [];`)")]},
    "9.5": {sert: "Savoir si une partie est créée par le tout (composition) ou reçue de l'extérieur (agrégation) décide où écrire le `new`.",
      cartes: [carte("php9-c-07", "Composition et agrégation sur un diagramme ?", "Composition : losange **plein** (relation forte, la partie meurt avec le tout). Agrégation : losange **vide** (relation faible).")]},
    "9.6": {sert: "Repérer les « est un » d'un énoncé donne les classes mères et filles, codées au chapitre 11 avec `extends`.",
      cartes: [carte("php9-c-08", "Les caractéristiques de l'héritage selon le cours ?", "Relation mère / fille, transitive, non réflexive, non symétrique, sans cycle.")]},
    "9.7": {sert: "C'est l'exercice d'application du cours (Mario, RPG) : passer d'un texte à une liste de classes, de méthodes et d'attributs.",
      cartes: [carte("php9-c-09", "Dans un énoncé : nom, verbe, adjectif deviennent… ?", "Nom → classe ; verbe → méthode ; adjectif → attribut (et les nombres → valeurs d'attributs).")]},
  },
  items: {
    "php9-001": {niveau: 1}, "php9-002": {niveau: 1}, "php9-003": {niveau: 1}, "php9-004": {niveau: 1}, "php9-005": {niveau: 1}, "php9-006": {niveau: 1}, "php9-007": {niveau: 1},
    "php9-008": {niveau: 1}, "php9-009": {niveau: 1}, "php9-010": {niveau: 2}, "php9-011": {niveau: 2}, "php9-012": {niveau: 2}, "php9-013": {niveau: 2},
    "php9-014": {niveau: 1}, "php9-015": {niveau: 2}, "php9-016": {niveau: 2}, "php9-017": {niveau: 1}, "php9-018": {niveau: 2}, "php9-019": {niveau: 1}, "php9-020": {niveau: 3},
    "php9-021": {niveau: 1},
    "php9-022": {forme: "question", niveau: 1, enonce: null,
      etapes: [{notions: ["9.4", "9.7"], question: "« Il y a au total 8 mondes composés de 4 niveaux chacun. » Quelle cardinalité met-on côté `Niveau` sur la relation Monde – Niveau ?", rep: T("4"),
        corrige: "Chaque monde est composé d'**exactement 4** niveaux : on écrit `4` côté `Niveau` (et `1` côté `Monde`, un niveau appartient à un seul monde)."}]},
    "php9-101": {niveau: 3, origine: "td", source: "Slides, exercice « mini RPG » (slide 55)"},
  },
  ajouter: [
    Q("php9-q-01", "9.1", 1, "Dans `$c = new Car();`, que sont `Car` et `$c` ?",
      C("`Car` est la classe, `$c` un objet (une instance de `Car`)", "`Car` est un objet, `$c` sa classe", "Les deux sont des classes", "`Car` est une méthode, `$c` son résultat"),
      "`new Car()` crée une **instance** de la classe `Car`, rangée dans la variable `$c`.\n- L'inverse est faux : la classe est le plan, l'objet est construit d'après lui.\n- `Car` n'est pas une méthode : `new` construit un objet."),
    Q("php9-q-02", "9.1", 1, "Selon le cours, à quoi correspond un objet ?",
      C("À une entité de la vie de tous les jours, construite d'après une classe", "À un fichier PHP", "À une fonction qui renvoie une valeur", "À un type de base comme `int`"),
      "Un objet modélise une « chose » (une voiture, un compte) ; il est construit d'après sa classe.\n- *Fichier* / *fonction* : ce ne sont pas des objets.\n- *Type de base* : c'est la **classe** qu'on apparente à un nouveau type."),
    Q("php9-q-03", "9.1", 1, "Combien d'objets peut-on créer à partir d'une classe `Etudiant` ?",
      C("Autant qu'on veut", "Un seul", "Autant que la classe a d'attributs", "Aucun : il faut d'abord une classe fille"),
      "Chaque `new Etudiant(…)` crée une nouvelle instance, avec ses propres valeurs d'attributs.\n- Une classe n'est pas limitée à un objet.\n- Le nombre d'attributs n'a rien à voir.\n- On instancie directement la classe."),
    Q("php9-q-04", "9.2", 1, "Comment appelle-t-on une fonction définie dans une classe ?",
      C("Une méthode", "Un attribut", "Une instance", "Une cardinalité"),
      "Une **méthode** est une fonction (ou procédure) de la classe.\n- *Attribut* : une donnée.\n- *Instance* : un objet.\n- *Cardinalité* : un nombre sur une relation."),
    Q("php9-q-05", "9.2", 1, "Qu'est-ce que l'encapsulation ?",
      C("Rendre les attributs privés et n'y accéder que par des méthodes (accesseurs)", "Mettre plusieurs classes dans un même fichier", "Créer une classe fille", "Rendre tous les attributs publics pour les lire facilement"),
      "Encapsuler, c'est **protéger** les données : attributs `private`, lecture et modification par les getters / setters.\n- Plusieurs classes par fichier : sans rapport.\n- Classe fille : c'est l'héritage.\n- Attributs publics : c'est le contraire de l'encapsulation."),
    Q("php9-q-06", "9.3", 2, "Dans le diagramme du cours, `Compte` affiche `private int solde` et `public int getSolde()`. Avec les symboles de visibilité, on écrirait…",
      C("`- solde : int` et `+ getSolde() : int`", "`+ solde : int` et `- getSolde() : int`", "`# solde : int` et `+ getSolde() : int`", "`- solde : int` et `# getSolde() : int`"),
      "`-` = private, `+` = public.\n- Les signes sont inversés dans la 2e réponse.\n- `#` = protected, pas private.\n- `getSolde` est public (`+`)."),
    Q("php9-q-07", "9.3", 1, "Dans un diagramme de classes, que contient le 3e compartiment d'une classe (*Operations*) ?",
      C("Les méthodes", "Les attributs", "Le nom de la classe", "La liste des objets créés"),
      "Nom, puis attributs (*Attributes*), puis méthodes (*Operations*).\n- Les objets n'apparaissent pas dans un diagramme de classes."),
    Q("php9-q-08", "9.3", 1, "Que signifie `#` devant un attribut dans un diagramme ?",
      C("protected : visible dans la classe et ses classes filles", "private", "public", "static"),
      "`#` = **protected**.\n- private : `-`.\n- public : `+`.\n- `static` n'a pas de symbole parmi ces trois."),
    Q("php9-q-09", "9.4", 2, "Dans le diagramme Compte – Client du cours, on lit `1..*` côté `Compte` et `1` côté `Client`. Que signifie cette relation ?",
      C("Un client possède un ou plusieurs comptes ; un compte a un seul propriétaire", "Un compte a un ou plusieurs clients ; un client a un seul compte", "Chaque compte a plusieurs clients et chaque client plusieurs comptes", "Un client a exactement un compte"),
      "La cardinalité se lit **du côté opposé** : depuis un client, on trouve `1..*` comptes ; depuis un compte, `1` client.\n- La 2e réponse lit la relation à l'envers.\n- n – n demanderait `*` des deux côtés.\n- `1..*` veut dire « au moins un », pas « exactement un »."),
    Q("php9-q-10", "9.4", 2, "Une `Voiture` a exactement 4 `Roue` (slide 48). Quel attribut met-on dans `Voiture` ?",
      C("Un tableau de roues : `private array $m_roues;`", "Un seul objet : `private Roue $m_roue;`", "Quatre classes `Roue1` … `Roue4`", "Aucun : une cardinalité ne se code pas"),
      "Plus d'un objet de l'autre côté → un **tableau** (`roues[]` sur le diagramme du cours).\n- Un seul `Roue` ne suffit pas pour 4.\n- Les roues sont 4 objets d'**une** classe.\n- La cardinalité dit justement comment coder l'attribut."),
    Q("php9-q-11", "9.4", 2, "Côté `Compte`, la relation vers `Client` a la cardinalité `1`. Quel attribut met-on dans `Compte` ?",
      C("`private Client $m_proprietaire;` (un seul objet)", "`private array $m_proprietaires = [];`", "`private int $m_client = 1;`", "Aucun attribut"),
      "Cardinalité 1 → **un** objet du type de l'autre classe.\n- Tableau : pour `1..*` ou `n`.\n- `int` : le 1 est une cardinalité, pas une valeur.\n- Sans attribut, le compte ne connaîtrait pas son propriétaire."),
    Q("php9-q-12", "9.5", 1, "Sur le diagramme du cours, le losange **plein** entre `Compte` et `Enregistrement` indique…",
      C("Une composition : les enregistrements n'existent pas sans leur compte", "Une agrégation", "Un héritage", "Une cardinalité 1 – 1"),
      "Losange plein = **composition** (relation forte).\n- Agrégation : losange vide.\n- Héritage : triangle vide.\n- Une cardinalité s'écrit en chiffres."),
    Q("php9-q-13", "9.5", 2, "Dans le code, à quoi reconnaît-on le plus souvent une **composition** ?",
      C("Le « tout » crée lui-même ses parties (`new` dans son constructeur ou ses méthodes)", "Les parties sont reçues en paramètre du constructeur", "La classe partie hérite de la classe tout", "Les attributs sont publics"),
      "Les parties appartiennent au tout : il les fabrique et elles disparaissent avec lui.\n- Reçues de l'extérieur : c'est plutôt une **agrégation** (elles existent sans le tout).\n- Héritage : relation « est un », pas « a un ».\n- La visibilité n'a rien à voir."),
    Q("php9-q-14", "9.5", 2, "Le losange **vide** côté `Voiture` (vers `Roue`, `Moteur`, `Châssis`) indique une agrégation. Pourquoi parle-t-on de relation « faible » ?",
      C("Un moteur peut exister sans la voiture (on peut le démonter et le remonter ailleurs)", "Parce que la voiture n'a qu'un seul moteur", "Parce que ces classes n'ont pas de méthodes", "Parce qu'elle ne se code pas"),
      "Dans une agrégation, la partie a une vie propre.\n- La cardinalité n'a rien à voir avec la force de la relation.\n- Les méthodes non plus.\n- Elle se code : la partie est reçue de l'extérieur. Rappel du cours : ces notions restent **subjectives**, elles dépendent du projet."),
    Q("php9-q-15", "9.6", 2, "Diagramme du cours : `Point`, `Rectangle` et `Circle` héritent de `Shape` ; `Square` hérite de `Rectangle`. Quelle phrase est vraie ?",
      C("Un `Square` est un `Shape` (l'héritage est transitif)", "Un `Shape` est un `Square`", "Un `Square` est un `Circle`", "Un `Rectangle` est un `Square`"),
      "`Square` est un `Rectangle`, qui est un `Shape` : donc un `Square` est un `Shape`.\n- L'héritage n'est pas symétrique : un `Shape` n'est pas forcément un `Square`.\n- `Square` et `Circle` sont sur des branches différentes.\n- `Rectangle` est la mère, pas la fille."),
    Q("php9-q-16", "9.6", 2, "Pourquoi ne peut-on pas avoir « A hérite de B » **et** « B hérite de A » ?",
      C("L'héritage n'admet pas de cycle (et n'est pas symétrique)", "Parce qu'une classe ne peut avoir qu'une seule fille", "Parce que A et B doivent avoir autant d'attributs", "C'est permis en PHP"),
      "Le cours le dit : relation non symétrique, **pas de cycle**.\n- Une classe peut avoir plusieurs filles (`Point`, `Rectangle`, `Circle`).\n- Le nombre d'attributs n'a rien à voir.\n- PHP refuse aussi les cycles."),
    Q("php9-q-17", "9.7", 1, "En modélisant un énoncé, que devient en général un **verbe** (marcher, sauter) ?",
      C("Une méthode", "Une classe", "Un attribut", "Une relation d'héritage"),
      "Synthèse du cours : nom → classe, **verbe → méthode**, adjectif → attribut."),
    Q("php9-q-18", "9.7", 1, "Et un **adjectif** ou une caractéristique (taille, couleur) ?",
      C("Un attribut", "Une méthode", "Une classe", "Une cardinalité"),
      "Les caractéristiques d'un objet sont ses **attributs** (`taille`, `couleur` pour l'Ennemi du cours)."),
    Q("php9-q-19", "9.7", 2, "« Pour passer d'un niveau à un autre, il faut atteindre la ligne d'arrivée en moins de 360 secondes. » Que devient « 360 » ?",
      C("La valeur d'un attribut (`temps_max` du niveau)", "Une classe", "Une méthode", "Une cardinalité"),
      "Les nombres de l'énoncé sont souvent des **valeurs d'attributs** (en rouge dans la slide 52) : `temps_max` vaut 360.\n- Une cardinalité relie deux classes (comme les 4 niveaux d'un monde)."),
    Q("php9-q-20", "9.7", 2, "RPG du cours : « on pourra rencontrer 3 types d'ennemis : des rats, des squelettes et des chauves-souris ». Quelle modélisation choisir ?",
      C("Une classe `Ennemi` et trois classes filles `Rat`, `Squelette`, `ChauveSouris`", "Trois attributs dans la classe du héros", "Une seule classe `Rat`", "Une composition `Rat` ◆ `Squelette`"),
      "« 3 **types** d'ennemis » : chacun **est un** ennemi → héritage.\n- Le héros n'a pas les ennemis pour attributs.\n- Une seule classe oublierait les deux autres types.\n- Un squelette n'est pas une partie d'un rat."),
    EXO({id: "php9-102", notion: "9.7", niveau: 2, origine: "td", source: "Slides, exercice d'application « Mario » (slides 51 à 54)", titre: "Modéliser Mario", duree: 6,
      enonce: "Le but : passer d'un énoncé aux classes, méthodes et attributs.\n\n> « Programmer un Mario avec les règles suivantes : Mario (le personnage principal) ne peut que marcher, courir et sauter. Il rencontre des ennemis mobiles de différentes tailles, couleurs… en parcourant un niveau 2D avec scrolling horizontal. Il y a au total 8 mondes composés de 4 niveaux chacun. Pour passer d'un niveau à un autre, il faut atteindre la ligne d'arrivée en moins de 360 secondes. »\n\nRéponds aux questions dans l'ordre : chacune est une décision de modélisation.",
      guidage: "Souligne les **noms** (classes), les **verbes** (méthodes), les **adjectifs** et caractéristiques (attributs) et les **nombres** (valeurs ou cardinalités).",
      raisonnement: "Les noms importants donnent les classes : Personnage (Mario), Ennemi, Niveau, Monde. Les verbes deviennent leurs méthodes (marcher, courir, sauter pour le personnage ; scroller pour le niveau). Les caractéristiques deviennent des attributs (taille, couleur de l'ennemi ; temps_max = 360 pour le niveau). « Un monde est composé de 4 niveaux » est une composition de cardinalité 4. Et des ennemis de types différents appellent l'héritage. Comme le dit la slide 52 : il peut y avoir des informations cachées !",
      etapes: [
        {plan: "Les classes", question: "Coche les mots de l'énoncé qui deviennent des **classes**.", poids: 2, notions: N9(7),
          rep: {type: "choix", multi: true, bon: ["Personnage (Mario)", "Ennemi", "Niveau", "Monde"], pieges: [{t: "marcher"}, {t: "taille"}, {t: "scrolling"}]},
          indices: ["Ce sont des **noms** de choses qui existent dans le jeu."], corrige: "Classes : **Personnage, Ennemi, Niveau, Monde** (les noms). *marcher* est un verbe, *taille* une caractéristique, *scrolling* une action du niveau."},
        {plan: "Les méthodes", question: "Coche les **méthodes**.", poids: 2, notions: N9(7),
          rep: {type: "choix", multi: true, bon: ["marcher", "courir", "sauter", "scroller"], pieges: [{t: "taille"}, {t: "couleur"}, {t: "Monde"}]},
          indices: ["Les verbes."], corrige: "Méthodes : **marcher, courir, sauter** (Personnage) et **scroller** (Niveau)."},
        {plan: "Les attributs", question: "Coche les **attributs**.", poids: 2, notions: N9(7),
          rep: {type: "choix", multi: true, bon: ["taille", "couleur", "temps_max (360 s)"], pieges: [{t: "sauter"}, {t: "Niveau"}, {t: "scroller"}]},
          indices: ["Les caractéristiques et les valeurs."], corrige: "Attributs : **taille, couleur** (Ennemi) et **temps_max** = 360 (Niveau)."},
        {plan: "Monde et niveaux", question: "« 8 mondes composés de 4 niveaux chacun » : quelle relation, et quelle cardinalité côté `Niveau` ?", poids: 3, notions: ["9.4", "9.5"],
          rep: C("Composition, cardinalité 4", "Agrégation, cardinalité 1..*", "Héritage", "Composition, cardinalité 8"),
          indices: ["« composés de » : un niveau n'existe pas hors de son monde.", "Combien de niveaux **par** monde ?"], corrige: "**Composition** (losange plein côté Monde), **4** côté Niveau. Le 8 est le nombre total de mondes, une valeur d'attribut (`numero_max`)."},
        {plan: "Les ennemis", question: "Les ennemis sont de différents types (Goomba, Koopa…). Quelle relation ?", poids: 1, notions: N9(6),
          rep: C("Héritage : un Goomba **est un** Ennemi", "Composition", "Agrégation", "Aucune"),
          indices: ["« est un » ou « a un » ?"], corrige: "**Héritage** : chaque type d'ennemi est une classe fille d'`Ennemi`."},
      ]}),
    EXO({id: "php9-103", notion: "9.3", niveau: 1, titre: "Lire un diagramme : Compte", duree: 4,
      enonce: "Le but : lire une classe d'un diagramme (slide 43 du cours).\n\n" + boite(`
┌───────────────────────────────┐
│            Compte             │
├───────────────────────────────┤
│ Attributes                    │
│ private int solde             │
├───────────────────────────────┤
│ Operations                    │
│ public Compte()               │
│ public int getSolde()         │
│ public void crediter(int somme)│
│ public void debiter(int somme)│
└───────────────────────────────┘`),
      guidage: "Un compartiment pour le nom, un pour les attributs, un pour les méthodes (opérations).",
      raisonnement: "La classe `Compte` a un attribut privé `solde` de type `int` (symbole `-`) et quatre opérations publiques (`+`) : le constructeur `Compte()` (en PHP : `__construct`), le getter `getSolde` qui renvoie un `int`, et deux procédures (`void`) qui reçoivent une somme.",
      etapes: [
        {plan: "L'attribut", question: "Avec le symbole de visibilité, comment s'écrit l'attribut `solde` ? (forme `? solde : type`)", poids: 1, notions: N9(3),
          rep: {type: "texte", motif: "^\\s*-\\s*solde\\s*:\\s*int\\s*$", exemple: "- solde : int"}, indices: ["private → `-`."], corrige: "`- solde : int`"},
        {plan: "Le getter", question: "Quel type renvoie `getSolde` ?", poids: 1, notions: N9(3), rep: T("int"), indices: ["Le type est écrit devant le nom."], corrige: "`int` : un getter renvoie toujours une valeur."},
        {plan: "Les procédures", question: "Coche les opérations qui ne renvoient **rien**.", poids: 2, notions: N9(3),
          rep: {type: "choix", multi: true, bon: ["crediter", "debiter"], pieges: [{t: "getSolde"}, {t: "Compte"}]},
          indices: ["Cherche `void`."], corrige: "**crediter** et **debiter** (`void`). `getSolde` renvoie un `int` ; `Compte()` est le constructeur, qui ne déclare jamais de type de retour."},
        {plan: "En PHP", question: "Comment s'appelle en PHP l'opération `Compte()` ?", poids: 1, notions: ["9.3", "10.3"], rep: T("__construct", "__construct()"),
          indices: ["Le constructeur a un nom imposé en PHP."], corrige: "`__construct` : en PHP, le constructeur ne porte pas le nom de la classe."},
      ]}),
    EXO({id: "php9-104", notion: "9.3", niveau: 2, titre: "Squelette PHP depuis un diagramme", duree: 8,
      enonce: "Le but : traduire une classe du diagramme en PHP, avec les conventions du cours (attributs préfixés par `m_`, typés, privés).\n\n" + boite(`
┌──────────────────────────────────┐
│              Client              │
├──────────────────────────────────┤
│ - name : string                  │
├──────────────────────────────────┤
│ + __construct(name : string)     │
│ + getName() : string             │
│ + setName(val : string) : void   │
└──────────────────────────────────┘`) + "\n\n`setName` ne modifie le nom que s'il n'est pas vide. Le programme principal (à garder tel quel, sous ta classe) crée un client avec l'entrée `name`, affiche son nom, essaie `setName(\"\")` puis `setName(\"Bob\")` et réaffiche.",
      vars: ["name"],
      tests: [t({name: "Alice"}, "Alice\nBob"), t({name: "Léa"}, "Léa\nBob"), t({name: "Zoé"}, "@auto", {cache: true})],
      exemple: `<?php
class Client {
    private string $m_name;

    public function __construct(string $name) {
        $this->m_name = $name;
    }
    public function getName(): string {
        return $this->m_name;
    }
    public function setName(string $val): void {
        if ($val != "") {
            $this->m_name = $val;
        }
    }
}

$c = new Client($name);
echo $c->getName() . "\\n";
$c->setName("");
$c->setName("Bob");
echo $c->getName();`,
      depart: "<?php\n// name est déjà défini\nclass Client {\n    // à compléter d'après le diagramme\n}\n\n// programme principal (ne pas modifier)\n$c = new Client($name);\necho $c->getName() . \"\\n\";\n$c->setName(\"\");\n$c->setName(\"Bob\");\necho $c->getName();\n",
      exige: [{motif: "private\\s+string\\s+\\$m_name", msg: "L'attribut doit être privé, typé et préfixé : private string $m_name;"}, {motif: "public\\s+function\\s+getName\\s*\\(\\s*\\)\\s*:\\s*string", msg: "getName est publique et renvoie une string."}, {motif: "public\\s+function\\s+setName\\s*\\(\\s*string\\s+\\$\\w+\\s*\\)\\s*:\\s*void", msg: "setName est publique, prend une string et renvoie void."}],
      guidage: "Une ligne du diagramme = une ligne de PHP : `-` → `private`, `+` → `public`, `: type` → le type de retour.",
      raisonnement: "`- name : string` devient `private string $m_name;` (préfixe `m_` du cours). Chaque opération `+` devient une méthode `public` ; le type après `:` devient le type de retour (`: string`, `: void`), sauf pour le constructeur qui n'en a jamais. Le setter vérifie la valeur avant de modifier l'attribut : c'est l'intérêt de l'encapsulation.",
      etapes: [
        {plan: "L'attribut", question: "Écris la déclaration de l'attribut.", poids: 1, notions: ["9.3", "10.1"],
          rep: {type: "texte", motif: "^\\s*private\\s+string\\s+\\$m_name\\s*;?\\s*$", exemple: "private string $m_name;"}, indices: ["`-` → private ; préfixe `m_`."], corrige: "`private string $m_name;`"},
        {plan: "La classe complète", tests: [0, 1, 2], poids: 3, notions: ["9.3", "10.3", "10.5"],
          indices: ["Le constructeur range `$name` dans `$this->m_name`.", "`setName` : `if ($val != \"\") { $this->m_name = $val; }`"],
          corrige: "```php\nclass Client {\n    private string $m_name;\n\n    public function __construct(string $name) {\n        $this->m_name = $name;\n    }\n    public function getName(): string {\n        return $this->m_name;\n    }\n    public function setName(string $val): void {\n        if ($val != \"\") {\n            $this->m_name = $val;\n        }\n    }\n}\n```"},
      ]}),
    EXO({id: "php9-105", notion: "9.4", niveau: 2, titre: "Cardinalité 1..* : un tableau d'objets", duree: 9,
      enonce: "Le but : coder une cardinalité.\n\nDiagramme (slide 45) : `Compte` `1..*` ── `1` `Client` (« un client possède un ou plusieurs comptes »).\n\nÉcris la classe `Client` : un attribut privé `m_comptes` (un **tableau** de `Compte`, vide au départ), une méthode `ajouterCompte(Compte $c): void` et une méthode `getNbComptes(): int`. La classe `Compte` et le programme principal sont fournis : il crée un client, lui ajoute `nb` comptes et affiche `Comptes : n`.",
      vars: ["nb"],
      tests: [t({nb: 2}, "Comptes : 2"), t({nb: 0}, "Comptes : 0"), t({nb: 5}, "@auto", {cache: true})],
      exemple: `<?php
class Compte {
    private int $m_solde = 0;
    public function getSolde(): int { return $this->m_solde; }
}

class Client {
    private array $m_comptes = [];

    public function ajouterCompte(Compte $c): void {
        $this->m_comptes[] = $c;
    }
    public function getNbComptes(): int {
        return count($this->m_comptes);
    }
}

$client = new Client();
for ($i = 0; $i < $nb; $i++) {
    $client->ajouterCompte(new Compte());
}
echo "Comptes : " . $client->getNbComptes();`,
      depart: "<?php\n// nb est déjà défini\nclass Compte {\n    private int $m_solde = 0;\n    public function getSolde(): int { return $this->m_solde; }\n}\n\nclass Client {\n    // à compléter\n}\n\n// programme principal (ne pas modifier)\n$client = new Client();\nfor ($i = 0; $i < $nb; $i++) {\n    $client->ajouterCompte(new Compte());\n}\necho \"Comptes : \" . $client->getNbComptes();\n",
      exige: [{motif: "private\\s+array\\s+\\$m_comptes", msg: "Côté 1..*, l'attribut est un tableau : private array $m_comptes"}],
      guidage: "`1..*` de l'autre côté → un **tableau** ; on ajoute avec `[] =`, on compte avec `count`.",
      raisonnement: "Un client peut avoir plusieurs comptes : l'attribut qui les mémorise est un tableau (`private array $m_comptes = [];`). `ajouterCompte` ajoute l'objet reçu à la fin du tableau, `getNbComptes` renvoie sa taille. Dans l'autre sens (cardinalité 1), la classe `Compte` aurait un seul attribut `private Client $m_proprietaire`.",
      etapes: [
        {plan: "Le type de l'attribut", question: "Côté `Client`, l'attribut qui mémorise les comptes est…", poids: 1, notions: N9(4),
          rep: C("Un tableau (`array`) de `Compte`", "Un seul objet `Compte`", "Un entier : le nombre de comptes", "Une chaîne avec les numéros des comptes"),
          indices: ["`1..*` : un **ou plusieurs**."], corrige: "Un **tableau** de `Compte` : `private array $m_comptes = [];`"},
        {plan: "La classe Client", tests: [0, 1, 2], poids: 3, notions: ["9.4", "10.6"],
          indices: ["`$this->m_comptes[] = $c;`", "`return count($this->m_comptes);`"],
          corrige: "```php\nclass Client {\n    private array $m_comptes = [];\n\n    public function ajouterCompte(Compte $c): void {\n        $this->m_comptes[] = $c;\n    }\n    public function getNbComptes(): int {\n        return count($this->m_comptes);\n    }\n}\n```"},
      ]}),
    EXO({id: "php9-106", notion: "9.5", niveau: 2, titre: "Agrégation : le moteur survit", duree: 9,
      enonce: "Le but : coder une **agrégation** (slide 48 : `Voiture` ◇── `Moteur`).\n\nÉcris la classe `Voiture` : un attribut privé `m_moteur` de type `Moteur`, **reçu en paramètre** du constructeur, et une méthode `description(): string` qui renvoie `Voiture (moteur P ch)`. La classe `Moteur` et le programme principal sont fournis : il crée un moteur de puissance `power`, une voiture avec ce moteur, affiche sa description, **supprime la voiture**, puis affiche que le moteur existe toujours.",
      vars: ["power"],
      tests: [t({power: 110}, "Voiture (moteur 110 ch)\nMoteur toujours là : 110 ch"), t({power: 75}, "@auto"), t({power: 300}, "@auto", {cache: true})],
      exemple: `<?php
class Moteur {
    private int $m_puissance;
    public function __construct(int $p) { $this->m_puissance = $p; }
    public function getPuissance(): int { return $this->m_puissance; }
}

class Voiture {
    private Moteur $m_moteur;

    public function __construct(Moteur $moteur) {
        $this->m_moteur = $moteur;
    }
    public function description(): string {
        return "Voiture (moteur " . $this->m_moteur->getPuissance() . " ch)";
    }
}

$m = new Moteur($power);
$v = new Voiture($m);
echo $v->description() . "\\n";
$v = null;
echo "Moteur toujours là : " . $m->getPuissance() . " ch";`,
      depart: "<?php\n// power est déjà défini\nclass Moteur {\n    private int $m_puissance;\n    public function __construct(int $p) { $this->m_puissance = $p; }\n    public function getPuissance(): int { return $this->m_puissance; }\n}\n\nclass Voiture {\n    // à compléter\n}\n\n// programme principal (ne pas modifier)\n$m = new Moteur($power);\n$v = new Voiture($m);\necho $v->description() . \"\\n\";\n$v = null;\necho \"Moteur toujours là : \" . $m->getPuissance() . \" ch\";\n",
      exige: [{motif: "private\\s+Moteur\\s+\\$m_moteur", msg: "L'attribut est un objet Moteur : private Moteur $m_moteur;"}, {motif: "__construct\\s*\\(\\s*Moteur\\s+\\$\\w+\\s*\\)", msg: "Agrégation : le moteur est reçu en paramètre du constructeur."}],
      guidage: "Agrégation : la voiture **reçoit** un moteur qui existe déjà, elle ne le crée pas.",
      raisonnement: "Le moteur est créé **hors** de la voiture puis donné à son constructeur, qui le range dans `$this->m_moteur`. Quand la voiture est supprimée (`$v = null`), le moteur existe toujours, puisque la variable `$m` le désigne encore : c'est la relation « faible » de l'agrégation. `description` lit la puissance par le getter du moteur (`m_puissance` est privé dans `Moteur`).",
      etapes: [
        {plan: "Qui crée le moteur ?", question: "Dans une agrégation, où est fait le `new Moteur(…)` ?", poids: 1, notions: N9(5),
          rep: C("En dehors de la voiture, puis le moteur est passé au constructeur", "Dans le constructeur de `Voiture`", "Dans `description()`", "Nulle part : PHP le crée tout seul"),
          indices: ["La partie existe sans le tout."], corrige: "**En dehors** : le moteur a sa propre vie, la voiture le reçoit."},
        {plan: "La classe Voiture", tests: [0, 1, 2], poids: 3, notions: ["9.5", "10.7"],
          indices: ["`public function __construct(Moteur $moteur) { $this->m_moteur = $moteur; }`", "`$this->m_moteur->getPuissance()`"],
          corrige: "```php\nclass Voiture {\n    private Moteur $m_moteur;\n\n    public function __construct(Moteur $moteur) {\n        $this->m_moteur = $moteur;\n    }\n    public function description(): string {\n        return \"Voiture (moteur \" . $this->m_moteur->getPuissance() . \" ch)\";\n    }\n}\n```"},
      ]}),
    EXO({id: "php9-107", notion: "9.5", niveau: 2, titre: "Composition : le compte et ses enregistrements", duree: 10,
      enonce: "Le but : coder une **composition** (slide 47 : `Compte` ◆── `Enregistrement`).\n\nLa classe `Enregistrement` est fournie. Écris la classe `Compte` : un solde privé `m_solde` (0 au départ), un tableau privé `m_enregistrements`, et deux méthodes `crediter(int $somme): void` et `debiter(int $somme): void` qui modifient le solde **et créent elles-mêmes** un `Enregistrement` (`\"credit 50\"`, `\"debit 20\"`). Un débit plus grand que le solde est refusé (rien ne change). Ajoute `getSolde(): int` et `getNbEnregistrements(): int`.\n\nLe programme principal applique les opérations de l'entrée `operations` (positif = crédit, négatif = débit) et affiche le solde puis le nombre d'enregistrements.",
      vars: ["operations"],
      tests: [t({operations: [50, -20]}, "Solde : 30\nEnregistrements : 2"), t({operations: [10, -40, 5]}, "Solde : 15\nEnregistrements : 2", {nom: "débit refusé"}), t({operations: []}, "Solde : 0\nEnregistrements : 0"),
              t({operations: [100, -100, -1, 7]}, "@auto", {cache: true})],
      exemple: `<?php
class Enregistrement {
    private string $m_description;
    public function __construct(string $description) { $this->m_description = $description; }
    public function getDescription(): string { return $this->m_description; }
}

class Compte {
    private int $m_solde = 0;
    private array $m_enregistrements = [];

    public function crediter(int $somme): void {
        $this->m_solde += $somme;
        $this->m_enregistrements[] = new Enregistrement("credit " . $somme);
    }
    public function debiter(int $somme): void {
        if ($somme <= $this->m_solde) {
            $this->m_solde -= $somme;
            $this->m_enregistrements[] = new Enregistrement("debit " . $somme);
        }
    }
    public function getSolde(): int {
        return $this->m_solde;
    }
    public function getNbEnregistrements(): int {
        return count($this->m_enregistrements);
    }
}

$compte = new Compte();
foreach ($operations as $op) {
    if ($op >= 0) {
        $compte->crediter($op);
    } else {
        $compte->debiter(-$op);
    }
}
echo "Solde : " . $compte->getSolde() . "\\n";
echo "Enregistrements : " . $compte->getNbEnregistrements();`,
      depart: "<?php\n// operations est déjà défini\nclass Enregistrement {\n    private string $m_description;\n    public function __construct(string $description) { $this->m_description = $description; }\n    public function getDescription(): string { return $this->m_description; }\n}\n\nclass Compte {\n    // à compléter\n}\n\n// programme principal (ne pas modifier)\n$compte = new Compte();\nforeach ($operations as $op) {\n    if ($op >= 0) {\n        $compte->crediter($op);\n    } else {\n        $compte->debiter(-$op);\n    }\n}\necho \"Solde : \" . $compte->getSolde() . \"\\n\";\necho \"Enregistrements : \" . $compte->getNbEnregistrements();\n",
      exige: [{motif: "new\\s+Enregistrement\\s*\\(", msg: "Composition : c'est le compte qui crée ses enregistrements (new Enregistrement dans ses méthodes)."}],
      guidage: "Composition : le `new Enregistrement(…)` est écrit **dans** les méthodes du compte ; personne d'autre n'en crée.",
      raisonnement: "Les enregistrements n'ont de sens que pour leur compte : c'est le compte qui les fabrique, au moment d'une opération, et les garde dans un tableau privé (cardinalité « plusieurs »). Si le compte disparaît, plus rien ne désigne ses enregistrements : ils disparaissent avec lui (relation forte). Un débit refusé ne crée pas d'enregistrement.",
      etapes: [
        {plan: "Qui crée les enregistrements ?", question: "Où écrit-on `new Enregistrement(…)` ?", poids: 1, notions: N9(5),
          rep: C("Dans les méthodes de `Compte` (crediter, debiter)", "Dans le programme principal, puis on le passe au compte", "Dans la classe `Enregistrement`", "Nulle part"),
          indices: ["Composition : le tout crée ses parties."], corrige: "**Dans `Compte`** : c'est ce qui en fait une composition."},
        {plan: "Crédits et débits", tests: [0, 2], poids: 2, notions: ["9.5", "10.6"],
          indices: ["`$this->m_solde += $somme;` puis `$this->m_enregistrements[] = new Enregistrement(\"credit \" . $somme);`"],
          corrige: "```php\npublic function crediter(int $somme): void {\n    $this->m_solde += $somme;\n    $this->m_enregistrements[] = new Enregistrement(\"credit \" . $somme);\n}\n```"},
        {plan: "Débit refusé", tests: [0, 1, 2, 3], poids: 2, notions: ["9.5", "10.5"],
          indices: ["`if ($somme <= $this->m_solde) { … }`"], corrige: "```php\npublic function debiter(int $somme): void {\n    if ($somme <= $this->m_solde) {\n        $this->m_solde -= $somme;\n        $this->m_enregistrements[] = new Enregistrement(\"debit \" . $somme);\n    }\n}\n```"},
      ]}),
    EXO({id: "php9-108", notion: "9.6", niveau: 1, titre: "Compléter une hiérarchie", duree: 4,
      enonce: "Le but : lire et compléter une hiérarchie d'héritage (slide 50).\n\n" + boite(`
                 Shape
                   △
        ┌──────────┼──────────┐
      Point    Rectangle    Circle
                   △
                 Square`) + "\n\nOn veut ajouter une classe `Triangle` (une forme) et une classe `TriangleRectangle` (un triangle particulier).",
      guidage: "Pour chaque nouvelle classe, demande-toi : « X **est un** quoi ? ». La classe mère est la réponse.",
      raisonnement: "Un triangle est une forme : `Triangle` hérite de `Shape`, au même niveau que `Point`, `Rectangle` et `Circle`. Un triangle rectangle est un triangle : il hérite de `Triangle`, comme `Square` hérite de `Rectangle`. Par transitivité, un `TriangleRectangle` est aussi un `Shape`.",
      etapes: [
        {plan: "Triangle", question: "De quelle classe hérite `Triangle` ?", poids: 1, notions: N9(6), rep: T("Shape"), indices: ["Un triangle est une forme."], corrige: "`Shape`."},
        {plan: "TriangleRectangle", question: "De quelle classe hérite `TriangleRectangle` ?", poids: 2, notions: N9(6), rep: T("Triangle"), indices: ["Comme `Square` sous `Rectangle`."], corrige: "`Triangle` (et donc, par transitivité, de `Shape`)."},
        {plan: "Propriétés", question: "Coche les phrases vraies.", poids: 2, notions: N9(6),
          rep: {type: "choix", multi: true, bon: ["Un `Square` est un `Shape`", "Un `TriangleRectangle` est un `Shape`"], pieges: [{t: "Un `Shape` est un `Square`"}, {t: "`Triangle` peut hériter de `TriangleRectangle`"}]},
          indices: ["Transitive, non symétrique, sans cycle."], corrige: "L'héritage est **transitif** (les deux premières) ; il n'est **pas symétrique** (un `Shape` n'est pas un `Square`) et n'admet **pas de cycle** : `Triangle` ne peut pas hériter de sa propre fille."},
      ]}),
  ],
};

const ch10 = {
  retirerBriques: ["php-10-classes-objets-b-01"],
  brique: B,
  notions: {
    "10.1": {sert: "Les exos du prof commencent par « Compléter la classe … avec 2 membres privés » : il faut savoir écrire `class`, `private`, `public` et typer les attributs.",
      cartes: [carte("php10-c-01", "Conventions du cours pour une classe ?", "Nom avec une MAJUSCULE, attributs privés typés préfixés par `m_`, statiques par `s_`, méthodes en minuscule.")]},
    "10.2": {sert: "Créer des objets (`new`) et appeler leurs méthodes (`->`) : c'est le programme principal de chaque exo de classe.",
      cartes: [carte("php10-c-02", "Créer un objet et appeler une méthode ?", "`$c = new Car(1, 180, \"Clio\");` puis `$c->accelerate();`")]},
    "10.3": {sert: "Le constructeur avec paramètres initialise les attributs à partir des entrées de l'exo (`new Rectangle($width, $length)`).",
      cartes: [carte("php10-c-03", "Nom du constructeur PHP, et que ne doit-il jamais avoir ?", "`__construct` ; jamais de type de retour (pas de `: void`). Un seul constructeur par classe.")]},
    "10.4": {sert: "Le destructeur libère les ressources (un fichier ouvert) quand l'objet disparaît ; c'est une question classique du QCM.",
      cartes: [carte("php10-c-04", "Le destructeur ?", "`function __destruct()` : sans paramètre, sans valeur de retour ; appelé quand plus rien ne désigne l'objet (ou en fin de script).")]},
    "10.5": {sert: "Getters et setters sont exigés par le principe d'encapsulation : les attributs restent privés et le setter vérifie les valeurs.",
      cartes: [carte("php10-c-05", "Getter et setter selon le cours ?", "Getter : préfixe `get`, **renvoie toujours** une valeur. Setter : préfixe `set`, ne renvoie rien (`void`), vérifie la donnée.")], methode: "php10-104"},
    "10.6": {sert: "Les méthodes travaillent sur l'objet courant avec `$this`, et passent par les accesseurs (version « correcte » de `accelerate`).",
      cartes: [carte("php10-c-06", "`$this` et `self` ?", "`$this` = l'objet courant ; `self` = la classe (pour les membres statiques, `self::$s_n`).")]},
    "10.7": {sert: "L'exo Point / Line du prof : une classe qui contient des objets d'une autre classe et appelle leurs méthodes.",
      cartes: [carte("php10-c-07", "Lire l'abscisse du point `m_a` d'une ligne, depuis une méthode de `Ligne` ?", "`$this->m_a->getX()` (on passe par le getter : `m_x` est privé dans `Point`)")], methode: "php10-102"},
  },
  items: {
    "php10-001": {niveau: 1}, "php10-002": {niveau: 1}, "php10-003": {niveau: 1}, "php10-004": {niveau: 1},
    "php10-005": {niveau: 1}, "php10-006": {niveau: 2}, "php10-007": {niveau: 2}, "php10-008": {niveau: 3},
    "php10-009": {niveau: 1}, "php10-010": {niveau: 2}, "php10-011": {niveau: 1},
    "php10-012": {forme: "question", niveau: 2, enonce: null,
      etapes: [{notions: ["10.3"], question: "Le constructeur est `function __construct(int $c = -1, int $v = 0)`. Quelle valeur reçoit `$v` lors de `new Car([[C]])` ?", rep: T("0"),
        corrige: "Un seul argument est donné : il va dans `$c`. `$v` prend sa **valeur par défaut**, **0**."}]},
    "php10-013": {niveau: 1}, "php10-014": {niveau: 2}, "php10-015": {niveau: 1},
    "php10-016": {forme: "question", niveau: 2, enonce: null, verif: "sortie", calcul: {R: "@question"},
      etapes: [{notions: ["10.5"], question: "Qu'affiche ce code ?\n" + code(`<?php
class Note {
    private int $m_val = [[V0]];
    public function setVal(int $v): void {
        if ($v >= 0 && $v <= 20) { $this->m_val = $v; }
    }
    public function getVal(): int { return $this->m_val; }
}
$n = new Note();
$n->setVal([[V1]]);
$n->setVal([[V2]]);
echo $n->getVal();`), rep: T("[[R]]"), corrige: "Le setter **vérifie** la valeur : [[V1]] est entre 0 et 20, elle est gardée ; [[V2]] est refusée. Il reste **[[R]]**."}]},
    "php10-017": {niveau: 1}, "php10-018": {niveau: 2}, "php10-019": {niveau: 2},
    "php10-020": {forme: "question", niveau: 2, enonce: null, verif: "sortie", calcul: {S: "@question"},
      etapes: [{notions: ["10.6"], question: "Qu'affiche ce code ?\n" + code(`<?php
class Ticket {
    private static int $s_n = 0;
    function __construct() { self::$s_n++; }
    public static function total(): int { return self::$s_n; }
}
for ($i = 0; $i < [[K]]; $i++) { new Ticket(); }
echo Ticket::total();`), rep: T("[[S]]"), corrige: "`$s_n` est **statique** : un seul compteur partagé par tous les tickets. Chaque construction l'augmente : **[[S]]**."}]},
    "php10-021": {niveau: 1},
    "php10-101": EXO({id: "php10-101", notion: "10.5", niveau: 2, origine: "td", source: "Exo type du prof « POO - Simple classe » (et slide 92)", titre: "La classe Rectangle", duree: 10,
      enonce: "Compléter la classe `Rectangle` avec :\n- 2 membres privés représentant `length` et `width` du rectangle\n- Un constructeur avec 2 paramètres\n- Une fonction `print` qui affiche les informations du rectangle\n- Une fonction `perimeter` qui calcule le périmètre du rectangle (cette fonction n'affiche rien)\n\nLe programme principal (fourni) crée le rectangle avec les entrées `width` et `length`, appelle `print`, puis affiche `Perimeter : ` suivi du périmètre.",
      vars: ["width", "length"],
      tests: [t({width: 30, length: 20}, "Rectangle : [30 20]\nPerimeter : 100"), t({width: 5, length: 5}, "Rectangle : [5 5]\nPerimeter : 20"), t({width: 1, length: 7}, "@auto", {cache: true})],
      exemple: `<?php
class Rectangle {
    private int $m_width;
    private int $m_length;

    function __construct(int $width, int $length) {
        $this->m_width = $width;
        $this->m_length = $length;
    }
    public function getWidth(): int { return $this->m_width; }
    public function getLength(): int { return $this->m_length; }

    public function perimeter(): int {
        return 2 * ($this->getWidth() + $this->getLength());
    }
    public function print(): void {
        echo "Rectangle : [" . $this->getWidth() . " " . $this->getLength() . "]\\n";
    }
}

$r = new Rectangle($width, $length);
$r->print();
echo "Perimeter : " . $r->perimeter();`,
      depart: "<?php\n// width et length sont déjà définis\nclass Rectangle {\n    // à compléter\n}\n\n// programme principal (ne pas modifier)\n$r = new Rectangle($width, $length);\n$r->print();\necho \"Perimeter : \" . $r->perimeter();\n",
      exige: [{motif: "private\\s+\\w+\\s+\\$m_width", msg: "width est un membre privé typé (private int $m_width)."}, {motif: "private\\s+\\w+\\s+\\$m_length", msg: "length est un membre privé typé (private int $m_length)."}, {motif: "function\\s+perimeter\\s*\\([^)]*\\)[^{]*\\{[^}]*return", msg: "perimeter calcule et renvoie (return), elle n'affiche rien."}],
      guidage: "Les attributs privés, un constructeur qui les remplit, des getters, puis deux méthodes : `perimeter` **renvoie**, `print` **affiche**.",
      raisonnement: "Encapsulation : `m_width` et `m_length` sont privés, initialisés par le constructeur et lus par des getters. `perimeter` calcule 2 × (largeur + longueur) et le **renvoie** (l'énoncé précise qu'elle n'affiche rien) ; c'est le programme principal qui l'affiche. `print` affiche `Rectangle : [largeur longueur]` et passe à la ligne.",
      etapes: [
        {plan: "Les attributs", question: "Écris la déclaration de l'attribut qui représente la largeur, selon les conventions du cours.", poids: 1, notions: ["10.1"],
          rep: {type: "texte", motif: "^\\s*private\\s+(int|float)\\s+\\$m_width\\s*;?\\s*$", exemple: "private int $m_width;"}, indices: ["Privé, typé, préfixé `m_`."], corrige: "`private int $m_width;`"},
        {plan: "perimeter", question: "Écris l'instruction `return` de `perimeter` (avec les getters).", poids: 1, notions: ["10.6"],
          rep: {type: "texte", motif: "^\\s*return\\s+2\\s*\\*\\s*\\(\\s*\\$this->get(Width|Length)\\(\\)\\s*\\+\\s*\\$this->get(Width|Length)\\(\\)\\s*\\)\\s*;?\\s*$", exemple: "return 2 * ($this->getWidth() + $this->getLength());"},
          indices: ["Périmètre = 2 × (largeur + longueur).", "Passe par `$this->getWidth()`."], corrige: "`return 2 * ($this->getWidth() + $this->getLength());`"},
        {plan: "La classe complète", tests: [0, 1, 2], poids: 3, notions: ["10.3", "10.5", "10.6"],
          indices: ["`print` : `echo \"Rectangle : [\" . $this->getWidth() . \" \" . $this->getLength() . \"]\\n\";`"],
          corrige: "```php\nclass Rectangle {\n    private int $m_width;\n    private int $m_length;\n\n    function __construct(int $width, int $length) {\n        $this->m_width = $width;\n        $this->m_length = $length;\n    }\n    public function getWidth(): int { return $this->m_width; }\n    public function getLength(): int { return $this->m_length; }\n\n    public function perimeter(): int {\n        return 2 * ($this->getWidth() + $this->getLength());\n    }\n    public function print(): void {\n        echo \"Rectangle : [\" . $this->getWidth() . \" \" . $this->getLength() . \"]\\n\";\n    }\n}\n```"},
      ]}),
    "php10-102": EXO({id: "php10-102", notion: "10.7", niveau: 2, origine: "td", source: "Exo type du prof « POO - Classes et composition » (et slide 93)", titre: "Point et Line", duree: 12,
      enonce: "Compléter la classe `Point` avec :\n- 2 membres privés représentant les coordonnées du point `x` et `y`\n- Un constructeur avec 2 paramètres\n- Une fonction `print` qui affiche les coordonnées du point\n\nCompléter la classe `Line` avec :\n- 2 membres privés `p1` et `p2` de type Point\n- Un constructeur avec 2 paramètres\n- Une fonction `print` qui affiche les informations de la ligne\n\nLe programme principal (fourni) crée la ligne à partir des entrées `p1x`, `p1y`, `p2x`, `p2y` et appelle son `print`.",
      vars: ["p1x", "p1y", "p2x", "p2y"],
      tests: [t({p1x: 20, p1y: 30, p2x: 200, p2y: 300}, "Line from (20, 30) to (200, 300)"), t({p1x: 0, p1y: 0, p2x: -5, p2y: 7}, "Line from (0, 0) to (-5, 7)"), t({p1x: 1, p1y: 2, p2x: 3, p2y: 4}, "@auto", {cache: true})],
      exemple: `<?php
class Point {
    private int $m_x;
    private int $m_y;

    function __construct(int $x, int $y) {
        $this->m_x = $x;
        $this->m_y = $y;
    }
    public function getX(): int { return $this->m_x; }
    public function getY(): int { return $this->m_y; }
    public function print(): void {
        echo "(" . $this->getX() . ", " . $this->getY() . ")";
    }
}

class Line {
    private Point $m_p1;
    private Point $m_p2;

    function __construct(Point $p1, Point $p2) {
        $this->m_p1 = $p1;
        $this->m_p2 = $p2;
    }
    public function print(): void {
        echo "Line from ";
        $this->m_p1->print();
        echo " to ";
        $this->m_p2->print();
    }
}

$line = new Line(new Point($p1x, $p1y), new Point($p2x, $p2y));
$line->print();`,
      depart: "<?php\n// p1x, p1y, p2x et p2y sont déjà définis\nclass Point {\n    // à compléter\n}\n\nclass Line {\n    // à compléter\n}\n\n// programme principal (ne pas modifier)\n$line = new Line(new Point($p1x, $p1y), new Point($p2x, $p2y));\n$line->print();\n",
      exige: [{motif: "private\\s+Point\\s+\\$m_p1", msg: "p1 est un membre privé de type Point (private Point $m_p1)."}, {motif: "private\\s+Point\\s+\\$m_p2", msg: "p2 est un membre privé de type Point."}],
      guidage: "D'abord `Point` (testable seul dans ta tête : `(20, 30)`), puis `Line` qui **délègue** l'affichage de chaque point à `Point::print`.",
      raisonnement: "Une ligne est composée de deux points : ses attributs sont deux objets `Point`. Pour afficher la ligne, elle ne lit pas `m_x` (privé dans `Point`) : elle appelle la méthode `print` de chaque point, `$this->m_p1->print()`, entre les morceaux `Line from ` et ` to `.",
      etapes: [
        {plan: "Le print du point", question: "Pour le point (20, 30), qu'affiche `print` exactement ?", poids: 1, notions: ["10.6"], rep: T("(20, 30)"), indices: ["Regarde la sortie attendue de la ligne."], corrige: "`(20, 30)` : parenthèses, virgule **et espace**."},
        {plan: "Appeler une méthode du point", question: "Dans `Line::print`, quelle instruction affiche le premier point ?", poids: 1, notions: ["10.7"],
          rep: {type: "texte", motif: "^\\s*\\$this->m_p1->print\\(\\)\\s*;?\\s*$", exemple: "$this->m_p1->print();"}, indices: ["`$this->m_p1` est un objet `Point`."], corrige: "`$this->m_p1->print();`"},
        {plan: "Les deux classes", tests: [0, 1, 2], poids: 3, notions: ["10.3", "10.7"],
          indices: ["`Line::__construct(Point $p1, Point $p2)` range les deux points.", "`echo \"Line from \"; $this->m_p1->print(); echo \" to \"; $this->m_p2->print();`"],
          corrige: "```php\nclass Point {\n    private int $m_x;\n    private int $m_y;\n\n    function __construct(int $x, int $y) {\n        $this->m_x = $x;\n        $this->m_y = $y;\n    }\n    public function getX(): int { return $this->m_x; }\n    public function getY(): int { return $this->m_y; }\n    public function print(): void {\n        echo \"(\" . $this->getX() . \", \" . $this->getY() . \")\";\n    }\n}\n\nclass Line {\n    private Point $m_p1;\n    private Point $m_p2;\n\n    function __construct(Point $p1, Point $p2) {\n        $this->m_p1 = $p1;\n        $this->m_p2 = $p2;\n    }\n    public function print(): void {\n        echo \"Line from \";\n        $this->m_p1->print();\n        echo \" to \";\n        $this->m_p2->print();\n    }\n}\n```"},
      ]}),
    "php10-103": EXO({id: "php10-103", notion: "10.6", niveau: 2, origine: "cours", source: "Slides, méthode accelerate (slides 84 à 86)", titre: "La voiture qui accélère", duree: 10,
      enonce: "Le but : écrire une méthode qui passe par les accesseurs (version « correcte » du cours).\n\nÉcris la classe `Car` : attributs privés `m_speed` (0 au départ) et `m_maxspeed` (donné au constructeur), getters `getSpeed()` et `getMaxspeed()`, setter `setSpeed(int $s): void`, et une méthode `accelerate(): void` qui ajoute 10 à la vitesse si elle ne dépasse pas la vitesse max, et affiche `Current speed = …`, sinon affiche `Max speed (…) reached ! Cannot accelerate...`. Chaque message se termine par un retour à la ligne.\n\nLe programme principal (fourni) crée une voiture de vitesse max `maxSpeed` et appelle `accelerate` `times` fois.",
      vars: ["maxSpeed", "times"],
      tests: [t({maxSpeed: 25, times: 3}, "Current speed = 10\nCurrent speed = 20\nMax speed (25) reached ! Cannot accelerate..."), t({maxSpeed: 30, times: 3}, "Current speed = 10\nCurrent speed = 20\nCurrent speed = 30"),
              t({maxSpeed: 5, times: 1}, "Max speed (5) reached ! Cannot accelerate..."), t({maxSpeed: 40, times: 6}, "@auto", {cache: true})],
      exemple: `<?php
class Car {
    private int $m_speed = 0;
    private int $m_maxspeed;

    function __construct(int $maxspeed) {
        $this->m_maxspeed = $maxspeed;
    }
    public function getSpeed(): int { return $this->m_speed; }
    public function getMaxspeed(): int { return $this->m_maxspeed; }
    public function setSpeed(int $s): void {
        if ($s >= 0 && $s <= $this->m_maxspeed) {
            $this->m_speed = $s;
        }
    }
    public function accelerate(): void {
        if ($this->getSpeed() + 10 <= $this->getMaxspeed()) {
            $this->setSpeed($this->getSpeed() + 10);
            echo "Current speed = " . $this->getSpeed() . "\\n";
        } else {
            echo "Max speed (" . $this->getMaxspeed() . ") reached ! Cannot accelerate...\\n";
        }
    }
}

$car = new Car($maxSpeed);
for ($i = 0; $i < $times; $i++) {
    $car->accelerate();
}`,
      depart: "<?php\n// maxSpeed et times sont déjà définis\nclass Car {\n    // à compléter\n}\n\n// programme principal (ne pas modifier)\n$car = new Car($maxSpeed);\nfor ($i = 0; $i < $times; $i++) {\n    $car->accelerate();\n}\n",
      exige: [{motif: "\\$this->setSpeed\\s*\\(", msg: "Version « correcte » du cours : accelerate passe par setSpeed (et les getters)."}],
      guidage: "La méthode du cours, mot pour mot, avec `\"\\n\"` à la place de `<br />`.",
      raisonnement: "Le cours appelle « incorrecte » une méthode qui touche directement `$this->m_speed` : on passe par les accesseurs, pour profiter des vérifications du setter. Si la vitesse + 10 reste sous le maximum, on l'augmente avec `setSpeed` et on affiche la nouvelle vitesse ; sinon, on affiche le message de vitesse max sans rien changer.",
      etapes: [
        {plan: "La condition", question: "Écris la condition du `if` d'`accelerate`, avec les getters.", poids: 1, notions: ["10.6"],
          rep: {type: "texte", motif: "^\\s*\\(?\\s*\\$this->getSpeed\\(\\)\\s*\\+\\s*10\\s*<=\\s*\\$this->getMaxspeed\\(\\)\\s*\\)?\\s*$", exemple: "$this->getSpeed() + 10 <= $this->getMaxspeed()"},
          indices: ["Comme dans le cours (slide « Méthodes 3/4 »)."], corrige: "`$this->getSpeed() + 10 <= $this->getMaxspeed()`"},
        {plan: "La classe", tests: [0, 1, 2, 3], poids: 3, notions: ["10.5", "10.6"],
          indices: ["`$this->setSpeed($this->getSpeed() + 10);`", "Messages terminés par `\"\\n\"`."],
          corrige: "```php\npublic function accelerate(): void {\n    if ($this->getSpeed() + 10 <= $this->getMaxspeed()) {\n        $this->setSpeed($this->getSpeed() + 10);\n        echo \"Current speed = \" . $this->getSpeed() . \"\\n\";\n    } else {\n        echo \"Max speed (\" . $this->getMaxspeed() . \") reached ! Cannot accelerate...\\n\";\n    }\n}\n```"},
      ]}),
  },
  ajouter: [
    Q("php10-q-01", "10.1", 2, "D'après les règles du cours, que manque-t-il à cette classe ?\n" + code(`<?php
class Car {
    private $m_color;
}`), C("Le type de l'attribut : `private int $m_color;`", "Le `;` après l'accolade fermante", "Le mot `public` devant `class`", "Un `$` devant `Car`"),
      "Le cours insiste : « ne pas oublier le type de la variable membre ».\n- Le `;` après la classe est **facultatif**.\n- On n'écrit pas de visibilité devant `class`.\n- `$` est réservé aux variables."),
    Q("php10-q-02", "10.1", 1, "Le `;` après l'accolade fermante d'une classe est…",
      C("Facultatif", "Obligatoire", "Interdit", "Obligatoire seulement si la classe a un constructeur"),
      "Le cours le précise : `};` ou `}` sont tous les deux acceptés."),
    LIT("php10-q-03", "10.2", 2, `<?php
class Point {
    private int $m_x = 0;
    public function setX(int $x): void { $this->m_x = $x; }
    public function getX(): int { return $this->m_x; }
}
$p = new Point();
$q = new Point();
$p->setX(5);
echo $p->getX() . $q->getX();`, "`$p` et `$q` sont deux objets distincts, chacun avec son propre `m_x` : seul `$p` passe à 5.\n- *55* : `$q` n'est pas modifié.\n- *05* : l'ordre d'affichage est `$p` puis `$q`.",
      ["`55`", "`05`", "`5`"]),
    Q("php10-q-04", "10.2", 1, err(`<?php
$c = new Car();
$c.accelerate();`), C("On appelle une méthode avec `->` : `$c->accelerate();`", "Il faut `$this->accelerate();`", "`new` est en trop", "Il faut `Car::accelerate();`"),
      "En PHP, la flèche `->` relie un objet à sa méthode ; le point `.` est la concaténation.\n- `$this` n'existe que dans la classe.\n- `new` est indispensable pour créer l'objet.\n- `::` sert aux membres statiques."),
    LIT("php10-q-05", "10.3", 2, `<?php
class Car {
    private string $m_model;
    function __construct(string $model = "inconnu") {
        $this->m_model = $model;
    }
    public function getModel(): string { return $this->m_model; }
}
$a = new Car("Clio");
$b = new Car();
echo $a->getModel() . " " . $b->getModel();`, "Le constructeur a une valeur par défaut : sans argument, `$model` vaut `inconnu`.\n- *Erreur* : la valeur par défaut rend le paramètre facultatif.",
      ["`Clio Clio`", "`Clio `", "Une erreur : il manque un argument"]),
    Q("php10-q-06", "10.3", 1, "Combien de constructeurs une classe PHP peut-elle avoir, selon le cours ?",
      C("Un seul (`__construct`), avec ou sans paramètres", "Autant qu'on veut, avec des paramètres différents", "Deux : un par défaut et un avec paramètres", "Aucun : PHP crée les objets tout seul"),
      "« Au choix, 1 seul constructeur en PHP » : par défaut **ou** avec paramètres (des valeurs par défaut permettent les deux usages).\n- Pas de surcharge de constructeur en PHP (contrairement au C++).\n- Sans constructeur écrit, PHP en fournit un vide, mais on ne peut pas en écrire deux."),
    Q("php10-q-07", "10.4", 1, "Quel est le nom du destructeur en PHP ?",
      C("`__destruct`", "`__delete`", "`~Car` (le nom de la classe avec un tilde)", "`destroy`"),
      "`function __destruct()`.\n- `~Car` : c'est la syntaxe du C++.\n- `__delete` et `destroy` n'existent pas."),
    Q("php10-q-08", "10.4", 1, "À quoi sert surtout le destructeur, d'après le cours ?",
      C("Libérer les ressources (fichiers ouverts…) avant la destruction de l'objet", "Créer l'objet", "Afficher les attributs", "Remettre les attributs à zéro pour réutiliser l'objet"),
      "« Très utile pour libérer les ressources » : fermer un fichier, une connexion…\n- Créer : c'est le constructeur.\n- L'objet ne sera plus réutilisé : il disparaît."),
    LIT("php10-q-09", "10.4", 3, `<?php
class A {
    function __destruct() { echo "D"; }
}
function f() {
    $a = new A();
    echo "f";
}
f();
echo "x";`, "`$a` est **locale** à `f` : à la fin de l'appel, plus rien ne désigne l'objet, il est détruit tout de suite (`D`), avant le `x`.\n- *fxD* : ce serait le cas si l'objet vivait jusqu'à la fin du script.",
      ["`fxD`", "`Dfx`", "`fx`"]),
    Q("php10-q-10", "10.4", 1, "Combien de paramètres prend un destructeur ?",
      C("Aucun", "Un : l'objet à détruire", "Autant que le constructeur", "Au moins un"),
      "Le cours : « un seul type de destructeur, ne prend aucun paramètre, ne retourne aucune valeur »."),
    Q("php10-q-11", "10.5", 2, "Une classe `Note` (sur 20) a un setter `setNote(int $n)`. Que doit-il faire ?",
      C("Vérifier que `$n` est entre 0 et 20 avant de modifier l'attribut", "Renvoyer la note", "Afficher la note", "Modifier l'attribut sans rien vérifier"),
      "Un setter « permet de faire des tests sur les données » : c'est lui qui garantit qu'une note reste valide.\n- Renvoyer : c'est le getter.\n- Afficher : ce n'est pas son rôle.\n- Sans vérification, l'encapsulation ne sert à rien."),
    Q("php10-q-12", "10.5", 2, err(`<?php
public function getColor(): int {
    echo $this->m_color;
}`), C("Un getter doit **renvoyer** la valeur (`return`), pas l'afficher", "Il faut `: void` à la place de `: int`", "`$this` est interdit dans un getter", "Le nom doit commencer par `set`"),
      "« Un getter retourne TOUJOURS une valeur » : `return $this->m_color;`. Ici rien n'est renvoyé alors que le type annoncé est `int` (erreur).\n- `void` : pour un setter.\n- `$this` est justement nécessaire.\n- `get` est le bon préfixe."),
    LIT("php10-q-13", "10.5", 2, `<?php
class Note {
    private int $m_v = 10;
    public function setV(int $v): void { if ($v >= 0 && $v <= 20) { $this->m_v = $v; } }
    public function getV(): int { return $this->m_v; }
}
$n = new Note();
$n->setV(25);
$n->setV(14);
$n->setV(-2);
echo $n->getV();`, "25 et -2 sont refusés par le setter ; seul 14 est gardé.\n- *-2* : le dernier appel n'est pas accepté.\n- *10* : 14 a bien été accepté.",
      ["`-2`", "`10`", "`25`"]),
    Q("php10-q-14", "10.6", 1, "Selon les bonnes pratiques du cours, par quoi commence le nom d'une méthode ?",
      C("Une minuscule", "Une majuscule", "`m_`", "`s_`"),
      "Méthodes en **minuscule** (`accelerate`), classes en MAJUSCULE, attributs `m_`, statiques `s_`."),
    LIT("php10-q-15", "10.6", 2, `<?php
class Car {
    private int $m_speed = 0;
    private int $m_maxspeed = 25;
    public function getSpeed(): int { return $this->m_speed; }
    public function accelerate(): void {
        if ($this->m_speed + 10 <= $this->m_maxspeed) { $this->m_speed += 10; }
    }
}
$c = new Car();
for ($i = 0; $i < 4; $i++) { $c->accelerate(); }
echo $c->getSpeed();`, "0 → 10 → 20 ; à 20, 20 + 10 = 30 dépasse 25 : les appels suivants ne changent rien.\n- *40* : la condition bloque.\n- *25* : on ajoute par pas de 10, jamais 5.",
      ["`40`", "`25`", "`30`"]),
    Q("php10-q-16", "10.6", 2, "`$this` et `self` : lequel désigne l'objet courant ?",
      C("`$this` ; `self` désigne la classe, pour les membres statiques", "`self` ; `$this` désigne la classe", "Les deux sont identiques en PHP", "Aucun des deux"),
      "Le cours : « this différent de self en PHP (self c'est pour les variables statiques) » : `$this->m_x` mais `self::$s_n`."),
    LIT("php10-q-17", "10.7", 2, `<?php
class Point {
    private int $m_x;
    function __construct(int $x) { $this->m_x = $x; }
    public function getX(): int { return $this->m_x; }
}
class Ligne {
    private Point $m_a;
    private Point $m_b;
    function __construct(Point $a, Point $b) { $this->m_a = $a; $this->m_b = $b; }
    public function largeur(): int { return $this->m_b->getX() - $this->m_a->getX(); }
}
$l = new Ligne(new Point(2), new Point(7));
echo $l->largeur();`, "`m_b` est le point d'abscisse 7, `m_a` celui d'abscisse 2 : 7 − 2 = 5. On passe par `getX()` car `m_x` est privé dans `Point`.",
      ["`-5`", "`9`", "`27`"]),
    Q("php10-q-18", "10.7", 2, "Dans une méthode de `Ligne`, quelle est l'erreur ?\n" + code(`public function afficher(): void {
    echo $this->m_a->m_x;
}`), C("`m_x` est privé dans `Point` : il faut `$this->m_a->getX()`", "Il faut `$m_a->m_x` sans `$this`", "On ne peut pas enchaîner deux `->`", "`echo` est interdit dans une méthode"),
      "Depuis `Ligne`, on n'a pas accès aux attributs privés de `Point` (*Cannot access private property*) : on passe par son getter.\n- Sans `$this`, `$m_a` n'existe pas dans la méthode.\n- Enchaîner `->` est permis.\n- Une méthode peut afficher."),
    Q("php10-q-19", "10.7", 2, "Combien d'objets crée l'instruction `$l = new Line(new Point(1, 2), new Point(3, 4));` ?",
      C("3", "2", "1", "4"),
      "Deux `Point` (un par `new Point`) et une `Line` : **3** objets. Chaque `new` crée un objet."),
    Q("php10-q-20", "10.7", 2, "Une classe `Panier` contient plusieurs `Produit`. Quel attribut, et comment ajouter un produit `$p` ?",
      C("`private array $m_produits = [];` et `$this->m_produits[] = $p;`", "`private Produit $m_produits;` et `$this->m_produits = $p;`", "`private array $m_produits;` et `$m_produits[] = $p;`", "`public $produits;` et `$produits[] = $p;`"),
      "Plusieurs produits → un **tableau** d'objets, ajout avec `[] =` sur `$this->…`.\n- Un seul `Produit` écraserait le précédent.\n- Sans `$this->`, on crée une variable locale.\n- Attribut public : contraire à l'encapsulation."),
    LIT("php10-q-21", "10.7", 1, `<?php
class Panier {
    private array $m_prix = [];
    public function ajouter(float $p): void { $this->m_prix[] = $p; }
    public function total(): float { return array_sum($this->m_prix); }
}
$p = new Panier();
$p->ajouter(2.5);
$p->ajouter(4);
echo $p->total();`, "Les deux prix sont ajoutés au tableau, puis `array_sum` les additionne : 2.5 + 4 = 6.5.",
      ["`4`", "`2.5`", "`2.54`"]),
    EXO({id: "php10-104", notion: "10.5", niveau: 1, titre: "Le compte et ses accesseurs", duree: 6,
      enonce: "Écris la classe `Compte` (slide 43) : un attribut privé `m_solde` (0 au départ), `getSolde(): int`, `crediter(int $somme): void` et `debiter(int $somme): void`. Un débit plus grand que le solde est **refusé** (le solde ne change pas).\n\nLe programme principal (fourni) crédite `deposit`, débite `withdrawal` et affiche `Solde : …`.",
      vars: ["deposit", "withdrawal"],
      tests: [t({deposit: 100, withdrawal: 30}, "Solde : 70"), t({deposit: 20, withdrawal: 50}, "Solde : 20", {nom: "débit refusé"}), t({deposit: 0, withdrawal: 0}, "Solde : 0"), t({deposit: 45, withdrawal: 45}, "@auto", {cache: true})],
      exemple: `<?php
class Compte {
    private int $m_solde = 0;

    public function getSolde(): int {
        return $this->m_solde;
    }
    public function crediter(int $somme): void {
        $this->m_solde += $somme;
    }
    public function debiter(int $somme): void {
        if ($somme <= $this->m_solde) {
            $this->m_solde -= $somme;
        }
    }
}

$c = new Compte();
$c->crediter($deposit);
$c->debiter($withdrawal);
echo "Solde : " . $c->getSolde();`,
      depart: "<?php\n// deposit et withdrawal sont déjà définis\nclass Compte {\n    // à compléter\n}\n\n// programme principal (ne pas modifier)\n$c = new Compte();\n$c->crediter($deposit);\n$c->debiter($withdrawal);\necho \"Solde : \" . $c->getSolde();\n",
      exige: [{motif: "private\\s+int\\s+\\$m_solde", msg: "Le solde est privé : private int $m_solde"}],
      guidage: "Un attribut privé, un getter, deux méthodes qui le modifient ; `debiter` vérifie avant.",
      raisonnement: "Le solde n'est jamais lu ni modifié de l'extérieur : on passe par `getSolde`, `crediter` et `debiter`. C'est `debiter` qui protège la donnée en refusant un débit supérieur au solde.",
      etapes: [
        {plan: "Le refus", question: "Écris la condition qui autorise un débit de `$somme`.", poids: 1, notions: ["10.5"],
          rep: {type: "texte", motif: "^\\s*\\(?\\s*(\\$somme\\s*<=\\s*\\$this->m_solde|\\$this->m_solde\\s*>=\\s*\\$somme|\\$somme\\s*<=\\s*\\$this->getSolde\\(\\)|\\$this->getSolde\\(\\)\\s*>=\\s*\\$somme)\\s*\\)?\\s*$", exemple: "$somme <= $this->m_solde"},
          indices: ["On peut débiter tant que la somme ne dépasse pas le solde."], corrige: "`$somme <= $this->m_solde`"},
        {plan: "La classe", tests: [0, 1, 2], poids: 3, notions: ["10.1", "10.5"], indices: ["`$this->m_solde += $somme;`"],
          corrige: "```php\nclass Compte {\n    private int $m_solde = 0;\n\n    public function getSolde(): int {\n        return $this->m_solde;\n    }\n    public function crediter(int $somme): void {\n        $this->m_solde += $somme;\n    }\n    public function debiter(int $somme): void {\n        if ($somme <= $this->m_solde) {\n            $this->m_solde -= $somme;\n        }\n    }\n}\n```"},
      ]}),
    EXO({id: "php10-105", notion: "10.6", niveau: 2, titre: "Tickets numérotés", duree: 7,
      enonce: "Écris la classe `Ticket` : un compteur **statique** privé `s_compteur` (0 au départ, partagé par tous les tickets) et un numéro privé `m_numero`. Le constructeur augmente le compteur et donne au ticket son numéro. Ajoute `getNumero(): int` et une méthode statique `total(): int`.\n\nLe programme principal (fourni) crée `n` tickets, affiche `Ticket 1`, `Ticket 2`… puis `Total : n`.",
      vars: ["n"],
      tests: [t({n: 3}, "Ticket 1\nTicket 2\nTicket 3\nTotal : 3"), t({n: 0}, "Total : 0"), t({n: 1}, "Ticket 1\nTotal : 1"), t({n: 5}, "@auto", {cache: true})],
      exemple: `<?php
class Ticket {
    private static int $s_compteur = 0;
    private int $m_numero;

    function __construct() {
        self::$s_compteur++;
        $this->m_numero = self::$s_compteur;
    }
    public function getNumero(): int {
        return $this->m_numero;
    }
    public static function total(): int {
        return self::$s_compteur;
    }
}

for ($i = 0; $i < $n; $i++) {
    $t = new Ticket();
    echo "Ticket " . $t->getNumero() . "\\n";
}
echo "Total : " . Ticket::total();`,
      depart: "<?php\n// n est déjà défini\nclass Ticket {\n    // à compléter\n}\n\n// programme principal (ne pas modifier)\nfor ($i = 0; $i < $n; $i++) {\n    $t = new Ticket();\n    echo \"Ticket \" . $t->getNumero() . \"\\n\";\n}\necho \"Total : \" . Ticket::total();\n",
      exige: [{motif: "static\\s+int\\s+\\$s_compteur", msg: "Le compteur est statique : private static int $s_compteur = 0;"}, {motif: "self::\\$s_compteur", msg: "On accède au membre statique avec self::$s_compteur."}],
      guidage: "Statique = un seul compteur pour toute la classe, accédé par `self::` ; le numéro, lui, est propre à chaque ticket (`$this->`).",
      raisonnement: "`s_compteur` est **statique** : il appartient à la classe, pas à un objet, et compte donc tous les tickets créés. Le constructeur l'augmente (`self::$s_compteur++`) puis copie sa valeur dans le numéro **de ce ticket** (`$this->m_numero`). `total()` est statique : on l'appelle sur la classe (`Ticket::total()`).",
      etapes: [
        {plan: "self ou $this ?", question: "Pour lire le compteur statique dans la classe, on écrit… ?", poids: 1, notions: ["10.6"],
          rep: C("`self::$s_compteur`", "`$this->s_compteur`", "`$this->$s_compteur`", "`Ticket->s_compteur`"), indices: ["Le cours : `self` pour les variables statiques."], corrige: "`self::$s_compteur` (avec le `$`)."},
        {plan: "La classe", tests: [0, 1, 2], poids: 3, notions: ["10.3", "10.6"],
          indices: ["Constructeur : `self::$s_compteur++; $this->m_numero = self::$s_compteur;`", "`public static function total(): int { return self::$s_compteur; }`"],
          corrige: "```php\nclass Ticket {\n    private static int $s_compteur = 0;\n    private int $m_numero;\n\n    function __construct() {\n        self::$s_compteur++;\n        $this->m_numero = self::$s_compteur;\n    }\n    public function getNumero(): int {\n        return $this->m_numero;\n    }\n    public static function total(): int {\n        return self::$s_compteur;\n    }\n}\n```"},
      ]}),
    EXO({id: "php10-106", notion: "10.7", niveau: 2, titre: "Le panier", duree: 10,
      enonce: "Écris deux classes :\n- `Produit` : nom et prix privés, constructeur à 2 paramètres, getters ;\n- `Panier` : un tableau privé de `Produit`, `ajouter(Produit $p): void`, `total(): float` et `afficher(): void` qui écrit une ligne `nom : prix €` par produit puis `Total : … €`.\n\nLe programme principal (fourni) remplit le panier avec l'entrée `items` (liste de `['nom' => …, 'prix' => …]`) et l'affiche ; si `items` est vide, il affiche `EMPTY`.",
      vars: ["items"],
      tests: [t({items: [{nom: "pain", prix: 1.2}, {nom: "lait", prix: 0.9}]}, "pain : 1.2 €\nlait : 0.9 €\nTotal : 2.1 €"), t({items: []}, "EMPTY"), t({items: [{nom: "café", prix: 4}]}, "café : 4 €\nTotal : 4 €"),
              t({items: [{nom: "a", prix: 2.5}, {nom: "b", prix: 2.5}, {nom: "c", prix: 5}]}, "@auto", {cache: true})],
      exemple: `<?php
class Produit {
    private string $m_nom;
    private float $m_prix;

    function __construct(string $nom, float $prix) {
        $this->m_nom = $nom;
        $this->m_prix = $prix;
    }
    public function getNom(): string { return $this->m_nom; }
    public function getPrix(): float { return $this->m_prix; }
}

class Panier {
    private array $m_produits = [];

    public function ajouter(Produit $p): void {
        $this->m_produits[] = $p;
    }
    public function total(): float {
        $t = 0;
        foreach ($this->m_produits as $p) {
            $t += $p->getPrix();
        }
        return $t;
    }
    public function afficher(): void {
        foreach ($this->m_produits as $p) {
            echo $p->getNom() . " : " . $p->getPrix() . " €\\n";
        }
        echo "Total : " . $this->total() . " €";
    }
}

if (count($items) == 0) {
    echo "EMPTY";
} else {
    $panier = new Panier();
    foreach ($items as $it) {
        $panier->ajouter(new Produit($it['nom'], $it['prix']));
    }
    $panier->afficher();
}`,
      depart: "<?php\n// items est déjà défini\nclass Produit {\n    // à compléter\n}\n\nclass Panier {\n    // à compléter\n}\n\n// programme principal (ne pas modifier)\nif (count($items) == 0) {\n    echo \"EMPTY\";\n} else {\n    $panier = new Panier();\n    foreach ($items as $it) {\n        $panier->ajouter(new Produit($it['nom'], $it['prix']));\n    }\n    $panier->afficher();\n}\n",
      exige: [{motif: "private\\s+array\\s+\\$m_produits", msg: "Le panier garde un tableau privé de produits : private array $m_produits"}],
      guidage: "`Produit` d'abord (simple), puis `Panier` qui parcourt son tableau de produits avec `foreach` et appelle leurs getters.",
      raisonnement: "Le panier contient **plusieurs** produits : un tableau d'objets `Produit`, rempli par `ajouter`. Pour le total et l'affichage, il parcourt ce tableau ; chaque `$p` est un objet dont on lit le nom et le prix **par ses getters** (attributs privés). `afficher` réutilise `total()` au lieu de refaire le calcul.",
      etapes: [
        {plan: "Lire un produit", question: "Dans `Panier::total`, `$p` est un `Produit`. Comment lire son prix ?", poids: 1, notions: ["10.7"],
          rep: {type: "texte", motif: "^\\s*\\$p->getPrix\\(\\)\\s*;?\\s*$", exemple: "$p->getPrix()"}, indices: ["Le prix est privé dans `Produit`."], corrige: "`$p->getPrix()`"},
        {plan: "Les deux classes", tests: [0, 1, 2], poids: 3, notions: ["10.3", "10.7"],
          indices: ["`total` : une somme dans un `foreach ($this->m_produits as $p)`.", "`afficher` : une ligne par produit, puis `\"Total : \" . $this->total() . \" €\"`."],
          corrige: "```php\nclass Panier {\n    private array $m_produits = [];\n\n    public function ajouter(Produit $p): void {\n        $this->m_produits[] = $p;\n    }\n    public function total(): float {\n        $t = 0;\n        foreach ($this->m_produits as $p) {\n            $t += $p->getPrix();\n        }\n        return $t;\n    }\n    public function afficher(): void {\n        foreach ($this->m_produits as $p) {\n            echo $p->getNom() . \" : \" . $p->getPrix() . \" €\\n\";\n        }\n        echo \"Total : \" . $this->total() . \" €\";\n    }\n}\n```"},
      ]}),
  ],
};

export default {module: "php", chapitres: {"php-9-poo-concepts": ch9, "php-10-classes-objets": ch10}};

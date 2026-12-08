/* Chapitre 9 : POO, concepts, diagramme de classes et vocabulaire (Partie 2, slides 36 à 55). */
import {BLOC, but, qcm, multi, saisie, trous, etape, ex, re, nb, exo} from "./php-outils.mjs";

const UML = vals => ({modele: "uml", vals});
const COMPTE_CLIENT = {classes: [
    {id: "compte", nom: "Compte", x: 20, y: 20, w: 230, attrs: ["- solde : int"], meths: ["+ Compte()", "+ getSolde() : int", "+ crediter(int somme) : void", "+ debiter(int somme) : void"]},
    {id: "client", nom: "Client", x: 420, y: 20, w: 210, attrs: ["- name : string"], meths: ["+ Client()", "+ getName() : string", "+ setName(string val) : void"]}],
  liens: [{de: "client", a: "compte", type: "assoc", cards: ["1", "1..*"], label: "possède"}]};
const VOITURE = {classes: [
    {id: "voiture", nom: "Voiture", x: 20, y: 90, w: 150, attrs: ["- roues[]", "- moteur", "- chassis"]},
    {id: "roue", nom: "Roue", x: 380, y: 10, w: 120},
    {id: "moteur", nom: "Moteur", x: 380, y: 110, w: 120},
    {id: "chassis", nom: "Châssis", x: 380, y: 210, w: 120}],
  liens: [{de: "voiture", a: "roue", type: "agrege", cards: ["1", "4"]}, {de: "voiture", a: "moteur", type: "agrege", cards: ["1", "1"]}, {de: "voiture", a: "chassis", type: "agrege", cards: ["1", "1"]}]};
const COMPO = {classes: [
    {id: "compte", nom: "Compte", x: 20, y: 20, w: 230, attrs: ["- solde : int"], meths: ["+ crediter(int somme) : void"]},
    {id: "enr", nom: "Enregistrement", x: 20, y: 200, w: 260, meths: ["+ action(string description) : void"]}],
  liens: [{de: "compte", a: "enr", type: "compose", cards: ["1", "0..*"]}],
  notes: [{x: 320, y: 120, texte: "un enregistrement n'existe pas\nsans son compte : composition"}]};
const SHAPES = {classes: [
    {id: "shape", nom: "Shape", x: 230, y: 10, w: 120},
    {id: "point", nom: "Point", x: 10, y: 130, w: 110}, {id: "rect", nom: "Rectangle", x: 230, y: 130, w: 120}, {id: "circle", nom: "Circle", x: 450, y: 130, w: 110},
    {id: "square", nom: "Square", x: 230, y: 250, w: 120}],
  liens: [{de: "point", a: "shape", type: "herite"}, {de: "rect", a: "shape", type: "herite"}, {de: "circle", a: "shape", type: "herite"}, {de: "square", a: "rect", type: "herite"}]};
const PERSON = {classes: [
    {id: "person", nom: "Person", x: 150, y: 10, w: 220, attrs: ["# m_name : string", "- m_age : int"], meths: ["+ display() : void"]},
    {id: "student", nom: "Student", x: 10, y: 190, w: 210, attrs: ["- m_promotion : int", "- m_grades : array"], meths: ["+ addGrade(float g) : bool"]},
    {id: "employee", nom: "Employee", x: 300, y: 190, w: 210, attrs: ["- m_salary : int", "- m_skills : array"], meths: ["+ addSkill(string s) : void"]}],
  liens: [{de: "student", a: "person", type: "herite"}, {de: "employee", a: "person", type: "herite"}]};
const MARIO = {classes: [
    {id: "monde", nom: "Monde", x: 10, y: 10, w: 170, attrs: ["- numero : int", "- numero_max : int"], meths: ["+ changer() : void"]},
    {id: "niveau", nom: "Niveau", x: 280, y: 10, w: 190, attrs: ["- numero : int", "- temps_max : int"], meths: ["+ charger() : void", "+ scroller() : void"]},
    {id: "perso", nom: "Personnage", x: 200, y: 220, w: 180, attrs: ["- nom : string", "- taille : int"], meths: ["+ marcher()", "+ courir()", "+ sauter()"]},
    {id: "ennemi", nom: "Ennemi", x: 440, y: 220, w: 170, attrs: ["- couleur", "- taille"], meths: ["+ seDeplacer()"]}],
  liens: [{de: "monde", a: "niveau", type: "compose", cards: ["1", "4"]}, {de: "niveau", a: "perso", type: "agrege", cards: ["1", "1"]}, {de: "niveau", a: "ennemi", type: "agrege", cards: ["1", "0..*"]}]};

export const chapitre = {
  id: "php-9-poo-concepts", module: "php", titre: "POO : concepts et diagramme de classes", ordre: 9,
  sources: ["Partie 2 - Découverte du PHP orienté objet (slides 36 à 55)"],
  tldr: [
    "**Classe** = un nouveau type (le plan) ; **objet** = une **instance** de la classe (une voiture précise). Un objet a des **attributs** (données) et des **méthodes** (fonctions).",
    "**Constructeur** : crée l'objet et initialise ses attributs · **destructeur** : le détruit · **accesseurs** : getter (lire) et setter (modifier) · **encapsulation** : attributs privés, accès par une interface publique.",
    "Diagramme de classes : 3 compartiments (nom, attributs, méthodes). Visibilité : `+` public, `-` private, `#` protected.",
    "Cardinalités : 1 – 1, 1 – n (`1..*`), n – n. **Composition** (losange plein, lien fort : la partie meurt avec le tout) · **agrégation** (losange vide, lien faible). Notions subjectives : dépendent du projet.",
    "**Héritage** (triangle vide vers la mère) : relation « est un », transitive, non réflexive, non symétrique, sans cycle.",
    "Modéliser : noms → classes, verbes → méthodes, adjectifs / caractéristiques → attributs. Attention aux informations cachées.",
  ],
  notions: [
    {id: "9.1", titre: "Classe, objet, instance",
      corps: `La **programmation orientée objet** (POO) organise un programme autour d'**objets** qui ressemblent aux choses du problème : une voiture, un compte bancaire, un personnage de jeu…

| Mot | Sens | Exemple |
|---|---|---|
| **Classe** | un **nouveau type** : le plan, le moule | la classe \`Voiture\` |
| **Objet** | une chose concrète construite à partir de la classe | « la Mercedes de Léa » |
| **Instance** | synonyme d'objet : « un objet est une **instance** d'une classe » | \`$mercedes\` est une instance de \`Voiture\` |

Une seule classe permet de créer **autant d'objets qu'on veut**, chacun avec ses propres valeurs : deux voitures de la classe \`Voiture\` peuvent avoir des couleurs différentes.

### Pourquoi ?
- regrouper au même endroit les **données** et les **actions** qui vont ensemble ;
- protéger les données (on verra l'**encapsulation**) ;
- réutiliser et étendre du code (l'**héritage**, 9.6).

> **Depuis le C** : une classe ressemble à une \`struct\` qui contiendrait **aussi** les fonctions qui la manipulent.`,
      rec: "Un type (int, string…) dit ce qu'une valeur peut contenir (chapitre 2.1). Une classe est un type que l'on invente soi-même.",
      alt: "La classe, c'est le plan d'architecte d'une maison ; les objets sont les maisons construites d'après ce plan. Même plan, mais chaque maison a sa propre couleur de volets et ses propres habitants.",
      pre: [],
      ecrans: [
        {titre: "Penser en objets", texte: "Dans un jeu, on manipule un personnage, des ennemis, des niveaux. La POO crée un « type » pour chacun : c'est plus proche de la façon dont on décrit le problème."},
        {titre: "La classe", texte: "La classe `Voiture` décrit ce qu'est **toute** voiture : une couleur, une vitesse, et ce qu'elle sait faire (accélérer, freiner)."},
        {titre: "Les objets", texte: "`$mercedes` et `$clio` sont deux **objets** (deux **instances**) de la classe `Voiture`, chacun avec sa couleur et sa vitesse."},
        {titre: "Le vocabulaire", texte: "« un objet est une instance d'une classe » : retiens cette phrase, elle tombe souvent en QCM."},
      ],
      check: {enonce: "Dans la phrase « `$clio` est une voiture », que représente `$clio` ?", choix: ["un objet, instance de la classe Voiture", "la classe Voiture", "un attribut de Voiture", "une méthode de Voiture"], verif: {attendu: [0]},
        explication: "`$clio` est une chose concrète construite d'après le plan `Voiture` : un objet.\n- La classe est le plan lui-même.\n- Attribut et méthode sont des éléments **à l'intérieur** d'une classe."}},

    {id: "9.2", titre: "Attributs, méthodes et encapsulation",
      corps: `Une classe réunit :
- des **attributs** : les **données internes** de l'objet (couleur, vitesse, solde…) ;
- des **méthodes** : les **fonctions** (ou procédures) qui agissent sur l'objet (accélérer, créditer…).

### Méthodes particulières
| Méthode | Rôle |
|---|---|
| **Constructeur** | **crée** l'objet et **initialise** ses attributs |
| **Destructeur** | **détruit** l'objet (et libère ses ressources : un fichier ouvert…) |
| **Accesseur en lecture** (*getter*) | lit un attribut : \`getSolde()\` |
| **Accesseur en écriture** (*setter*) | modifie un attribut, en **vérifiant** la valeur : \`setCouleur(...)\` |

### L'encapsulation
Les attributs sont **privés** : seul le code de la classe y touche. L'extérieur passe par des méthodes **publiques** (l'**interface**). Trois bénéfices :
1. **protection des données** : impossible de mettre un solde à -1 000 000 si le setter refuse ;
2. **interface standardisée** : on sait comment utiliser l'objet sans connaître son fonctionnement interne ;
3. **modularité** : on peut changer l'intérieur de la classe sans casser le code qui l'utilise.

> **Depuis le C** : l'interface d'une classe joue le rôle d'un fichier d'en-tête \`.h\` : ce qu'on a le droit d'utiliser, sans montrer l'implémentation.`,
      rec: "Une fonction (chapitre 8) regroupe des instructions sous un nom. Une méthode est une fonction rangée dans une classe.",
      alt: "Une machine à café : les attributs sont à l'intérieur (eau, grains, température), tu n'y touches pas directement. Les méthodes sont les boutons (« espresso », « allonger ») : c'est l'interface. Le constructeur la monte en usine, le destructeur la démonte.",
      pre: ["9.1"],
      ecrans: [
        {titre: "Données et actions", texte: "Attributs = ce que l'objet **sait** (son état). Méthodes = ce que l'objet **fait**."},
        {titre: "Naissance et mort", texte: "Le **constructeur** prépare un objet neuf (valeurs de départ). Le **destructeur** est appelé quand l'objet disparaît."},
        {titre: "Getters et setters", texte: "`getX()` renvoie la valeur d'un attribut ; `setX(valeur)` la modifie après vérification."},
        {titre: "L'encapsulation", texte: "Attributs **privés**, méthodes **publiques**. L'extérieur ne peut pas mettre l'objet dans un état absurde."},
      ],
      check: {enonce: "Quel est le rôle d'un **constructeur** ?", choix: ["Créer l'objet et initialiser ses attributs", "Lire la valeur d'un attribut", "Détruire l'objet", "Rendre un attribut public"], verif: {attendu: [0]},
        explication: "Le constructeur prépare l'objet à sa création.\n- Lire un attribut : un getter.\n- Détruire : le destructeur.\n- La visibilité ne change pas à l'exécution."}},

    {id: "9.3", titre: "Le diagramme de classes et la visibilité",
      corps: `Un **diagramme de classes** (notation UML) dessine les classes d'un programme **avant** de le coder. Chaque classe est un rectangle à **trois compartiments** :
1. le **nom** de la classe ;
2. les **attributs** (avec leur type) ;
3. les **opérations** (méthodes, avec paramètres et type de retour).

### Les trois visibilités
| Symbole | Mot-clé | Accessible depuis… |
|---|---|---|
| \`+\` | **public** | partout |
| \`-\` | **private** | l'intérieur de la classe seulement |
| \`#\` | **protected** | la classe et ses classes **filles** (héritage) |

Dans l'exemple du cours, le compte a un attribut **privé** \`- solde\` : on ne le modifie qu'avec \`crediter\` et \`debiter\`, qui sont **publiques**.`,
      schema: UML(COMPTE_CLIENT),
      rec: "Encapsulation (9.2) : attributs privés, méthodes publiques. La visibilité est la façon de l'écrire.",
      alt: "Le diagramme est le plan d'une maison vu de dessus : on voit les pièces (classes), leur contenu (attributs, méthodes) et les portes qui les relient (relations), avant de poser la première brique.",
      pre: ["9.2"],
      ecrans: [
        {titre: "Trois compartiments", texte: "Nom en haut, attributs au milieu, méthodes en bas.", schema: UML(COMPTE_CLIENT), surligne: ["compte"]},
        {titre: "+ public", texte: "`+ crediter(int somme)` : n'importe quel code peut créditer le compte."},
        {titre: "- private", texte: "`- solde : int` : seule la classe `Compte` lit et modifie le solde directement."},
        {titre: "# protected", texte: "Visible dans la classe **et ses filles** (héritage, 9.6), invisible ailleurs."},
        {titre: "Deux classes reliées", texte: "Un trait relie `Client` et `Compte` : c'est une **relation**, avec ses cardinalités (9.4).", schema: UML(COMPTE_CLIENT), surligne: ["client>compte"]},
      ],
      check: {enonce: "Dans un diagramme de classes, que signifie `# m_name : string` ?", choix: ["Attribut protégé de type string", "Attribut public de type string", "Attribut privé de type string", "Méthode qui renvoie une string"], verif: {attendu: [0]},
        explication: "`#` = protected.\n- `+` serait public, `-` privé.\n- Une méthode a des parenthèses."}},

    {id: "9.4", titre: "Les cardinalités",
      corps: `Une relation entre deux classes porte des **cardinalités** : combien d'objets d'un côté sont liés à combien de l'autre.

| Cardinalité | Exemple |
|---|---|
| **1 – 1** | une personne ↔ une carte d'identité |
| **1 – n** (ou n – 1) | un client ↔ plusieurs comptes ; chaque compte ↔ un seul client |
| **n – n** | des étudiants ↔ des cours (chacun suit plusieurs cours, chaque cours a plusieurs étudiants) |

### Lire les nombres sur le dessin
Sur le diagramme, chaque nombre se lit **depuis l'autre classe**. Exemple du cours :
- côté \`Compte\` : \`1..*\` → **un** client possède **un ou plusieurs** comptes ;
- côté \`Client\` : \`1\` → **un** compte appartient à **un seul** client.

Notations : \`1\` (exactement un), \`0..1\` (zéro ou un), \`*\` ou \`0..*\` (zéro ou plusieurs), \`1..*\` (au moins un), \`4\` (exactement 4).`,
      schema: UML(COMPTE_CLIENT),
      rec: "Une relation (un trait) relie deux classes du diagramme (9.3).",
      alt: "Pense à « combien ? » dans les deux sens : un client, combien de comptes ? (1..*). Un compte, combien de clients ? (1). Les deux réponses font la cardinalité 1 – n.",
      pre: ["9.3"],
      ecrans: [
        {titre: "Deux questions", texte: "Pour une relation entre A et B : un A est lié à combien de B ? Un B est lié à combien de A ?"},
        {titre: "1 – n", texte: "Un client a **1..*** comptes ; un compte a **1** client.", schema: UML(COMPTE_CLIENT), surligne: ["client>compte"]},
        {titre: "n – n", texte: "Un étudiant suit plusieurs cours ; un cours accueille plusieurs étudiants."},
        {titre: "Les notations", texte: "`1`, `0..1`, `*`, `1..*`, ou un nombre exact comme `4`."},
      ],
      check: {enonce: "Un auteur écrit plusieurs livres, et chaque livre n'a qu'un auteur. Quelle cardinalité ?", choix: ["1 – n", "1 – 1", "n – n", "0 – 0"], verif: {attendu: [0]},
        explication: "Un côté « plusieurs », l'autre « un seul » : 1 – n.\n- 1 – 1 : un auteur n'écrirait qu'un livre.\n- n – n : un livre aurait plusieurs auteurs."}},

    {id: "9.5", titre: "Agrégation et composition",
      corps: `Deux relations « **contient** » particulières :

| Relation | Dessin | Lien | La partie peut exister sans le tout ? |
|---|---|---|---|
| **Agrégation** | losange **vide** ◇ côté « tout » | **faible** | **oui** |
| **Composition** | losange **plein** ◆ côté « tout » | **fort** | **non** : elle disparaît avec le tout |

- **Composition** (exemple du cours) : un \`Compte\` est composé d'\`Enregistrement\`s (l'historique des opérations). Si on supprime le compte, ses enregistrements n'ont plus de sens : ils disparaissent avec lui.
- **Agrégation** (exemple du cours) : une \`Voiture\` a 4 roues, un moteur, un châssis. Une roue peut être démontée et remontée sur une autre voiture : lien faible.

> **À retenir** : le cours insiste : ce sont des notions **subjectives**, qui dépendent du **projet** et du **contexte** de l'application. Pour un casse automobile, le moteur vit sans la voiture ; pour un jeu de course, il n'existe peut-être pas en dehors d'elle.`,
      schema: UML(COMPO),
      rec: "Cardinalités (9.4) : `1`, `4`, `0..*`… s'écrivent aussi sur ces relations.",
      alt: "Composition : un livre et ses pages (brûler le livre, c'est brûler les pages). Agrégation : une bibliothèque et ses livres (la bibliothèque ferme, les livres partent ailleurs).",
      pre: ["9.4"],
      ecrans: [
        {titre: "Composition", texte: "Losange **plein** côté `Compte` : les enregistrements appartiennent au compte et meurent avec lui.", schema: UML(COMPO), surligne: ["compte>enr"]},
        {titre: "Agrégation", texte: "Losanges **vides** côté `Voiture` : roues, moteur et châssis peuvent exister séparément.", schema: UML(VOITURE), surligne: ["voiture>roue", "voiture>moteur", "voiture>chassis"]},
        {titre: "Les cardinalités aussi", texte: "Une voiture a **4** roues, **1** moteur, **1** châssis.", schema: UML(VOITURE), surligne: ["voiture>roue"]},
        {titre: "C'est subjectif", texte: "Le même lien peut être une composition dans un projet et une agrégation dans un autre : tout dépend de ce que l'application doit représenter."},
      ],
      check: {enonce: "Quelle relation se dessine avec un losange **plein** ?", choix: ["La composition", "L'agrégation", "L'héritage", "Une association simple"], verif: {attendu: [0]},
        explication: "Losange plein = composition (lien fort).\n- Agrégation : losange vide.\n- Héritage : triangle vide.\n- Association : un simple trait."}},

    {id: "9.6", titre: "L'héritage",
      corps: `L'**héritage** est une relation de **parenté** entre classes : une classe **fille** (dérivée, spécialisée) hérite des attributs et méthodes de sa classe **mère** (de base, super-classe). On la reconnaît à la phrase « **est un** » : un étudiant **est une** personne.

Exemple du cours : \`Person\` (nom, âge) est la mère de \`Student\` (+ promotion, notes) et d'\`Employee\` (+ salaire, compétences). Les attributs communs sont écrits **une seule fois**, dans \`Person\`. Sur le dessin : un **triangle vide** pointe vers la mère.

### Les propriétés de l'héritage
| Propriété | Sens |
|---|---|
| **transitive** | si Square hérite de Rectangle et Rectangle de Shape, alors Square hérite de Shape |
| **non réflexive** | une classe n'hérite pas d'elle-même |
| **non symétrique** | si B hérite de A, A n'hérite pas de B |
| **pas de cycle** | impossible : A hérite de B, B de C, C de A |

**Avantages** : factorisation du code, réutilisabilité, modularité.

### Généraliser, spécialiser
Monter vers la mère, c'est **généraliser** (une \`Oeuvre\` regroupe ce qui est commun aux livres, opéras, films) ; descendre vers les filles, c'est **spécialiser** (un \`Roman\` est un \`Livre\` particulier).`,
      schema: UML(PERSON),
      rec: "Un attribut `#` protected (9.3) est justement visible dans les classes filles.",
      alt: "C'est un arbre généalogique : l'enfant hérite des traits de ses parents (et de ses grands-parents, c'est transitif), puis ajoute les siens. Un parent, lui, n'hérite pas de son enfant.",
      pre: ["9.3"],
      ecrans: [
        {titre: "Est un", texte: "Un étudiant **est une** personne, un employé **est une** personne : relation d'héritage.", schema: UML(PERSON), surligne: ["student>person", "employee>person"]},
        {titre: "Factoriser", texte: "Le nom et l'âge sont dans `Person` : les filles en héritent sans les réécrire.", schema: UML(PERSON), surligne: ["person"]},
        {titre: "Transitive", texte: "Square hérite de Rectangle, qui hérite de Shape : Square **est aussi** une Shape.", schema: UML(SHAPES), surligne: ["square>rect", "rect>shape"]},
        {titre: "Pas de cycle", texte: "Une classe ne peut pas être sa propre ancêtre, ni directement (réflexive) ni par un détour (cycle)."},
      ],
      check: {enonce: "Square hérite de Rectangle, Rectangle hérite de Shape. Quelle propriété permet de dire que Square est une Shape ?", choix: ["La transitivité", "La symétrie", "La réflexivité", "La composition"], verif: {attendu: [0]},
        explication: "L'héritage est transitif : il se transmet sur plusieurs générations.\n- Il n'est ni symétrique ni réflexif.\n- La composition est une autre relation."}},

    {id: "9.7", titre: "Modéliser un énoncé",
      corps: `Méthode du cours pour passer d'un texte à un diagramme : on **souligne** les mots de l'énoncé.

| Dans l'énoncé | Devient… |
|---|---|
| **nom** (personnage, niveau, monde…) | une **classe** |
| **verbe** (marcher, sauter, charger…) | une **méthode** |
| **adjectif**, caractéristique (taille, couleur…) | un **attribut** |
| valeur (8 mondes, 4 niveaux, 360 s) | la **valeur** d'un attribut ou une **cardinalité** |

### L'exemple de Mario
> « Mario (le personnage principal) ne peut que marcher, courir et sauter. Il rencontre des ennemis mobiles de différentes tailles, couleurs… en parcourant un niveau 2D avec scrolling horizontal. Il y a au total 8 mondes composés de 4 niveaux chacun. Pour passer d'un niveau à un autre, il faut atteindre la ligne d'arrivée en moins de 360 secondes. »

- Classes : \`Personnage\`, \`Ennemi\`, \`Niveau\`, \`Monde\`.
- Méthodes : \`marcher\`, \`courir\`, \`sauter\` (Personnage), \`seDeplacer\` (Ennemi), \`charger\`, \`scroller\`, \`gagner\` (Niveau)…
- Attributs : \`taille\`, \`couleur\` (Ennemi), \`numero\`, \`temps_max = 360\` (Niveau), \`numero_max = 8\` (Monde).
- Relations : un monde est **composé** d'exactement **4** niveaux ; un niveau contient Mario et des ennemis ; les ennemis peuvent être de **différents types** → héritage.

> **Piège** : il y a des **informations cachées** : « mobiles » suggère une méthode \`seDeplacer\` ; « différents types d'ennemis » suggère une classe mère \`Ennemi\` et des classes filles.`,
      schema: UML(MARIO),
      rec: "Classes, attributs, méthodes (9.2) ; composition, agrégation (9.5) ; héritage (9.6).",
      alt: "C'est un exercice de grammaire : les noms deviennent des boîtes, les verbes des boutons sur ces boîtes, les adjectifs des étiquettes collées dessus.",
      pre: ["9.5", "9.6"],
      ecrans: [
        {titre: "Souligner les noms", texte: "Mario (personnage), ennemis, niveau, mondes → quatre classes candidates."},
        {titre: "Souligner les verbes", texte: "marcher, courir, sauter → méthodes du personnage. « mobiles » → `seDeplacer` pour les ennemis."},
        {titre: "Les caractéristiques", texte: "tailles, couleurs → attributs. 360 secondes → `temps_max`. 8 mondes → `numero_max`."},
        {titre: "Les relations", texte: "8 mondes **composés de 4** niveaux : composition, cardinalité 4.", schema: UML(MARIO), surligne: ["monde>niveau"]},
        {titre: "Les informations cachées", texte: "« des ennemis de différents types » : une classe `Ennemi` mère, des filles (Goomba, Koopa…). L'énoncé ne le dit pas en toutes lettres."},
      ],
      check: {enonce: "Dans « le héros **saute** par-dessus les **ennemis** **rouges** », que devient « saute » ?", choix: ["une méthode", "une classe", "un attribut", "une cardinalité"], verif: {attendu: [0]},
        explication: "Un verbe devient une méthode.\n- Classe : un nom (ennemis).\n- Attribut : une caractéristique (rouges)."}},
  ],
  items: [
    qcm("php9-001", "9.1", "Complète : « un objet est … d'une classe ».", ["une instance", "un attribut", "une méthode", "une copie du code"],
      "Vocabulaire du cours : un objet est une **instance** d'une classe.\n- Attribut et méthode sont des membres de la classe.\n- Un objet ne copie pas le code."),
    qcm("php9-002", "9.1", "À quoi peut-on apparenter une classe ?", ["à un nouveau type", "à une variable", "à une boucle", "à un fichier"],
      "Le cours : « Classe = peut être apparenté à un nouveau type »."),
    multi("php9-003", "9.1", "Coche les affirmations vraies.", ["On peut créer plusieurs objets d'une même classe", "Deux objets d'une même classe ont forcément les mêmes valeurs", "Un objet est construit d'après une classe", "Une classe est un objet particulier"], [0, 2],
      "Une classe est un plan : on en tire autant d'objets que voulu, chacun avec ses valeurs.\n- Les valeurs peuvent différer.\n- La classe n'est pas un objet : c'est son modèle."),
    qcm("php9-004", "9.2", "Comment appelle-t-on une donnée interne d'un objet ?", ["un attribut", "une méthode", "une instance", "un constructeur"],
      "Attribut = donnée ; méthode = fonction ; instance = objet ; constructeur = méthode de création."),
    qcm("php9-005", "9.2", "Quel est le rôle d'un **setter** ?", ["Modifier un attribut, en vérifiant la valeur", "Lire un attribut", "Créer l'objet", "Supprimer un attribut"],
      "Accesseur en **écriture** : il change l'attribut et peut refuser une valeur incorrecte.\n- Lire : getter.\n- Créer : constructeur."),
    multi("php9-006", "9.2", "Coche les bénéfices de l'encapsulation cités dans le cours.", ["Protection des données", "Définition d'une interface standardisée", "Modularité du code", "Exécution plus rapide"], [0, 1, 2],
      "Les trois avantages du cours : protection, interface standardisée, modularité. La vitesse n'en fait pas partie."),
    saisie("php9-007", "9.2", "Par quel mot commence, par convention, le nom d'un accesseur en **lecture** ? (3 lettres)", ["get"], "Les getters s'écrivent `getCouleur()`, `getSolde()`…", {motif: "get"}),
    qcm("php9-008", "9.3", "Combien de compartiments a une classe dans un diagramme de classes ?", ["3", "2", "4", "1"],
      "Nom, attributs, opérations (méthodes)."),
    saisie("php9-009", "9.3", "Quel symbole indique la visibilité **[[V]]** dans un diagramme de classes ?", ["[[S]]"], "`+` public, `-` private, `#` protected : ici **[[S]]**.", {motif: "\\s*[[SM]]\\s*", exemple: "[[S]]"}),
    qcm("php9-010", "9.3", "Un attribut `- solde : int`. Qui peut le lire directement ?", ["Seulement le code de la classe", "Tout le programme", "La classe et ses filles", "Personne"],
      "`-` = private : seulement l'intérieur de la classe. Les autres passent par un getter.\n- Classe et filles : ce serait `#`."),
    qcm("php9-011", "9.4", "Un client a un ou plusieurs comptes ; un compte a un seul client. Quelle notation côté **Compte** ?", ["`1..*`", "`1`", "`0..1`", "`*..*`"],
      "On lit depuis l'autre classe : un client a **1..*** comptes.\n- `1` est la notation côté Client.\n- `*..*` n'existe pas."),
    qcm("php9-012", "9.4", "Des étudiants suivent des cours ; chaque cours a plusieurs étudiants et chaque étudiant suit plusieurs cours.", ["n – n", "1 – n", "1 – 1", "composition"],
      "Plusieurs des deux côtés : n – n."),
    saisie("php9-013", "9.4", "Que signifie la notation `0..1` ? (réponse courte)", ["zéro ou un"], "`0..1` : facultatif, au plus un.", {motif: "(z[ée]ro|0)\\s*(ou|à|a)\\s*(un|1)", exemple: "zéro ou un"}),
    qcm("php9-014", "9.5", "Dans une **composition**, que devient la partie quand le tout est supprimé ?", ["Elle est supprimée aussi", "Elle continue d'exister", "Elle devient la classe mère", "Elle est copiée"],
      "Composition = lien fort : la partie n'existe pas sans le tout.\n- Continuer d'exister : agrégation."),
    qcm("php9-015", "9.5", "Une équipe de foot et ses joueurs (un joueur peut changer d'équipe). Quelle relation semble la plus juste ?", ["Agrégation", "Composition", "Héritage", "Aucune relation"],
      "Le joueur existe sans l'équipe : lien faible, agrégation.\n- Héritage : un joueur n'**est** pas une équipe."),
    saisie("php9-016", "9.5", "D'après le cours, de quoi dépend le choix entre agrégation et composition ? (un ou deux mots)", ["du projet"], "Ce sont des notions **subjectives** : elles dépendent du projet et du contexte de l'application.",
      {motif: ".*(projet|contexte).*", exemple: "du projet (et du contexte)"}),
    qcm("php9-017", "9.6", "Quelle phrase caractérise une relation d'héritage entre B et A ?", ["B **est un** A", "B **contient** un A", "B **utilise** un A", "B **crée** un A"],
      "Héritage = « est un ».\n- « contient » : agrégation ou composition.\n- « utilise » : association."),
    multi("php9-018", "9.6", "Coche les propriétés de l'héritage.", ["transitive", "non symétrique", "non réflexive", "cycles autorisés"], [0, 1, 2],
      "Le cours : transitive, non réflexive, non symétrique, **pas de cycle**."),
    qcm("php9-019", "9.6", "Sur un diagramme, comment dessine-t-on l'héritage ?", ["Un triangle vide pointant vers la classe mère", "Un losange plein côté mère", "Un triangle pointant vers la fille", "Une flèche en pointillés"],
      "Le triangle vide est côté **mère** : la fille « pointe » vers ce dont elle hérite.\n- Losange : agrégation / composition."),
    qcm("php9-020", "9.6", "Remonter de `Roman` vers `Livre` puis vers `Oeuvre`, c'est…", ["généraliser", "spécialiser", "composer", "instancier"],
      "On va vers ce qui est plus général : généralisation. Descendre vers les filles : spécialisation."),
    qcm("php9-021", "9.7", "En modélisant un énoncé, que devient en général un **nom** ?", ["une classe", "une méthode", "un attribut", "une cardinalité"],
      "Méthode du cours : noms → classes, verbes → méthodes, adjectifs → attributs."),
    saisie("php9-022", "9.7", "« Il y a au total 8 mondes composés de 4 niveaux chacun. » Quelle cardinalité met-on côté `Niveau` sur la relation Monde – Niveau ?", ["4"], "Un monde est composé d'**exactement 4** niveaux.", {num: 4}),

    exo("php9-101", "9.7", "Modéliser un mini RPG", {origine: "td",
      enonce: BLOC(but("identifier les classes et les relations d'un cahier des charges, puis dessiner un diagramme simplifié. (Cours, exercice slide 55)"),
        "**Cahier des charges** :\n> « Vlad (le héros) évolue dans un monde nommé Weyard où règne l'alchimie : une puissante magie capable d'anéantir le monde. Mais cette puissance a été libérée par les méchants Salamandar et Phoenixia. Vlad part donc à l'aventure avec son ami Garet pour récupérer les 4 étoiles élémentaires renfermant cette puissance. Chaque personnage a des pouvoirs spéciaux nommés psynergie. Au cours du jeu, on pourra rencontrer 3 types d'ennemis : des rats, des squelettes et des chauves-souris. Weyard est composé de 3 villes nommées Val, Vault et Imil. Dans chaque ville, on trouve une auberge et un magasin de potions… »",
        "Réponds aux questions : chacune correspond à une décision de modélisation."),
      guidage: "**Plan** : 1. souligne les noms (classes) → 2. repère les « types de » (héritage) → 3. repère « composé de » (composition) et les nombres (cardinalités).",
      etapes: [
        etape("Vlad, Garet, Salamandar et Phoenixia ont tous un nom et des pouvoirs (psynergie). Quelle **classe mère** commune crées-tu ? (un nom)", "Classe mère ?", re(".*(personnage|perso|character).*", "Personnage"), "Une classe **Personnage** (nom, psynergie), dont héritent par exemple Héros et Méchant.", {indices: ["Le cahier des charges dit « Chaque **personnage** a des pouvoirs »."]}),
        etape("« 3 types d'ennemis : des rats, des squelettes et des chauves-souris ». Quelle relation entre `Rat` et `Ennemi` ?", "Relation ?", re(".*h[ée]rit.*", "héritage"), "**Héritage** : un rat **est un** ennemi (Rat, Squelette, ChauveSouris héritent d'Ennemi).", {indices: ["Teste la phrase « un rat … un ennemi »."]}),
        etape("« Weyard est **composé** de 3 villes ». Quelle relation entre `Monde` et `Ville` ?", "Relation ?", re(".*compos.*", "composition"), "**Composition** (losange plein côté Monde) : une ville n'existe pas hors de son monde.", {indices: ["Le verbe de l'énoncé donne la réponse."]}),
        etape("Quelle cardinalité côté `Ville` ? (un nombre)", "Cardinalité ?", nb(3), "Exactement **3** villes : Val, Vault et Imil.", {indices: ["Compte les villes nommées."]}),
        etape("Dans chaque ville : une auberge et un magasin de potions. Combien d'auberges par ville ?", "Auberges par ville ?", nb(1), "**1** auberge par ville (et 1 magasin) : cardinalité 1 côté Auberge.", {indices: ["« une auberge »."], final: true, duree: 0.5}),
        etape("Combien d'**étoiles élémentaires** faut-il récupérer ? (c'est une valeur d'attribut ou une cardinalité)", "Nombre d'étoiles ?", nb(4), "**4** étoiles : par exemple une classe `Etoile`, avec une cardinalité 4 côté Etoile sur la relation avec `Monde` (ou un attribut `nb_etoiles = 4`).", {indices: ["Relis la 3e phrase."], final: true, duree: 0.5}),
      ]}),
  ],
};

export default {
  banque: "php/php-9-poo-concepts.json", n: 3,
  items: {
    "php9-009": {tirer: R => R.un([{V: "public", S: "+", SM: "\\+"}, {V: "private", S: "-", SM: "-"}, {V: "protected", S: "#", SM: "#"}])},
  },
};

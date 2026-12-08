/* Chapitre 12 : Exceptions (Partie 2, slides 123 à 131). */
import {BLOC, but, recoit, rienRecu, fait, affiche, laFonction, laClasse, exemple, sortieAttendue, corriger, php, qcm, multi, saisie, trous, etape, ex, re, nb, code, exo, T} from "./php-outils.mjs";

export const chapitre = {
  id: "php-12-exceptions", module: "php", titre: "Exceptions", ordre: 12,
  sources: ["Partie 2 - Découverte du PHP orienté objet (slides 123 à 131)"],
  tldr: [
    "But : **gérer les erreurs**. Une exception se **propage** le long de la pile d'appels jusqu'au premier `catch` : plus simple et plus robuste que de faire remonter des `false` à la main.",
    "Lever : `throw new Exception(\"There is an error\");` (ou une classe plus précise : `InvalidArgumentException`, `RuntimeException`…).",
    "`try { … } catch (Exception $ex) { echo $ex->getMessage(); } finally { … }` : un `catch` attrape un type (et ses filles) ; `finally` s'exécute **toujours**.",
    "Non attrapée → **Fatal error**. On peut définir un filet global : `set_exception_handler(...)`.",
    "Les erreurs du moteur (`TypeError`, `DivisionByZeroError`) sont des `Error`, pas des `Exception` : `catch (Throwable $t)` attrape les deux.",
  ],
  notions: [
    {id: "12.1", titre: "Pourquoi des exceptions ?",
      corps: `Sans exceptions, une fonction signale un problème par un **code d'erreur** (par exemple \`false\`), et **chaque** appelant doit le vérifier et le faire remonter :

${php(`<?php
function Test1(): bool {
    if (!Foo1()) return false;
    if (!Foo2()) return false;
    return true;
}
function Test2(): bool {
    if (!Test1()) return false;
    if (!Foo3()) return false;
    return true;
}
function Test3(): bool {
    if (!Test2()) return false;
    if (!Foo4()) return false;
    return true;
}
if (!Test3()) {
    echo "There is an error but where ? <br />";
}`)}
Problèmes : le code est **encombré** de tests, un oubli fait **passer l'erreur en silence**, et à la fin on ne sait **ni où ni pourquoi** ça a échoué.

### Avec des exceptions
La fonction qui détecte le problème **lève** une exception ; elle **remonte toute seule** la pile d'appels (Foo1 → Test1 → Test2 → Test3) jusqu'à un \`catch\` :
${php(`<?php
function Test1(): void { Foo1(); Foo2(); }
function Test2(): void { Test1(); Foo3(); }
function Test3(): void { Test2(); Foo4(); }

try {
    Test3();
} catch (Exception $ex) {
    echo "There is an error " . $ex->getMessage() . " <br />";
} finally {
    echo "Code always executed";
}`)}
**Code plus simple et robuste** : les fonctions intermédiaires n'ont plus rien à faire, et le message dit précisément ce qui s'est passé.

> **À retenir** : une exception **doit être traitée** (attrapée quelque part), sinon le script s'arrête sur une erreur fatale.`,
      rec: "Fonctions qui s'appellent les unes les autres (chapitre 8) : l'appelant attend la fin de l'appelée, comme une pile d'assiettes.",
      alt: "Code d'erreur : chaque employé d'une chaîne doit vérifier et transmettre un post-it « problème ». Exception : celui qui voit le problème tire une alarme qui sonne directement chez le responsable (le `catch`), sans passer par chaque bureau.",
      pre: ["8.2"],
      ecrans: [
        {titre: "Des fonctions emboîtées", texte: "`Test3` appelle `Test2`, qui appelle `Test1`, qui appelle `Foo1` : c'est la **pile d'appels**."},
        {titre: "Codes d'erreur", texte: "Chaque niveau doit tester `if (!…) return false;` : beaucoup de code, et un oubli suffit à perdre l'erreur."},
        {titre: "« Mais où ? »", texte: "À la fin, `Test3()` renvoie `false`… sans dire quelle fonction a échoué ni pourquoi."},
        {titre: "Une exception remonte seule", texte: "Si `Foo1` lève une exception, elle traverse `Test1`, `Test2`, `Test3` jusqu'au `catch`, avec son message."},
      ],
      check: {enonce: "Quel est l'avantage principal des exceptions sur les codes d'erreur selon le cours ?", choix: ["L'erreur se propage seule le long de la pile d'appels : code plus simple et robuste", "Le programme s'exécute plus vite", "On n'a plus besoin de traiter les erreurs", "Les erreurs ne s'affichent plus"], verif: {attendu: [0]},
        explication: "Propagation automatique, pas de `return false` à chaque niveau.\n- La vitesse n'est pas le sujet.\n- Une exception **doit** être traitée.\n- Elle s'affiche en erreur fatale si personne ne l'attrape."}},

    {id: "12.2", titre: "Lever une exception : throw",
      corps: `On **lève** (ou « lance ») une exception avec le mot-clé **\`throw\`** et un objet de la classe générique **\`Exception\`** :
${php(`<?php
function diviser(float $a, float $b): float {
    if ($b == 0) {
        throw new Exception("Division par zéro impossible");
    }
    return $a / $b;      // jamais exécuté si on a levé l'exception
}`)}

- \`throw\` **interrompt** immédiatement la fonction (comme un \`return\`), et toutes les fonctions appelantes, jusqu'à un \`catch\`.
- Le message passé au constructeur se récupère avec \`$e->getMessage()\`.

### Des exceptions plus précises
PHP fournit une famille de classes (liste : php.net, *SPL Exceptions*), toutes filles d'\`Exception\` :
| Classe | Pour… |
|---|---|
| \`InvalidArgumentException\` | un argument incorrect (âge négatif…) |
| \`OutOfRangeException\` | un indice hors limites |
| \`RuntimeException\` | une erreur pendant l'exécution (fichier introuvable…) |
| \`LengthException\` | une longueur incorrecte |

${php(`<?php
public function setAge(int $a): void {
    if ($a < 0) {
        throw new InvalidArgumentException("Âge négatif : $a");
    }
    $this->m_age = $a;
}`)}

> **Astuce** : un setter qui **lève** une exception est plus honnête qu'un setter qui ignore la valeur en silence (chapitre 10.5) : l'appelant **sait** que sa valeur a été refusée.`,
      rec: "Un setter vérifie la valeur reçue (10.5) ; `new` crée un objet (10.2) : une exception est un objet.",
      alt: "`throw`, c'est tirer la sonnette d'alarme et y accrocher une étiquette qui explique le problème (le message).",
      pre: ["12.1", "10.5"],
      ecrans: [
        {titre: "throw", texte: "```php\n<?php\nthrow new Exception(\"Oups\");\n```\nOn crée un objet exception et on le lance."},
        {titre: "Interrompre", texte: "Après `throw`, la fonction s'arrête net : le `return` suivant n'est jamais atteint."},
        {titre: "Un message", texte: "Le texte passé à `new Exception(\"…\")` sera lu plus tard avec `getMessage()`."},
        {titre: "Être précis", texte: "`InvalidArgumentException` dit d'emblée que l'argument était mauvais : on peut l'attraper à part."},
      ],
      check: {enonce: "Quelle ligne lève une exception ?", choix: ["`throw new Exception(\"Erreur\");`", "`catch new Exception(\"Erreur\");`", "`return new Exception(\"Erreur\");`", "`Exception(\"Erreur\");`"], verif: {attendu: [0]},
        explication: "`throw` + un objet exception.\n- `catch` attrape, il ne lève pas.\n- `return` renverrait l'objet comme une valeur ordinaire.\n- Sans `new` ni `throw`, rien n'est levé."}},

    {id: "12.3", titre: "Attraper : try, catch, finally",
      corps: `${php(`<?php
try {
    echo diviser(10, 0);                  // code qui peut lever
    echo "jamais affiché";
} catch (Exception $e) {
    echo "Erreur : " . $e->getMessage();  // Erreur : Division par zéro impossible
} finally {
    echo "<br />Fin du calcul";           // exécuté dans TOUS les cas
}`)}

- **\`try\`** : le code « à surveiller ». À la première exception, on **saute** au \`catch\`.
- **\`catch (Type $e)\`** : capture **un** type d'exception (et ses classes filles). \`$e\` est l'objet levé.
- **\`finally\`** : s'exécute **toujours**, qu'il y ait eu une exception ou non (utile pour fermer un fichier).
- Après le bloc, le script **continue normalement**.

### Plusieurs catch
On peut enchaîner des \`catch\`, du plus **précis** au plus **général** :
${php(`<?php
try {
    $p->setAge((int) $_GET['age']);
} catch (InvalidArgumentException $e) {
    echo "Âge invalide";
} catch (Exception $e) {
    echo "Autre erreur : " . $e->getMessage();
}`)}

> **Piège** : mettre \`catch (Exception $e)\` **en premier** attrape tout (car \`InvalidArgumentException\` est une fille d'\`Exception\`) : le \`catch\` précis ne sert plus jamais.`,
      rec: "Polymorphisme (11.4) : un `catch (Exception $e)` accepte toute fille d'Exception, comme une fonction qui attend un Animal accepte un Bird.",
      alt: "`try`, c'est marcher sur un fil avec un filet (`catch`) en dessous. Si tu tombes, le filet te rattrape et tu repars. `finally`, c'est la photo de fin de numéro : on la prend, chute ou pas.",
      pre: ["12.2", "11.4"],
      ecrans: [
        {titre: "try", texte: "```php\n<?php\ntry {\n    echo diviser(10, 2);   // 5\n}\n```\nSans exception, le `catch` est ignoré."},
        {titre: "catch", texte: "```php\n<?php\ntry {\n    echo diviser(10, 0);\n} catch (Exception $e) {\n    echo $e->getMessage();\n}\n```\nL'exception saute directement au `catch`."},
        {titre: "Ce qui est sauté", texte: "Les instructions du `try` situées après celle qui lève ne s'exécutent pas."},
        {titre: "finally", texte: "Exécuté dans tous les cas : pratique pour fermer un fichier ouvert dans le `try`."},
        {titre: "Du précis au général", texte: "`catch (InvalidArgumentException $e)` d'abord, `catch (Exception $e)` ensuite."},
      ],
      check: {enonce: "Qu'affiche ce code ?\n```php\n<?php\ntry {\n    echo \"A\";\n    throw new Exception(\"x\");\n    echo \"B\";\n} catch (Exception $e) {\n    echo \"C\";\n} finally {\n    echo \"D\";\n}\n```", choix: ["`ACD`", "`ABCD`", "`AD`", "`AC`"], verif: {attendu: [0]},
        explication: "A, puis l'exception saute B et va au catch (C), puis finally (D).\n- `B` n'est jamais atteint.\n- Le catch s'exécute bien.\n- `finally` s'exécute toujours."}},

    {id: "12.4", titre: "Exception non attrapée, handler et erreurs du moteur",
      corps: `### Si personne n'attrape
Une exception qui remonte jusqu'en haut sans rencontrer de \`catch\` adapté provoque une **Fatal error** : *Uncaught Exception: …* et le script s'arrête.

### Un filet global : set_exception_handler
On peut définir une fonction appelée pour **toute** exception non attrapée (afficher un message propre, l'écrire dans un journal…) :
${php(`<?php
function myHandler(Throwable $e): void {
    echo "Oups : " . $e->getMessage();
}
set_exception_handler('myHandler');

throw new Exception("boum");   // → Oups : boum (puis le script s'arrête)`)}

### Exception et Error
Les erreurs du **moteur** PHP sont aussi des objets qu'on peut attraper, mais de la famille **\`Error\`**, pas \`Exception\` :
| Classe | Quand |
|---|---|
| \`TypeError\` | mauvais type d'argument avec \`strict_types\` (chapitre 8.4) |
| \`DivisionByZeroError\` | \`intdiv($a, 0)\`, \`$a % 0\`, \`$a / 0\` |
| \`Error\` | méthode inexistante, attribut privé… |

\`Exception\` et \`Error\` ont une mère commune, l'interface **\`Throwable\`** : \`catch (Throwable $t)\` attrape **tout**.

> **Piège** : \`catch (Exception $e)\` **n'attrape pas** une \`TypeError\` ni une \`DivisionByZeroError\`.`,
      rec: "`strict_types` déclenche des `TypeError` (8.4) ; une lambda ou le nom d'une fonction peut être passé à une autre fonction (8.5).",
      alt: "Exception non attrapée : l'alarme sonne dans un bâtiment vide, tout s'arrête. `set_exception_handler`, c'est le gardien de nuit : il répond à toute alarme que personne n'a prise.",
      pre: ["12.3", "8.4"],
      ecrans: [
        {titre: "Personne pour attraper", texte: "*Fatal error: Uncaught Exception: boum* : le script s'arrête là."},
        {titre: "Le filet global", texte: "`set_exception_handler('myHandler');` : `myHandler` reçoit toute exception non attrapée."},
        {titre: "Les Error", texte: "`intdiv(1, 0)` lève une `DivisionByZeroError`, de la famille `Error`."},
        {titre: "Tout attraper", texte: "```php\n<?php\ntry { … } catch (Throwable $t) { echo $t->getMessage(); }\n```\n`Throwable` couvre `Exception` et `Error`."},
      ],
      check: {enonce: "`try { echo intdiv(5, 0); } catch (Exception $e) { echo \"ok\"; }` : que se passe-t-il ?", choix: ["Fatal error : DivisionByZeroError n'est pas une Exception", "Affiche ok", "Affiche 0", "Affiche INF"], verif: {attendu: [0]},
        explication: "`DivisionByZeroError` est une `Error` : le `catch (Exception …)` ne la voit pas.\n- Pour l'attraper : `catch (DivisionByZeroError $e)` ou `catch (Throwable $t)`."}},
  ],
  items: [
    qcm("php12-001", "12.1", "Que signifie « une exception se propage le long de la pile d'appels » ?", ["Elle remonte de fonction appelante en fonction appelante jusqu'à un catch", "Elle est copiée dans chaque fonction", "Elle s'affiche dans chaque fonction", "Elle redémarre le script"],
      "Elle traverse les fonctions appelantes, sans qu'elles aient à la transmettre, jusqu'au premier `catch` adapté."),
    multi("php12-002", "12.1", "Coche les défauts des codes d'erreur (`return false`) cités dans l'exemple du cours.", ["Il faut tester et retransmettre à chaque niveau", "On ne sait pas où l'erreur s'est produite", "Un oubli de test fait disparaître l'erreur", "Ils sont interdits en PHP 8"], [0, 1, 2],
      "Code encombré, erreur « mais où ? », oubli silencieux. Ils restent permis."),
    qcm("php12-003", "12.2", "Que se passe-t-il pour les instructions qui suivent un `throw` dans la même fonction ?", ["Elles ne sont pas exécutées", "Elles sont exécutées après le catch", "Elles sont exécutées normalement", "Elles provoquent une erreur"],
      "`throw` interrompt la fonction immédiatement, comme un `return`."),
    saisie("php12-004", "12.2", "Quelle méthode d'une exception renvoie son message ? (avec les parenthèses)", ["getMessage()"], "`$e->getMessage()`.", {motif: "(\\$e->)?getMessage\\(\\)"}),
    qcm("php12-005", "12.2", "Quelle exception convient le mieux à un setter qui reçoit un âge négatif ?", ["`InvalidArgumentException`", "`DivisionByZeroError`", "`OutOfRangeException` sur un tableau", "aucune : on ignore la valeur"],
      "L'argument est invalide : `InvalidArgumentException`."),
    trous("php12-006", "12.2", "<?php\nfunction racine(float $x): float {\n    if ($x < 0) {\n        [_] [_] InvalidArgumentException(\"Nombre négatif\");\n    }\n    return sqrt($x);\n}", ["throw", "new", "catch", "return", "try"], ["throw", "new"],
      "`throw new NomDeLException(\"message\");`"),
    saisie("php12-007", "12.3", "Qu'affiche ce code ?\n```php\n<?php\nfunction f(int $x): int {\n    if ($x > [[S]]) throw new Exception(\"trop\");\n    return $x * 2;\n}\ntry {\n    echo f([[A]]);\n    echo f([[B]]);\n    echo \"fin\";\n} catch (Exception $e) {\n    echo $e->getMessage();\n}\n```", ["[[R]]"],
      "On exécute dans l'ordre, et la première exception saute directement au `catch` : **[[R]]**.", {motif: "[[R]]", exemple: "[[R]]"}),
    qcm("php12-008", "12.3", "Quand le bloc `finally` s'exécute-t-il ?", ["Toujours, exception ou non", "Seulement s'il y a eu une exception", "Seulement s'il n'y en a pas eu", "Jamais si le catch a affiché quelque chose"],
      "Le cours : « finally existe en PHP et s'exécute toujours »."),
    qcm("php12-009", "12.3", "Pourquoi place-t-on `catch (InvalidArgumentException $e)` **avant** `catch (Exception $e)` ?", ["Sinon le catch général attrape tout et le précis ne sert jamais", "PHP impose l'ordre alphabétique", "Pour que finally s'exécute", "L'ordre n'a pas d'importance"],
      "Les `catch` sont testés dans l'ordre ; `Exception` correspond aussi à ses filles."),
    saisie("php12-010", "12.3", "Qu'affiche ce code ?\n```php\n<?php\ntry {\n    echo \"[[X]]\";\n} catch (Exception $e) {\n    echo \"E\";\n} finally {\n    echo \"[[Y]]\";\n}\n```", ["[[X]][[Y]]"], "Pas d'exception : le `catch` est ignoré, `finally` s'exécute : **[[X]][[Y]]**.", {motif: "[[X]][[Y]]", exemple: "[[X]][[Y]]", flags: ""}),
    qcm("php12-011", "12.4", "Que se passe-t-il si une exception n'est attrapée par aucun `catch` ?", ["Fatal error, le script s'arrête", "Elle est ignorée", "Le script recommence", "Un simple avertissement"],
      "Le cours : « Si pas de catch trouvé : Fatal error » (sauf handler défini)."),
    saisie("php12-012", "12.4", "Quelle fonction définit un « filet » pour toutes les exceptions non attrapées ?", ["set_exception_handler"], "`set_exception_handler('nomDeLaFonction')`.", {motif: "set_exception_handler(\\s*\\(.*\\))?"}),
    qcm("php12-013", "12.4", "Quel `catch` attrape à la fois une `Exception` et une `TypeError` ?", ["`catch (Throwable $t)`", "`catch (Exception $e)`", "`catch (Error $e)`", "`catch ($e)`"],
      "`Throwable` est la mère commune.\n- `Exception` n'attrape pas les `Error`, et inversement.\n- Le type est obligatoire dans un `catch`."),
    multi("php12-014", "12.4", "Coche les classes de la famille `Error` (pas `Exception`).", ["`TypeError`", "`DivisionByZeroError`", "`InvalidArgumentException`", "`RuntimeException`"], [0, 1],
      "Les erreurs du moteur finissent par `Error`. Les deux autres sont des exceptions SPL."),

    exo("php12-101", "12.3", "Division protégée", {origine: "cours",
      enonce: BLOC(but("lever une exception dans une fonction et l'attraper dans le programme."),
        laFonction("`diviser(int $a, int $b): float` renvoie `$a / $b`, ou **lève** une `Exception` de message `Division par zéro` si `$b` vaut 0."),
        recoit("`$_GET['a']` et `$_GET['b']` : deux entiers"),
        fait("appelle `diviser` dans un `try` ;", "en cas d'exception, affiche `Erreur : ` suivi du message ;", "dans tous les cas, termine par `Fin`."),
        affiche("`Résultat : …` ou `Erreur : Division par zéro`, puis à la ligne `Fin`."), exemple("a=[[A]], b=[[B]]", "Résultat : [[Q]]\nFin")),
      guidage: "**Plan** : la fonction avec son `if` et son `throw` → `try` / `catch` / `finally` autour de l'appel.",
      etapes: [
        etape("Écris l'instruction qui lève l'exception dans `diviser`.", "Instruction ?", re(`throw\\s+new\\s+Exception\\s*\\(\\s*(["'])Division par z[ée]ro\\1\\s*\\)\\s*;?`, `throw new Exception("Division par zéro");`, ""),
          "`throw new Exception(\"Division par zéro\");`", {indices: ["`throw new Exception(\"message\");`"]}),
        etape("Avec `b = 0`, qu'affiche le programme sur sa **dernière** ligne ?", "Dernière ligne ?", re("Fin", "Fin"), "`Fin`, écrit par le `finally`, qui s'exécute même après une exception.", {indices: ["Quel bloc s'exécute toujours ?"]}),
        code("Écris le script :\n1. `declare(strict_types=1);` et la fonction `diviser` ;\n2. `try { echo \"Résultat : \" . diviser((int) $_GET['a'], (int) $_GET['b']) . \"<br />\"; }` ;\n3. `catch (Exception $e) { echo \"Erreur : \" . $e->getMessage() . \"<br />\"; }` ;\n4. `finally { echo \"Fin\"; }`.", "Écris le script complet.",
          `<?php\ndeclare(strict_types=1);\n\nfunction diviser(int $a, int $b): float {\n    if ($b === 0) {\n        throw new Exception("Division par zéro");\n    }\n    return $a / $b;\n}\n\ntry {\n    echo "Résultat : " . diviser((int) $_GET['a'], (int) $_GET['b']) . "<br />";\n} catch (Exception $e) {\n    echo "Erreur : " . $e->getMessage() . "<br />";\n} finally {\n    echo "Fin";\n}`,
          [T({get: {a: "[[A]]", b: "[[B]]"}}), T({nom: "division par zéro", get: {a: "7", b: "0"}}), T({get: {a: "9", b: "3"}})],
          {exige: [{motif: "\\bthrow\\s+new\\b", msg: "Lève une exception avec throw new."}, {motif: "\\bcatch\\s*\\(", msg: "Attrape l'exception avec catch."}, {motif: "\\bfinally\\b", msg: "Termine par un bloc finally."}],
            indices: ["Dans la fonction : `if ($b === 0) { throw new Exception(\"Division par zéro\"); }`.", "Le `Fin` va dans `finally`, pas après le bloc (pour qu'il s'affiche toujours, même si le catch relançait)."], duree: 5}),
      ]}),
    exo("php12-102", "12.2", "Compte bancaire sécurisé", {origine: "cours",
      enonce: BLOC(but("faire lever des exceptions par les méthodes d'une classe, au lieu de refuser en silence."),
        laClasse("`Compte` : attribut privé `m_solde` (int, 0 au départ), `getSolde()`, `crediter(int $s): void` et `debiter(int $s): void`.\n- un montant négatif ou nul → `InvalidArgumentException(\"Montant invalide\")` ;\n- un débit supérieur au solde → `RuntimeException(\"Solde insuffisant\")`."),
        recoit("`$_GET['ops']` : des opérations séparées par des virgules, `+50` (crédit) ou `-30` (débit)"),
        fait("crée un compte ;", "pour chaque opération, dans un `try` : crédite ou débite ; si une exception est levée, affiche son message et **continue** avec l'opération suivante."),
        affiche("un message par opération refusée, puis `Solde : …`. Chaque ligne finit par `<br />`."), exemple("ops=[[OPS]]", "[[PAGE]]")),
      guidage: "**Plan** : la classe avec ses deux `throw` → `explode` → une boucle avec un `try` / `catch` **à l'intérieur** (pour continuer après une erreur).\n\n**Astuce** : `(int) \"+50\"` vaut 50 et `(int) \"-30\"` vaut -30.",
      etapes: [
        etape("Le `try` doit-il entourer **toute** la boucle, ou être **dans** la boucle, pour continuer après une opération refusée ?", "Où ?", re(".*(dans|int[ée]rieur).*", "dans la boucle"), "**Dans** la boucle : chaque opération a son propre `try`. Autour de la boucle, la première exception arrêterait tout.", {indices: ["Après un `catch`, l'exécution reprend après le bloc `try/catch`."]}),
        etape("Avec les opérations de l'exemple, quel est le solde final ?", "Solde ?", nb("[[SOL]]"), "Les opérations refusées ne changent rien : **[[SOL]]**.", {indices: ["Applique les opérations une par une, en refusant les débits trop grands."], duree: 1}),
        code("Écris le script complet : la classe, puis la boucle sur `explode(\",\", $_GET['ops'])`. Pour chaque `$op` : `$m = (int) $op;` ; si `$m >= 0` → `crediter($m)`, sinon `debiter(-$m)`.", "Écris le script complet.",
          `<?php\nclass Compte\n{\n    private int $m_solde = 0;\n\n    public function getSolde(): int { return $this->m_solde; }\n\n    public function crediter(int $s): void {\n        if ($s <= 0) {\n            throw new InvalidArgumentException("Montant invalide");\n        }\n        $this->m_solde += $s;\n    }\n\n    public function debiter(int $s): void {\n        if ($s <= 0) {\n            throw new InvalidArgumentException("Montant invalide");\n        }\n        if ($s > $this->m_solde) {\n            throw new RuntimeException("Solde insuffisant");\n        }\n        $this->m_solde -= $s;\n    }\n}\n\n$c = new Compte();\nforeach (explode(",", $_GET['ops']) as $op) {\n    $m = (int) $op;\n    try {\n        if ($m >= 0) {\n            $c->crediter($m);\n        } else {\n            $c->debiter(-$m);\n        }\n    } catch (Exception $e) {\n        echo $e->getMessage() . "<br />";\n    }\n}\necho "Solde : " . $c->getSolde() . "<br />";`,
          [T({get: {ops: "[[OPS]]"}}), T({get: {ops: "+0,-5,+10"}}), T({get: {ops: "+100,-30,-80,+20"}})],
          {exige: [{motif: "InvalidArgumentException", msg: "Lève une InvalidArgumentException pour un montant invalide.", brut: true}, {motif: "RuntimeException", msg: "Lève une RuntimeException pour un solde insuffisant.", brut: true}, {motif: "\\bcatch\\s*\\(", msg: "Attrape les exceptions avec catch."}],
            indices: ["`catch (Exception $e)` attrape les deux types (ce sont des filles d'Exception).", "Le `try` est **dans** le `foreach`."], duree: 9}),
      ]}),
  ],
};

const compte = ops => { let s = 0; const o = []; for(const op of ops){ const m = parseInt(op, 10); if(m >= 0){ if(m <= 0) o.push("Montant invalide"); else s += m; }
  else { const d = -m; if(d > s) o.push("Solde insuffisant"); else s -= d; } } return {SOL: s, PAGE: o.concat(["Solde : " + s]).join("\n")}; };
export default {
  banque: "php/php-12-exceptions.json", n: 6,
  items: {
    "php12-007": {tirer: R => { const S = R.entre(5, 20); const A = R.entre(1, S), B = R.un([R.entre(1, S), R.entre(S + 1, 40)]); const out = [];
        let r = String(A * 2); if(B > S) r += "trop"; else r += String(B * 2) + "fin"; return {S, A, B, R: r}; }},
    "php12-010": {tirer: R => R.un([{X: "A", Y: "D"}, {X: "ok", Y: "fin"}, {X: "1", Y: "2"}, {X: "try", Y: "finally"}])},
    "php12-101": {tirer: R => { const B = R.un([2, 4, 5, 8]); const A = R.entre(1, 40); return {A, B, Q: A / B}; }},
    "php12-102": {tirer: R => { const ops = R.un([["+50", "-30", "-40", "+10"], ["+100", "-120", "-60"], ["+20", "+0", "-5"], ["-10", "+40", "-40"], ["+70", "-20", "-60", "+5"]]); return {OPS: ops.join(","), ...compte(ops)}; }},
  },
};

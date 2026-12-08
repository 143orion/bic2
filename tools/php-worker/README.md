# Exécuteur PHP (module PHP)

`site/vendor/php/` est **généré** : PHP **8.5** compilé en WebAssembly par le projet [php-wasm](https://github.com/WordPress/wordpress-playground) (WordPress Playground, GPL-2.0-or-later), version npm `3.1.68`, build **asyncify** (marche dans tous les navigateurs).

    cd tools/php-worker && npm install
    npm run build        # → site/vendor/php/php-worker.js + site/vendor/php/8_5_<n>/php_8_5.wasm

- `src/coeur.js` : partagé par le navigateur et Node. Réglages php.ini (`display_errors`, `html_errors`, `E_ALL`, `max_execution_time=5`, fuseau Europe/Paris), disque virtuel `/app` vidé à chaque exécution, fichiers de l'exo écrits dedans, script dans `/app/index.php`, `$_GET` (query string) et `$_POST` (corps urlencoded) simulés, lecture des fichiers demandés **après** l'exécution (`lire`).
- `src/worker.js` : Web Worker **module** (`new Worker(url, {type:"module"})`). Reçoit `{id, code, get?, post?, fichiers?, lire?}`, renvoie `{id, ok, out, err, ligne?, fichiers, ms}`. `ok:false` = erreur fatale (la sortie contient alors le message de PHP). Messages traités un par un.
- `php-node.mjs` : même chose dans Node (`executerPHP(msg)`), utilisé par `tools/variantes` (sorties `@auto`, vérification des solutions).
- Poids : `php_8_5.wasm` ≈ 21 Mo (≈ 8 Mo compressés), téléchargé au **premier** « Exécuter » seulement, puis en cache. Démarrage ≈ 0,2 s une fois téléchargé, puis quelques ms par exécution.
- Le lecteur (`module.html`, mode de vérification `php`) tue le worker au bout de 8 s (60 s pour le premier chargement).

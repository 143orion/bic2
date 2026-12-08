// Construit site/vendor/php/php-worker.js (module ES) + site/vendor/php/8_5_13/php_8_5.wasm
import { build } from 'esbuild';
import { mkdirSync, copyFileSync, readdirSync } from 'node:fs';
const nodeMods = ['ws','fs','path','worker_threads','crypto','os','net','http','https','module','url','events','stream','util','child_process','tls','zlib','buffer'];
const external = nodeMods.flatMap(m => [m, 'node:' + m]);
const sortie = '../../site/vendor/php';
mkdirSync(sortie, { recursive: true });
await build({ entryPoints: ['src/worker.js'], bundle: true, minify: true, format: 'esm', platform: 'browser', target: 'es2022',
  external, outfile: sortie + '/php-worker.js', legalComments: 'none',
  banner: { js: '/* BIC2 php-worker : PHP 8.5 en WebAssembly (php-wasm, WordPress Playground, GPL-2.0-or-later). Généré par tools/php-worker : ne pas éditer à la main. */' } });
const dossierWasm = readdirSync('node_modules/@php-wasm/web-8-5/asyncify').find(d => /^8_5_\d+$/.test(d));
mkdirSync(`${sortie}/${dossierWasm}`, { recursive: true });
copyFileSync(`node_modules/@php-wasm/web-8-5/asyncify/${dossierWasm}/php_8_5.wasm`, `${sortie}/${dossierWasm}/php_8_5.wasm`);
console.log('OK', sortie, dossierWasm);

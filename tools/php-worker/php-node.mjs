// Exécuteur PHP pour Node (vérificateur des variantes) : même PHP 8.5 et même cœur que le site.
import { loadNodeRuntime } from '@php-wasm/node';
import { PHP } from '@php-wasm/universal';
import { preparer, executer } from './src/coeur.js';
let php = null;
async function instance() {
  if (!php) { php = new PHP(await loadNodeRuntime('8.5', { emscriptenOptions: { processId: 1 } })); await preparer(php); }
  return php;
}
let file = Promise.resolve();
export function executerPHP(m) {
  const p = file.then(async () => executer(await instance(), m));
  file = p.catch(() => {});
  return p;
}
export async function fermer() { if (php) { php.exit(); php = null; } }

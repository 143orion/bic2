// Exécuteur PHP de BIC2 : PHP 8.5 (WebAssembly, php-wasm) dans un Web Worker (module).
// Reçoit {id, code, get?, post?, fichiers?, lire?} ; renvoie {id, ok, out, err, ligne?, fichiers, ms}.
// Les messages sont traités un par un (file) : un seul disque /app partagé.
import { loadPHPRuntime, PHP } from '@php-wasm/universal';
import * as loader from '../node_modules/@php-wasm/web-8-5/asyncify/php_8_5.js';
import { preparer, executer } from './coeur.js';

let php = null, pret = null;
async function demarrer() {
  if (!('setImmediate' in globalThis)) globalThis.setImmediate = (f) => setTimeout(f, 0);
  const id = await loadPHPRuntime(loader, { processId: 1, phpWasmAsyncMode: 'asyncify',
    websocket: { decorator: (s) => class extends s { constructor() { try { super(); } catch {} } send() { return null; } } } });
  php = new PHP(id);
  await preparer(php);
}
let file = Promise.resolve();
self.onmessage = (e) => { file = file.then(() => traiter(e.data)); };
async function traiter(m) {
  const t0 = performance.now();
  try {
    if (!pret) pret = demarrer();
    await pret;
    const r = await executer(php, m);
    self.postMessage({ id: m.id, ...r, ms: Math.round(performance.now() - t0) });
  } catch (x) {
    self.postMessage({ id: m.id, ok: false, out: '', err: String(x && x.message || x), fichiers: {}, ms: Math.round(performance.now() - t0) });
  }
}

// Cœur commun à l'exécuteur du navigateur (worker.js) et à celui de Node (php-node.mjs) :
// mêmes réglages, même disque /app, mêmes données reçues → mêmes sorties partout.
// Message : {code, get?, post?, fichiers?:{chemin:contenu}, lire?:[chemins]}
// Réponse : {ok, out, err, ligne?, fichiers:{chemin:contenu|null}}
import { setPhpIniEntries } from '@php-wasm/universal';
export const INI = { display_errors: '1', html_errors: '1', error_reporting: '32767', max_execution_time: '5', 'date.timezone': 'Europe/Paris' };
export async function preparer(php) {
  php.mkdirTree('/app'); php.chdir('/app');
  await setPhpIniEntries(php, INI);
}
const chemin = c => c.startsWith('/') ? c : '/app/' + c;
export async function executer(php, m) {
  for (const f of php.listFiles('/app')) { const p = '/app/' + f; try { php.isDir(p) ? php.rmdir(p, { recursive: true }) : php.unlink(p); } catch {} }
  for (const [c, v] of Object.entries(m.fichiers || {})) { const p = chemin(c); php.mkdirTree(p.replace(/\/[^/]*$/, '') || '/'); php.writeFile(p, v); }
  php.writeFile('/app/index.php', m.code);
  const qs = new URLSearchParams(m.get || {}).toString();
  const post = m.post && Object.keys(m.post).length ? new URLSearchParams(m.post).toString() : null;
  let r, fatal = false;
  try {
    r = await php.run({ scriptPath: '/app/index.php', relativeUri: '/index.php' + (qs ? '?' + qs : ''), queryString: qs,
      method: post ? 'POST' : 'GET', body: post ? new TextEncoder().encode(post) : undefined,
      headers: post ? { 'content-type': 'application/x-www-form-urlencoded' } : {} });
  } catch (x) { if (x && x.response) { r = x.response; fatal = true; } else throw x; }
  const out = r.text, err = r.errors || '';
  const fichiers = {};
  for (const c of (m.lire || [])) { const p = chemin(c); fichiers[c] = php.fileExists(p) ? php.readFileAsText(p) : null; }
  const lm = /on line (\d+)/.exec(err) || /on line <b>(\d+)<\/b>/.exec(out) || /index\.php:(\d+)/.exec(err);
  return { ok: !fatal && r.exitCode === 0, out, err, ligne: lm ? +lm[1] : undefined, fichiers };
}

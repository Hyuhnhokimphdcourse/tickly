/**
 * After `expo export -p web`: fill the service worker's precache list and version, and add the
 * GitHub Pages SPA fallback (404.html) and .nojekyll.
 * Usage: node scripts/pwa-postexport.mjs dist
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync, writeFileSync, copyFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const dist = process.argv[2] ?? 'dist';
const app = JSON.parse(readFileSync(new URL('../app.json', import.meta.url), 'utf8'));
const base = (app.expo?.experiments?.baseUrl ?? '').replace(/\/$/, '') + '/';

const SKIP = new Set(['sw.js', '404.html', '.nojekyll']);
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else files.push(relative(dist, p).split(sep).join('/'));
  }
})(dist);

const precache = files.filter(f => !SKIP.has(f) && !f.startsWith('ocr/') && !f.endsWith('.map')).sort();
const hash = createHash('sha256');
for (const f of precache) hash.update(f).update(readFileSync(join(dist, f)));
// time prefix (base36, fixed width) so cache names sort by build order; hash so identical builds match
const version = `${Date.now().toString(36)}-${hash.digest('hex').slice(0, 10)}`;

const urls = [base, ...precache.map(f => base + f)];
const swPath = join(dist, 'sw.js');
const sw = readFileSync(swPath, 'utf8')
  .replace("'__VERSION__'", JSON.stringify(version))
  .replace("'__BASE__'", JSON.stringify(base))
  .replace('/* __PRECACHE__ */ []', JSON.stringify(urls));
if (sw.includes('__VERSION__') || sw.includes('__PRECACHE__')) throw new Error('sw.js placeholders not replaced');
writeFileSync(swPath, sw);

copyFileSync(join(dist, 'index.html'), join(dist, '404.html'));
writeFileSync(join(dist, '.nojekyll'), '');

const bytes = precache.reduce((s, f) => s + statSync(join(dist, f)).size, 0);
console.log(`PWA: ${urls.length} files precached (${(bytes / 1048576).toFixed(1)} MB), version ${version}, base ${base}`);

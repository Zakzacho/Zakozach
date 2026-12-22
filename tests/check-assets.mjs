// Run with: node tests/check-assets.mjs (after npm run build)
// Verifies local references in index.html and the catalogue exist on
// disk, the cache-bust version is consistent, and every built chunk
// referenced by another chunk is present.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LIBRARY } from '../src/data/catalogue.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const refs = [...html.matchAll(/(?:src|href)="(assets\/[^"]+|covers\/[^"]+)"/g)]
  .map((m) => m[1].split('?')[0]);
for (const series of LIBRARY.series) {
  refs.push(series.cover, series.coverLarge, series.coverFallback);
  for (const ep of series.episodes) refs.push(ep.cover, ep.coverLarge, ep.coverFallback);
}
const missing = [...new Set(refs)].filter((ref) => !existsSync(join(root, ref)));
if (missing.length) {
  console.error('Missing assets:', missing);
  process.exit(1);
}
if (/onclick=|ADMIN_CLIENT_ID|admin_vip/.test(html)) {
  console.error('index.html still contains inline handlers or an admin identifier');
  process.exit(1);
}
// Cache-busting: entry CSS/JS carry one ?v= version; lazy chunks carry
// content hashes from the build, so mixed old/new code cannot occur.
const versions = new Set(
  [...html.matchAll(/(?:src|href)="assets\/(?:css|js)\/[^"]+\?v=([^"]+)"/g)].map((m) => m[1]));
if (versions.size !== 1) {
  console.error('index.html CSS/JS cache-bust versions missing or inconsistent:', [...versions]);
  process.exit(1);
}
const [version] = versions;
const jsDir = join(root, 'assets/js');
const jsFiles = new Set(readdirSync(jsDir).filter((f) => f.endsWith('.js')));
if (!jsFiles.has('app.js')) { console.error('Built entry assets/js/app.js missing — run npm run build'); process.exit(1); }
for (const file of jsFiles) {
  const src = readFileSync(join(jsDir, file), 'utf8');
  for (const m of src.matchAll(/["']\.\/(chunk-[\w-]+\.js)["']/g)) {
    if (!jsFiles.has(m[1])) {
      console.error(`${file}: references missing chunk ${m[1]}`);
      process.exit(1);
    }
  }
}
for (const extra of ['manifest.webmanifest', 'sw.js', 'offline.html']) {
  if (!existsSync(join(root, extra))) { console.error('Missing PWA file:', extra); process.exit(1); }
}
const sw = readFileSync(join(root, 'sw.js'), 'utf8');
if (!sw.includes(`darnafull-${version}`)) {
  console.error(`sw.js cache name must carry version ${version}`);
  process.exit(1);
}
JSON.parse(readFileSync(join(root, 'manifest.webmanifest'), 'utf8'));
console.log(`asset check: ${new Set(refs).size} local references OK, ${jsFiles.size} JS files, cache-bust v=${version}`);

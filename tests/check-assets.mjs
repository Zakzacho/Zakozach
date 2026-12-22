// Run with: node tests/check-assets.mjs
// Verifies local references in index.html and the catalogue exist on disk.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LIBRARY } from '../assets/js/data.js';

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
// Cache-busting: every local CSS/JS reference and every relative module
// import must carry the same ?v= version, or phones can mix new HTML with
// stale JS/CSS after a publish (dead nav buttons). Bump it on each publish.
const versions = new Set(
  [...html.matchAll(/(?:src|href)="assets\/(?:css|js)\/[^"]+\?v=([^"]+)"/g)].map((m) => m[1]));
if (versions.size !== 1) {
  console.error('index.html CSS/JS cache-bust versions missing or inconsistent:', [...versions]);
  process.exit(1);
}
const [version] = versions;
import { readdirSync } from 'node:fs';
for (const file of readdirSync(join(root, 'assets/js'))) {
  if (!file.endsWith('.js')) continue;
  const src = readFileSync(join(root, 'assets/js', file), 'utf8');
  for (const m of src.matchAll(/(?:from\s+|import\()['"](\.\/[^'"]+)['"]/g)) {
    if (!m[1].endsWith(`?v=${version}`)) {
      console.error(`${file}: import "${m[1]}" lacks cache-bust ?v=${version}`);
      process.exit(1);
    }
  }
}
for (const extra of ['manifest.webmanifest', 'sw.js', 'offline.html', 'assets/js/enhancements.js']) {
  if (!existsSync(join(root, extra))) { console.error('Missing PWA/enhancement file:', extra); process.exit(1); }
}
const sw = readFileSync(join(root, 'sw.js'), 'utf8');
if (!sw.includes(`darnafull-${version}`)) {
  console.error(`sw.js cache name must carry version ${version}`);
  process.exit(1);
}
JSON.parse(readFileSync(join(root, 'manifest.webmanifest'), 'utf8'));
console.log(`asset check: ${new Set(refs).size} local references OK, cache-bust v=${version}`);

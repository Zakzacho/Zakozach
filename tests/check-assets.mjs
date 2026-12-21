// Run with: node tests/check-assets.mjs
// Verifies local references in index.html and the catalogue exist on disk.
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LIBRARY } from '../assets/js/data.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const refs = [...html.matchAll(/(?:src|href)="(assets\/[^"]+|covers\/[^"]+)"/g)]
  .map((m) => m[1]);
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
console.log(`asset check: ${new Set(refs).size} local references OK`);

// Wire Pokémon Original Arabic/English subtitles into the player.
//
// The Original Series season data lives in the built chunk
// assets/js/chunk-ORIGINAL.js (276 episodes, Japanese video). The
// unified player only shows the language selector (يابانية /
// إنجليزية / عربية) when an episode carries subtitle paths, so an
// episode whose VTT pair has been pushed but is not listed here
// plays Japanese-only with no selector.
//
// This script lists the VTT pairs actually present on origin/main,
// rewrites the chunk so exactly those episodes carry
// subtitles:{en,ar}, and bumps the cache-bust version in
// index.html + sw.js (the service worker is cache-first for
// chunks, so without a bump returning visitors keep the old
// chunk). Run it after pushing new VTT pairs, then push
// assets/js/chunk-ORIGINAL.js, index.html and sw.js.
//
//   node tools/wire-original-subtitles.mjs
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const git = (...args) => execFileSync('git', ['-C', root, ...args], { encoding: 'utf8' });

git('fetch', 'origin', 'main', '--quiet');
const tree = git('ls-tree', '-r', '--name-only', 'refs/remotes/origin/main',
  'subtitles/pokemon-original');
const langs = new Map();
for (const path of tree.split('\n')) {
  const m = path.match(/ep(\d{3})\.(ar|en)\.vtt$/);
  if (!m) continue;
  if (!langs.has(Number(m[1]))) langs.set(Number(m[1]), new Set());
  langs.get(Number(m[1])).add(m[2]);
}
const wired = new Set([...langs].filter(([, s]) => s.has('ar') && s.has('en')).map(([n]) => n));

const chunkPath = join(root, 'assets/js/chunk-ORIGINAL.js');
const source = readFileSync(chunkPath, 'utf8');
const data = JSON.parse(source.replace(/^export default /, '').replace(/;\s*$/, ''));
let changed = 0;
for (const ep of data.episodes) {
  const pad = String(ep.n).padStart(3, '0');
  const want = wired.has(ep.n)
    ? { en: `subtitles/pokemon-original/ep${pad}.en.vtt`, ar: `subtitles/pokemon-original/ep${pad}.ar.vtt` }
    : undefined;
  if (JSON.stringify(ep.subtitles) !== JSON.stringify(want)) {
    if (want) ep.subtitles = want; else delete ep.subtitles;
    changed += 1;
  }
}
if (!changed) {
  console.log(`chunk-ORIGINAL already wired for ${wired.size} episodes; nothing to do`);
  process.exit(0);
}
writeFileSync(chunkPath, `export default ${JSON.stringify(data)};\n`);

// Bump cache-bust version (YYYYMMDD-N -> N+1, same date base as
// the current stamp so repeated hourly runs just increment).
for (const file of ['index.html', 'sw.js']) {
  const path = join(root, file);
  const text = readFileSync(path, 'utf8');
  const m = text.match(/(\d{8})-(\d+)/);
  if (!m) throw new Error(`no cache-bust version found in ${file}`);
  const next = `${m[1]}-${Number(m[2]) + 1}`;
  writeFileSync(path, text.replaceAll(`${m[1]}-${m[2]}`, next));
  console.log(`${file}: cache-bust ${m[1]}-${m[2]} -> ${next}`);
}
console.log(`wired subtitles for ${wired.size}/276 episodes (${changed} changed)`);

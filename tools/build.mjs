// Darnafull offline build. Source lives in src/ (layered ES modules +
// readable CSS); this script bundles/minifies it into the committed
// assets/ that GitHub Pages serves. No runtime dependencies: esbuild
// and Lightning CSS are build-time only (npm install, then npm run build).
//
//   node tools/build.mjs [version]   e.g. node tools/build.mjs 20261222-17
//
// The version stamps index.html asset URLs, the service-worker cache
// name and its precache list. Lazy chunks get content hashes, so a
// stale cached entry can never mix with new chunk code.
import { build } from 'esbuild';
import { transform } from 'lightningcss';
import { readFileSync, writeFileSync, readdirSync, rmSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const VERSION = process.argv[2];
if (!VERSION || !/^[\w-]+$/.test(VERSION)) {
  console.error('usage: node tools/build.mjs <version>  e.g. 20261222-17');
  process.exit(1);
}
const root = new URL('..', import.meta.url).pathname;

// --- JavaScript: one entry, code-split at dynamic import() points ---
rmSync(join(root, 'assets/js'), { recursive: true, force: true });
mkdirSync(join(root, 'assets/js'), { recursive: true });
await build({
  entryPoints: [join(root, 'src/app.js')],
  outdir: join(root, 'assets/js'),
  bundle: true,
  splitting: true,
  format: 'esm',
  minify: true,
  charset: 'utf8',
  target: ['chrome100', 'safari15', 'firefox100'],
  entryNames: 'app',
  chunkNames: 'chunk-[hash]',
  logLevel: 'info',
});
const jsFiles = readdirSync(join(root, 'assets/js')).filter((f) => f.endsWith('.js'));

// --- CSS: minify the single readable source stylesheet ---
const cssSource = readFileSync(join(root, 'src/styles/main.css'));
const { code } = transform({
  filename: 'main.css',
  code: cssSource,
  minify: true,
  targets: { chrome: 100 << 16, safari: 15 << 16, firefox: 100 << 16 },
});
writeFileSync(join(root, 'assets/css/main.css'), code);

// --- index.html: stamp asset version ---
const indexPath = join(root, 'index.html');
const index = readFileSync(indexPath, 'utf8')
  .replace(/\?v=[\w-]+/g, `?v=${VERSION}`);
writeFileSync(indexPath, index);

// --- Service worker: precache shell + all chunks (background). ---
// Precache the whole JS graph in the background at SW install (after
// first paint): the home route still downloads only its entry graph,
// but offline use and already-open tabs survive a publish.
const shell = [
  './', './index.html', './offline.html', './manifest.webmanifest',
  `./assets/css/main.css?v=${VERSION}`,
  `./assets/js/app.js?v=${VERSION}`,
  ...jsFiles.filter((f) => f !== 'app.js').map((f) => `./assets/js/${f}`),
  `./assets/logo.svg?v=${VERSION}`, `./assets/favicon.svg?v=${VERSION}`,
  './assets/icon-192.png', './assets/icon-512.png',
];
const sw = readFileSync(join(root, 'src/sw.js'), 'utf8')
  .replaceAll('__VERSION__', VERSION)
  .replace('__SHELL__', JSON.stringify(shell, null, 2));
writeFileSync(join(root, 'sw.js'), sw);

const total = (files, dir) => files.reduce(
  (n, f) => n + readFileSync(join(dir, f)).length, 0);
console.log(`version ${VERSION}`);
console.log(`js: ${jsFiles.length} files, ${total(jsFiles, join(root, 'assets/js'))} bytes`);
console.log(`css: ${cssSource.length} -> ${code.length} bytes`);

// Convert completed Pokémon data phases into lazy era modules + copy
// subtitle files into subtitles/pokemon/.
//
//   node tools/pokemon-manifest.mjs [--ag-max=<n>]
//
// --ag-max caps AG at episode <n> so a batch can publish exactly the
// episodes its curated titles cover while the ASR phase keeps running
// ahead locally (episodes beyond the cap stay unpublished).
//
// Sources (~/workspace/pokemon/):
//   later/manifest.json  XY/SM/JN/HZ soft-sub phase — only episodes
//                        with status/en_status/ar_status all "done"
//   asr/state.json + asr/inventory.json
//                        AG ASR phase — only "done" episodes; SRT
//                        subtitles are converted to WebVTT here.
// os/ (metadata only, no video/subtitles) and ocr/ (queue running)
// are intentionally omitted until they have available episodes, so
// site counts stay honest. Run `npm run build <version>` afterwards.
//
// Titles: every episode MUST ship a pure-Arabic title.ar (no Latin
// letters) so the Arabic UI never falls back to English/romaji.
// Resolution order per episode: manifest title_ar -> title cache
// (tools/pokemon-titles.json, code -> {en, ar}) -> offline Argos MT
// of the English title (tools/pokemon-title-mt.py) + glossary fixes
// + transliteration of any Latin remnants. MT results are written
// back to the cache. If a title still cannot be made pure Arabic
// the converter throws listing the codes — add them to the cache
// by hand instead of letting Latin leak into the Arabic UI.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';
import { spawnSync } from 'node:child_process';

const root = new URL('..', import.meta.url).pathname;
const data = join(homedir(), 'workspace/pokemon');
const pad = (n) => String(n).padStart(2, '0');

const ERAS = [
  { code: 'ag', label: { ar: 'الجيل المتقدم', en: 'Advanced Generation', fr: 'Génération avancée', ja: 'アドバンスジェネレーション' } },
  { code: 'xy', label: { ar: 'إكس واي', en: 'XY', fr: 'XY', ja: 'XY' } },
  { code: 'sm', label: { ar: 'الشمس والقمر', en: 'Sun & Moon', fr: 'Soleil et Lune', ja: 'サン＆ムーン' } },
  { code: 'jn', label: { ar: 'رحلات', en: 'Journeys', fr: 'Les Voyages', ja: 'ポケットモンスター（2019）' } },
  { code: 'hz', label: { ar: 'آفاق', en: 'Horizons', fr: 'Horizons', ja: 'ポケットモンスター（2023）' } },
];

// --- Arabic title enforcement -------------------------------------
const LATIN = /[A-Za-z]/;
const titleCachePath = join(root, 'tools/pokemon-titles.json');
const titleCache = existsSync(titleCachePath)
  ? JSON.parse(readFileSync(titleCachePath, 'utf8')) : {};
for (const era of ERAS) {
  if (!era.label.ar || LATIN.test(era.label.ar)) {
    throw new Error(`era ${era.code} Arabic label not pure Arabic: ${era.label.ar}`);
  }
}
// Proper names MT commonly mangles or leaves in Latin script.
const GLOSSARY = [
  [/Pok[eé]mon/g, 'بوكيمون'], [/Pikachu/g, 'بيكاتشو'], [/\bVS\b/g, 'ضد'],
  [/\bMega\b/g, 'ميغا'], [/\bAsh\b/g, 'آش'], [/\bTeam Rocket\b/g, 'فريق روكيت'],
  [/بيكاشو/g, 'بيكاتشو'], [/بوكمون/g, 'بوكيمون'], [/في إس|فيس/g, 'ضد'],
  [/[()]/g, ''],
];
// Last-resort phonetic transliteration so no Latin letter survives.
const TRANSLIT = { a: 'ا', b: 'ب', c: 'ك', d: 'د', e: 'ي', f: 'ف', g: 'غ',
  h: 'ه', i: 'ي', j: 'ج', k: 'ك', l: 'ل', m: 'م', n: 'ن', o: 'و', p: 'ب',
  q: 'ك', r: 'ر', s: 'س', t: 'ت', u: 'و', v: 'ف', w: 'و', x: 'كس',
  y: 'ي', z: 'ز' };
function fixArabicTitle(text) {
  let out = String(text ?? '');
  for (const [re, rep] of GLOSSARY) out = out.replace(re, rep);
  out = out.replace(/[A-Za-z]+/g, (w) =>
    [...w.toLowerCase()].map((c) => TRANSLIT[c] ?? '').join(''));
  return out.replace(/\s+/g, ' ').replace(/\s+([!؟?،.])/g, '$1').trim();
}
function mtTitles(englishTitles) {
  const py = join(data, 'later/tools/venv/bin/python');
  const helper = join(root, 'tools/pokemon-title-mt.py');
  if (!existsSync(py) || !existsSync(helper)) return null;
  const r = spawnSync(py, [helper], { input: JSON.stringify(englishTitles),
    encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
  if (r.status !== 0) { console.error('title MT failed:', r.stderr); return null; }
  return JSON.parse(r.stdout);
}
// Fill ep.title = {en, ar} for every collected episode; throw if any
// Arabic title is missing or still contains Latin letters.
function enforceArabicTitles(episodes) {
  const missing = [];
  for (const ep of episodes) {
    const cached = titleCache[ep.code] ?? {};
    // The cache is curated (real translated titles); manifest titles
    // can be romaji/generic, so cached values win when present.
    ep.title = {
      en: cached.en || ep.title?.en || '',
      ar: cached.ar || ep.title?.ar || '',
    };
    if (ep.title.ar) ep.title.ar = fixArabicTitle(ep.title.ar);
    if (!ep.title.ar && ep.title.en) missing.push(ep);
  }
  if (missing.length) {
    // MT is a fallback only (romaji AG titles translate poorly):
    // prefer adding curated {en, ar} cache entries for new batches.
    console.warn('title MT fallback for:', missing.map((ep) => ep.code).join(', '));
    const translated = mtTitles(missing.map((ep) => ep.title.en));
    missing.forEach((ep, i) => {
      const ar = translated?.[i] ?? '';
      // Reject MT that returned (mostly) untranslated English.
      if (/[\u0600-\u06FF]/.test(ar)) ep.title.ar = fixArabicTitle(ar);
    });
  }
  const bad = episodes.filter((ep) => !ep.title.ar || LATIN.test(ep.title.ar));
  if (bad.length) {
    throw new Error('episodes without pure-Arabic titles (add {en, ar} ' +
      `to tools/pokemon-titles.json): ${bad.map((ep) => ep.code).join(', ')}`);
  }
  for (const ep of episodes) {
    titleCache[ep.code] = { en: ep.title.en, ar: ep.title.ar };
    if (!ep.title.en) delete ep.title.en;
  }
  writeFileSync(titleCachePath, JSON.stringify(titleCache, null, 1) + '\n');
}

const subDir = join(root, 'subtitles/pokemon');
mkdirSync(subDir, { recursive: true });
mkdirSync(join(root, 'src/data/pokemon'), { recursive: true });

const srtToVtt = (srt) => 'WEBVTT\n\n' + srt.replace(/\r\n/g, '\n')
  .replace(/(\d{2}:\d{2}:\d{2}),(\d{3})/g, '$1.$2')
  .replace(/^\d+\n(?=\d{2}:)/gm, '').trim() + '\n';

function emitSubtitle(code, lang, sourcePath) {
  if (!existsSync(sourcePath)) throw new Error(`missing subtitle ${sourcePath}`);
  const dest = join(subDir, `${code}.${lang}.vtt`);
  if (sourcePath.endsWith('.srt')) {
    writeFileSync(dest, srtToVtt(readFileSync(sourcePath, 'utf8')));
  } else {
    if (!readFileSync(sourcePath, 'utf8').startsWith('WEBVTT')) {
      throw new Error(`not WebVTT: ${sourcePath}`);
    }
    copyFileSync(sourcePath, dest);
  }
  return `subtitles/pokemon/${code}.${lang}.vtt`;
}

const later = JSON.parse(readFileSync(join(data, 'later/manifest.json'), 'utf8'));
// Episodes removed from the site at the owner's request; never
// re-emit them (or their subtitles) on regeneration. SM002's
// title names a guardian deity (removed 2026-12-26, list jumps
// ep001 -> ep003).
const EXCLUDED = new Set(['sm002']);
const byEra = new Map(ERAS.map((e) => [e.code, []]));
for (const ep of later.episodes) {
  if (ep.status !== 'done' || ep.en_status !== 'done' || ep.ar_status !== 'done') continue;
  const code = ep.code.toLowerCase();
  if (EXCLUDED.has(code)) continue;
  byEra.get(ep.series).push({
    n: ep.n, code,
    title: { ...(ep.title_en ? { en: ep.title_en } : {}),
      ...(ep.title_ar ? { ar: ep.title_ar } : {}) },
    src: ep.src, duration: Math.round(ep.duration), aspect: '16/9',
    subtitles: {
      en: emitSubtitle(code, 'en', join(data, 'later', ep.subtitles.en)),
      ar: emitSubtitle(code, 'ar', join(data, 'later', ep.subtitles.ar)),
    },
  });
}

const asrState = JSON.parse(readFileSync(join(data, 'asr/state.json'), 'utf8'));
const asrInv = JSON.parse(readFileSync(join(data, 'asr/inventory.json'), 'utf8'));
const agMax = Number(process.argv.find((a) => a.startsWith('--ag-max='))
  ?.slice('--ag-max='.length) ?? Infinity);
for (const [rawCode, ep] of Object.entries(asrState.episodes)) {
  if (Number(rawCode.slice(2)) > agMax) continue;
  if (ep.status !== 'done' || ep.en !== 'done' || ep.ar !== 'done') continue;
  const code = rawCode.toLowerCase();
  const file = asrInv.files.find((f) => f.name === ep.source_file
    || f.name.endsWith('/' + ep.source_file));
  if (!file) throw new Error(`AG inventory miss ${rawCode} ${ep.source_file}`);
  const title = ep.source_file.match(/AG\d+_-_(.+?)(?:\[|\.mp4)/)?.[1]
    ?.replace(/_/g, ' ').replace(/!+$/, '!');
  byEra.get('ag').push({
    n: Number(rawCode.slice(2)), code,
    // Filename title is romaji; the cache's translated en/ar win in
    // enforceArabicTitles, this is only a last-resort MT source.
    title: { ...(title ? { en: title } : {}) },
    src: `https://archive.org/download/${asrState.item}/${encodeURIComponent(file.name)}`,
    duration: Math.round(ep.duration), aspect: '4/3',
    subtitles: {
      en: emitSubtitle(code, 'en', join(data, 'asr/en', `${rawCode}.en.srt`)),
      ar: emitSubtitle(code, 'ar', join(data, 'asr/ar', `${rawCode}.ar.srt`)),
    },
  });
}

enforceArabicTitles([...byEra.values()].flat());

const seasons = [];
for (const era of ERAS) {
  const episodes = byEra.get(era.code).sort((a, b) => a.n - b.n);
  if (!episodes.length) continue;
  const season = seasons.length + 1;
  for (const ep of episodes) ep.seasonLabel = era.label;
  writeFileSync(join(root, `src/data/pokemon/s${pad(season)}.js`),
    `// Generated by tools/pokemon-manifest.mjs (${era.code}) — do not hand-edit.\n` +
    `export default ${JSON.stringify({ season, code: era.code, label: era.label, episodes }, null, 1)};\n`);
  seasons.push({ n: season, code: era.code, label: era.label, count: episodes.length });
  console.log(`${era.code}: ${episodes.length} episodes -> s${pad(season)}.js`);
}
for (let s = seasons.length + 1; s <= 30; s++) {
  rmSync(join(root, `src/data/pokemon/s${pad(s)}.js`), { force: true });
}
writeFileSync(join(root, 'src/data/pokemon-seasons.js'),
  `// GENERATED by tools/pokemon-manifest.mjs — do not hand-edit counts.\n` +
  `export const POKEMON_SEASONS = ${JSON.stringify(seasons, null, 2)};\n` +
  `export const POKEMON_LOADERS = {\n` +
  seasons.map((s) => `  ${s.n}: () => import('./pokemon/s${pad(s.n)}.js'),`).join('\n') +
  `\n};\n`);
console.log(`index: ${seasons.length} eras, ` +
  `${seasons.reduce((a, s) => a + s.count, 0)} episodes total`);

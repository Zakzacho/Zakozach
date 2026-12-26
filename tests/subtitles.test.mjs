// Run with: node tests/subtitles.test.mjs
import assert from 'node:assert/strict';
import {
  parseTimestamp, formatTimestamp, parseCues, alignCues, toVtt, validateCues,
} from '../tools/subtitles.mjs';
import {
  SPIES_BLOCKS, SPIES_PENDING_SUBTITLED, buildSpiesBlocks,
} from '../src/data/spies-data.js';

// Timestamps round-trip, SRT comma and VTT dot both parse.
assert.equal(parseTimestamp('00:01:05,120'), 65.12);
assert.equal(parseTimestamp('01:02:03.456'), 3723.456);
assert.equal(parseTimestamp('02:03.500'), 123.5);
assert.equal(parseTimestamp('nonsense'), null);
assert.equal(formatTimestamp(65.12), '00:01:05.120');
assert.equal(formatTimestamp(3723.456), '01:02:03.456');

// SRT parsing skips indices; VTT parsing skips header/NOTE.
const srt = '1\n00:00:01,000 --> 00:00:03,500\nمرحبا\n\n'
  + '2\n00:00:04,000 --> 00:00:06,000\nسطر أول\nسطر ثانٍ\n';
const cues = parseCues(srt);
assert.equal(cues.length, 2);
assert.deepEqual([cues[0].start, cues[0].end], [1, 3.5]);
assert.equal(cues[1].text, 'سطر أول\nسطر ثانٍ');
assert.equal(parseCues(`WEBVTT\nNOTE hi\n\n${toVtt(cues).slice(8)}`).length, 2);

// Offset alignment (S4 calibration shape): -7.6s, clamp/drop at 0.
const shifted = alignCues(
  [{ start: 5, end: 7, text: 'a' }, { start: 10, end: 12, text: 'b' }],
  { offset: -7.6 });
assert.equal(shifted.cues.length, 1);
assert.ok(Math.abs(shifted.cues[0].start - 2.4) < 1e-9);
assert.equal(shifted.warnings.length, 1);
const clamped = alignCues([{ start: 7, end: 9, text: 'a' }], { offset: -7.6 });
assert.equal(clamped.cues[0].start, 0);

// Drift scale multiplies times before the offset.
const scaled = alignCues([{ start: 100, end: 102, text: 'a' }],
  { scale: 1.001, offset: 0.5 });
assert.ok(Math.abs(scaled.cues[0].start - 100.6) < 1e-9);

// Validation catches overlaps/order/coverage problems.
const good = validateCues(cues, 1303.76);
assert.equal(good.ok, true);
assert.equal(good.count, 2);
assert.ok(good.coverage < 0.01);
assert.equal(validateCues([{ start: 5, end: 4, text: 'x' }]).ok, false);
assert.equal(validateCues([{ start: 0, end: 2000, text: 'x' }], 1303.76).ok, false);
assert.equal(validateCues([]).ok, false);

// Original-English data: 28 entries, all in the programme now
// (156 = 128 dubbed + 28 English), badged via original:true, no
// subtitle field until an Arabic file is activated.
assert.equal(SPIES_PENDING_SUBTITLED.length, 28);
assert.ok(SPIES_PENDING_SUBTITLED.every((b) => b.original === true && !b.subtitle));
assert.deepEqual(
  SPIES_PENDING_SUBTITLED.map((b) => b.id),
  [...Array.from({ length: 26 }, (_, i) => `s03e${String(i + 1).padStart(2, '0')}`),
    's04e12', 's04e14']);
for (const b of SPIES_PENDING_SUBTITLED) {
  assert.match(b.url, /^https:\/\/archive\.org\/download\/totally-spies-(s3-english|season-4)\//);
  assert.ok(b.durationSeconds > 1200);
}
assert.equal(SPIES_BLOCKS.length, 156);
assert.equal(SPIES_BLOCKS.filter((b) => b.subtitle).length, 28);
assert.ok(SPIES_BLOCKS.filter((b) => b.subtitle).every((b) => b.original));
assert.equal(SPIES_BLOCKS.filter((b) => b.original).length, 28);
assert.ok(Math.abs(SPIES_BLOCKS.reduce((n, b) => n + b.durationSeconds, 0) - 194511.37) < 0.01);

// Season positions: S3 between S2 and S4, S4 gaps filled in place.
const tag = (b) => `S${b.season}E${b.episode}`;
const at = (t) => SPIES_BLOCKS.findIndex((b) => tag(b) === t);
assert.equal(at('S3E1'), at('S2E26') + 1);
assert.equal(at('S3E26'), at('S4E1') - 1);
assert.equal(at('S4E12'), at('S4E11') + 1);
assert.equal(at('S4E12'), at('S4E13') - 1);
assert.equal(at('S4E14'), at('S4E13') + 1);
assert.equal(at('S4E14'), at('S4E15') - 1);
assert.deepEqual([...new Set(SPIES_BLOCKS.map((b) => b.season))], [1, 2, 3, 4, 5, 6]);
for (const season of [1, 2, 3, 4, 5, 6]) {
  assert.equal(SPIES_BLOCKS.filter((b) => b.season === season).length, 26, `S${season} 26`);
}

// Future Arabic activation attaches the track, count unchanged.
const withAr = buildSpiesBlocks(new Set(['s03e01']));
assert.equal(withAr.length, 156);
assert.equal(withAr[at('S3E1')].subtitle.src, 'subtitles/spies/s03e01.ar.vtt');
assert.ok(!withAr[at('S3E2')].subtitle);

console.log('subtitle tests OK');

// Doraemon Arabic cues: no MT repetition loops / runaway length.
// (Ep04 once shipped a cue repeating one word 15x filling the screen.)
import { readFileSync, readdirSync } from 'node:fs';
const doraDir = new URL('../subtitles/doraemon/', import.meta.url);
for (const name of readdirSync(doraDir).filter((n) => n.endsWith('.ar.vtt'))) {
  const ar = parseCues(readFileSync(new URL(name, doraDir), 'utf8'));
  // Cue counts no longer pair 1:1 with English: balancing
  // (tools/balance-vtt.py) re-segments each language on its own.
  ar.forEach((cue, i) => {
    const text = cue.text.replace(/\s+/g, ' ').trim();
    assert.ok(text.length <= 170, `${name}#${i} cue too long (${text.length})`);
    const words = text.split(' ');
    const counts = {};
    for (const w of words) counts[w] = (counts[w] || 0) + 1;
    const [topWord, topCount] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0] || ['', 0];
    assert.ok(!(topCount >= 6 && topCount / words.length > 0.3 && text.length > 70),
      `${name}#${i} repetition loop: ${topWord} x${topCount}`);
  });
}
console.log('doraemon subtitle stability OK');

// Broadcast English-episode Arabic MT cues (spies/ppg): same
// anti-repetition / runaway-length guard, no English pair needed.
for (const dir of ['spies', 'ppg']) {
  let files = [];
  try { files = readdirSync(new URL(`../subtitles/${dir}/`, import.meta.url)); } catch { files = []; }
  for (const name of files.filter((n) => n.endsWith('.ar.vtt'))) {
    const ar = parseCues(readFileSync(new URL(`../subtitles/${dir}/${name}`, import.meta.url), 'utf8'));
    assert.ok(ar.length > 50, `${dir}/${name} too few cues (${ar.length})`);
    ar.forEach((cue, i) => {
      const text = cue.text.replace(/\s+/g, ' ').trim();
      assert.ok(text.length <= 190, `${dir}/${name}#${i} cue too long (${text.length})`);
      const words = text.split(' ');
      const counts = {};
      for (const w of words) counts[w] = (counts[w] || 0) + 1;
      const [topWord, topCount] = Object.entries(counts).sort((a, b) => b[1] - a[1])[0] || ['', 0];
      assert.ok(!(topCount >= 6 && topCount / words.length > 0.3 && text.length > 70),
        `${dir}/${name}#${i} repetition loop: ${topWord} x${topCount}`);
    });
  }
}
console.log('broadcast subtitle stability OK');

// Every shipped .vtt must be browser-parseable WebVTT: WEBVTT
// header, dot timestamps (SRT comma timings load zero cues in a
// <track> — pokemon-original/ep001 once shipped that way), and
// at least one cue.
{
  const subsRoot = new URL('../subtitles/', import.meta.url);
  let checked = 0;
  for (const dir of readdirSync(subsRoot)) {
    let names = [];
    try { names = readdirSync(new URL(`${dir}/`, subsRoot)); } catch { continue; }
    for (const name of names.filter((n) => n.endsWith('.vtt'))) {
      const text = readFileSync(new URL(`${dir}/${name}`, subsRoot), 'utf8');
      assert.ok(text.startsWith('WEBVTT'), `${dir}/${name} missing WEBVTT header`);
      assert.ok(!/\d{2}:\d{2}:\d{2},\d{3}\s+-->/.test(text),
        `${dir}/${name} has SRT comma timestamps`);
      assert.ok(parseCues(text).length > 0, `${dir}/${name} has no cues`);
      checked += 1;
    }
  }
  assert.ok(checked > 1000, `expected 1000+ vtt files, checked ${checked}`);
  console.log(`all ${checked} vtt files browser-parseable OK`);
}

// Pokémon Original ep001 segmentation: the source arrived as 110
// merged mega-cues (median 10.2s, up to 53s on screen). It is now
// re-segmented to site norms; keep it that way.
for (const lang of ['ar', 'en']) {
  const cues = parseCues(readFileSync(
    new URL(`../subtitles/pokemon-original/ep001.${lang}.vtt`, import.meta.url), 'utf8'));
  assert.ok(cues.length > 300, `ep001.${lang} too few cues (${cues.length})`);
  for (const cue of cues) {
    assert.ok(cue.end - cue.start <= 6,
      `ep001.${lang} cue too long on screen (${(cue.end - cue.start).toFixed(1)}s)`);
    assert.ok(cue.text.replace(/\s+/g, ' ').length <= 52,
      `ep001.${lang} cue text too long`);
  }
}
console.log('pokemon-original ep001 segmentation OK');

// Global balance guard (tools/balance-vtt.py): no cue stays on
// screen over 6s and none carries over 84 characters, in any file.
{
  const subsRoot = new URL('../subtitles/', import.meta.url);
  let checked = 0;
  for (const dir of readdirSync(subsRoot)) {
    let names = [];
    try { names = readdirSync(new URL(`${dir}/`, subsRoot)); } catch { continue; }
    for (const name of names.filter((n) => n.endsWith('.vtt'))) {
      const cues = parseCues(readFileSync(new URL(`${dir}/${name}`, subsRoot), 'utf8'));
      for (const cue of cues) {
        assert.ok(cue.end - cue.start <= 6.01,
          `${dir}/${name} cue on screen ${(cue.end - cue.start).toFixed(1)}s`);
        assert.ok(cue.text.replace(/\s+/g, ' ').length <= 84,
          `${dir}/${name} cue text too long`);
      }
      checked += 1;
    }
  }
  console.log(`all ${checked} vtt files within balance limits OK`);
}

// PPG/Spies carry both tracks like Doraemon/Pokémon: every Arabic
// file has an English sibling with real cues.
for (const dir of ['ppg', 'spies']) {
  const names = readdirSync(new URL(`../subtitles/${dir}/`, import.meta.url));
  for (const name of names.filter((n) => n.endsWith('.ar.vtt'))) {
    const enName = name.replace('.ar.vtt', '.en.vtt');
    assert.ok(names.includes(enName), `${dir}/${enName} missing`);
    const en = parseCues(readFileSync(new URL(`../subtitles/${dir}/${enName}`, import.meta.url), 'utf8'));
    assert.ok(en.length > 50, `${dir}/${enName} too few cues (${en.length})`);
  }
}
console.log('ppg/spies arabic+english tracks OK');

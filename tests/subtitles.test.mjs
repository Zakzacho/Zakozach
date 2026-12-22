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

// Pending subtitled data: 28 entries, all inactive, none in the
// programme yet — the 128 dubbed episodes are byte-for-byte the
// same programme (count, total, order, no subtitle fields).
assert.equal(SPIES_PENDING_SUBTITLED.length, 28);
assert.ok(SPIES_PENDING_SUBTITLED.every((b) => b.active === false));
assert.deepEqual(
  SPIES_PENDING_SUBTITLED.map((b) => b.id),
  [...Array.from({ length: 26 }, (_, i) => `s03e${String(i + 1).padStart(2, '0')}`),
    's04e12', 's04e14']);
for (const b of SPIES_PENDING_SUBTITLED) {
  assert.match(b.url, /^https:\/\/archive\.org\/download\/totally-spies-(s3-english|season-4)\//);
  assert.ok(b.durationSeconds > 1200);
  assert.equal(b.subtitle.src, `subtitles/spies/${b.id}.ar.vtt`);
  assert.equal(b.subtitle.lang, 'ar');
}
assert.equal(SPIES_BLOCKS.length, 128);
assert.ok(SPIES_BLOCKS.every((b) => !b.subtitle));
assert.ok(Math.abs(SPIES_BLOCKS.reduce((n, b) => n + b.durationSeconds, 0) - 157997.51) < 0.01);

// Activation merge: one flag inserts in season position, count and
// loop grow, subtitle rides along; S4 gaps fill in place.
const merged = buildSpiesBlocks(new Set(['s03e01', 's03e26', 's04e12', 's04e14']));
assert.equal(merged.length, 132);
const tag = (b) => `S${b.season}E${b.episode}`;
const at = (t) => merged.findIndex((b) => tag(b) === t);
assert.equal(at('S3E1'), at('S2E26') + 1);
assert.equal(at('S3E26'), at('S4E1') - 1);
assert.equal(at('S4E12'), at('S4E11') + 1);
assert.equal(at('S4E12'), at('S4E13') - 1);
assert.equal(at('S4E14'), at('S4E13') + 1);
assert.equal(at('S4E14'), at('S4E15') - 1);
assert.equal(merged[at('S3E1')].subtitle.src, 'subtitles/spies/s03e01.ar.vtt');
assert.ok(!merged[at('S4E11')].subtitle);
const all = buildSpiesBlocks(new Set(SPIES_PENDING_SUBTITLED.map((b) => b.id)));
assert.equal(all.length, 156);
assert.deepEqual([...new Set(all.map((b) => b.season))], [1, 2, 3, 4, 5, 6]);

console.log('subtitle tests OK');

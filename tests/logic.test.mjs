// Run with: node tests/logic.test.mjs
import assert from 'node:assert/strict';
import {
  escapeHtml, validateComment, resolvePendingComment, commentFlags,
  parseRoute, buildRoute, formatClock, progressPercent, nameHue, sortComments,
  matchesQuery, dayPhase, houseFillPercent, isSlowConnection,
  subtitleTrackState, subtitleStatusKey,
} from '../src/core/logic.js';
import { PROGRAMMES, MAIN_PROGRAMME } from '../src/data/programmes.js';
import { LIBRARY } from '../src/data/catalogue.js';
import { SPIES_BLOCKS, SPIES_EPOCH_MS } from '../src/data/spies-data.js';
import { PPG_BLOCKS } from '../src/data/ppg-data.js';
import ar from '../src/data/i18n/ar.js';
import en from '../src/data/i18n/en.js';
import fr from '../src/data/i18n/fr.js';
import ja from '../src/data/i18n/ja.js';
const i18nResources = { ar: { translation: ar }, en: { translation: en }, fr: { translation: fr }, ja: { translation: ja } };
import { totalDuration, positionAt, guideSlots, upcoming } from '../src/core/broadcast-schedule.js';
import { BROADCAST_BLOCKS, BROADCAST_EPOCH_MS } from '../src/data/broadcast-data.js';

// Escaping covers attributes too.
assert.equal(escapeHtml(`<a href="x">'&`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;');

// Comment validation.
assert.equal(validateComment({ text: '  ' }).ok, false);
assert.equal(validateComment({ name: 'x'.repeat(51), text: 'hi' }).errorKey, 'nameTooLong');
assert.equal(validateComment({ text: 'x'.repeat(501) }).errorKey, 'commentTooLong');
assert.deepEqual(validateComment({ name: ' ', text: ' hi ' }),
  { ok: true, name: null, text: 'hi' });

// Pending lock survives absence from the list, clears once approved.
assert.deepEqual(resolvePendingComment('7', []), { pendingId: '7', approvedId: null });
assert.deepEqual(resolvePendingComment('7', [{ commentId: 7 }]),
  { pendingId: null, approvedId: '7' });

// Admin badge trusts server flags only, never a client-sent id.
assert.equal(commentFlags({ clientId: 'anything' }, null).isAdmin, false);
assert.equal(commentFlags({ isAdmin: true }, null).isAdmin, true);
assert.equal(commentFlags({ commentId: '9' }, '9').isMine, true);
assert.equal(commentFlags({ isMine: true }, null).isMine, true);

// All four languages expose exactly the same keys.
const languages = Object.entries(i18nResources);
const base = new Set(Object.keys(languages[0][1].translation));
for (const [lang, resource] of languages) {
  const keys = new Set(Object.keys(resource.translation));
  assert.deepEqual([...keys].filter((k) => !base.has(k)), [], `${lang} extra keys`);
  assert.deepEqual([...base].filter((k) => !keys.has(k)), [], `${lang} missing keys`);
}


// Version labels must say subtitles, not dubbing: every episode
// version is the Japanese audio plus a subtitle track (Arabic is
// machine-translated), in all four interface languages.
for (const [lang, resource] of languages) {
  for (const key of ['statusArabic', 'statusEnglish', 'badgeDub']) {
    assert.ok(!/دبلجة|\bdub\b|doublage|吹き替え/i.test(resource.translation[key]),
      `${lang}.${key} mislabels subtitles as a dub: ${resource.translation[key]}`);
  }
}

// Honest subtitle status: only a track loaded with cues is 'on'.
// Zero cues (malformed .vtt) or a load error reads unavailable, and
// a still-loading track never flashes unavailable.
assert.equal(subtitleTrackState({ hasSubtitle: false }), 'none');
assert.equal(subtitleTrackState({ hasSubtitle: true }), 'loading');
assert.equal(subtitleTrackState({ hasSubtitle: true, loaded: true, cueCount: 0 }), 'unavailable');
assert.equal(subtitleTrackState({ hasSubtitle: true, error: true }), 'unavailable');
assert.equal(subtitleTrackState({ hasSubtitle: true, loaded: true, cueCount: 110 }), 'available');
assert.equal(subtitleStatusKey('japanese', 'none'), 'statusJapanese');
assert.equal(subtitleStatusKey('english', 'loading'), 'statusSubtitleLoading');
assert.equal(subtitleStatusKey('arabic', 'loading'), 'statusSubtitleLoading');
assert.equal(subtitleStatusKey('english', 'unavailable'), 'statusSubtitleUnavailable');
assert.equal(subtitleStatusKey('arabic', 'unavailable'), 'statusSubtitleUnavailable');
assert.equal(subtitleStatusKey('english', 'available'), 'statusEnglish');
assert.equal(subtitleStatusKey('arabic', 'available'), 'statusArabic');
for (const [lang, resource] of languages) {
  for (const key of ['statusSubtitleLoading', 'statusSubtitleUnavailable', 'originalSeasonSubtitleNote']) {
    assert.ok(resource.translation[key]?.length > 0, `${lang}.${key} missing`);
  }
}

// Broadcast schedule: position, wrap-around, now/next, guide.
const blocks = [
  { title: 'A', url: 'a.mp4', durationSeconds: 100 },
  { title: 'B', url: 'b.mp4', durationSeconds: 50 },
  { title: 'C', url: 'c.mp4', durationSeconds: 200 },
];
const epoch = 1_000_000;
assert.equal(totalDuration(blocks), 350);
assert.equal(positionAt([], epoch, epoch), null);
let pos = positionAt(blocks, epoch, epoch);
assert.deepEqual([pos.index, pos.offsetSec, pos.nextIndex, pos.cycle], [0, 0, 1, 0]);
pos = positionAt(blocks, epoch, epoch + 120_000);
assert.deepEqual([pos.index, pos.offsetSec, pos.remainingSec, pos.nextIndex], [1, 20, 30, 2]);
assert.equal(pos.startMs, epoch + 100_000);
assert.equal(pos.endMs, epoch + 150_000);
// Exactly at a boundary the next block starts.
pos = positionAt(blocks, epoch, epoch + 150_000);
assert.deepEqual([pos.index, pos.offsetSec], [2, 0]);
// Wrap-around: after the archive ends it loops from block 0.
pos = positionAt(blocks, epoch, epoch + 350_000);
assert.deepEqual([pos.index, pos.offsetSec, pos.cycle], [0, 0, 1]);
pos = positionAt(blocks, epoch, epoch + (350 * 3 + 320) * 1000);
assert.deepEqual([pos.index, pos.offsetSec, pos.cycle, pos.nextIndex], [2, 170, 3, 0]);
// Before the epoch clamps to the start.
pos = positionAt(blocks, epoch, epoch - 60_000);
assert.deepEqual([pos.index, pos.offsetSec], [0, 0]);
// Two visitors at the same moment agree exactly.
assert.deepEqual(
  positionAt(blocks, epoch, epoch + 123_456),
  positionAt(blocks, epoch, epoch + 123_456));
// Guide slots cover the window with past/live/upcoming states.
const guide = guideSlots(blocks, epoch, epoch, epoch + 400_000, epoch + 120_000);
assert.deepEqual(guide.map((g) => g.index), [0, 1, 2, 0]);
assert.deepEqual(guide.map((g) => g.state), ['past', 'live', 'upcoming', 'upcoming']);
assert.equal(guide[1].startMs, epoch + 100_000);
assert.equal(guide[1].endMs, epoch + 150_000);
assert.deepEqual(guideSlots([], epoch, epoch, epoch + 1000), []);
// Upcoming starts with the live block.
const up = upcoming(blocks, epoch, epoch + 120_000, 1);
assert.equal(up[0].index, 1);
assert.equal(up[0].state, 'live');
// Seeded sample archive is well-formed and replaceable.
assert.ok(BROADCAST_BLOCKS.length >= 4);
assert.ok(Number.isFinite(BROADCAST_EPOCH_MS));
for (const block of BROADCAST_BLOCKS) {
  assert.match(block.url, /^https:\/\/archive\.org\/download\//);
  assert.ok(block.durationSeconds > 0);
  for (const lang of ['ar', 'en', 'fr', 'ja']) assert.ok(block.title[lang], `${lang} title`);
}

// Programmes: classic is main/default; spies = S1-S6 complete (128 dubbed + 28 English).
assert.equal(MAIN_PROGRAMME.id, 'classic');
assert.equal(MAIN_PROGRAMME.main, true);
assert.deepEqual(PROGRAMMES.map((p) => p.id), ['classic', 'spies', 'ppg', 'angelo', 'titans', 'dcgirls', 'unikitty', 'hero108', 'xiaolin', 'kim', 'pony', 'yinyang']);
assert.equal(PROGRAMMES[2].episodes, 80);
// Powerpuff: all 80 English, all badged «إنجليزي»+CC (original:true)
// with an Arabic subtitle file attached, like the spies English eps.
assert.equal(PPG_BLOCKS.length, 80);
assert.ok(PPG_BLOCKS.every((b) => b.original === true && b.english === true && b.subtitle?.src));
assert.equal(PROGRAMMES[1].episodes, 156);
assert.equal(SPIES_BLOCKS.length, 156);
assert.ok(Number.isFinite(SPIES_EPOCH_MS));
assert.ok(Math.abs(SPIES_BLOCKS.reduce((n, b) => n + b.durationSeconds, 0) - 194511.37) < 0.01);
// Per-season counts/totals and order (S3 + S4E12/E14 original English).
const seasonOf = (b) => Number(b.title.en.match(/S(\d+)E(\d+)/)[1]);
const episodeOf = (b) => Number(b.title.en.match(/S(\d+)E(\d+)/)[2]);
for (const [season, count, total] of [[1, 26, 33292.38], [2, 26, 34376.4], [3, 26, 33892.12], [4, 26, 31549.56], [5, 26, 31485.79], [6, 26, 29915.12]]) {
  const eps = SPIES_BLOCKS.filter((b) => seasonOf(b) === season);
  assert.equal(eps.length, count, `S${season} count`);
  assert.ok(Math.abs(eps.reduce((n, b) => n + b.durationSeconds, 0) - total) < 0.01, `S${season} total`);
  const nums = eps.map(episodeOf);
  assert.deepEqual(nums, [...nums].sort((a, b) => a - b), `S${season} ordered`);
}
assert.equal(SPIES_BLOCKS.filter((b) => b.original).length, 28, 'English originals');
assert.ok(SPIES_BLOCKS.filter((b) => b.original).every((b) => b.subtitle?.src));
assert.ok(SPIES_BLOCKS.filter((b) => !b.original).every((b) => seasonOf(b) !== 3));
assert.equal(new Set(SPIES_BLOCKS.map((b) => b.url)).size, 156, 'no duplicate URLs');
// Season order and boundaries: S1E26 -> S2E1 -> S3E1 ... S3E26 -> S4E1.
assert.deepEqual([...new Set(SPIES_BLOCKS.map(seasonOf))], [1, 2, 3, 4, 5, 6]);
const tag = (b) => b.title.en.match(/S\d+E\d+/)[0];
assert.equal(tag(SPIES_BLOCKS[25]), 'S1E26');
assert.equal(tag(SPIES_BLOCKS[26]), 'S2E1');
assert.equal(tag(SPIES_BLOCKS[51]), 'S2E26');
assert.equal(tag(SPIES_BLOCKS[52]), 'S3E1');
assert.equal(tag(SPIES_BLOCKS[77]), 'S3E26');
assert.equal(tag(SPIES_BLOCKS[78]), 'S4E1');
assert.equal(tag(SPIES_BLOCKS[155]), 'S6E26');
assert.match(SPIES_BLOCKS[26].url, /archive\.org\/download\/jasos1\//);
assert.match(decodeURIComponent(SPIES_BLOCKS[26].url), /- 041 /);
assert.match(decodeURIComponent(SPIES_BLOCKS[51].url), /- 027 /);
SPIES_BLOCKS.forEach((block) => {
  assert.match(block.url, /^https:\/\/archive\.org\/download\//);
  assert.ok(block.durationSeconds > 600);
  for (const lang of ['ar', 'en', 'fr', 'ja']) assert.ok(block.title[lang], `${lang} title`);
  assert.match(block.title.ar, /الموسم \d+ – الحلقة \d{2}/);
});


// 49-improvements pure logic.
assert.deepEqual(parseRoute('#/'), { view: 'home' });
assert.deepEqual(parseRoute('#/live'), { view: 'broadcast' });
assert.deepEqual(parseRoute('#/series/doraemon'), { view: 'series', seriesId: 'doraemon' });
assert.deepEqual(parseRoute('#/watch/doraemon/ep01'),
  { view: 'video', seriesId: 'doraemon', episodeId: 'ep01', time: 0 });
assert.deepEqual(parseRoute('#/nonsense'), { view: 'home' });
assert.equal(buildRoute({ view: 'broadcast' }), '#/live');
assert.equal(buildRoute(parseRoute('#/watch/doraemon/ep01')), '#/watch/doraemon/ep01');
assert.equal(formatClock(0), '0:00');
assert.equal(formatClock(754), '12:34');
assert.equal(formatClock(3725), '1:02:05');
assert.equal(progressPercent(50, 200), 25);
assert.equal(progressPercent(999, 200), 100);
assert.equal(progressPercent(10, 0), 0);
assert.equal(nameHue('Zakaria'), nameHue('Zakaria'));
assert.ok(nameHue('أحمد') >= 0 && nameHue('أحمد') < 360);
const sample = [{ commentId: 1, timestamp: 100 }, { commentId: 2, timestamp: 300 }, { commentId: 3, timestamp: 200 }];
assert.deepEqual(sortComments(sample, 'newest').map((c) => c.commentId), [2, 3, 1]);
assert.deepEqual(sortComments(sample, 'oldest').map((c) => c.commentId), [1, 3, 2]);
assert.deepEqual(sortComments(sample, 'newest', 1).map((c) => c.commentId), [1, 2, 3]);
assert.equal(matchesQuery('دورايمون الحلقة', 'دورا'), true);
assert.equal(matchesQuery('Doraemon', 'xyz'), false);
assert.equal(matchesQuery('anything', ''), true);
assert.equal(dayPhase(6), 'dawn'); assert.equal(dayPhase(12), 'day');
assert.equal(dayPhase(18), 'dusk'); assert.equal(dayPhase(23), 'night');
assert.equal(houseFillPercent(30, 60), 50);
assert.equal(isSlowConnection({ saveData: true }), true);
assert.equal(isSlowConnection({ effectiveType: '2g' }), true);
assert.equal(isSlowConnection({ effectiveType: '4g' }), false);
assert.equal(isSlowConnection(null), false);

// Audit upgrades: Arabic-tolerant search + share-moment route
assert.equal(matchesQuery('الحلقة الأولى دورايمون', 'الحلقه'), true);
assert.equal(matchesQuery('دورايمون', 'دورايم'), true);
assert.equal(matchesQuery('Doraemon episode', 'drmn'), true);
assert.equal(matchesQuery('دورايمون', 'باباي'), false);
assert.deepEqual(parseRoute('#/watch/doraemon/ep01?t=754'),
  { view: 'video', seriesId: 'doraemon', episodeId: 'ep01', time: 754 });
assert.equal(buildRoute({ view: 'video', seriesId: 'doraemon', episodeId: 'ep01', time: 754 }),
  '#/watch/doraemon/ep01?t=754');

console.log('logic tests: all passed');

// Doraemon ep01: one JP file; pure / EN subs / AR machine subs.
{
  const ep = LIBRARY.series[0].episodes[0];
  assert.deepEqual(Object.keys(ep.versions), ['japanese', 'english', 'arabic']);
  for (const v of Object.values(ep.versions)) {
    assert.match(v.src, /^https:\/\//);
    assert.equal(v.id, undefined);
  }
  assert.equal(ep.versions.english.nameKey, 'englishSubtitled');
  assert.equal(ep.versions.arabic.nameKey, 'arabicMachineSubtitled');
  assert.equal(ep.versions.japanese.subtitle, undefined);
  assert.equal(ep.versions.english.src, ep.versions.japanese.src);
  assert.equal(ep.versions.arabic.src, ep.versions.japanese.src);
  assert.match(ep.versions.english.subtitle.src, /ep01\.en\.vtt$/);
  assert.match(ep.versions.arabic.subtitle.src, /ep01\.ar\.vtt$/);
}

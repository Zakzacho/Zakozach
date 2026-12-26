// Pokémon integration: adapter shape must match the unified player
// (same versions contract as Doraemon), seasons stay lazy.
import assert from 'node:assert';
import { adaptPokemonEpisode, loadPokemonSeason, POKEMON_SEASONS, POKEMON_EPISODE_COUNT } from '../src/data/pokemon.js';
import { LIBRARY } from '../src/data/catalogue.js';
import arStrings from '../src/data/i18n/ar.js';
import { existsSync, readFileSync } from 'node:fs';

// Full manifest episode -> 3 versions, subtitles attached.
const ep = adaptPokemonEpisode({
  n: 1, title: { ar: 'أ', en: 'A' }, src: 'https://archive.org/download/x/ep1.mp4',
  duration: 1320, subtitles: { en: 'subtitles/pokemon/s01ep01.en.vtt', ar: 'subtitles/pokemon/s01ep01.ar.vtt' },
}, 1);
assert.equal(ep.id, 's01ep01');
assert.equal(ep.placeholder, false);
assert.deepEqual(Object.keys(ep.versions), ['japanese', 'english', 'arabic']);
assert.equal(ep.versions.japanese.nameKey, 'japaneseOriginal');
assert.equal(ep.versions.english.subtitle.lang, 'en');
assert.equal(ep.versions.arabic.subtitle.lang, 'ar');
assert.equal(ep.versions.arabic.src, ep.versions.japanese.src);
assert.ok(ep.searchText.includes('s01e01'));

// Aliases + missing Arabic subtitle -> version omitted, not broken.
const ep2 = adaptPokemonEpisode({ episode: 7, url: 'https://x/y.mp4', subtitle_en: 'a.vtt' }, 2);
assert.equal(ep2.id, 's02ep07');
assert.deepEqual(Object.keys(ep2.versions), ['japanese', 'english']);

// No src -> placeholder (unavailable row, never reaches player).
assert.equal(adaptPokemonEpisode({ n: 3 }, 1).placeholder, true);

// Catalogue: Pokémon second, after Doraemon, lazy (no eager episodes).
assert.deepEqual(LIBRARY.series.map((s) => s.id), ['doraemon', 'pokemon']);
const pokemon = LIBRARY.series[1];
assert.equal(pokemon.episodes.length, 0);
assert.equal(pokemon.episodeCount, POKEMON_EPISODE_COUNT);
assert.equal(pokemon.versionCount, 3);

// Lazy season load returns adapted, sorted episodes; cached.
const s1 = await loadPokemonSeason(POKEMON_SEASONS[0].n);
assert.equal(s1.length, POKEMON_SEASONS[0].count);
assert.ok(s1.every((e) => e.season === POKEMON_SEASONS[0].n && e.versions.japanese));
assert.equal(await loadPokemonSeason(POKEMON_SEASONS[0].n), s1);
// Milestone 1 real data: 5 eras, 612 available episodes (SM002
// removed at the owner's request), every one
// with 3 versions and both subtitle files present on disk.
assert.deepEqual(POKEMON_SEASONS.map((s) => [s.code, s.count]),
  [['ag', 50], ['xy', 136], ['sm', 145], ['jn', 147], ['hz', 134]]);
assert.equal(POKEMON_EPISODE_COUNT, 612);
// Arabic UI purity: card + era names + every episode title must be
// pure Arabic script (no Latin letters) in Arabic.
assert.ok(!/[A-Za-z]/.test(arStrings['series.pokemon.title']));
assert.ok(!/[A-Za-z]/.test(arStrings['series.pokemon.description']));
for (const s of POKEMON_SEASONS) {
  assert.ok(s.label.ar && !/[A-Za-z]/.test(s.label.ar), `era ${s.code} label`);
  const eps = await loadPokemonSeason(s.n);
  assert.equal(eps.length, s.count);
  for (const ep of eps) {
    assert.ok(ep.title?.ar, `${ep.code} missing Arabic title`);
    assert.ok(!/[A-Za-z]/.test(ep.title.ar),
      `${ep.code} Arabic title has Latin: ${ep.title.ar}`);
    // One hero name (آش, the dominant form) and Western digits,
    // matching the UI numbering; no Eastern Arabic digits.
    assert.ok(!/ساتوشي/.test(ep.title.ar),
      `${ep.code} Arabic title mixes ساتوشي with آش: ${ep.title.ar}`);
    assert.ok(!/[٠-٩]/.test(ep.title.ar),
      `${ep.code} Arabic title has Eastern digits: ${ep.title.ar}`);
    assert.ok(ep.seasonLabel?.ar && !/[A-Za-z]/.test(ep.seasonLabel.ar),
      `${ep.code} season label`);
    assert.equal(ep.placeholder, false, ep.code);
    assert.deepEqual(Object.keys(ep.versions), ['japanese', 'english', 'arabic'], ep.code);
    for (const lang of ['english', 'arabic']) {
      const sub = ep.versions[lang].subtitle.src;
      assert.ok(existsSync(new URL('../' + sub, import.meta.url)), sub);
      assert.ok(readFileSync(new URL('../' + sub, import.meta.url), 'utf8').startsWith('WEBVTT'), sub);
    }
  }
}
console.log('pokemon.test.mjs OK (612 episodes, 5 eras)');

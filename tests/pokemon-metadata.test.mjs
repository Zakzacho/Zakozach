// Pokémon metadata structure: chronological eras, counts and
// per-episode status must stay consistent, and the metadata file
// must never carry a video source or any URL.
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  POKEMON_ERA_METADATA,
  POKEMON_METADATA_TOTALS,
  pokemonEpisodeMetadata,
} from '../src/data/pokemon-metadata.js';
import { POKEMON_SEASONS, POKEMON_EPISODE_COUNT } from '../src/data/pokemon.js';

// Chronological era order, older eras included.
assert.deepEqual(POKEMON_ERA_METADATA.map((e) => e.code),
  ['os', 'ag', 'dp', 'bw', 'xy', 'sm', 'jn', 'hz']);
assert.deepEqual(POKEMON_ERA_METADATA.map((e) => e.total),
  [276, 193, 191, 142, 140, 146, 147, 134]);

// Totals: 1369 numbered episodes = 612 on-site + 754 missing + 3 unaired.
assert.deepEqual(POKEMON_METADATA_TOTALS,
  { total: 1369, onSite: 612, missing: 754, unaired: 3, specials: 1 });

// On-site counts must match the playable catalogue exactly.
assert.equal(POKEMON_METADATA_TOTALS.onSite, POKEMON_EPISODE_COUNT);
for (const season of POKEMON_SEASONS) {
  const era = POKEMON_ERA_METADATA.find((e) => e.code === season.code);
  assert.ok(era, season.code);
  assert.equal(
    era.total - era.missing.length - era.unaired.length,
    season.count,
    season.code,
  );
}

// Per-episode expansion: numbering, codes and known statuses.
const byCode = (era) =>
  Object.fromEntries(pokemonEpisodeMetadata(era).map((e) => [e.code, e.status]));
assert.equal(pokemonEpisodeMetadata('os').length, 276);
assert.equal(byCode('os').os001, 'missing');
assert.equal(byCode('os').os276, 'missing');
assert.equal(byCode('ag').ag050, 'on-site');
assert.equal(byCode('ag').ag051, 'missing');
assert.equal(byCode('ag').ag101, 'unaired');
assert.equal(byCode('ag').ag193, 'missing');
assert.equal(byCode('dp').dp191, 'missing');
assert.equal(byCode('bw').bw023, 'unaired');
assert.equal(byCode('bw').bw024, 'unaired');
assert.equal(byCode('bw').bw142, 'missing');
assert.equal(byCode('xy').xy012, 'missing');
assert.equal(byCode('xy').xy043, 'missing');
assert.equal(byCode('xy').xy046, 'missing');
assert.equal(byCode('xy').xyz021, 'missing');
assert.equal(byCode('sm').sm002, 'missing'); // removed at owner's request
assert.equal(byCode('sm').sm146, 'on-site');
assert.equal(byCode('jn').jn147, 'on-site');
assert.equal(byCode('hz').hz134, 'on-site');
assert.deepEqual(pokemonEpisodeMetadata('nope'), []);

// Every era: missing/unaired are disjoint and inside 1..total,
// Arabic labels are pure Arabic script (site UI rule).
for (const era of POKEMON_ERA_METADATA) {
  const seen = new Set();
  for (const n of [...era.missing, ...era.unaired]) {
    assert.ok(n >= 1 && n <= era.total, `${era.code} ${n}`);
    assert.ok(!seen.has(n), `${era.code} duplicate ${n}`);
    seen.add(n);
  }
  assert.ok(era.label.ar && !/[A-Za-z]/.test(era.label.ar), era.code);
}

// Metadata only: no URLs, no source fields, no archive identifiers.
const source = readFileSync(
  new URL('../src/data/pokemon-metadata.js', import.meta.url), 'utf8');
assert.ok(!/https?:\/\//.test(source), 'metadata must not contain URLs');
assert.ok(!/\bsrc\s*:/.test(source), 'metadata must not contain src fields');

console.log('pokemon-metadata.test.mjs OK (8 eras, 1369 episodes: ' +
  '612 on-site, 754 missing, 3 unaired, 1 special)');

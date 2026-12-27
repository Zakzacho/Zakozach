// Pokémon: second series, scalable to many seasons/episodes.
// Only this tiny index loads eagerly; each season's episode list is a
// separate lazy chunk (dynamic import), fetched when its season is
// opened (or deep-linked). Season modules are generated from the
// data-phase manifests (~/workspace/pokemon/*/manifest.json) by
// tools/pokemon-manifest.mjs — see that file for the accepted shape.
// Era modules (AG/XY/SM/JN/HZ) are generated from the completed
// data phases; unavailable episodes are omitted, never placeholders.
import { POKEMON_SEASONS, POKEMON_LOADERS } from './pokemon-seasons.js';

export { POKEMON_SEASONS };
export const POKEMON_EPISODE_COUNT =
  POKEMON_SEASONS.reduce((sum, s) => sum + (s.count || 0), 0);

const pad = (n) => String(n).padStart(2, '0');
const COVER = {
  cover: 'covers/optimized/pokemon-800.svg',
  coverLarge: 'covers/optimized/pokemon-1280.svg',
  coverFallback: 'covers/optimized/pokemon-800.svg',
};

// Accept the field spellings a manifest may plausibly use, so the
// data phase never has to match this file exactly.
const pick = (obj, keys) => keys.map((k) => obj?.[k]).find((v) => v != null && v !== '');

/**
 * Normalise one manifest episode into the exact shape the unified
 * player + library already consume for Doraemon:
 * { id, n, season, title, description, cover…, versions: {
 *     japanese, english (+en subtitle), arabic (+ar subtitle) } }
 * Versions with no subtitle file are omitted; an episode with no
 * video src is `placeholder: true` and renders unavailable.
 */
export function adaptPokemonEpisode(raw, season) {
  const n = Number(pick(raw, ['n', 'episode', 'number', 'ep'])) || 0;
  const id = pick(raw, ['id']) ?? `s${pad(season)}ep${pad(n)}`;
  const src = pick(raw, ['src', 'url', 'video', 'file', 'archive_url', 'archiveUrl']);
  const duration = Number(pick(raw, ['duration', 'duration_seconds', 'durationSeconds', 'length'])) || undefined;
  const aspect = pick(raw, ['aspect']) ?? '4/3';
  const subs = raw.subtitles ?? raw.subs ?? {};
  const subEn = pick(subs, ['en', 'english']) ?? pick(raw, ['subtitle_en', 'sub_en', 'en_subtitle']);
  const subAr = pick(subs, ['ar', 'arabic']) ?? pick(raw, ['subtitle_ar', 'sub_ar', 'ar_subtitle']);
  const base = { duration, aspect, ...(src ? { src } : {}),
    ...(raw.playlist ? { playlist: raw.playlist } : {}) };
  const versions = raw.versions ?? {
    japanese: { nameKey: 'japaneseOriginal', ...base },
    ...(subEn ? { english: { nameKey: 'englishSubtitled', ...base,
      subtitle: { src: subEn, lang: 'en', label: 'English' } } } : {}),
    ...(subAr ? { arabic: { nameKey: 'arabicMachineSubtitled', ...base,
      subtitle: { src: subAr, lang: 'ar', label: 'العربية (آلية)' } } } : {}),
  };
  const title = pick(raw, ['title', 'titles', 'name']);
  const description = pick(raw, ['description', 'descriptions', 'synopsis']);
  const titleText = typeof title === 'object' && title
    ? Object.values(title).join(' ') : (title ?? '');
  return {
    id, n, season, title, description,
    code: raw.code, seasonLabel: raw.seasonLabel,
    placeholder: !src && !raw.playlist,
    ...COVER,
    ...(raw.cover ? { cover: raw.cover } : {}),
    // Player poster differs from the library cover (owner request
    // 2026-12-27): Original Series episodes open on this artwork
    // inside the player, while cards keep the sunset cover.
    ...(season === 0
      ? { playerCover: 'covers/pokemon-original-player.svg' } : {}),
    versions,
    searchText: `${titleText} ${id} ${raw.code ?? ''} s${pad(season)}e${pad(n)} ${n} ${pad(n)}`,
  };
}

const cache = new Map();
export function loadPokemonSeason(season) {
  if (!cache.has(season)) {
    const load = POKEMON_LOADERS[season];
    cache.set(season, !load ? Promise.resolve([])
      : load().then((mod) => {
          const manifest = mod.default ?? mod;
          const list = manifest.episodes ?? manifest.items ?? manifest.entries ?? [];
          return list.map((raw) => adaptPokemonEpisode(raw, season))
            .sort((a, b) => a.n - b.n);
        }).catch((error) => { cache.delete(season); throw error; }));
  }
  return cache.get(season);
}

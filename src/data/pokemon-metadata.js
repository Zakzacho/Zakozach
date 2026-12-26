// Pokémon era / episode METADATA ONLY — no video sources, no URLs.
//
// Why this is not wired into the playable catalogue
// (src/data/pokemon.js + pokemon-seasons.js):
//   * The catalogue contract is "unavailable episodes are omitted,
//     never placeholders": every listed episode must be playable and
//     carry an Arabic title plus en/ar subtitle files (enforced by
//     tests/pokemon.test.mjs). Metadata-only episodes have none of
//     that, so listing them would break the player/library contract.
//   * Inserting the older eras ahead of AG would renumber the
//     existing seasons (AG is season 1, XY season 2, …) and break
//     existing deep links and subtitle paths.
//
// So the full chronological structure lives here as data: era names,
// episode codes/numbering, counts, and per-episode status. When a
// licensed/owned source and titles/subtitles exist for an era, it can
// be promoted into the playable catalogue through the normal
// data-phase manifest flow (tools/pokemon-manifest.mjs).
//
// Status values: 'on-site' (in the playable catalogue),
// 'missing' (aired, not on the site), 'unaired' (never aired as a
// complete episode).
//
// Audit date: 2026-12-24.

const range = (from, to) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i);

// Chronological era structure. `missing` / `unaired` list episode
// numbers within the era; every other numbered episode is on-site.
// `codeOverrides` maps an era-local number to its established code
// where the prefix changes mid-era (XY -> XY&Z).
export const POKEMON_ERA_METADATA = [
  {
    code: 'os',
    label: {
      ar: 'السلسلة الأصلية',
      en: 'Original Series',
      fr: 'Série originale',
      ja: 'ポケットモンスター',
    },
    // Indigo League + Orange Islands + Johto.
    total: 276,
    missing: range(1, 276),
    unaired: [],
    specials: [
      { code: 'mewtwo-returns', status: 'missing' },
    ],
  },
  {
    code: 'ag',
    label: {
      ar: 'الجيل المتقدم',
      en: 'Advanced Generation',
      fr: 'Génération avancée',
      ja: 'アドバンスジェネレーション',
    },
    total: 193,
    // AG001-AG050 are on the site; AG101 was never aired.
    missing: range(51, 193).filter((n) => n !== 101),
    unaired: [101],
    specials: [],
  },
  {
    code: 'dp',
    label: {
      ar: 'الماس واللؤلؤ',
      en: 'Diamond & Pearl',
      fr: 'Diamant et Perle',
      ja: 'ダイヤモンド&パール',
    },
    total: 191,
    missing: range(1, 191),
    unaired: [],
    specials: [],
  },
  {
    code: 'bw',
    label: {
      ar: 'أفضل الأمنيات',
      en: 'Best Wishes / Black & White',
      fr: 'Noir et Blanc',
      ja: 'ベストウイッシュ',
    },
    total: 142,
    // Includes Episode N and Decolore Adventure.
    // BW023/BW024 were never aired as complete episodes.
    missing: range(1, 142).filter((n) => n !== 23 && n !== 24),
    unaired: [23, 24],
    specials: [],
  },
  {
    code: 'xy',
    label: {
      ar: 'إكس واي',
      en: 'XY',
      fr: 'XY',
      ja: 'XY',
    },
    total: 140,
    // XY012, XY043, XY046 and XY&Z021 (era-local 114).
    missing: [12, 43, 46, 114],
    unaired: [],
    codeOverrides: { 114: 'xyz021' },
    specials: [],
  },
  {
    code: 'sm',
    label: {
      ar: 'الشمس والقمر',
      en: 'Sun & Moon',
      fr: 'Soleil et Lune',
      ja: 'サン＆ムーン',
    },
    total: 146,
    // SM002 removed at the owner's request (2026-12-26): its title
    // names a guardian deity. The list jumps ep001 -> ep003.
    missing: [2],
    unaired: [],
    specials: [],
  },
  {
    code: 'jn',
    label: {
      ar: 'رحلات',
      en: 'Journeys',
      fr: 'Les Voyages',
      ja: 'ポケットモンスター（2019）',
    },
    total: 147,
    missing: [],
    unaired: [],
    specials: [],
  },
  {
    code: 'hz',
    label: {
      ar: 'آفاق',
      en: 'Horizons',
      fr: 'Horizons',
      ja: 'ポケットモンスター（2023）',
    },
    total: 134,
    missing: [],
    unaired: [],
    specials: [],
  },
];

const pad3 = (n) => String(n).padStart(3, '0');

/**
 * Expand one era into per-episode metadata rows:
 * [{ era, n, code, status }] for n = 1..total, in order.
 * Specials are not numbered episodes; read them from era.specials.
 */
export function pokemonEpisodeMetadata(eraCode) {
  const era = POKEMON_ERA_METADATA.find((e) => e.code === eraCode);
  if (!era) return [];
  const missing = new Set(era.missing);
  const unaired = new Set(era.unaired);
  return range(1, era.total).map((n) => ({
    era: era.code,
    n,
    code: era.codeOverrides?.[n] ?? `${era.code}${pad3(n)}`,
    status: unaired.has(n) ? 'unaired'
      : missing.has(n) ? 'missing' : 'on-site',
  }));
}

/** Aggregate counts across all eras (numbered episodes only). */
export const POKEMON_METADATA_TOTALS = POKEMON_ERA_METADATA.reduce(
  (acc, era) => ({
    total: acc.total + era.total,
    onSite: acc.onSite + era.total - era.missing.length - era.unaired.length,
    missing: acc.missing + era.missing.length,
    unaired: acc.unaired + era.unaired.length,
    specials: acc.specials + era.specials.length,
  }),
  { total: 0, onSite: 0, missing: 0, unaired: 0, specials: 0 },
);

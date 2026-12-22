// «الجاسوسات» (Totally Spies!) — Arabic-dubbed season 1, complete and
// ordered 01-26, hosted on Internet Archive (item 1-05_20251029,
// MP4 852x480). Durations are exact from the Archive metadata API.
// Loaded lazily only when the programmes menu/switch needs it, so the
// home and classic routes never download this data. Future seasons:
// append verified episodes here in order (seasons 2-6 Arabic uploads
// were audited unreliable on 2026-12-22 — duplicates/renames — so
// they are deliberately not included yet).
export const SPIES_EPOCH_MS = Date.UTC(2026, 11, 21, 23, 0, 0); // 2026-12-22 00:00 Africa/Algiers

const EPISODES = [
  ['A Thing For Musicians', 1274.13],
  ['Queen For A Day', 1284.67],
  ['The New Jerry', 1281.54],
  ['The Get Away', 1281.04],
  ['The Eraser', 1280.88],
  ['Stuck In The Middle Ages With You', 1280.33],
  ['Abductions', 1280.88],
  ['Child\'s Play', 1282.17],
  ['The Fugitives', 1281.88],
  ['Model Citizens', 1280.88],
  ['Spy Gladiators', 1282.13],
  ['Silicon Valley Girls', 1280.92],
  ['Passion Patties', 1280.92],
  ['Shrinking', 1262.13],
  ['Aliens', 1282.92],
  ['Wild Style', 1281.96],
  ['The Black Widows', 1281.58],
  ['Evil Boyfriend', 1281.88],
  ['Game Girls', 1281.96],
  ['Spy vs. Spy', 1281.92],
  ['Do You Believe in Magic', 1280.83],
  ['Malled', 1280.92],
  ['Soul Collector', 1281],
  ['Man or Machine', 1280.79],
  ['Ice Man Cometh', 1281.08],
  ['A Spy Is Born, Part 1', 1281.04],
];

const file = (n) => 'https://archive.org/download/1-05_20251029/'
  + encodeURIComponent(`الجاسوسات الجزء 1 الحلقة ${String(n).padStart(2, '0')}.mp4`);

export const SPIES_BLOCKS = EPISODES.map(([en, durationSeconds], i) => ({
  title: {
    ar: `الجاسوسات – الحلقة ${String(i + 1).padStart(2, '0')}`,
    en: `Totally Spies! S1E${i + 1} – ${en}`,
    fr: `Totally Spies! S1E${i + 1} – ${en}`,
    ja: `トータリー・スパイズ！ S1E${i + 1} – ${en}`,
  },
  url: file(i + 1),
  durationSeconds,
}));

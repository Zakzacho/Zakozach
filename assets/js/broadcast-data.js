// Darnafull broadcast archive — THE file to edit when adding real blocks.
//
// How to replace the sample blocks with Zakaria's own archive:
//   1. Upload each day to Internet Archive as one item, e.g.
//      "darnafull-day01" containing day01-block1.mp4 … day01-block8.mp4
//      (MP4 H.264 + AAC, max 480p, 700–1000 kbps, Fast Start if possible).
//   2. Replace BROADCAST_BLOCKS below with one entry per block, in order:
//        { title: { ar: 'اليوم 01 – الكتلة 1', en: 'Day 01 – Block 1',
//                   fr: 'Jour 01 – Bloc 1', ja: '1日目 – ブロック1' },
//          url: 'https://archive.org/download/darnafull-day01/day01-block1.mp4',
//          durationSeconds: 10800 }
//      durationSeconds MUST be the file's exact length in seconds, or
//      visitors will drift apart. (Archive.org metadata API:
//      https://archive.org/metadata/<item> lists each file's length.)
//   3. Set BROADCAST_EPOCH_MS once to the launch moment (block 1 start).
//      Never change it afterwards, or the whole schedule shifts.
//   4. To add a new day later, just append its blocks; the archive loops
//      from the start when it ends. An empty BROADCAST_BLOCKS shows the
//      elegant «قريبًا / Coming soon» state instead of the player.
//
// The blocks below are SAMPLE placeholders: public-domain vintage cartoons
// hosted on Internet Archive (320×240, ~512 kbps — old-TV flavour), used
// only so the broadcast section works end-to-end before the real archive
// arrives. Durations verified via the archive.org metadata API and every
// file verified to answer HTTP 206 range requests (seekable mid-file).

// Sample epoch: 2026-12-21 00:00 Africa/Algiers (UTC+1).
export const BROADCAST_EPOCH_MS = Date.UTC(2026, 11, 20, 23, 0, 0);

export const BROADCAST_BLOCKS = [
  {
    title: {
      ar: 'سوبرمان: العالم المجنون (1941)',
      en: 'Superman: The Mad Scientist (1941)',
      fr: 'Superman : Le Savant fou (1941)',
      ja: 'スーパーマン：マッド・サイエンティスト (1941)',
    },
    url: 'https://archive.org/download/superman_1941/superman_1941_512kb.mp4',
    durationSeconds: 620.78,
  },
  {
    title: {
      ar: 'باباي رئيسًا (1956)',
      en: 'Popeye for President (1956)',
      fr: 'Popeye président (1956)',
      ja: 'ポパイ大統領 (1956)',
    },
    url: 'https://archive.org/download/Popeye_forPresident/Popeye_forPresident_512kb.mp4',
    durationSeconds: 370.3,
  },
  {
    title: {
      ar: 'بيتي بوب والجد (1935)',
      en: 'Betty Boop and Grampy (1935)',
      fr: 'Betty Boop et Grand-père (1935)',
      ja: 'ベティ・ブープとおじいちゃん (1935)',
    },
    url: 'https://archive.org/download/bb_and_grampy/bb_and_grampy_512kb.mp4',
    durationSeconds: 418.59,
  },
  {
    title: {
      ar: 'سوبرمان: الوحوش الميكانيكية (1941)',
      en: 'Superman: The Mechanical Monsters (1941)',
      fr: 'Superman : Les Monstres mécaniques (1941)',
      ja: 'スーパーマン：機械モンスター (1941)',
    },
    url: 'https://archive.org/download/superman_the_mechanical_monsters/superman_the_mechanical_monsters_512kb.mp4',
    durationSeconds: 614.88,
  },
  {
    title: {
      ar: 'باباي الوطني (1957)',
      en: 'Patriotic Popeye (1957)',
      fr: 'Popeye patriote (1957)',
      ja: '愛国ポパイ (1957)',
    },
    url: 'https://archive.org/download/popeye_patriotic_popeye/popeye_patriotic_popeye_512kb.mp4',
    durationSeconds: 363.16,
  },
  {
    title: {
      ar: 'بيتي بوب: بياض الثلج (1933)',
      en: 'Betty Boop: Snow White (1933)',
      fr: 'Betty Boop : Blanche-Neige (1933)',
      ja: 'ベティ・ブープ：白雪姫 (1933)',
    },
    url: 'https://archive.org/download/bb_snow_white/bb_snow_white_512kb.mp4',
    durationSeconds: 424.08,
  },
];

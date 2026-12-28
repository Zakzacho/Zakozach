// «محاربو الشياولين» (Xiaolin Showdown, 2003) — broadcast
// programme, ordered first-to-last: 52 episodes, 3 seasons
// (13 + 26 + 13). S1E01-S1E04 in Arabic dub from Archive item
// xiaolin-showdown_20261013 (files 01.mp4-04.mp4, 1280x720; the
// .ia.mp4 duplicates are not used — note 03.ia.mp4 is only
// 854x480 while 03.mp4 is 720p). The remaining 48 episodes in
// original English from Archive item
// xiaolin-showdown-full-series-tubi-rip (1280x720, .ia.mp4
// duplicates likewise skipped), badged «إنجليزي» via
// english/original flags, each with an Arabic-only subtitle
// track at subtitles/xiaolin/<id>.ar.vtt (id = sXXeYY).
// S2E14/S2E16 are swapped in the English source item, so those
// two slots take each other's file, matched by episode title:
// S2E14 «The Emperor Scorpion Strikes Back» plays the file named
// S02E16 - Screams of the Siren, and S2E16 «Screams of the
// Siren» plays the file named S02E14 - The Emperor Scorpion
// Strikes Back (durations below are those of the file played).
// Durations exact from the Archive metadata API. Loaded lazily
// like spies-data/ppg-data.
// Loop: 18:15:23.27 (4 dubbed + 48 English).
export const XIAOLIN_EPOCH_MS = Date.UTC(2026, 11, 21, 23, 0, 0); // 2026-12-22 00:00 Africa/Algiers

const DUB_ITEM = 'xiaolin-showdown_20261013';
const EN_ITEM = 'xiaolin-showdown-full-series-tubi-rip';

// [lang, season, episode, englishTitle, archiveFile, durationSeconds]
// lang 'ar' = Arabic dub (no flags/subtitle); 'en' = original
// English (english + original flags, Arabic subtitle track).
const ROWS = [
  ['ar', 1, 1, 'The Journey of a Thousand Miles', '01.mp4', 1209.2],
  ['ar', 1, 2, 'Like a Rock', '02.mp4', 1203],
  ['ar', 1, 3, 'Tangled Web', '03.mp4', 1315.71],
  ['ar', 1, 4, 'Katnapped', '04.mp4', 1256.39],
  ['en', 1, 5, 'Shen Yi Bu', 'Xiaolin Showdown_S01E05_S01_E05 - Shen Yi Bu.mp4', 1268.53],
  ['en', 1, 6, 'Chameleon', 'Xiaolin Showdown_S01E06_S01_E06 - Chameleon.mp4', 1264.35],
  ['en', 1, 7, 'Ring of the Nine Dragons', 'Xiaolin Showdown_S01E07_S01_E07 - Ring of the Nine Dragons.mp4', 1265.77],
  ['en', 1, 8, 'Night of the Sapphire Dragon', 'Xiaolin Showdown_S01E08_S01_E08 - Night of the Sapphire Dragon.mp4', 1270.87],
  ['en', 1, 9, 'My Homey Omi', 'Xiaolin Showdown_S01E09_S01_E09 - My Homey Omi.mp4', 1265.7],
  ['en', 1, 10, 'Big as Texas', 'Xiaolin Showdown_S01E10_S01_E10 - Big as Texas.mp4', 1270.94],
  ['en', 1, 11, 'Royal Rumble', 'Xiaolin Showdown_S01E11_S01_E11 - Royal Rumble.mp4', 1271.52],
  ['en', 1, 12, 'Mala Mala Jong', 'Xiaolin Showdown_S01E12_S01_E12 - Mala Mala Jong.mp4', 1272.5],
  ['en', 1, 13, 'In the Flesh', 'Xiaolin Showdown_S01E13_S01_E13 - In the Flesh.mp4', 1271.78],
  ['en', 2, 1, 'Days Past', 'Xiaolin Showdown_S02E01_S02_E01 - Days Past.mp4', 1265.6],
  ['en', 2, 2, 'Citadel of Doom', 'Xiaolin Showdown_S02E02_S02_E02 - Citadel of Doom.mp4', 1299.95],
  ['en', 2, 3, 'The Shard of Lightning', 'Xiaolin Showdown_S02E03_S02_E03 - The Shard of Lightning.mp4', 1257.36],
  ['en', 2, 4, 'The Crystal Glasses', 'Xiaolin Showdown_S02E04_S02_E04 - The Crystal Glasses.mp4', 1248.37],
  ['en', 2, 5, 'Pandatown', 'Xiaolin Showdown_S02E05_S02_E05 - Pandatown.mp4', 1264.35],
  ['en', 2, 6, 'Sizing Up Omi', 'Xiaolin Showdown_S02E06_S02_E06 - Sizing Up Omi.mp4', 1236.46],
  ['en', 2, 7, 'Enter the Dragon', 'Xiaolin Showdown_S02E07_S02_E07 - Enter the Dragon.mp4', 1263.98],
  ['en', 2, 8, 'The Sands of Time', 'Xiaolin Showdown_S02E08_S02_E08 - The Sands of Time.mp4', 1270.15],
  ['en', 2, 9, 'Hear Some Evil, Do Some Evil', 'Xiaolin Showdown_S02E09_S02_E09 - Hear Some Evil, Do Some Evil.mp4', 1259.89],
  ['en', 2, 10, 'Dreamscape', 'Xiaolin Showdown_S02E10_S02_E10 - Dreamscape.mp4', 1274.24],
  ['en', 2, 11, 'Master Monk Guan', 'Xiaolin Showdown_S02E11_S02_E11 - Master Monk Guan.mp4', 1263.4],
  ['en', 2, 12, 'The Evil Within', 'Xiaolin Showdown_S02E12_S02_E12 - The Evil Within.mp4', 1266.9],
  ['en', 2, 13, 'The Deep Freeze', 'Xiaolin Showdown_S02E13_S02_E13 - The Deep Freeze.mp4', 1262.35],
  ['en', 2, 14, 'The Emperor Scorpion Strikes Back', 'Xiaolin Showdown_S02E16_S02_E16 - Screams of the Siren.mp4', 1271.9], // swapped file, see header
  ['en', 2, 15, 'The Black Vipers', 'Xiaolin Showdown_S02E15_S02_E15 - The Black Vipers.mp4', 1271.45],
  ['en', 2, 16, 'Screams of the Siren', 'Xiaolin Showdown_S02E14_S02_E14 - The Emperor Scorpion Strikes Back.mp4', 1266.95], // swapped file, see header
  ['en', 2, 17, 'The Return of Pandabubba', 'Xiaolin Showdown_S02E17_S02_E17 - The Return of Pandabubba.mp4', 1271.87],
  ['en', 2, 18, 'The Last Temptation of Raimundo', 'Xiaolin Showdown_S02E18_S02_E18 - The Last Temptation of Raimundo.mp4', 1250.58],
  ['en', 2, 19, 'The Year of the Green Monkey', 'Xiaolin Showdown_S02E19_S02_E19 - The Year of the Green Monkey.mp4', 1271.62],
  ['en', 2, 20, 'The Demon Seed', 'Xiaolin Showdown_S02E20_S02_E20 - The Demon Seed.mp4', 1263.56],
  ['en', 2, 21, 'The New Order', 'Xiaolin Showdown_S02E21_S02_E21 - The New Order.mp4', 1274.38],
  ['en', 2, 22, 'The Apprentice', 'Xiaolin Showdown_S02E22_S02_E22 - The Apprentice.mp4', 1270.32],
  ['en', 2, 23, 'Something Jermaine', 'Xiaolin Showdown_S02E23_S02_E23 - Something Jermaine.mp4', 1270.99],
  ['en', 2, 24, 'Dangerous Minds', 'Xiaolin Showdown_S02E24_S02_E24 - Dangerous Minds.mp4', 1235.32],
  ['en', 2, 25, 'Judging Omi (Part 1)', 'Xiaolin Showdown_S02E25_S02_E25 - Judging Omi (Pt_ 1).mp4', 1269.95],
  ['en', 2, 26, 'Saving Omi (Part 2)', 'Xiaolin Showdown_S02E26_S02_E26 - Saving Omi (Pt_ 2).mp4', 1286.43],
  ['en', 3, 1, 'Finding Omi', 'Xiaolin Showdown_S03E01_S03_E01 - Finding Omi.mp4', 1278.03],
  ['en', 3, 2, 'Bird of Paradise', 'Xiaolin Showdown_S03E02_S03_E02 - Bird of Paradise.mp4', 1249.63],
  ['en', 3, 3, 'The Life and Times of Hannibal Roy Bean', 'Xiaolin Showdown_S03E03_S03_E03 - The Life and Times of Hannibal Roy Bean.mp4', 1273.73],
  ['en', 3, 4, 'Omi Town', 'Xiaolin Showdown_S03E04_S03_E04 - Omi Town.mp4', 1272.1],
  ['en', 3, 5, 'Treasure of the Blind Swordsman', 'Xiaolin Showdown_S03E05_S03_E05 - Treasure of the Blind Swordsman.mp4', 1275.73],
  ['en', 3, 6, 'Oil in the Family', 'Xiaolin Showdown_S03E06_S03_E06 - Oil in the Family.mp4', 1275.61],
  ['en', 3, 7, 'Master Monk Guan Returns', 'Xiaolin Showdown_S03E07_S03_E07 - Master Monk Guan Returns.mp4', 1271.27],
  ['en', 3, 8, 'The Dream Stalker', 'Xiaolin Showdown_S03E08_S03_E08 - The Dream Stalker.mp4', 1276.75],
  ['en', 3, 9, 'Chucky Choo', 'Xiaolin Showdown_S03E09_S03_E09 - Chucky Choo.mp4', 1252.02],
  ['en', 3, 10, 'Wu Got the Power', 'Xiaolin Showdown_S03E10_S03_E10 - Wu Got the Power.mp4', 1246.24],
  ['en', 3, 11, 'Hannibal\'s Revenge', 'Xiaolin Showdown_S03E11_S03_E11 - Hannibal\'s Revenge.mp4', 1243.75],
  ['en', 3, 12, 'Time After Time (Part 1)', 'Xiaolin Showdown_S03E12_S03_E12 - Time After Time (Pt_ 1).mp4', 1262.1],
  ['en', 3, 13, 'Time After Time (Part 2)', 'Xiaolin Showdown_S03E13_S03_E13 - Time After Time (Pt_ 2).mp4', 1231.73],
];

const pad = (n) => String(n).padStart(2, '0');

export const XIAOLIN_BLOCKS = ROWS.map(([lang, season, episode, title, file, durationSeconds]) => {
  const label = `S${season}E${pad(episode)} – ${title}`;
  const id = `s${pad(season)}e${pad(episode)}`;
  return {
    season,
    episode,
    title: {
      ar: `محاربو الشياولين – ${label}`,
      en: `Xiaolin Showdown ${label}`,
      fr: `Xiaolin Showdown ${label}`,
      ja: `シャオリン・ショーダウン ${label}`,
    },
    url: 'https://archive.org/download/'
      + (lang === 'ar' ? DUB_ITEM : EN_ITEM) + '/'
      + encodeURIComponent(file),
    durationSeconds,
    ...(lang === 'en'
      ? {
          english: true, // Arabic-subs pill eligibility
          original: true, // drives the «إنجليزي»+CC badge in guide and now/next card
          subtitle: { src: `subtitles/xiaolin/${id}.ar.vtt`, lang: 'ar', label: 'العربية' },
        }
      : {}),
  };
});

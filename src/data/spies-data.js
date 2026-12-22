// «الجاسوسات» (Totally Spies!) — Arabic dub, ordered first-to-last:
// season 1 complete (26, Archive item 1-05_20251029), then seasons
// 4 (24/26 — eps 12/14 do not exist in Arabic), 5 (26) and 6 (26)
// deduplicated/reordered from item totally-spies-s5 after a visual
// audit on 2026-12-22 (seasons 2-3 do not exist in Arabic there;
// files so named were duplicates/renames of other seasons). Total
// 102 episodes. Durations are exact from the Archive metadata API.
// Loaded lazily only when the programmes menu/switch needs it, so the
// home and classic routes never download this data.
export const SPIES_EPOCH_MS = Date.UTC(2026, 11, 21, 23, 0, 0); // 2026-12-22 00:00 Africa/Algiers

// [season, [[episode, englishTitle, file, durationSeconds], ...]]
// Season 1 files are named by episode number in its own item; the
// later seasons keep their (misleading) source file names from the
// mega-item — the season/episode numbers here are the audited truth.
const SEASONS = [
  [1, [
    [1, 'A Thing For Musicians', null, 1274.13],
    [2, 'Queen For A Day', null, 1284.67],
    [3, 'The New Jerry', null, 1281.54],
    [4, 'The Get Away', null, 1281.04],
    [5, 'The Eraser', null, 1280.88],
    [6, 'Stuck In The Middle Ages With You', null, 1280.33],
    [7, 'Abductions', null, 1280.88],
    [8, 'Child\'s Play', null, 1282.17],
    [9, 'The Fugitives', null, 1281.88],
    [10, 'Model Citizens', null, 1280.88],
    [11, 'Spy Gladiators', null, 1282.13],
    [12, 'Silicon Valley Girls', null, 1280.92],
    [13, 'Passion Patties', null, 1280.92],
    [14, 'Shrinking', null, 1262.13],
    [15, 'Aliens', null, 1282.92],
    [16, 'Wild Style', null, 1281.96],
    [17, 'The Black Widows', null, 1281.58],
    [18, 'Evil Boyfriend', null, 1281.88],
    [19, 'Game Girls', null, 1281.96],
    [20, 'Spy vs. Spy', null, 1281.92],
    [21, 'Do You Believe in Magic', null, 1280.83],
    [22, 'Malled', null, 1280.92],
    [23, 'Soul Collector', null, 1281],
    [24, 'Man or Machine', null, 1280.79],
    [25, 'Ice Man Cometh', null, 1281.08],
    [26, 'A Spy Is Born, Part 1', null, 1281.04],
  ]],
  [4, [
    [1, 'The Dream Teens', 'S02E01.mp4', 1103.04],
    [2, 'Futureshock!', 'S02E11.mp4', 1253.62],
    [3, 'I Hate The Eighties', 'S02E16.mp4', 1172.54],
    [4, 'The O.P', 'S02E17.mp4', 1020.45],
    [5, 'Alex Gets Schooled', 'S04E20.mp4', 1254.08],
    [6, 'Mime Your Own Business', 'S02E02.mp4', 1178.32],
    [7, 'Attack Of The 50 Foot Mandy', 'S02E20.mp4', 1261.17],
    [8, 'Evil Jerry', 'S02E18.mp4', 1300.11],
    [9, '0067', 'S04E23.mp4', 1268.44],
    [10, 'Arnold The Great', 'S02E21.mp4', 1125.54],
    [11, 'Mani Maniac Much', 'S02E03.mp4', 1285.68],
    [13, 'Evil Bouquets Are Sooo Passe', 'S02E04.mp4', 1010.56],
    [15, 'Sis KaBOOM Bah!', 'S02E06.mp4', 1291.0],
    [16, 'Evil Ice Cream Man Much', 'S02E05.mp4', 1063.16],
    [17, 'Beauty Is Skin Deep', 'S02E07.mp4', 1170.28],
    [18, 'Spies In Space', 'S02E12.mp4', 1153.52],
    [19, 'Spy Soccer', 'S02E09.mp4', 1241.39],
    [20, 'Spies On The Farm', 'S02E10.mp4', 1175.07],
    [21, 'The Suavest', 'S04E10.mp4', 1252.12],
    [22, 'Like, So Totally Not Spies, Part 1', 'S02E08.mp4', 1230.12],
    [23, 'Like, So Totally Not Spies, Part 2', 'S04E09.mp4', 1282.07],
    [24, 'Totally Busted, Part 1', 'S02E13.mp4', 1267.21],
    [25, 'Totally Busted, Part 2', 'S02E14.mp4', 1294.58],
    [26, 'Totally Busted, Part 3', 'S02E15.mp4', 1273.75],
  ]],
  [5, [
    [1, 'Evil Graduation', 'S03E01.mp4', 1276.19],
    [2, 'Evil Roomate', 'S03E02.mp4', 1270.18],
    [3, 'Evil Professor', 'S03E03.mp4', 1282.16],
    [4, 'The Granny', 'S03E04.mp4', 1088.51],
    [5, 'Another Evil Boyfriend', 'S03E05.mp4', 835.15],
    [6, 'Return of Geraldine', 'S03E06.mp4', 1116.12],
    [7, 'Evil Sorority', 'S03E07.mp4', 1299.52],
    [8, 'Evil Gymnasts', 'S03E08.mp4', 1293.52],
    [9, 'Evil Pizza Guys', 'S03E09.mp4', 1293.52],
    [10, 'Evil Shoe Designer', 'S03E10.mp4', 1085.52],
    [11, 'Virtual Stranger', 'S03E11.mp4', 1256.11],
    [12, 'WHOOPersize Me!', 'S03E12.mp4', 1273.1],
    [13, 'Evil Hotel', 'S03E13.mp4', 1165.11],
    [14, 'Totally Mystery Much', 'S03E14.mp4', 1199.13],
    [15, 'Evil Sushi Chef', 'S03E15.mp4', 1300.53],
    [16, 'Miss Spirit Fingers', 'S03E16.mp4', 1246.31],
    [17, 'Mime World', 'S03E17.mp4', 1254.11],
    [18, 'Evil Mascot', 'S03E18.mp4', 1235.12],
    [19, 'The Show Must Go On... Or Else', 'S03E19.mp4', 1176.09],
    [20, 'Zero to Hero', 'S03E20.mp4', 1073.11],
    [21, 'WHOOP-tastic', 'S03E21.mp4', 1223.72],
    [22, 'So Totally Not Groove-y', 'S03E22.mp4', 1259.1],
    [23, 'Ho-Ho-Oh-No! Winter Holiday Special', 'S03E23.mp4', 1173.12],
    [24, 'Totally Icky', 'S03E24.mp4', 1243.52],
    [25, 'Totally Dunzo Part 1', 'S03E25.mp4', 1282.11],
    [26, 'Totally Dunzo Part 2', 'S03E26.mp4', 1285.11],
  ]],
  [6, [
    [1, 'The Anti-Social Network', 'S06E01.mp4', 1264.68],
    [2, 'Nine Lives', 'S06E12.mp4', 1261.82],
    [3, 'Vide-O-No!', 'S06E20.mp4', 1116.08],
    [4, 'Super Mega Dance Party, Yo!', 'S06E21.mp4', 1188.12],
    [5, 'Pageant Problems', 'S06E22.mp4', 1237.72],
    [6, 'Grabbing The Bully By The Horns', 'S06E23.mp4', 1094.76],
    [7, 'The Wedding Crashers', 'S06E24.mp4', 1213.23],
    [8, 'Celebrity Swipe', 'S06E25.mp4', 986.8],
    [9, 'Super Sweet Cupcake Company', 'S06E26.mp4', 1209.43],
    [10, 'The Dusk of Dawn', 'S06E02.mp4', 944.83],
    [11, 'Dog Show Showdown!', 'S06E03.mp4', 1153.39],
    [12, 'Mandy Doll Mania!', 'S06E04.mp4', 1163.63],
    [13, 'Evil Ice Skater!', 'S06E05.mp4', 1186.99],
    [14, 'Inferior Designer', 'S06E06.mp4', 1286.4],
    [15, 'WOOHP Ahoy!', 'S06E07.mp4', 1149.8],
    [16, 'Trent Goes Wild!', 'S06E08.mp4', 1115.88],
    [17, 'Little Dude', 'S06E09.mp4', 1000.7],
    [18, 'Totally Switched Again', 'S06E10.mp4', 1262.46],
    [19, 'Clowning Around', 'S06E11.mp4', 1291.44],
    [20, 'Astro-Not', 'S06E13.mp4', 1064.68],
    [21, 'Baddies On A Blimp', 'S06E17.mp4', 1074.2],
    [22, 'Jungle Boogie', 'S06E15.mp4', 874.88],
    [23, 'Danger TV', 'S06E16.mp4', 1159.08],
    [24, 'Solo Spies', 'S06E14.mp4', 1062.83],
    [25, 'Totally Versailles Part 1', 'S06E18.mp4', 1256.83],
    [26, 'Totally Versailles Part 2', 'S06E19.mp4', 1294.46],
  ]],
];

const s1File = (n) => 'https://archive.org/download/1-05_20251029/'
  + encodeURIComponent(`الجاسوسات الجزء 1 الحلقة ${String(n).padStart(2, '0')}.mp4`);
const megaFile = (name) => `https://archive.org/download/totally-spies-s5/${name}`;

export const SPIES_BLOCKS = SEASONS.flatMap(([season, episodes]) =>
  episodes.map(([episode, en, file, durationSeconds]) => ({
    title: {
      ar: `الموسم ${season} – الحلقة ${String(episode).padStart(2, '0')}`,
      en: `Totally Spies! S${season}E${episode} – ${en}`,
      fr: `Totally Spies! S${season}E${episode} – ${en}`,
      ja: `トータリー・スパイズ！ S${season}E${episode} – ${en}`,
    },
    url: file ? megaFile(file) : s1File(episode),
    durationSeconds,
  })));

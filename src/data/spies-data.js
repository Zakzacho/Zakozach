// «الجاسوسات» (Totally Spies!) — Arabic dub, ordered first-to-last:
// season 1 complete (26, Archive item 1-05_20251029), season 2
// complete (26, Archive item jasos1 files 027-052 — old ART Teenz
// broadcast recordings with the channel logo burned in, approved by
// Zakaria; file order is NOT episode order, so episodes were
// frame-matched against the English season and reordered to the
// official order on 2026-12-22: E1=file 041, E26=file 027,
// E20/E21=files 048/047, the rest sequential), then seasons
// 4 (24/26 — eps 12/14 do not exist in Arabic), 5 (26) and 6 (26)
// deduplicated/reordered from item totally-spies-s5 after a visual
// audit on 2026-12-22 (season 3 does not exist in Arabic there;
// files so named were duplicates/renames of other seasons). Total
// 128 episodes. Durations are exact from the Archive metadata API.
// Loaded lazily only when the programmes menu/switch needs it, so the
// home and classic routes never download this data.
export const SPIES_EPOCH_MS = Date.UTC(2026, 11, 21, 23, 0, 0); // 2026-12-22 00:00 Africa/Algiers

// [season, [[episode, englishTitle, file, durationSeconds], ...]]
// Season 1 files are named by episode number in its own item;
// season 2 entries carry their full jasos1 path prefixed 'jasos1:';
// the later seasons keep their (misleading) source file names from
// the mega-item — the season/episode numbers here are audited truth.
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
  [2, [
    [1, 'Starstruck', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 041 [HQ] الجاسوسات .ج2. - 041 (By mimi99).mp4', 1322.33],
    [2, 'I Want My Mummy', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 028 [HQ] الجاسوسات .ج2. - 028 (By QaTaRi).mp4', 1326.08],
    [3, 'Evil Hair Salon', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 029 [VHS] الجاسوسات .ج2. - 029 (By QaTaRi).mp4', 1322.76],
    [4, 'The Yuck Factor', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 030 [HQ] الجاسوسات .ج2. - 030 (By QaTaRi).mp4', 1326.04],
    [5, 'It\'s How You Play the Game', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 031 [HQ] الجاسوسات .ج2. - 031 (By QaTaRi).mp4', 1326.04],
    [6, 'Here Comes the Sun', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 032 [HQ] الجاسوسات .ج2. - 032 (By QaTaRi).mp4', 1326.2],
    [7, 'Green with N.V.', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 033 [HQ] الجاسوسات .ج2. - 033 (By QaTaRi).mp4', 1326.04],
    [8, 'Boy Bands Will Be Boy Bands', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 034 [HQ] الجاسوسات .ج2. - 034 (By QaTaRi).mp4', 1325.08],
    [9, 'I, Dude', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 035 [HQ] الجاسوسات .ج2. - 035 (By QaTaRi).mp4', 1326.08],
    [10, 'Mommies Dearest', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 036 [HQ] الجاسوسات .ج2. - 036 (By QaTaRi).mp4', 1325.04],
    [11, 'Zooney World', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 037 [HQ] الجاسوسات .ج2. - 037 (By QaTaRi).mp4', 1326.08],
    [12, 'First Brat', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 038 [HQ] الجاسوسات .ج2. - 038 (By QaTaRi).mp4', 1325.0],
    [13, 'W.O.W.', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 039 [HQ] الجاسوسات .ج2. - 039 (By mimi99).mp4', 1324.54],
    [14, 'Stark Raving Mad', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 040 [HQ] الجاسوسات .ج2. - 040 (By mimi99).mp4', 1322.68],
    [15, 'S.P.I.', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 042 [HQ] الجاسوسات .ج2. - 042 (By mimi99).mp4', 1325.49],
    [16, 'Animal World', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 043 [HQ] الجاسوسات .ج2. - 043 (By mimi99).mp4', 1324.12],
    [17, 'Nature Nightmare', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 044 [HQ] الجاسوسات .ج2. - 044 (By QaTaRi).mp4', 1325.96],
    [18, 'Alex Quits', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 045 [HQ] الجاسوسات .ج2. - 045 (By QaTaRi).mp4', 1324.96],
    [19, 'Totally Switched', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 046 [HQ] الجاسوسات .ج2. - 046 (By QaTaRi).mp4', 1314.0],
    [20, 'The Elevator', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 048 [HQ] الجاسوسات .ج2. - 048 (By QaTaRi).mp4', 1326.0],
    [21, 'Ski Trip', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 047 [HQ] الجاسوسات .ج2. - 047 (By QaTaRi).mp4', 1325.16],
    [22, 'Matchmaker', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 049 [HQ] الجاسوسات .ج2. - 049 (By QaTaRi).mp4', 1320.2],
    [23, 'Brain Drain', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 050 [HQ] الجاسوسات .ج2. - 050 (By QaTaRi).mp4', 1325.4],
    [24, 'Fashion Faux Pas', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 051 [HQ] الجاسوسات .ج2. - 051 (By QaTaRi).mp4', 1326.08],
    [25, 'Toying Around', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 052 [HQ] الجاسوسات .ج2. - 052 (By QaTaRi).mp4', 1326.0],
    [26, 'A Spy Is Born, Part 2', 'jasos1:الجاسوسات الجزء الثاني/Totally Spies .S2. - 027 [HQ] الجاسوسات .ج2. - 027 (By QaTaRi).mp4', 1263.04],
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
const jasosFile = (path) => 'https://archive.org/download/jasos1/'
  + path.split('/').map(encodeURIComponent).join('/');

export const SPIES_BLOCKS = SEASONS.flatMap(([season, episodes]) =>
  episodes.map(([episode, en, file, durationSeconds]) => ({
    title: {
      ar: `الموسم ${season} – الحلقة ${String(episode).padStart(2, '0')}`,
      en: `Totally Spies! S${season}E${episode} – ${en}`,
      fr: `Totally Spies! S${season}E${episode} – ${en}`,
      ja: `トータリー・スパイズ！ S${season}E${episode} – ${en}`,
    },
    url: !file ? s1File(episode)
      : file.startsWith('jasos1:') ? jasosFile(file.slice(7)) : megaFile(file),
    durationSeconds,
  })));

// «الجاسوسات» (Totally Spies!) — Arabic dub, ordered first-to-last:
// season 1 complete (26, Archive item 1-05_20251029), season 2
// complete (26, Archive item jasos1 files 027-052 — old ART Teenz
// broadcast recordings with the channel logo burned in, approved by
// Zakaria; file order is NOT episode order, so episodes were
// frame-matched against the English season and reordered to the
// official order on 2026-12-22: E1=file 041, E26=file 027,
// E20/E21=files 048/047, the rest sequential), then seasons
// 4 (24/26 dubbed — eps 12/14 do not exist in Arabic), 5 (26) and
// 6 (26) deduplicated/reordered from item totally-spies-s5 after a
// visual audit on 2026-12-22 (season 3 does not exist in Arabic
// there; files so named were duplicates/renames of other seasons).
// The 28 episodes with no Arabic dub (season 3 + S4E12/E14) joined
// on 2026-12-23 in their original English at Zakaria's decision,
// badged «إنجليزي» in the guide; an Arabic subtitle file can still
// be attached per episode later (see subtitles/spies/README.md).
// Total 156 episodes — seasons 1-6 complete, 26 each, loop
// 54:01:51. Durations are exact from the Archive metadata API.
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

// --- Original-English episodes (no Arabic dub exists) --------------
// Season 3: item totally-spies-s3-english, MP4 640x480 derivatives of
// MKVs that carry an embedded English subtitle track with native cue
// timings (sync measured 2026-12-22: median speech-onset offset
// +23/+77/-99ms across the episode — no systematic shift or drift),
// so an Arabic file built on those timings (tools/subtitles.mjs
// template) is frame-true. Episode numbers follow the item's DVD
// order; titles/durations are exact from the Archive metadata API.
// S4E12/E14: item totally-spies-season-4, MP4 480x360, no embedded
// track; external English timings align at a calibrated -7.6s offset
// (drift <=100ms; re-confirm before attaching Arabic subtitles).
// [season, episode, englishTitle, archiveFile, durationSeconds]
const ENGLISH_ORIGINAL = [
  [3, 1, 'Physics 101 Much', 'S03x01 Totally Spies - Physics 101 Much.mp4', 1303.76],
  [3, 2, 'Freaky Circus Much', 'S03x02 Totally Spies - Freaky Circus Much.mp4', 1303.76],
  [3, 3, 'Computer Creep Much', 'S03x03 Totally Spies - Computer Creep Much.mp4', 1303.76],
  [3, 4, 'Space Much', 'S03x04 Totally Spies - Space Much.mp4', 1303.76],
  [3, 5, 'Morphing Is Sooo 1987', 'S03x05 Totally Spies - Morphing Is Sooo 1987.mp4', 1303.76],
  [3, 6, 'Evil Coffee Shop Much', 'S03x06 Totally Spies - Evil Coffee Shop Much.mp4', 1303.76],
  [3, 7, 'Forward to the Past', 'S03x07 Totally Spies - Forward to the Past.mp4', 1294.96],
  [3, 8, 'Planet of the Hunks', 'S03x08 Totally Spies - Planet of the Hunks.mp4', 1303.76],
  [3, 9, 'Super Nerd Much', 'S03x09 Totally Spies - Super Nerd Much.mp4', 1303.76],
  [3, 10, 'The Incredible Bulk', 'S03x10 Totally Spies - The Incredible Bulk.mp4', 1303.76],
  [3, 11, 'Dental More Like Mental', 'S03x11 Totally Spies - Dental More Like Mental.mp4', 1303.76],
  [3, 12, 'Escape From WOOHP Island', 'S03x12 Totally Spies - Escape From WOOHP Island.mp4', 1303.76],
  [3, 13, 'Scam Camp Much', 'S03x13 Totally Spies - Scam Camp Much.mp4', 1303.76],
  [3, 14, 'Evil G.L.A.D.I.S. Much', 'S03x14 Totally Spies - Evil G.L.A.D.I.S. Much.mp4', 1303.76],
  [3, 15, 'Super Agent Much', 'S03x15 Totally Spies - Super Agent Much.mp4', 1303.76],
  [3, 16, 'Evil Airlines Much', 'S03x16 Totally Spies - Evil Airlines Much.mp4', 1303.76],
  [3, 17, 'Creepy Crawly Much', 'S03x17 Totally Spies - Creepy Crawly Much.mp4', 1303.76],
  [3, 18, 'Truth or Scare', 'S03x18 Totally Spies - Truth or Scare.mp4', 1303.76],
  [3, 19, 'Feng Shui Is Like Sooo Passe', 'S03x19 Totally Spies - Feng Shui Is Like Sooo Passe.mp4', 1303.76],
  [3, 20, 'Evil Valentine\'s Day', 'S03x20 Totally Spies - Evil Valentine\'s Day.mp4', 1304.24],
  [3, 21, 'Halloween', 'S03x21 Totally Spies - Halloween.mp4', 1304.24],
  [3, 22, 'Power Yoga Much', 'S03x22 Totally Spies - Power Yoga Much.mp4', 1304.24],
  [3, 23, 'Head Shrinker Much', 'S03x23 Totally Spies - Head Shrinker Much.mp4', 1304.24],
  [3, 24, 'Evil Promotion Much I', 'S03x24 Totally Spies - Evil Promotion Much I.mp4', 1304.04],
  [3, 25, 'Evil Promotion Much II', 'S03x25 Totally Spies - Evil Promotion Much II.mp4', 1304.24],
  [3, 26, 'Evil Promotion Much III', 'S03x26 Totally Spies - Evil Promotion Much III.mp4', 1304.24],
  [4, 12, 'Déjà Cruise', 'Totally Spies S04 E12 Deja Cruise.mp4', 1311.25],
  [4, 14, 'Evil Heiress Much?', 'Totally Spies S04 E14 Evil Heiress Much.mp4', 1310.49],
];

// Arabic-subtitle switch: these episodes already play in English;
// listing an id here (e.g. 's03e01') once its file exists at
// subtitles/spies/<id>.ar.vtt attaches the Arabic track and swaps
// a tiny CC hint inside the «إنجليزي» badge. Nothing else changes.
export const ACTIVE_SUBTITLES = new Set([
  's03e01',
  's03e02',
  's03e03',
  's03e04',
  's03e05',
  's03e06',
  's03e07',
  's03e08',
  's03e09',
  's03e10',
  's03e11',
  's03e12',
  's03e13',
  's03e14',
  's03e15',
  's03e16',
  's03e17',
  's03e18',
  's03e19',
  's03e20',
  's03e21',
  's03e22',
  's03e23',
  's03e24',
  's03e25',
  's03e26',
  's04e12',
  's04e14',
]);

const subtitleId = (season, episode) =>
  `s${String(season).padStart(2, '0')}e${String(episode).padStart(2, '0')}`;

function makeBlock(season, episode, en, url, durationSeconds, subtitle = null) {
  return {
    season,
    episode,
    title: {
      ar: `الموسم ${season} – الحلقة ${String(episode).padStart(2, '0')}`,
      en: `Totally Spies! S${season}E${episode} – ${en}`,
      fr: `Totally Spies! S${season}E${episode} – ${en}`,
      ja: `トータリー・スパイズ！ S${season}E${episode} – ${en}`,
    },
    url,
    durationSeconds,
    ...(subtitle ? { subtitle } : {}),
  };
}

const pendingUrl = (season, file) => 'https://archive.org/download/'
  + `${season === 3 ? 'totally-spies-s3-english' : 'totally-spies-season-4'}/`
  + encodeURIComponent(file);

// All 28 original-English entries (for tooling and tests). They
// carry no subtitle field until an Arabic file is activated above;
// `original: true` drives the «إنجليزي» badge.
export const SPIES_ENGLISH_ORIGINAL = ENGLISH_ORIGINAL.map(
  ([season, episode, en, file, durationSeconds]) => {
    const id = subtitleId(season, episode);
    return {
      ...makeBlock(season, episode, en, pendingUrl(season, file), durationSeconds),
      original: true,
      id,
      subtitleActive: ACTIVE_SUBTITLES.has(id),
    };
  });
// Back-compat alias for subtitle tooling/tests.
export const SPIES_PENDING_SUBTITLED = SPIES_ENGLISH_ORIGINAL;

// Programme blocks: dubbed seasons + the 28 original-English
// episodes, merged in (season, episode) order — S3 lands between
// S2 and S4, S4E12/E14 in their places: 156 episodes, S1-S6 full.
export function buildSpiesBlocks(activeSubtitles = ACTIVE_SUBTITLES) {
  const dubbed = SEASONS.flatMap(([season, episodes]) =>
    episodes.map(([episode, en, file, durationSeconds]) => makeBlock(
      season, episode, en,
      !file ? s1File(episode)
        : file.startsWith('jasos1:') ? jasosFile(file.slice(7)) : megaFile(file),
      durationSeconds)));
  const english = SPIES_ENGLISH_ORIGINAL.map(({ id, subtitleActive, ...block }) => (
    activeSubtitles.has(id)
      ? {
          ...block,
          subtitle: { src: `subtitles/spies/${id}.ar.vtt`, lang: 'ar', label: 'العربية' },
          subtitles: {
            ar: { src: `subtitles/spies/${id}.ar.vtt`, lang: 'ar', label: 'العربية' },
            en: { src: `subtitles/spies/${id}.en.vtt`, lang: 'en', label: 'English (machine)' },
          },
        }
      : block));
  return [...dubbed, ...english]
    .sort((a, b) => a.season - b.season || a.episode - b.episode);
}

export const SPIES_BLOCKS = buildSpiesBlocks();

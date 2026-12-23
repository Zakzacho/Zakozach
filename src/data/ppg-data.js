// «فتيات القوة» (The Powerpuff Girls, 1998) — third broadcast
// programme, ordered first-to-last. Arabic dub: episodes 1-23 as
// numbered by their Archive sources (items fataiat_alqua_* plus
// videoplayback_20260425 for ep 1; 640x480, mixed broadcast
// recordings with channel logos burned in — CN بالعربية /
// السومرية kids — and ep 20 is a single segment, ~10 min). No
// Arabic-dub files beyond ep 23 were found on Archive (searched
// 2026-12-23), so the rest plays in original English, badged
// «إنجليزي» like «الجاسوسات»: from S2E11 to S6E13 plus the two
// specials (Christmas, Rule!!!) at the end, from item
// the-powerpuff-girls-1998-the-complete-series (635x480 MPEG4,
// file name rebuilt from season/episode/title below). The Arabic
// numbering is the source's own and was not frame-matched episode
// by episode, so the Arabic/English seam at ep 23/24 is probable,
// not audited. Total 80 blocks, loop 29:02:49. Durations exact
// from the Archive metadata API. Loaded lazily like spies-data.
export const PPG_EPOCH_MS = Date.UTC(2026, 11, 21, 23, 0, 0);

// ['ar', sourceEpisode, item, file, seconds] |
// ['en', season, episode|'S1', englishTitle, seconds]
const ROWS = [
  ['ar', 1, 'videoplayback_20260425', 'videoplayback.mp4', 1049.54],
  ['ar', 2, 'fataiat_alqua_02', 'fataiat_alqua_02.mp4', 1218.13],
  ['ar', 3, 'fataiat_alqua_04', 'fataiat_alqua_04.mp4', 1211.0],
  ['ar', 4, 'fataiat_alqua_03', 'fataiat_alqua_03.mp4', 1185.54],
  ['ar', 5, 'fataiat_alqua_05', 'fataiat_alqua_05.mp4', 1338.75],
  ['ar', 6, 'fataiat_alqua_06', 'fataiat_alqua_06.mp4', 1305.38],
  ['ar', 7, 'fataiat_alqua_07', 'fataiat_alqua_07.mp4', 1138.58],
  ['ar', 8, 'fataiat_alqua_08', 'fataiat_alqua_08.mp4', 1241.67],
  ['ar', 9, 'fataiat_alqua_09', 'fataiat_alqua_09.mp4', 1182.04],
  ['ar', 10, 'fataiat_alqua_10', 'fataiat_alqua_10.mp4', 1338.38],
  ['ar', 11, 'fataiat_alqua_11', 'fataiat_alqua_11.mp4', 1135.71],
  ['ar', 12, 'fataiat_alqua_12', 'fataiat_alqua_12.mp4', 1103.0],
  ['ar', 13, 'fataiat_alqua_13', 'fataiat_alqua_13.mp4', 1246.42],
  ['ar', 14, 'fataiat_alqua_14', 'fataiat_alqua_14.mp4', 1052.21],
  ['ar', 15, 'fataiat_alqua_16', 'fataiat_alqua_16.mp4', 1092.13],
  ['ar', 16, 'fataiat_alqua_15', 'fataiat_alqua_15.mp4', 1326.92],
  ['ar', 17, 'fataiat_alqua_17', 'fataiat_alqua_17.mp4', 1259.04],
  ['ar', 18, 'fataiat_alqua_18', 'fataiat_alqua_18.mp4', 1328.83],
  ['ar', 19, 'fataiat_alqua_20', 'fataiat_alqua_20.mp4', 1064.92],
  ['ar', 20, 'fataiat_alqua_19', 'fataiat_alqua_19.mp4', 618.38],
  ['ar', 21, 'fataiat_alqua_21', 'fataiat_alqua_21.mp4', 1333.34],
  ['ar', 22, 'fataiat_alqua_22', 'fataiat_alqua_22.mp4', 1427.79],
  ['ar', 23, 'fataiat_alqua_23', 'fataiat_alqua_23.mp4', 1170.71],
  ['en', 2, '11', 'Twisted Sister - Cover Up', 1279.83],
  ['en', 2, '12', 'Speed Demon - Mojo Jonesin', 1345.34],
  ['en', 2, '13', 'Something’s a Ms. - Slumbering with the Enemy', 1466.15],
  ['en', 3, '01', 'Fallen Arches - The Mane Event', 1440.19],
  ['en', 3, '02', 'Town and Out - Child Fearing', 1229.5],
  ['en', 3, '03', 'Criss Cross Crisis', 1196.13],
  ['en', 3, '04', 'Bubblevision - Bought and Scold', 1344.17],
  ['en', 3, '05', 'Gettin’ Twiggy With It - Cop Out', 1144.83],
  ['en', 3, '06', 'Jewel of the Aisle - Super Zeroes', 1459.09],
  ['en', 3, '07', 'Three Girls and a Monster - Monkey See, Doggy Two', 1197.85],
  ['en', 3, '08', 'Candy Is Dandy - Catastrophe', 1355.2],
  ['en', 3, '09', 'Hot Air Buffoon - Ploys R’ Us', 1436.85],
  ['en', 3, '10', 'Helter Shelter - Power Lunch', 1248.45],
  ['en', 3, '11', 'Powerprof.', 1156.8],
  ['en', 3, '12', 'The Headsucker’s Moxy - Equal Fights', 1449.6],
  ['en', 3, '13', 'Moral Decay - Meet the Beat Alls', 1542.71],
  ['en', 4, '01', 'Film Flam', 1272.26],
  ['en', 4, '02', 'All Chalked Up', 1151.24],
  ['en', 4, '03', 'Get Back Jojo', 1304.92],
  ['en', 4, '04', 'Him Diddle Riddle', 1208.49],
  ['en', 4, '05', 'Members Only', 1314.05],
  ['en', 4, '06', 'Knock It Off', 1255.57],
  ['en', 4, '07', 'Superfriends', 1327.18],
  ['en', 4, '08', 'Nano of the North', 1232.94],
  ['en', 4, '09', 'Stray Bullet', 1375.94],
  ['en', 4, '10', 'Forced Kin', 1258.57],
  ['en', 4, '11', 'Keen on Keane - Not So Awesome Blossom', 1372.08],
  ['en', 4, '12', 'Power-Noia', 1277.04],
  ['en', 4, '13', 'Nuthin’ Special - Neighbor Hood', 1379.41],
  ['en', 5, '01', 'Monstra-City - Shut the Pup Up', 1383.61],
  ['en', 5, '02', 'I See a Funny Cartoon in Your Future - Octi-Gone', 1370.35],
  ['en', 5, '03', 'Toast of the Town - Divide and Conquer', 1340.19],
  ['en', 5, '04', 'Burglar Alarmed - Shotgun Wedding', 1334.68],
  ['en', 5, '05', 'Save Mojo - Substitute Creature', 1347.77],
  ['en', 5, '06', 'See Me, Feel Me, Gnomey', 1379.86],
  ['en', 5, '07', 'The Boys Are Back in Town', 1350.48],
  ['en', 5, '08', 'Pee Pee G’s - Boy Toys', 1342.45],
  ['en', 5, '09', 'Seed No Evil - City of Clipsville', 1337.6],
  ['en', 5, '10', 'Lying Around the House - Bubble Boy', 1377.28],
  ['en', 5, '11', 'A Documentary - Girls Gone Mild', 1352.79],
  ['en', 5, '12', 'Curses - Bang for Your Buck', 1343.46],
  ['en', 5, '13', 'Silent Treatment - Sweet ‘n’ Sour', 1338.59],
  ['en', 6, '01', 'Prime Mates - Coupe D’Etat', 1396.05],
  ['en', 6, '02', 'Makes Zen to Me - Say Uncle', 1365.48],
  ['en', 6, '03', 'Reeking Havoc - Live & Let Dynamo', 1367.03],
  ['en', 6, '04', 'Mo’ Linguish - Oops, I Did It Again', 1381.16],
  ['en', 6, '05', 'A Made Up Story', 1277.69],
  ['en', 6, '06', 'Little Miss Interprets - Night Mayor', 1348.52],
  ['en', 6, '07', 'Custody Battle - City of Nutsville', 1369.57],
  ['en', 6, '08', 'Aspirations', 1226.1],
  ['en', 6, '09', 'That’s Not My Baby - Simian Says', 1377.23],
  ['en', 6, '10', 'Sun Scream - City of Frownsville', 1376.44],
  ['en', 6, '11', 'West in Pieces', 1316.76],
  ['en', 6, '12', 'Crazy Mixed Up Puffs - Mizzen in Action', 1371.63],
  ['en', 6, '13', 'Roughing It Up - What’s the Big Idea', 1376.75],
  ['en', 4, 'S1', 'Twas the Fight Before Christmas', 2649.9],
  ['en', 6, 'S1', 'The Powerpuff Girls Rule!!!', 1378.6],
];

const EN_ITEM = 'the-powerpuff-girls-1998-the-complete-series';
const pad = (n) => String(n).padStart(2, '0');

export const PPG_BLOCKS = ROWS.map((row) => {
  if (row[0] === 'ar') {
    const [, episode, item, file, durationSeconds] = row;
    return {
      title: {
        ar: `فتيات القوة – الحلقة ${pad(episode)}`,
        en: `The Powerpuff Girls – Episode ${pad(episode)} (Arabic dub)`,
        fr: `Les Supers Nanas – Épisode ${pad(episode)} (doublage arabe)`,
        ja: `パワーパフガールズ – 第${episode}話（アラビア語吹替）`,
      },
      url: `https://archive.org/download/${item}/${file}`,
      durationSeconds,
    };
  }
  const [, season, episode, title, durationSeconds] = row;
  const tag = episode === 'S1' ? `0${season},S1` : `0${season},${pad(episode)}`;
  const label = episode === 'S1' ? `Special – ${title}` : `S${season}E${episode} – ${title}`;
  return {
    title: {
      ar: `فتيات القوة – ${label}`,
      en: `The Powerpuff Girls ${label}`,
      fr: `Les Supers Nanas ${label}`,
      ja: `パワーパフガールズ ${label}`,
    },
    url: 'https://archive.org/download/' + EN_ITEM + '/'
      + encodeURIComponent(`Powerpuff Girls - ${tag} - ${title}.mp4`),
    durationSeconds,
    original: true,
  };
});

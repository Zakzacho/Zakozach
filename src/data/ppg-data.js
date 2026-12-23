// «فتيات القوة» (The Powerpuff Girls, 1998) — third broadcast
// programme, ordered first-to-last, all in original English for
// uniformity (Zakaria's choice 2026-12-23: the 23 Arabic-dub
// episodes found on Archive were replaced by their English
// originals, since the rest has no Arabic-dub files on Archive).
// Source: item the-powerpuff-girls-1998-the-complete-series
// (635x480 MPEG4, file name rebuilt from season/episode/title
// below): S1E01-S6E13 plus the two specials (Christmas, Rule!!!)
// at the end. No «إنجليزي» badge — the whole programme is English.
// Durations exact from the Archive metadata API. Loaded lazily
// like spies-data.
export const PPG_EPOCH_MS = Date.UTC(2026, 11, 21, 23, 0, 0);

// ['en', season, episode|'S1', englishTitle, seconds]
const ROWS = [
  ['en', 1, '01', 'Insect Inside - Powerpuff Bluff', 1365.35],
  ['en', 1, '02', 'Monkey See, Doggie Do - Mommy Fearest', 1363.28],
  ['en', 1, '03', 'Octi Evil - Geshundfight', 1358.14],
  ['en', 1, '04', 'Buttercrush - Fuzzy Logic', 1319.02],
  ['en', 1, '05', 'Boogie Frights - Abracadaver', 1359.94],
  ['en', 1, '06', 'Telephonies - Tough Love', 1361.94],
  ['en', 1, '07', 'Major Competition - Mr. Mojo’s Rising', 1352.87],
  ['en', 1, '08', 'Paste Makes Waste - Ice Sore', 1357.44],
  ['en', 1, '09', 'Bubblevicious - The Bare Facts', 1320.9],
  ['en', 1, '10', 'Cat Man Do - Impeach Fuzz', 1375.73],
  ['en', 1, '11', 'Just Another Manic Mojo - Mime for a Change', 1401.08],
  ['en', 1, '12', 'The Rowdyruff Boys', 1323.5],
  ['en', 1, '13', 'Uh Oh Dynamo', 1182.4],
  ['en', 2, '01', 'Stuck Up, Up and Away - Schoolhouse Rocked', 1409.76],
  ['en', 2, '02', 'Collect Her - Supper Villain', 1388.12],
  ['en', 2, '03', 'Birthday Bash - Too Pooped to Puff', 1382.58],
  ['en', 2, '04', 'Dream Scheme - You Snooze You Lose', 1345.86],
  ['en', 2, '05', 'Beat Your Greens - Down n’ Dirty', 1373.34],
  ['en', 2, '06', 'Slave the Day - Los Dos Mojos', 1445.29],
  ['en', 2, '07', 'A Very Special Blossom - Daylight Savings', 1414.33],
  ['en', 2, '08', 'Mo Job - Pet Feud', 1335.32],
  ['en', 2, '09', 'Imaginary Fiend - Cootie Gras', 1340.24],
  ['en', 2, '10', 'The Powerpuff Girls Best Rainy Day Adventure Ever - Just Desserts', 1391.57],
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
  };
});

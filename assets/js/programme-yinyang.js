// «يين يانغ يو» (Yin Yang Yo!, 2006) — ordered first-to-last:
// season 1 (26) + season 2 (39) = 65 episodes, loop 24:16:41.
// Only 6 episodes exist in Arabic dub (Archive item 03_20251220,
// files «الحلقة 01»-«الحلقة 06», the plain .mp4 — not the duplicate
// .ia.mp4 derivatives); they are season-2 episodes 201, 202, 203,
// 205, 207 and 208 in that order, and sit in their season places.
// The other 59 play in original English (items yinyangyoseason1,
// 26 episodes, and yinyangyoseason2_201907, the remaining 33 of
// 39), badged «إنجليزي» via english/original, each carrying an
// Arabic subtitle track at subtitles/yinyang/<id>.ar.vtt
// (id = sXXeYY). Dubbed episodes carry no flags and no subtitle.
// Durations are exact from the Archive metadata API. Loaded
// lazily like spies-data/ppg-data.
export const YINYANG_EPOCH_MS = Date.UTC(2026, 11, 21, 23, 0, 0); // 2026-12-22 00:00 Africa/Algiers

// [lang, season, episode, englishTitle, archiveItem, file, seconds]
// lang 'ar' = Arabic dub, 'en' = original English.
const ROWS = [
  ['en', 1, 1, 'Dojo, Oh No! - Finding Hershel', 'yinyangyoseason1', 'YinYangYo! 101 Dojo, Oh No! - Finding Hershel.mp4', 1357.02],
  ['en', 1, 2, '600 Channels of Doom! - An Oldie But a Goodie', 'yinyangyoseason1', 'YinYangYo! 102 600 Channels of Doom! - An Oldie But a Goodie.mp4', 1356.83],
  ['en', 1, 3, 'My Stupid Sword - Neat Freak', 'yinyangyoseason1', 'YinYangYo! 103 My Stupid Sword – Neat Freak.mp4', 1356.58],
  ['en', 1, 4, 'Enter The Ant - The Sweet Stench Of Love', 'yinyangyoseason1', 'YinYangYo! 104 Enter The Ant – The Sweet Stench Of Love.mp4', 1356.93],
  ['en', 1, 5, 'Yin Yang Yuck - Beetlemania', 'yinyangyoseason1', 'YinYangYo! 105 Yin Yang Yuck – Beetlemania.mp4', 1356.74],
  ['en', 1, 6, 'Woo Foo Flu - The Imagination Situation', 'yinyangyoseason1', 'YinYangYo! 106 Woo Foo Flu - The Imagination Situation.mp4', 1356.81],
  ['en', 1, 7, 'Too Much Yangformation - Aura or Not', 'yinyangyoseason1', 'YinYangYo! 107 Too Much Yangformation - Aura or Not.mp4', 1356.83],
  ['en', 1, 8, 'Falling Yin Love - On Golden Pondscum', 'yinyangyoseason1', 'YinYangYo! 108 Falling Yin Love – On Golden Pondscum.mp4', 1356.83],
  ['en', 1, 9, 'Old School - A Toy Story', 'yinyangyoseason1', 'YinYangYo! 109 Old School – A Toy Story.mp4', 1356.74],
  ['en', 1, 10, 'The Trouble With Two-Ni-Corns - Scarf It Up', 'yinyangyoseason1', 'YinYangYo! 110 The Trouble With Two-Ni-Corns – Scarf It Up.mp4', 1356.7],
  ['en', 1, 11, 'The Return of the Night Master', 'yinyangyoseason1', 'YinYangYo! 111 The Return of the Night Master.mp4', 1356.83],
  ['en', 1, 12, 'The High She-As - A Match Not Made In Heaven', 'yinyangyoseason1', 'YinYangYo! 112 The High She-As – A Match Not Made In Heaven.mp4', 1356.74],
  ['en', 1, 13, 'Scary Scary Quite Contrary - How The Cookie Crumbles', 'yinyangyoseason1', 'YinYangYo! 113 Scary Scary Quite Contrary – How The Cookie Crumbles.mp4', 1356.83],
  ['en', 1, 14, 'The Yin Of Yang - Shopping Sprawl', 'yinyangyoseason1', 'YinYangYo! 114 The Yin Of Yang – Shopping Sprawl.mp4', 1356.74],
  ['en', 1, 15, 'Wubble in Paradise - Dictator of the Year', 'yinyangyoseason1', 'YinYangYo! 115 Wubble in Paradise - Dictator of the Year.mp4', 1356.84],
  ['en', 1, 16, 'Master Dave - Destination Danger', 'yinyangyoseason1', 'YinYangYo! 116 Master Dave - Destination Danger.mp4', 1356.83],
  ['en', 1, 17, 'Bad Nanny Jamma - Pros and Cons', 'yinyangyoseason1', 'YinYangYo! 117 Bad Nanny Jamma - Pros and Cons.mp4', 1356.83],
  ['en', 1, 18, 'The Gig is Up - Doomed to Repeat It', 'yinyangyoseason1', 'YinYangYo! 118 The Gig is Up - Doomed to Repeat It.mp4', 1356.83],
  ['en', 1, 19, 'Family Day - The Hex of the Ex', 'yinyangyoseason1', 'YinYangYo! 119 Family Day - The Hex of the Ex.mp4', 1356.83],
  ['en', 1, 20, 'Out on a Pledge - Dojo Alone', 'yinyangyoseason1', 'YinYangYo! 120 Out on a Pledge - Dojo Alone.mp4', 1356.83],
  ['en', 1, 21, 'Attack of the Lesson - A Case of the Evils', 'yinyangyoseason1', 'YinYangYo! 121 Attack of the Lesson - A Case of the Evils.mp4', 1356.84],
  ['en', 1, 22, 'Attack of the Vidiots - Fit to be Tried', 'yinyangyoseason1', 'YinYangYo! 122 Attack of the Vidiots - Fit to be Tried.mp4', 1356.74],
  ['en', 1, 23, 'Voyage to the Center of the Yo - Sitting Shaggler', 'yinyangyoseason1', 'YinYangYo! 123 Voyage to the Center of the Yo - Sitting Shaggler.mp4', 1356.83],
  ['en', 1, 24, 'Shadows and Lights - The Truth Hurts', 'yinyangyoseason1', 'YinYangYo! 124 Shadows and Lights - The Truth Hurts.mp4', 1356.74],
  ['en', 1, 25, 'Who Knows What Evil Lurks', 'yinyangyoseason1', 'YinYangYo! 125 Who Knows What Evil Lurks.mp4', 1356.88],
  ['en', 1, 26, 'Night Fall', 'yinyangyoseason1', 'YinYangYo! 126 Night Fall.mp4', 1356.74],
  ['ar', 2, 1, 'Smoke & Mirrors - Yin-Credible!', '03_20251220', 'ين يانغ يو الحلقة 01.mp4', 1184.81],
  ['ar', 2, 2, 'The Pecking Order - Party Favors', '03_20251220', 'ين يانغ يو الحلقة 02.mp4', 1260.97],
  ['ar', 2, 3, 'Season\'s Beatings - Splitting Hares', '03_20251220', 'ين يانغ يو الحلقة 03.mp4', 1287.35],
  ['en', 2, 4, 'Brain Drain - The Big Payback', 'yinyangyoseason2_201907', 'YinYangYo! 204 Brain Drain - The Big Payback.mp4', 1353.65],
  ['ar', 2, 5, 'Imperfect Fooplicates - Messy Relationships', '03_20251220', 'ين يانغ يو الحلقة 04.mp4', 1264.65],
  ['en', 2, 6, 'A Bad Case of the Buglies - Control Issues', 'yinyangyoseason2_201907', 'YinYangYo! 206 A Bad Case of the Buglies - Control Issues.mp4', 1353.75],
  ['ar', 2, 7, 'Foreign Exchange Problem - Turn About', '03_20251220', 'ين يانغ يو الحلقة 05.mp4', 1217.18],
  ['ar', 2, 8, 'The Manotaur - League of Evil', '03_20251220', 'ين يانغ يو الحلقة 06.mp4', 1236.79],
  ['en', 2, 9, 'This Yang Isn\'t Brought to You By... - STUCK', 'yinyangyoseason2_201907', 'YinYangYo! 209 This Yang Isn\'t Brought to You By... - STUCK.mp4', 1353.65],
  ['en', 2, 10, 'Deja Foo', 'yinyangyoseason2_201907', 'YinYangYo! 210 Deja Foo.mp4', 1353.75],
  ['en', 2, 11, 'Gone-A-Fowl', 'yinyangyoseason2_201907', 'YinYangYo! 211 Gone-A-Fowl.mp4', 1353.88],
  ['en', 2, 12, 'Basic Yin-stinct - Fighting Fooberty', 'yinyangyoseason2_201907', 'YinYangYo! 212 Basic Yin-stinct - Fighting Fooberty.mp4', 1353.65],
  ['en', 2, 13, 'Wonder Tweens Go! - Touchy Feelings', 'yinyangyoseason2_201907', 'YinYangYo! 213 Wonder Tweens Go! - Touchy Feelings.mp4', 1353.75],
  ['en', 2, 14, 'O\'Brother There Art Thou - Roger. Over and Out', 'yinyangyoseason2_201907', 'YinYangYo! 214 O\'Brother There Art Thou - Roger. Over and Out.mp4', 1353.65],
  ['en', 2, 15, 'Yin Yang Carl - Smorks', 'yinyangyoseason2_201907', 'YinYangYo! 215 Yin Yang Carl - Smorks.mp4', 1353.65],
  ['en', 2, 16, 'An Inconvenient Tooth - Situation Tragedy', 'yinyangyoseason2_201907', 'YinYangYo! 216 An Inconvenient Tooth - Situation Tragedy.mp4', 1353.75],
  ['en', 2, 17, 'Camp Magic Pants - Worked Stiff', 'yinyangyoseason2_201907', 'YinYangYo! 217 Camp Magic Pants - Worked Stiff.mp4', 1353.65],
  ['en', 2, 18, 'Skirting the Issue - Moon Over My Yinnie', 'yinyangyoseason2_201907', 'YinYangYo! 218 Skirting the Issue - Moon Over My Yinnie.mp4', 1353.75],
  ['en', 2, 19, 'For the Love of Clamboy - Zarnot\'s Girlfriend', 'yinyangyoseason2_201907', 'YinYangYo! 219 For the Love of Clamboy - Zarnot\'s Girlfriend.mp4', 1353.65],
  ['en', 2, 20, 'Clown-Fu Fighting - Cat Smash Fever', 'yinyangyoseason2_201907', 'YinYangYo! 220 Clown-Fu Fighting - Cat Smash Fever.mp4', 1353.75],
  ['en', 2, 21, 'Mission Yinpossible - Disapp-Eared', 'yinyangyoseason2_201907', 'YinYangYo! 221 Mission Yinpossible - Disapp-Eared.mp4', 1353.65],
  ['en', 2, 22, 'Get Off My Back - Slumber Party of Doom', 'yinyangyoseason2_201907', 'YinYangYo! 222 Get Off My Back - Slumber Party of Doom.mp4', 1353.75],
  ['en', 2, 23, 'Old Softie - Dance, Dance, Devastation', 'yinyangyoseason2_201907', 'YinYangYo! 223 Old Softie - Dance, Dance, Devastation.mp4', 1353.65],
  ['en', 2, 24, 'Upstanding Yuck - A Walk In the Woods', 'yinyangyoseason2_201907', 'YinYangYo! 224 Upstanding Yuck - A Walk In the Woods.mp4', 1353.75],
  ['en', 2, 25, 'Welcome To The Dark Tomorrow', 'yinyangyoseason2_201907', 'YinYangYo! 225 Welcome To The Dark Tomorrow.mp4', 1353.65],
  ['en', 2, 26, 'Today You Are a Bear - Pets Peeved', 'yinyangyoseason2_201907', 'YinYangYo! 226 Today You Are a Bear - Pets Peeved.mp4', 1353.75],
  ['en', 2, 27, 'The Howl of The Weenie', 'yinyangyoseason2_201907', 'YinYangYo! 227 The Howl of The Weenie.mp4', 1353.65],
  ['en', 2, 28, 'Extra Cheese, Anchovies and Doom! - The Confidence Game', 'yinyangyoseason2_201907', 'YinYangYo! 228 Extra Cheese, Anchovies and Doom! - The Confidence Game.mp4', 1353.75],
  ['en', 2, 29, 'Roboticus Maximus - Size Matters', 'yinyangyoseason2_201907', 'YinYangYo! 229 Roboticus Maximus - Size Matters.mp4', 1353.65],
  ['en', 2, 30, 'Unmoving Pictures - The Recline and Fall of Civilization', 'yinyangyoseason2_201907', 'YinYangYo! 230 Unmoving Pictures - The Recline and Fall of Civilization.mp4', 1353.75],
  ['en', 2, 31, 'Mind Games - The Carl of the Wild', 'yinyangyoseason2_201907', 'YinYangYo! 231 Mind Games - The Carl of the Wild.mp4', 1353.65],
  ['en', 2, 32, 'Clothes Encounters - Commander-in-Cheat', 'yinyangyoseason2_201907', 'YinYangYo! 232 Clothes Encounters - Commander-in-Cheat.mp4', 1353.75],
  ['en', 2, 33, 'The Secret Life of Possum Panda - Dummy Up', 'yinyangyoseason2_201907', 'YinYangYo! 233 The Secret Life of Possum Panda - Dummy Up.mp4', 1353.65],
  ['en', 2, 34, 'Game Over - Creeping With the Enemy', 'yinyangyoseason2_201907', 'YinYangYo! 234 Game Over - Creeping With the Enemy.mp4', 1353.75],
  ['en', 2, 35, 'The Yindianapolis 500 - Personality Problem', 'yinyangyoseason2_201907', 'YinYangYo! 235 The Yindianapolis 500 - Personality Problem.mp4', 1353.65],
  ['en', 2, 36, 'Party Troopers - Shadowcluck', 'yinyangyoseason2_201907', 'YinYangYo! 236 Party Troopers - Shadowcluck.mp4', 1353.65],
  ['en', 2, 37, 'Yin Yang You', 'yinyangyoseason2_201907', 'YinYangYo! 237 Yin Yang You.mp4', 1353.75],
  ['en', 2, 38, 'Division Quest', 'yinyangyoseason2_201907', 'YinYangYo! 238 Division Quest.mp4', 1353.75],
  ['en', 2, 39, 'Yin Yang Who', 'yinyangyoseason2_201907', 'YinYangYo! 239 Yin Yang Who.mp4', 1353.7],
];

const pad = (n) => String(n).padStart(2, '0');

export const YINYANG_BLOCKS = ROWS.map(
  ([lang, season, episode, title, item, file, durationSeconds]) => {
    const label = `S${season}E${pad(episode)} – ${title}`;
    const id = `s${pad(season)}e${pad(episode)}`;
    return {
      season,
      episode,
      title: {
        ar: `يين يانغ يو – ${label}`,
        en: `Yin Yang Yo! ${label}`,
        fr: `Yin Yang Yo! ${label}`,
        ja: `イン・ヤン・ヨー！ ${label}`,
      },
      url: `https://archive.org/download/${item}/` + encodeURIComponent(file),
      durationSeconds,
      ...(lang === 'en'
        ? {
            english: true, // Arabic-subs pill eligibility
            original: true, // drives the «إنجليزي»+CC badge in guide and now/next card
            subtitle: { src: `subtitles/yinyang/${id}.ar.vtt`, lang: 'ar', label: 'العربية' },
          }
        : {}),
    };
  });

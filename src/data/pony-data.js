// «مهرتي الصغيرة» (My Little Pony: Friendship Is Magic) —
// broadcast programme, ordered first-to-last: all 9 seasons,
// 221 episodes (26+26+13+26+26+26+26+26+26). Arabic-dubbed where
// a confirmed dub file exists (53): S1E01-E25 (Archive item
// mlp-friendship-is-magic-s-01-e-10-arabic-0; E04-E09 exist only
// as two half files each, kept as one block per episode with both
// halves in `parts`, `url` = Part I and durationSeconds = the two
// halves summed — the player still needs parts support to play
// Part II), S2 14 episodes (item 2_20261015_20261015_0911:
// E09-E12, E14-E16, E19-E25; its S2E26 file is truncated at
// 378.97s and excluded) plus S6E01 from the same item, and S3
// complete 13/13 (item 3-11_20261013). The 41 unique unlabelled
// stardima dub files in item 20261123_20261123_1847 could not be
// assigned to episodes reliably (numeric file names, no hash/size
// match with the known dub items, frames span later seasons), so
// they are NOT used yet and those episodes stay English below.
// The remaining 168 episodes are original English, badged
// «إنجليزي» with an Arabic subtitle track at
// subtitles/pony/<id>.ar.vtt (Arabic only, no machine-English):
// S1/S2/S4-S8 from the per-season «with 5.1 audio and 1080p»
// packs (my-little-pony-friendship-is-magic-season-<n>-with-
// 5.1-audio-and-1080p) using their playable h.264 MP4 derivatives
// (854x480; the 1080p originals are x265 MKV, which browsers
// cannot play), S9 from mlp-fim-all-9-seasons-plus-movie (true
// 1080p MP4). Durations exact from the Archive metadata API.
// Loaded lazily like spies/ppg-data. Loop 79:56:34.93.
export const PONY_EPOCH_MS = Date.UTC(2026, 11, 21, 23, 0, 0); // 2026-12-22 00:00 Africa/Algiers

// [kind, season, episode, englishTitle, archiveFile, seconds]
// kind: 'ar1'/'ar2'/'ar3' Arabic-dub items (see header), 'en<n>'
// the English pack of season n ('en9' = all-9-seasons item).
// archiveFile is an array of two halves for S1E04-E09 only.
const ROWS = [
  ['ar1', 1, '01', 'Friendship is Magic, Part 1', 'MLP__Friendship_Is_Magic_S01E01_Arabic(0).mp4', 1265.19],
  ['ar1', 1, '02', 'Friendship is Magic, Part 2', 'MLP__Friendship_Is_Magic_S01E02_Arabic(0).mp4', 1263.93],
  ['ar1', 1, '03', 'The Ticket Master', 'MLP__Friendship_Is_Magic_S01E03_Arabic(0).mp4', 1265.88],
  ['ar1', 1, '04', 'Applebuck Season', ['MLP__Friendship_Is_Magic_S01E04_Arabic_-_Part_I(0).mp4', 'MLP__Friendship_Is_Magic_S01E04_Arabic_-_Part_II(0).mp4'], 1264.09],
  ['ar1', 1, '05', 'Griffon the Brush Off', ['MLP__Friendship_Is_Magic_S01E05_Arabic_-_Part_I(0).mp4', 'MLP__Friendship_Is_Magic_S01E05_Arabic_-_Part_II(0).mp4'], 1265.58],
  ['ar1', 1, '06', 'Boast Busters', ['MLP__Friendship_Is_Magic_S01E06_Arabic_-_Part_I(0).mp4', 'MLP__Friendship_Is_Magic_S01E06_Arabic_-_Part_II(0).mp4'], 1275.03],
  ['ar1', 1, '07', 'Dragonshy', ['MLP__Friendship_Is_Magic_S01E07_Arabic_-_Part_I(0).mp4', 'MLP__Friendship_Is_Magic_S01E07_Arabic_-_Part_II(0).mp4'], 1265.79],
  ['ar1', 1, '08', 'Look Before You Sleep', ['MLP__Friendship_Is_Magic_S01E08_Arabic_-_Part_I(0).mp4', 'MLP__Friendship_Is_Magic_S01E08_Arabic_-_Part_II(0).mp4'], 1265.42],
  ['ar1', 1, '09', 'Bridle Gossip', ['MLP__Friendship_Is_Magic_S01E09_Arabic_-_Part_I(0).mp4', 'MLP__Friendship_Is_Magic_S01E09_Arabic_-_Part_II(0).mp4'], 1265.49],
  ['ar1', 1, '10', 'Swarm of the Century', 'MLP__Friendship_Is_Magic_S01E10_Arabic(0).mp4', 1266.02],
  ['ar1', 1, '11', 'Winter Wrap Up', 'MLP__Friendship_Is_Magic_S01E11_Arabic(0).mp4', 1265.86],
  ['ar1', 1, '12', 'Call of the Cutie', 'MLP__Friendship_Is_Magic_S01E12_Arabic(0).mp4', 1264.05],
  ['ar1', 1, '13', 'Fall Weather Friends', 'MLP__Friendship_Is_Magic_S01E13_Arabic(0).mp4', 1264.54],
  ['ar1', 1, '14', 'Suited For Success', 'MLP__Friendship_Is_Magic_S01E14_Arabic(0).mp4', 1265.16],
  ['ar1', 1, '15', 'Feeling Pinkie Keen', 'MLP__Friendship_Is_Magic_S01E15_Arabic(0).mp4', 1262.56],
  ['ar1', 1, '16', 'Sonic Rainboom', 'MLP__Friendship_Is_Magic_S01E16_Arabic(0).mp4', 1264.86],
  ['ar1', 1, '17', 'Stare Master', 'MLP__Friendship_Is_Magic_S01E17_Arabic(0).mp4', 1264.72],
  ['ar1', 1, '18', 'The Show Stoppers', 'MLP__Friendship_Is_Magic_S01E18_Arabic(0).mp4', 1260.26],
  ['ar1', 1, '19', 'A Dog and Pony Show', 'MLP__Friendship_Is_Magic_S01E19_Arabic(0).mp4', 1266.6],
  ['ar1', 1, '20', 'Green Isn\'t Your Color', 'MLP__Friendship_Is_Magic_S01E20_Arabic(0).mp4', 1205.88],
  ['ar1', 1, '21', 'Over a Barrel', 'MLP__Friendship_Is_Magic_S01E21_Arabic(0).mp4', 1263.1],
  ['ar1', 1, '22', 'A Bird in the Hoof', 'MLP__Friendship_Is_Magic_S01E22_Arabic(0).mp4', 1264.33],
  ['ar1', 1, '23', 'The Cutie Mark Chronicles', 'MLP__Friendship_Is_Magic_S01E23_Arabic(0).mp4', 1265.88],
  ['ar1', 1, '24', 'Owl\'s Well That Ends Well', 'MLP__Friendship_Is_Magic_S01E24_Arabic(0).mp4', 1263.54],
  ['ar1', 1, '25', 'Party of One', 'MLP__Friendship_Is_Magic_S01E25_Arabic(0).mp4', 1243.22],
  ['en1', 1, '26', 'The Best Night Ever', 'My Little Pony Friendship Is Magic (2010) - S01E26 - The Best Night Ever (1080p WEB-DL x265 ImE).mp4', 1325.59],
  ['en2', 2, '01', 'The Return of Harmony, Part 1', 'My Little Pony Friendship Is Magic (2010) - S02E01 - The Return of Harmony (1) (1080p WEB-DL x265 ImE).mp4', 1327.94],
  ['en2', 2, '02', 'The Return of Harmony, Part 2', 'My Little Pony Friendship Is Magic (2010) - S02E02 - The Return of Harmony (2) (1080p WEB-DL x265 ImE).mp4', 1327.9],
  ['en2', 2, '03', 'Lesson Zero', 'My Little Pony Friendship Is Magic (2010) - S02E03 - Lesson Zero (1080p WEB-DL x265 ImE).mp4', 1328.4],
  ['en2', 2, '04', 'Luna Eclipsed', 'My Little Pony Friendship Is Magic (2010) - S02E04 - Luna Eclipsed (1080p WEB-DL x265 ImE).mp4', 1328.4],
  ['en2', 2, '05', 'Sisterhooves Social', 'My Little Pony Friendship Is Magic (2010) - S02E05 - Sisterhooves Social (1080p WEB-DL x265 ImE).mp4', 1328.4],
  ['en2', 2, '06', 'The Cutie Pox', 'My Little Pony Friendship Is Magic (2010) - S02E06 - The Cutie Pox (1080p WEB-DL x265 ImE).mp4', 1328.4],
  ['en2', 2, '07', 'May the Best Pet Win!', 'My Little Pony Friendship Is Magic (2010) - S02E07 - May the Best Pet Win! (1080p WEB-DL x265 ImE).mp4', 1328.4],
  ['en2', 2, '08', 'The Mysterious Mare Do Well', 'My Little Pony Friendship Is Magic (2010) - S02E08 - The Mysterious Mare Do Well (1080p WEB-DL x265 ImE).mp4', 1328.15],
  ['ar2', 2, '09', 'Sweet and Elite', 'مهرتي الصغيرة موسم 2 حلقة 9.mp4', 1218.72],
  ['ar2', 2, '10', 'Secret of My Excess', 'مهرتي الصغيرة موسم 2 حلقة 10.mp4', 1106.22],
  ['ar2', 2, '11', 'Hearth\'s Warming Eve', 'مهرتي الصغيرة موسم 2 حلقة 11.mp4', 1185.29],
  ['ar2', 2, '12', 'Family Appreciation Day', 'مهرتي الصغيرة موسم 2 حلقة 12.mp4', 1206.37],
  ['en2', 2, '13', 'Baby Cakes', 'My Little Pony Friendship Is Magic (2010) - S02E13 - Baby Cakes (1080p WEB-DL x265 ImE).mp4', 1328.02],
  ['ar2', 2, '14', 'The Last Roundup', 'مهرتي الصغيرة موسم 2 حلقة 14.mp4', 1147.37],
  ['ar2', 2, '15', 'The Super Speedy Cider Squeezy 6000', 'مهرتي الصغيرة موسم 2 حلقة 15.mp4', 1128.77],
  ['ar2', 2, '16', 'Read It and Weep', 'مهرتي الصغيرة موسم 2 حلقة 16.mp4', 1179.48],
  ['en2', 2, '17', 'Hearts and Hooves Day', 'My Little Pony Friendship Is Magic (2010) - S02E17 - Hearts and Hooves Day (1080p WEB-DL x265 ImE).mp4', 1329.64],
  ['en2', 2, '18', 'A Friend in Deed', 'My Little Pony Friendship Is Magic (2010) - S02E18 - A Friend in Deed (1080p WEB-DL x265 ImE).mp4', 1328.68],
  ['ar2', 2, '19', 'Putting Your Hoof Down', 'مهرتي الصغيرة موسم 2 حلقة 19.mp4', 1141.38],
  ['ar2', 2, '20', 'It\'s About Time', 'مهرتي الصغيرة موسم 2 حلقة 20.mp4', 1150.36],
  ['ar2', 2, '21', 'Dragon Quest', 'مهرتي الصغيرة موسم 2 حلقة 21.mp4', 1235.42],
  ['ar2', 2, '22', 'Hurricane Fluttershy', 'مهرتي الصغيرة موسم 2 حلقة 22.mp4', 1159.54],
  ['ar2', 2, '23', 'Ponyville Confidential', 'مهرتي الصغيرة موسم 2 حلقة 23.mp4', 1111.89],
  ['ar2', 2, '24', 'MMMystery on the Friendship Express', 'مهرتي الصغيرة موسم 2 حلقة 24.mp4', 1131.76],
  ['ar2', 2, '25', 'A Canterlot Wedding, Part 1', 'مهرتي الصغيرة موسم 2 حلقة 25.mp4', 1090.46],
  ['en2', 2, '26', 'A Canterlot Wedding, Part 2', 'My Little Pony Friendship Is Magic (2010) - S02E26 - A Canterlot Wedding (2) (1080p WEB-DL x265 ImE).mp4', 1329.36],
  ['ar3', 3, '01', 'The Crystal Empire, Part 1', 'مهرتي الصغيرة  الموسم 3 الحلقة 1  مدبلجة بالعربية.mp4', 1252.21],
  ['ar3', 3, '02', 'The Crystal Empire, Part 2', 'مهرتي الصغيرة  الموسم 3 الحلقة 2  مدبلجة بالعربية.mp4', 1258.61],
  ['ar3', 3, '03', 'Too Many Pinkie Pies', 'مهرتي الصغيرة  الموسم 3 الحلقة 3  مدبلجة بالعربية.mp4', 1259.73],
  ['ar3', 3, '04', 'One Bad Apple', 'مهرتي الصغيرة  الموسم 3 الحلقة 4  مدبلجة بالعربية.mp4', 1238.3],
  ['ar3', 3, '05', 'Magic Duel', 'مهرتي الصغيرة  الموسم 3 الحلقة 5  مدبلجة بالعربية.mp4', 1245.77],
  ['ar3', 3, '06', 'Sleepless in Ponyville', 'مهرتي الصغيرة  الموسم 3 الحلقة 6  مدبلجة بالعربية.mp4', 1252.58],
  ['ar3', 3, '07', 'Wonderbolts Academy', 'مهرتي الصغيرة  الموسم 3 الحلقة 7  مدبلجة بالعربية.mp4', 1237.37],
  ['ar3', 3, '08', 'Apple Family Reunion', 'مهرتي الصغيرة  الموسم 3 الحلقة 8  مدبلجة بالعربية.mp4', 1240.29],
  ['ar3', 3, '09', 'Spike at Your Service', 'مهرتي الصغيرة  الموسم 3 الحلقة 9  مدبلجة بالعربية.mp4', 1241.25],
  ['ar3', 3, '10', 'Keep Calm and Flutter On', 'مهرتي الصغيرة  الموسم 3 الحلقة 10  مدبلجة بالعربية.mp4', 1247.7],
  ['ar3', 3, '11', 'Just for Sidekicks', 'مهرتي الصغيرة  الموسم 3 الحلقة 11  مدبلجة بالعربية.mp4', 1257.78],
  ['ar3', 3, '12', 'Games Ponies Play', 'مهرتي الصغيرة  الموسم 3 الحلقة 12  مدبلجة بالعربية.mp4', 1249.14],
  ['ar3', 3, '13', 'Magical Mystery Cure', 'مهرتي الصغيرة  الموسم 3 الحلقة 13  مدبلجة بالعربية.mp4', 1249.7],
  ['en4', 4, '01', 'Princess Twilight Sparkle, Part 1', 'My Little Pony Friendship Is Magic (2010) - S04E01 - Princess Twilight Sparkle (1) (1080p WEB-DL x265 ImE).mp4', 1323.12],
  ['en4', 4, '02', 'Princess Twilight Sparkle, Part 2', 'My Little Pony Friendship Is Magic (2010) - S04E02 - Princess Twilight Sparkle (2) (1080p WEB-DL x265 ImE).mp4', 1323.35],
  ['en4', 4, '03', 'Castle Mane-ia', 'My Little Pony Friendship Is Magic (2010) - S04E03 - Castle Mane-ia (1080p WEB-DL x265 ImE).mp4', 1328.11],
  ['en4', 4, '04', 'Daring Don\'t', 'My Little Pony Friendship Is Magic (2010) - S04E04 - Daring Don\'t (1080p WEB-DL x265 ImE).mp4', 1323.63],
  ['en4', 4, '05', 'Flight to the Finish', 'My Little Pony Friendship Is Magic (2010) - S04E05 - Flight to the Finish (1080p WEB-DL x265 ImE).mp4', 1325.03],
  ['en4', 4, '06', 'Power Ponies', 'My Little Pony Friendship Is Magic (2010) - S04E06 - Power Ponies (1080p WEB-DL x265 ImE).mp4', 1326.61],
  ['en4', 4, '07', 'Bats!', 'My Little Pony Friendship Is Magic (2010) - S04E07 - Bats! (1080p WEB-DL x265 ImE).mp4', 1326.25],
  ['en4', 4, '08', 'Rarity Takes Manehattan', 'My Little Pony Friendship Is Magic (2010) - S04E08 - Rarity Takes Manehattan (1080p WEB-DL x265 ImE).mp4', 1325.99],
  ['en4', 4, '09', 'Pinkie Apple Pie', 'My Little Pony Friendship Is Magic (2010) - S04E09 - Pinkie Apple Pie (1080p WEB-DL x265 ImE).mp4', 1323.88],
  ['en4', 4, '10', 'Rainbow Falls', 'My Little Pony Friendship Is Magic (2010) - S04E10 - Rainbow Falls (1080p WEB-DL x265 ImE).mp4', 1324.18],
  ['en4', 4, '11', 'Three\'s a Crowd', 'My Little Pony Friendship Is Magic (2010) - S04E11 - Three\'s a Crowd (1080p WEB-DL x265 ImE).mp4', 1324.63],
  ['en4', 4, '12', 'Pinkie Pride', 'My Little Pony Friendship Is Magic (2010) - S04E12 - Pinkie Pride (1080p WEB-DL x265 ImE).mp4', 1323.11],
  ['en4', 4, '13', 'Simple Ways', 'My Little Pony Friendship Is Magic (2010) - S04E13 - Simple Ways (1080p WEB-DL x265 ImE).mp4', 1324.14],
  ['en4', 4, '14', 'Filli Vanilli', 'My Little Pony Friendship Is Magic (2010) - S04E14 - Filli Vanilli (1080p WEB-DL x265 ImE).mp4', 1324.76],
  ['en4', 4, '15', 'Twilight Time', 'My Little Pony Friendship Is Magic (2010) - S04E15 - Twilight Time (1080p WEB-DL x265 ImE).mp4', 1323.43],
  ['en4', 4, '16', 'It Ain\'t Easy Being Breezies', 'My Little Pony Friendship Is Magic (2010) - S04E16 - It Ain\'t Easy Being Breezies (1080p WEB-DL x265 ImE).mp4', 1322.92],
  ['en4', 4, '17', 'Somepony to Watch Over Me', 'My Little Pony Friendship Is Magic (2010) - S04E17 - Somepony to Watch Over Me (1080p WEB-DL x265 ImE).mp4', 1325.04],
  ['en4', 4, '18', 'Maud Pie', 'My Little Pony Friendship Is Magic (2010) - S04E18 - Maud Pie (1080p WEB-DL x265 ImE).mp4', 1326.19],
  ['en4', 4, '19', 'For Whom the Sweetie Belle Toils', 'My Little Pony Friendship Is Magic (2010) - S04E19 - For Whom the Sweetie Belle Toils (1080p WEB-DL x265 ImE).mp4', 1324.44],
  ['en4', 4, '20', 'Leap of Faith', 'My Little Pony Friendship Is Magic (2010) - S04E20 - Leap of Faith (1080p WEB-DL x265 ImE).mp4', 1324.72],
  ['en4', 4, '21', 'Testing, Testing, 1, 2, 3', 'My Little Pony Friendship Is Magic (2010) - S04E21 - Testing, Testing, 1, 2, 3 (1080p WEB-DL x265 ImE).mp4', 1322.84],
  ['en4', 4, '22', 'Trade Ya!', 'My Little Pony Friendship Is Magic (2010) - S04E22 - Trade Ya! (1080p WEB-DL x265 ImE).mp4', 1322.71],
  ['en4', 4, '23', 'Inspiration Manifestation', 'My Little Pony Friendship Is Magic (2010) - S04E23 - Inspiration Manifestation (1080p WEB-DL x265 ImE).mp4', 1324.56],
  ['en4', 4, '24', 'Equestria Games', 'My Little Pony Friendship Is Magic (2010) - S04E24 - Equestria Games (1080p WEB-DL x265 ImE).mp4', 1324.59],
  ['en4', 4, '25', 'Twilight\'s Kingdom, Part 1', 'My Little Pony Friendship Is Magic (2010) - S04E25 - Twilight\'s Kingdom (1) (1080p WEB-DL x265 ImE).mp4', 1324.18],
  ['en4', 4, '26', 'Twilight\'s Kingdom, Part 2', 'My Little Pony Friendship Is Magic (2010) - S04E26 - Twilight\'s Kingdom (2) (1080p WEB-DL x265 ImE).mp4', 1323.88],
  ['en5', 5, '01', 'The Cutie Map, Part 1', 'My Little Pony Friendship Is Magic (2010) - S05E01 - The Cutie Map (1) (1080p WEB-DL x265 ImE).mp4', 1324.44],
  ['en5', 5, '02', 'The Cutie Map, Part 2', 'My Little Pony Friendship Is Magic (2010) - S05E02 - The Cutie Map (2) (1080p WEB-DL x265 ImE).mp4', 1323.88],
  ['en5', 5, '03', 'Castle Sweet Castle', 'My Little Pony Friendship Is Magic (2010) - S05E03 - Castle Sweet Castle (1080p WEB-DL x265 ImE).mp4', 1324.08],
  ['en5', 5, '04', 'Bloom and Gloom', 'My Little Pony Friendship Is Magic (2010) - S05E04 - Bloom and Gloom (1080p WEB-DL x265 ImE).mp4', 1323.5],
  ['en5', 5, '05', 'Tanks for the Memories', 'My Little Pony Friendship Is Magic (2010) - S05E05 - Tanks for the Memories (1080p WEB-DL x265 ImE).mp4', 1325.93],
  ['en5', 5, '06', 'Appleoosa\'s Most Wanted', 'My Little Pony Friendship Is Magic (2010) - S05E06 - Appleoosa\'s Most Wanted (1080p WEB-DL x265 ImE).mp4', 1325.85],
  ['en5', 5, '07', 'Make New Friends but Keep Discord', 'My Little Pony Friendship Is Magic (2010) - S05E07 - Make New Friends but Keep Discord (1080p WEB-DL x265 ImE).mp4', 1326.12],
  ['en5', 5, '08', 'The Lost Treasure of Griffonstone', 'My Little Pony Friendship Is Magic (2010) - S05E08 - The Lost Treasure of Griffonstone (1080p WEB-DL x265 ImE).mp4', 1323.22],
  ['en5', 5, '09', 'Slice of Life', 'My Little Pony Friendship Is Magic (2010) - S05E09 - Slice of Life (1080p WEB-DL x265 ImE).mp4', 1323.18],
  ['en5', 5, '10', 'Princess Spike', 'My Little Pony Friendship Is Magic (2010) - S05E10 - Princess Spike (1080p WEB-DL x265 ImE).mp4', 1323.18],
  ['en5', 5, '11', 'Party Pooped', 'My Little Pony Friendship Is Magic (2010) - S05E11 - Party Pooped (1080p WEB-DL x265 ImE).mp4', 1323.18],
  ['en5', 5, '12', 'Amending Fences', 'My Little Pony Friendship Is Magic (2010) - S05E12 - Amending Fences (1080p WEB-DL x265 ImE).mp4', 1323.18],
  ['en5', 5, '13', 'Do Princesses Dream of Magic Sheep', 'My Little Pony Friendship Is Magic (2010) - S05E13 - Do Princesses Dream of Magic Sheep (1080p WEB-DL x265 ImE).mp4', 1323.18],
  ['en5', 5, '14', 'Canterlot Boutique', 'My Little Pony Friendship Is Magic (2010) - S05E14 - Canterlot Boutique (1080p WEB-DL x265 ImE).mp4', 1322.73],
  ['en5', 5, '15', 'Rarity Investigates!', 'My Little Pony Friendship Is Magic (2010) - S05E15 - Rarity Investigates! (1080p WEB-DL x265 ImE).mp4', 1323.22],
  ['en5', 5, '16', 'Made in Manehattan', 'My Little Pony Friendship Is Magic (2010) - S05E16 - Made in Manehattan (1080p WEB-DL x265 ImE).mp4', 1323.18],
  ['en5', 5, '17', 'Brotherhooves Social', 'My Little Pony Friendship Is Magic (2010) - S05E17 - Brotherhooves Social (1080p WEB-DL x265 ImE).mp4', 1323.18],
  ['en5', 5, '18', 'Crusaders of the Lost Mark', 'My Little Pony Friendship Is Magic (2010) - S05E18 - Crusaders of the Lost Mark (1080p WEB-DL x265 ImE).mp4', 1323.16],
  ['en5', 5, '19', 'The One Where Pinkie Pie Knows', 'My Little Pony Friendship Is Magic (2010) - S05E19 - The One Where Pinkie Pie Knows (1080p WEB-DL x265 ImE).mp4', 1323.16],
  ['en5', 5, '20', 'Hearthbreakers', 'My Little Pony Friendship Is Magic (2010) - S05E20 - Hearthbreakers (1080p WEB-DL x265 ImE).mp4', 1323.18],
  ['en5', 5, '21', 'Scare Master', 'My Little Pony Friendship Is Magic (2010) - S05E21 - Scare Master (1080p WEB-DL x265 ImE).mp4', 1323.18],
  ['en5', 5, '22', 'What About Discord', 'My Little Pony Friendship Is Magic (2010) - S05E22 - What About Discord (1080p WEB-DL x265 ImE).mp4', 1323.16],
  ['en5', 5, '23', 'The Hooffields and McColts', 'My Little Pony Friendship Is Magic (2010) - S05E23 - The Hooffields and McColts (1080p WEB-DL x265 ImE).mp4', 1323.86],
  ['en5', 5, '24', 'The Mane Attraction', 'My Little Pony Friendship Is Magic (2010) - S05E24 - The Mane Attraction (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en5', 5, '25', 'The Cutie Re-Mark, Part 1', 'My Little Pony Friendship Is Magic (2010) - S05E25 - The Cutie Re-Mark (1) (1080p WEB-DL x265 ImE).mp4', 1324.82],
  ['en5', 5, '26', 'The Cutie Re-Mark, Part 2', 'My Little Pony Friendship Is Magic (2010) - S05E26 - The Cutie Re-Mark (2) (1080p WEB-DL x265 ImE).mp4', 1324.91],
  ['ar2', 6, '01', 'The Crystalling, Part 1', 'مهرتي الصغيرة الموسم 6 الحلقة 1.mp4', 1250.93],
  ['en6', 6, '02', 'The Crystalling, Part 2', 'My Little Pony Friendship Is Magic (2010) - S06E02 - The Crystalling (2) (1080p WEB-DL x265 ImE).mp4', 1325.01],
  ['en6', 6, '03', 'The Gift of the Maud Pie', 'My Little Pony Friendship Is Magic (2010) - S06E03 - The Gift of the Maud Pie (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en6', 6, '04', 'On Your Marks', 'My Little Pony Friendship Is Magic (2010) - S06E04 - On Your Marks (1080p WEB-DL x265 ImE).mp4', 1326.04],
  ['en6', 6, '05', 'Gauntlet of Fire', 'My Little Pony Friendship Is Magic (2010) - S06E05 - Gauntlet of Fire (1080p WEB-DL x265 ImE).mp4', 1325.01],
  ['en6', 6, '06', 'No Second Prances', 'My Little Pony Friendship Is Magic (2010) - S06E06 - No Second Prances (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en6', 6, '07', 'Newbie Dash', 'My Little Pony Friendship Is Magic (2010) - S06E07 - Newbie Dash (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en6', 6, '08', 'A Hearth\'s Warming Tail', 'My Little Pony Friendship Is Magic (2010) - S06E08 - A Hearth\'s Warming Tail (1080p WEB-DL x265 ImE).mp4', 1325.01],
  ['en6', 6, '09', 'The Saddle Row Review', 'My Little Pony Friendship Is Magic (2010) - S06E09 - The Saddle Row Review (1080p WEB-DL x265 ImE).mp4', 1325.01],
  ['en6', 6, '10', 'Applejack\'s “Day” Off', 'My Little Pony Friendship Is Magic (2010) - S06E10 - Applejack\'s “Day” Off (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en6', 6, '11', 'Flutter Brutter', 'My Little Pony Friendship Is Magic (2010) - S06E11 - Flutter Brutter (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en6', 6, '12', 'Spice Up Your Life', 'My Little Pony Friendship Is Magic (2010) - S06E12 - Spice Up Your Life (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en6', 6, '13', 'Stranger Than Fan Fiction', 'My Little Pony Friendship Is Magic (2010) - S06E13 - Stranger Than Fan Fiction (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en6', 6, '14', 'The Cart Before the Ponies', 'My Little Pony Friendship Is Magic (2010) - S06E14 - The Cart Before the Ponies (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en6', 6, '15', '28 Pranks Later', 'My Little Pony Friendship Is Magic (2010) - S06E15 - 28 Pranks Later (1080p WEB-DL x265 ImE).mp4', 1325.01],
  ['en6', 6, '16', 'The Times They Are a Changeling', 'My Little Pony Friendship Is Magic (2010) - S06E16 - The Times They Are a Changeling (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en6', 6, '17', 'Dungeons & Discords', 'My Little Pony Friendship Is Magic (2010) - S06E17 - Dungeons & Discords (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en6', 6, '18', 'Buckball Season', 'My Little Pony Friendship Is Magic (2010) - S06E18 - Buckball Season (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en6', 6, '19', 'The Fault in Our Cutie Marks', 'My Little Pony Friendship Is Magic (2010) - S06E19 - The Fault in Our Cutie Marks (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en6', 6, '20', 'Viva Las Pegasus', 'My Little Pony Friendship Is Magic (2010) - S06E20 - Viva Las Pegasus (1080p WEB-DL x265 ImE).mp4', 1325.67],
  ['en6', 6, '21', 'Every Little Thing She Does', 'My Little Pony Friendship Is Magic (2010) - S06E21 - Every Little Thing She Does (1080p WEB-DL x265 ImE).mp4', 1326.04],
  ['en6', 6, '22', 'P.P.O.V. (Pony Point of View)', 'My Little Pony Friendship Is Magic (2010) - S06E22 - P.P.O.V. (Pony Point of View) (1080p WEB-DL x265 ImE).mp4', 1323.48],
  ['en6', 6, '23', 'Where the Apple Lies', 'My Little Pony Friendship Is Magic (2010) - S06E23 - Where the Apple Lies (1080p WEB-DL x265 ImE).mp4', 1323.03],
  ['en6', 6, '24', 'Top Bolt', 'My Little Pony Friendship Is Magic (2010) - S06E24 - Top Bolt (1080p WEB-DL x265 ImE).mp4', 1322.79],
  ['en6', 6, '25', 'To Where and Back Again, Part 1', 'My Little Pony Friendship Is Magic (2010) - S06E25 - To Where and Back Again (1) (1080p WEB-DL x265 ImE).mp4', 1322.92],
  ['en6', 6, '26', 'To Where and Back Again, Part 2', 'My Little Pony Friendship Is Magic (2010) - S06E26 - To Where and Back Again (2) (1080p WEB-DL x265 ImE).mp4', 1328.98],
  ['en7', 7, '01', 'Celestial Advice', 'My Little Pony Friendship Is Magic (2010) - S07E01 - Celestial Advice (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en7', 7, '02', 'All Bottled Up', 'My Little Pony Friendship Is Magic (2010) - S07E02 - All Bottled Up (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en7', 7, '03', 'A Flurry of Emotions', 'My Little Pony Friendship Is Magic (2010) - S07E03 - A Flurry of Emotions (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en7', 7, '04', 'Rock Solid Friendship', 'My Little Pony Friendship Is Magic (2010) - S07E04 - Rock Solid Friendship (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en7', 7, '05', 'Fluttershy Leans In', 'My Little Pony Friendship Is Magic (2010) - S07E05 - Fluttershy Leans In (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en7', 7, '06', 'Forever Filly', 'My Little Pony Friendship Is Magic (2010) - S07E06 - Forever Filly (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en7', 7, '07', 'Parental Glideance', 'My Little Pony Friendship Is Magic (2010) - S07E07 - Parental Glideance (1080p WEB-DL x265 ImE).mp4', 1325.14],
  ['en7', 7, '08', 'Hard to Say Anything', 'My Little Pony Friendship Is Magic (2010) - S07E08 - Hard to Say Anything (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en7', 7, '09', 'Honest Apple', 'My Little Pony Friendship Is Magic (2010) - S07E09 - Honest Apple (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en7', 7, '10', 'A Royal Problem', 'My Little Pony Friendship Is Magic (2010) - S07E10 - A Royal Problem (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en7', 7, '11', 'Not Asking for Trouble', 'My Little Pony Friendship Is Magic (2010) - S07E11 - Not Asking for Trouble (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en7', 7, '12', 'Discordant Harmony', 'My Little Pony Friendship Is Magic (2010) - S07E12 - Discordant Harmony (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en7', 7, '13', 'The Perfect Pear', 'My Little Pony Friendship Is Magic (2010) - S07E13 - The Perfect Pear (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en7', 7, '14', 'Fame and Misfortune', 'My Little Pony Friendship Is Magic (2010) - S07E14 - Fame and Misfortune (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en7', 7, '15', 'Triple Threat', 'My Little Pony Friendship Is Magic (2010) - S07E15 - Triple Threat (1080p WEB-DL x265 ImE).mp4', 1324.08],
  ['en7', 7, '16', 'Campfire Tales', 'My Little Pony Friendship Is Magic (2010) - S07E16 - Campfire Tales (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en7', 7, '17', 'To Change a Changeling', 'My Little Pony Friendship Is Magic (2010) - S07E17 - To Change a Changeling (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en7', 7, '18', 'Daring Done', 'My Little Pony Friendship Is Magic (2010) - S07E18 - Daring Done (1080p WEB-DL x265 ImE).mp4', 1325.14],
  ['en7', 7, '19', 'It Isn\'t the Mane Thing About You', 'My Little Pony Friendship Is Magic (2010) - S07E19 - It Isn\'t the Mane Thing About You (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en7', 7, '20', 'A Health of Information', 'My Little Pony Friendship Is Magic (2010) - S07E20 - A Health of Information (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en7', 7, '21', 'Marks and Recreation', 'My Little Pony Friendship Is Magic (2010) - S07E21 - Marks and Recreation (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en7', 7, '22', 'Once Upon a Zeppelin', 'My Little Pony Friendship Is Magic (2010) - S07E22 - Once Upon a Zeppelin (1080p WEBRip x265 ImE).mp4', 1320.02],
  ['en7', 7, '23', 'Secrets and Pies', 'My Little Pony Friendship Is Magic (2010) - S07E23 - Secrets and Pies (1080p WEBRip x265 ImE).mp4', 1320.02],
  ['en7', 7, '24', 'Uncommon Bond', 'My Little Pony Friendship Is Magic (2010) - S07E24 - Uncommon Bond (1080p WEBRip x265 ImE).mp4', 1320.02],
  ['en7', 7, '25', 'Shadow Play, Part 1', 'My Little Pony Friendship Is Magic (2010) - S07E25 - Shadow Play (1) (1080p WEBRip x265 ImE).mp4', 1320.02],
  ['en7', 7, '26', 'Shadow Play, Part 2', 'My Little Pony Friendship Is Magic (2010) - S07E26 - Shadow Play (2) (1080p WEBRip x265 ImE).mp4', 1320.02],
  ['en8', 8, '01', 'School Daze, Part 1', 'My Little Pony Friendship Is Magic (2010) - S08E01 - School Daze (1) (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en8', 8, '02', 'School Daze, Part 2', 'My Little Pony Friendship Is Magic (2010) - S08E02 - School Daze (2) (1080p WEB-DL x265 ImE).mp4', 1325.14],
  ['en8', 8, '03', 'The Maud Couple', 'My Little Pony Friendship Is Magic (2010) - S08E03 - The Maud Couple (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en8', 8, '04', 'Fake It \'Til You Make It', 'My Little Pony Friendship Is Magic (2010) - S08E04 - Fake It \'Til You Make It (1080p WEB-DL x265 ImE).mp4', 1325.04],
  ['en8', 8, '05', 'Grannies Gone Wild', 'My Little Pony Friendship Is Magic (2010) - S08E05 - Grannies Gone Wild (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en8', 8, '06', 'Surf and or Turf', 'My Little Pony Friendship Is Magic (2010) - S08E06 - Surf and or Turf (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en8', 8, '07', 'Horse Play', 'My Little Pony Friendship Is Magic (2010) - S08E07 - Horse Play (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en8', 8, '08', 'The Parent Map', 'My Little Pony Friendship Is Magic (2010) - S08E08 - The Parent Map (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en8', 8, '09', 'Non-Compete Clause', 'My Little Pony Friendship Is Magic (2010) - S08E09 - Non-Compete Clause (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en8', 8, '10', 'The Break Up Break Down', 'My Little Pony Friendship Is Magic (2010) - S08E10 - The Break Up Break Down (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en8', 8, '11', 'Molt Down', 'My Little Pony Friendship Is Magic (2010) - S08E11 - Molt Down (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en8', 8, '12', 'Marks for Effort', 'My Little Pony Friendship Is Magic (2010) - S08E12 - Marks for Effort (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en8', 8, '13', 'The Mean 6', 'My Little Pony Friendship Is Magic (2010) - S08E13 - The Mean 6 (1080p WEB-DL x265 ImE).mp4', 1323.09],
  ['en8', 8, '14', 'A Matter of Principals', 'My Little Pony Friendship Is Magic (2010) - S08E14 - A Matter of Principals (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en8', 8, '15', 'The Hearth\'s Warming Club', 'My Little Pony Friendship Is Magic (2010) - S08E15 - The Hearth\'s Warming Club (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en8', 8, '16', 'Friendship University', 'My Little Pony Friendship Is Magic (2010) - S08E16 - Friendship University (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en8', 8, '17', 'The End in Friend', 'My Little Pony Friendship Is Magic (2010) - S08E17 - The End in Friend (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en8', 8, '18', 'Yakity-Sax', 'My Little Pony Friendship Is Magic (2010) - S08E18 - Yakity-Sax (1080p WEB-DL x265 ImE).mp4', 1325.16],
  ['en8', 8, '19', 'On the Road to Friendship', 'My Little Pony Friendship Is Magic (2010) - S08E19 - On the Road to Friendship (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en8', 8, '20', 'The Washouts', 'My Little Pony Friendship Is Magic (2010) - S08E20 - The Washouts (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en8', 8, '21', 'A Rockhoof and a Hard Place', 'My Little Pony Friendship Is Magic (2010) - S08E21 - A Rockhoof and a Hard Place (1080p WEB-DL x265 ImE).mp4', 1325.08],
  ['en8', 8, '22', 'What Lies Beneath', 'My Little Pony Friendship Is Magic (2010) - S08E22 - What Lies Beneath (1080p WEB-DL x265 ImE).mp4', 1325.04],
  ['en8', 8, '23', 'Sounds of Silence', 'My Little Pony Friendship Is Magic (2010) - S08E23 - Sounds of Silence (1080p WEB-DL x265 ImE).mp4', 1325.03],
  ['en8', 8, '24', 'Father Knows Beast', 'My Little Pony Friendship Is Magic (2010) - S08E24 - Father Knows Beast (1080p WEB-DL x265 ImE).mp4', 1325.03],
  ['en8', 8, '25', 'School Raze, Part 1', 'My Little Pony Friendship Is Magic (2010) - S08E25 - School Raze (1) (1080p WEB-DL x265 ImE).mp4', 1325.03],
  ['en8', 8, '26', 'School Raze, Part 2', 'My Little Pony Friendship Is Magic (2010) - S08E26 - School Raze (2) (1080p WEB-DL x265 ImE).mp4', 1325.03],
  ['en9', 9, '01', 'The Beginning of the End, Part 1', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 01 - The Beginning of the End, Part 1.mp4', 1324.99],
  ['en9', 9, '02', 'The Beginning of the End, Part 2', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 02 - The Beginning of the End, Part 2.mp4', 1324.99],
  ['en9', 9, '03', 'Uprooted', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 03 - Uprooted.mp4', 1324.99],
  ['en9', 9, '04', 'Sparkle\'s Seven', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 04 - Sparkle\'s Seven.mp4', 1324.99],
  ['en9', 9, '05', 'The Point of No Return', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 05 - The Point of No Return.mp4', 1324.99],
  ['en9', 9, '06', 'Common Ground', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 06 - Common Ground.mp4', 1324.99],
  ['en9', 9, '07', 'She\'s All Yak', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 07 - She\'s All Yak.mp4', 1324.99],
  ['en9', 9, '08', 'Frenemies', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 08 - Frenemies.mp4', 1324.97],
  ['en9', 9, '09', 'Sweet and Smoky', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 09 - Sweet and Smoky.mp4', 1324.99],
  ['en9', 9, '10', 'Going to Seed', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 10 - Going to Seed.mp4', 1324.99],
  ['en9', 9, '11', 'Student Counsel', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 11 - Student Counsel.mp4', 1324.93],
  ['en9', 9, '12', 'The Last Crusade', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 12 - The Last Crusade.mp4', 1324.97],
  ['en9', 9, '13', 'Between Dark and Dawn', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 13 - Between Dark and Dawn.mp4', 1324.99],
  ['en9', 9, '14', 'The Last Laugh', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 14 - The Last Laugh.mp4', 1324.99],
  ['en9', 9, '15', '2, 4, 6, Greaaat', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 15 - 2, 4, 6, Greaaat.mp4', 1324.99],
  ['en9', 9, '16', 'A Trivial Pursuit', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 16 - A Trivial Pursuit.mp4', 1324.99],
  ['en9', 9, '17', 'The Summer Sun Setback', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 17 - The Summer Sun Setback.mp4', 1324.97],
  ['en9', 9, '18', 'She Talks to Angel', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 18 - She Talks to Angel.mp4', 1324.97],
  ['en9', 9, '19', 'Dragon Dropped', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 19 - Dragon Dropped.mp4', 1324.99],
  ['en9', 9, '20', 'A Horse Shoe-In', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 20 - A Horse Shoe-In.mp4', 1324.99],
  ['en9', 9, '21', 'Daring Doubt', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 21 - Daring Doubt.mp4', 1324.93],
  ['en9', 9, '22', 'Growing Up is Hard to Do', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 22 - Growing Up is Hard to Do.mp4', 1324.99],
  ['en9', 9, '23', 'The Big Mac Question', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 23 - The Big Mac Question.mp4', 1324.99],
  ['en9', 9, '24', 'The Ending of the End, Part 1', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 24 - The Ending of the End, Part 1.mp4', 1324.97],
  ['en9', 9, '25', 'The Ending of the End, Part 2', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 25 - The Ending of the End, Part 2.mp4', 1324.97],
  ['en9', 9, '26', 'The Last Problem', '10 Season 9/My Little Pony Friendship is Magic - Season 9 Episode 26 - The Last Problem.mp4', 1324.93],
];

const ITEMS = {
  ar1: 'mlp-friendship-is-magic-s-01-e-10-arabic-0',
  ar2: '2_20261015_20261015_0911',
  ar3: '3-11_20261013',
  en1: 'my-little-pony-friendship-is-magic-season-1-with-5.1-audio-and-1080p',
  en2: 'my-little-pony-friendship-is-magic-season-2-with-5.1-audio-and-1080p',
  en4: 'my-little-pony-friendship-is-magic-season-4-with-5.1-audio-and-1080p',
  en5: 'my-little-pony-friendship-is-magic-season-5-with-5.1-audio-and-1080p',
  en6: 'my-little-pony-friendship-is-magic-season-6-with-5.1-audio-and-1080p',
  en7: 'my-little-pony-friendship-is-magic-season-7-with-5.1-audio-and-1080p',
  en8: 'my-little-pony-friendship-is-magic-season-8-with-5.1-audio-and-1080p',
  en9: 'mlp-fim-all-9-seasons-plus-movie',
};

const fileUrl = (kind, file) => `https://archive.org/download/${ITEMS[kind]}/`
  + file.split('/').map(encodeURIComponent).join('/');

const HALF_DURATIONS = {
  '04': [688.61, 575.48], '05': [687.22, 578.36], '06': [683.57, 591.46],
  '07': [715.06, 550.73], '08': [748.89, 516.53], '09': [730.36, 535.13],
};
export const PONY_BLOCKS = ROWS.flatMap(([kind, season, episode, title, file, durationSeconds]) => {
  if (Array.isArray(file)) {
    // S1E04-E09 dubbed halves play as two consecutive blocks.
    return file.map((f, i) => ({
      id: `s0${season}e${episode}${i ? 'b' : 'a'}`, season, episode,
      title: {
        ar: `مهرتي الصغيرة – الموسم ${season} – الحلقة ${episode} – الجزء ${i + 1}`,
        en: `My Little Pony: Friendship Is Magic S${season}E${episode} – ${title} (Part ${i + 1})`,
        fr: `My Little Pony S${season}E${episode} – ${title} (partie ${i + 1})`,
        ja: `マイリトルポニー S${season}E${episode} – ${title} (パート${i + 1})`,
      },
      url: fileUrl(kind, f),
      durationSeconds: HALF_DURATIONS[episode][i],
    }));
  }
  return [(() => {
  const id = `s0${season}e${episode}`;
  const label = `S${season}E${episode} – ${title}`;
  const english = kind.startsWith('en');
  const parts = Array.isArray(file) ? file.map((f) => fileUrl(kind, f)) : null;
  return {
    id,
    season,
    episode,
    title: {
      ar: `مهرتي الصغيرة – الموسم ${season} – الحلقة ${episode}`,
      en: `My Little Pony: Friendship Is Magic ${label}`,
      fr: `My Little Pony : Les amies, c'est magique ${label}`,
      ja: `マイリトルポニー〜トモダチは魔法〜 ${label}`,
    },
    url: parts ? parts[0] : fileUrl(kind, file),
    // S1E04-E09 only: both dubbed halves (url is Part I).
    ...(parts ? { parts } : {}),
    durationSeconds,
    // English only: «إنجليزي»+CC badge and Arabic-subtitle pill.
    ...(english
      ? {
          english: true,
          original: true,
          subtitle: { src: `subtitles/pony/${id}.ar.vtt`, lang: 'ar', label: 'العربية' },
        }
      : {}),
  };
  })()];
});

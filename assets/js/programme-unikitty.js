// «يونيكيتي» (Unikitty!, 2017) — broadcast programme, ordered
// first-to-last across all 3 seasons (40 + 40 + 24 = 104).
// Arabic dub: 19 episodes identified by their on-screen English
// title cards / opening scenes from Archive item
// series_2090_ep_69895 (Cartoon Network Arabia broadcast,
// files series_2090_ep_<id>.mp4, no titles in metadata).
// 3 further dub files (69913, 69949, 69966) could not be
// identified with confidence, so those episodes stay English.
// English: complete from item unikitty1080p (.ia.mp4 files).
// NOTE: that item's file numbering does NOT match broadcast
// order; each file was identified by its actual title card and
// the file id is kept in ROWS below. Episode order/titles follow
// TMDB. Durations exact from the Archive metadata API.
export const UNIKITTY_EPOCH_MS = Date.UTC(2026, 11, 21, 23, 0, 0); // 2026-12-22 00:00 Africa/Algiers

// ['ar'|'en', season, episode, englishTitle, seconds, fileId]
// fileId: dub = numeric series_2090_ep_<id>; english = the
// SxxExx in the unikitty1080p file name (not broadcast order).
const ROWS = [
  ['en', 1, 1, 'Spoooooky Game', 676.03, 'S01E08'],
  ['en', 1, 2, 'Sparkle Matter Matters', 675.9, 'S01E01'],
  ['ar', 1, 3, 'No Day Like Snow Day', 633.04, '69878'],
  ['en', 1, 4, 'Action Forest', 674.28, 'S01E11'],
  ['en', 1, 5, 'Kaiju Kitty', 677.07, 'S01E13'],
  ['en', 1, 6, 'Fire & Nice', 662.09, 'S01E14'],
  ['en', 1, 7, 'Rock Friend', 675.9, 'S01E03'],
  ['en', 1, 8, 'Kitchen Chaos', 676.46, 'S01E05'],
  ['en', 1, 9, 'Crushing Defeat', 675.88, 'S01E04'],
  ['en', 1, 10, 'Wishing Well', 673.71, 'S01E10'],
  ['en', 1, 11, 'Hide N\' Seek', 662.34, 'S01E15'],
  ['en', 1, 12, 'Stuck Together', 676.61, 'S01E12'],
  ['en', 1, 13, 'Little Prince Puppycorn', 676.72, 'S01E06'],
  ['en', 1, 14, 'Pet Pet', 671.92, 'S01E17'],
  ['ar', 1, 15, 'Kitty Court', 635.28, '69888'],
  ['en', 1, 16, 'Birthday Blowout', 675.9, 'S01E02'],
  ['en', 1, 17, 'Lab Cat', 637.82, 'S01E23'],
  ['en', 1, 18, 'The Zone', 670.85, 'S01E09'],
  ['en', 1, 19, 'Too Many Unikittys', 673.32, 'S01E20'],
  ['ar', 1, 20, 'Film Fest', 577.7, '69892'],
  ['ar', 1, 21, 'Unikitty News!', 576.32, '69893'],
  ['en', 1, 22, 'Dinner Apart-y', 674.44, 'S01E18'],
  ['ar', 1, 23, 'R & Arr', 636.64, '69895'],
  ['ar', 1, 24, 'License to Punch', 642.71, '69896'],
  ['ar', 1, 25, 'Bugging Out', 612.99, '69897'],
  ['ar', 1, 26, 'Chair', 629.71, '69898'],
  ['ar', 1, 27, 'Kickflip McPuppycorn', 633.42, '69899'],
  ['ar', 1, 28, 'Super Amazing Raft Adventure', 542.4, '69900'],
  ['en', 1, 29, 'Tasty Heist', 675.69, 'S01E24'],
  ['en', 1, 30, 'Brawl Bot', 662.19, 'S01E31'],
  ['ar', 1, 31, 'Beach Daze', 577.7, '69903'],
  ['ar', 1, 32, 'Big Pup, Little Problem', 618.56, '69904'],
  ['en', 1, 33, 'Tragic Magic', 675.88, 'S01E35'],
  ['en', 1, 34, 'Dancer Danger', 670.38, 'S01E36'],
  ['en', 1, 35, 'Landlord Lord', 673.65, 'S02E05'],
  ['en', 1, 36, 'Scary Tales', 677.29, 'S01E07'],
  ['ar', 1, 37, 'Float On', 598.13, '69909'],
  ['ar', 1, 38, 'Space Mission: Danger', 546.12, '69910'],
  ['ar', 1, 39, 'Top of the Naughty List', 531.26, '69911'],
  ['en', 1, 40, 'Batkitty', 675.88, 'S02E19'],
  ['en', 2, 1, 'Pool Duel', 672.88, 'S02E03'],
  ['en', 2, 2, 'Tooth Trouble', 672.49, 'S01E39'],
  ['en', 2, 3, 'This Spells Disaster', 671.23, 'S01E38'],
  ['ar', 2, 4, 'Roadtrip Ruckus', 607.42, '69917'],
  ['en', 2, 5, 'Memory Amok', 654.85, 'S02E33'],
  ['en', 2, 6, 'Election Day', 676.23, 'S02E04'],
  ['en', 2, 7, 'No Sleep Sleepover', 672.32, 'S02E02'],
  ['ar', 2, 8, 'Unfairgrounds, Part 1', 627.16, '69919'],
  ['ar', 2, 9, 'Unfairgrounds, Part 2', 606.04, '69920'],
  ['en', 2, 10, 'Kitty & Hawk', 651.92, 'S02E10'],
  ['en', 2, 11, 'Camp Unikitty', 663.05, 'S02E06'],
  ['en', 2, 12, 'Hawkodile Sensei', 675.98, 'S02E07'],
  ['en', 2, 13, 'Perfect Moment', 674.86, 'S02E11'],
  ['en', 2, 14, 'P.L.O.T. Device', 675.76, 'S02E13'],
  ['en', 2, 15, 'Who Took Toast', 676.42, 'S02E14'],
  ['en', 2, 16, 'Rainbow Race', 666.35, 'S02E15'],
  ['en', 2, 17, 'Beep', 654.67, 'S02E16'],
  ['en', 2, 18, 'Delivery Effect', 667.18, 'S02E17'],
  ['en', 2, 19, 'Lazer Tag', 672.75, 'S02E18'],
  ['en', 2, 20, 'Trapped in Paradise', 675.56, 'S02E20'],
  ['en', 2, 21, 'Prank War', 664.94, 'S01E37'],
  ['en', 2, 22, 'Safety First', 672.06, 'S02E21'],
  ['en', 2, 23, 'Volcano', 662.22, 'S02E26'],
  ['en', 2, 24, 'First Flight', 666.6, 'S02E22'],
  ['en', 2, 25, 'Cheerleading', 674.41, 'S02E27'],
  ['en', 2, 26, 'Rag Tag', 665.45, 'S02E23'],
  ['en', 2, 27, 'Career Day', 675.9, 'S02E28'],
  ['en', 2, 28, 'Asteroid Blues', 659.95, 'S02E25'],
  ['en', 2, 29, 'The Big Trip', 668.14, 'S02E24'],
  ['en', 2, 30, 'Late Night Talky Time', 672.19, 'S02E29'],
  ['en', 2, 31, 'Welcome to the Unikingdom', 653.71, 'S02E31'],
  ['en', 2, 32, 'Time Capsule', 643.66, 'S02E32'],
  ['en', 2, 33, 'Music Videos', 673.98, 'S02E34'],
  ['en', 2, 34, 'Brock Most Wanted', 652.84, 'S02E36'],
  ['en', 2, 35, 'Bedtime Stories', 672.75, 'S03E01'],
  ['en', 2, 36, 'Grown Up Stuff', 647.75, 'S03E02'],
  ['en', 2, 37, 'Stop the Presses', 670.89, 'S03E05'],
  ['en', 2, 38, 'Castles and Kitties', 673.71, 'S03E09'],
  ['en', 2, 39, 'Brain Trust', 673.6, 'S03E10'],
  ['en', 2, 40, 'Dunklecorn', 671.62, 'S02E30'],
  ['en', 3, 1, 'Growing Pains', 643.66, 'S02E35'],
  ['en', 3, 2, 'Wiener Club', 676.61, 'S02E37'],
  ['en', 3, 3, 'Trapped in the Tower', 667.31, 'S02E38'],
  ['en', 3, 4, 'Special Delivery', 675.4, 'S02E39'],
  ['en', 3, 5, 'Scary Tales 2', 656.94, 'S02E40'],
  ['en', 3, 6, 'Old Lady Bodyguard', 657.34, 'S03E03'],
  ['en', 3, 7, 'Too Cool', 666.76, 'S03E04'],
  ['en', 3, 8, 'Guardian of the Unikingdom', 648.62, 'S03E06'],
  ['en', 3, 9, 'Cast Aside the Truth', 674.31, 'S03E07'],
  ['en', 3, 10, 'Unikitty and the Ice Pop Factory', 674.92, 'S03E08'],
  ['en', 3, 11, 'Sunken Treasure', 673.54, 'S03E11'],
  ['en', 3, 12, 'Dawn of the Donut', 646.19, 'S03E12'],
  ['ar', 3, 13, 'P.L.O.T. Device 2: Beyond the Bored Dome', 631.04, '69958'],
  ['en', 3, 14, 'The New Nemesis', 670.44, 'S03E14'],
  ['en', 3, 15, 'Baby Caterpillar', 648.26, 'S03E16'],
  ['en', 3, 16, 'Borrowed', 661.23, 'S03E15'],
  ['en', 3, 17, 'Sick Day', 673.84, 'S03E22'],
  ['en', 3, 18, 'Best Best Friends', 671.28, 'S03E19'],
  ['en', 3, 19, 'The Escape Room of Doom', 669.61, 'S03E18'],
  ['en', 3, 20, 'Last One There', 647.98, 'S03E20'],
  ['en', 3, 21, 'The Very Best Candy', 660.48, 'S03E21'],
  ['en', 3, 22, 'The Unikingdom Awards', 675.69, 'S03E17'],
  ['en', 3, 23, 'The Birthday to End All Birthdays, Part 1', 675.88, 'S03E23'],
  ['en', 3, 24, 'The Birthday to End All Birthdays, Part 2', 674.6, 'S03E24'],
];

const AR_ITEM = 'series_2090_ep_69895';
const EN_ITEM = 'unikitty1080p';
const pad = (n) => String(n).padStart(2, '0');

export const UNIKITTY_BLOCKS = ROWS.map((row) => {
  const [lang, season, episode, title, durationSeconds, fileId] = row;
  const label = `S${season}E${pad(episode)} – ${title}`;
  const block = {
    title: {
      ar: `يونيكيتي – ${label}`,
      en: `Unikitty! ${label}`,
      fr: `Unikitty! ${label}`,
      ja: `ユニキティ！ ${label}`,
    },
    url: lang === 'ar'
      ? 'https://archive.org/download/' + AR_ITEM + '/'
        + encodeURIComponent(`series_2090_ep_${fileId}.mp4`)
      : 'https://archive.org/download/' + EN_ITEM + '/'
        + encodeURIComponent(`Unikitty.${fileId}.1080p.WEBRip.x265-INFINITY.ia.mp4`),
    durationSeconds,
  };
  if (lang === 'en') {
    block.english = true; // Arabic-subs pill eligibility
    block.original = true; // drives the «إنجليزي»+CC badge in guide and now/next card
    block.subtitle = {
      src: `subtitles/unikitty/s0${season}e${pad(episode)}.ar.vtt`,
      lang: 'ar',
      label: 'العربية',
    };
  }
  return block;
});

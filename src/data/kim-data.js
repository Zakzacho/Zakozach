// «كيم بوسيبل» (Kim Possible, 2002) — 88 slots: seasons 1-4
// complete (21+30+14+22 = 87 episodes) plus the Lilo & Stitch
// crossover «Rufus» between seasons 3 and 4. Only the film
// «So the Drama» (S3E12-14) exists in Arabic dub on Archive
// (item KimPossibleSoTheDrama2005ARABHD, 640x360 h.264), so that
// one block is dubbed and covers its three slots; everything else
// is original English from item kim-possible-complete-show
// (~1080p), badged «إنجليزي» with an Arabic subtitle track at
// subtitles/kim/<id>.ar.vtt (Arabic only, no machine-English).
// Split-segment episodes (S2E06, S2E12, S2E25, S3E07, S4E19) are
// separate a/b files in the source, so 88 slots = 91 blocks
// (90 English + 1 dubbed film). S4E18/E19 in the main item are
// truncated/mislabelled (E18 half-length, E19b full-length), so
// those three files come from item kp-s-04e-18-homecoming-upset
// at the same 1080p. S3E01 exists only at 852x480 in the main
// item. Durations exact from the Archive metadata API; display
// titles correct the source file-name typos (file names kept
// verbatim for the URLs). Loaded lazily like spies/ppg-data.
export const KIM_EPOCH_MS = Date.UTC(2026, 11, 21, 23, 0, 0); // 2026-12-22 00:00 Africa/Algiers

// [kind, season, episodeLabel, englishTitle, archiveFile, seconds]
// kind: 'en' main item, 'fix' S4E18/E19 item, 'xo' crossover
// (main item), 'ar' Arabic-dubbed film (its own item).
const ROWS = [
  ['en', 1, '01', 'Crush', 'S1E01 Crush.mp4', 1306.76],
  ['en', 1, '02', 'Sink or Swim', 'S1E02 Sink or Swim.mp4', 1318.12],
  ['en', 1, '03', 'The New Ron', 'S1E03 The New Ron.mp4', 1318.4],
  ['en', 1, '04', 'Tick-Tick-Tick', 'S1E04 Tick-Tick-Tick.mp4', 1309.04],
  ['en', 1, '05', 'Downhill', 'S1E05 Downhill.mp4', 1317.84],
  ['en', 1, '06', 'Bueno Nacho', 'S1E06 Bueno Nacho.mp4', 1308.48],
  ['en', 1, '07', 'Number One', 'S1E07 Number One.mp4', 1318.16],
  ['en', 1, '08', 'Mind Games', 'S1E08 Mind Games.mp4', 1317.32],
  ['en', 1, '09', 'Attack of the Killer Bebes', 'S1E09 Attack of the Killer Bebes.mp4', 1317.76],
  ['en', 1, '10', 'Royal Pain', 'S1E10 Royal Pain.mp4', 1317.72],
  ['en', 1, '11', 'Coach Possible', 'S1E11 Coach Possible.mp4', 1317.32],
  ['en', 1, '12', 'Pain King vs. Cleopatra', 'S1E12 Pain King Vs. Cleopatra.mp4', 1317.08],
  ['en', 1, '13', 'Monkey Fist Strikes', 'S1E13 Monkey Fist Strikes.mp4', 1317.16],
  ['en', 1, '14', 'October 31st', 'S1E14 October 31st.mp4', 1317.56],
  ['en', 1, '15', 'All the News', 'S1E15 All the News.mp4', 1318.0],
  ['en', 1, '16', 'Kimitation Nation', 'S1E16 Kimitation Nation.mp4', 1317.88],
  ['en', 1, '17', 'The Twin Factor', 'S1E17 The Twin Factor.mp4', 1316.92],
  ['en', 1, '18', 'Animal Attraction', 'S1E18 Animal Attraction.mp4', 1316.8],
  ['en', 1, '19', 'Monkey Ninjas in Space', 'S1E19 Monkey Ninjas in Space.mp4', 1317.36],
  ['en', 1, '20', 'Ron the Man', 'S1E20 Ron the Man.mp4', 1317.76],
  ['en', 1, '21', 'Low Budget', 'S1E21 Low Budget.mp4', 1317.48],
  ['en', 2, '01', 'Naked Genius', 'S2E01 Naked Genius.mp4', 1372.83],
  ['en', 2, '02', 'Grudge Match', 'S2E02 Grudge Match.mp4', 1374.37],
  ['en', 2, '03', 'Two to Tutor', 'S2E03 Two to Tutor.mp4', 1371.91],
  ['en', 2, '04', 'The Ron Factor', 'S2E04 The Ron Factor.mp4', 1373.75],
  ['en', 2, '05', 'Car Trouble', 'S2E05 Car Trouble.mp4', 1372.66],
  ['en', 2, '06a', 'Rufus in Show', 'S2E06a Rufus in Show.mp4', 696.92],
  ['en', 2, '06b', 'Adventure in Rufus-Sitting', 'S2E06b Adventure in Rufus-Sitting.mp4', 676.97],
  ['en', 2, '07', 'Job Unfair', 'S2E07 Job Unfair.mp4', 1375.71],
  ['en', 2, '08', 'The Golden Years', 'S2E08 The Golden Years.mp4', 1376.33],
  ['en', 2, '09', 'Virtu-Ron', 'S2E09 Virtu-Ron.mp4', 1373.87],
  ['en', 2, '10', 'The Fearless Ferret', 'S2E10 The Fearless Ferret.mp4', 1376.5],
  ['en', 2, '11', 'Exchange', 'S2E11 Exchange.mp4', 1376.46],
  ['en', 2, '12a', 'Rufus vs. Commodore Puddles', 'S2E12a Rufus Vs. Commodore Puddles.mp4', 696.34],
  ['en', 2, '12b', 'Day of the Snowmen', 'S2E12b Day of the Snowmen.mp4', 680.35],
  ['en', 2, '13', 'A Sitch in Time - Present', 'S2E13 A Sitch in Time - Present.mp4', 1376.58],
  ['en', 2, '14', 'A Sitch in Time - Past', 'S2E14 A Sitch in Time - Past.mp4', 1376.46],
  ['en', 2, '15', 'A Sitch in Time - Future', 'S2E15 A Sitch in Time - Future.mp4', 1376.5],
  ['en', 2, '16', 'A Very Possible Christmas', 'S2E16 A Very Possible Christmas.mp4', 1376.63],
  ['en', 2, '17', 'Queen Bebe', 'S2E17 Queen Bebe.mp4', 1376.5],
  ['en', 2, '18', 'Hidden Talent', 'S2E18 Hidden Talent.mp4', 1376.58],
  ['en', 2, '19', 'Return to Camp Wannaweep', 'S2E19 Return tp Camp Wannaweep.mp4', 1376.46],
  ['en', 2, '20', 'Go Team Go', 'S2E20 Go Team Go.mp4', 1376.5],
  ['en', 2, '21', 'The Full Monkey', 'S2E21 The Full Monkey.mp4', 1376.5],
  ['en', 2, '22', 'Blush', 'S2E22 Blush.mp4', 1376.58],
  ['en', 2, '23', 'Partners', 'S2E23 Partners.mp4', 1373.75],
  ['en', 2, '24', 'Oh Boyz', 'S2E24 Oh Boyz.mp4', 1376.42],
  ['en', 2, '25a', 'Sick Day', 'S2E25a Sick Day.mp4', 698.18],
  ['en', 2, '25b', 'The Truth Hurts', 'S2E25b The Truth Hurts.mp4', 677.51],
  ['en', 2, '26', 'Mother\'s Day', 'S2E26 Mother\'s Day.mp4', 1376.5],
  ['en', 2, '27', 'Motor Ed', 'S2E27 Motor Ed.mp4', 1376.5],
  ['en', 2, '28', 'Ron Millionaire', 'S2E28 Ron Millionaire.mp4', 1376.5],
  ['en', 2, '29', 'Triple S', 'S2E29 Triple S.mp4', 1376.5],
  ['en', 2, '30', 'Rewriting History', 'S2E30 Rewritting History.mp4', 1376.67],
  ['en', 3, '01', 'Steal Wheels', 'S3E01 Steal Wheels.mp4', 1376.04],
  ['en', 3, '02', 'Emotion Sickness', 'S3E02 Emotion Sickness.mp4', 1376.5],
  ['en', 3, '03', 'Bonding', 'S3E03 Bonding.mp4', 1376.67],
  ['en', 3, '04', 'Bad Boy', 'S3E04 Bad Boy.mp4', 1376.58],
  ['en', 3, '05', 'Showdown at the Crooked D', 'S3E05 Showdown at the Crooked D.mp4', 1376.42],
  ['en', 3, '06', 'Dimension Twist', 'S3E06 Dimonsion Twist.mp4', 1376.5],
  ['en', 3, '07a', 'Overdue', 'S3E07a Overdue.mp4', 697.09],
  ['en', 3, '07b', 'Roachie', 'S3E07b Roachie.mp4', 677.64],
  ['en', 3, '08', 'Rappin\' Drakken', 'S3E08 Rappin\' Drakken.mp4', 1376.63],
  ['en', 3, '09', 'Team Impossible', 'S3E09 Team Impossible.mp4', 1376.54],
  ['en', 3, '10', 'Gorilla Fist', 'S3E10 Gorilla Fist.mp4', 1376.63],
  ['en', 3, '11', 'And the Mole Rat Will Be CGI', 'S3E11 And the Mole Rat Will Be CGI.mp4', 1376.54],
  ['ar', 3, '12-14', 'So the Drama', 'فيلم Kim Possible_ So the Drama 2005 مدبلج _ عرب اتش دي - ARAB HD.mp4', 4074.91],
  ['xo', 0, 'crossover', 'Rufus (Lilo & Stitch crossover)', 'Lilo & Stitch The Series S2E19 Rufus.mp4', 1270.58],
  ['en', 4, '01', 'Ill Suited', 'S4E01 Ill Suited.mp4', 1372.96],
  ['en', 4, '02', 'The Big Job', 'S4E02 The Big Job.mp4', 1372.91],
  ['en', 4, '03', 'Trading Faces', 'S4E03 Trading Faces.mp4', 1372.87],
  ['en', 4, '04', 'The Cupid Effect', 'S4E04 The Cupid Effect.mp4', 1372.83],
  ['en', 4, '05', 'Car Alarm', 'S4E05 Car Alarm.mp4', 1372.96],
  ['en', 4, '06', 'Mad Dogs and Aliens', 'S4E06 Mad Dogs and Aliens.mp4', 1372.83],
  ['en', 4, '07', 'Grande Size Me', 'S4E07 Grande Size Me.mp4', 1372.83],
  ['en', 4, '08', 'Clothes Minded', 'S4E08 Clothes Minded.mp4', 1372.96],
  ['en', 4, '09', 'Big Brother', 'S4E09 Big Brother.mp4', 1372.91],
  ['en', 4, '10', 'Fashion Victim', 'S4E10 Fashion Victim.mp4', 1372.91],
  ['en', 4, '11', 'Odds Man In', 'S4E11 Odds Man In.mp4', 1372.83],
  ['en', 4, '12', 'Stop Team Go', 'S4E12 Stop Team Go.mp4', 1372.83],
  ['en', 4, '13', 'Cap\'n Drakken', 'S4E13 Cap\'n Drakken.mp4', 1372.83],
  ['en', 4, '14', 'Mathter and Fervent', 'S4E14 Mathter and Fervent.mp4', 1372.91],
  ['en', 4, '15', 'The Mentor of Our Discontent', 'S4E15 The Mentor of Our Discontent.mp4', 1369.74],
  ['en', 4, '16', 'Oh No! Yono!', 'S4E16 Oh No! Yono!.mp4', 1369.7],
  ['en', 4, '17', 'Clean Slate', 'S4E17 Clean Slate.mp4', 1369.79],
  ['fix', 4, '18', 'Homecoming Upset', 'KP S04e18 - Homecoming Upset.mp4', 1370.18],
  ['fix', 4, '19a', 'Chasing Rufus', 'KP S04e19a - Chasing Rufus.mp4', 688.66],
  ['fix', 4, '19b', 'Nursery Crimes', 'KP S04e19b - Nursery Crimes.mp4', 684.76],
  ['en', 4, '20', 'Larry\'s Birthday', 'S4E20 Larry\'s Birthday.mp4', 1369.79],
  ['en', 4, '21', 'Graduation Part I', 'S4E21 Graduation Part I.mp4', 1369.7],
  ['en', 4, '22', 'Graduation Part II', 'S4E22 Graduation Part II.mp4', 1369.74],
];

const ITEMS = {
  en: 'kim-possible-complete-show',
  xo: 'kim-possible-complete-show',
  fix: 'kp-s-04e-18-homecoming-upset',
  ar: 'KimPossibleSoTheDrama2005ARABHD',
};

export const KIM_BLOCKS = ROWS.map(([kind, season, episode, title, file, durationSeconds]) => {
  const id = kind === 'xo' ? 'crossover' : `s0${season}e${episode}`;
  const label = kind === 'xo'
    ? `Crossover – ${title}`
    : kind === 'ar'
      ? `S${season}E${episode} – ${title} (film)`
      : `S${season}E${episode} – ${title}`;
  const english = kind !== 'ar';
  return {
    id,
    season,
    episode,
    title: {
      ar: kind === 'ar' ? `كيم بوسيبل – ${label} – مدبلج` : `كيم بوسيبل – ${label}`,
      en: `Kim Possible ${label}`,
      fr: `Kim Possible ${label}`,
      ja: `キム・ポッシブル ${label}`,
    },
    url: `https://archive.org/download/${ITEMS[kind]}/` + encodeURIComponent(file),
    durationSeconds,
    // English only: «إنجليزي»+CC badge and Arabic-subtitle pill.
    ...(english
      ? {
          english: true,
          original: true,
          subtitle: { src: `subtitles/kim/${id}.ar.vtt`, lang: 'ar', label: 'العربية' },
        }
      : {}),
  };
});

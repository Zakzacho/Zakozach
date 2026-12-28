// «هيرو 108» (Hero: 108) — broadcast programme, ordered
// first-to-last: two seasons of 26 episodes, each episode split
// into its two 11-minute segments (a/b) as separate blocks —
// 104 segments in all, all in original English. Source: Archive
// item hero-108-full-series (1280x720 MPEG4, file name rebuilt
// from overall episode number/segment/title below; overall
// episodes 1-26 are season 1, 27-52 season 2). Every segment
// carries the «إنجليزي» badge (+ tiny CC hint), same as PPG.
// Durations exact from the Archive metadata API. Loaded lazily
// like ppg-data. Arabic subtitle track per segment at
// subtitles/hero108/<id>.ar.vtt (id = sXXeYYa/b).
// Loop 20:46:53.53.
export const HERO108_EPOCH_MS = Date.UTC(2026, 11, 21, 23, 0, 0); // 2026-12-22 00:00 Africa/Algiers

// [season, episode, segment, englishTitle, seconds]
const ROWS = [
  [1, 1, 'a', 'Rabbit Castle', 719.01],
  [1, 1, 'b', 'Elephant Castle', 719.01],
  [1, 2, 'a', 'Liger Castle', 719.01],
  [1, 2, 'b', 'Camel Castle', 719.01],
  [1, 3, 'a', 'Parrot Castle', 719.01],
  [1, 3, 'b', 'Turtle Cannon Competition', 720],
  [1, 4, 'a', 'Pandaffe Castle', 719.01],
  [1, 4, 'b', 'Eagle Castle', 720],
  [1, 5, 'a', 'Baboon Castle', 719.01],
  [1, 5, 'b', 'Folk Game Competition', 719.01],
  [1, 6, 'a', 'Pitched Battle of the Tank Army - Part 1', 719.98],
  [1, 6, 'b', 'Pitched Battle of the Tank Army - Part 2', 720],
  [1, 7, 'a', 'Camel Castle - Part 2', 720],
  [1, 7, 'b', 'Turtle Cannon Competition II', 719.98],
  [1, 8, 'a', 'Elephant Castle II', 720],
  [1, 8, 'b', 'Peacock Castle', 720],
  [1, 9, 'a', 'The Pitched Battle of the Navies - Part 1', 720],
  [1, 9, 'b', 'The Pitched Battle of the Navies - Part 2', 720],
  [1, 10, 'a', 'Dog Castle', 720],
  [1, 10, 'b', 'Rhino Castle', 720],
  [1, 11, 'a', 'Lion Castle', 719.98],
  [1, 11, 'b', 'Crocodile Castle', 720],
  [1, 12, 'a', 'Cat Castle', 720],
  [1, 12, 'b', 'Cheetah Castle', 720],
  [1, 13, 'a', 'The Air Battle', 719.98],
  [1, 13, 'b', 'Shark Castle', 720],
  [1, 14, 'a', 'Parrot Castle II', 720],
  [1, 14, 'b', 'Folk Game Competition II', 720],
  [1, 15, 'a', 'Snake Castle', 720],
  [1, 15, 'b', 'Octopus Castle', 720],
  [1, 16, 'a', 'EgretOx Castle', 720],
  [1, 16, 'b', 'Firework Festival of East Citadel', 719.01],
  [1, 17, 'a', 'Chameleon Castle', 720],
  [1, 17, 'b', 'Bald Eagle Castle', 720],
  [1, 18, 'a', 'Crab Castle', 720],
  [1, 18, 'b', 'Fierce Battle of the Pig & Skunk Armies', 719.01],
  [1, 19, 'a', 'Pitched Battle of the Great Wall Train - Part 1', 718.96],
  [1, 19, 'b', 'Pitched Battle of the Great Wall Train - Part 2', 719.01],
  [1, 20, 'a', 'Turtle Cannon Competition III', 720],
  [1, 20, 'b', 'Scorpion Castle', 720],
  [1, 21, 'a', 'Table Soccer Competition', 720],
  [1, 21, 'b', 'Groundhog Castle', 720],
  [1, 22, 'a', 'Duckbill Castle', 720],
  [1, 22, 'b', 'Ostrich Castle', 720],
  [1, 23, 'a', 'Deer Castle', 720],
  [1, 23, 'b', 'Porcupine Castle', 719.01],
  [1, 24, 'a', 'Sheep Castle', 719.98],
  [1, 24, 'b', 'Penguin Castle', 720],
  [1, 25, 'a', 'Frog Castle', 720],
  [1, 25, 'b', 'Cheetah Castle II', 720],
  [1, 26, 'a', 'Pitched Battle of the Air Force Part 1', 719.01],
  [1, 26, 'b', 'Pitched Battle of the Air Force Part 2', 719.01],
  [2, 1, 'a', 'The Rise of Lin Chung Part One', 679.02],
  [2, 1, 'b', 'The Rise Of Lin Chung Part Two', 759.01],
  [2, 2, 'a', 'Terra Cotta Warriors', 719.01],
  [2, 2, 'b', 'Strongest Punch and Kick', 719.01],
  [2, 3, 'a', 'Stringray', 719.01],
  [2, 3, 'b', 'Pangolin Castle', 719.01],
  [2, 4, 'a', 'The Lizard King', 719.01],
  [2, 4, 'b', 'Prince of Seagulls', 719.01],
  [2, 5, 'a', 'The Fruiter', 719.01],
  [2, 5, 'b', 'Star Nosed Moles', 719.01],
  [2, 6, 'a', 'Big Baby Turtles Part One', 719.01],
  [2, 6, 'b', 'Big Baby Turtles Part Two', 719.01],
  [2, 7, 'a', 'Shadow Monster', 719.01],
  [2, 7, 'b', 'Duo Cannon', 719.01],
  [2, 8, 'a', 'Second to None', 719.01],
  [2, 8, 'b', 'The Hamster King', 719.01],
  [2, 9, 'a', 'The Return of the Pterodactyls', 719.01],
  [2, 9, 'b', 'White Crane', 719.01],
  [2, 10, 'a', 'The Eyes of Mighty Ray Part One', 719.01],
  [2, 10, 'b', 'The Eyes of Mighty Ray Part Two', 719.01],
  [2, 11, 'a', 'Animal Collector', 719.01],
  [2, 11, 'b', 'Resurrection of T-Rex', 719.01],
  [2, 12, 'a', 'Revenge of the Commander of Darkness', 719.01],
  [2, 12, 'b', 'The Sword of Dark Fire', 719.01],
  [2, 13, 'a', 'Enter the Dragon', 719.01],
  [2, 13, 'b', 'Ninja Fight', 719.01],
  [2, 14, 'a', 'Fox King and the Arachno Tanks', 719.01],
  [2, 14, 'b', 'The Ghost Ship', 719.01],
  [2, 15, 'a', 'Jellyfish Jam', 719.01],
  [2, 15, 'b', 'Demon Heartland', 719.01],
  [2, 16, 'a', 'Leech King', 719.01],
  [2, 16, 'b', 'The Third Squad', 719.01],
  [2, 17, 'a', 'The Seahorse Temptation', 719.01],
  [2, 17, 'b', 'Sloth King', 719.01],
  [2, 18, 'a', 'Animals Inside Part One', 719.01],
  [2, 18, 'b', 'Animals Inside Part Two', 719.01],
  [2, 19, 'a', 'The Dark Below', 719.01],
  [2, 19, 'b', 'Gladiators', 719.01],
  [2, 20, 'a', 'Monster Castle', 719.01],
  [2, 20, 'b', 'The Yeti & Phoenix', 719.01],
  [2, 21, 'a', 'Collision Course', 719.01],
  [2, 21, 'b', 'Cyber Animals', 719.01],
  [2, 22, 'a', 'Roto-Wolves', 719.01],
  [2, 22, 'b', 'Teammates', 719.01],
  [2, 23, 'a', 'HighRoller Hydra', 719.01],
  [2, 23, 'b', 'Time To Go Home', 719.01],
  [2, 24, 'a', 'Marine Mine', 719.01],
  [2, 24, 'b', 'About Faces', 719.01],
  [2, 25, 'a', 'The Professionals', 719.01],
  [2, 25, 'b', 'Swamp Hippos', 719.01],
  [2, 26, 'a', 'Bronze Giant Part One', 719.01],
  [2, 26, 'b', 'Bronze Giant Part Two', 719.01],
];

const ITEM = 'hero-108-full-series';
const pad = (n) => String(n).padStart(2, '0');

export const HERO108_BLOCKS = ROWS.map(([season, episode, segment, title, durationSeconds]) => {
  const overall = (season - 1) * 26 + episode;
  const id = `s${pad(season)}e${pad(episode)}${segment}`;
  const label = `S${season}E${pad(episode)}${segment} – ${title}`;
  return {
    title: {
      ar: `هيرو 108 – ${label}`,
      en: `Hero: 108 ${label}`,
      fr: `Hero: 108 ${label}`,
      ja: `ヒーロー108 ${label}`,
    },
    url: 'https://archive.org/download/' + ITEM + '/'
      + encodeURIComponent(`${overall}${segment} ${title}.mp4`),
    durationSeconds,
    english: true, // Arabic-subs pill eligibility
    original: true, // drives the «إنجليزي»+CC badge in guide and now/next card
    subtitle: { src: `subtitles/hero108/${id}.ar.vtt`, lang: 'ar', label: 'العربية' },
  };
});

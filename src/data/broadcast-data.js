// Darnafull broadcast archive — THE file to edit when adding real blocks.
//
// How to replace the sample blocks with Zakaria's own archive:
//   1. Upload each day to Internet Archive as one item, e.g.
//      "darnafull-day01" containing day01-block1.mp4 … day01-block8.mp4
//      (MP4 H.264 + AAC, max 480p, 700–1000 kbps, Fast Start if possible).
//   2. Replace BROADCAST_BLOCKS below with one entry per block, in order:
//        { title: { ar: 'اليوم 01 – الكتلة 1', en: 'Day 01 – Block 1',
//                   fr: 'Jour 01 – Bloc 1', ja: '1日目 – ブロック1' },
//          url: 'https://archive.org/download/darnafull-day01/day01-block1.mp4',
//          durationSeconds: 10800 }
//      durationSeconds MUST be the file's exact length in seconds, or
//      visitors will drift apart. (Archive.org metadata API:
//      https://archive.org/metadata/<item> lists each file's length.)
//   3. Set BROADCAST_EPOCH_MS once to the launch moment (block 1 start).
//      Never change it afterwards, or the whole schedule shifts.
//   4. To add a new day later, just append its blocks; the archive loops
//      from the start when it ends. An empty BROADCAST_BLOCKS shows the
//      elegant «قريبًا / Coming soon» state instead of the player.
//
// The blocks below are SAMPLE placeholders: 36 public-domain vintage
// cartoon episodes hosted on Internet Archive (320×240, ~512 kbps —
// old-TV flavour, 4:17:34 loop), used only so the broadcast section
// works end-to-end before the real archive arrives. Series are
// interleaved so the same show never plays twice in a row. Durations verified via the archive.org metadata API and every
// file verified to answer HTTP 206 range requests (seekable mid-file).

// Sample epoch: 2026-12-21 00:00 Africa/Algiers (UTC+1).
export const BROADCAST_EPOCH_MS = Date.UTC(2026, 11, 20, 23, 0, 0);

export const BROADCAST_BLOCKS = [
  {
    title: {
      ar: 'فيليكس: الإوزة التي باضت ذهبًا (1936)',
      en: 'Felix the Cat: The Goose That Laid the Golden Egg (1936)',
      fr: 'Félix le Chat : L\'Oie aux œufs d\'or (1936)',
      ja: 'フィリックス：金の卵を産むガチョウ (1936)',
    },
    url: 'https://archive.org/download/felix_the_cat_the_goos_that_laid_the_golden_egg/felix_the_cat_the_goos_that_laid_the_golden_egg_512kb.mp4',
    durationSeconds: 428.99,
  },
  {
    title: {
      ar: 'بيتي بوب والجد (1935)',
      en: 'Betty Boop and Grampy (1935)',
      fr: 'Betty Boop et Grand-père (1935)',
      ja: 'ベティ・ブープとおじいちゃん (1935)',
    },
    url: 'https://archive.org/download/bb_and_grampy/bb_and_grampy_512kb.mp4',
    durationSeconds: 418.59,
  },
  {
    title: {
      ar: 'باباي رئيسًا (1956)',
      en: 'Popeye for President (1956)',
      fr: 'Popeye président (1956)',
      ja: 'ポパイ大統領 (1956)',
    },
    url: 'https://archive.org/download/Popeye_forPresident/Popeye_forPresident_512kb.mp4',
    durationSeconds: 370.3,
  },
  {
    title: {
      ar: 'غابي: كل شيء على ما يرام (1941)',
      en: 'Gabby: All\'s Well (1941)',
      fr: 'Gabby : Tout va bien (1941)',
      ja: 'ギャビー：万事順調 (1941)',
    },
    url: 'https://archive.org/download/gabby_alls_well/gabby_alls_well_512kb.mp4',
    durationSeconds: 393.26,
  },
  {
    title: {
      ar: 'سوبرمان: العالم المجنون (1941)',
      en: 'Superman: The Mad Scientist (1941)',
      fr: 'Superman : Le Savant fou (1941)',
      ja: 'スーパーマン：マッド・サイエンティスト (1941)',
    },
    url: 'https://archive.org/download/superman_1941/superman_1941_512kb.mp4',
    durationSeconds: 620.78,
  },
  {
    title: {
      ar: 'بيتي بوب: بياض الثلج (1933)',
      en: 'Betty Boop: Snow White (1933)',
      fr: 'Betty Boop : Blanche-Neige (1933)',
      ja: 'ベティ・ブープ：白雪姫 (1933)',
    },
    url: 'https://archive.org/download/bb_snow_white/bb_snow_white_512kb.mp4',
    durationSeconds: 424.08,
  },
  {
    title: {
      ar: 'مفاجأة بابا نويل (1947)',
      en: 'Santa\'s Surprise (1947)',
      fr: 'La Surprise du Père Noël (1947)',
      ja: 'サンタのサプライズ (1947)',
    },
    url: 'https://archive.org/download/SantasSuprise/SantasSuprise_512kb.mp4',
    durationSeconds: 466.28,
  },
  {
    title: {
      ar: 'باباي الوطني (1957)',
      en: 'Patriotic Popeye (1957)',
      fr: 'Popeye patriote (1957)',
      ja: '愛国ポパイ (1957)',
    },
    url: 'https://archive.org/download/popeye_patriotic_popeye/popeye_patriotic_popeye_512kb.mp4',
    durationSeconds: 363.16,
  },
  {
    title: {
      ar: 'بيتي بوب: كُن إنسانًا (1936)',
      en: 'Betty Boop: Be Human (1936)',
      fr: 'Betty Boop : Sois humain (1936)',
      ja: 'ベティ・ブープ：人間らしく (1936)',
    },
    url: 'https://archive.org/download/bb_be_human/bb_be_human_512kb.mp4',
    durationSeconds: 388.54,
  },
  {
    title: {
      ar: 'حياة هيكتور الصاخبة (1948)',
      en: 'Hector\'s Hectic Life (1948)',
      fr: 'La Vie agitée d\'Hector (1948)',
      ja: 'ヘクターのてんやわんやな生活 (1948)',
    },
    url: 'https://archive.org/download/hectors_hectic_life/hectors_hectic_life_512kb.mp4',
    durationSeconds: 388.49,
  },
  {
    title: {
      ar: 'باباي: سيارة الأجرة المجنونة (1954)',
      en: 'Popeye: Taxi-Turvy (1954)',
      fr: 'Popeye : Taxi fou (1954)',
      ja: 'ポパイ：タクシー騒動 (1954)',
    },
    url: 'https://archive.org/download/popeye_taxi-turvey/popeye_taxi-turvey_512kb.mp4',
    durationSeconds: 363.0,
  },
  {
    title: {
      ar: 'فندق بيت العنكبوت (1936)',
      en: 'The Cobweb Hotel (1936)',
      fr: 'L\'Hôtel toile d\'araignée (1936)',
      ja: 'クモの巣ホテル (1936)',
    },
    url: 'https://archive.org/download/the_cobweb_hotel/the_cobweb_hotel_512kb.mp4',
    durationSeconds: 473.04,
  },
  {
    title: {
      ar: 'بيتي بوب: كُن طفلًا طيبًا (1935)',
      en: 'Betty Boop: Baby Be Good (1935)',
      fr: 'Betty Boop : Sois sage, bébé (1935)',
      ja: 'ベティ・ブープ：いい子にして (1935)',
    },
    url: 'https://archive.org/download/Betty_Boop_Baby_Be_Good_1935/Betty_Boop_Baby_Be_Good_1935_512kb.mp4',
    durationSeconds: 463.36,
  },
  {
    title: {
      ar: 'سوبرمان: الوحوش الميكانيكية (1941)',
      en: 'Superman: The Mechanical Monsters (1941)',
      fr: 'Superman : Les Monstres mécaniques (1941)',
      ja: 'スーパーマン：機械モンスター (1941)',
    },
    url: 'https://archive.org/download/superman_the_mechanical_monsters/superman_the_mechanical_monsters_512kb.mp4',
    durationSeconds: 614.88,
  },
  {
    title: {
      ar: 'رودولف ذو الأنف الأحمر (1948)',
      en: 'Rudolph the Red-Nosed Reindeer (1948)',
      fr: 'Rodolphe le renne au nez rouge (1948)',
      ja: '赤鼻のトナカイ ルドルフ (1948)',
    },
    url: 'https://archive.org/download/RudolphTheRed-nosedReindeer1948/RudolphTheRed-nosedReindeer1948_512kb.mp4',
    durationSeconds: 491.71,
  },
  {
    title: {
      ar: 'باباي المحقق الخاص (1954)',
      en: 'Private Eye Popeye (1954)',
      fr: 'Popeye détective privé (1954)',
      ja: '私立探偵ポパイ (1954)',
    },
    url: 'https://archive.org/download/popeye_private_eye_popeye/popeye_private_eye_popeye_512kb.mp4',
    durationSeconds: 392.62,
  },
  {
    title: {
      ar: 'بيتي بوب: سندريلا المسكينة (1934)',
      en: 'Betty Boop: Poor Cinderella (1934)',
      fr: 'Betty Boop : Pauvre Cendrillon (1934)',
      ja: 'ベティ・ブープ：かわいそうなシンデレラ (1934)',
    },
    url: 'https://archive.org/download/bb_poor_cinderella/bb_poor_cinderella_512kb.mp4',
    durationSeconds: 621.12,
  },
  {
    title: {
      ar: 'جاك فروست (1934)',
      en: 'Jack Frost (1934)',
      fr: 'Jack Frost (1934)',
      ja: 'ジャック・フロスト (1934)',
    },
    url: 'https://archive.org/download/JackFrost_/JackFrost_512kb.mp4',
    durationSeconds: 511.39,
  },
  {
    title: {
      ar: 'بيتي بوب في بلاد العجائب (1933)',
      en: 'Betty Boop: Betty in Blunderland (1933)',
      fr: 'Betty Boop au pays des merveilles (1933)',
      ja: 'ベティ・ブープ：不思議の国 (1933)',
    },
    url: 'https://archive.org/download/bb_betty_in_blunderland/bb_betty_in_blunderland_512kb.mp4',
    durationSeconds: 393.49,
  },
  {
    title: {
      ar: 'كاسبر الشبح الودود: ليلة الأشباح الطيبة (1948)',
      en: 'Casper the Friendly Ghost: There\'s Good Boos Tonight (1948)',
      fr: 'Casper le gentil fantôme : Bons fantômes ce soir (1948)',
      ja: 'キャスパー：今夜はいいお化け (1948)',
    },
    url: 'https://archive.org/download/noveltoon_casper_tfg_theres_good_boos_tonight/noveltoon_casper_tfg_theres_good_boos_tonight_512kb.mp4',
    durationSeconds: 524.83,
  },
  {
    title: {
      ar: 'باباي والنوم (1952)',
      en: 'Shuteye Popeye (1952)',
      fr: 'Popeye et le sommeil (1952)',
      ja: 'ポパイと眠気 (1952)',
    },
    url: 'https://archive.org/download/popeye_shuteye_popeye/popeye_shuteye_popeye_512kb.mp4',
    durationSeconds: 382.05,
  },
  {
    title: {
      ar: 'شقي لكن لطيف (1947)',
      en: 'Naughty but Mice (1947)',
      fr: 'Vilains mais gentils (1947)',
      ja: 'いたずらだけど優しい (1947)',
    },
    url: 'https://archive.org/download/noveltoon_naughty_but_nice/noveltoon_naughty_but_nice_512kb.mp4',
    durationSeconds: 403.54,
  },
  {
    title: {
      ar: 'سوبرمان: الزلزال الكهربائي (1942)',
      en: 'Superman: Electric Earthquake (1942)',
      fr: 'Superman : Tremblement de terre électrique (1942)',
      ja: 'スーパーマン：電気地震 (1942)',
    },
    url: 'https://archive.org/download/superman_electric_earthquake/superman_electric_earthquake_512kb.mp4',
    durationSeconds: 522.62,
  },
  {
    title: {
      ar: 'بيتي بوب: جنون الشطرنج (1932)',
      en: 'Betty Boop: Chess Nuts (1932)',
      fr: 'Betty Boop : Folie des échecs (1932)',
      ja: 'ベティ・ブープ：チェス狂 (1932)',
    },
    url: 'https://archive.org/download/bb_chess_nuts/bb_chess_nuts_512kb.mp4',
    durationSeconds: 371.52,
  },
  {
    title: {
      ar: 'العقعقان الثرثاران (1946)',
      en: 'The Talking Magpies (1946)',
      fr: 'Les Pies bavardes (1946)',
      ja: 'おしゃべりカササギ (1946)',
    },
    url: 'https://archive.org/download/the_talking_magpies/the_talking_magpies_512kb.mp4',
    durationSeconds: 392.59,
  },
  {
    title: {
      ar: 'باباي: رعب حتى النهاية (1954)',
      en: 'Popeye: Fright to the Finish (1954)',
      fr: 'Popeye : Peur jusqu\'au bout (1954)',
      ja: 'ポパイ：最後まで恐怖 (1954)',
    },
    url: 'https://archive.org/download/popeye_fright_to_the_finish/popeye_fright_to_the_finish_512kb.mp4',
    durationSeconds: 381.42,
  },
  {
    title: {
      ar: 'بيتي بوب: موسيقيو الجبال (1939)',
      en: 'Betty Boop: Musical Mountaineers (1939)',
      fr: 'Betty Boop : Musiciens des montagnes (1939)',
      ja: 'ベティ・ブープ：山の音楽家 (1939)',
    },
    url: 'https://archive.org/download/bb_musical_mountaineers/bb_musical_mountaineers_512kb.mp4',
    durationSeconds: 370.2,
  },
  {
    title: {
      ar: 'وودي نقار الخشب: فوضى المؤونة (1941)',
      en: 'Woody Woodpecker: Pantry Panic (1941)',
      fr: 'Woody Woodpecker : Panique au garde-manger (1941)',
      ja: 'ウッディー・ウッドペッカー：食料庫パニック (1941)',
    },
    url: 'https://archive.org/download/woody_woodpecker_pantry_panic/woody_woodpecker_pantry_panic_512kb.mp4',
    durationSeconds: 411.51,
  },
  {
    title: {
      ar: 'باباي: أنا لا أخاف (1956)',
      en: 'Popeye: I Don\'t Scare (1956)',
      fr: 'Popeye : Je n\'ai pas peur (1956)',
      ja: 'ポパイ：怖くない (1956)',
    },
    url: 'https://archive.org/download/popeye_i_dont_scare/popeye_i_dont_scare_512kb.mp4',
    durationSeconds: 366.53,
  },
  {
    title: {
      ar: 'الفأر الخارق: الذئب! الذئب! (1944)',
      en: 'Mighty Mouse: Wolf! Wolf! (1944)',
      fr: 'Mighty Mouse : Au loup ! (1944)',
      ja: 'マイティ・マウス：オオカミだ！ (1944)',
    },
    url: 'https://archive.org/download/mighty_mouse_wolf_wolf/mighty_mouse_wolf_wolf_512kb.mp4',
    durationSeconds: 371.77,
  },
  {
    title: {
      ar: 'بيتي بوب: لغة خاصة بي (1935)',
      en: 'Betty Boop: A Language All My Own (1935)',
      fr: 'Betty Boop : Ma propre langue (1935)',
      ja: 'ベティ・ブープ：私だけの言葉 (1935)',
    },
    url: 'https://archive.org/download/Betty_Boop_a_Language_All_My_Own_1935/Betty_Boop_a_Language_All_My_Own_1935_512kb.mp4',
    durationSeconds: 334.93,
  },
  {
    title: {
      ar: 'سوبرمان: الساعة الحادية عشرة (1942)',
      en: 'Superman: Eleventh Hour (1942)',
      fr: 'Superman : La Onzième Heure (1942)',
      ja: 'スーパーマン：第十一の時 (1942)',
    },
    url: 'https://archive.org/download/superman_eleventh_hour/superman_eleventh_hour_512kb.mp4',
    durationSeconds: 478.94,
  },
  {
    title: {
      ar: 'أودري الصغيرة: الإوزة المضحكة (1950)',
      en: 'Little Audrey: Goofy Goofy Gander (1950)',
      fr: 'Petite Audrey : L\'Oie farfelue (1950)',
      ja: 'リトル・オードリー：おかしなガチョウ (1950)',
    },
    url: 'https://archive.org/download/little_audry_goofy_goofy_gander/little_audry_goofy_goofy_gander_512kb.mp4',
    durationSeconds: 409.58,
  },
  {
    title: {
      ar: 'باباي: السندباد الشرير (1952)',
      en: 'Popeye the Sailor: Big Bad Sinbad (1952)',
      fr: 'Popeye le marin : Sinbad le méchant (1952)',
      ja: '船乗りポパイ：悪いシンドバッド (1952)',
    },
    url: 'https://archive.org/download/popeye_big_bad_sinbad/popeye_big_bad_sinbad_512kb.mp4',
    durationSeconds: 302.6,
  },
  {
    title: {
      ar: 'بيتي بوب: تدريب الحمام (1936)',
      en: 'Betty Boop: Training Pigeons (1936)',
      fr: 'Betty Boop : Dressage de pigeons (1936)',
      ja: 'ベティ・ブープ：鳩の訓練 (1936)',
    },
    url: 'https://archive.org/download/Betty_Boop_Training_Pigeons_1936/Betty_Boop_Training_Pigeons_1936_512kb.mp4',
    durationSeconds: 387.95,
  },
  {
    title: {
      ar: 'لولو الصغيرة: هجوم مضاد في المتجر (1946)',
      en: 'Little Lulu: Bargain Counter Attack (1946)',
      fr: 'Petite Lulu : Contre-attaque au magasin (1946)',
      ja: 'リトル・ルル：お店の反撃 (1946)',
    },
    url: 'https://archive.org/download/little_lulu_bargain_counter_attack/little_lulu_bargain_counter_attack_512kb.mp4',
    durationSeconds: 454.35,
  },
];

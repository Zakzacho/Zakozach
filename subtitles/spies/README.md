# Arabic subtitles for the missing «الجاسوسات» episodes

Season 3 (26 episodes) and S4E12/E14 exist on Internet Archive in
English only. Their data (video URL, exact duration, season position)
is wired in `src/data/spies-data.js`; since 2026-12-23 these 28
episodes play in the programme in their original English, badged
«إنجليزي». On 2026-12-23 Arabic machine-translated files for all 28 were
added and activated at Zakaria's request; the now/next card shows
a «ترجمة عربية» pill only on these English episodes (and on
Powerpuff Girls, subtitles/ppg/), toggling the track; it switches
off and folds away on dubbed episodes. Badge: «مترجم».

## Supplying a subtitle file

Name it by episode id, lower-case, in this folder:

```
subtitles/spies/s03e01.ar.vtt   …   s03e26.ar.vtt
subtitles/spies/s04e12.ar.vtt
subtitles/spies/s04e14.ar.vtt
```

WebVTT (`.vtt`) or SRT (`.srt`, convert first — below). UTF-8 Arabic
text; cues render right-to-left inside the player automatically and
the episode is badged «مترجم» in the guide and now/next card.

## Exact sync (the important part)

- **Season 3**: the Archive MKVs carry an embedded English subtitle
  track whose cue timings are native to the exact video file the
  player streams (measured offset within ±0.1s, no drift). Build the
  Arabic file on those timings and sync is exact by construction:

  ```sh
  # 1. Timing skeleton (cue times only, placeholders to fill):
  node tools/subtitles.mjs template totally-spies-s3-english \
    "S03x01 Totally Spies - Physics 101 Much.mkv" \
    subtitles/spies/s03e01.ar.vtt
  # 2. Replace each placeholder line with the Arabic line.
  #    Do not touch the timings.
  # 3. Validate against the episode duration (1303.76s for S3E1;
  #    exact durations are in src/data/spies-data.js):
  node tools/subtitles.mjs validate subtitles/spies/s03e01.ar.vtt --duration 1303.76
  ```

- **S4E12 / S4E14**: no embedded track. External English timings were
  calibrated against the Archive audio at a **−7.6s offset** (drift
  ≤100ms; re-confirm the first/last cue against speech before
  activating). Apply it while converting:

  ```sh
  node tools/subtitles.mjs convert s04e12-ar.srt \
    subtitles/spies/s04e12.ar.vtt --offset -7.6 --duration 1311.25
  ```

- Any SRT can be converted/aligned the same way; `--scale <factor>`
  corrects linear drift from a faster/slower source cut.

## Activating an episode

1. Drop the validated `.ar.vtt` file in this folder.
2. Add its id to `ACTIVE_SUBTITLES` in `src/data/spies-data.js`
   (e.g. `'s03e01'`). That one flag inserts the episode in season
   order (S3 between S2 and S4; S4E12/E14 in place); the menu count
   and loop duration recompute automatically.
3. Rebuild and publish: `npm run build <new-version> && npm test`.

Send Zakaria's subtitle files (SRT or VTT, any naming) to Muse and
steps 1–3 are done for him; he only supplies the Arabic text.

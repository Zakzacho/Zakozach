# Arabic MT subtitles for «فتيات القوة» (The Powerpuff Girls, 1998)

80 files, one per broadcast block in `src/data/ppg-data.js`:
`s01e01.ar.vtt` … `s06e13.ar.vtt`, plus the specials
`s04s1.ar.vtt` ('Twas the Fight Before Christmas) and
`s06s1.ar.vtt` (The Powerpuff Girls Rule!!!). Not yet wired into
the site — activation is a separate step.

## English source

- S1–S6 (78 paired episodes): Addic7ed DVDRip English SRTs,
  fetched via the Gestdown API (api.gestdown.info). Episode
  numbering matches the programme except S5E06/S5E07, which
  Gestdown lists swapped (See Me, Feel Me, Gnomey ↔ The Boys
  Are Back in Town); files here use programme numbering.
- Christmas special: OpenSubtitles "Power Puff Girl Christmas"
  (sparse, 286 EN cues for 44 min — dialogue coverage is thin).
- Rule!!! special: OpenSubtitles HMAX WEB-DL (HoaX) English SRT
  (whole-second timings, ALL-CAPS source).

Rejected: Netflix WEBRip SRTs (OpenSubtitles S1–S2 only,
scrambled multi-line order, S3E11 runs 25:40 vs a 19:16 episode);
Archive item `the-powerpuff-girls-complete` MKVs carry only
bitmap VobSub (dvd_subtitle), and its two specials have no
subtitle stream at all; SUBDL lists only the 2016 series;
Wyzie now requires an API key.

## Sync basis

DVDRip timings match the Archive MP4s: for 77/78 episodes the
first cue lands at 2.0–3.0s (intro narration) and the last cue
ends 5.3–12.2s before the MP4 duration (credits), coverage
99.1–99.6%. Spot-checked against audio: S1E01 narration onset
2.25s vs first cue 2.218s.

Exception: S5E06 (Gnomey) — the DVDRip SRT has no intro and ends
50.5s before the MP4, so a **+39.54s offset was applied by
inference** (normalising the credits tail to the S5 median).
This offset is NOT audio-verified; check the first sung line
("The city of Townsville's going down", cue at 55.79s) against
playback before activating, and adjust if needed.

Specials are unverified: Christmas first cue 0.8s vs audio onset
≈2.4s, last cue 2603.3s of 2649.9s; Rule!!! first cue 2.0s,
last 1374s of 1378.6s, 20 overlapping cues in the source.

## Translation

Machine translation (Google Translate web endpoint, batched),
HI brackets/speaker labels stripped, names protected by glossary
(بلوسوم، بابلز، باتركاب، موجو جوجو، تاونسفيل، يوتونيوم،
المادة إكس، فتيات القوة). 29,860 Arabic cues total. Validated
with `tools/subtitles.mjs validate` against each MP4 duration;
anti-repetition check: 292 consecutive-duplicate cues (mostly
genuine repeated lines/songs) and 108 token-loop cues across
80 files, no empty cues, no leftover English dialogue.

English SRTs used as input are kept outside the repo
(`/tmp/ppg-en-subs/en/` during the 2026-12-23 session).

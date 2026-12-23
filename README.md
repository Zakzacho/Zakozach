# Darnafull

Static, multi-language series-watching site with direct-file playback
(Internet Archive) in Darnafull’s own player, language versions per
episode and a simulated 24/7 broadcast.
Deploys to GitHub Pages (`darnafull.online`) from committed build
artifacts; source is layered ES modules in `src/`.

## Structure

```
index.html                  Page shell only (markup + asset links)
src/                        SOURCE — edit here, never assets/js|css
  app.js                    Router, views, wiring (thin)
  core/                     Pure, testable, no view knowledge
    config.js               Public runtime constants (no secrets, ever)
    logic.js                Validation, escaping, routes
    broadcast-schedule.js   Pure schedule engine (position / guide / loop)
    utils.js                Shared browser helpers
  data/                     Content + language data
    catalogue.js            Series / episode / dub catalogue (edit me)
    broadcast-data.js       Classic programme archive: epoch + blocks (edit me)
    programmes.js           Broadcast programmes registry (classic main + spies)
    spies-data.js           «الجاسوسات» S1 Arabic dub, ordered (lazy)
    i18n.js                 Translator; loads one language at a time
    i18n/ar|en|fr|ja.js     UI strings per language (same keys, parity-tested)
  ui/                       Reusable DOM primitives
    icons.js                Inline SVG line-icon sprite + icon snippets
    modal.js                Privacy / terms dialog (focus-trapped, lazy)
    dialogs.js              Shortcuts + command palette (lazy, first use)
  features/                 Route/feature modules (lazy where noted)
    enhancements.js         Eager core: toast, search, favorites, chrome
    watch.js                Watch chunk entry (player + comments, lazy)
    player.js               Own <video> player; version switch keeps place
    comments.js             Comments API, moderation lock, auto-refresh
    broadcast.js            Broadcast player (two-video crossfade, lazy)
    broadcast-ui.js         Broadcast control bar + channel OSD (lazy)
  styles/main.css           All styles (dark identity, red accent, line icons)
  sw.js                     Service-worker template (build stamps it)
tools/build.mjs             Offline build: esbuild (JS) + Lightning CSS
assets/                     BUILD OUTPUT (committed): js/app.js + hashed
                            lazy chunks, css/main.css, logo, icons
covers/                     Cover art (optimized/*.svg are WebP in SVG wrappers)
tests/
  logic.test.mjs            Node unit tests + translation parity
  check-assets.mjs          Built-asset / reference / version check
```

Import direction: `app` composes `features`/`ui`; they use `data` and
`core`; `core` is pure except `utils` (browser helpers, may read i18n).
Route features (watch, broadcast, dialogs, modal) load via dynamic
`import()` on first use and are prefetched on intent/idle, so the
home route stays light. No runtime libraries: the only dependencies
(esbuild, Lightning CSS) run offline at build time.

## Build & local preview

```sh
npm install                 # once (build tools only)
npm run build 20261222-17   # bundle+minify src/ into assets/, stamp version
npm test
python3 -m http.server 8000 # ES modules require HTTP, not file://
# open http://localhost:8000
```

## Publishing (cache-busting — required every publish)

Phones (Brave especially) may keep old JS/CSS while fetching new HTML.
The build stamps one `?v=<version>` on the entry CSS/JS in
`index.html`, gives lazy chunks content hashes, and names the
service-worker cache after the version — mixed old/new code cannot
occur. **On each publish**: run `npm run build <new-version>`, run
`npm test`, commit source **and** built `assets/` + `sw.js` +
`index.html` together.

## Adding content

Add a series or episode in `src/data/catalogue.js`, add its title/description
keys to **all four** languages in `src/data/i18n/*.js (all four files)`, and drop
covers under `covers/` (800×450 and 1280×720, plus a JPG fallback).
Each episode `versions` entry maps a version key (`japanese`, `english`,
`arabic`, ...) to a complete direct video file (`src`, Internet Archive),
optionally with a subtitle track (`subtitle: {src, lang, label}`); the
first entry is the default and switching keeps the viewer's place.

## Broadcast channel (simulated 24/7 live)

The «البث / Live» section is a simulated TV channel: a fixed epoch plus an
ordered archive of blocks hosted as direct files on Internet Archive
(free, no platform logo or ads, played in Darnafull's own player). Every
visitor computes the same position — `(now - epoch) mod total duration` —
joins the current block at the exact second, and the player preloads the
next block into a second `<video>` element and crossfades, so transitions
are seamless. When the archive ends it loops. There is no seek bar;
pausing is allowed but resuming returns to the live edge. Drift is only
corrected when playback is more than 5 seconds from the live edge (one
seek, no periodic seek loop).

To replace the seeded sample blocks (public-domain vintage cartoons) with
the real archive, edit only `src/data/broadcast-data.js`, then rebuild:

1. Upload each day to Internet Archive as one item, e.g.
   `darnafull-day01` containing `day01-block1.mp4` … `day01-block8.mp4`
   (8 blocks × 3 hours). Block specs: MP4 (H.264 + AAC), max 480p,
   700–1000 kbps, preserve 4:3 without stretching, Fast Start /
   Web Optimized export if available.
2. List one entry per block in broadcast order with its direct file URL
   (`https://archive.org/download/<item>/<file>.mp4`), a title per
   language, and `durationSeconds` set to the file's **exact** length
   (the metadata API `https://archive.org/metadata/<item>` lists it).
   Wrong durations make visitors drift apart.
3. Set `BROADCAST_EPOCH_MS` once to the launch moment and never change
   it afterwards, or the whole schedule shifts.
4. Adding a new day later = appending its blocks. An empty
   `BROADCAST_BLOCKS` shows the «قريبًا / Coming soon» state.

## Subtitled episodes (Arabic subtitle system)

Episodes that exist on Archive only in English («الجاسوسات» season 3
+ S4E12/E14) play in the programme in original English, badged
«إنجليزي»; supplying + activating an Arabic subtitle file attaches
the track and swaps the badge to «مترجم». The broadcast player renders a per-episode
`subtitle: { src, lang: 'ar', label }` as a native `<track>` inside
the video rectangle (fullscreen-safe, swaps on CH+/CH−, preload and
programme switch), and subtitled episodes carry a «مترجم» badge in
the guide and now/next card. Dubbed episodes have no subtitle field
and are unaffected.

Sync tooling lives in `tools/subtitles.mjs` (SRT→WebVTT conversion,
constant-offset and drift-scale alignment, validation, and
timing-template extraction from the Archive MKVs' embedded subtitle
track — cue timings only). Full workflow, file naming
(`subtitles/spies/s03e01.ar.vtt` …) and the one-flag activation
(`ACTIVE_SUBTITLES`) are documented in `subtitles/spies/README.md`.
Season 3 timings are native to the streamed file (measured within
±0.1s, no drift); S4E12/E14 use a calibrated −7.6s offset.

## Comments backend — required server-side work

The frontend no longer contains any admin identifier and never decides
admin rights. For the admin badge and ownership to be trustworthy, the
backend must:

1. Rotate/revoke the previously shipped admin client id — it was public.
2. Compute and return `isAdmin` / `isMine` per comment on the server,
   based on server-held secrets/sessions, never on a client-sent id alone.
3. Stop echoing raw `clientId` values in the public comments payload.

Until then, comments simply render without an admin badge unless the
server sends `isAdmin: true`.


## 49 improvements (2026-12-22)

Hash deep-links (`#/live`, `#/series/<id>`, `#/watch/<series>/<episode>`),
continue-watching with resume, favorites + library search, share links,
keyboard shortcuts (`?`) and command palette (Ctrl/⌘+K), broadcast reminders,
picture-in-picture + Media Session, theater/cinema modes, ambient glow and
day-phase ambience, sleep timer + wake lock, installable PWA
(`manifest.webmanifest` + `sw.js` + `offline.html`), retro CRT filter,
channel-change static, and a living house that fills with the program.
Asset version is `?v=20261222-17` (build-stamped; see Publishing). 
